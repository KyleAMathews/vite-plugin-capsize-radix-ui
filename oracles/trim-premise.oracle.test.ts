/**
 * Receiving premise: how each engine applies `text-box-trim`, the way the
 * library uses it. Prose blocks and text styles declare
 * `text-box: trim-both ex alphabetic` with `padding-block-start:
 * calc(X - 1ex)`, so the first baseline lands at X; nested blocks declare
 * `text-box-trim: none` and keep the container's trim on their first and
 * last lines.
 *
 * ```ts
 * // Josefin Sans at 16px (OS/2 sxHeight 378, x glyph 414 of 1000):
 * // trimmed over edge: Chromium 6.625, WebKit 6.609 (x glyph), Firefox 6.05 (sxHeight)
 * ```
 *
 * Measured 2026-12-08 on macOS (Chromium 151, Firefox 159, Playwright WebKit
 * 26.5), standards-mode pages:
 * - Support: all three engines support `text-box` (Firefox from 158).
 * - Over edge `ex`: Chromium and WebKit on macOS take the x glyph's height
 *   (CoreText), Firefox the OS/2 sxHeight. Chromium rounds it to 1/64px
 *   (FontMetrics::FixedXHeight, LayoutUnit::FromFloatRound), WebKit floors
 *   it to 1/64px, Firefox rounds it to its 1/60px unit. The CSS `1ex` length
 *   is the same metric, floored to 1/64px in Chromium and WebKit and rounded
 *   to 1/60px in Firefox, so Chromium's trim can sit 1/64px below `1ex`.
 *   Line heights are rounded to 1/64px in Chromium and WebKit; WebKit
 *   positions later lines exactly and floors each position to 1/64px.
 * - Under edge `alphabetic`: the last line box ends at its baseline.
 * - Propagation: a container's trim reaches its first and last formatted
 *   lines through child blocks, list items, nested lists and blockquotes;
 *   `text-box-trim: none` on the nested block doesn't stop it, and the line
 *   uses the `text-box-edge` of the block that holds it.
 * - Blocking: Chromium and Firefox stop the start trim at block-start padding
 *   or border on an intermediate block, and the end trim at block-end padding
 *   or border (as the spec says). WebKit checks the inline axis instead: it
 *   stops the start trim at inline-start padding or border and the end trim
 *   at inline-end, and trims through block-axis padding and borders. The
 *   library indents lists with margins and sets nested block padding to 0,
 *   so its own blocks are unaffected; author CSS that indents with padding
 *   (the UA list default) loses the trim in WebKit. This is a WebKit bug,
 *   confirmed in Safari 27.0 (2026-12-08) with the repro page
 *   docs/webkit-text-box-trim-padding.html: the spec stops the trim only at
 *   "intervening non-zero padding or borders" (css-inline-3), i.e. on the
 *   block axis. Safari Technology Preview already follows the spec
 *   (2026-12-09). The premise records the shipping WebKit's behaviour, so
 *   this oracle fails when Playwright's WebKit takes the fix; then WebKit
 *   joins the block-axis rule.
 * - An edge above the line box (cap at a tight line height): Chromium and
 *   Firefox grow the line to it, WebKit keeps the line box. The ex edge the
 *   library uses stays inside the line box at the tested line heights.
 * Linux and Windows models are predicted from Skia (FreeType and DirectWrite
 * read the OS/2 sxHeight) and Gecko, not yet measured.
 */
import { afterAll } from "vitest"
import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import type { Browser } from "playwright"
import manifest from "../prototype/dist/manifest.json"
import {
  launchReceivingBrowser,
  receivingBrowserChoice,
} from "./browser-launch"
import { settle } from "./settle"
import { standardsDocument } from "./standards-document"

const require = createRequire(import.meta.url)
const fontkit = createRequire(require.resolve(`@capsizecss/unpack`))(`fontkit`)

let browser: Browser | undefined
afterAll(async () => {
  await browser?.close()
})

const engine = receivingBrowserChoice().engine
const platform = process.env.TRIM_PREMISE_AS ?? process.platform
const families = [
  `inter`,
  `source-serif-4`,
  `bodoni-moda`,
  `space-mono`,
  `josefin-sans`,
  `fraunces`,
] as const
const sizes = [12, 16, 18.5, 24]
const factors = [0.8, 1, 1.25, 1.6]
/** The structural cases run at one size and line height per face. */
const structure = { size: 16, factor: 1.25 }
const exact = 0.002

