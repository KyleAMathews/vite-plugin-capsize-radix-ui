import { launchReceivingBrowser } from "./browser-launch"
/**
 * Focus decoration belongs to the visible control frame in every integration.
 * This oracle receives the actual demo's Radix, MUI, Base UI and shadcn inputs
 * after keyboard focus, while retaining their authored frame and text geometry.
 * Buttons and bare/wrapped/nested headless inputs share the same frame law.
 * A direct factory receiver tests the emitted focus CSS without an App bundle.
 *
 * ```ts
 * createBaseUIThemeOptions(theme) // → focus surrounds the frame, including its icon slot
 * createRadixThemeOptions(theme) // → native outer focus remains; no inner editor outline
 * createMUIThemeOptions(theme) // → the native field decoration indicates focus
 * createShadcnThemeOptions(theme) // → the decorated editor is itself the focus frame
 * ```
 * An input can have correctly centered text yet paint an outline around only
 * its translated editor. A global input focus rule then duplicates Radix's
 * outer focus ring and excludes the search icon from Base UI's indicator.
 *
 * For every supported tested input, keyboard focus paints a visible indicator
 * on the control frame and no separate inner-editor outline, without moving the
 * frame, editor or source role. Blur removes the focus-only paint. Decision by
 * Kyle Mathews (GitHub KyleAMathews), 2026-11-24: focus outlines follow control
 * frames consistently across integrations.
 *
 * The model chooses the native frame owner from each integration's component
 * anatomy, independently of generated CSS. The driver uses fresh built App pages
 * and actual keyboard Tab, records before/focused/blurred decoration and source
 * packets, and compares unfiltered frame screenshots with only the caret hidden.
 * A rendered native outline, shadow or field-border change and visible changes
 * along the central portion of every frame side establish focus paint. Native
 * baseline, shaping/insets, protected labels and other frames are received too. No ring color is prescribed.
 * Text, baseline fitting and the existing frame must remain in place.
 *
 * Finite static Inter/Josefin samples,16/18.5px reference sizes, buttons and
 * specimen/search inputs plus bare framed/unframed Base UI class receivers;
 * current browser engines and DPR1. Other focusable component kinds,
 * forced-colors, touch, IME and other OSes need additional receiving histories.
 */
