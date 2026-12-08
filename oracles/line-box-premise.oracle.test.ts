/**
 * Receiving premise: each engine's normal line height and where it places the
 * baseline inside a line box, from the font's own ascent and descent.
 *
 * ```ts
 * // Inter at 18.5px (hhea 1984/494/0 of 2048): A 17.92px, D 4.46px
 * // normal:   Chromium 22px, WebKit 22px, Firefox 23px
 * // baseline in a 27.75px line: Chromium 20px, WebKit 20.59px, Firefox 20.37px
 * ```
 *
 * Measured 2026-12-07 for all 39 demo families at 12-24px: macOS (Chrome 151,
 * Firefox 157, Playwright WebKit), Windows (the ARM64 VM: Chrome, Firefox) and
 * Linux (an Arclet: stock Chrome, Firefox). A, D and G are the ascent, descent
 * and line gap scaled to the size; L is the line height.
 * - Which metrics: Chromium on Windows and Linux, and Firefox on macOS and
 *   Linux, read the OS/2 typo metrics when USE_TYPO_METRICS is set, else hhea.
 *   CoreText (Chromium and WebKit on macOS) always reads hhea. Firefox on
 *   Windows reads DirectWrite's metrics (typo, else OS/2 win plus the hhea
 *   excess as gap).
 * - Chromium (every OS): normal is round(A) + round(D) + round(G); the
 *   baseline is round(A) plus the half-leading: (L - round(A) - round(D)) / 2
 *   in 1/64px with truncation toward zero, then floored to whole px, so with
 *   negative half-leading (L below A + D) the text sits asymmetrically.
 * - WebKit (macOS): normal as Chromium; the baseline centers the exact
 *   metrics, floored to 1/64px.
 * - Firefox, macOS: A and D ceiled; normal A + D + G.
 * - Firefox, Windows (gfxDWriteFont::ComputeMetrics): A and D rounded, the em
 *   the exact size, internal leading max(A + D - em, 0), external ceil(G).
 * - Firefox, Linux (gfxFT2FontBase::InitMetrics, FreeType): A and D rounded
 *   (typo) or ceiled (hhea, GRID_FIT_METRICS), in FreeType's fixed point; the
 *   em and line height rounded.
 * - Firefox everywhere: normal is 1.2em when internal and external leading
 *   are both zero (ReflowInput's GetNormalLineHeight), and the baseline
 *   centers the whole A and D, on its 1/60px layout unit.
 * The engines can disagree by up to about 0.9px on where the same text sits
 * in the same box, and Firefox's normal can differ from Chromium's by 1-2px.
 * Part of the Firefox premise pass (decision by Kyle Mathews, 2026-12-07).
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

const require = createRequire(import.meta.url)
const fontkit = createRequire(require.resolve(`@capsizecss/unpack`))(`fontkit`)

let browser: Browser | undefined
afterAll(async () => {
  await browser?.close()
})

const engine = receivingBrowserChoice().engine
// LINE_BOX_PREMISE_AS=darwin judges this platform against another
// platform's model: the way to measure whether a model carries over before
// recording it for this platform.
const platform = process.env.LINE_BOX_PREMISE_AS ?? process.platform
/** One layout unit, rounded up (Chromium and WebKit 1/64px, Gecko 1/60px). */
const unit = 0.02
const sizes = [12, 13.3, 16, 18.5, 24]
// 0.6 and 0.8em sit below ascent + descent: negative half-leading.
const factors = [0.6, 0.8, 1, 1.25, 1.5, 2]
/** Every demo family's 400 face (or its first face). */
const families = (manifest as { fonts: { id: string }[] }).fonts.map(
  (f) => f.id
)

