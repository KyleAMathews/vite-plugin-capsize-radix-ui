// Independent source/native relationship model. No production sizing helpers or
// public codeRole values predict ready DOM geometry.
export const initialWidths = [767, 768, 959, 960, 1535, 1536, 1535, 959, 767]
export const cases = [
  { id: `plain`, path: [`code`] },
  { id: `nested`, path: [`code`, `code`] },
  { id: `bold-before`, path: [`strong`, `code`] },
  { id: `bold-after`, path: [`code`, `strong`] },
  { id: `italic-before`, path: [`em`, `code`] },
  { id: `italic-after`, path: [`code`, `em`] },
  { id: `combined`, path: [`code`, `strong`, `em`, `code`] },
  { id: `sub-before`, path: [`sub`, `code`] },
  { id: `sub-after`, path: [`code`, `sub`, `code`] },
  { id: `sub-bold`, path: [`code`, `sub`, `strong`, `code`] },
]
export function configuration(width, foreign = false) {
  if (foreign)
    return {
      family: `inter`,
      base: 20,
      weight: 400,
      leading: 1.6,
      nominal: 20,
    }
  const changed = width >= 960,
    base = changed ? 18 : 16
  // Tailwind4 theme.css native values: sm=14/16,7xl=72/16,xs=12/16;
  // md includes768 and escaped2xl includes1536 at the fixture's16px root.
  const factor = width >= 1536 ? 0.75 : width >= 768 ? 4.5 : 0.875
  return {
    family: changed ? `literata` : `josefin-sans`,
    base,
    weight: changed ? 700 : 400,
    leading: changed ? 1.4 : 1.5,
    nominal: base * factor,
  }
}
export function appearance(size, face) {
  const reference =
    Math.pow(1118 / 2048, 5 / 8) * Math.pow(214949 / 238 / 2048, 3 / 8)
  return (
    (size * reference * face.unitsPerEm) /
    (Math.pow(face.xHeight, 5 / 8) *
      Math.pow(face.appearance.meanGlyphWidth, 3 / 8))
  )
}
export function predict(anchors, width, area, medium, metadata) {
  const role = configuration(width, area === `foreign`),
    sourceWeight = medium ? 500 : role.weight
  const face = (family, weight, style) => {
    const found = anchors.find(
      (f) => f.family === family && f.weight === weight && f.style === style
    )
    if (!found) throw Error(`Missing trusted face ` + [family, weight, style])
    return found
  }
  const source = face(role.family, sourceWeight, `normal`),
    sourceExact =
      area === `foreign` ||
      metadata === `all` ||
      (metadata === `partial` && sourceWeight === 400)
  return {
    role,
    source,
    sourceExact,
    sourceAdvance:
      (appearance(role.nominal, source) * source.advances.Agypqj) /
      source.unitsPerEm,
    line: role.nominal * role.leading,
    cases: cases.map((c) => {
      const weight = c.path.includes(`strong`) ? 700 : sourceWeight,
        style = c.path.includes(`em`) ? `italic` : `normal`,
        reduced = c.path.filter((x) => x === `sub`).length,
        nominal = role.nominal * Math.pow(0.75, reduced),
        s = face(role.family, weight, style),
        code = face(`source-code-pro`, weight, style),
        exact =
          area === `foreign` ||
          metadata === `all` ||
          (metadata === `partial` && weight === 400 && style === `normal`)
      const physical =
        (((appearance(nominal, s) * s.xHeight) / s.unitsPerEm) *
          0.92 *
          code.unitsPerEm) /
        code.xHeight
      return {
        ...c,
        weight,
        style,
        reduced,
        nominal,
        source: s,
        code,
        exact,
        physical,
        advance: (physical * code.xAdvance) / code.unitsPerEm,
        rawAdvance: (18.5 * code.xAdvance) / code.unitsPerEm,
      }
    }),
  }
}
