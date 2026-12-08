// Deliberate runner failure: this fixture is excluded from normal discovery.
// The parent probe expects exactly the first test to time out and the second
// to pass. It verifies Vitest -> AsyncLocalStorage -> real browser disposal.
import { beforeAll, afterAll, test, expect } from "vitest"
import { chromium, type Page } from "playwright"
import {
  createBrowserHost,
  createBrowserHistory,
  withHistoryCleanup,
} from "../browser-history"
import { historySignal } from "../browser-test-scope"
const host = createBrowserHost(() =>
  chromium.launch({
    headless: true,
    executablePath:
      process.env.CHROME_PATH ||
      `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`,
  })
)
const pool = createBrowserHistory(async (owner) => {
  const browser = await host.get()
  owner.check()
  const p = await owner.own(await browser.newPage())
  await p.setContent(`<!doctype html><html lang="en"><div id="value"></div>`)
  return p
})
let oldPage: Page,
  oldSignal: AbortSignal | undefined,
  continuedSignal: AbortSignal | undefined,
  entered = false
let finishBody!: () => void
const bodyFinished = new Promise<void>((done) => {
  finishBody = done
})
beforeAll(async () => {
  await pool.run(undefined, async (page) => {
    await page.exposeFunction(`entered`, () => {
      entered = true
    })
  })
})
afterAll(async () => {
  await withHistoryCleanup(
    () => pool.close(),
    () => host.close()
  )
})
test(`INTENTIONAL_TIMEOUT_during_browser_evaluation`, async () => {
  oldSignal = historySignal()
  await pool.run(historySignal(), async (page) => {
    oldPage = page
    try {
      await page.evaluate(async () => {
        document.querySelector(`#value`)!.textContent = `old`
        await (window as unknown as { entered: () => Promise<void> }).entered()
        return new Promise<void>(() => {})
      })
    } finally {
      continuedSignal = historySignal()
      finishBody()
    }
  })
}, 250)
test(`following_history_is_clean_and_signals_remain_separate`, async () => {
  expect(entered).toBe(true)
  if (!oldPage.isClosed()) await oldPage.waitForEvent(`close`)
  await bodyFinished
  expect(oldSignal?.aborted).toBe(true)
  expect(continuedSignal).toBe(oldSignal)
  expect(historySignal()).not.toBe(oldSignal)
  expect(historySignal()?.aborted).toBe(false)
  const value = await pool.run(historySignal(), async (page) => {
    expect(page).not.toBe(oldPage)
    await page.evaluate(() => {
      document.querySelector(`#value`)!.textContent = `next`
    })
    return page.locator(`#value`).textContent()
  })
  expect(value).toBe(`next`)
})
