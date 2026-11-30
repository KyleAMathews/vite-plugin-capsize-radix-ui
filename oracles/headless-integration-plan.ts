export interface HeadlessPlan {
  halfSize: number
  ratio: number
  leading: number
  body: string
  heading: string
  profile: `compact` | `regular` | `extended`
  className: string
  missing: boolean
  explicit: boolean
  portalInside: boolean
  childUpdate: boolean
  outerLast: boolean
  swapFonts: boolean
  bodyWeight: 400 | 700
  headingWeight: 400 | 700
  bodyColor: string
  headingColor: string
  updates: boolean
}
