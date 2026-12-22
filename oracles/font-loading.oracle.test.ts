/**
 * Font loading as optimization: from first paint on the fallback to each
 * loaded face, the page moves as little as the fallback controls allow.
 *
 * ```ts
 * receiveLoading({ family: `Inter`, order: [400, 700] }, themeCss)
 * // fallback → 400 → 700: vertical movement 0 within rounding, then least width change
 * ```
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-01: font loading is
 * an optimization problem, not a limits problem. Controls are a fallback
 * face's size-adjust, ascent/descent/line-gap overrides and the choice of
 * local font. Cost: vertical movement first (its optimum is zero), then the
 * mean per-glyph advance error, rewrapped lines breaking ties. Decision by
 * Kyle Mathews, 2026-12-02: fallback candidates keep the web face's generic
 * class (sans, serif, mono); the metric is optimized within it.
 *
 * The model reads no library output: classes come from Capsize's published
 * categories and a fixed platform-font table, the comparison fallbacks from
 * Capsize's createFontStack, and every cost from the browser's own boxes.
 */
import fs from "node:fs"
import { buildSync } from "esbuild"
import { createFontStack } from "@capsizecss/core"
import { entireMetricsCollection } from "@capsizecss/metrics/entireMetricsCollection"
import { afterAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import manifest from "../prototype/dist/manifest.json"
import { codeAnchors } from "./code-font-inputs"
import * as current from "./css-lowering-current"
import type { LoweringModule } from "./css-lowering-baseline"
import { compile } from "./css-lowering-driver"
import {
  closeLoadingBrowser,
  faceFiles,
  receiveLoading,
  type Delivery,
  type LoadingObservation,
} from "./font-loading-driver"
import {
  cost,
  verticalExcess,
  noWorse,
  platformClass,
  tolerance,
  webClass,
  type Cost,
  type GenericClass,
} from "./font-loading-model"
import { receivingBrowserChoice } from "./browser-launch"
import { fontLoadingSnippet } from "../src/typography/font-loading-snippet"

afterAll(closeLoadingBrowser)

interface History {
  family: string
  order: number[]
}
const histories: History[] = (
  manifest as { fonts: { family: string }[] }
).fonts.map(({ family }) => ({
  family,
  order: [400, 700].filter((w) => faceFiles(family).has(w)),
}))
const quick = process.env.FONT_LOADING_QUICK === `1`
const enumerated = quick ? histories.slice(0, 4) : histories
const label = (h: History) => `${h.family}/${h.order.join(`-`)}`
/**
 * Recorded platform exception (decision by Kyle Mathews, 2026-12-04): in
 * Windows Chromium, synthetic bold leaves the layout x-height (1ex) as it is,
 * where macOS and Linux Chromium raise it by 1/64 em. CSS cannot tell the two
 * apart, so the library sizes synthetic-bold fallbacks for macOS and Linux,
 * and a family that ships no 700 face is not judged there.
 */
const windowsSyntheticBold = (h: History) =>
  !h.order.includes(700) &&
  process.platform === `win32` &&
  receivingBrowserChoice().engine === `chromium`
const windowsSyntheticLimits = `Known platform exception (decision by Kyle Mathews, 2026-12-04): a family that ships no 700 face, in Windows Chromium. Its 700 heading is synthetic bold, which raises the layout x-height (1ex) by 1/64 em in macOS and Linux Chromium and leaves it as it is in Windows Chromium (measured at 1000px: 0.525625 vs 0.510 em for Instrument Serif); canvas ink grows by 1/64 em on both. CSS cannot tell the platforms apart and the library uses no runtime correction, so the fallback is sized for macOS and Linux and Windows moves 1/64 em per synthetic box (Instrument Serif: display 1.0px, heading 0.297px, heading baseline 1.297px). Those histories are not judged in Windows Chromium; Windows Firefox is.`

/** The library's theme CSS for one family (body and headings), Radix adapter, prepared sources. */
function themeOptions(family: string) {
  return {
    baseFontSize: `16px`,
    baseLineHeight: 1.5,
    headerLineHeight: 1.2,
    scaleRatio: 1.25,
    // Authors name the generic class, as CSS stacks do.
    bodyFontFamily: [family, webClass(family)],
    headerFontFamily: [family, webClass(family)],
    codeFontFamily: [`Source Code Pro`, `monospace`],
    bodyWeight: 400,
    paragraphSeparation: { mode: `gap` as const },
    profile: {},
  }
}
function themeCss(family: string) {
  const plan = {
    options: themeOptions(family),
    history: {
      adapter: `radix`,
      className: `typography`,
      density: 1,
      normalization: `css`,
    },
  }
  return compile(
    current as unknown as LoweringModule,
    plan as never,
    codeAnchors
  ).css
}
const preparedSources = JSON.parse(
  fs.readFileSync(`prototype/dist/demo/prepared-font-sources.json`, `utf8`)
) as { cssSources: unknown[] }
/** The same theme as an object, for its runtime API. */
const themeObject = (family: string) =>
  new current.Typography(themeOptions(family) as never, {
    fonts: structuredClone(codeAnchors),
    preparedSources: structuredClone(preparedSources.cssSources) as never,
  })
/**
 * The library's runtime, as an app runs it: loadFonts(theme) starts at page
 * load, before any face arrives, and is not awaited. Firefox needs it to use
 * local fallback faces at all while web faces load.
 */
const runtime = (family: string) => {
  const theme = themeObject(family)
  const byRole = ([`body`, `heading`, `code`] as const).map((role) =>
    theme.renderedFamilies(role)
  )
  return async (page: import("playwright").Page) => {
    await page.addScriptTag({ content: browserBundle() })
    // The app starts loadFonts and does not wait. The harness then waits on
    // the same fallback loads (idempotent) so it observes after they settle.
    await page.evaluate(async (families) => {
      const api = (
        window as unknown as {
          __typographyBrowser: {
            loadFonts: (t: unknown) => Promise<unknown>
            loadFallbackFonts: (t: unknown) => Promise<void>
          }
        }
      ).__typographyBrowser
      const theme = {
        renderedFamilies: (role = `body`) =>
          families[[`body`, `heading`, `code`].indexOf(role)],
      }
      void api.loadFonts(theme)
      await api.loadFallbackFonts(theme)
    }, byRole)
  }
}
/** The library's browser module, for pages. */
let browserModule: string | undefined
const browserBundle = () =>
  (browserModule ??= buildSync({
    entryPoints: [`src/typography/browser.ts`],
    bundle: true,
    format: `iife`,
    globalName: `__typographyBrowser`,
    platform: `browser`,
    write: false,
  }).outputFiles[0].text)

/**
 * The bundled app's delay before its module runs: a median desktop page's
 * 613 KB of JavaScript (Web Almanac 2024, JavaScript chapter) over a 50 Mbps
 * link (about 100 ms) plus about 60 ms to parse it (about 100 ms per MB on a
 * modern desktop; V8 and Cloudflare, 2019). The favorable case: a median
 * phone takes about a second.
 */
const bundleDelayMs = 160
type DeliveryKind = `none` | `bundled` | `inline`
const deliveryKinds: readonly DeliveryKind[] = [`none`, `bundled`, `inline`]
/** The app's module: the library's browser bundle, then loadFonts(theme), not awaited. */
const bundledApp = (family: string) => {
  const theme = themeObject(family)
  const byRole = ([`body`, `heading`, `code`] as const).map((role) =>
    theme.renderedFamilies(role)
  )
  return `${browserBundle()}
const families = ${JSON.stringify(byRole)}
__typographyBrowser.loadFonts({ renderedFamilies: (role = "body") => families[["body", "heading", "code"].indexOf(role)] })`
}
/** The runtime as a page delivers it (see Delivery in the driver). */
const delivery = (kind: DeliveryKind, family: string): Delivery =>
  kind === `none`
    ? { kind }
    : kind === `bundled`
      ? { kind, script: bundledApp(family), delayMs: bundleDelayMs }
      : { kind, html: fontLoadingSnippet(themeObject(family)) }
/**
 * The states a user sees: in delivered histories, those the page painted.
 * WebKit paints nothing until the page is visually non-empty (see the
 * first-paint premise), so a page below its threshold is judged from its
 * first painted frame on.
 */
const visible = (obs: LoadingObservation[]) =>
  obs.filter((o) => o.painted !== false)
/** Release states only: the fallback and each weight's arrival, not the frames between. */
const releases = (obs: LoadingObservation[]) =>
  obs.filter((o) => !o.state.startsWith(`frame:`))
/**
 * Recorded Firefox limit (decision by Kyle Mathews, 2026-12-08): without the
 * font runtime, Firefox uses no local fallback face while a web face loads.
 */
const firefoxWithoutRuntime = (h: { delivery?: DeliveryKind }) =>
  h.delivery === `none` && receivingBrowserChoice().engine === `firefox`
/**
 * Recorded Firefox limit (decision by Kyle Mathews, 2026-12-10): bundled-only
 * delivery. Firefox applies a loaded local() fallback only at the web face's
 * swap timer, which a bundle runs after; the head snippet is the supported
 * delivery. These histories must still show the shift: if Firefox keeps the
 * sized fallback from the first frame, the limit no longer holds.
 */
const firefoxBundled = (h: { delivery?: DeliveryKind }) =>
  h.delivery === `bundled` && receivingBrowserChoice().engine === `firefox`
const bundledLimit = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-10: bundled-only delivery in Firefox is a recorded limit: Firefox applies a loaded local() fallback only at the web face's swap timer, which a bundle runs after; the head snippet is the supported delivery.`
const states = (trace: readonly Observation[], name = `loading`) =>
  trace
    .filter((o) => o.checkpoint === name)
    .map((o) => o.value as LoadingObservation)
/** Each release step: fallback → first weight → … */
const steps = (obs: LoadingObservation[]) =>
  obs.slice(1).map((o, i) => ({
    from: obs[i],
    to: o,
    cost: cost(obs[i].snapshot, o.snapshot),
  }))
/** Whole-load cost: first paint to every face loaded. */
const total = (all: LoadingObservation[]): Cost | undefined => {
  const obs = visible(all)
  return obs.length > 1
    ? cost(obs[0].snapshot, obs.at(-1)!.snapshot)
    : obs.length === 1 && all.length > 1
      ? cost(obs[0].snapshot, obs[0].snapshot)
      : undefined
}

const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-01: font loading is an optimization problem (vertical movement at its known optimum, local optimality of each override, no worse than per-family metric matching, per weight). Decision by Kyle Mathews, 2026-12-02: fallbacks keep the web face's generic class.`
/** How long the web faces stay held after navigation in delivered histories (the driver's default). */
const holdMs = 1500
/** Same text in the same face lays out to the same width; this only absorbs float noise. */
const wordTolerance = 0.01
const limits = `With the library's font runtime delivered as a page delivers it: the inline head snippet (fontLoadingSnippet(theme)) unless a history names another delivery (none; or the app bundle calling loadFonts, run ${bundleDelayMs}ms after its request). The page is observed as a user sees it: from its first frame, every frame whose layout changes, with the web faces held ${holdMs}ms after navigation. Without a runtime Firefox uses no local fallback face while web faces load (a recorded limit; those histories are not judged in Firefox). ${bundledLimit} Those bundled histories must still show the shift in Firefox (calibrated). WebKit paints nothing until the page is visually non-empty (more than 200 characters in fonts that are not loading, or 32x32 image pixels; the first-paint premise): states it did not paint are not judged, and vertical-optimum runs each history with every word in the web family and with system-font site chrome (about 300 characters) that lets WebKit paint the fallback; the other delivered laws use the page with that chrome, so they have painted states to judge in WebKit. Each launched Firefox is warmed past its deferred font-info loader (gfx.font_loader.delay) before its first load: the reset of loaded local() faces when that loader finishes is a recorded Firefox limit (decision by Kyle Mathews, 2026-12-10). Radix adapter, prepared CSS sources, 16px body, 360px frame, demo families at 400 body and 700 heading, DPR 1, the configured browser and its OS's installed fonts. Single-line probes for vertical movement; one wrapping paragraph for width and rewrap. No italic, code, cold-cache or failure histories (separate laws).`

// 1. Known optimum: every release step leaves vertical geometry in place.
oracleProperty({
  id: `font-loading-vertical-optimum`,
  owns: [`src/typography/typography.ts#Typography`],
  law: {
    statement: `For every demo family, from first paint on the fallback through each face's arrival, every single-line block's top, height and first baseline and every control's top and height move at most one layout unit (${tolerance.vertical}px) for each box at or above it, the rounding of boxes that each snap to whole units: vertical movement is at its known optimum, zero.`,
    authority,
    limits: `${limits} ${windowsSyntheticLimits}`,
  },
  histories: {
    enumerated: enumerated.flatMap((h) =>
      deliveryKinds.flatMap((d) =>
        ([`web`, `system`] as const).map((chrome) => ({
          ...h,
          delivery: d,
          chrome,
        }))
      )
    ),
    states: [`loaded`],
  },
  reached: () => [`loaded`],
  model: (h) => ({ family: h.family }),
  driver: (h, observe) =>
    receiveLoading(h, themeCss(h.family), observe, {
      delivery: delivery(h.delivery, h.family),
    }),
  check: (h, trace) => {
    const obs = states(trace)
    if (releases(obs).length !== h.order.length + 1)
      return violation(
        `loading`,
        `expected ${h.order.length + 1} release states, got ${releases(obs).length}`,
        `vertical optimum`
      )
    // The recorded platform exception and Firefox limits (see limits).
    if (windowsSyntheticBold(h) || firefoxWithoutRuntime(h)) return pass
    if (firefoxBundled(h)) {
      // The limit is recorded, not assumed: the bundle's shift is observed.
      const before = obs.slice(
        0,
        obs.findIndex(
          (o) => !o.state.startsWith(`frame:`) && o.state !== `fallback`
        )
      )
      const shifted = steps(before).some(
        (s) => verticalExcess(s.from.snapshot, s.to.snapshot).excess > 1e-6
      )
      return shifted
        ? pass
        : violation(
            `fallback`,
            `${label(h)} (bundled, ${h.chrome} chrome): Firefox kept the sized fallback from the first frame, so the recorded bundled-delivery limit no longer holds`,
            `bundled limit observed`
          )
    }
    for (const s of steps(visible(obs))) {
      const v = verticalExcess(s.from.snapshot, s.to.snapshot)
      if (v.excess > 1e-6)
        return violation(
          s.to.state,
          `${label(h)} (${h.delivery}, ${h.chrome} chrome): ${v.id} moved ${v.move.toFixed(3)}px from ${s.from.state} to ${s.to.state}, past rounding`,
          `vertical optimum`,
          { actual: v.move, expected: 0 }
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `fallback snapshot shifted 1px`,
      law: `vertical optimum`,
      history: { enumerated: 5 },
      corrupt: (trace) =>
        trace.map((t, i) =>
          i === trace.findIndex((o) => o.checkpoint === `loading`)
            ? {
                ...t,
                value: {
                  ...(t.value as LoadingObservation),
                  snapshot: {
                    ...(t.value as LoadingObservation).snapshot,
                    blocks: (t.value as LoadingObservation).snapshot.blocks.map(
                      (b) => ({ ...b, top: b.top + 1 })
                    ),
                  },
                },
              }
            : t
        ),
    },
    // Firefox only: a bundled history whose shift is gone must be reported.
    ...(receivingBrowserChoice().engine === `firefox`
      ? [
          {
            name: `bundled history without its shift`,
            law: `bundled limit observed`,
            history: { enumerated: 2 },
            corrupt: (trace: readonly Observation[]) =>
              trace.filter(
                (t) =>
                  !(
                    t.checkpoint === `loading` &&
                    (t.value as LoadingObservation).state.startsWith(`frame:`)
                  )
              ),
          },
        ]
      : []),
  ],
  timeout: 300000,
})

// 1b. Applied at once: the sized fallback is what the page shows as soon as
// the runtime's fallback loads resolve, not only after the web faces'
// font-display timers.
const appliedAuthority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-10: after the local fallbacks load, loadFonts() adds and deletes a placeholder FontFace so Firefox re-matches and applies the sized fallback before the web face's swap timer.`
/** Largest change in any word's width between two snapshots. */
const wordShift = (a: LoadingObservation, b: LoadingObservation) => {
  let worst = { id: ``, move: 0 }
  for (const w of a.snapshot.words) {
    const v = b.snapshot.words.find((x) => x.id === w.id)
    const move = v ? Math.abs(v.width - w.width) : Infinity
    if (move > worst.move) worst = { id: w.id, move }
  }
  return worst
}
/**
 * Fallback faces: the theme's, or only those whose local() font this OS
 * has. The second is any OS where the stack's most preferred member is
 * installed (Linux with Liberation): no earlier face fails, and a failure's
 * reflow is what otherwise applies the loaded fallback early.
 */
const appliedHistories = enumerated.flatMap((h) =>
  ([`emitted`, `installed`] as const).map((faces) => ({ ...h, faces }))
)
const fallbackFaceRe = /@font-face\s*\{[^}]*local\([^}]*\}/g
/** The theme CSS without the fallback faces whose local() font does not load in the configured browser. */
async function installedOnly(h: History, css: string) {
  const faces = css.match(fallbackFaceRe) ?? []
  let loads: boolean[] | undefined
  await receiveLoading(
    h,
    css,
    (c, v) => {
      if (c === `probe`) loads = v as boolean[]
    },
    {
      warm: true,
      probe: (page) =>
        page.evaluate(
          (srcs) =>
            Promise.all(
              srcs.map((src, i) =>
                new FontFace(`installed-probe-${i}`, src).load().then(
                  () => true,
                  () => false
                )
              )
            ),
          faces.map((r) => /src:\s*([^;}]*)/.exec(r)?.[1] ?? ``)
        ),
    }
  )
  if (!loads) throw Error(`setup: installed faces not probed`)
  const kept = new Set(faces.filter((_, i) => loads![i]))
  return css.replace(fallbackFaceRe, (r) => (kept.has(r) ? r : ``))
}
oracleProperty({
  id: `font-loading-fallback-applied`,
  owns: [`src/typography/browser.ts#loadFallbackFonts`],
  law: {
    statement: `For every demo family, two frames after loadFallbackFonts(theme) resolves, started while the web faces download and with every web face still loading, the page is laid out as it is one second later: every single-line block's top, height and first baseline and every control's top and height within rounding (${tolerance.vertical}px for each box at or above it), and every word's width within ${wordTolerance}px. The sized fallback applies when it has loaded, not at the web faces' font-display timers.`,
    authority: `${authority} ${appliedAuthority}`,
    limits: `${limits} The runtime starts once the page has requested every web face (an app whose script runs after first layout), so its local fallbacks load inside the web faces' swap period; one second covers that period (Firefox: 100ms after each download starts). The web faces stay held throughout, so this judges the fallback state only.`,
  },
  histories: { enumerated: appliedHistories, states: [`applied`] },
  reached: () => [`applied`],
  model: (h) => ({ family: h.family }),
  driver: async (h, observe) => {
    const css = themeCss(h.family)
    await receiveLoading(
      h,
      h.faces === `installed` ? await installedOnly(h, css) : css,
      observe,
      { start: runtime(h.family), startAfterRequest: true, lateMs: 1000 }
    )
  },
  check: (h, trace) => {
    const obs = states(trace)
    const early = obs.find((o) => o.state === `early`)
    const late = obs.find((o) => o.state === `late`)
    if (!early || !late)
      return violation(
        `loading`,
        `${label(h)} (${h.faces} faces): no early or late state`,
        `applied at once`
      )
    const v = verticalExcess(early.snapshot, late.snapshot)
    if (v.excess > 1e-6)
      return violation(
        `late`,
        `${label(h)} (${h.faces} faces): ${v.id} moved ${v.move.toFixed(3)}px between the frame after the fallback loads and one second later, web faces still loading`,
        `applied at once`,
        { actual: v.move, expected: 0 }
      )
    const w = wordShift(early, late)
    if (w.move > wordTolerance)
      return violation(
        `late`,
        `${label(h)} (${h.faces} faces): word ${w.id} changed width by ${w.move.toFixed(3)}px between the frame after the fallback loads and one second later, web faces still loading`,
        `applied at once`,
        { actual: w.move, expected: 0 }
      )
    return pass
  },
  calibrations: [
    {
      name: `early snapshot in the generic family`,
      law: `applied at once`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `loading` &&
          (t.value as LoadingObservation).state === `early`
            ? {
                ...t,
                value: {
                  ...(t.value as LoadingObservation),
                  snapshot: {
                    ...(t.value as LoadingObservation).snapshot,
                    words: (t.value as LoadingObservation).snapshot.words.map(
                      (w) => ({ ...w, width: w.width + 1 })
                    ),
                  },
                },
              }
            : t
        ),
    },
  ],
  timeout: 300000,
})

