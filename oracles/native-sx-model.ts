import { physical } from "./apparent-size-model"
import { codeAnchors } from "./code-font-inputs"
import {
  actionsFor,
  hostScalar,
  rootSize,
  sample,
  sourceAt,
  validate,
  type NativeSxPlan,
  type NativeSxAction,
} from "./native-sx-plan"

// Original outlines and complete-run advances are trusted provider inputs,
// frozen before production receives its own inputs. No CSS enters this model.
const faces = codeAnchors.map((f) => ({
  ...f,
  appearance: f.appearance ? { ...f.appearance } : undefined,
  advances: { ...f.unkernedAdvances },
}))
const face = (family: string, weight: number) => {
  const found = faces.filter(
    (f) =>
      f.family === family &&
      f.weight === weight &&
      f.style === `normal` &&
      f.synthesis === `none`
  )
  if (found.length !== 1)
    throw Error(`Missing exact native sx model face ${family}/${weight}/normal`)
  return found[0]
}
// Public MUI system premises: numeric sizes are px; rem uses the authored root;
// xs/sm/md begin at 0/600/900. A null responsive entry adds no declaration.
export function rawSize(h: NativeSxPlan, a: NativeSxAction): number | null {
  if (a.request !== `set`) return null
  switch (h.form) {
    case `number`:
    case `px`:
      return h.value
    case `rem`:
      return (h.value / 16) * rootSize
    case `object`:
      return h.value + (a.width >= 900 ? 4.5 : a.width >= 600 ? 2.25 : 0)
    case `responsive-array`:
      return h.value + (a.width >= 900 ? 4.5 : 0)
    case `sx-array`:
      return h.value + (a.width >= 700 ? 1.5 : 0)
    case `callback`:
      return hostScalar(h)
  }
}
export type NeighborRole = `body` | `heading`
export interface NativeSxNeighborExpectation {
  family: string
  weight: number
  style: string
  resource: string
  size: number
  line: number
  advance: number
}
export const model = (h: NativeSxPlan) => {
  validate(h)
  return actionsFor(h).map((action) => {
    const s = sourceAt(action),
      size = rawSize(h, action),
      raw = face(h.tag === `em` ? s.body : `source-code-pro`, 400)
    return {
      ...action,
      raw: {
        size,
        family: raw.family,
        weight: 400,
        style: `normal`,
        resource: raw.resource,
        advance:
          size === null ? null : (size * raw.advances[sample]) / raw.unitsPerEm,
      },
      neighbors: Object.fromEntries(
        ([`body`, `heading`] as const).map((role) => {
          const f = face(
              s[role],
              role === `heading` ? s.headingWeight : s.bodyWeight
            ),
            reference = s.size * (role === `heading` ? s.ratio : 1),
            em = physical(reference, f)
          return [
            role,
            {
              family: f.family,
              weight: f.weight,
              style: `normal`,
              resource: f.resource,
              size: em,
              line: reference * (role === `heading` ? 1.1 : 1.45),
              advance: (em * f.advances[sample]) / f.unitsPerEm,
            },
          ]
        })
      ) as Record<NeighborRole, NativeSxNeighborExpectation>,
    }
  })
}
