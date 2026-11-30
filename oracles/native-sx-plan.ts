import type { TypographyConfig } from "../src/typography/theme-context"

export const tags = [`code`, `kbd`, `samp`, `em`] as const
export const forms = [
  `number`,
  `px`,
  `rem`,
  `object`,
  `responsive-array`,
  `sx-array`,
  `callback`,
] as const
export type NativeSxPlan = {
  tag: (typeof tags)[number]
  form: (typeof forms)[number]
  value: 0 | 11 | 13.375
  steps?: 1
}
const fullHistories: NativeSxPlan[] = tags.flatMap((tag) =>
  forms.flatMap((form) =>
    ([0, 11, 13.375] as const).map((value) => ({ tag, form, value }))
  )
)
// Keep every original full history first and unchanged. A first-render history
// is an additional boundary of the same per-render law, not a shorter campaign.
export const histories: NativeSxPlan[] = [
  ...fullHistories,
  ...fullHistories.map((h) => ({ ...h, steps: 1 as const })),
]
export function validate(h: NativeSxPlan) {
  if (
    !tags.includes(h.tag) ||
    !forms.includes(h.form) ||
    ![0, 11, 13.375].includes(h.value) ||
    (h.steps !== undefined && h.steps !== 1)
  )
    throw Error(`Outside finite same-element native sx grammar`)
  return h
}
export type NativeSxAction = {
  width: number
  revision: 0 | 1
  request: `set` | `undefined` | `omitted`
}
export const actions: NativeSxAction[] = [
  ...[599, 600, 639, 640, 699, 700, 701, 899, 900, 901, 959, 960, 961, 599].map(
    (width) => ({ width, revision: 0 as const, request: `set` as const })
  ),
  { width: 599, revision: 1, request: `set` },
  { width: 599, revision: 1, request: `undefined` },
  { width: 600, revision: 1, request: `omitted` },
  { width: 900, revision: 1, request: `set` },
  { width: 900, revision: 1, request: `omitted` },
]
export const actionsFor = (h: NativeSxPlan): NativeSxAction[] =>
  h.steps === 1 ? actions.slice(0, 1) : actions
export const rootSize = 20
export const hostScalar = (h: NativeSxPlan) => h.value + 0.875
export const sample = `Agypqj`
export const sourceAt = (a: NativeSxAction) => {
  const wide = a.width >= 640,
    large = a.width >= 960
  return {
    size: (wide ? 18 : 16) + (a.revision ? 1.5 : 0),
    ratio: large ? 1.5 : 2,
    body: wide !== !!a.revision ? `literata` : `josefin-sans`,
    heading: wide !== !!a.revision ? `josefin-sans` : `literata`,
    bodyWeight: 400 as const,
    headingWeight: 700 as const,
  }
}
export const recipe = (revision: 0 | 1): TypographyConfig => ({
  baseFontSize: `${16 + (revision ? 1.5 : 0)}px`,
  baseLineHeight: 1.45,
  headerLineHeight: 1.1,
  scaleRatio: 2,
  bodyFontFamily: [revision ? `literata` : `josefin-sans`],
  headerFontFamily: [revision ? `josefin-sans` : `literata`],
  codeFontFamily: [`source-code-pro`],
  bodyWeight: 400,
  headerWeight: 700,
  responsive: {
    breakpoints: [
      {
        minWidth: 640,
        options: {
          baseFontSize: `${18 + (revision ? 1.5 : 0)}px`,
          bodyFontFamily: [revision ? `josefin-sans` : `literata`],
          headerFontFamily: [revision ? `literata` : `josefin-sans`],
        },
      },
      { minWidth: 960, options: { scaleRatio: 1.5 } },
    ],
  },
})