// 2. Class: in Chromium, the platform font that renders fallback text has the web face's generic class.
// It reads CDP platform fonts, so other engines' lanes do not register it.
if (receivingBrowserChoice().engine === `chromium`)
  oracleProperty({
    id: `font-loading-fallback-class`,
    owns: [`src/typography/typography.ts#Typography`],
    law: {
      statement: `For every demo family, while a face is still loading, the local font that renders its text has the web face's generic class (sans-serif, serif or monospace).`,
      authority,
      limits: `${limits} Chromium only: the rendering font is read through CDP platform fonts.`,
    },
    histories: {
      enumerated,
      states: [...new Set(enumerated.map((h) => webClass(h.family)))],
    },
    reached: (h) => [webClass(h.family)],
    model: (h) => ({ expected: webClass(h.family) }),
    driver: (h, observe) =>
      receiveLoading(h, themeCss(h.family), observe, {
        delivery: delivery(`inline`, h.family),
      }),
    check: (h, trace, m) => {
      const obs = states(trace)
      // Fallback state: every probe; after 400 arrives, the 700 heading is still on its fallback.
      const pending: [LoadingObservation | undefined, string[]][] = [
        [obs[0], [`heading`, `body`, `after`, `wrap`]],
        [
          h.order.includes(700)
            ? obs.find((o) => o.state === `400`)
            : undefined,
          [`heading`],
        ],
      ]
      for (const [o, ids] of pending) {
        if (!o) continue
        for (const id of ids) {
          const fonts = o.snapshot.platform?.[id]
          if (!fonts?.length)
            return violation(
              o.state,
              `${id}: no platform font reported`,
              `fallback class`
            )
          for (const name of fonts) {
            const c = platformClass(name)
            if (c !== m.expected)
              return violation(
                o.state,
                `${label(h)} ${id} renders in ${name} (${c ?? `unclassified`}) while loading; the web face is ${m.expected}`,
                `fallback class`,
                { actual: c ?? name, expected: m.expected }
              )
          }
        }
      }
      return pass
    },
    calibrations: [
      {
        name: `fallback reported as a serif`,
        law: `fallback class`,
        history: { enumerated: 0 },
        corrupt: (trace) =>
          trace.map((t, i) =>
            i === 0
              ? {
                  ...t,
                  value: {
                    ...(t.value as LoadingObservation),
                    snapshot: {
                      ...(t.value as LoadingObservation).snapshot,
                      platform: {
                        heading: [`Times`],
                        body: [`Times`],
                        after: [`Times`],
                        wrap: [`Times`],
                      },
                    },
                  },
                }
              : t
          ),
      },
    ],
    timeout: 300000,
  })

