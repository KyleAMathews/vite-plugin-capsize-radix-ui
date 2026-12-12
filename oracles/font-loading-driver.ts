/**
 * Font-loading receiver: renders a theme for one demo family while its faces
 * are held, then releases them in order and measures each state.
 *
 * ```ts
 * receiveLoading({ family: `Inter`, order: [400, 700] }, css)
 * // → snapshots `fallback`, `400`, `700`, each with block, control and word boxes
 * ```
 *
 * Faces are held at the network: the page lays out on whatever the stack
 * falls back to until a face's bytes are released. Vertical probes are
 * single-line blocks and controls, including a 64px display line where a
 * small x-height error is measurable; the wrapping paragraph comes last, so its
 * rewrap moves nothing above it. Chromium also reports the platform font each
 * probe used (CDP), which identifies the fallback face.
 */
import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"
import type { Page, Route } from "playwright"
import {
  launchReceivingBrowser,
  receivingBrowserChoice,
} from "./browser-launch"
import { createBrowserHost } from "./browser-history"
import { bounded } from "./browser-test-scope"
import { standardsDocument } from "./standards-document"

const origin = `http://font-loading.test`
const demo = path.resolve(`prototype/dist/demo`)
const radixCss = fs.readFileSync(
  createRequire(path.resolve(`example/package.json`)).resolve(
    `@radix-ui/themes/styles.css`
  ),
  `utf8`
)
const fontsCss = fs.readFileSync(path.join(demo, `fonts.css`), `utf8`)
const preparedCss = fs.readFileSync(
  path.join(demo, `prepared-fonts.css`),
  `utf8`
)
/** How many @font-face rules the fixture's stylesheets have for a file. */
const faceRules = (file: string) =>
  (fontsCss + preparedCss)
    .split(`@font-face`)
    .filter((rule) => rule.includes(file)).length

/** The demo's WOFF2 URL for each weight of a family (normal style). */
export function faceFiles(family: string): Map<number, string> {
  const files = new Map<number, string>()
  for (const rule of fontsCss.split(`@font-face`)) {
    if (!rule.includes(`font-family:"${family}"`)) continue
    if (!/font-style:normal/.test(rule)) continue
    const weight = Number(/font-weight:(\d+)/.exec(rule)?.[1])
    const url = /url\("\.\/(assets\/[^"]+)"\)/.exec(rule)?.[1]
    if (url && weight) files.set(weight, url)
  }
  return files
}

export const paragraph = `Typography sets the rhythm of reading: line length, spacing and the shapes of letters all matter, and readers notice when a page shifts while it loads its fonts.`
const words = (text: string, prefix: string) =>
  text
    .split(` `)
    .map((w, i) => `<span data-w="${prefix}-${i}">${w}</span>`)
    .join(` `)
const probe = `<i class="bl" style="display:inline-block;width:0;height:0"></i>`

/**
 * How the page receives the library's font runtime, as real pages do:
 * - `none`: no script (server output or a compiled stylesheet alone).
 * - `bundled`: the app's module script at the end of body, served after
 *   `delayMs` (download, parse and execute of an app bundle); module scripts
 *   run after parsing, and the first paint may come first.
 * - `inline`: the library's head snippet (`fontLoadingSnippet(theme)`, a
 *   synchronous inline script), right after the theme's stylesheet.
 */
export type Delivery =
  | { kind: `none` }
  | { kind: `bundled`; script: string; delayMs: number }
  | { kind: `inline`; html: string }

/**
 * Site chrome in the system font, after the measured frame: a footer of about
 * 300 (298) non-whitespace characters, enough for WebKit to paint the
 * fallback while the web faces load (its visually-non-empty threshold is
 * 200, see the first-paint premise). Without it every word is in the web
 * family, and WebKit holds its first frame until the faces settle.
 */