interface Face {
  family: string
  file: string
  unitsPerEm: number
  ascent: number
  descent: number
  lineGap: number
  /** OS/2 fsSelection bit 7, and the OS/2 typo metrics it selects. */
  useTypoMetrics: boolean
  typo: { ascent: number; descent: number; lineGap: number }
  /** OS/2 usWinAscent and usWinDescent. */
  win: { ascent: number; descent: number }
}
function face(family: string): Face {
  const entry = (
    manifest as {
      fonts: { id: string; faces: { weight: number; file: string }[] }[]
    }
  ).fonts.find((f) => f.id === family)
  const record = entry?.faces.find((f) => f.weight === 400) ?? entry?.faces[0]
  if (!record) throw Error(`no face for ${family}`)
  const file = path.resolve(`prototype/dist`, record.file)
  const font = fontkit.openSync(file)
  return {
    family,
    file,
    unitsPerEm: font.unitsPerEm,
    ascent: font.hhea.ascent,
    descent: -font.hhea.descent,
    lineGap: font.hhea.lineGap,
    useTypoMetrics: !!font[`OS/2`].fsSelection.useTypoMetrics,
    typo: {
      ascent: font[`OS/2`].typoAscender,
      descent: -font[`OS/2`].typoDescender,
      lineGap: font[`OS/2`].typoLineGap,
    },
    win: { ascent: font[`OS/2`].winAscent, descent: font[`OS/2`].winDescent },
  }
}

interface Sample {
  size: number
  /** null: line-height normal. */
  line: number | null
  height: number
  baseline: number
}

async function measure(f: Face): Promise<Sample[]> {
  browser ??= await launchReceivingBrowser()
  const page = await browser.newPage()
  try {
    await page.setContent(
      `<!doctype html><html lang="en"><body style="margin:0"></body>`
    )
    return await page.evaluate(
      async ({ family, base64, sizes, factors }) => {
        document.fonts.add(
          await new FontFace(family, `url(data:font/woff2;base64,${base64})`, {
            weight: `400`,
            style: `normal`,
          }).load()
        )
        await document.fonts.ready
        const out = []
        for (const size of sizes)
          for (const line of [null, ...factors.map((k) => size * k)]) {
            const style = `font-family:${JSON.stringify(family)};font-size:${size}px;font-weight:400;line-height:${line === null ? `normal` : `${line}px`};width:max-content`
            // The height comes from a plain block. The baseline comes from a
            // second block with a trailing zero-size marker on the baseline:
            // with negative half-leading the baseline can fall below the line
            // box, and the marker would then extend the box's bottom (not its
            // top), so only the plain block's height is the line box.
            const plain = document.createElement(`div`)
            plain.style.cssText = style
            plain.textContent = `Hgyp`
            const marked = document.createElement(`div`)
            marked.style.cssText = style
            marked.innerHTML = `Hgyp<span style="display:inline-block;width:0;height:0;vertical-align:baseline"></span>`
            document.body.append(plain, marked)
            const box = marked.getBoundingClientRect()
            const marker = (
              marked.lastChild as HTMLElement
            ).getBoundingClientRect()
            out.push({
              size,
              line,
              height: plain.getBoundingClientRect().height,
              baseline: marker.top - box.top,
            })
            plain.remove()
            marked.remove()
          }
        return out
      },
      {
        family: f.family,
        base64: fs.readFileSync(f.file).toString(`base64`),
        sizes,
        factors,
      }
    )
  } finally {
    await page.close()
  }
}

type Model = (
  f: Face,
  size: number,
  line: number | null
) => { height: number; baseline: number }

const hhea = (f: Face) => ({
  ascent: f.ascent,
  descent: f.descent,
  lineGap: f.lineGap,
})
/** OS/2 typo metrics when USE_TYPO_METRICS is set, else hhea. CoreText (Chromium and WebKit on macOS) ignores the flag. */
const lineMetrics = (f: Face) => (f.useTypoMetrics ? f.typo : hhea(f))
/** Chromium: each metric rounded for normal; the half-leading floored to whole px. */
const blink =
  (metrics: (f: Face) => ReturnType<typeof hhea>): Model =>
  (f, size, line) => {
    const k = size / f.unitsPerEm,
      m = metrics(f)
    const a = Math.round(m.ascent * k),
      d = Math.round(m.descent * k)
    const height = line ?? a + d + Math.round(m.lineGap * k)
    // CalculateLeadingSpace (line_utils.cc, read 2026-12-07): the line height
    // is a LayoutUnit (1/64px, FromFloatRound); halving it is integer division
    // (truncation toward zero); then .Floor() to whole px.
    const half64 = Math.trunc((Math.round(height * 64) - (a + d) * 64) / 2)
    return { height, baseline: a + Math.floor(half64 / 64) }
  }

