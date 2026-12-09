import type { VerticalMetrics } from "./code-roles"

/**
 * A native single-line input's line box: the larger of the theme's line
 * height and the face's normal line height in every engine. Firefox and
 * WebKit never let an input's line box go below normal, and Chromium swaps in
 * normal under its own rules, so a line box at least every engine's normal is
 * kept as written everywhere and never clips ink inside ascent and descent.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-07.
 *
 * Normal line height by engine and platform, from the face's tables:
 * - Chromium: round(ascent) + round(descent) + round(lineGap). It reads hhea on
 *   macOS (CoreText), and elsewhere the OS/2 typo metrics when
 *   USE_TYPO_METRICS is set, else hhea. WebKit (macOS) as Chromium on macOS.
 * - Firefox, macOS: ceil(ascent) + ceil(descent) + lineGap, same tables as
 *   Chromium off macOS; 1.2em when that leaves no leading (sum at most the
 *   size).
 * - Firefox, Windows (DirectWrite): the typo metrics when USE_TYPO_METRICS is
 *   set, else usWinAscent/Descent with the hhea excess as line gap; ascent
 *   and descent rounded, internal leading max(a + d - size, 0), external
 *   ceil(gap); 1.2em when both leadings are zero.
 * - Firefox, Linux (FreeType): the size in 26.6 fixed point and a 16.16
 *   y scale; typo ascent and descent rounded when USE_TYPO_METRICS is set,
 *   else hhea ascent ceiled and descent floored in 26.6; the line height
 *   rounded; 1.2em when both leadings are zero.
 */
export function normalLineHeights(
  v: VerticalMetrics,
  unitsPerEm: number,
  size: number
): number[] {
  const k = size / unitsPerEm
  // Firefox stores a computed font size on whole app units (1/60px), so its
  // normal is that of the stored size, not the exact one.
  const gecko = Math.round(size * 60) / 60
  const selected = v.useTypoMetrics ? v.typo : v.hhea
  const rounded = (m: VerticalMetrics[`hhea`]) =>
    Math.round(m.ascent * k) +
    Math.round(m.descent * k) +
    Math.round(m.lineGap * k)
  const firefoxMac = (size: number) => {
    const k = size / unitsPerEm
    const sum =
      Math.ceil(selected.ascent * k) +
      Math.ceil(selected.descent * k) +
      selected.lineGap * k
    return sum <= size ? 1.2 * size : sum
  }
  const firefoxWindows = (size: number) => {
    const k = size / unitsPerEm
    const m = v.useTypoMetrics
      ? v.typo
      : {
          ascent: v.win.ascent,
          descent: v.win.descent,
          lineGap: Math.max(
            0,
            v.hhea.ascent +
              v.hhea.descent +
              v.hhea.lineGap -
              v.win.ascent -
              v.win.descent
          ),
        }
    const a = Math.round(m.ascent * k),
      d = Math.round(m.descent * k)
    const internal = Math.max(a + d - size, 0),
      external = Math.ceil(m.lineGap * k)
    return internal === 0 && external === 0
      ? 1.2 * size
      : size + internal + external
  }
  const firefoxLinux = (size: number) => {
    const y16 = Math.round((Math.round(size * 64) * 65536) / unitsPerEm)
    const scale = y16 / 65536 / 64
    const fixed = (units: number) => Math.round((units * y16) / 65536)
    const half = (x: number) => Math.floor(x + 0.5)
    const a = v.useTypoMetrics
      ? half(v.typo.ascent * scale)
      : Math.ceil(fixed(v.hhea.ascent) / 64)
    const d = v.useTypoMetrics
      ? half(v.typo.descent * scale)
      : -Math.floor(fixed(-v.hhea.descent) / 64)
    const raw =
      v.typo.ascent !== 0
        ? (v.typo.ascent + v.typo.descent + v.typo.lineGap) * scale
        : Math.round(
            fixed(v.hhea.ascent + v.hhea.descent + v.hhea.lineGap) / 64
          )
    const em = half(unitsPerEm * scale)
    const internal = half(a + d - em)
    const line = half(Math.max(raw, a + d))
    const external = line - internal - em
    return internal === 0 && external === 0
      ? 1.2 * em
      : em + internal + external
  }
  return [
    rounded(v.hhea), // Chromium and WebKit on macOS
    rounded(selected), // Chromium on Windows and Linux
    firefoxMac(gecko),
    firefoxWindows(gecko),
    firefoxLinux(gecko),
  ]
}

/** The input line box for a face at a physical size, or undefined without metrics. */
export function inputLineBox(
  theme: number,
  face: { vertical?: VerticalMetrics; unitsPerEm: number } | undefined,
  size: number
): number | undefined {
  if (!face?.vertical || !Number.isFinite(theme) || !(size > 0)) return
  const box = Math.max(
    theme,
    ...normalLineHeights(face.vertical, face.unitsPerEm, size)
  )
  return Number.isFinite(box) && box > 0 ? box : undefined
}