interface TrimFace {
  family: string
  file: string
  unitsPerEm: number
  /** OS/2 sxHeight, font units (0 when absent). */
  sxHeight: number
  /** The x glyph's top, font units. */
  xGlyph: number
}

function trimFace(family: string): TrimFace {
  const entry = (
    manifest as {
      fonts: {
        id: string
        faces: { weight: number; style: string; file: string }[]
      }[]
    }
  ).fonts.find((f) => f.id === family)
  const record =
    entry?.faces.find((f) => f.weight === 400 && f.style !== `italic`) ??
    entry?.faces[0]
  if (!record) throw Error(`no face for ${family}`)
  const file = path.resolve(`prototype/dist`, record.file)
  const font = fontkit.openSync(file)
  return {
    family,
    file,
    unitsPerEm: font.unitsPerEm,
    sxHeight: font[`OS/2`]?.xHeight ?? 0,
    xGlyph: font.glyphForCodePoint(120).bbox.maxY,
  }
}

const floor64 = (px: number) => Math.floor(px * 64 + 1e-9) / 64
const round64 = (px: number) => Math.round(px * 64) / 64
const round60 = (px: number) => Math.round(px * 60) / 60

/** Each engine's x-height source, in px at `size`. */
function xHeight(f: TrimFace, size: number): number {
  const units =
    platform === `darwin` && engine !== `firefox`
      ? f.xGlyph
      : f.sxHeight > 0
        ? f.sxHeight
        : f.xGlyph
  return (units * size) / f.unitsPerEm
}

interface Model {
  /** The trimmed over edge above the first baseline. */
  edge: number
  /** The CSS 1ex length. */
  ex: number
  /** The used line height. */
  line: number
  /** The trimmed last baseline of two lines. */
  last: number
  /** Tolerance for values derived from the untrimmed baseline. */
  slack: number
  /** Allowed distance between `calc(X - 1ex)` plus the trim and X. */
  pattern: number
}

const models: Record<
  string,
  (f: TrimFace, size: number, factor: number) => Model
> = {
  "darwin/chromium": (f, size, factor) => ({
    edge: round64(xHeight(f, size)),
    ex: floor64(xHeight(f, size)),
    line: round64(size * factor),
    last: round64(xHeight(f, size)) + round64(size * factor),
    pattern: 1 / 64,
    slack: exact,
  }),
  // WebKit positions lines exactly and floors each position to 1/64px.
  "darwin/webkit": (f, size, factor) => ({
    edge: floor64(xHeight(f, size)),
    ex: floor64(xHeight(f, size)),
    line: round64(size * factor),
    last: floor64(xHeight(f, size) + size * factor),
    pattern: 1 / 64,
    slack: 1 / 64 + exact,
  }),
  "darwin/firefox": (f, size, factor) => ({
    edge: round60(xHeight(f, size)),
    ex: round60(xHeight(f, size)),
    line: round60(size * factor),
    last: round60(xHeight(f, size)) + round60(size * factor),
    pattern: 1 / 60,
    slack: exact,
  }),
}
for (const os of [`linux`, `win32`]) {
  models[`${os}/chromium`] = models[`darwin/chromium`]
  models[`${os}/firefox`] = models[`darwin/firefox`]
}

/**
 * WebKit blocks on the inline axis (a WebKit bug, see the header); Chromium
 * and Firefox block on the block axis, as the spec says.
 */
const blocksStart = (side: `top` | `left`) =>
  engine === `webkit` ? side === `left` : side === `top`
const blocksEnd = (side: `bottom` | `right`) =>
  engine === `webkit` ? side === `right` : side === `bottom`

interface Metric {
  size: number
  factor: number
  /** A plain two-line block: first baseline (the untrimmed line). */
  plain: number
  /** A trimmed one-line block's height. */
  one: number
  /** A trimmed two-line block: baselines and height. */
  first: number
  last: number
  height: number
  ex: number
  /** `padding-top: calc(X - 1ex)` plus the trim: the first baseline, and X. */
  pattern: number
  target: number
}