const systemChrome = `<footer style="font:14px/1.5 system-ui,sans-serif;margin-top:24px;width:360px">The type on this page loads as a web font. While it downloads the text above uses a sized local fallback, and this footer uses the system font, as site chrome often does: navigation, the footer's links, cookie and privacy notices, and the copyright line. Readers see the page at once, and the text moves as little as the fallback allows when the web font arrives.</footer>`

function page(
  css: string,
  width: number,
  delivery?: Delivery,
  chrome?: `web` | `system`
) {
  const head = delivery?.kind === `inline` ? `\n${delivery.html}` : ``
  const body =
    delivery?.kind === `bundled`
      ? `\n<script type="module" src="/app.js"></script>`
      : ``
  return `<!doctype html><html lang="en"><head>
<link rel="stylesheet" href="/demo/fonts.css">
<link rel="stylesheet" href="/demo/prepared-fonts.css">
<style>${radixCss}</style>
<style>html,body{margin:0}#frame{width:${width}px}</style>
<style id="typography">${css}</style>${head}
</head><body class="radix-themes"><div id="frame" class="typography" data-typography-scope>
<h1 class="rt-Heading rt-r-size-9" data-block="display" style="font-size:64px">${probe}${words(`Display`, `display`)}</h1>
<h2 class="rt-Heading rt-r-size-6" data-block="heading">${probe}${words(`Loading heading`, `heading`)}</h2>
<p class="rt-Text" data-block="body">${probe}${words(`One line of body text`, `body`)}</p>
<button class="rt-reset rt-BaseButton rt-r-size-2 rt-variant-solid rt-Button" data-control="button">${probe}${words(`Continue`, `button`)}</button>
<div class="rt-TextFieldRoot rt-r-size-2 rt-variant-surface" data-control="field"><input class="rt-reset rt-TextFieldInput" value="Text field"></div>
<p class="rt-Text" data-block="after">${probe}${words(`After the controls`, `after`)}</p>
<p class="rt-Text" data-block="wrap">${probe}${words(paragraph, `wrap`)}</p>
</div>${chrome === `system` ? systemChrome : ``}${body}</body></html>`
}

export interface Box {
  id: string
  top: number
  height: number
  width: number
  baseline: number | null
}
export interface Word {
  id: string
  top: number
  width: number
  chars: number
}
export interface Snapshot {
  blocks: Box[]
  controls: Box[]
  words: Word[]
  /** Chromium only: platform font family that rendered each probe. */
  platform?: Record<string, string[]>
}
/** A run of animation frames with one layout: when it began (ms since navigation) and how many frames it lasted. */
export interface RecordedFrame {
  t: number
  frames: number
  snapshot: Snapshot
}
export interface LoadingObservation {
  state: string
  snapshot: Snapshot
  /** Delivered histories: whether the page painted this state (WebKit may not, see the first-paint premise). */
  painted?: boolean
}

// A crashed browser is relaunched by the next load (createBrowserHost).
const host = createBrowserHost(() => launchReceivingBrowser())
/**
 * Firefox's deferred font-info loader starts gfx.font_loader.delay after
 * launch (modules/libpref/init/StaticPrefList.yaml#L7936-L7941: 60000 ms on
 * Windows, 8000 elsewhere) and, when it finishes, rebuilds the font list, which
 * resets loaded local() faces (gfxUserFontSet::ForgetLocalFace,
 * gfx/thebes/gfxUserFontSet.cpp#L1112-L1118; both at
 * mozilla-firefox/firefox@9a2dc53c369c, Firefox 159.0); a web face still
 * downloading then keeps them from loading again, and text falls back to the
 * generic family (MOZ_LOG userfonts/fontinit, Firefox 159 macOS, 2026-12-10:
 * "fontloader load pass … done true" at +1022.5 ms, the content process's
 * user font rules updated at +1026.2 ms, the fallback lost at that frame).
 * Real browsers are usually open longer than that: each launched Firefox is
 * warmed past it (plus 2 s for its passes, which took about 420 ms) before
 * its first load. Decision by Kyle Mathews, 2026-12-10: the cold-start reset
 * is a recorded Firefox limit. Chromium and WebKit have no such loader.
 */