// 3. Beats known approaches: no worse than no adjustment, or Capsize's
// width-matched fallback for the class default font.
const classDefault = {
  "sans-serif": `arial`,
  serif: `timesNewRoman`,
  monospace: `courierNew`,
} as const
const metrics = entireMetricsCollection as unknown as Record<
  string,
  Parameters<typeof createFontStack>[0][number]
>
const camel = (s: string) =>
  s
    .replace(/[^A-Za-z0-9]+(.)?/g, (_, c: string | undefined) =>
      c ? c.toUpperCase() : ``
    )
    .replace(/^./, (c) => c.toLowerCase())
/** Capsize's per-family fallback, appended after every name the theme uses for the family. */
function capsizeVariant(css: string, family: string) {
  const web = metrics[camel(family)]
  const fallback = metrics[classDefault[webClass(family)]]
  const { fontFaces } = createFontStack([web, fallback], {
    fontFaceFormat: `styleString`,
  })
  const name = `${web.familyName} Fallback`
  const names = new RegExp(
    `"(${family.replace(/[.*+?^${}()|[\]\\]/g, `\\$&`)}|Type(?:Asset|Block)Family-[0-9a-f]+)"`,
    `g`
  )
  return `${fontFaces}\n${css.replace(names, (m) => `${m}, "${name}"`)}`
}
/** The library's own local() fallback faces with every metric override removed. */
const unadjusted = (css: string) =>
  css.replace(/@font-face\s*\{[^}]*local\([^}]*\}/g, (rule) =>
    rule.replace(
      /\s*(size-adjust|ascent-override|descent-override|line-gap-override)\s*:[^;}]*;?/g,
      ``
    )
  )
