/**
 * This oracle checks cancellation isolation with actual browser pages in Chrome,
 * Firefox and WebKit. A held initializer or live evaluation is cancelled while
 * a later history renders its own value; late release cannot change that value.
 *
 * ```ts
 * pool.run(signal, render) // → cancellation rejects and closes its page
 * pool.run(undefined, renderNext) // → next value survives late old work
 * ```
 * For every tested engine and yielding setup/render cancellation, the old call
 * rejects, its page closes before final teardown and the next page keeps its
 * own authored value. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22:
 * isolate timed-out asynchronous histories and release their resources.
 *
 * The model sees only authored values. Browser-exposed callbacks report when
 * evaluation is held, avoiding timing guesses. Setup holds after newPage resolves
 * but before registration to exercise late ownership. Observations precede final
 * pool/host teardown. This receives the controlled resource premise of the
 * ownership oracle; font layout, screenshots and the runner signal bridge are
 * separate boundaries.
 */
import fc from "fast-check"
import { afterAll } from "vitest"
import { chromium, firefox, webkit, type Page } from "playwright"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import {
  createBrowserHistory,
  createBrowserHost,
  withHistoryCleanup,
} from "./browser-history"
const engines = [`chromium`, `firefox`, `webkit`] as const
const hosts = Object.fromEntries(
  engines.map((engine) => [
    engine,
    createBrowserHost(() =>
      ({ chromium, firefox, webkit })[engine].launch({
        headless: true,
        ...(engine === `chromium`
          ? {
              executablePath:
                process.env.CHROME_PATH ||
                `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`,
            }
          : engine === `firefox`
            ? {
                executablePath:
                  process.env.FIREFOX_PATH ||
                  `/Users/kyle.mathews/Library/Caches/ms-playwright/firefox-1555/firefox/Nightly.app/Contents/MacOS/firefox`,
              }
            : {}),
      })
    ),
  ])
)
afterAll(async () => {
  await Promise.all(Object.values(hosts).map((host) => host.close()))
})
const gate = () => {
  let resolve!: () => void
  const promise = new Promise<void>((done) => {
    resolve = done
  })
  return { promise, resolve }
}
const arbitrary = fc.record({
  engine: fc.constantFrom(...engines),
  stage: fc.constantFrom(`setup` as const, `render` as const),
  token: fc.integer({ min: 0, max: 100000 }),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
oracleProperty({
  id: `browser-history-real-pages`,
  owns: [`oracles/browser-history.ts#createBrowserHistory`],
  law: {
    statement: `Cancelled browser setup/render closes its page before final teardown and cannot modify the next page.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: cancel/isolate timed-out asynchronous histories and release resources.`,
    limits: `Chrome/Firefox/WebKit pages, yielding controlled setup/evaluation. No font paint or Vitest timeout signal propagation claim.`,
  },
  histories: {
    arbitrary,
    runs: 25,
    fixedSeeds: [20261122],
    bases: 1,
    states: [...engines, `setup`, `render`],
    constructed: engines.flatMap((engine) =>
      ([`setup`, `render`] as const).map((stage) => ({
        name: `${engine} ${stage}`,
        enters: [engine, stage],
        build: (h: H): H => ({ ...h, engine, stage }),
      }))
    ),
  },
  model: (h) => ({ value: `next-${h.token}` }),
  reached: (h) => [h.engine, h.stage],
  driver: async (h, observe) => {
    const entered = gate(),
      release = gate(),
      initialized = gate()
    const pages: Page[] = []
    const reason = new Error(`cancel-${h.token}`),
      controller = new AbortController()
    const pool = createBrowserHistory(async (owner) => {
      const browser = await hosts[h.engine].get()
      owner.check()
      const page = await browser.newPage()
      pages.push(page)
      const old = pages.length === 1
      try {
        if (old && h.stage === `setup`) {
          entered.resolve()
          await release.promise
        }
        await owner.own(page)
        await page.setContent(`<div id="value"></div>`)
        return page
      } finally {
        if (old) initialized.resolve()
      }
    })
    let cancelled = false
    const first = pool
      .run(controller.signal, async (page) => {
        await page.exposeFunction(`historyEntered`, () => entered.resolve())
        return page.evaluate(async (token) => {
          document.querySelector(`#value`)!.textContent = `old-${token}`
          await (
            window as unknown as { historyEntered: () => Promise<void> }
          ).historyEntered()
          return new Promise<void>(() => {})
        }, h.token)
      })
      .catch((error) => {
        cancelled = error === reason
      })
    try {
      await entered.promise
      controller.abort(reason)
      const value = await pool.run(undefined, async (page) => {
        await page.evaluate((token) => {
          document.querySelector(`#value`)!.textContent = `next-${token}`
        }, h.token)
        return page
      })
      release.resolve()
      await first
      await initialized.promise
      // Drain one task so late resource registration/close has settled.
      await new Promise<void>((done) => setImmediate(done))
      observe(`next page`, {
        cancelled,
        oldClosed: pages[0].isClosed(),
        value: await value.locator(`#value`).textContent(),
      })
    } catch (error) {
      observe(`next page`, {
        cancelled,
        oldClosed: false,
        value: null,
        error: String(error),
      })
    } finally {
      release.resolve()
      await withHistoryCleanup(
        () => first,
        () => pool.close()
      )
    }
  },
  check: (_h, trace, expected) => {
    const o = trace.find((entry) => entry.checkpoint === `next page`)?.value as
      | {
          cancelled: boolean
          oldClosed: boolean
          value: string
          error?: string
        }
      | undefined
    return o?.cancelled && o.oldClosed && !o.error && o.value === expected.value
      ? pass
      : violation(`next page`, JSON.stringify(o), `browser isolation`)
  },
  calibrations: [
    {
      name: `old browser page stays open`,
      law: `browser isolation`,
      history: { constructed: `chromium render` },
      corrupt: (trace) =>
        trace.map((entry) => ({
          ...entry,
          value: { ...(entry.value as object), oldClosed: false },
        })),
    },
  ],
})
