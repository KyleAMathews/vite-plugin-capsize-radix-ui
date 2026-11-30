export type ReferenceMode = `default` | `custom-complete` | `custom-incomplete`

export interface IntegrationPlan {
  controls?: boolean
  controlStyleOrder?: boolean
  bodyWeight: 400 | 700
  headingWeight: 400 | 700
  bodyColor: string
  headingColor: string
  base: number
  ratio: number
  leading: number
  heading: number
  normal: boolean
  referenceMode: ReferenceMode
  above: number
  below: number
  bleed: number
  density: number
  gap: number
  margin: number
  font: string
  headingFont: string
  codeFont: string
  width: number
  responsive: boolean
  portal: boolean
  updates: number
}