const show = (c: Cost | undefined) =>
  c
    ? `vertical ${c.vertical.toFixed(3)}px, width ${(c.horizontal * 100).toFixed(2)}%, rewrap ${c.rewrap}`
    : `none`

oracleProperty({
  id: `font-loading-known-approaches`,
  owns: [`src/typography/typography.ts#Typography`],
  law: {
    statement: `For every demo family, the whole load (first paint to every face) moves no more than the same theme with its fallback overrides removed, or with Capsize's width-matched fallback for the class's default local font, comparing vertical movement first, then width change, then rewrap.`,
    authority,
    limits: `${limits} Capsize metrics and createFontStack are the comparison; class defaults Arial, Times New Roman and Courier New.`,
  },
  histories: { enumerated, states: [`compared`] },
  reached: () => [`compared`],
  model: (h) => ({ family: h.family }),
  driver: async (h, observe) => {
    const css = themeCss(h.family)
    await receiveLoading(h, css, observe, {
      delivery: delivery(`inline`, h.family),
    })
    for (const [name, variant] of [
      [`unadjusted`, unadjusted(css)],
      [`capsize`, capsizeVariant(css, h.family)],
    ] as const)
      await receiveLoading(
        h,
        variant,
        (c, v) => c === `loading` && observe(`variant:${name}`, v),
        { delivery: delivery(`inline`, h.family) }
      )
  },
  check: (h, trace) => {
    const ours = total(states(trace))
    if (!ours)
      return violation(`loading`, `no loading states`, `known approaches`)
    for (const name of [`unadjusted`, `capsize`]) {
      const theirs = total(states(trace, `variant:${name}`))
      if (!theirs)
        return violation(
          `variant:${name}`,
          `no ${name} states`,
          `known approaches`
        )
      if (!noWorse(ours, theirs))
        return violation(
          `variant:${name}`,
          `${label(h)}: library ${show(ours)}; ${name} ${show(theirs)}`,
          `known approaches`,
          { actual: ours, expected: theirs }
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `library loses to capsize`,
      law: `known approaches`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `loading` &&
          (t.value as LoadingObservation).state === `fallback`
            ? {
                ...t,
                value: {
                  ...(t.value as LoadingObservation),
                  snapshot: {
                    ...(t.value as LoadingObservation).snapshot,
                    blocks: (t.value as LoadingObservation).snapshot.blocks.map(
                      (b) => ({ ...b, top: b.top + 50 })
                    ),
                  },
                },
              }
            : t
        ),
    },
  ],
  timeout: 600000,
})

