// Independent algebraic reference: ratios in normalized units, direct powers.
// The production logarithmic computation must agree without sharing helpers.
export const referenceMeanWidth = 214949 / 238
export const corpus = `A desk by the window. A notebook with a few good questions. The conditions for good work are often simpler than we expect. We spend a lot of time thinking about what to make. Consistency gives us something to work with. Save changes. New project. Search all documents. Last updated November 22, 2026.`
export function scale(f: {
  xHeight: number
  unitsPerEm: number
  appearance?: { meanGlyphWidth: number }
}) {
  if (!f.appearance) return 1
  const reference =
    Math.pow(1118 / 2048, 5 / 8) * Math.pow(referenceMeanWidth / 2048, 3 / 8)
  const score =
    Math.pow(f.xHeight, 5 / 8) * Math.pow(f.appearance.meanGlyphWidth, 3 / 8)
  return reference * (f.unitsPerEm / score)
}
export const physical = (size: number, f: Parameters<typeof scale>[0]) =>
  size * scale(f)
export const lowercase = (size: number, f: Parameters<typeof scale>[0]) =>
  (physical(size, f) * f.xHeight) / f.unitsPerEm
