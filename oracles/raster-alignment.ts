/**
 * Raster comparisons align the actual and reference images by up to one
 * device pixel row or column before comparing ink. At a fractional device
 * pixel ratio (1.25x, 1.5x) CSS pixels don't land on device pixels, so text
 * that sits at different fractional positions snaps to the device grid one
 * row apart while painting the same glyphs. Decision by Kyle Mathews (GitHub
 * KyleAMathews), 2026-12-08: raster comparisons align by up to one device
 * pixel row or column; at fractional device pixel ratios, text snaps to the
 * device grid from different fractional positions.
 *
 * The allowance is counted in device pixels, so the rule is the same at every
 * ratio. Positions are compared in whole device rows, not in CSS px divided by
 * the ratio (|20 - 19.2| is 0.8000000000000007 in floating point, more than
 * the 0.8 one row is at 1.25x).
 *
 * ```ts
 * withinDeviceRows(20, 19.2, 1.25) // → true: one device row at 1.25x
 * withinDeviceRows(20, 18.4, 1.25) // → false: two device rows
 * ```
 */
import { matchInk, type InkPixel } from "./ink-transport"

export interface Raster {
  width: number
  height: number
  data: Uint8Array
}

/** Whether CSS positions `a` and `b` are at most `rows` whole device rows apart. */
export const withinDeviceRows = (
  a: number,
  b: number,
  dpr: number,
  rows = 1
): boolean => Math.abs(Math.round((a - b) * dpr)) <= rows

/**
 * The shifts searched, in preference order. Rows only: the ink matcher
 * (`matchInk`, and the dark-point match) already accepts each pixel one device
 * pixel away in any direction, which is the one-column alignment. Searching
 * columns too would stack with it and accept two. A row shift is still needed
 * because the judged band (the font's ascent and descent lines) clips the
 * lanes' rows: shifted ink loses a row at the band edge in one lane only.
 */
export const deviceShifts: readonly { dx: number; dy: number }[] = [
  { dx: 0, dy: 0 },
  { dx: 0, dy: -1 },
  { dx: 0, dy: 1 },
]

export interface PaintBox {
  left: number
  right: number
  top: number
  bottom: number
}

/**
 * Compare the actual lane (lane 0) of one sample row against its reference
 * lane (lane 1). Lanes start at CSS x 12 and 312 and are 280 CSS px wide;
 * the row starts at CSS y `rowTop` and is `rowHeight` tall. With `lines`
 * (an unmodified hosted font) only rows between the font's ascent and
 * descent lines are judged; reference ink outside them is counted.
 *
 * The actual lane is read at the shift of at most one device row and column
 * that best overlaps the reference's ink points. Counts, mass and the spatial
 * match use that shift; reported tops and bottoms are the unshifted ones, so a
 * position check on them still sees the real offset.
 *
 * `raise` reads the actual lane that many device rows higher, as if it were
 * painted that much lower; `shifts` replaces the searched alignments. The
 * WebKit placeholder allowance compares a placeholder raised by one row with
 * no further shift.
 */