/** The measured macOS models; other platforms are not established. */
const models: Record<string, Model> = {
  "darwin/chromium": blink(hhea),
  "darwin/webkit": (f, size, line) => {
    const k = size / f.unitsPerEm,
      m = hhea(f)
    const a = m.ascent * k,
      d = m.descent * k
    const height =
      line ?? Math.round(a) + Math.round(d) + Math.round(m.lineGap * k)
    return {
      height,
      baseline: Math.floor((a + (height - a - d) / 2) * 64) / 64,
    }
  },
  "darwin/firefox": (f, size, line) => gecko(f, size, line, Math.ceil),
  // Windows Chromium matches macOS (measured 2026-12-07, Chrome on the ARM64 VM).
  "win32/chromium": blink(lineMetrics),
  // Windows Firefox rounds ascent and descent instead of ceiling them.
  "win32/firefox": (f, size, line) => geckoDirectWrite(f, size, line),
  // Linux Chromium matches macOS (measured 2026-12-07, stock Chrome on an Arclet).
  "linux/chromium": blink(lineMetrics),
  "linux/firefox": (f, size, line) => geckoFreeType(f, size, line),
}
/**
 * Gecko on Windows, gfxDWriteFont::ComputeMetrics (read 2026-12-07,
 * gecko-dev master) over DirectWrite's font metrics: the typo metrics when
 * USE_TYPO_METRICS is set, else usWinAscent/usWinDescent with a line gap of
 * whatever the hhea line spacing exceeds them by. Ascent and descent are
 * rounded, emHeight is the exact size, internal leading is
 * max(ascent + descent - emHeight, 0) and external leading the line gap
 * ceiled; normal is their sum with emHeight, or 1.2em when both are zero.
 */
function geckoDirectWrite(f: Face, size: number, line: number | null) {
  const k = size / f.unitsPerEm
  const m = f.useTypoMetrics
    ? f.typo
    : {
        ascent: f.win.ascent,
        descent: f.win.descent,
        lineGap: Math.max(
          0,
          f.ascent + f.descent + f.lineGap - (f.win.ascent + f.win.descent)
        ),
      }
  const a = Math.round(m.ascent * k),
    d = Math.round(m.descent * k)
  const internal = Math.max(a + d - size, 0)
  const external = Math.ceil(m.lineGap * k)
  const height =
    line ??
    (internal === 0 && external === 0 ? 1.2 * size : size + internal + external)
  return { height, baseline: a + (height - a - d) / 2 }
}
/**
 * Gecko on Linux, from gfxFT2FontBase::InitMetrics and FreeType (read
 * 2026-12-07, gecko-dev master). The size reaches FreeType as 26.6 fixed point,
 * round(size x 64); FreeType's y_scale is FT_DivFix(that, unitsPerEm), 16.16
 * fixed point, so the em is not exactly the CSS size.
 * - With OS/2 USE_TYPO_METRICS set, ascent and descent are the typo metrics
 *   rounded (NS_round). Otherwise FreeType's hhea metrics, ascent ceiled and
 *   descent floored in 26.6 (GRID_FIT_METRICS).
 * - The line height is the typo ascent + descent + gap (whenever typo metrics
 *   exist), at least ascent + descent, rounded; emHeight is rounded.
 * - internal = round(ascent + descent - emHeight); external = line height -
 *   internal - emHeight. ReflowInput's GetNormalLineHeight gives normal as
 *   their sum, or 1.2 x emHeight when both are zero.
 */
function geckoFreeType(f: Face, size: number, line: number | null) {
  const charSize = Math.round(size * 64)
  const yScale16 = Math.round((charSize * 65536) / f.unitsPerEm)
  const yScale = yScale16 / 65536 / 64
  const mulFix = (units: number) => Math.round((units * yScale16) / 65536)
  const nsRound = (x: number) => Math.floor(x + 0.5)
  const typo = f.typo.ascent !== 0
  const a = f.useTypoMetrics
    ? nsRound(f.typo.ascent * yScale)
    : Math.ceil(mulFix(f.ascent) / 64)
  const d = f.useTypoMetrics
    ? nsRound(f.typo.descent * yScale)
    : -Math.floor(mulFix(-f.descent) / 64)
  const rawLine = typo
    ? (f.typo.ascent + f.typo.descent + f.typo.lineGap) * yScale
    : Math.round(mulFix(f.ascent + f.descent + f.lineGap) / 64)
  const em = nsRound(f.unitsPerEm * yScale)
  const internal = nsRound(a + d - em)
  const lineHeight = nsRound(Math.max(rawLine, a + d))
  const external = lineHeight - internal - em
  const height =
    line ??
    (internal === 0 && external === 0 ? 1.2 * em : em + internal + external)
  return { height, baseline: a + (height - a - d) / 2 }
}
/**
 * Gecko: ascent and descent are made whole (ceil on macOS, round on Windows);
 * a font whose ascent, descent and line gap leave no leading (sum at most the
 * font size) gets 1.2em for normal; the baseline centers the whole metrics.
 */