// 4. No better neighbor: nudging any emitted fallback override never lowers the cost.
const descriptors = [
  `size-adjust`,
  `ascent-override`,
  `descent-override`,
  `line-gap-override`,
] as const
/** A library fallback face: an @font-face rule with a local() source, where it sits, and the @supports condition around it. */
interface FallbackRule {
  rule: string
  offset: number
  condition: string | null
}
/** The @supports blocks of a stylesheet: condition and extent. */
function supportsBlocks(css: string) {
  const blocks: { condition: string; start: number; end: number }[] = []
  for (const m of css.matchAll(/@supports\s*([^{]*)\{/g)) {
    let depth = 1,
      i = m.index! + m[0].length
    for (; i < css.length && depth; i++)
      depth += css[i] === `{` ? 1 : css[i] === `}` ? -1 : 0
    blocks.push({ condition: m[1].trim(), start: m.index!, end: i })
  }
  return blocks
}
const fallbackRules = (css: string): FallbackRule[] => {
  const blocks = supportsBlocks(css)
  return [...css.matchAll(/@font-face\s*\{[^}]*local\([^}]*\}/g)].map((m) => ({
    rule: m[0],
    offset: m.index!,
    condition:
      blocks.find((b) => b.start < m.index! && m.index! < b.end)?.condition ??
      null,
  }))
}
/**
 * What the configured browser makes of the theme's fallback faces: each
 * @supports condition's value, and for each face (by position in
 * fallbackRules) whether its local() source loads, read by loading the same
 * src as a new FontFace.
 */
const fallbackProbe = (css: string) => {
  const conditions = [...new Set(supportsBlocks(css).map((b) => b.condition))]
  const sources = fallbackRules(css).map(
    (r) => /src:\s*([^;}]*)/.exec(r.rule)?.[1] ?? ``
  )
  return (page: import("playwright").Page) =>
    page.evaluate(
      async ([cs, srcs]) => ({
        supported: Object.fromEntries(cs.map((c) => [c, CSS.supports(c)])),
        installed: await Promise.all(
          srcs.map((src, i) =>
            new FontFace(`fallback-probe-${i}`, src).load().then(
              () => true,
              () => false
            )
          )
        ),
      }),
      [conditions, sources] as const
    )
}
interface FallbackProbe {
  supported: Record<string, boolean>
  installed: boolean[]
}
/**
 * The fallback faces this platform renders with. A face applies when its
 * @supports condition (if any) holds in this browser and its local() font is
 * installed. Of those: the faces naming a local font Chromium reports for
 * fallback text, else (other engines) the last one defined for each family
 * and weight, which is the one CSS font matching uses. Indices are positions
 * in `fallbackRules(css)`.
 */
