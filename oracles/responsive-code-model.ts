import { codeAnchors } from "./code-font-inputs"
import { physical } from "./apparent-size-model"
import { enginePremise, textAdvance } from "./platform-text"

export type History = {
  axis: `viewport` | `container`
  code: `source-code-pro` | `space-mono`
  reverse: boolean
  depth: 1 | 3
}
export const widths = [
  599, 600, 601, 899, 900, 901, 899, 601, 600, 599,
] as const
export const histories: History[] = (
  [`viewport`, `container`] as const
).flatMap((axis) =>
  ([`source-code-pro`, `space-mono`] as const).flatMap((code) =>
    [false, true].flatMap((reverse) =>
      ([1, 3] as const).map((depth) => ({ axis, code, reverse, depth }))
    )
  )
)
export function paths(h: History) {
  const reductions = (tag: string) => Array.from({ length: h.depth }, () => tag)
  return [
    { name: `plain`, tags: [`code`] },
    { name: `strong`, tags: [`strong`, `code`] },
    { name: `em`, tags: [`em`, `code`] },
    { name: `strong-em`, tags: [`strong`, `em`, `code`] },
    { name: `em-strong`, tags: [`em`, `strong`, `code`] },
    { name: `reduced-sub`, tags: [...reductions(`sub`), `code`] },
    { name: `reduced-sup`, tags: [...reductions(`sup`), `code`] },
    { name: `nested-code`, tags: [`code`, ...reductions(`sub`), `code`] },
    {
      name: `source-reduction`,
      tags: [`strong`, `em`, ...reductions(`sub`), `code`, `code`],
    },
    {
      name: `code-reduction`,
      tags: [`em`, `strong`, `code`, ...reductions(`sup`), `code`],
    },
  ]
}
const face = (family: string, weight: number, style: string) => {
  const matches = codeAnchors.filter(
    (f) => f.family === family && f.weight === weight && f.style === style
  )
  if (matches.length !== 1 || matches[0].synthesis !== `none`)
    throw Error(
      `Missing or ambiguous real trusted face ${family}/${weight}/${style}`
    )
  const found = matches[0]
  return found
}
// Fold the authored patches independently of Typography.atWidth and output CSS.
// The second patch deliberately has no base size: it retains the first patch.
export function selected(h: History, width: number) {
  const families = h.reverse
    ? [`literata`, `josefin-sans`]
    : [`josefin-sans`, `literata`]
  const changed = width >= 600
  return {
    base: changed ? 18 : 16,
    ratio: width >= 900 ? 1.5 : 2,
    bodyFamily: families[changed ? 1 : 0],
    headingFamily: families[changed ? 0 : 1],
    bodyWeight: width >= 900 ? 400 : changed ? 700 : 400,
    headingWeight: width >= 900 ? 700 : changed ? 400 : 700,
    bodyLeading: 1.45,
    headingLeading: 1.1,
  }
}
// The exact source x-height gives the target code height; source/code advances
// predict shaped width without reading any emitted property or computed size.
// Every emphasis in this finite extension precedes its first code substitution.
// Code nesting adjusts once and each independent reduction contributes .75.
export function model(h: History) {
  return widths.map((width) => {
    const state = selected(h, width)
    return {
      width,
      sources: [
        { role: `body`, family: state.bodyFamily, weight: state.bodyWeight },
        {
          role: `heading`,
          family: state.headingFamily,
          weight: state.headingWeight,
        },
      ],
      samples: ([`body`, `heading`] as const).flatMap((role) =>
        paths(h).map((path) => {
          const heading = role === `heading`
          const weight = path.tags.includes(`strong`)
            ? 700
            : heading
              ? state.headingWeight
              : state.bodyWeight
          const style = path.tags.includes(`em`) ? `italic` : `normal`
          const source = face(
            heading ? state.headingFamily : state.bodyFamily,
            weight,
            style
          )
          const code = face(h.code, weight, style)
          // Emphasis keeps the font designer's sizing: the emphasized source
          // renders at the em of the role's upright base face, and code matches
          // its lowercase there (decision by Kyle Mathews, GitHub KyleAMathews,
          // 2026-12-08).
          const baseFace = face(
            heading ? state.headingFamily : state.bodyFamily,
            heading ? state.headingWeight : state.bodyWeight,
            `normal`
          )
          const nominal = state.base * (heading ? state.ratio : 1)
          const reductions = path.tags.filter(
            (tag) => tag === `sub` || tag === `sup`
          ).length
          const em =
            ((((physical(nominal, baseFace) * source.xHeight) /
              source.unitsPerEm) *
              0.92 *
              code.unitsPerEm) /
              code.xHeight) *
            Math.pow(0.75, reductions)
          return {
            id: role + `-` + path.name,
            family: h.code,
            weight,
            style,
            em,
            // Chromium floors platform font sizes (to hundredths; on Linux to
            // 1/64 px) and quantizes DOM advances to 1/64 CSS px (per glyph on
            // Linux). The f32 term counts the path's size operations.
            ...(({ expected, allowance }) => ({
              advance: expected,
              allowance,
            }))(
              textAdvance(
                em,
                code.advances.Agypqj,
                code.unitsPerEm,
                `Agypqj`.length,
                path.tags.length + 2,
                // responsive-code-receiver always launches Chromium.
                enginePremise(`chromium`)
              )
            ),
            sourceResource: source.resource,
            codeResource: code.resource,
          }
        })
      ),
      lines: {
        body: state.base * state.bodyLeading,
        heading: state.base * state.ratio * state.headingLeading,
      },
    }
  })
}
