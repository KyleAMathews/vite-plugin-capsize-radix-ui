/**
 * Receiving premise: when each engine paints a page's first frame while one
 * of its web fonts is still downloading.
 *
 * ```ts
 * // A web font that arrives after 2s, font-display: swap:
 * // 150 characters in Georgia → WebKit paints at 2s; 300 → WebKit paints at once
 * ```
 *
 * WebKit paints nothing until the page is "visually non-empty"
 * (LocalFrameView::checkAndDispatchDidReachVisuallyNonEmptyState,
 * Source/WebCore/page/LocalFrameView.cpp, WebKit main fca14a7e6068,
 * 2026-12-11). That holds when more than `visualCharacterThreshold` (200)
 * visible non-whitespace characters, or more than `visualPixelThreshold`
 * (32 × 32) image or replaced-content pixels, are in the render tree
 * (LocalFrameView.h); or when parsing has finished and the frame's load is
 * complete; or when parsing has finished and no stylesheet or font request
 * is still loading. Text counts only if its fonts are not loading when its
 * renderer is attached, and it is not counted again when they arrive
 * (RenderTreeBuilder::reportVisuallyNonEmptyContent, "FIXME: Find out how to
 * increment the visually non empty character count when the font becomes
 * available"). There is no timeout. So a page whose text is all in a
 * downloading web font, or that has 200 characters or fewer in other fonts,
 * paints its first frame when the font arrives, while Chromium and Firefox
 * paint the fallback at once. One refinement, measured here: the page's
 * first block is attached before its web font starts loading, so it counts
 * even in the web font (see holdsFirstPaint). Confirmed in Safari (2026-12-11, by Kyle
 * Mathews): 180 characters waits for an 8s font, 250 characters or an image
 * alone paints at once.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-11: model WebKit's
 * first-paint rule in the premise, and make preloading easy.
 *
 * The pages come from a local server that delays the font (not request
 * interception), and the first frame is read from an init script's animation
 * frames, so the pages carry no script element.
 */
import http from "node:http"
import fs from "node:fs"
import path from "node:path"
import type { AddressInfo } from "node:net"
import { afterAll, beforeAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import type { Browser } from "playwright"
import {
  launchReceivingBrowser,
  receivingBrowserChoice,
} from "./browser-launch"

const engine = receivingBrowserChoice().engine
/** WebKit's visualCharacterThreshold and visualPixelThreshold (LocalFrameView.h). */
export const webkitVisualCharacterThreshold = 200
export const webkitVisualPixelThreshold = 32 * 32
const fontDelayMs = 2000
const font = fs.readFileSync(
  path.resolve(
    `prototype/dist/demo/assets`,
    fs
      .readdirSync(`prototype/dist/demo/assets`)
      .find((f) => f.startsWith(`font-887d678207a1aff2638f`))!
  )
)

interface Page {
  name: string
  /** Non-whitespace characters of the page's first block, in the downloading web font. */
  webFontFirst: number
  /** Non-whitespace characters of a later block in the web font. */
  webFontLater: number
  /** Non-whitespace characters in a system font (Georgia). */
  systemCharacters: number
  /** Width × height of an image-like replaced element, or 0. */
  imagePixels: number
}
const pages: Page[] = [
  {
    name: `150 system characters`,
    webFontFirst: 20,
    webFontLater: 0,
    systemCharacters: 150,
    imagePixels: 0,
  },
  {
    name: `300 system characters`,
    webFontFirst: 20,
    webFontLater: 0,
    systemCharacters: 300,
    imagePixels: 0,
  },
  {
    name: `a 300x300 image`,
    webFontFirst: 20,
    webFontLater: 0,
    systemCharacters: 0,
    imagePixels: 300 * 300,
  },
  {
    name: `a web-font heading, then 1000 web-font characters`,
    webFontFirst: 20,
    webFontLater: 1000,
    systemCharacters: 0,
    imagePixels: 0,
  },
  {
    name: `1000 web-font characters first`,
    webFontFirst: 1000,
    webFontLater: 0,
    systemCharacters: 0,
    imagePixels: 0,
  },
]
/** `n` non-whitespace characters of prose. */
const prose = (n: number) => {
  const words: string[] = []
  let count = 0
  for (let i = 0; count < n; i++) {
    const w = [`Typography`, `sets`, `the`, `rhythm`, `of`, `reading`][
      i % 6
    ].slice(0, n - count)
    words.push(w)
    count += w.length
  }
  return words.join(` `)
}
const html = (
  p: Page,
  fontUrl: string
) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${p.name}</title>
<style>@font-face{font-family:Slow;src:url("${fontUrl}") format("woff2");font-display:swap}
body{font:18px/1.5 Georgia,serif;margin:0}.slow{font-family:Slow,sans-serif}</style></head><body>
<p class="slow">${prose(p.webFontFirst)}</p>
${p.webFontLater ? `<p class="slow">${prose(p.webFontLater)}</p>` : ``}
${p.systemCharacters ? `<p>${prose(p.systemCharacters)}</p>` : ``}
${p.imagePixels ? `<svg width="300" height="300" style="display:block"><rect width="300" height="300" fill="#4a7"/></svg>` : ``}
</body></html>`

/**
 * The model: does the engine hold the first frame until the web font arrives?
 * WebKit counts the characters of text renderers attached while their fonts
 * are not loading. The page's first block is attached before its web font
 * starts loading, so it counts even in the web font; text attached after
 * that, in the web font, does not (measured: a 20-character web-font heading
 * then 1000 web-font characters holds; 1000 web-font characters first does
 * not).
 */
export function holdsFirstPaint(e: string, p: Page) {
  if (e !== `webkit`) return false
  const counted = p.webFontFirst + p.systemCharacters
  return !(
    counted > webkitVisualCharacterThreshold ||
    p.imagePixels > webkitVisualPixelThreshold
  )
}

let server: http.Server
let origin = ``
let browser: Browser | undefined
let fontRequests = 0
beforeAll(async () => {
  server = http.createServer((req, res) => {
    const url = new URL(req.url ?? `/`, `http://localhost`)
    if (url.pathname === `/font.woff2`) {
      fontRequests++
      setTimeout(() => {
        res.writeHead(200, {
          "content-type": `font/woff2`,
          "cache-control": `no-store`,
        })
        res.end(font)
      }, fontDelayMs)
      return
    }
    const p = pages.find(
      (x) => encodeURIComponent(x.name) === url.pathname.slice(1)
    )
    if (!p) return void res.writeHead(404).end()
    res.writeHead(200, {
      "content-type": `text/html; charset=utf-8`,
      "cache-control": `no-store`,
    })
    res.end(html(p, `/font.woff2?${Date.now()}`))
  })
  await new Promise<void>((r) => server.listen(0, `127.0.0.1`, () => r()))
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})
afterAll(async () => {
  await browser?.close()
  await new Promise((r) => server?.close(r))
})