export function compareLanes(
  p: Raster,
  {
    rowTop,
    rowHeight,
    ink,
    lines = null,
    dpr,
    raise = 0,
    shifts = deviceShifts,
  }: {
    rowTop: number
    rowHeight: number
    ink: PaintBox | null
    lines?: { ascent: number; descent: number } | null
    dpr: number
    raise?: number
    shifts?: readonly { dx: number; dy: number }[]
  }
) {
  const rowPixels = Math.round(rowHeight * dpr),
    laneWidth = 280 * dpr
  const first = lines ? Math.max(0, Math.ceil(lines.ascent * dpr)) : 0
  const last = lines
    ? Math.min(rowPixels, Math.floor(lines.descent * dpr))
    : rowPixels
  const origin = Math.round(rowTop * dpr)
  // Byte index of lane pixel (x, y), or -1 outside the row's own pixels: a
  // shifted read never borrows ink from a neighbouring sample row.
  const read = (lane: number, x: number, y: number) =>
    y < 0 || y >= rowPixels
      ? -1
      : ((origin + y) * p.width + Math.round((12 + lane * 300) * dpr) + x) * 4
  const at = (lane: number, x: number, y: number) =>
    read(lane, x, lane === 0 ? y - raise : y)
  const alphaAt = (i: number) =>
    i < 0 ? 0 : 765 - p.data[i] - p.data[i + 1] - p.data[i + 2]
  const dark = (i: number) =>
    i >= 0 && p.data[i] < 90 && p.data[i + 1] < 90 && p.data[i + 2] < 90
  // Ink points are pixels with every channel below 90. Where antialiasing
  // never gets that dark in the reference lane (thin small text on Linux
  // FreeType grayscale, light placeholders), the same relative cutoff, 65% of
  // the reference lane's darkest coverage, applies to both lanes instead.
  let referenceDark = false,
    referenceMax = 0
  for (let y = first; y < last; y++)
    for (let x = 0; x < laneWidth; x++) {
      const i = at(1, x, y)
      referenceDark ||= dark(i)
      referenceMax = Math.max(referenceMax, alphaAt(i))
    }
  const isInk = referenceDark
    ? dark
    : (i: number) => referenceMax > 0 && alphaAt(i) >= 0.65 * referenceMax
  const scan = (lane: number, dx = 0, dy = 0) => {
    const points = new Set<string>()
    let top = p.height,
      bottom = -1
    for (let y = first; y < last; y++)
      for (let x = 0; x < laneWidth; x++)
        if (isInk(at(lane, x + dx, y + dy))) {
          points.add(`${x},${y}`)
          top = Math.min(top, y)
          bottom = Math.max(bottom, y)
        }
    return { points, top, bottom }
  }
  const reference = scan(1),
    unshifted = scan(0)
  let best = { shift: shifts[0], actual: unshifted, overlap: -1 }
  for (const shift of shifts) {
    const actual =
      shift.dx || shift.dy ? scan(0, shift.dx, shift.dy) : unshifted
    let overlap = 0
    for (const s of actual.points) if (reference.points.has(s)) overlap++
    if (overlap > best.overlap) best = { shift, actual, overlap }
  }
  const { dx, dy } = best.shift
  const unmatched = (a: Set<string>, b: Set<string>) =>
    [...a].filter((s) => {
      const [x, y] = s.split(`,`).map(Number)
      for (let ox = -1; ox <= 1; ox++)
        for (let oy = -1; oy <= 1; oy++)
          if (b.has(`${x + ox},${y + oy}`)) return false
      return true
    }).length
  let actualMass = 0,
    referenceMass = 0
  const actualInk: InkPixel[] = [],
    referenceInk: InkPixel[] = []
  // The original source's measured ink bounds plus two device pixels include
  // antialias coverage. Both lanes use this same rectangle (the actual one at
  // the chosen shift); thresholded dark points remain spatial diagnostics and
  // never choose the mass region.
  if (!ink || !Object.values(ink).every(Number.isFinite)) {
    actualMass = NaN
    referenceMass = NaN
  } else {
    const left = Math.max(0, Math.floor(ink.left * dpr) - 2),
      right = Math.min(laneWidth, Math.ceil(ink.right * dpr) + 2)
    const top = Math.max(first, Math.floor(ink.top * dpr) - 2),
      bottom = Math.min(last, Math.ceil(ink.bottom * dpr) + 2)
    for (let y = top; y < bottom; y++)
      for (let x = left; x < right; x++) {
        const a = alphaAt(at(0, x + dx, y + dy)),
          r = alphaAt(at(1, x, y))
        actualMass += a / 765
        if (a > 0) actualInk.push({ x, y, alpha: a })
        referenceMass += r / 765
        if (r > 0) referenceInk.push({ x, y, alpha: r })
      }
  }
  const matchedMass = matchInk(actualInk, referenceInk) / 765
  // Reference ink rows outside the judged band, above and below it.
  const outside = { above: 0, below: 0 }
  if (lines)
    for (let y = 0; y < rowPixels; y++) {
      if (y >= first && y < last) continue
      for (let x = 0; x < laneWidth; x++)
        if (isInk(at(1, x, y))) {
          outside[y < first ? `above` : `below`]++
          break
        }
    }
  return {
    outsideAbove: outside.above,
    outsideBelow: outside.below,
    actualMass,
    referenceMass,
    missingMass: Math.max(0, referenceMass - matchedMass),
    extraMass: Math.max(0, actualMass - matchedMass),
    actualCount: best.actual.points.size,
    referenceCount: reference.points.size,
    actualTop: unshifted.top / dpr,
    actualBottom: unshifted.bottom / dpr,
    referenceTop: reference.top / dpr,
    referenceBottom: reference.bottom / dpr,
    missing: unmatched(reference.points, best.actual.points),
    extra: unmatched(best.actual.points, reference.points),
    // The chosen alignment, in device pixels (flat, so every field is a number).
    shiftX: dx,
    shiftY: dy,
  }
}

/** The native-input paint law's verdict on one comparison (`compareLanes`). */
export const paintComplete = (
  k: ReturnType<typeof compareLanes> | null | undefined,
  dpr: number,
  rows = 1
): boolean =>
  !(
    !k ||
    k.referenceCount === 0 ||
    k.actualCount === 0 ||
    !withinDeviceRows(k.actualTop, k.referenceTop, dpr, rows) ||
    !withinDeviceRows(k.actualBottom, k.referenceBottom, dpr, rows) ||
    k.missing > k.referenceCount * 0.02 ||
    k.extra > k.actualCount * 0.02 ||
    k.actualCount < k.referenceCount * 0.97
  )
