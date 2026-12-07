import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import {
  chromium,
  firefox,
  webkit,
  type Browser,
  type BrowserContext,
  type BrowserContextOptions,
  type LaunchOptions,
} from "playwright"
import { historySignal } from "./browser-test-scope.ts"

/**
 * Firefox 159, Playwright 1.65.2's build 1572: a current Firefox, with the
 * 1/60px font-size storage of Firefox 158+ (decision by Kyle Mathews,
 * 2026-12-07: test against current Firefox). Install it with
 * `npx playwright-core@1.65.2 install firefox` outside the repository.
 */
export const firefoxBuild = 1572
const macFirefox = path.join(
  os.homedir(),
  `Library/Caches/ms-playwright/firefox-${firefoxBuild}/firefox/Nightly.app/Contents/MacOS/firefox`
)
/**
 * Firefox for oracles that launch it directly: FIREFOX_PATH, else this Mac's
 * pinned Firefox build when present, else Playwright's own Firefox.
 */
export const pinnedFirefoxPath = (): string | undefined =>
  process.env.FIREFOX_PATH ||
  (fs.existsSync(macFirefox) ? macFirefox : undefined)

export type ReceivingEngine = `chromium` | `firefox` | `webkit`

// A requested executable or product is never silently replaced. With no
// request, use the browser installed for the pinned Playwright package on this
// OS. This boundary is shared by the portable CLI and receiving histories.
export function receivingBrowserChoice(
  requested: string | undefined = undefined,
  env: Record<string, string | undefined> = process.env
): { engine: ReceivingEngine; options: LaunchOptions } {
  requested ??= env.ORACLE_BROWSER ?? `chromium`
  if (![`chromium`, `firefox`, `webkit`].includes(requested))
    throw Error(`Unsupported receiving engine: ${requested}`)
  const engine = requested as ReceivingEngine
  const channel = env.ORACLE_BROWSER_CHANNEL
  // Firefox with no request is this Mac's pinned build when it is installed,
  // as for oracles that launch Firefox directly: the bundled Firefox of the
  // Playwright package is older than the Firefox the models describe.
  const executablePath =
    env[
      engine === `chromium` ? `CHROME_PATH` : `${engine.toUpperCase()}_PATH`
    ] ||
    (engine === `firefox` && !channel && fs.existsSync(macFirefox)
      ? macFirefox
      : undefined)
  if (
    channel &&
    !(engine === `chromium`
      ? [`chrome`, `msedge`].includes(channel)
      : engine === `firefox` && channel === `moz-firefox`)
  )
    throw Error(`Unsupported receiving product ${channel} for ${engine}`)
  // moz-firefox selects BiDi for stock Firefox; an exact executable remains
  // authoritative. Chromium channels instead select a conflicting product.
  if (executablePath && channel && engine === `chromium`)
    throw Error(`Choose a receiving executable or product channel, not both`)
  return {
    engine,
    options: {
      headless: true,
      ...(executablePath ? { executablePath } : {}),
      ...(channel ? { channel } : {}),
      ...(engine === `firefox`
        ? { firefoxUserPrefs: { "ui.caretBlinkTime": 0 } }
        : {}),
    },
  }
}

// A context belongs to the test that opened it. When that test's signal aborts
// (vitest's timeout), the context closes, so every page wait in it ends. A
// driver that keeps looping gets an error at its next browser call instead of
// opening more contexts behind the finished test.
function tieToTest<T extends BrowserContext>(
  signal: AbortSignal | undefined,
  context: T
): T {
  if (!signal) return context
  if (signal.aborted) {
    void context.close().catch(() => undefined)
    signal.throwIfAborted()
  }
  const close = () => void context.close().catch(() => undefined)
  signal.addEventListener(`abort`, close, { once: true })
  context.once(`close`, () => signal.removeEventListener(`abort`, close))
  return context
}

/**
 * Ties the browser's contexts to the running test (see tieToTest). Playwright's
 * newPage opens its page in a context through this.newContext, so it is tied
 * too. The same browser object is returned: only its newContext is replaced on
 * this instance, so the object stays a plain browser for callers and oracles.
 * A stub without the browser API is returned unchanged.
 */
export function scopeToTest<B extends Browser>(browser: B): B {
  if (typeof browser.newContext !== `function`) return browser
  const newContext = browser.newContext.bind(browser)
  Object.defineProperty(browser, `newContext`, {
    configurable: true,
    value: async (options?: BrowserContextOptions) => {
      const signal = historySignal()
      signal?.throwIfAborted()
      return tieToTest(signal, await newContext(options))
    },
  })
  return browser
}

export async function launchReceivingBrowser(
  requested?: string
): Promise<Browser> {
  const { engine, options } = receivingBrowserChoice(requested)
  return scopeToTest(
    await { chromium, firefox, webkit }[engine].launch(options)
  )
}
