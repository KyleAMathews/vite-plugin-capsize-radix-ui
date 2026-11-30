export interface UtilityPlan {
  halfSize: number
  ratio: number
  leading: number
  density: number
  body: string
  heading: string
  bodyColor: string
  headingColor: string
  bodyWeight: 400 | 700
  headingWeight: 400 | 700
  profile: `compact` | `regular` | `extended`
  width: number
  nativeSize: `default` | `xs` | `sm` | `lg`
  explicit: boolean
  outerLast: boolean
  portalInside: boolean
  overrides: boolean
  updates: boolean
  reference: `numeric` | `missing` | `native` | `header`
}