const limits = `Playwright's ${engine} on ${process.platform}; one web font delayed ${fontDelayMs}ms by a local server, font-display: swap; system text in Georgia; no script element on the page. A first frame within ${fontDelayMs / 4}ms of the font's arrival counts as held. The thresholds are WebKit main's (fca14a7e6068); the load-complete and nothing-pending exits are not exercised (the font is pending throughout).`

if (engine !== `webkit` || process.platform === `darwin`)
  oracleProperty({
    id: `first-paint-premise`,
    owns: [`oracles/first-paint-premise.oracle.test.ts#holdsFirstPaint`],
    law: {
      statement: `While a page's web font downloads, WebKit paints its first frame only once more than ${webkitVisualCharacterThreshold} visible non-whitespace characters in fonts that are not loading, or more than ${webkitVisualPixelThreshold} image pixels, are on the page, and otherwise when the font arrives; Chromium and Firefox paint the first frame while it downloads.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-11: model WebKit's first-paint rule in the premise, and make preloading easy.`,
      limits,
    },
    histories: { enumerated: pages, states: [`painted`] },
    reached: () => [`painted`],
    model: (p) => ({ holds: holdsFirstPaint(engine, p) }),
    driver: async (p, observe) => {
      browser ??= await launchReceivingBrowser()
      const context = await browser.newContext()
      try {
        const page = await context.newPage()
        await page.addInitScript(() => {
          const w = window as unknown as { __first?: number; __font?: number }
          requestAnimationFrame(() => (w.__first = performance.now()))
          // The web font's arrival, polled (no loading event is needed).
          const poll = setInterval(() => {
            if (
              [...document.fonts].some(
                (f) =>
                  f.family.replace(/["']/g, ``) === `Slow` &&
                  f.status === `loaded`
              )
            ) {
              w.__font = performance.now()
              clearInterval(poll)
            }
          }, 5)
        })
        const before = fontRequests
        await page.goto(`${origin}/${encodeURIComponent(p.name)}`, {
          waitUntil: `commit`,
        })
        // Nothing is read from the page until the font has had time to arrive.
        await new Promise((r) => setTimeout(r, fontDelayMs + 1500))
        if (fontRequests === before)
          throw Error(`setup: the page never requested its web font`)
        const v = await page.evaluate(() => {
          const w = window as unknown as { __first?: number; __font?: number }
          return { firstFrame: w.__first ?? -1, fontLoaded: w.__font ?? -1 }
        })
        if (v.firstFrame < 0 || v.fontLoaded < 0)
          throw Error(
            `setup: no first frame (${v.firstFrame}) or font arrival (${v.fontLoaded}) recorded`
          )
        // A relation, not clock readings: was the first frame held to the font?
        observe(`painted`, {
          held: v.firstFrame >= v.fontLoaded - fontDelayMs / 4,
        })
      } finally {
        await context.close()
      }
    },
    check: (p, trace, m) => {
      const v = trace.find((o) => o.checkpoint === `painted`)?.value as
        | { held: boolean }
        | undefined
      if (!v)
        return violation(
          `painted`,
          `${p.name}: no first paint observed`,
          `first paint`
        )
      return v.held === m.holds
        ? pass
        : violation(
            `painted`,
            `${p.name}: ${engine} ${v.held ? `held its first frame until the web font arrived` : `painted its first frame while the web font downloaded`}; the model says it ${m.holds ? `holds` : `paints`}`,
            `first paint`,
            { actual: v.held, expected: m.holds }
          )
    },
    calibrations: [
      {
        name: `the observed first paint flipped`,
        law: `first paint`,
        history: { enumerated: 1 },
        corrupt: (trace) =>
          trace.map((t) =>
            t.checkpoint === `painted`
              ? { ...t, value: { held: !(t.value as { held: boolean }).held } }
              : t
          ),
      },
    ],
    timeout: 120000,
  })
