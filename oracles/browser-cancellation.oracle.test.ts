/**
 * Cancellation: a test that times out or fails stops the browser work its
 * driver started. Vitest aborts the test's signal when the test times out, but
 * a driver keeps running unless it checks that signal. The timed-out tests use
 * `it.fails`: vitest's timeout is their expected failure, and the test after
 * each one checks that no driver work or browser context remains.
 *
 * ```ts
 * await browser.newContext() // → throws when the test's signal is aborted
 * bounded("page wait", work, ms) // → settles, or throws `setup:` after ms or on abort
 * host.get() // → a relaunched browser after the previous one disconnected
 * ```
 */
import { afterAll, expect, it } from "vitest"
import { createBrowserHistory, createBrowserHost } from "./browser-history"
import { launchReceivingBrowser } from "./browser-launch"
import { bounded, withHistorySignal } from "./browser-test-scope"
import {
  closeLoadingBrowser,
  loadingContextCount,
  receiveLoading,
} from "./font-loading-driver"

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms))
const host = createBrowserHost(() => launchReceivingBrowser(`chromium`))
afterAll(async () => {
  await host.close()
  await closeLoadingBrowser()
})

let contextsOpened = 0
it.fails(
  `a timed-out driver loop is the test's own work`,
  async () => {
    for (;;) {
      const context = await (await host.get()).newContext()
      contextsOpened++
      try {
        const page = await context.newPage()
        await page.setContent(`<!doctype html><html lang="en"><p>tick</p>`)
        await sleep(50)
      } finally {
        await context.close()
      }
    }
  },
  1000
)
it(`after that timeout, its driver opens no further contexts`, async () => {
  const at = contextsOpened
  await sleep(1000)
  expect(contextsOpened).toBe(at)
}, 10000)

let loadsStarted = 0
const css = `*{font-family:"Inter" !important}`
it.fails(
  `a timed-out receiveLoading loop is the test's own work`,
  async () => {
    for (;;) {
      loadsStarted++
      await receiveLoading(
        { family: `Inter`, order: [400, 700] },
        css,
        () => {}
      )
    }
  },
  3000
)
it(`after that timeout, receiveLoading starts no more loads and holds no context`, async () => {
  const at = loadsStarted
  await sleep(1500)
  expect(loadsStarted).toBe(at)
  expect(await loadingContextCount()).toBe(0)
}, 10000)

it(`a context requested under an aborted signal is never created`, async () => {
  const controller = new AbortController()
  controller.abort(new Error(`aborted by timeout`))
  const browser = await host.get()
  const outcome = await withHistorySignal(controller.signal, () =>
    browser.newContext()
  ).then(
    (context) => {
      void context.close()
      return `created`
    },
    (error: unknown) => error
  )
  expect(outcome).toBeInstanceOf(Error)
})

it(`a page wait is bounded, and ends when the test's signal aborts`, async () => {
  await expect(
    bounded(`page wait`, new Promise(() => undefined), 50)
  ).rejects.toThrow(`setup: page wait`)
  const controller = new AbortController()
  const waiting = withHistorySignal(controller.signal, () =>
    bounded(`aborted wait`, new Promise(() => undefined), 60000)
  )
  controller.abort(new Error(`aborted by timeout`))
  await expect(waiting).rejects.toThrow(`aborted by timeout`)
})

it(`a disconnected browser is replaced, not reused`, async () => {
  let launches = 0
  const connectable = () => {
    launches++
    return {
      connected: true,
      isConnected() {
        return this.connected
      },
      async close() {},
    }
  }
  const relaunching = createBrowserHost(async () => connectable())
  const first = await relaunching.get()
  first.connected = false
  const second = await relaunching.get()
  expect(second).not.toBe(first)
  expect(launches).toBe(2)
})

it(`a closed idle history page is not reused`, async () => {
  const pool = createBrowserHistory(async (owner) => {
    const browser = await host.get()
    owner.check()
    return owner.own(await browser.newPage())
  })
  const page = await pool.run(undefined, async (p) => p)
  await page.close()
  const value = await pool.run(undefined, (p) => p.evaluate(() => `reused`))
  expect(value).toBe(`reused`)
  await pool.close()
})
