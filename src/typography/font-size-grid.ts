/**
 * Literal font sizes sit on Firefox's size grid. Firefox stores a computed
 * font-size with about 10 significant bits, so its step for a size is
 * 2^(floor(log2 size) - 9) px. Chrome and WebKit keep any value, so a literal
 * on this grid renders identically in every engine.
 *
 * Only literals the library writes are snapped, here at generation time. Sizes
 * the author writes, and calc() products the browser computes, are not
 * changed by the library.
 */

/** Firefox's storage step for `px`: 1/32px for 16–32px, 1/16px for 32–64px, … */
export function gridStep(px: number): number {
  return 2 ** (Math.floor(Math.log2(px)) - 9)
}

/**
 * The multiple of `gridStep(px)` Firefox stores for `px`: the nearest, a tie
 * going to the even mantissa. Non-positive, non-finite or subnormal input is returned unchanged.
 */
export function snapFontSize(px: number): number {
  if (!Number.isFinite(px) || px <= 0) return px
  const step = gridStep(px)
  // Subnormal sizes underflow the step to 0: no grid applies, keep the value.
  if (!(step > 0)) return px
  // A size exactly on a midpoint of the grid arrives with float noise from
  // the physical-size path (1e-15 steps either way). Canonicalize the position
  // to 1e-9 of a step first, so every midpoint ties to even as decided.
  const q = Math.round((px / step) * 1e9) / 1e9
  const r = Math.round(q)
  const snapped = (Math.abs(q % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r) * step
  return Number.isFinite(snapped) && snapped > 0 ? snapped : px
}

/** A literal size, as a declaration value. */
export const snappedPx = (px: number) => `${snapFontSize(px)}px`
