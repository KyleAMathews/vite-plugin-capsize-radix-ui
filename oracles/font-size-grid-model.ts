/**
 * The font-size grid, as the models apply it.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-03 (final):
 * 1. Literal font sizes the library writes are snapped to Firefox's storage
 *    grid at generation time, so every engine renders a literal identically.
 * 2. Models of Firefox store a computed font size with 10 significant bits:
 *    each level's computed size is `firefoxStored` of its raw value. Chrome and
 *    WebKit models stay exact and raw.
 * 3. No tolerance is loosened.
 *
 * ```ts
 * firefoxStored(16.03) // → 16.03125 (step 1/32 for 16–32px)
 * firefoxStored(130.3) // → 130.25 (step 1/8 for 64–128px)
 * ```
 */

/** Firefox's storage step for `px`: 2^(floor(log2 px) - 9) px. */
export const gridStep = (px: number) => 2 ** (Math.floor(Math.log2(px)) - 9)

/** Nearest integer, ties to even: Firefox's storage rounds a tie to the even mantissa. */
export const roundHalfEven = (q: number) => {
  const r = Math.round(q)
  return Math.abs(q % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r
}

/**
 * The literals nearest to `px`. At a midpoint of the grid, within float noise,
 * the decision does not choose a side: both neighbours are nearest, and either
 * may be what the library emits (the float path of `physicalFontSize` decides).
 */
export const literalCandidates = (px: number): number[] => {
  if (!Number.isFinite(px) || px <= 0) return [px]
  const step = gridStep(px)
  const q = px / step
  const lo = Math.floor(q)
  if (Math.abs(q - lo - 0.5) < 1e-9) return [lo * step, (lo + 1) * step]
  return [literalSize(px)]
}

/** The value Firefox stores for `px`, ties to even; non-positive or non-finite input is returned as is. */
export const firefoxStored = (px: number) => {
  if (!Number.isFinite(px) || px <= 0) return px
  const step = gridStep(px)
  return roundHalfEven(px / step) * step
}

/** A library literal: the snapped value the generated CSS declares. */
export const literalSize = firefoxStored

/** Distance from `px` to the nearest multiple of its grid step. */
export const offGrid = (px: number) => {
  if (!Number.isFinite(px) || px <= 0) return 0
  const step = gridStep(px)
  return Math.abs(px / step - Math.round(px / step)) * step
}

/**
 * The size an engine computes for a raw (calc-product) size: Firefox stores
 * it on its grid, Chrome and WebKit keep it exact.
 */
export const computedSize = (px: number, engine: string) =>
  engine === `firefox` ? firefoxStored(px) : px
