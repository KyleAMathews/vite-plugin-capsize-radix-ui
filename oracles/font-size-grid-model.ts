/**
 * The font-size grid, as the models apply it.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-03 (final), with
 * the grid updated for current Firefox on 2026-12-07 ("Snap to 1/60px"):
 * 1. Literal font sizes the library writes are snapped to Firefox's storage
 *    grid at generation time, so every engine renders a literal identically.
 * 2. Models of Firefox store a computed font size as Firefox 158+ does: the
 *    nearest app unit (1/60px, a tie away from zero) from 0.1 to 1024px, else
 *    10 significant bits (servo FontSize::quantize_font_size, bug 2073465).
 *    Each level's computed size is `firefoxStored` of its raw value. Chrome
 *    and WebKit models stay exact and raw.
 * 3. No tolerance is loosened.
 *
 * ```ts
 * firefoxStored(16.03) // → 16.033333… (962/60)
 * firefoxStored(1030.3) // → 1030 (step 2px from 1024px)
 * ```
 */

/** Firefox's storage step for `px`: 1/60px from 0.1 to 1024px, else 2^(floor(log2 px) - 9) px. */
export const gridStep = (px: number) =>
  px >= 0.1 && px < 1024 ? 1 / 60 : 2 ** (Math.floor(Math.log2(px)) - 9)

/** Nearest integer, ties to even: Firefox's storage rounds a tie to the even mantissa. */
export const roundHalfEven = (q: number) => {
  const r = Math.round(q)
  return Math.abs(q % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r
}

/** The value Firefox stores for `px`; non-positive or non-finite input is returned as is. */
export const firefoxStored = (px: number) => {
  if (!Number.isFinite(px) || px <= 0) return px
  const step = gridStep(px)
  // Float noise from the physical-size path must not decide an exact midpoint.
  const q = Math.round((px / step) * 1e9) / 1e9
  // App units: Au::from_f32_px rounds half away from zero. 10-bit grid: ties to even.
  return step === 1 / 60 ? Math.floor(q + 0.5) / 60 : roundHalfEven(q) * step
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

/**
 * The size an engine computes for `size` × `factor`, where `size` is an
 * already computed size (a percentage or em of the parent's font size).
 * Firefox keeps font sizes as float32 (CSSPixelLength), multiplies in float32
 * and then stores the product with Au::from_f32_px, also float32. At an exact
 * app-unit midpoint the float32 product can land on either side:
 * 1466/60 × 0.75 is 1099.5 app units exactly, and Firefox stores 1099
 * (servo values/specified/font.rs quantize_font_size, measured 2026-12-07;
 * mozilla-firefox/firefox@9a2dc53c369c servo/components/style/values/specified/font.rs#L1002-L1005).
 * Chrome and WebKit keep the exact product.
 */
export const computedProduct = (
  size: number,
  factor: number,
  engine: string
) => {
  if (engine !== `firefox`) return size * factor
  const product = Math.fround(Math.fround(size) * Math.fround(factor))
  if (!(product >= 0.1 && product < 1024)) return firefoxStored(product)
  return Math.round(Math.fround(product * 60)) / 60
}
