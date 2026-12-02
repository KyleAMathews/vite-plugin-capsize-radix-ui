import fs from "node:fs"
import { chromium, firefox, webkit, type LaunchOptions } from "playwright"

const macFirefox157 = `/Users/kyle.mathews/Library/Caches/ms-playwright/firefox-1555/firefox/Nightly.app/Contents/MacOS/firefox`
/**
 * Firefox for oracles that launch it directly: FIREFOX_PATH, else this Mac's
 * Firefox 157 build when present, else Playwright's pinned Firefox.
 */
export const pinnedFirefoxPath = (): string | undefined =>
  process.env.FIREFOX_PATH ||
  (fs.existsSync(macFirefox157) ? macFirefox157 : undefined)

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
  const executablePath =
    env[engine === `chromium` ? `CHROME_PATH` : `${engine.toUpperCase()}_PATH`]
  const channel = env.ORACLE_BROWSER_CHANNEL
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

export function launchReceivingBrowser(requested?: string) {
  const { engine, options } = receivingBrowserChoice(requested)
  return { chromium, firefox, webkit }[engine].launch(options)
}