function renderedRules(
  css: string,
  clean: LoadingObservation[],
  probe: FallbackProbe
) {
  const rules = [...fallbackRules(css).entries()].filter(
    ([i, r]) =>
      /size-adjust/.test(r.rule) &&
      probe.installed[i] === true &&
      (r.condition === null || probe.supported[r.condition] === true)
  )
  const used = new Set(
    clean.flatMap((o) => Object.values(o.snapshot.platform ?? {}).flat())
  )
  if (used.size) {
    const named = rules.filter(([, r]) =>
      [...used].some((f) => r.rule.includes(`local(${JSON.stringify(f)})`))
    )
    if (named.length) return named
  }
  const last = new Map<string, [number, FallbackRule]>()
  for (const entry of rules)
    last.set(
      `${/font-family:\s*([^;]*)/.exec(entry[1].rule)?.[1]} ${/font-weight:\s*(\d+)/.exec(entry[1].rule)?.[1]}`,
      entry
    )
  return [...last.values()]
}
/** The stylesheet with one descriptor of the face at `r.offset` moved by `delta` points. */
function nudge(
  css: string,
  r: FallbackRule,
  descriptor: string,
  delta: number
) {
  const re = new RegExp(`(${descriptor}\\s*:\\s*)(-?[0-9.]+)%`)
  const m = re.exec(r.rule)
  const value = m
    ? Number(m[2])
    : descriptor === `size-adjust`
      ? 100
      : undefined
  if (value === undefined) return undefined
  const next = `${descriptor}: ${(value + delta).toFixed(4)}%`
  const changed = m
    ? r.rule.replace(re, next)
    : r.rule.replace(/\}$/, `;${next}}`)
  return css.slice(0, r.offset) + changed + css.slice(r.offset + r.rule.length)
}
oracleProperty({
  id: `font-loading-no-better-neighbor`,
  owns: [`src/typography/typography.ts#Typography`],
  law: {
    statement: `For every demo family and every local fallback face the platform renders with, moving any of its size-adjust, ascent, descent or line-gap overrides one step (0.5 percentage points) up or down never lowers the whole-load vertical movement beyond the vertical tolerance; a neighbor that ties vertically does not beat the library's exact x-height match on width or rewrap.`,
    authority: `${authority} Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-21: when a neighbor ties the library's choice vertically (within the vertical tolerance), the exact x-height match passes; width breaks no vertical tie. This generalizes the 2026-12-04 Space Mono note (a +0.5pp neighbor that tied vertically and won on width; the library keeps the exact match).`,
    limits: `${limits} One step each way per descriptor; a local optimum, not a global one. A theme that emits no fallback faces has no neighbors here; the vertical-optimum law covers it. Width and rewrap judge no vertical tie (2026-12-21); the 2026-12-04 Space Mono case in Linux Chromium (a vertical tie won on width, 7.56% vs 8.01%) is one such tie and is now judged like every other history. ${windowsSyntheticLimits}`,
  },
  histories: { enumerated, states: [`neighbors`] },
  reached: () => [`neighbors`],
  model: (h) => ({ family: h.family }),
  driver: async (h, observe) => {
    const css = themeCss(h.family)
    const clean: unknown[] = []
    let probe: FallbackProbe = { supported: {}, installed: [] }
    await receiveLoading(
      h,
      css,
      (c, v) => {
        if (c === `loading`) clean.push(v)
        if (c === `probe`) probe = v as FallbackProbe
        observe(c, v)
      },
      { delivery: delivery(`inline`, h.family), probe: fallbackProbe(css) }
    )
    for (const [r, rule] of renderedRules(
      css,
      clean as LoadingObservation[],
      probe
    ))
      for (const descriptor of descriptors)
        for (const delta of [-0.5, 0.5]) {
          const variant = nudge(css, rule, descriptor, delta)
          if (!variant) continue
          await receiveLoading(
            h,
            variant,
            (c, v) =>
              c === `loading` &&
              observe(`neighbor:${r}:${descriptor}:${delta}`, v),
            { delivery: delivery(`inline`, h.family) }
          )
        }
  },
  check: (h, trace) => {
    const ours = total(states(trace))
    if (!ours)
      return violation(`loading`, `no loading states`, `no better neighbor`)
    if (windowsSyntheticBold(h)) return pass
    const names = [
      ...new Set(
        trace.map((o) => o.checkpoint).filter((c) => c.startsWith(`neighbor:`))
      ),
    ]
    for (const name of names) {
      // Only less vertical movement beats the exact x-height match
      // (decision 2026-12-21).
      const theirs = total(states(trace, name))
      if (theirs && theirs.vertical < ours.vertical - tolerance.vertical)
        return violation(
          name,
          `${label(h)}: ${name} ${show(theirs)} beats ${show(ours)}`,
          `no better neighbor`,
          {
            actual: ours,
            expected: theirs,
          }
        )
    }
    return pass
  },
  calibrations: [
    {
      // The library's choice moves 1px more vertically than every real
      // neighbor: a vertically better neighbor still fails it.
      name: `a vertically better neighbor`,
      law: `no better neighbor`,
      history: { enumerated: 0 },
      corrupt: (trace) => {
        let first = true
        return trace.map((t) => {
          if (t.checkpoint !== `loading` || !first) return t
          first = false
          const o = structuredClone(t.value) as LoadingObservation
          for (const b of o.snapshot.blocks) b.top += 1
          return { ...t, value: o }
        })
      },
    },
  ],
  // Every nudge is a whole delivered load (the web faces held 1.5s), about
  // 120s per history; the determinism check runs 8 of them twice.
  timeout: 3600000,
})