const firefoxFontLoaderMs = (process.platform === `win32` ? 60000 : 8000) + 2000
const warmed = new WeakMap<object, Promise<void>>()
/** The host's browser, once it is warm (a relaunched browser warms again). */
async function warmBrowser() {
  const browser = await host.get()
  if (receivingBrowserChoice().engine !== `firefox`) return browser
  if (!warmed.has(browser))
    warmed.set(browser, new Promise((r) => setTimeout(r, firefoxFontLoaderMs)))
  await warmed.get(browser)
  return browser
}
export async function closeLoadingBrowser() {
  await host.close()
}
/** Open contexts of the loading browser; a finished test leaves none. */
export async function loadingContextCount() {
  return (await host.get()).contexts().length
}

const snapshotProgram = () => {
  const box = (e: Element, id: string) => {
    const r = e.getBoundingClientRect()
    const p = e.querySelector(`.bl`)?.getBoundingClientRect()
    return {
      id,
      top: r.top,
      height: r.height,
      width: r.width,
      baseline: p ? p.bottom : null,
    }
  }
  return {
    blocks: [...document.querySelectorAll(`[data-block]`)].map((e) =>
      box(e, (e as HTMLElement).dataset.block!)
    ),
    controls: [...document.querySelectorAll(`[data-control]`)].map((e) =>
      box(e, (e as HTMLElement).dataset.control!)
    ),
    words: [...document.querySelectorAll(`[data-w]`)].map((e) => {
      const r = e.getBoundingClientRect()
      return {
        id: (e as HTMLElement).dataset.w!,
        top: r.top,
        width: r.width,
        chars: e.textContent!.length,
      }
    }),
  }
}

/**
 * An init script that lays out and records the page in every animation
 * frame, from the first frame that has the fixture's blocks, until
 * `__stopFrames`: one entry per run of frames with the same layout, with the
 * time it began and how many frames it lasted. Reading the boxes in the
 * frame's callback is the layout that frame paints.
 */
const frameRecorder = () => `(() => {
  const snapshot = ${snapshotProgram.toString()}
  const w = window
  w.__frames = []
  let last = ""
  const tick = () => {
    if (w.__stopFrames) return
    if (document.querySelector("[data-block]")) {
      const s = snapshot()
      const key = JSON.stringify(s)
      if (key === last) w.__frames[w.__frames.length - 1].frames++
      else {
        w.__frames.push({ t: performance.now(), frames: 1, snapshot: s })
        last = key
      }
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
})()`

/**
 * Loads the page with `family`'s faces held, observes `fallback`, then
 * releases each weight of `order` in turn and observes after each.
 */
