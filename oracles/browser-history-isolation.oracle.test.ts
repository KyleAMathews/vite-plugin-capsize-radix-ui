/**
 * This oracle owns cancellation isolation at renderComposition: cancelling one
 * asynchronous browser history cannot leave its page available to the next.
 * It checks the rejected call, released page and the following rendered value.
 *
 * ```ts
 * renderComposition(css, history, signal) // → rejects with the cancellation reason when cancelled
 * renderComposition(nextCss, history) // → nextCss remains after cancelled work is released
 * ```
 * Why does a cancelled initializer need ownership before its first page exists?
 * Its newPage promise can finish after the next history has already started.
 * A cancelled history must close that late page rather than publish it as ready.
 *
 * For every cancellation during page creation or evaluation, the cancelled call
 * rejects with its reason and its eventual page is closed. For every following
 * history, releasing cancelled work leaves its rendered value unchanged.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: isolate genuinely
 * timed-out asynchronous histories so they cannot contaminate the next test.
 *
 * The model reads only the two authored values and cancellation schedule. The
 * driver imports the real rendering driver with controlled Playwright promises;
 * an explicit gate, not a clock delay, holds initialization or evaluation.
 * The mock records document values and page closure after both calls settle.
 * This checks the harness ownership boundary, not font layout or a browser's
 * response to close(). Real-browser and runner-timeout receiving checks remain
 * necessary before claiming end-to-end timeout isolation.
 */
import fc from "fast-check"
import { vi } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"

const arbitrary = fc.record({
  stage: fc.constantFrom(`setup` as const, `render` as const),
  token: fc.integer({ min: 0, max: 1000000 }),
})
type History = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
interface Reading {
  cancelled: boolean
  oldClosed: boolean
  nextValue: string
  reopened: boolean
  error?: string
}
function gate() {
  let resolve!: () => void
  const promise = new Promise<void>((done) => {
    resolve = done
  })
  return { promise, resolve }
}
async function driver(
  h: History,
  observe: (checkpoint: string, value: Reading) => void
) {
  vi.resetModules()
  const entered = gate(),
    release = gate()
  const pages: Array<{ closed: boolean; value: string }> = []
  const reason = new Error(`cancel-${h.token}`)
  const controller = new AbortController()
  const oldValue = `old-${h.token}`,
    nextValue = `next-${h.token}`
  const host = {
    async newPage() {
      const state = { closed: false, value: `` }
      pages.push(state)
      const old = pages.length === 1
      if (old && h.stage === `setup`) {
        entered.resolve()
        await release.promise
      }
      return {
        async setContent() {},
        async close() {
          state.closed = true
        },
        async evaluate(_fn: unknown, input?: { css?: string }) {
          if (!input?.css) return
          if (input.css === oldValue && h.stage === `render`) {
            entered.resolve()
            await release.promise
          }
          if (state.closed) throw new Error(`page closed`)
          state.value = input.css
          return { value: state.value }
        },
      }
    },
    async close() {
      for (const page of pages) page.closed = true
    },
  }
  vi.doMock(`playwright`, () => ({
    chromium: { launch: async () => host },
    firefox: { launch: async () => host },
    webkit: { launch: async () => host },
  }))
  vi.doMock(`./font-fixtures`, () => ({
    fontSources: () => [],
    outlineAnchor: () => ({}),
  }))
  const api = await import(`./composition-browser-driver`)
  const render = api.renderComposition as unknown as (
    css: string,
    h: object,
    signal?: AbortSignal
  ) => Promise<unknown>
  let cancelled = false
  const first = render(oldValue, {}, controller.signal).then(
    () => undefined,
    (error) => {
      cancelled = error === reason
    }
  )
  await entered.promise
  controller.abort(reason)
  const second = render(nextValue, {})
  try {
    // A pending initializer may finish only after the next call has begun.
    // During rendering the next call finishes before old evaluation resumes.
    if (h.stage === `setup`) release.resolve()
    await second
    release.resolve()
    await first
    const nextReading = pages.at(-1)!.value
    const oldClosed = pages[0].closed
    await api.closeCompositionBrowser()
    let reopened = false
    try {
      await render(`${nextValue}-reopened`, {})
      reopened = pages.at(-1)!.value === `${nextValue}-reopened`
    } catch {
      /* observed below */
    }
    observe(`settled`, {
      cancelled,
      reopened,
      oldClosed,
      nextValue: nextReading,
    })
  } catch (error) {
    observe(`settled`, {
      cancelled,
      oldClosed: false,
      reopened: false,
      nextValue: ``,
      error: String(error),
    })
  } finally {
    release.resolve()
    await first
    await api.closeCompositionBrowser()
    vi.doUnmock(`playwright`)
    vi.doUnmock(`./font-fixtures`)
  }
}

oracleProperty({
  id: `browser-history-cancellation-isolation`,
  owns: [`oracles/composition-browser-driver.ts`],
  law: {
    statement: `Cancelled setup/render work rejects with its reason, closes its eventual page and cannot overwrite the following history.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: prevent timed-out asynchronous browser histories contaminating following tests.`,
    limits: `Controlled Playwright initialization/evaluation promises. Does not certify actual browser close behavior or runner signal propagation.`,
  },
  histories: {
    arbitrary,
    runs: 25,
    fixedSeeds: [20261122],
    bases: 1,
    states: [`setup`, `render`],
    constructed: [
      {
        name: `late setup`,
        enters: [`setup`],
        build: (h: History): History => ({ ...h, stage: `setup` }),
      },
      {
        name: `late render`,
        enters: [`render`],
        build: (h: History): History => ({ ...h, stage: `render` }),
      },
    ],
  },
  model: (h) => ({ nextValue: `next-${h.token}` }),
  reached: (h) => [h.stage],
  driver,
  check: (_h, trace, model) => {
    const o = trace.find((entry) => entry.checkpoint === `settled`)?.value as
      | Reading
      | undefined
    if (
      !o ||
      o.error ||
      !o.cancelled ||
      !o.oldClosed ||
      !o.reopened ||
      o.nextValue !== model.nextValue
    )
      return violation(
        `settled`,
        `cancellation/closure/following value: ${JSON.stringify(o)}`,
        `history isolation`
      )
    return pass
  },
  calibrations: [
    {
      name: `cancelled evaluation overwrites successor`,
      law: `history isolation`,
      history: { constructed: `late render` },
      corrupt: (trace) =>
        trace.map((entry) => ({
          ...entry,
          value: { ...(entry.value as Reading), nextValue: `stale` },
        })),
    },
  ],
})