interface Structure {
  name: string
  /** First baseline below the content top of the line's own block. */
  start: number
  /** Below the last baseline to the content bottom of the line's own block. */
  end: number
  /** The holding block's own 1cap, for the edge case. */
  cap: number
}

interface Measured {
  supports: boolean
  metrics: Metric[]
  structures: Structure[]
}

const structureCases = {
  child: [``, ``],
  "list item": [`ul`, ``],
  "list-led item": [`ul-led`, ``],
  "list-led item, padded indent": [`ul-led-pad`, ``],
  blockquote: [`quote`, ``],
  "nested trim none": [``, `text-box-trim:none`],
  "nested edge cap": [``, `text-box-edge:cap alphabetic`],
  "padding-top": [``, `padding-top:1px`],
  "border-top": [``, `border-top:1px solid`],
  "padding-left": [``, `padding-left:1px`],
  "border-left": [``, `border-left:1px solid`],
  "padding-bottom": [``, `padding-bottom:1px`],
  "padding-right": [``, `padding-right:1px`],
  "border-right": [``, `border-right:1px solid`],
} as const

async function measure(f: TrimFace): Promise<Measured> {
  browser ??= await launchReceivingBrowser()
  const page = await browser.newPage()
  try {
    await page.setContent(standardsDocument(`<body style="margin:0"></body>`))
    await page.evaluate(
      async ({ family, base64 }) => {
        document.fonts.add(
          await new FontFace(family, `url(data:font/woff2;base64,${base64})`, {
            weight: `400`,
            style: `normal`,
          }).load()
        )
      },
      { family: f.family, base64: fs.readFileSync(f.file).toString(`base64`) }
    )
    await settle(page)
    return await page.evaluate(
      ({ family, sizes, factors, structure, cases }) => {
        const trim = `text-box:trim-both ex alphabetic`
        const marker = `<span class="m" style="display:inline-block;width:0;height:0;vertical-align:baseline"></span>`
        const lines = `${marker}xgy<br>${marker}xgy`
        const font = (size: number, factor: number) =>
          `font-family:${JSON.stringify(family)};font-size:${size}px;font-weight:400;line-height:${size * factor}px;width:240px`
        const block = (style: string, html: string) => {
          const el = document.createElement(`div`)
          el.style.cssText = style
          el.innerHTML = html
          document.body.append(el)
          return el
        }
        const baselines = (el: Element) => {
          const top = el.getBoundingClientRect().top
          return [...el.querySelectorAll(`.m`)].map(
            (m) => m.getBoundingClientRect().top - top
          )
        }
        const length = (host: Element, value: string) => {
          const probe = document.createElement(`span`)
          probe.style.cssText = `display:inline-block;width:1px;height:${value}`
          host.append(probe)
          const h = probe.getBoundingClientRect().height
          probe.remove()
          return h
        }
        const metrics = []
        for (const size of sizes)
          for (const factor of factors) {
            const base = font(size, factor)
            const plain = block(base, lines)
            const one = block(`${base};${trim}`, `${marker}xgy`)
            const two = block(`${base};${trim}`, lines)
            const target = size * 1.5
            const pattern = block(
              `${base};${trim};padding-top:calc(${target}px - 1ex)`,
              lines
            )
            const [first, last] = baselines(two)
            metrics.push({
              size,
              factor,
              plain: baselines(plain)[0],
              one: one.getBoundingClientRect().height,
              first,
              last,
              height: two.getBoundingClientRect().height,
              ex: length(two, `1ex`),
              pattern: baselines(pattern)[0],
              target,
            })
            for (const el of [plain, one, two, pattern]) el.remove()
          }
        const base = font(structure.size, structure.factor)
        const structures = []
        for (const [name, [shape, inner]] of Object.entries(cases)) {
          // The library indents lists with margins (prose-styles.ts); one
          // case indents the nested list with padding, as UA styles do.
          const html =
            shape === `ul`
              ? `<ul style="margin:0 0 0 20px;padding:0"><li>${lines}</li></ul>`
              : shape === `ul-led` || shape === `ul-led-pad`
                ? `<ul style="margin:0 0 0 20px;padding:0"><li><ul style="margin:0;text-box-trim:none;${shape === `ul-led` ? `margin-left:20px;padding:0` : `padding:0 0 0 20px`}"><li>${lines}</li></ul></li></ul>`
                : shape === `quote`
                  ? `<blockquote style="margin:0 20px"><p style="margin:0;text-box-trim:none">${lines}</p></blockquote>`
                  : `<div style="${inner}">${lines}</div>`
          const outer = block(`${base};${trim}`, html)
          const holder = outer.querySelector(`.m`)!.parentElement!
          const box = holder.getBoundingClientRect()
          const cs = getComputedStyle(holder)
          const top =
            box.top + parseFloat(cs.paddingTop) + parseFloat(cs.borderTopWidth)
          const bottom =
            box.bottom -
            parseFloat(cs.paddingBottom) -
            parseFloat(cs.borderBottomWidth)
          const marks = [...holder.querySelectorAll(`.m`)].map(
            (m) => m.getBoundingClientRect().top
          )
          structures.push({
            name,
            start: marks[0] - top,
            end: bottom - marks[marks.length - 1],
            cap: length(holder, `1cap`),
          })
          outer.remove()
        }
        return {
          supports: CSS.supports(`text-box`, `trim-both ex alphabetic`),
          metrics,
          structures,
        }
      },
      {
        family: f.family,
        sizes,
        factors,
        structure,
        cases: structureCases as unknown as Record<string, [string, string]>,
      }
    )
  } finally {
    await page.close()
  }
}