export async function receiveLoading(
  h: {
    family: string
    order: readonly number[]
    width?: number
    /** System-font site chrome on the page (see systemChrome). */
    chrome?: `web` | `system`
  },
  css: string,
  observe: (checkpoint: string, value: unknown) => void,
  mode: {
    /** Weights whose bytes are answered with 404 instead of released. */
    fail?: readonly number[]
    /** Serve every face at once: the faces are there before first layout. */
    warm?: boolean
    /** Runs right after navigation, before any face arrives (an app's runtime). */
    start?: (page: Page) => Promise<void>
    /** Runs in the page after the last state; its result is observed as `probe`. */
    probe?: (page: Page) => Promise<unknown>
    /**
     * Observe `early` two frames after `start` resolves, and `late` this many
     * ms after the fallback state, every web face still held: the fallback as
     * the runtime leaves it, and after the web faces' font-display timers.
     */
    lateMs?: number
    /** Start the runtime only once the page has requested every held face (its script runs after first layout). */
    startAfterRequest?: boolean
    /**
     * Deliver the runtime as a page does, and observe the page as a user sees
     * it: `fallback` is the first frame laid out with the fixture's blocks,
     * then one `frame:<ms>` state for each later frame whose layout differs,
     * while the web faces stay held for `holdMs` after navigation.
     */
    delivery?: Delivery
    /** With `delivery`: how long the web faces stay held (default 1500). */
    holdMs?: number
    /** With `delivery`: the recorded frames with their times, outside the trace (timing measurements). */
    onFrames?: (frames: RecordedFrame[]) => void
  } = {}
) {
  const files = faceFiles(h.family)
  for (const w of h.order)
    if (!files.has(w)) throw Error(`setup: ${h.family} has no ${w} face`)
  // The context belongs to the running test: its timeout closes it, and no
  // further load starts (see launchReceivingBrowser).
  const context = await (
    await warmBrowser()
  ).newContext({
    viewport: { width: 800, height: 900 },
  })
  try {
    const p = await context.newPage()
    p.setDefaultTimeout(60000)
    const held = new Map<string, Route[]>()
    const failedUrls = new Set<string>()
    const released = new Set<string>()
    const requested = new Map<string, () => void>()
    const waits = new Map<string, Promise<void>>()
    for (const url of files.values())
      waits.set(url, new Promise((r) => requested.set(url, r)))
    const heldUrls = new Set(mode.warm ? [] : h.order.map((w) => files.get(w)!))
    const requests = new Map<string, number>()
    await p.route(`${origin}/**`, async (route) => {
      const url = new URL(route.request().url())
      if (url.pathname === `/fixture.html`)
        return route.fulfill({
          contentType: `text/html`,
          body: standardsDocument(
            // A delivered page without a stated chrome has the system-font
            // footer, so WebKit paints its fallback and the law has frames to
            // judge (vertical-optimum states both).
            page(
              css,
              h.width ?? 360,
              mode.delivery,
              h.chrome ?? (mode.delivery ? `system` : `web`)
            )
          ),
        })
      if (url.pathname === `/app.js` && mode.delivery?.kind === `bundled`) {
        const { script, delayMs } = mode.delivery
        await new Promise((r) => setTimeout(r, delayMs))
        return route.fulfill({ contentType: `text/javascript`, body: script })
      }
      const rel = decodeURIComponent(url.pathname.replace(/^\/demo\//, ``))
      requests.set(rel, (requests.get(rel) ?? 0) + 1)
      // A face that already failed fails again; other requests for a held
      // face (engines may ask once per family that names it) wait with it.
      if (failedUrls.has(rel)) return route.fulfill({ status: 404, body: `` })
      if (heldUrls.has(rel) && !released.has(rel)) {
        held.set(rel, [...(held.get(rel) ?? []), route])
        requested.get(rel)?.()
        return
      }
      const file = path.join(demo, rel)
      if (
        url.pathname.startsWith(`/demo/`) &&
        file.startsWith(demo) &&
        fs.existsSync(file)
      )
        return route.fulfill({ path: file })
      return route.fulfill({ status: 404, body: `` })
    })
    if (mode.delivery) await p.addInitScript({ content: frameRecorder() })
    await p.goto(`${origin}/fixture.html`, { waitUntil: `domcontentloaded` })
    if (mode.startAfterRequest)
      await bounded(
        `held faces requested`,
        Promise.all([...heldUrls].map((u) => waits.get(u)!)),
        30000
      )
    if (mode.start) await bounded(`runtime start`, mode.start(p))
    // Every in-page wait is bounded: Playwright's evaluate has no timeout of its
    // own, so a wait that never settles would hold this driver forever.
    // Two frames. A delivered page that WebKit isn't painting yet (see the
    // first-paint premise) runs no frames: then a second is long enough.
    const settle = () =>
      bounded(
        `frame`,
        p.evaluate(
          (unpaintedMs) =>
            new Promise<void>((r) => {
              requestAnimationFrame(() => requestAnimationFrame(() => r()))
              if (unpaintedMs) setTimeout(() => r(), unpaintedMs)
            }),
          mode.delivery ? 1000 : 0
        )
      )
    if (mode.lateMs !== undefined) {
      await settle()
      observe(`loading`, {
        state: `early`,
        snapshot: (await bounded(
          `snapshot`,
          p.evaluate(snapshotProgram)
        )) as Snapshot,
      } satisfies LoadingObservation)
    }
    if (mode.warm) {
      await bounded(
        `fonts ready`,
        p.evaluate(() => document.fonts.ready)
      )
      await settle()
      const snapshot = (await bounded(
        `snapshot`,
        p.evaluate(snapshotProgram)
      )) as Snapshot
      observe(`loading`, {
        state: `warm`,
        snapshot,
      } satisfies LoadingObservation)
      if (mode.probe) observe(`probe`, await bounded(`probe`, mode.probe(p)))
      return
    }
    // Every held face must have been requested: the page is laid out with
    // the fallback and is waiting for exactly these bytes.
    await bounded(
      `held faces requested`,
      Promise.all([...heldUrls].map((u) => waits.get(u)!)),
      30000
    )
    if (mode.delivery) {
      const holdMs = mode.holdMs ?? 1500
      await bounded(
        `hold`,
        p.evaluate(
          (ms) =>
            new Promise<void>((r) => {
              const wait = () =>
                performance.now() >= ms ? r() : setTimeout(wait, 10)
              wait()
            }),
          holdMs
        ),
        holdMs + 30000
      )
    }
    // Local fallback faces load asynchronously when a runtime starts them
    // (Firefox uses none until loaded): with a runtime, observe once one has
    // loaded and none is still loading.
    if (mode.start && !mode.delivery)
      await bounded(
        `runtime fallback faces`,
        p.evaluate(async () => {
          const fallback = () =>
            [...document.fonts].filter((f) => / fallback["']?$/.test(f.family))
          for (let i = 0; i < 500; i++) {
            const faces = fallback()
            if (
              faces.some((f) => f.status === `loaded`) &&
              !faces.some((f) => f.status === `loading`)
            )
              break
            await new Promise((r) => setTimeout(r, 10))
          }
          for (let i = 0; i < 3; i++)
            await new Promise((r) => requestAnimationFrame(() => r(undefined)))
        })
      )
    await settle()
    const cdp =
      receivingBrowserChoice().engine === `chromium`
        ? await context.newCDPSession(p)
        : undefined
    const platform = async () => {
      if (!cdp) return undefined
      await cdp.send(`DOM.enable`)
      await cdp.send(`CSS.enable`)
      const { root } = await cdp.send(`DOM.getDocument`, { depth: -1 })
      const out: Record<string, string[]> = {}
      for (const id of [`heading`, `body`, `after`, `wrap`]) {
        const { nodeId } = await cdp.send(`DOM.querySelector`, {
          nodeId: root.nodeId,
          selector: `[data-block="${id}"] [data-w]`,
        })
        const { fonts } = await cdp.send(`CSS.getPlatformFontsForNode`, {
          nodeId,
        })
        out[id] = fonts.map((f) => f.familyName)
      }
      return out
    }
    // Delivered: states wait for the recorded frames, which say whether
    // each one was painted (see the end of the history).
    const delivered: (LoadingObservation & { t: number })[] = []
    const snap = async (state: string) => {
      const [snapshot, t] = (await bounded(
        `snapshot`,
        p.evaluate(
          (program) => [
            (0, eval)(`(${program})`)() as unknown,
            performance.now(),
          ],
          snapshotProgram.toString()
        )
      )) as [Snapshot, number]
      snapshot.platform = await platform()
      if (mode.delivery) delivered.push({ state, snapshot, t })
      else observe(`loading`, { state, snapshot } satisfies LoadingObservation)
    }
    if (mode.delivery) {
      // The frames painted while the faces were held: the first is the
      // fallback state, each later change a frame state. None painted (WebKit
      // below its visually-non-empty threshold): the fallback state is the
      // layout, and it is marked unpainted at the end.
      const frames = (await bounded(
        `frames`,
        p.evaluate(() =>
          (window as unknown as { __frames: RecordedFrame[] }).__frames.slice()
        )
      )) as RecordedFrame[]
      const platformFonts = await platform()
      for (const [i, f] of frames.entries())
        delivered.push({
          state: i === 0 ? `fallback` : `frame:${i}`,
          snapshot: { ...f.snapshot, platform: platformFonts },
          painted: true,
          t: f.t,
        })
      if (!frames.length) await snap(`fallback`)
    } else await snap(`fallback`)
    if (mode.lateMs !== undefined) {
      await p.waitForTimeout(mode.lateMs)
      await settle()
      await snap(`late`)
    }
    for (const weight of h.order) {
      const url = files.get(weight)!
      if (mode.fail?.includes(weight)) {
        failedUrls.add(url)
        for (const route of held.get(url) ?? [])
          await route.fulfill({ status: 404, body: `` })
        const failed = await bounded(
          `failed face reported`,
          p.evaluate(
            async ([family, w]) => {
              for (let i = 0; i < 1000; i++) {
                const faces = [...document.fonts].filter(
                  (f) =>
                    f.weight === String(w) &&
                    f.status === `error` &&
                    (f.family.replace(/^["']|["']$/g, ``) === family ||
                      /^Type(Asset|Block)Family-[0-9a-f]+$/.test(
                        f.family.replace(/^["']|["']$/g, ``)
                      ))
                )
                if (faces.length) return true
                await new Promise((r) => setTimeout(r, 10))
              }
              return false
            },
            [h.family, weight] as const
          )
        )
        if (!failed)
          throw Error(`setup: failed ${weight} face did not report error`)
        await settle()
        await snap(`${weight}:failed`)
        continue
      }
      released.add(url)
      for (const route of held.get(url) ?? [])
        await route.fulfill({ path: path.join(demo, url) })
      // document.fonts.ready would wait for faces still held; wait for the
      // released weight's own faces instead.
      const loaded = await bounded(
        `released face loaded`,
        p.evaluate(
          async ([family, w]) => {
            const match = () =>
              [...document.fonts].filter(
                (f) =>
                  f.weight === String(w) &&
                  f.status !== `unloaded` &&
                  (f.family.replace(/^["']|["']$/g, ``) === family ||
                    /^Type(Asset|Block)Family-[0-9a-f]+$/.test(
                      f.family.replace(/^["']|["']$/g, ``)
                    ))
              )
            for (let i = 0; i < 1000; i++) {
              const faces = match()
              if (faces.length && faces.every((f) => f.status === `loaded`))
                return true
              await new Promise((r) => setTimeout(r, 10))
            }
            return false
          },
          [h.family, weight] as const
        )
      )
      if (!loaded) throw Error(`setup: released ${weight} face did not load`)
      await settle()
      await snap(String(weight))
    }
    if (mode.delivery) {
      const frames = (await bounded(
        `frames`,
        p.evaluate(() => {
          const w = window as unknown as {
            __frames: RecordedFrame[]
            __stopFrames: boolean
          }
          w.__stopFrames = true
          return w.__frames
        })
      )) as RecordedFrame[]
      mode.onFrames?.(frames)
      const layout = (s: Snapshot) =>
        JSON.stringify([s.blocks, s.controls, s.words])
      for (const { t, ...o } of delivered) {
        // Painted: the last frame painted by the time of this state shows it.
        const shown = frames.filter((f) => f.t <= t).at(-1)
        observe(`loading`, {
          ...o,
          painted:
            o.painted ??
            (shown !== undefined &&
              layout(shown.snapshot) === layout(o.snapshot)),
        } satisfies LoadingObservation)
      }
    }
    if (mode.probe) observe(`probe`, await bounded(`probe`, mode.probe(p)))
    observe(
      `requests`,
      Object.fromEntries(
        [...files].map(([w, url]) => [
          w,
          { requests: requests.get(url) ?? 0, rules: faceRules(url) },
        ])
      )
    )
    await cdp?.detach().catch(() => undefined)
  } finally {
    await context.close()
  }
}
