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

/**
 * Whether a line box `line` px tall keeps the face's ink between its ascent
 * and descent lines inside it in every engine that clips an input's text at
 * its line box (Chromium and WebKit; Firefox does not). Chromium places the
 * baseline at round(ascent) plus the half-leading in 1/64px, truncated, then
 * floored to whole px; WebKit centers the exact metrics, floored to 1/64px.
 * CoreText (macOS) reads hhea; Chromium elsewhere the selected metrics.
 * Chromium clips at the line box's edges rounded to whole CSS px, so its box
 * keeps half a CSS px beyond each line (decision by Kyle Mathews, GitHub
 * KyleAMathews, 2026-12-12).
 */
export const chromiumClipRoom = 0.5

function coversInk(
  v: VerticalMetrics,
  unitsPerEm: number,
  size: number,
  line: number
) {
  const k = size / unitsPerEm
  const selected = v.useTypoMetrics ? v.typo : v.hhea
  const chromium = (m: VerticalMetrics[`hhea`]) => {
    const a = Math.round(m.ascent * k),
      d = Math.round(m.descent * k)
    const half = Math.trunc((Math.round(line * 64) - (a + d) * 64) / 2)
    return a + Math.floor(half / 64)
  }
  const webkit = (m: VerticalMetrics[`hhea`]) => {
    const a = m.ascent * k,
      d = m.descent * k
    return Math.floor((a + (line - a - d) / 2) * 64) / 64
  }
  return (
    [
      [chromium(v.hhea), v.hhea, chromiumClipRoom],
      [chromium(selected), selected, chromiumClipRoom],
      [webkit(v.hhea), v.hhea, 0],
    ] as const
  ).every(
    ([baseline, m, room]) =>
      baseline >= m.ascent * k + room - 1e-9 &&
      line - baseline >= m.descent * k + room - 1e-9
  )
}

/**
 * The smallest line box at least `from` that keeps the ink between the
 * face's ascent and descent lines in every clipping engine, searched in
 * 1/64px steps. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12:
 * the input line box is max(theme, the face's normal, the smallest box whose
 * top in each engine's placement is at or above the face's ascent line).
 */
export function inkCover(
  v: VerticalMetrics,
  unitsPerEm: number,
  size: number,
  from: number
): number {
  if (coversInk(v, unitsPerEm, size, from)) return from
  const start = Math.ceil(from * 64)
  for (let n = start; n < start + 64 * 64; n++)
    if (coversInk(v, unitsPerEm, size, n / 64)) return n / 64
  return from
}

/** The input line box for a face at a physical size, or undefined without metrics. */
export function inputLineBox(
  theme: number,
  face: { vertical?: VerticalMetrics; unitsPerEm: number } | undefined,
  size: number
): number | undefined {
  if (!face?.vertical || !Number.isFinite(theme) || !(size > 0)) return
  const box = inkCover(
    face.vertical,
    face.unitsPerEm,
    size,
    Math.max(theme, ...normalLineHeights(face.vertical, face.unitsPerEm, size))
  )
  return Number.isFinite(box) && box > 0 ? box : undefined
}

/**
 * The ink cover at the input's own font size, as CSS terms of `1em`, for a
 * raw CSS size the step's literal box was not computed for: the smallest
 * line box each clipping engine needs, in closed form, equal to inkCover's
 * search from zero (checked over every bundled face, 8..40px by 1/8px).
 * - Chromium, per metrics read, with a and d the rounded ascent and descent
 *   and n the whole px a falls short of the ascent line plus its half-px clip
 *   room, ceil(max(0, ascent + 1/2 - a)): its half-leading reaches n px once
 *   the box is a + d - 1/64 + n (2 + 1/64) when n > 0, else a + d - 1/64 (the
 *   halved 1/64px count truncates toward zero), and its bottom keeps the
 *   descent line and its room once the box is a + n + descent + 1/2, rounded
 *   up to 1/64px.
 * - WebKit: its baseline, floored to 1/64px, is at or below the ascent line
 *   once the box is descent + 2 ceil64(ascent) - ascent, rounded up to 1/64px.
 */
export function inkCoverTerms(
  v: VerticalMetrics,
  unitsPerEm: number
): string[] {
  const selected = v.useTypoMetrics ? v.typo : v.hhea
  const em = (units: number) => `${units / unitsPerEm}em`
  const unit = `0.015625px`
  const chromium = (m: VerticalMetrics[`hhea`]) => {
    const a = `round(nearest, ${em(m.ascent)}, 1px)`,
      d = `round(nearest, ${em(m.descent)}, 1px)`,
      n = `round(up, max(0px, ${em(m.ascent)} + ${chromiumClipRoom}px - ${a}), 1px)`
    return [
      `calc(${a} + ${d} - ${unit} + 2.015625 * ${n})`,
      `round(up, calc(${a} + ${n} + ${em(m.descent)} + ${chromiumClipRoom}px), ${unit})`,
    ]
  }
  const webkit = (m: VerticalMetrics[`hhea`]) =>
    `round(up, calc(${em(m.descent)} + 2 * round(up, ${em(m.ascent)}, ${unit}) - ${em(m.ascent)}), ${unit})`
  const metrics =
    selected.ascent === v.hhea.ascent && selected.descent === v.hhea.descent
      ? [v.hhea]
      : [v.hhea, selected]
  return [...metrics.flatMap(chromium), webkit(v.hhea)]
}
