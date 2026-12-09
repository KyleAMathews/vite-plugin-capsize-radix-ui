import { codeAnchors } from "./code-font-inputs"
import { physical } from "./apparent-size-model"

export interface SourceTokenHistory {
  foreign: `radix` | `shadcn`
  order: `mui-first` | `foreign-first`
  metadata: `all` | `none` | `partial`
}
export const sourceTokenWidths = [639, 640, 639] as const
export const sourceTokenFamilies = [`josefin-sans`, `literata`] as const
export const sourceTokenRequests = [
  { name: `plain`, tags: [`span`], italic: false },
  { name: `strong`, tags: [`strong`], bold: true, italic: false },
  { name: `em`, tags: [`em`], italic: true },
  { name: `strong-em`, tags: [`strong`, `em`], bold: true, italic: true },
  { name: `em-strong`, tags: [`em`, `strong`], bold: true, italic: true },
  ...([`regular`, `bold`, `light`, `medium`] as const).flatMap((weight) => [
    { name: weight, tags: [`span`], weight, italic: false },
    { name: weight + `-em`, tags: [`span`, `em`], weight, italic: true },
  ]),
] as readonly {
  name: string
  tags: readonly string[]
  weight?: `regular` | `bold` | `light` | `medium`
  bold?: boolean
  italic: boolean
}[]
export const sourceTokenHistories: SourceTokenHistory[] = (
  [`radix`, `shadcn`] as const
).flatMap((foreign) =>
  ([`mui-first`, `foreign-first`] as const).flatMap((order) =>
    ([`all`, `none`, `partial`] as const).map((metadata) => ({
      foreign,
      order,
      metadata,
    }))
  )
)
export const sourceTokenStates = [
  `radix`,
  `shadcn`,
  `mui-first`,
  `foreign-first`,
  `all`,
  `none`,
  `partial`,
  `body-heading`,
  `nested-emphasis`,
  `native-weights`,
  `source-swap-return`,
] as const
export const sourceTokenReached = (h: SourceTokenHistory) => [
  h.foreign,
  h.order,
  h.metadata,
  `body-heading`,
  `nested-emphasis`,
  `native-weights`,
  `source-swap-return`,
]
const supplied = (
  h: SourceTokenHistory,
  face: { weight: number; style: string }
) =>
  h.metadata === `all` ||
  (h.metadata === `partial` && face.weight === 400 && face.style === `normal`)

// Source outlines and the independent power-form appearance model supply the
// expected em. Source advances turn the original-size DOM run into that same
// unit. Neither prediction reads generated tokens or computed font-size.
export function sourceTokenModel(h: SourceTokenHistory) {
  return sourceTokenWidths.map((width) => {
    const changed = width >= 640,
      base = changed ? 18 : 16,
      bodyWeight = changed ? 700 : 400,
      headingWeight = changed ? 400 : 700,
      nominal = base * (h.foreign === `shadcn` ? 1.125 : 1)
    const roleFamily = (heading: boolean) =>
      sourceTokenFamilies[heading ? (changed ? 0 : 1) : changed ? 1 : 0]
    return {
      width,
      samples: ([`body`, `heading`] as const).flatMap((role) =>
        sourceTokenRequests.map((request) => {
          const family = roleFamily(role === `heading`),
            weight = request.weight
              ? { regular: bodyWeight, bold: 700, light: 300, medium: 500 }[
                  request.weight
                ]
              : request.bold
                ? 700
                : role === `heading`
                  ? headingWeight
                  : bodyWeight,
            style = request.italic ? `italic` : `normal`,
            face = codeAnchors.find(
              (f) =>
                f.family === family && f.weight === weight && f.style === style
            )!
          if (!face)
            throw Error(
              `Missing trusted source input ${family}/${weight}/${style}`
            )
          // Emphasis keeps the font designer's sizing: every request renders
          // at the em of the role's upright base face (decision by Kyle
          // Mathews, GitHub KyleAMathews, 2026-12-08).
          const baseWeight = role === `heading` ? headingWeight : bodyWeight,
            baseFace = codeAnchors.find(
              (f) =>
                f.family === family &&
                f.weight === baseWeight &&
                f.style === `normal`
            )!
          return {
            id: role + `-` + request.name,
            family,
            weight,
            style,
            expectedEm: supplied(h, baseFace)
              ? physical(nominal, baseFace)
              : null,
            advance: face.advances.Agypqj,
            unitsPerEm: face.unitsPerEm,
            line: supplied(h, face) ? nominal * 1.625 : null,
          }
        })
      ),
      normalization: ([`body`, `heading`] as const).map((role) => {
        const family = roleFamily(role === `heading`)
        const faces = [
          role === `heading` ? headingWeight : bodyWeight,
          700,
        ].flatMap((weight) =>
          ([`normal`, `italic`] as const).map((style) => {
            const face = codeAnchors.find(
              (f) =>
                f.family === family && f.weight === weight && f.style === style
            )!
            return {
              weight,
              style,
              status: supplied(h, face) ? `ready` : `unverified`,
              resource: supplied(h, face) ? face.resource : null,
            }
          })
        )
        return {
          role,
          family,
          status: faces.every((f) => f.status === `ready`)
            ? `ready`
            : `unverified`,
          faces,
        }
      }),
    }
  })
}
