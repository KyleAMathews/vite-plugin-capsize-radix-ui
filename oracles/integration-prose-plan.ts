export const proseUnits = [
  `px`,
  `em`,
  `ex`,
  `ch`,
  `cap`,
  `lh`,
  `rem`,
  `vw`,
] as const
export const proseRecipes = [
  `omitted`,
  `zero`,
  `end`,
  `start`,
  `both`,
  `all`,
  `mixed`,
  `responsive`,
  `late`,
  `length`,
  `logical`,
  `logical-block`,
  `array`,
  `callback`,
  `gutter`,
  `gutter-zero`,
  `default-equal`,
  `shorthand`,
  `expression`,
] as const
export type ProseRecipe = (typeof proseRecipes)[number]
export interface ProsePlan {
  unit: (typeof proseUnits)[number]
  targetHeading: boolean
  base: number
  ratio: number
  leading: number
  heading: number
  gap: number
  density: number
  above: number
  below: number
  bleed: number
  terms: number
  amount: number
  token: number
  recipe: ProseRecipe
  font: string
  headingFont: string
  context: `prose` | `flow` | `stack`
  ancestor: boolean
}
export function prosePhases(h: ProsePlan) {
  return [
    { ...h, count: 1 },
    { ...h, count: 3 },
    {
      ...h,
      recipe: `zero` as const,
      count: 3,
      above: 2.4,
      below: 0.7,
      base: h.base + 0.5,
      gap: h.gap + 0.25,
      density: h.density + 0.125,
    },
    {
      ...h,
      recipe: `omitted` as const,
      count: 3,
      above: 2.4,
      below: 0.7,
      base: h.base + 0.5,
      gap: h.gap + 0.25,
      density: h.density + 0.125,
    },
    {
      ...h,
      count: 3,
      above: 2.4,
      below: 0.7,
      base: h.base + 0.5,
      gap: h.gap + 0.25,
      density: h.density + 0.125,
    },
    { ...h, count: 1 },
    { ...h, count: 3 },
  ]
}
export type ProsePhase = ReturnType<typeof prosePhases>[number]
// This constructs public requests, never expectations. The unadapted native
// receiving controls resolve their meaning independently of the adapter.
export function proseProps(
  h: ProsePhase,
  host: `radix` | `mui`,
  initial: ProsePlan
): Record<string, unknown> {
  const n = host === `radix` ? String(h.token) : h.amount,
    z = host === `radix` ? `0` : 0,
    end = (value: unknown) =>
      host === `radix` ? { mb: value } : { sx: { mb: value } },
    both = (value: unknown) =>
      host === `radix` ? { my: value } : { sx: { my: value } }
  switch (h.recipe) {
    case `omitted`:
      return {}
    case `zero`:
      return end(z)
    case `end`:
      return end(n)
    case `start`:
      return host === `radix` ? { mt: n } : { sx: { mt: n } }
    case `both`:
      return both(n)
    case `all`:
      return host === `radix` ? { m: n } : { sx: { m: n } }
    case `mixed`:
      return host === `radix`
        ? { mt: z, my: n, mb: `2` }
        : { sx: { marginTop: 0, my: n, mb: 2 } }
    case `responsive`:
      return end(host === `radix` ? { initial: n, xs: `0` } : { xs: n, sm: 0 })
    case `late`:
      return end(host === `radix` ? { xs: n } : { sm: n })
    case `length`:
      return end(`${h.amount * 7}${h.unit}`)
    case `expression`:
      return host === `radix`
        ? end(`calc(${h.amount}px + (1em / 4))`)
        : {
            sx: { margin: `calc(${h.amount}px + (1em / 4)) 0px ${h.amount}px` },
          }
    case `logical`:
      return host === `radix`
        ? { mt: n, mb: `0` }
        : { sx: { marginBlockStart: n, marginBlockEnd: 0 } }
    case `logical-block`:
      return host === `radix`
        ? both(n)
        : {
            sx: {
              marginBlock: [`${h.amount}px`, `${h.amount * 2}px`]
                .slice(0, Math.min(h.terms, 2))
                .join(` `),
            },
          }
    case `array`:
      return host === `radix`
        ? { my: n, mb: `0` }
        : { sx: [{ my: n }, { mb: 0 }] }
    case `callback`:
      return host === `radix`
        ? end(n)
        : {
            sx: (theme: { spacing: (n: number) => string }) => ({
              mb: theme.spacing(h.amount),
            }),
          }
    case `gutter`:
      return host === `radix` ? end(n) : { gutterBottom: true }
    case `gutter-zero`:
      return host === `radix` ? end(z) : { gutterBottom: true, sx: { mb: 0 } }
    case `default-equal`:
      return end(`${initial.base * initial.gap}px`)
    case `shorthand`:
      return host === `radix`
        ? both(n)
        : {
            sx: {
              margin: [`${h.amount}px`, `0px`, `${h.amount * 2}px`, `3px`]
                .slice(0, h.terms)
                .join(` `),
            },
          }
  }
}
export type ProseBox = {
  /** The same prose as a flex column and as a grid (prose context only). */
  containers?: Record<`flex` | `grid`, number[] | null>
  height: number
  baselines: number[]
  bounds: { above: number; below: number }[]
  sizes: number[]
  lines: number[]
  trimFloors: number[]
  requests: { start: number | null; end: number | null }[]
}
export type ProseResult = {
  ok: boolean
  errors: string[]
  phases: { radix: ProseBox; mui: ProseBox; width: number }[]
  error?: string
}
