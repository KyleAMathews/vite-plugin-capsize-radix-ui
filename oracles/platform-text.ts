/**
 * Receiving premise for horizontal text advances, by platform.
 *
 * macOS (CoreText): Chromium floors the font size to hundredths and a DOM
 * run's advance is quantized once to 1/64 CSS px.
 *
 * Linux Chrome (Skia FreeType): the size given to FreeType is a 26.6 fixed-point
 * value, truncated to 1/64 px (19.68px shapes as 19.671875px), and each glyph
 * advance is quantized to 1/64 px. Measured 2026-12-01 with stock Chrome 156
 * against macOS Chrome 158 for 641 sizes from 8 to 40px: every glyph differs by
 * at most 1/64 px; line boxes and baselines are identical. Playwright's bundled
 * headless shell instead rounds advances to whole pixels; it is not this
 * premise (use CHROME_PATH=/usr/bin/google-chrome). Decision by Kyle Mathews
 * (GitHub KyleAMathews), 2026-12-01: OS-specific rule with the floored size and
 * 1/64 px per glyph, for advances and widths only; clipping, overflow and
 * vertical checks keep the macOS bounds. docs/cross-os-testing.md.
 */
export type AdvancePremise = `exact-size` | `linux-freetype-size-floor`

// The premise belongs to the engine that renders the measured page. An oracle
// that always launches Chromium passes `chromium`, whatever ORACLE_BROWSER says.
export const enginePremise = (
  engine: string,
  platform: string = process.platform
): AdvancePremise =>
  platform === `linux` && engine === `chromium`
    ? `linux-freetype-size-floor`
    : `exact-size`

export const advancePremise = (
  env: Record<string, string | undefined> = process.env,
  platform: string = process.platform
): AdvancePremise => enginePremise(env.ORACLE_BROWSER ?? `chromium`, platform)

/**
 * Expected advance and allowance of a run of `glyphs` glyphs whose advances sum
 * to `units` font units, at CSS font size `size` px. `operations` counts the
 * f32 operations that produced the size (each adds 2^-20 relative error).
 */
export function textAdvance(
  size: number,
  units: number,
  unitsPerEm: number,
  glyphs: number,
  operations = 2,
  premise: AdvancePremise = advancePremise()
): { expected: number; allowance: number } {
  const em = units / unitsPerEm
  const f32 = operations * Math.max(1, size) * 2 ** -20
  if (premise === `exact-size`)
    return { expected: size * em, allowance: (0.01 + f32) * em + 1 / 64 }
  // The hundredths floor can move the 1/64 floor down one more step.
  const floored = Math.floor(size * 64) / 64
  return {
    expected: floored * em,
    allowance: (1 / 64 + f32) * em + glyphs / 64,
  }
}

/**
 * Canvas `measureText` ink bounds are exact outline evidence only under the
 * exact-size premise. Linux Chrome returns hinted, whole-pixel bounds at every
 * magnification: across 39 faces at 8–40px its x ink differs from the outline
 * by up to 6.2%, and by up to 6.0% even relative to Inter. The CSS `cap` unit
 * matches macOS exactly. Decision by Kyle Mathews (GitHub KyleAMathews),
 * 2026-12-01: on Linux, absolute x-height checks use `1cap`; canvas ink is
 * recorded but not judged.
 *
 * Windows (Chrome, Edge and Firefox over DirectWrite): canvas glyph bounds
 * read high, +0.05 to +0.07px at most sizes and up to +0.28px at 9px, while
 * the `1cap` lowercase layout uses is within 0.017px of the outline model for
 * every face (text-reference-scale, measured 2026-12-04 on GitHub x64 and the
 * local ARM64 VM alike). Decision by Kyle Mathews, 2026-12-04: the same
 * premise as Linux; canvas ink is recorded but not judged on Windows. The
 * painted-height tolerance stays tied to the advance premise only.
 *
 * Linux Firefox: canvas ink is hinted to whole pixels like Linux Chrome's
 * (measured 2026-12-09 at about 1022px: alegreya 474 against outline 473.09,
 * playfair-display 529 against 527.36; macOS Firefox and Chrome match the
 * outline). A size-adjusted face's canvas ink is hinted at its nominal size,
 * so an alias and its raw face at the adjusted size read a pixel apart
 * (source-serif-4 700: 9 and 8 at 16.5px). Decision by Kyle Mathews,
 * 2026-12-09: the Linux canvas premise covers every engine; canvas ink is
 * recorded but not judged on Linux. Advances stay judged everywhere.
 */
export const canvasInkIsOutline = (
  premise: AdvancePremise = advancePremise(),
  platform: string = process.platform
): boolean =>
  premise === `exact-size` && platform !== `win32` && platform !== `linux`

/**
 * Allowed difference, in device pixels, between the painted heights of two
 * fonts' ink that should match. Unhinted rasterization (macOS, Windows) keeps
 * 1px for the dark-pixel threshold. Linux hinting snaps each font's x-height
 * to whole pixels independently, so two fonts can drift one more pixel apart.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-01: 2px on Linux.
 * It belongs to the platform's rasterizer, not the engine: Linux Firefox reads
 * the same fontconfig hinting as Linux Chrome (hinting on, hintslight) and
 * paints the same x-heights (4 faces at 40 sizes, 20-180px, measured
 * 2026-12-07). Decision by Kyle Mathews, 2026-12-07: 2px for every engine on
 * Linux, for code painted lowercase and for font-rendering raster heights.
 */
export const paintedHeightTolerance = (
  platform: string = process.platform
): number => (platform === `linux` ? 2 : 1)