/** The expected structure result, from the face's own trimmed edge and its untrimmed line. */
function expectStructure(
  name: string,
  m: Model,
  plain: number,
  cap: number
): { start: number; end: number } {
  const untrimmedEnd = m.line - plain
  const start =
    name === `nested edge cap`
      ? cap
      : name === `padding-top` || name === `border-top`
        ? blocksStart(`top`)
          ? plain
          : m.edge
        : name === `padding-left` || name === `border-left`
          ? blocksStart(`left`)
            ? plain
            : m.edge
          : name === `list-led item, padded indent` && engine === `webkit`
            ? plain
            : m.edge
  const end =
    name === `padding-bottom`
      ? blocksEnd(`bottom`)
        ? untrimmedEnd
        : 0
      : name === `padding-right` || name === `border-right`
        ? blocksEnd(`right`)
          ? untrimmedEnd
          : 0
        : 0
  return { start, end }
}

const law = `text-box trim`
oracleProperty({
  id: `trim-premise`,
  owns: [
    `src/typography/text-style.ts#createTextStyle`,
    `src/typography/prose-styles.ts#createProseStyles`,
  ],
  law: {
    statement: `For every face, size and line height, \`text-box: trim-both ex alphabetic\` follows the engine's measured model: it trims the first line to the engine's x-height edge (Chromium and WebKit on macOS: the x glyph, rounded or floored to 1/64px; Firefox: OS/2 sxHeight on its 1/60px unit) and the last line to its baseline; \`padding-top: calc(X - 1ex)\` with the trim puts the first baseline at X within one layout unit; the trim reaches the first and last lines through child blocks, list items, nested lists and blockquotes, past \`text-box-trim: none\`, with the holding block's own edge; and intermediate padding or borders stop it on the engine's measured axis (block axis in Chromium and Firefox, inline axis in WebKit).`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-08: premise oracles pin each engine's text-box-trim behaviour the library relies on.`,
    limits: `Measured on macOS (Chromium 151, Firefox 159, Playwright WebKit 26.5); Linux and Windows models for Chromium and Firefox are predicted from source (OS/2 sxHeight), and WebKit runs on macOS only. Six faces (inter, source-serif-4, bodoni-moda, space-mono, josefin-sans, fraunces; the 400 face), 12-24px, line heights 0.8-1.6em, two lines, DPR 1; structural cases at 16px, 1.25em. Edges outside the line box, inline boxes and mixed fonts are not covered.`,
  },
  histories: {
    enumerated: families.map((family) => ({ family })),
    states: [`measured`],
  },
  reached: () => [`measured`],
  model: () => ({ key: `${platform}/${engine}` }),
  label: (h: { family: string }) => h.family,
  driver: async (h, observe) =>
    observe(`measured`, await measure(trimFace(h.family))),
  check: (h, trace) => {
    const model = models[`${platform}/${engine}`]
    if (!model)
      return violation(
        `measured`,
        `premise not established for ${platform}/${engine}`,
        law
      )
    const m = trace.find((t) => t.checkpoint === `measured`)?.value as
      | Measured
      | undefined
    if (!m?.metrics.length || !m.structures.length)
      return violation(`measured`, `no samples`, law)
    if (!m.supports)
      return violation(`measured`, `text-box is not supported`, law)
    const f = trimFace(h.family)
    const near = (a: number, b: number, tolerance = exact) =>
      Number.isFinite(a) && Math.abs(a - b) <= tolerance
    for (const s of m.metrics) {
      const e = model(f, s.size, s.factor)
      const where = `${h.family} ${s.size}px/${s.factor}`
      const checks: [string, number, number, number?][] = [
        [`one-line height`, s.one, e.edge],
        [`first baseline`, s.first, e.edge],
        [`last baseline`, s.last, e.last],
        [`trimmed height`, s.height, e.last],
        [`1ex`, s.ex, e.ex],
        [`calc(X - 1ex) baseline`, s.pattern, s.target, e.pattern + exact],
      ]
      for (const [what, actual, expected, tolerance] of checks)
        if (!near(actual, expected, tolerance))
          return violation(
            `measured`,
            `${where}: ${what} ${actual.toFixed(4)}px, model ${expected.toFixed(4)}px (${platform}/${engine})`,
            law,
            { actual, expected }
          )
    }
    const e = model(f, structure.size, structure.factor)
    const plain = m.metrics.find(
      (s) => s.size === structure.size && s.factor === structure.factor
    )!.plain
    for (const s of m.structures) {
      const expected = expectStructure(s.name, e, plain, s.cap)
      // Chromium rounds a cap edge to 1/64px and floors 1cap.
      const tolerance = s.name === `nested edge cap` ? 1 / 64 + exact : e.slack
      if (!near(s.start, expected.start, tolerance))
        return violation(
          `measured`,
          `${h.family} ${s.name}: first baseline ${s.start.toFixed(4)}px, model ${expected.start.toFixed(4)}px (${platform}/${engine})`,
          law,
          { actual: s.start, expected: expected.start }
        )
      if (!near(s.end, expected.end, e.slack))
        return violation(
          `measured`,
          `${h.family} ${s.name}: below the last baseline ${s.end.toFixed(4)}px, model ${expected.end.toFixed(4)}px (${platform}/${engine})`,
          law,
          { actual: s.end, expected: expected.end }
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `trimmed edge 1/32px high`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: {
                  ...(t.value as Measured),
                  metrics: (t.value as Measured).metrics.map((s) => ({
                    ...s,
                    first: s.first + 1 / 32,
                  })),
                },
              }
            : t
        ),
    },
    {
      name: `trim lost through a nested list`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => {
          if (t.checkpoint !== `measured`) return t
          const v = t.value as Measured
          const plain = v.metrics.find(
            (s) => s.size === structure.size && s.factor === structure.factor
          )!.plain
          return {
            ...t,
            value: {
              ...v,
              structures: v.structures.map((s) =>
                s.name === `list-led item` ? { ...s, start: plain } : s
              ),
            },
          }
        }),
    },
    {
      name: `blocking on the other axis`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => {
          if (t.checkpoint !== `measured`) return t
          const v = t.value as Measured
          const byName = new Map(v.structures.map((s) => [s.name, s]))
          return {
            ...t,
            value: {
              ...v,
              structures: v.structures.map((s) =>
                s.name === `padding-top`
                  ? { ...s, start: byName.get(`padding-left`)!.start }
                  : s.name === `padding-left`
                    ? { ...s, start: byName.get(`padding-top`)!.start }
                    : s
              ),
            },
          }
        }),
    },
    {
      name: `the calc(X - 1ex) baseline 0.1px off`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: {
                  ...(t.value as Measured),
                  metrics: (t.value as Measured).metrics.map((s) => ({
                    ...s,
                    pattern: s.pattern + 0.1,
                  })),
                },
              }
            : t
        ),
    },
    {
      name: `text-box unsupported`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? { ...t, value: { ...(t.value as Measured), supports: false } }
            : t
        ),
    },
  ],
  timeout: 120000,
})
