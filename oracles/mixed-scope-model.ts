import { scopeInputs } from "./mixed-scope-plan"
import { codeAnchors } from "./code-font-inputs"
import { physical } from "./apparent-size-model"

// Authority: docs/apparent-size-law.md, Decision by Kyle Mathews
// (GitHub KyleAMathews), 2026-11-23: match Inter's x-height^(5/8) times
// mean visible width^(3/8), retaining authored reference leading/rhythm.
export const roles = [
  `body`,
  `heading`,
  `deep`,
  `plain`,
  `inline`,
  `bold`,
  `italic`,
] as const
// Freeze independent provider inputs before any production call. The finite
// catalog's supplied oblique proxies remain visible; this predicts CSS ems,
// not verified synthesized-italic outlines or painted font selection.
export const faceInputs = codeAnchors
  .filter(
    (f) =>
      [`inter`, `work-sans`, `josefin-sans`].includes(f.family) &&
      [400, 700].includes(f.weight)
  )
  .map((f) => ({
    ...f,
    appearance: f.appearance ? { ...f.appearance } : undefined,
  }))
function face(family: string, weight: number, style: `normal` | `italic`) {
  const matches = faceInputs.filter(
    (f) => f.family === family && f.weight === weight && f.style === style
  )
  if (matches.length !== 1 || !matches[0].appearance)
    throw Error(
      `Missing/ambiguous bounded scope model input ${family}/${weight}/${style}`
    )
  return matches[0]
}
// Area/phase choose authored reference values, unchanged. Each text role owns
// one source request; direct powers independently predict its physical em.
// Emphasis keeps the font designer's sizing: bold and italic render at the em
// of the area's upright face (decision by Kyle Mathews, GitHub KyleAMathews,
// 2026-12-08: bold and italic emphasis keeps the font designer's sizing;
// emphasis inherits the surrounding size, and only each role's base face is
// normalized). Reference rhythm and baseline spacing never use that em.
export const model = () =>
  Array.from(
    { length: 6 },
    (_, phase) =>
      Object.fromEntries(
        ([`outer`, `inner`, `neighbor`] as const).map((area) => {
          const s = scopeInputs(area, phase)
          const physicalByRole = Object.fromEntries(
            roles.map((role) => {
              const reference = role === `heading` ? 2 * s.size : s.size
              return [
                role,
                physical(reference, face(s.family, s.weight, `normal`)),
              ]
            })
          ) as Record<(typeof roles)[number], number>
          const sourcesByRole = Object.fromEntries(
            roles.map((role) => {
              const weight = role === `bold` ? 700 : s.weight,
                style = role === `italic` ? `italic` : `normal`,
                f = face(s.family, weight, style)
              return [
                role,
                {
                  family: s.family,
                  weight,
                  style,
                  resource: f.resource,
                  synthesis: f.synthesis,
                },
              ]
            })
          )
          return [
            area,
            {
              ...s,
              line: s.size * s.leading,
              headingSize: s.size * 2,
              headingLine: s.size * 2.2,
              physicalByRole,
              sourcesByRole,
            },
          ]
        })
      ) as Record<
        `outer` | `inner` | `neighbor`,
        ReturnType<typeof scopeInputs> & {
          line: number
          headingSize: number
          headingLine: number
          physicalByRole: Record<(typeof roles)[number], number>
          sourcesByRole: Record<string, unknown>
        }
      >
  )
