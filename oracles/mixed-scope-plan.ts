export const scopeHosts = [`css`, `radix`, `mui`, `base-ui`, `shadcn`] as const
export type ScopeHost = (typeof scopeHosts)[number]
export interface ScopePlan {
  outer: ScopeHost
  inner: ScopeHost
  outerLast: boolean
  popup: `dialog` | `menu`
  portalInside: boolean
  ancestor: `div` | `pre` | `code` | `kbd` | `samp` | `native-code`
}
// Authored inputs, deliberately unlike one another. Phase1 changes only parent,
// phase2 changes only child, phase3 restores both; phase4 changes the child face
// family to distinguish regular/bold metrics, phase5 restores; neighbor never changes.
export function scopeInputs(
  area: `outer` | `inner` | `neighbor`,
  phase: number
) {
  if (area === `neighbor`)
    return {
      size: 15,
      leading: 1.6,
      family: `inter`,
      color: `rgb(71, 33, 95)`,
      weight: 400,
      profile: `regular` as const,
    }
  if (area === `inner` && phase === 4)
    return {
      size: 14,
      leading: 1.5,
      family: `josefin-sans`,
      color: `rgb(0, 70, 90)`,
      weight: 400,
      profile: `compact` as const,
    }
  if (area === `inner`)
    return phase === 2
      ? {
          size: 16.5,
          leading: 1.3,
          family: `work-sans`,
          color: `rgb(93, 45, 13)`,
          weight: 700,
          profile: `extended` as const,
        }
      : {
          size: 14,
          leading: 1.5,
          family: `inter`,
          color: `rgb(0, 70, 90)`,
          weight: 400,
          profile: `compact` as const,
        }
  return phase === 1 || phase === 2
    ? {
        size: 18.5,
        leading: 1.3,
        family: `inter`,
        color: `rgb(10, 60, 30)`,
        weight: 700,
        profile: `compact` as const,
      }
    : {
        size: 20,
        leading: 1.6,
        family: `work-sans`,
        color: `rgb(110, 20, 40)`,
        weight: 400,
        profile: `extended` as const,
      }
}