// 5. Selected-font failure: the page keeps its geometry, the face is
// requested once, and the theme's status names it.
const failing = enumerated.filter((h) => h.order.includes(400))
oracleProperty({
  id: `font-loading-failure`,
  owns: [
    `src/typography/browser.ts#fontStatus`,
    `src/typography/typography.ts#Typography`,
  ],
  law: {
    statement: `For every demo family whose 400 face answers 404 after first paint, the page keeps its geometry (every block and control within one layout unit per box at or above it, through the failure and the 700 face's arrival), the failed face is never requested again (at most once per face rule that names its file), and fontStatus reports that face failed and every loaded one loaded, by authored family.`,
    authority,
    limits: `${limits} One failed weight (400); an HTTP 404, not a network error or a corrupt file.`,
  },
  histories: { enumerated: failing, states: [`failed`] },
  reached: () => [`failed`],
  model: (h) => ({ family: h.family, weights: h.order }),
  driver: (h, observe) => {
    const theme = themeObject(h.family)
    const families = ([`body`, `heading`, `code`] as const).map((role) =>
      theme.renderedFamilies(role)
    )
    return receiveLoading(h, themeCss(h.family), observe, {
      delivery: delivery(`inline`, h.family),
      fail: [400],
      probe: async (page) => {
        await page.addScriptTag({ content: browserBundle() })
        return page.evaluate(
          (byRole) =>
            (
              window as unknown as {
                __typographyBrowser: { fontStatus: (t: unknown) => unknown }
              }
            ).__typographyBrowser.fontStatus({
              renderedFamilies: (role = `body`) =>
                byRole[[`body`, `heading`, `code`].indexOf(role)],
            }),
          families
        )
      },
    })
  },
  check: (h, trace, m) => {
    const obs = states(trace)
    for (const s of steps(visible(obs))) {
      const v = verticalExcess(s.from.snapshot, s.to.snapshot)
      if (v.excess > 1e-6)
        return violation(
          s.to.state,
          `${label(h)}: ${v.id} moved ${v.move.toFixed(3)}px from ${s.from.state} to ${s.to.state} with the 400 face failed`,
          `font failure`
        )
    }
    const requests = trace.find((o) => o.checkpoint === `requests`)?.value as
      | Record<string, { requests: number; rules: number }>
      | undefined
    const failed = requests?.[400]
    if (!failed || failed.requests < 1 || failed.requests > failed.rules)
      return violation(
        `requests`,
        `${label(h)}: the failed face was requested ${failed?.requests} times for ${failed?.rules} face rules naming it`,
        `font failure`,
        { actual: failed?.requests, expected: `1 to ${failed?.rules}` }
      )
    const status = trace.find((o) => o.checkpoint === `probe`)?.value as
      | { family: string; weight: string; status: string }[]
      | undefined
    for (const w of m.weights) {
      const face = status?.find(
        (f) => f.family === m.family && f.weight === String(w)
      )
      const want = w === 400 ? `failed` : `loaded`
      if (face?.status !== want)
        return violation(
          `probe`,
          `${label(h)}: fontStatus reports ${m.family} ${w} as ${face?.status ?? `absent`}, not ${want}`,
          `font failure`,
          { actual: status, expected: want }
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `status hides the failure`,
      law: `font failure`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `probe`
            ? {
                ...t,
                value: (t.value as { status: string }[]).map((f) => ({
                  ...f,
                  status: `loaded`,
                })),
              }
            : t
        ),
    },
    {
      name: `failed face requested again`,
      law: `font failure`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `requests`
            ? {
                ...t,
                value: {
                  ...(t.value as object),
                  400: { requests: 99, rules: 2 },
                },
              }
            : t
        ),
    },
  ],
  timeout: 300000,
})

// 6. Cold and warm: the final geometry is the same whether the faces arrive
// after first paint or are there before it.
oracleProperty({
  id: `font-loading-cold-warm`,
  owns: [`src/typography/typography.ts#Typography`],
  law: {
    statement: `For every demo family with font-display: swap, the geometry once every face has loaded is the same whether the faces arrived after first paint (cold) or were available before first layout (warm): every block and control within one layout unit per box at or above it, and every word's width within one layout unit.`,
    authority,
    limits: `${limits} Warm means the faces are served before first layout; the HTTP cache itself is not exercised (requests are intercepted).`,
  },
  histories: { enumerated, states: [`warm`] },
  reached: () => [`warm`],
  model: (h) => ({ family: h.family }),
  driver: async (h, observe) => {
    const css = themeCss(h.family)
    await receiveLoading(h, css, observe, {
      delivery: delivery(`inline`, h.family),
    })
    await receiveLoading(
      h,
      css,
      (c, v) => c === `loading` && observe(`warm`, v),
      { warm: true }
    )
  },
  check: (h, trace) => {
    const cold = states(trace).at(-1)
    const warm = states(trace, `warm`).at(-1)
    if (!cold || !warm)
      return violation(`warm`, `missing states`, `cold and warm`)
    const v = verticalExcess(cold.snapshot, warm.snapshot)
    const wrapHeight = Math.abs(
      cold.snapshot.blocks.find((b) => b.id === `wrap`)!.height -
        warm.snapshot.blocks.find((b) => b.id === `wrap`)!.height
    )
    const word = Math.max(
      ...cold.snapshot.words.map((a) =>
        Math.abs(
          a.width - warm.snapshot.words.find((b) => b.id === a.id)!.width
        )
      )
    )
    if (
      v.excess > 1e-6 ||
      wrapHeight > tolerance.vertical ||
      word > tolerance.vertical
    )
      return violation(
        `warm`,
        `${label(h)}: cold and warm differ (${v.id} ${v.move.toFixed(3)}px, wrap height ${wrapHeight.toFixed(3)}px, word ${word.toFixed(3)}px)`,
        `cold and warm`
      )
    return pass
  },
  calibrations: [
    {
      name: `warm page laid out on the fallback`,
      law: `cold and warm`,
      history: { enumerated: 0 },
      corrupt: (trace) => {
        const fallback = states(trace)[0]
        return trace.map((t) =>
          t.checkpoint === `warm` ? { ...t, value: fallback } : t
        )
      },
    },
  ],
  timeout: 300000,
})

