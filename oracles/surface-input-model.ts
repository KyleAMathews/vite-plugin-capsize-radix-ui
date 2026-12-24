/** Pure original input grammar, constructions and numeric predictions.
 * Extracted declaration text is unchanged; product values never enter the model.
 */
import fc from "fast-check"
import inter from "@capsizecss/metrics/inter/regular"
import type { TypographyOptions } from "../src/typography/typography"
import { behaviorLaw } from "./behavior-law"
const fields = [
  `title`,
  `baseFontSize`,
  `baseLineHeight`,
  `headerLineHeight`,
  `scaleRatio`,
  `bodyFontFamily`,
  `headerFontFamily`,
  `codeFontFamily`,
  `bodyWeight`,
  `headerWeight`,
  `boldWeight`,
  `bodyColor`,
  `headerColor`,
  `blockMarginBottom`,
  `profile`,
] as const
const arbitrary = fc.record({
  undefinedField: fc.constantFrom(
    `defaults` as const,
    `none` as const,
    ...fields
  ),
  base: fc.double({ min: 9, max: 24, noNaN: true }),
  ratio: fc.double({ min: 1, max: 2, noNaN: true }),
  bodyLeading: fc.double({ min: 0.5, max: 2.5, noNaN: true }),
  headingLeading: fc.double({ min: 0.5, max: 2.5, noNaN: true }),
  spacing: fc.double({ min: 0, max: 2, noNaN: true }),
  body: fc.array(
    fc.constantFrom(`Inter`, `Work Sans`, `sans-serif`, `system-ui`),
    { minLength: 1, maxLength: 3 }
  ),
  heading: fc.array(
    fc.constantFrom(`Raleway`, `Playfair Display`, `serif`, `ui-serif`),
    { minLength: 1, maxLength: 3 }
  ),
  code: fc.array(
    fc.constantFrom(`Source Code Pro`, `monospace`, `ui-monospace`),
    { minLength: 1, maxLength: 3 }
  ),
  weight: fc.constantFrom(400, 500, 700, `normal` as const, `bold` as const),
  headerWeight: fc.constantFrom(
    400,
    600,
    700,
    `normal` as const,
    `bold` as const
  ),
  boldWeight: fc.constantFrom(600, 700, `bold` as const),
  bodyColor: fc.constantFrom(`inherit`, `#332211`, `rgb(22, 33, 44)`),
  headerColor: fc.constantFrom(`inherit`, `#224433`, `rgb(44, 33, 22)`),
  above: fc.double({ min: 1, max: 2, noNaN: true }),
  below: fc.double({ min: 0, max: 0.8, noNaN: true }),
  bleed: fc.double({ min: 0, max: 4, noNaN: true }),
  adapter: fc.constantFrom(`css` as const, `radix` as const),
  scope: fc.constantFrom(`.typography`, `#preview`, `.theme-a`),
  defaultStyles: fc.boolean(),
  document: fc.constantFrom(
    `server` as const,
    `fresh` as const,
    `existing` as const
  ),
  customId: fc.boolean(),
})
type History = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
function input(h: History): TypographyOptions | undefined {
  if (h.undefinedField === `defaults`) return undefined
  const options: TypographyOptions = {
    title: `A theme`,
    baseFontSize: `${h.base}px`,
    baseLineHeight: h.bodyLeading,
    headerLineHeight: h.headingLeading,
    scaleRatio: h.ratio,
    bodyFontFamily: [...h.body],
    headerFontFamily: [...h.heading],
    codeFontFamily: [...h.code],
    bodyWeight: h.weight,
    headerWeight: h.headerWeight,
    boldWeight: h.boldWeight,
    bodyColor: h.bodyColor,
    headerColor: h.headerColor,
    blockMarginBottom: h.spacing,
    profile: { above: h.above, below: h.below, bleed: h.bleed },
  }
  if (h.undefinedField !== `none`)
    Object.assign(options, { [h.undefinedField]: undefined })
  return options
}
// Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-03: a theme that
// names no font gets the system font stack, sized as Inter. Copied from
// src/typography/system-fonts.ts so the model stays independent of the library.
const defaultBodyFamily = [
  `-apple-system`,
  `BlinkMacSystemFont`,
  `Segoe UI`,
  `Roboto`,
  `Noto Sans`,
  `Ubuntu`,
  `Cantarell`,
  `Helvetica Neue`,
  `Helvetica`,
  `Liberation Sans`,
  `Arial`,
  `sans-serif`,
  `Apple Color Emoji`,
  `Segoe UI Emoji`,
  `Noto Color Emoji`,
]
function model(h: History) {
  const i = input(h)
  const o = {
    title: i?.title ?? `Untitled`,
    baseFontSize: i?.baseFontSize ?? `16px`,
    baseLineHeight: i?.baseLineHeight ?? 1.45,
    headerLineHeight: i?.headerLineHeight ?? 1.1,
    scaleRatio: i?.scaleRatio ?? 2,
    bodyFontFamily: i?.bodyFontFamily ?? defaultBodyFamily,
    headerFontFamily:
      i?.headerFontFamily ?? i?.bodyFontFamily ?? defaultBodyFamily,
    codeFontFamily: i?.codeFontFamily ?? [`monospace`],
    codeBlockFontSize: `${Number.parseFloat(i?.baseFontSize ?? `16px`) * 0.85}px`,
    codeBlockLineHeight: `body`,
    bodyWeight: i?.bodyWeight ?? `normal`,
    headerWeight: i?.headerWeight ?? `bold`,
    boldWeight: i?.boldWeight ?? `bold`,
    bodyColor: i?.bodyColor ?? `inherit`,
    headerColor: i?.headerColor ?? `inherit`,
    blockMarginBottom: i?.blockMarginBottom ?? 1,
    paragraphSeparation: { mode: `gap` as const },
    profile: i?.profile ?? { above: 1.5, below: 0.45, bleed: 2 },
    coverage: i?.coverage ?? { sets: [`basic-latin`], samples: [] },
  }
  const base = Number.parseFloat(o.baseFontSize),
    size = (s: number) => base * Math.exp(s * Math.log(o.scaleRatio)),
    body = (s: number) => size(s) * Number(o.baseLineHeight),
    heading = (s: number) => size(s) * Number(o.headerLineHeight),
    rhythm = (n: number) => n * base
  return {
    o,
    // Public options resolve an omitted color to inherit, while the rendered
    // plain-CSS default distinguishes omission from authored inherit.
    authoredBodyColor: i?.bodyColor,
    base,
    size,
    body,
    heading,
    rhythm,
    scope: h.defaultStyles ? `.typography` : h.scope,
    adapter: h.defaultStyles ? `css` : h.adapter,
    capRatio: inter.capHeight / inter.unitsPerEm,
  }
}
function witness(h: History): History {
  return {
    ...h,
    undefinedField: `none`,
    base: 15.5,
    ratio: 1.7,
    bodyLeading: 1.25,
    headingLeading: 1.1,
    spacing: 0.75,
    body: [`Work Sans`, `sans-serif`],
    heading: [`Playfair Display`, `serif`],
    code: [`Source Code Pro`, `monospace`],
    weight: 500,
    headerWeight: 600,
    boldWeight: 700,
    bodyColor: `#332211`,
    headerColor: `#224433`,
    above: 1.5,
    below: 0.45,
    bleed: 2,
    adapter: `radix`,
    scope: `#preview`,
    defaultStyles: false,
    document: `fresh`,
    customId: true,
  }
}
const histories = {
  arbitrary,
  runs: 100,
  fixedSeeds: [20261121],
  bases: 1,
  states: [
    ...fields.map((f) => `undefined-${f}`),
    `defaults`,
    `generic`,
    `css`,
    `radix`,
    `server`,
    `fresh`,
    `existing`,
    `default-styles`,
    `custom-scope`,
    `css-default-color`,
    `css-inherited-color`,
    `radix-default-color`,
  ],
  constructed: [
    ...fields.map((field) => ({
      name: `undefined ${field}`,
      enters: [`undefined-${field}`],
      build: (h: History): History => ({
        ...witness(h),
        undefinedField: field,
      }),
    })),
    {
      name: `all defaults`,
      enters: [`defaults`],
      build: (h: History): History => ({
        ...witness(h),
        undefinedField: `defaults`,
      }),
    },
    {
      name: `generic stacks`,
      enters: [`generic`, `radix`, `custom-scope`],
      build: witness,
    },
    {
      name: `semantic`,
      enters: [`css`],
      build: (h: History): History => ({ ...witness(h), adapter: `css` }),
    },
    {
      name: `semantic default body color`,
      enters: [`css-default-color`],
      build: (h: History): History => ({
        ...witness(h),
        adapter: `css`,
        undefinedField: `bodyColor`,
      }),
    },
    {
      name: `semantic authored inherit body color`,
      enters: [`css-inherited-color`],
      build: (h: History): History => ({
        ...witness(h),
        adapter: `css`,
        bodyColor: `inherit`,
      }),
    },
    {
      name: `radix default body color`,
      enters: [`radix-default-color`],
      build: (h: History): History => ({
        ...witness(h),
        undefinedField: `bodyColor`,
      }),
    },
    ...([`server`, `fresh`, `existing`] as const).map((document) => ({
      name: `document ${document}`,
      enters: [document],
      build: (h: History): History => ({ ...witness(h), document }),
    })),
    {
      name: `default stylesheet arguments`,
      enters: [`default-styles`],
      build: (h: History): History => ({ ...witness(h), defaultStyles: true }),
    },
  ],
}
function reached(h: History) {
  const adapter = h.defaultStyles ? `css` : h.adapter
  const omittedColor = [`defaults`, `bodyColor`].includes(h.undefinedField)
  return [
    h.document,
    h.defaultStyles ? `css` : h.adapter,
    ...(fields.some((f) => f === h.undefinedField)
      ? [`undefined-${h.undefinedField}`]
      : []),
    ...(h.undefinedField === `defaults` ? [`defaults`] : []),
    ...(h.code.includes(`monospace`) ? [`generic`] : []),
    ...(h.defaultStyles ? [`default-styles`] : []),
    ...(!h.defaultStyles && h.scope !== `.typography` ? [`custom-scope`] : []),
    ...(adapter === `css` && omittedColor ? [`css-default-color`] : []),
    ...(adapter === `css` && !omittedColor && h.bodyColor === `inherit`
      ? [`css-inherited-color`]
      : []),
    ...(adapter === `radix` && omittedColor ? [`radix-default-color`] : []),
  ]
}

export const capturedSurface = { law: behaviorLaw }
export { histories, model, input, witness, reached, type History }
