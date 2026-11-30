import { codeAnchors } from "./code-font-inputs"
import { physical } from "./apparent-size-model"
export const scalarInlineWidths = [639, 640, 639] as const
export const scalarInlineFamilies = [`josefin-sans`, `literata`] as const
export const scalarInlineRoles = [`body`, `heading`] as const
export interface ScalarInlineHistory {
  metadata: `all` | `none` | `partial`
}
export const scalarInlineHistories: ScalarInlineHistory[] = [
  { metadata: `all` },
  { metadata: `none` },
  { metadata: `partial` },
]
export const scalarInlineStates = [
  `all`,
  `none`,
  `partial`,
  `sole-shadcn`,
  `body-heading-inline-code`,
  `source-swap-return`,
] as const
export const scalarInlineReached = (h: ScalarInlineHistory) => [
  h.metadata,
  `sole-shadcn`,
  `body-heading-inline-code`,
  `source-swap-return`,
]
const provenance = (face: (typeof codeAnchors)[number]) => ({
  family: face.family,
  weight: face.weight,
  style: face.style,
  resource: face.resource,
  synthesis: face.synthesis,
  capHeight: face.capHeight,
  unitsPerEm: face.unitsPerEm,
  xHeight: face.xHeight,
  appearance: face.appearance,
})
// Authored role sizes, trusted outlines and independent appearance math only.
// The public codeRole output is observed separately and never predicts CSS.
export function scalarInlineModel(h: ScalarInlineHistory) {
  return scalarInlineWidths.map((width) => {
    const changed = width >= 640,
      base = changed ? 18 : 16
    return {
      width,
      roles: scalarInlineRoles.map((role) => {
        const heading = role === `heading`,
          nominal = base * (heading ? 2 : 1),
          family =
            scalarInlineFamilies[heading ? (changed ? 0 : 1) : changed ? 1 : 0],
          weight = heading ? (changed ? 400 : 700) : changed ? 700 : 400,
          source = codeAnchors.find(
            (f) =>
              f.family === family && f.weight === weight && f.style === `normal`
          ),
          code = codeAnchors.find(
            (f) =>
              f.family === `source-code-pro` &&
              f.weight === weight &&
              f.style === `normal`
          )
        if (!source || !code) throw Error(`Missing trusted scalar inline face`)
        const exact =
            h.metadata === `all` ||
            (h.metadata === `partial` && weight === 400),
          sourceEm = physical(nominal, source),
          codeEm =
            (((sourceEm * source.xHeight) / source.unitsPerEm) *
              0.92 *
              code.unitsPerEm) /
            code.xHeight
        return {
          role,
          line: nominal * (heading ? 1.2 : 1.5),
          source: {
            ...provenance(source),
            advance: source.advances.Agypqj,
            expectedEm: exact ? sourceEm : null,
          },
          code: {
            ...provenance(code),
            advance: code.xAdvance,
            expectedEm: exact ? codeEm : null,
          },
          publicRole: {
            status: exact ? `ready` : `unverified`,
            missing: exact ? [] : [`source`],
            physical: exact ? codeEm : null,
            source: provenance(source),
            code: provenance(code),
          },
        }
      }),
    }
  })
}