// 7. loadFonts: a theme's web faces load without its fallbacks. Each
// fallback face names one local font, so on every OS some fail by design and
// document.fonts.load() of the whole stack rejects (Chromium, Firefox).
oracleProperty({
  id: `font-loading-load-fonts`,
  owns: [`src/typography/browser.ts#loadFonts`],
  law: {
    statement: `For every demo family, loadFonts(theme) resolves on first paint, and every web face it reports (each role's authored families at 400 and 700) is loaded, with no fallback face among them.`,
    authority: `${authority} Decision by Kyle Mathews, 2026-12-02: each fallback font gets its own exact face under one family name (Fontaine's structure), with a loader for apps that load fonts by hand.`,
    limits: `${limits} Normal style; italic requests settle but are not required to exist.`,
  },
  histories: { enumerated, states: [`loaded`] },
  reached: () => [`loaded`],
  model: (h) => ({ family: h.family, weights: h.order }),
  driver: (h, observe) => {
    const theme = themeObject(h.family)
    const families = ([`body`, `heading`, `code`] as const).map((role) =>
      theme.renderedFamilies(role)
    )
    return receiveLoading(h, themeCss(h.family), observe, {
      warm: true,
      probe: async (page) => {
        await page.addScriptTag({ content: browserBundle() })
        return page.evaluate(async (byRole) => {
          const api = (
            window as unknown as {
              __typographyBrowser: {
                loadFonts: (t: unknown) => Promise<unknown>
              }
            }
          ).__typographyBrowser
          try {
            return {
              status: await api.loadFonts({
                renderedFamilies: (role = `body`) =>
                  byRole[[`body`, `heading`, `code`].indexOf(role)],
              }),
            }
          } catch (error) {
            return { error: String(error) }
          }
        }, families)
      },
    })
  },
  check: (h, trace, m) => {
    const result = trace.find((o) => o.checkpoint === `probe`)?.value as
      | {
          status?: {
            family: string
            weight: string
            style: string
            status: string
          }[]
          error?: string
        }
      | undefined
    if (!result?.status)
      return violation(
        `probe`,
        `${label(h)}: loadFonts rejected: ${result?.error}`,
        `load fonts`
      )
    if (result.status.some((f) => / fallback$/.test(f.family)))
      return violation(
        `probe`,
        `${label(h)}: a fallback face was reported`,
        `load fonts`
      )
    for (const w of m.weights) {
      const face = result.status.find(
        (f) =>
          f.family === m.family &&
          f.weight === String(w) &&
          f.style === `normal`
      )
      if (face?.status !== `loaded`)
        return violation(
          `probe`,
          `${label(h)}: ${m.family} ${w} is ${face?.status ?? `absent`} after loadFonts`,
          `load fonts`,
          { actual: result.status, expected: `loaded` }
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `loader rejects`,
      law: `load fonts`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `probe`
            ? { ...t, value: { error: `NetworkError` } }
            : t
        ),
    },
    {
      name: `a face left unloaded`,
      law: `load fonts`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `probe`
            ? {
                ...t,
                value: {
                  status: (
                    t.value as { status: { status: string }[] }
                  ).status.map((f) => ({ ...f, status: `unloaded` })),
                },
              }
            : t
        ),
    },
  ],
  timeout: 300000,
})

// 8. Coverage: every class's fallback face has a source each target platform
// ships, so the face loads there (Android and iOS have no receiving lane).
// Independent of the library: the fonts each platform installs by default
// (Android's fonts.xml: Roboto, Noto Serif, Droid Sans Mono; Apple's iOS and
// macOS font lists; Windows' core fonts; Ubuntu's fonts-liberation).
const platformFonts: Record<string, Record<GenericClass, string[]>> = {
  macOS: {
    "sans-serif": [`Helvetica Neue`, `Arial`, `Helvetica`],
    serif: [`Times New Roman`, `Georgia`, `Times`],
    monospace: [`Courier New`, `Menlo`, `Courier`],
  },
  iOS: {
    "sans-serif": [`Helvetica Neue`, `Arial`, `Helvetica`],
    serif: [`Times New Roman`, `Georgia`],
    monospace: [`Courier New`, `Menlo`, `Courier`],
  },
  Windows: {
    "sans-serif": [`Segoe UI`, `Arial`],
    serif: [`Times New Roman`, `Georgia`, `Cambria`],
    monospace: [`Courier New`, `Consolas`],
  },
  Ubuntu: {
    "sans-serif": [`Liberation Sans`, `DejaVu Sans`],
    serif: [`Liberation Serif`, `DejaVu Serif`],
    monospace: [`Liberation Mono`, `DejaVu Sans Mono`],
  },
  Android: {
    "sans-serif": [`Roboto`],
    serif: [`Noto Serif`],
    monospace: [`Droid Sans Mono`],
  },
}
const coverageFamilies = [`Inter`, `Source Serif 4`, `Source Code Pro`]
oracleProperty({
  id: `font-loading-platform-coverage`,
  owns: [`src/typography/fallback-faces.ts#fallbackFaces`],
  law: {
    statement: `For every generic class and every target platform (macOS, iOS, Windows, Ubuntu, Android), the theme's fallback face names a local() source that platform installs by default.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-02: Android is Chrome and iOS is Safari; for now ensure the fallback fonts cover them.`,
    limits: `Default installed fonts only, from each platform's published lists; not whether those faces are metric-exact there. One family per class.`,
  },
  histories: {
    enumerated: coverageFamilies,
    states: [`sans-serif`, `serif`, `monospace`],
  },
  reached: (family) => [webClass(family)],
  model: (family) => ({ generic: webClass(family) }),
  driver: (family, observe) => {
    const css = themeCss(family)
    const names = new Set<string>()
    for (const rule of css.match(/@font-face\s*\{[^}]*local\([^}]*\}/g) ?? [])
      for (const m of rule.matchAll(/local\("([^"]+)"\)/g)) names.add(m[1])
    observe(`sources`, [...names])
  },
  check: (family, trace, m) => {
    const names = (trace[0]?.value ?? []) as string[]
    for (const [platform, fonts] of Object.entries(platformFonts))
      if (!fonts[m.generic].some((f) => names.includes(f)))
        return violation(
          `sources`,
          `${family} (${m.generic}): no fallback source ${platform} ships (${fonts[m.generic].join(`, `)})`,
          `platform coverage`,
          { actual: names, expected: fonts[m.generic] }
        )
    return pass
  },
  calibrations: [
    {
      name: `android font missing`,
      law: `platform coverage`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: (t.value as string[]).filter((n) => n !== `Roboto`),
        })),
    },
  ],
})