function gecko(
  f: Face,
  size: number,
  line: number | null,
  whole: (x: number) => number
) {
  const k = size / f.unitsPerEm,
    m = lineMetrics(f)
  const a = whole(m.ascent * k),
    d = whole(m.descent * k),
    g = m.lineGap * k
  const height = line ?? (a + d + g <= size ? 1.2 * size : a + d + g)
  return { height, baseline: a + (height - a - d) / 2 }
}

const law = `line box`
oracleProperty({
  id: `line-box-premise`,
  owns: [`src/typography/text-style.ts#createTextStyle`],
  law: {
    statement: `For every face, size and line height, the engine's normal line height and the baseline's offset inside a line box follow that engine and platform's measured model from the font's own vertical metrics, within one layout unit (${unit}px): Chromium rounds each metric and floors the half-leading to whole px; WebKit rounds each metric for normal and centers the exact metrics, floored to 1/64px; Firefox makes ascent and descent whole by its platform's rule, gives a font with no leading 1.2em, and centers the whole metrics.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-07: measure each engine primitive the models rely on (the Firefox premise pass), then model it.`,
    limits: `Measured on macOS (Chromium, Firefox, WebKit), Windows and Linux (Chromium, Firefox); WebKit on other platforms reports the premise as not established. Linux results depend on the system FreeType build (GRID_FIT_METRICS). All 39 demo families (the 400 face, else the first), sizes 12-24px, normal and 0.6-2em line heights (0.6 and 0.8em give negative half-leading), one line, DPR 1. Inline boxes, mixed fonts, fallback glyphs and ascent/descent overrides are not covered.`,
  },
  histories: {
    enumerated: families.map((family) => ({ family })),
    states: [`measured`],
  },
  reached: () => [`measured`],
  model: () => ({ key: `${platform}/${engine}` }),
  label: (h: { family: string }) => h.family,
  driver: async (h, observe) =>
    observe(`measured`, await measure(face(h.family))),
  check: (h, trace) => {
    const model = models[`${platform}/${engine}`]
    if (!model)
      return violation(
        `measured`,
        `premise not established for ${platform}/${engine}`,
        law
      )
    const samples = trace.find((t) => t.checkpoint === `measured`)?.value as
      | Sample[]
      | undefined
    if (!samples?.length) return violation(`measured`, `no samples`, law)
    const f = face(h.family)
    for (const s of samples) {
      const e = model(f, s.size, s.line)
      const where = `${h.family} ${s.size}px, line-height ${s.line === null ? `normal` : `${s.line.toFixed(3)}px`}`
      if (Math.abs(s.height - e.height) > unit)
        return violation(
          `measured`,
          `${where}: line box ${s.height.toFixed(3)}px, model ${e.height.toFixed(3)}px (${platform}/${engine})`,
          law,
          { actual: s.height, expected: e.height }
        )
      if (Math.abs(s.baseline - e.baseline) > unit)
        return violation(
          `measured`,
          `${where}: baseline ${s.baseline.toFixed(3)}px, model ${e.baseline.toFixed(3)}px (${platform}/${engine})`,
          law,
          { actual: s.baseline, expected: e.baseline }
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `a baseline half a pixel low`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: (t.value as Sample[]).map((s) => ({
                  ...s,
                  baseline: s.baseline + 0.5,
                })),
              }
            : t
        ),
    },
    {
      name: `a normal line one pixel taller`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: (t.value as Sample[]).map((s) =>
                  s.line === null ? { ...s, height: s.height + 1 } : s
                ),
              }
            : t
        ),
    },
  ],
  timeout: 120000,
})
