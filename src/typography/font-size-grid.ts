/**
 * Literal font sizes sit on Firefox's size grid. Firefox 158 and later store a
 * computed font-size from 0.1px up to 1024px as a whole number of app units,
 * 1/60px (servo FontSize::quantize_font_size, bug 2073465); outside that range
 * they keep about 10 significant bits, a step of 2^(floor(log2 size) - 9) px,
 * which is itself a whole number of app units from 1024px up. Chrome and
 * WebKit keep any value, so a literal on this grid renders identically in
 * every engine. Decision by Kyle Mathews, 2026-12-07: snap to 1/60px for
 * current Firefox (it replaces the Firefox 157 grid of 2026-12-03).
 *
 * Only literals the library writes are snapped, here at generation time. Sizes
 * the author writes, and calc() products the browser computes, are not
 * changed by the library.
 */

/** One app unit, Firefox's layout unit. */
const appUnit = 1 / 60

/** Firefox's storage step for `px`: 1/60px from 0.1 to 1024px, else 10 significant bits. */
export function gridStep(px: number): number {
  return px >= 0.1 && px < 1024 ? appUnit : 2 ** (Math.floor(Math.log2(px)) - 9)
}

/**
 * The multiple of `gridStep(px)` Firefox stores for `px`: the nearest app unit
 * (a tie away from zero, as Rust's f32::round), or on the 10-bit grid the
 * nearest step with a tie going to the even mantissa. Non-positive, non-finite
 * or subnormal input is returned unchanged.
 */
export function snapFontSize(px: number): number {
  if (!Number.isFinite(px) || px <= 0) return px
  const step = gridStep(px)
  // Subnormal sizes underflow the step to 0: no grid applies, keep the value.
  if (!(step > 0)) return px
  // A size exactly on a midpoint of the grid arrives with float noise from
  // the physical-size path (1e-15 steps either way). Canonicalize the position
  // to 1e-9 of a step first, so every midpoint rounds as decided.
  const q = Math.round((px / step) * 1e9) / 1e9
  const r = Math.round(q)
  const n =
    step === appUnit
      ? Math.floor(q + 0.5)
      : Math.abs(q % 1) === 0.5 && r % 2 !== 0
        ? r - 1
        : r
  const snapped = step === appUnit ? n / 60 : n * step
  return Number.isFinite(snapped) && snapped > 0 ? snapped : px
}

/** A literal size, as a declaration value. */
export const snappedPx = (px: number) => `${snapFontSize(px)}px`