import { Typography } from "../src/typography"
import { createBaseUIThemeOptions } from "../src/typography/base-ui"
import fs from "node:fs/promises"
import { mkdtempSync, rmSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import http from "node:http"
import { execFileSync } from "node:child_process"
import { createRequire } from "node:module"
import { beforeAll, afterAll } from "vitest"
import { type Browser } from "playwright"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
const require = createRequire(import.meta.url)
const { PNG } = require(`pngjs`) as {
  PNG: {
    sync: {
      read(buffer: Buffer): { width: number; height: number; data: Buffer }
    }
  }
}
let browser: Browser, server: http.Server, url: string
// The demo is built into this file's own directory: rebuilding
// prototype/dist/demo in place empties it while other oracle files running
// beside this one (in another shard of the same checkout) read its assets.
const ownBuild = process.env.DEMO_SKIP_BUILD !== `1`
const root = ownBuild
  ? mkdtempSync(path.join(os.tmpdir(), `integration-focus-demo-`))
  : path.resolve(`prototype/dist/demo`)
beforeAll(async () => {
  if (ownBuild)
    execFileSync(
      process.execPath,
      [
        `-e`,
        `require("./demo/build.cjs").build({ outDir: process.argv[1] }).catch((e) => { console.error(e); process.exit(1) })`,
        root,
      ],
      { cwd: process.cwd(), stdio: `pipe`, timeout: 90000 }
    )
  const mime: Record<string, string> = {
    ".html": `text/html`,
    ".js": `text/javascript`,
    ".mjs": `text/javascript`,
    ".css": `text/css`,
    ".json": `application/json`,
    ".woff2": `font/woff2`,
    ".ttf": `font/ttf`,
  }
  server = http.createServer((req, res) => {
    void (async () => {
      const name = new URL(req.url ?? `/`, `http://local`).pathname
      if (name === `/__focus_factory__.html`) {
        res
          .writeHead(200, { "content-type": `text/html` })
          .end(`<!doctype html><html lang="en"><body></body></html>`)
        return
      }
      const file = path.resolve(root, `.${name === `/` ? `/index.html` : name}`)
      if (!file.startsWith(root + path.sep)) {
        res.writeHead(403).end()
        return
      }
      try {
        const bytes = await fs.readFile(file)
        res.writeHead(200, {
          "content-type":
            mime[path.extname(file)] ?? `application/octet-stream`,
        })
        res.end(bytes)
      } catch {
        res.writeHead(404).end()
      }
    })()
  })
  await new Promise<void>((resolve, reject) => {
    server.once(`error`, reject)
    server.listen(0, `127.0.0.1`, resolve)
  })
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}/`
  browser = await launchReceivingBrowser()
}, 120000)
afterAll(async () => {
  const out = await Promise.allSettled([
    browser?.close(),
    new Promise<void>((resolve, reject) =>
      server?.listening
        ? server.close((e) => (e ? reject(e) : resolve()))
        : resolve()
    ),
  ])
  if (ownBuild) rmSync(root, { recursive: true, force: true })
  const errors = out.filter((x) => x.status === `rejected`)
  if (errors.length) throw new AggregateError(errors, `editor harness cleanup`)
})

type H = {
  host: `radix` | `mui` | `base-ui` | `shadcn`
  family: string
  receiver?: `factory`
  size: number
  field:
    | `search`
    | `specimen`
    | `button`
    | `bare`
    | `unframed`
    | `wrapped`
    | `nested`
    | `foreign`
}
const cases: H[] = ([`radix`, `mui`, `base-ui`, `shadcn`] as const).flatMap(
  (host) =>
    [`Inter`, `Josefin Sans`].flatMap((family) =>
      [16, 18.5].flatMap((size) =>
        ([`search`, `specimen`, `button`] as const).map((field) => ({
          host,
          family,
          size,
          field,
        }))
      )
    )
)
for (const family of [`Inter`, `Josefin Sans`])
  for (const size of [16, 18.5])
    for (const field of [
      `bare`,
      `unframed`,
      `wrapped`,
      `nested`,
      `foreign`,
    ] as const)
      cases.push({ host: `base-ui`, family, size, field })
for (const field of [`bare`, `wrapped`, `nested`, `foreign`] as const)
  cases.push({
    host: `base-ui`,
    family: `Inter`,
    size: 16,
    field,
    receiver: `factory`,
  })
const selector = (h: H) =>
  h.field === `search`
    ? `.project-search input`
    : h.field === `button`
      ? `.component-sampler button:not(#focusOracleSentinel)`
      : [`bare`, `unframed`, `wrapped`, `nested`, `foreign`].includes(h.field)
        ? `input[data-oracle-bare]`
        : `input[aria-label="Accent and descender sample"]`
function readFocus(selector: string) {
  const input = document.querySelector<HTMLElement>(selector)!
  const closestFrame = (e: HTMLElement) => {
    const frame = e.closest<HTMLElement>(
      `.rt-TextFieldRoot,.MuiInputBase-root,.type-control-frame`
    )
    return frame &&
      frame.closest(`[data-typography-scope]`) ===
        e.closest(`[data-typography-scope]`)
      ? frame
      : e
  }
  const frame = closestFrame(input)
  const rect = (e: Element) => {
    const r = e.getBoundingClientRect()
    return { x: r.x, y: r.y, width: r.width, height: r.height }
  }
  const canvas = document.createElement(`canvas`),
    ctx = canvas.getContext(`2d`)!
  const visible = (color: string) => {
    ctx.clearRect(0, 0, 1, 1)
    ctx.fillStyle = `transparent`
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 1, 1)
    return ctx.getImageData(0, 0, 1, 1).data[3] > 0
  }
  const decor = (e: Element, pseudo?: string) => {
    const s = getComputedStyle(e, pseudo)
    return {
      outline: s.outlineStyle,
      outlineWidth: parseFloat(s.outlineWidth),
      outlineColor: s.outlineColor,
      outlineOffset: s.outlineOffset,
      opaque: visible(s.outlineColor),
      rendered:
        s.display !== `none` &&
        s.visibility === `visible` &&
        Number(s.opacity) > 0 &&
        (!pseudo || (s.content !== `none` && s.content !== `normal`)),
      shadow: s.boxShadow,
      shadowVisible: (
        s.boxShadow.match(/(?:rgba?|color|oklch|oklab|hsla?)\([^)]*\)/g) ?? []
      ).some(visible),
      borderVisible:
        [
          s.borderTopWidth,
          s.borderRightWidth,
          s.borderBottomWidth,
          s.borderLeftWidth,
        ].some((x) => parseFloat(x) > 0) &&
        [
          s.borderTopColor,
          s.borderRightColor,
          s.borderBottomColor,
          s.borderLeftColor,
        ].some(visible),
      border: [
        s.borderTopWidth,
        s.borderRightWidth,
        s.borderBottomWidth,
        s.borderLeftWidth,
      ].join(` `),
      color: [
        s.borderTopColor,
        s.borderRightColor,
        s.borderBottomColor,
        s.borderLeftColor,
      ].join(` `),
      display: s.display,
      content: s.content,
      pseudo: Boolean(pseudo),
      box: (() => {
        if (!pseudo) return rect(e)
        const parent = getComputedStyle(e)
        if (s.position !== `absolute` || parent.position === `static`)
          return null
        const x = parseFloat(s.left),
          y = parseFloat(s.top),
          w = parseFloat(s.width),
          h = parseFloat(s.height)
        if (![x, y, w, h].every(Number.isFinite)) return null
        const width =
            w +
            (s.boxSizing === `border-box`
              ? 0
              : parseFloat(s.paddingLeft) +
                parseFloat(s.paddingRight) +
                parseFloat(s.borderLeftWidth) +
                parseFloat(s.borderRightWidth)),
          height =
            h +
            (s.boxSizing === `border-box`
              ? 0
              : parseFloat(s.paddingTop) +
                parseFloat(s.paddingBottom) +
                parseFloat(s.borderTopWidth) +
                parseFloat(s.borderBottomWidth))
        const r = e.getBoundingClientRect(),
          origin = s.transformOrigin.split(` `).map(parseFloat),
          m = new DOMMatrix(s.transform === `none` ? undefined : s.transform)
        if (!m.is2D) return null
        const points = [
          [0, 0],
          [width, 0],
          [0, height],
          [width, height],
        ].map(([px, py]) =>
          new DOMPoint(px - origin[0], py - origin[1]).matrixTransform(m)
        )
        const xs = points.map(
            (p) =>
              p.x +
              origin[0] +
              r.x +
              parseFloat(parent.borderLeftWidth) +
              x +
              parseFloat(s.marginLeft)
          ),
          ys = points.map(
            (p) =>
              p.y +
              origin[1] +
              r.y +
              parseFloat(parent.borderTopWidth) +
              y +
              parseFloat(s.marginTop)
          )
        return {
          x: Math.min(...xs),
          y: Math.min(...ys),
          width: Math.max(...xs) - Math.min(...xs),
          height: Math.max(...ys) - Math.min(...ys),
        }
      })(),
    }
  }
  const carriers = (e: Element) => [
    decor(e),
    decor(e, `::before`),
    decor(e, `::after`),
    ...Array.from(e.querySelectorAll(`:scope > fieldset`), (e) => decor(e)),
  ]
  const styles = (e: Element) => {
    const s = getComputedStyle(e),
      packet: Record<string, string> = {}
    for (const p of [
      `font-family`,
      `font-size`,
      `font-weight`,
      `font-style`,
      `font-stretch`,
      `font-variation-settings`,
      `font-feature-settings`,
      `font-optical-sizing`,
      `font-size-adjust`,
      `font-synthesis`,
      `line-height`,
      `letter-spacing`,
      `word-spacing`,
      `font-kerning`,
      `text-transform`,
      `direction`,
      `writing-mode`,
      `white-space`,
      `text-align`,
      `text-indent`,
      `padding-top`,
      `padding-bottom`,
      `padding-left`,
      `padding-right`,
      `border-top-width`,
      `border-bottom-width`,
      `border-left-width`,
      `border-right-width`,
      `transform`,
      `top`,
      `left`,
      `--type-input-offset`,
    ])
      packet[p] = s.getPropertyValue(p)
    return packet
  }
  let baseline: number | null = null
  if (input.tagName === `INPUT`) {
    const s = getComputedStyle(input),
      r = input.getBoundingClientRect(),
      lane = document.createElement(`div`),
      clone = document.createElement(`input`),
      marker = document.createElement(`span`)
    lane.style.cssText = `position:fixed;left:-20000px;top:0;visibility:hidden;font-size:0;line-height:0;white-space:nowrap;`
    clone.value = `H`
    clone.style.cssText = `all:initial;display:inline-block;vertical-align:baseline;margin:0;box-sizing:border-box`
    for (const p of [
      `font-family`,
      `font-size`,
      `font-weight`,
      `font-style`,
      `font-stretch`,
      `font-variation-settings`,
      `font-feature-settings`,
      `font-optical-sizing`,
      `font-size-adjust`,
      `font-synthesis`,
      `line-height`,
      `padding-top`,
      `padding-bottom`,
      `padding-left`,
      `padding-right`,
      `border-top-width`,
      `border-bottom-width`,
      `border-left-width`,
      `border-right-width`,
      `border-style`,
      `appearance`,
    ])
      clone.style.setProperty(p, s.getPropertyValue(p))
    clone.style.width = `${r.width}px`
    clone.style.height = `${r.height}px`
    marker.style.cssText = `display:inline-block;vertical-align:baseline;width:0;height:0;`
    lane.append(clone, marker)
    document.body.append(lane)
    try {
      baseline =
        r.top +
        marker.getBoundingClientRect().top -
        clone.getBoundingClientRect().top -
        frame.getBoundingClientRect().top
    } finally {
      lane.remove()
    }
  }
  const labels = Array.from(
    input.querySelectorAll(`.type-control-label`),
    (e) => ({ rect: rect(e), styles: styles(e) })
  )
  const textRects = []
  const walk = document.createTreeWalker(input, NodeFilter.SHOW_TEXT)
  for (let node = walk.nextNode(); node; node = walk.nextNode())
    if (node.textContent?.trim()) {
      const range = document.createRange()
      range.selectNodeContents(node)
      const r = range.getBoundingClientRect()
      textRects.push({ x: r.x, y: r.y, width: r.width, height: r.height })
    }
  const root = document.querySelector(`.app-preview`)!
  const others = [
    ...new Set(
      Array.from(
        root.querySelectorAll<HTMLElement>(
          `.type-control-frame,.rt-TextFieldRoot,.MuiInputBase-root,input[data-slot="input"],button:not(#focusOracleSentinel)`
        )
      )
    ),
  ]
    .filter((e) => e !== frame)
    .map((e) => ({ rect: rect(e), carriers: carriers(e) }))
  return {
    frame: rect(frame),
    input: rect(input),
    inputIsFrame: frame === input,
    focused: document.activeElement === input,
    focusVisible: input.matches(`:focus-visible`),
    editor: decor(input),
    carriers: carriers(frame),
    source: styles(input),
    baseline,
    labels,
    textRects,
    others,
  }
}
type Packet = ReturnType<typeof readFocus>
const hasOutline = (d: Packet[`editor`]) =>
  d.rendered && d.outline !== `none` && d.outlineWidth > 0 && d.opaque
function edgeDifference(
  before: Buffer,
  after: Buffer,
  frame: Packet[`frame`],
  clip: { x: number; y: number }
) {
  const a = PNG.sync.read(before),
    b = PNG.sync.read(after),
    sides = { left: false, right: false, top: false, bottom: false }
  if (a.width !== b.width || a.height !== b.height)
    return { sides, dimensions: false }
  const changed = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= a.width || y >= a.height) return false
    const i = (y * a.width + x) * 4
    return (
      Math.abs(a.data[i] - b.data[i]) +
        Math.abs(a.data[i + 1] - b.data[i + 1]) +
        Math.abs(a.data[i + 2] - b.data[i + 2]) >
      0
    )
  }
  const edge = (vertical: boolean, at: number, start: number, end: number) => {
    for (let step = Math.ceil(start); step < Math.floor(end); step++) {
      let found = false
      for (let near = Math.floor(at) - 8; near <= Math.ceil(at) + 8; near++)
        if (changed(vertical ? near : step, vertical ? step : near)) {
          found = true
          break
        }
      if (!found) return false
    }
    return true
  }
  const x = frame.x - clip.x,
    y = frame.y - clip.y
  sides.left = edge(true, x, y + frame.height * 0.25, y + frame.height * 0.75)
  sides.right = edge(
    true,
    x + frame.width,
    y + frame.height * 0.25,
    y + frame.height * 0.75
  )
  sides.top = edge(false, y, x + frame.width * 0.25, x + frame.width * 0.75)
  sides.bottom = edge(
    false,
    y + frame.height,
    x + frame.width * 0.25,
    x + frame.width * 0.75
  )
  return { sides, dimensions: true }
}
async function receive(h: H) {
  const errors: string[] = [],
    page = await browser.newPage({
      viewport: { width: 1440, height: 1100 },
      deviceScaleFactor: 1,
    })
  page.on(`pageerror`, (e) => errors.push(String(e)))
  let captureContext: unknown
  let result:
    | {
        before: Packet
        focused: Packet
        blurred: Packet
        edge: ReturnType<typeof edgeDifference>
        blurEdge: ReturnType<typeof edgeDifference>
      }
    | undefined
  try {
    if (h.receiver === `factory`) {
      const packet = createBaseUIThemeOptions(
        new Typography({
          bodyFontFamily: [h.family],
          headerFontFamily: [h.family],
          baseFontSize: `${h.size}px`,
          baseLineHeight: 1.37,
        }),
        { className: `focus-fixture` }
      )
      if (packet.status !== `ready`) throw Error(`factory reference not ready`)
      const html = await fs.readFile(path.join(root, `index.html`), `utf8`),
        links = [...html.matchAll(/href="([^"<>]+\.css)"/g)]
          .map(
            (m) => `<link rel="stylesheet" href="${new URL(m[1], url).href}">`
          )
          .join(``)
      await page.goto(url + `__focus_factory__.html`)
      await page.setContent(
        `<!doctype html><html lang="en"><head>${links}<style>${packet.css}</style></head><body><div class="radix-themes"><main class="app-preview focus-fixture" data-typography-scope style="padding:40px;min-height:800px"></main></div></body></html>`
      )
    } else {
      await page.goto(url)
      await page.waitForFunction(() => window.typographyDemo?.getState().ready)
      await page.evaluate((h) => {
        window.typographyDemo.setIntegration(h.host)
        window.typographyDemo.setTab(
          h.field === `search` ? `workspace` : `specimen`
        )
        window.typographyDemo.setSettings({
          body: h.family,
          heading: h.family,
          size: h.size,
          leading: `normal`,
          profile: `compact`,
        })
      }, h)
      await page.waitForFunction((h) => {
        const s = window.typographyDemo.getState()
        return (
          s.ready &&
          s.integration === h.host &&
          s.settings.body === h.family &&
          s.settings.size === h.size
        )
      }, h)
      await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.allSettled(
          document
            .getAnimations()
            .filter(
              (a) => a.effect?.getComputedTiming().iterations !== Infinity
            )
            .map((a) => a.finished)
        )
      })
    }
    if ([`bare`, `unframed`, `wrapped`, `nested`, `foreign`].includes(h.field))
      await page.evaluate((field) => {
        const root = document.querySelector<HTMLElement>(`.app-preview`)!
        const input = document.createElement(`input`)
        input.type = `text`
        input.value = `Ågyp`
        input.className = `type-control type-control-input`
        input.dataset.oracleBare = ``
        input.style.cssText = `width:220px;border:0;padding:0;margin:0`
        const frame = () => {
          const f = document.createElement(`div`)
          f.className = `type-control-frame`
          f.style.cssText = `height:42px;width:260px;border:1px solid gray;border-radius:6px;padding:0 12px`
          return f
        }
        if (field === `unframed`) root.append(input)
        else if (field === `foreign`) {
          const outer = frame(),
            inner = document.createElement(`section`)
          inner.className = root.className
          inner.setAttribute(`data-typography-scope`, ``)
          inner.style.cssText = `padding:0;margin:0;border:0;display:block`
          inner.append(input)
          outer.append(inner)
          root.append(outer)
        } else {
          const f = frame()
          if (field === `wrapped`) {
            const span = document.createElement(`span`)
            span.style.cssText = `display:block;height:100%;width:100%`
            span.append(input)
            f.append(span)
          } else f.append(input)
          if (field === `nested`) {
            const outer = frame()
            outer.style.height = `56px`
            outer.style.width = `300px`
            outer.append(f)
            root.append(outer)
          } else root.append(f)
        }
      }, h.field)
    await page.evaluate(async () => {
      document.body.getBoundingClientRect()
      await document.fonts.ready
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
    })
    const input = page.locator(selector(h)).first()
    await input.scrollIntoViewIfNeeded()
    await input.evaluate((e) => {
      const frame =
        e.closest(`.rt-TextFieldRoot,.MuiInputBase-root,.type-control-frame`) ??
        e
      const sentinel = document.createElement(`span`)
      sentinel.tabIndex = 0
      sentinel.id = `focusOracleSentinel`
      sentinel.style.cssText = `position:fixed;left:-10000px;top:0`
      sentinel.textContent = `Focus start`
      frame.before(sentinel)
      sentinel.focus({ preventScroll: true })
    })
    const fault = process.env.ORACLE_FOCUS_FAULT
    if (fault === `no-indicator`)
      await page.addStyleTag({
        content: `.app-preview *,.app-preview *::before,.app-preview *::after{outline:none!important;box-shadow:none!important;border-color:transparent!important}`,
      })
    if (fault === `inner-outline`)
      await page.addStyleTag({
        content: `.app-preview input:focus-visible{outline:2px solid red!important;outline-offset:2px!important}`,
      })
    const faultCSS: Record<string, string> = {
      "inner-shadow": `.app-preview input:focus-visible{box-shadow:0 0 0 2px red!important}`,
      "partial-frame": `.type-control-frame:has(input:focus-visible){outline:none!important;position:relative}.type-control-frame:has(input:focus-visible)::after{content:"";position:absolute;inset:0 0 0 32px;outline:2px solid red;pointer-events:none}`,
      phantom: `.type-control-frame:has(input:focus-visible){outline:none!important;box-shadow:none!important;background:yellow!important}.type-control-frame:has(input:focus-visible)::after{content:none;outline:2px solid red}`,
      transparent: `.type-control-frame:has(input:focus-visible){outline:2px solid rgba(255,0,0,0)!important;box-shadow:none!important;background:yellow!important}`,
      source: `.app-preview input:focus-visible{font-style:italic!important;letter-spacing:2px!important}`,
      padding: `.app-preview input:focus-visible{padding-top:4px!important;padding-bottom:0!important}`,
      label: `.app-preview button:focus-visible .type-control-label{transform:translateY(4px)!important}`,
      "all-frames": `.app-preview:has(input:focus-visible) .type-control-frame{outline:2px solid red!important}`,
    }
    faultCSS[`near-inset`] = faultCSS[`partial-frame`].replace(
      `0 0 0 32px`,
      `0 0 0 4px`
    )
    faultCSS[`shifted-frame`] = faultCSS[`partial-frame`].replace(
      `inset:0 0 0 32px`,
      `inset:0;transform:translateY(4px)`
    )
    faultCSS[`whole-frame`] = faultCSS[`partial-frame`].replace(
      `inset:0 0 0 32px`,
      `inset:-1px`
    )
    faultCSS[`all-buttons`] =
      `.app-preview:has(button:not(#focusOracleSentinel):focus-visible) button:not(#focusOracleSentinel){outline:2px solid red!important}`
    if (fault && faultCSS[fault])
      await page.addStyleTag({ content: faultCSS[fault] })
    const before = await page.evaluate(readFocus, selector(h)),
      clip = {
        x: Math.floor(before.frame.x) - 10,
        y: Math.floor(before.frame.y) - 10,
        width: Math.ceil(before.frame.width) + 22,
        height: Math.ceil(before.frame.height) + 22,
      }
    captureContext = {
      before,
      clip,
      viewport: await page.evaluate(() => ({
        x: scrollX,
        y: scrollY,
        width: innerWidth,
        height: innerHeight,
      })),
    }
    const a = await page.screenshot({ clip, caret: `hide` })
    // macOS WebKit's full keyboard gesture includes native buttons; ordinary
    // Tab follows the user's default form-fields-only navigation preference.
    await page.keyboard.press(
      process.env.ORACLE_BROWSER === `webkit` && h.field === `button`
        ? `Alt+Tab`
        : `Tab`
    )
    await page.evaluate(async () => {
      await Promise.allSettled(
        document
          .getAnimations()
          .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
          .map((a) => a.finished)
      )
    })
    const focused = await page.evaluate(readFocus, selector(h)),
      b = await page.screenshot({ clip, caret: `hide` })
    if (process.env.FOCUS_CAPTURE_DIR)
      await fs.writeFile(
        path.join(
          process.env.FOCUS_CAPTURE_DIR,
          `${h.host}-${h.field}-${h.family.replaceAll(` `, `-`)}-${h.size}.png`
        ),
        b
      )
    await page.evaluate(() =>
      document
        .getElementById(`focusOracleSentinel`)!
        .focus({ preventScroll: true })
    )
    await page.evaluate(async () => {
      await Promise.allSettled(
        document
          .getAnimations()
          .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
          .map((a) => a.finished)
      )
    })
    const blurred = await page.evaluate(readFocus, selector(h)),
      c = await page.screenshot({ clip, caret: `hide` })
    result = {
      before,
      focused,
      blurred,
      edge: edgeDifference(a, b, before.frame, clip),
      blurEdge: edgeDifference(b, c, before.frame, clip),
    }
  } catch (e) {
    errors.push(String(e))
  } finally {
    try {
      await page.close()
    } catch (e) {
      errors.push(`close:${e}`)
    }
  }
  return { errors, result, ...(errors.length ? { captureContext } : {}) }
}
type Result = Awaited<ReturnType<typeof receive>>
oracleProperty({
  id: `integration-focus-follows-control-frame`,
  owns: [
    `demo/styles.css`,
    `src/typography/control-focus.ts#controlFocusStyles`,
  ],
  law: {
    statement: `For every tested supported input, keyboard focus paints a visible indicator on the control frame, without a separate translated-editor outline or a change to frame, editor or text geometry; blur removes the focus-only paint.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: make a law that focus outline must follow control frame, enforced consistently across integrations.`,
    limits: `Actual Radix/MUI/BaseUI/shadcn App inputs, Inter/Josefin Sans,16/18.5px, specimen/search/buttons and bare framed/unframed BaseUI inputs,DPR1. Other focusable component kinds, forced-colors, mobile/IME and additional OSes require more receiving histories.`,
  },
  histories: {
    enumerated: cases,
    states: [
      `app`,
      `factory`,
      `radix`,
      `mui`,
      `base-ui`,
      `shadcn`,
      `search`,
      `specimen`,
      `button`,
      `bare`,
      `unframed`,
      `wrapped`,
      `nested`,
      `foreign`,
      `Inter`,
      `Josefin Sans`,
      `integer`,
      `fractional`,
    ],
  },
  reached: (h) => [
    h.receiver === `factory` ? `factory` : `app`,
    h.host,
    h.field,
    h.family,
    h.size % 1 ? `fractional` : `integer`,
  ],
  model: (h) => ({
    editorIsFrame:
      h.host === `shadcn` ||
      h.field === `button` ||
      h.field === `unframed` ||
      h.field === `foreign`,
  }),
  driver: async (h, observe) => observe(`focus`, await receive(h)),
  check: (_h, trace, m) => {
    const a = trace[0]?.value as Result | undefined,
      fail = (s: string) => violation(`focus`, s, `focus frame`)
    if (!a?.result || a.errors.length)
      return fail(`acquisition:${JSON.stringify(a)}`)
    const { before, focused, blurred, edge, blurEdge } = a.result
    if (
      !focused.focused ||
      !focused.focusVisible ||
      blurred.focused ||
      before.focused ||
      focused.inputIsFrame !== m.editorIsFrame
    )
      return fail(`focus state:${JSON.stringify(a)}`)
    const changedDecoration = (d: Packet[`editor`], before: Packet[`editor`]) =>
      d.rendered &&
      ((hasOutline(d) &&
        (d.outline !== before.outline ||
          d.outlineWidth !== before.outlineWidth ||
          d.outlineColor !== before.outlineColor ||
          d.outlineOffset !== before.outlineOffset)) ||
        (d.shadowVisible && d.shadow !== before.shadow) ||
        (d.borderVisible &&
          (d.border !== before.border || d.color !== before.color)))
    if (!m.editorIsFrame && changedDecoration(focused.editor, before.editor))
      return fail(`inner-editor decoration:${JSON.stringify(a)}`)
    for (let i = 1; i < focused.carriers.length; i++) {
      const d = focused.carriers[i],
        b = before.carriers[i]
      if (!changedDecoration(d, b)) continue
      if (d.pseudo) {
        if (!d.box)
          return fail(`unmeasured pseudo carrier:${JSON.stringify(a)}`)
        const box = d.box,
          frame = focused.frame
        if (
          Math.abs(box.x - frame.x) > 1.01 ||
          Math.abs(box.y - frame.y) > 1.01 ||
          Math.abs(box.x + box.width - frame.x - frame.width) > 1.01 ||
          Math.abs(box.y + box.height - frame.y - frame.height) > 1.01
        )
          return fail(`carrier frame bounds:${JSON.stringify(a)}`)
      } else if (JSON.stringify(d.box) !== JSON.stringify(b.box))
        return fail(`native field carrier moved:${JSON.stringify(a)}`)
    }
    const framePaint = focused.carriers.some((d, i) =>
      changedDecoration(d, before.carriers[i])
    )
    if (
      !framePaint ||
      !edge.dimensions ||
      !Object.values(edge.sides).every(Boolean) ||
      !blurEdge.dimensions ||
      !Object.values(blurEdge.sides).every(Boolean) ||
      JSON.stringify(before.carriers) !== JSON.stringify(blurred.carriers)
    )
      return fail(`frame paint:${JSON.stringify(a)}`)
    const near = (a: number, b: number) => Math.abs(a - b) <= 0.03
    for (const after of [focused, blurred]) {
      for (const k of [`x`, `y`, `width`, `height`] as const)
        if (
          !near(before.frame[k], after.frame[k]) ||
          !near(before.input[k], after.input[k])
        )
          return fail(`geometry:${JSON.stringify(a)}`)
      if (
        before.baseline !== null &&
        (after.baseline === null || !near(before.baseline, after.baseline))
      )
        return fail(`baseline:${JSON.stringify(a)}`)
      if (
        JSON.stringify(before.labels) !== JSON.stringify(after.labels) ||
        JSON.stringify(before.textRects) !== JSON.stringify(after.textRects) ||
        JSON.stringify(before.others) !== JSON.stringify(after.others)
      )
        return fail(`label/other frame:${JSON.stringify(a)}`)
      if (JSON.stringify(before.source) !== JSON.stringify(after.source))
        return fail(`source:${JSON.stringify(a)}`)
    }
    return pass
  },
  calibrations: [
    {
      name: `inner editor owns focus`,
      law: `focus frame`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => {
          const a = structuredClone(t.value) as Result
          if (a.result)
            a.result.focused.editor = {
              ...a.result.focused.editor,
              outline: `solid`,
              outlineWidth: 2,
              outlineColor: `rgb(255, 0, 0)`,
            }
          return { ...t, value: a }
        }),
    },
  ],
})
