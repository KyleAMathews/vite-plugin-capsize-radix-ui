/**
 * Each engine's line box from a face's own vertical metrics: normal line height
 * and baseline placement, by engine and platform. The models and their sources
 * are documented in line-box-premise.oracle.test.ts, which measures them.
 */
import path from "node:path"
import { createRequire } from "node:module"
import manifest from "../prototype/dist/manifest.json"
import { firefoxStored } from "./font-size-grid-model"

const require = createRequire(import.meta.url)
const fontkit = createRequire(require.resolve(`@capsizecss/unpack`))(`fontkit`)
const os2 = `OS/2` as const

export interface Face {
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
export function face(family: string): Face {
  const entry = (
    manifest as {
      fonts: { id: string; faces: { weight: number; file: string }[] }[]
    }
  ).fonts.find((f) => f.id === family)
  const record = entry?.faces.find((f) => f.weight === 400) ?? entry?.faces[0]
  if (!record) throw Error(`no face for ${family}`)
  const file = path.resolve(`prototype/dist`, record.file)
  return faceOf(family, file, fontkit.openSync(file))
}

/** A face from an oracle font anchor's vertical metrics (code-font-inputs.ts). */
export function faceFromAnchor(anchor: {
  family: string
  unitsPerEm: number
  vertical: {
    hhea: { ascent: number; descent: number; lineGap: number }
    typo: { ascent: number; descent: number; lineGap: number }
    useTypoMetrics: boolean
    win: { ascent: number; descent: number }
  }
}): Face {
  const v = anchor.vertical
  return {
    family: anchor.family,
    file: ``,
    unitsPerEm: anchor.unitsPerEm,
    ascent: v.hhea.ascent,
    descent: v.hhea.descent,
    lineGap: v.hhea.lineGap,
    useTypoMetrics: v.useTypoMetrics,
    typo: v.typo,
    win: v.win,
  }
}

/** A face from font bytes (TrueType, OpenType or WOFF2), e.g. a prepared input face. */
export function faceFromBytes(family: string, bytes: Uint8Array): Face {
  return faceOf(family, ``, fontkit.create(Buffer.from(bytes)))
}

function faceOf(
  family: string,
  file: string,
  font: {
    unitsPerEm: number
    hhea: { ascent: number; descent: number; lineGap: number }
    [os2]: {
      typoAscender: number
      typoDescender: number
      typoLineGap: number
      winAscent: number
      winDescent: number
      fsSelection: { useTypoMetrics?: boolean }
    }
  }
): Face {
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

export type Model = (
  f: Face,
  size: number,
  line: number | null
) => { height: number; baseline: number }

export const hhea = (f: Face) => ({
  ascent: f.ascent,
  descent: f.descent,
  lineGap: f.lineGap,
})
/** OS/2 typo metrics when USE_TYPO_METRICS is set, else hhea. CoreText (Chromium and WebKit on macOS) ignores the flag. */
export const lineMetrics = (f: Face) => (f.useTypoMetrics ? f.typo : hhea(f))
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
export const models: Record<string, Model> = {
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
  // Linux Chromium matches macOS (measured 2026-12-07, stock Chrome on a remote Linux host).
  "linux/chromium": blink(lineMetrics),
  "linux/firefox": (f, size, line) => geckoFreeType(f, size, line),
}
/**
 * Gecko on Windows, gfxDWriteFont::ComputeMetrics (mozilla-firefox/firefox@9a2dc53c369c, Firefox 159.0, Playwright 1.65.2's base:
 * gfx/thebes/gfxDWriteFonts.cpp#L319-L424; later main renames it
 * InitMetricsFromPlatform and adds a Skrifa path) over DirectWrite's font metrics: the typo metrics when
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
 * Gecko on Linux, from gfxFT2FontBase::InitMetrics and InitExtraMetrics and
 * FreeType (mozilla-firefox/firefox@9a2dc53c369c, Firefox 159.0, Playwright 1.65.2's base: gfx/thebes/gfxFT2FontBase.cpp#L58-L61, #L415-L433,
 * #L572-L584). The size reaches FreeType as 26.6 fixed point,
 * round(size x 64); FreeType's y_scale is FT_DivFix(that, unitsPerEm), 16.16
 * fixed point, so the em is not exactly the CSS size.
 * - With OS/2 USE_TYPO_METRICS set, ascent and descent are the typo metrics
 *   rounded (NS_round). Otherwise FreeType's hhea metrics, ascent ceiled and
 *   descent floored in 26.6 (GRID_FIT_METRICS).
 * - The line height is the typo ascent + descent + gap (whenever typo metrics
 *   exist), at least ascent + descent, rounded; emHeight is rounded.
 * - internal = round(ascent + descent - emHeight); external = line height -
 *   internal - emHeight. ReflowInput's GetNormalLineHeight
 *   (layout/generic/ReflowInput.cpp#L2616-L2626) gives normal as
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
 * on macOS gfxFont::InitMetricsFromSfntTables takes HarfBuzz's ascender,
 * descender and line gap and CalculateDerivedMetrics ceils them
 * (mozilla-firefox/firefox@9a2dc53c369c, Firefox 159.0, Playwright 1.65.2's base: gfx/thebes/gfxFont.cpp#L4284-L4295, #L4409-L4413);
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

/**
 * The largest normal line height any modelled engine gives this face at this
 * size: a line box at least this tall is never raised to normal anywhere.
 */
export const normalInEveryEngine = (f: Face, size: number) =>
  Math.max(
    ...Object.entries(models).map(
      ([key, m]) =>
        // Firefox stores a computed size on 1/60px: its normal is at that size.
        m(f, key.endsWith(`/firefox`) ? firefoxStored(size) : size, null).height
    )
  )

/**
 * Engines whose input editor clips its text at the line box (Chromium and
 * WebKit; Firefox does not), with the metrics each places the line by: CoreText
 * reads hhea on macOS; Chromium elsewhere reads the typo metrics with
 * USE_TYPO_METRICS. Measured 2026-12-12 on a plain page: an Epilogue 18.5px Å
 * loses 2-3 device rows above a 22.2px line box in Chromium and WebKit
 * whatever the content box, and none in Firefox. Chromium clips at the line
 * box's edges rounded to whole CSS px (line-box tops 30.5..31.375px at DPR
 * 1.25 all clip at 31px; WebKit rounds to device px), so its placement owes
 * half a CSS px beyond each line (decision by Kyle Mathews, GitHub
 * KyleAMathews, 2026-12-12).
 */
const clipping: [string, (f: Face) => ReturnType<typeof hhea>][] = [
  [`darwin/chromium`, hhea],
  [`win32/chromium`, lineMetrics],
  [`linux/chromium`, lineMetrics],
  [`darwin/webkit`, hhea],
]

/**
 * The smallest line box at least `from` whose top, in every clipping engine's
 * placement, is at or above the face's ascent line and whose bottom is at or
 * below its descent line, so no ink inside them is clipped. Searched in 1/64px
 * steps (the engines' layout unit).
 */
export function inkCoverInEveryEngine(f: Face, size: number, from: number) {
  const k = size / f.unitsPerEm
  const covers = (line: number) =>
    clipping.every(([key, metrics]) => {
      const m = metrics(f)
      const { baseline } = models[key](f, size, line)
      const room = key.endsWith(`/chromium`) ? 0.5 : 0
      return (
        baseline >= m.ascent * k + room - 1e-9 &&
        line - baseline >= m.descent * k + room - 1e-9
      )
    })
  if (covers(from)) return from
  for (let n = Math.ceil(from * 64); n < Math.ceil(from * 64) + 64 * 64; n++)
    if (covers(n / 64)) return n / 64
  return Number.NaN
}
