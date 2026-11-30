/**
 * Current sizing authority: Decision by Kyle Mathews (GitHub KyleAMathews),
 * 2026-11-23: the 5:3 x-height/visible-width score replaces x-height equality;
 * line height, profile reserves, provenance and spacing retain their laws.
 *
 * This oracle checks reference scale, user advance and exterior reserves through
 * createThemeTextStyle: authored theme settings become numeric measures, then
 * native CSS, then loaded browser text. It owns the composition function and
 * its static call tree in src/typography/theme-style.ts#createThemeTextStyle.
 *
 * ```ts
 * createThemeTextStyle({ role: 'body', profile, font: measuredFace })
 * // → Inter-at-16 reference scale; 23.2px baseline advance
 * // → exterior room from profile, without changing that advance
 * createThemeTextStyle({ role: 'heading', step: 1, profile, font: measuredFace,
 *   theme: { baseFontSize: '15.5px', scaleRatio: 2, headerLineHeight: 1.1 } })
 * // → Inter-at-31 reference scale; 34.1px baseline advance
 * ```
 * TextMeasure.lineHeight is an absolute CSS-pixel advance, while the CSS
 * primitive takes a ratio. Passing the number 34.1 as that ratio would make
 * the heading's leading roughly 31 times too large. Body and heading roles
 * must select their respective measure before that conversion.
 *
 * For every valid theme/role, rendered lowercase x reference with exact selected-face evidence matches the provisional blended score against Inter at
 * the authored scale size. For every selected body or heading leading,
 * actual baseline advance matches that role's authored size times leading,
 * independently of font and exterior profile. For every valid profile, the
 * rendered exterior bounds retain its above/below reserves and bleed.
 * For every valid composition,
 * styles return and render without throwing. Decision by Kyle Mathews
 * (GitHub KyleAMathews), 2026-11-20: Inter-reference sizing, shared explicit
 * baseline advance, exterior reserves and valid returns, with scale and leading resolved
 * before component adapters. These reuse the geometry and theme laws. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: exact lowercase normalization replaces capital equality; widths and wrapping may differ.
 *
 * The pure model reads only authored numbers and external Inter metrics;
 * it imports no resolver, CSS primitive or measure-to-ratio conversion.
 * Histories require both roles with default/custom settings, all demo
 * families, requested styles, densities, tight leading and different profile
 * reserves. The driver calls the composition entry, waits for real fonts,
 * and observes lowercase x, baseline and exterior geometry. Checks compare those observations
 * at the rendered checkpoint, with errors recorded as data.
 *
 * Production receives a private profile copy; all 16 per-field settings
 * presence subsets reach both roles, including omitted/undefined fields.
 * Custom bases are 9..36px, ratios 1..2 and steps 0..1, keeping rendered
 * reference sizes within the geometry oracle's 9..72px domain. Leading is
 * .5..2.5; profiles and DPR1/2 use the existing browser fixture's bounds.
 * Rounding tolerance is .05 CSS px per edge and .1px for two-line height.
 * This receiving witness establishes
 * composition in macOS Chrome with explicit lines; paint certification,
 * malformed input, fallback, soft wraps, adapters and CSS cascade stay with
 * their own boundaries. Font selection is supplied by the fixture. Missing bold files remain unverified for exact lowercase scale; their complete geometry histories remain required.
 */
import { lowercase as appearanceLowercase } from "./apparent-size-model"
import fc from "fast-check"
import { afterAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { createThemeTextStyle } from "../src/typography/theme-style"
import { renderStyle, closeBrowser } from "./browser-driver"
import {
  fontIds,
  variants,
  referenceRatio,
  outlineAnchor,
  outlineAnchor,
  hasExactFace,
} from "./font-fixtures"

afterAll(closeBrowser)
const arbitrary = fc.record({
  role: fc.constantFrom(`body` as const, `heading` as const),
  configuration: fc.constantFrom(
    `defaults` as const,
    `custom` as const,
    `custom` as const
  ),
  presence: fc.integer({ min: 0, max: 15 }),
  missingForm: fc.constantFrom(`omitted` as const, `undefined` as const),
  base: fc.double({ min: 9, max: 36, noNaN: true }),
  ratio: fc.double({ min: 1, max: 2, noNaN: true }),
  step: fc.double({ min: 0, max: 1, noNaN: true }),
  bodyLeading: fc.double({ min: 0.5, max: 2.5, noNaN: true }),
  headingLeading: fc.double({ min: 0.5, max: 2.5, noNaN: true }),
  profile: fc.record({
    above: fc.double({ min: 1, max: 1.75, noNaN: true }),
    below: fc.double({ min: 0, max: 0.75, noNaN: true }),
    bleed: fc.double({ min: 0, max: 4, noNaN: true }),
  }),
  fontId: fc.constantFrom(...fontIds),
  variant: fc.constantFrom(...variants),
  dpr: fc.constantFrom(1, 2),
})
type History = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
// These are expectations of rendered geometry from authored settings; no
// production measure is used to predict the target or its baseline advance.
function model(h: History) {
  const mask = h.configuration === `custom` ? h.presence : 0
  const [base, ratio, bodyLeading, headingLeading] = [
    mask & 1 ? h.base : 16,
    mask & 8 ? h.ratio : 2,
    mask & 2 ? h.bodyLeading : 1.45,
    mask & 4 ? h.headingLeading : 1.1,
  ]
  const size =
    h.role === `body` ? base : base * Math.exp(h.step * Math.log(ratio))
  const cap = size * referenceRatio
  const advance = size * (h.role === `body` ? bodyLeading : headingLeading)
  // The adopted exterior law reserves only first/last-line space. The
  // fixture has two explicit lines, hence one advance between the baselines.
  const above = h.profile.above * cap + h.profile.bleed
  const below = h.profile.below * cap + h.profile.bleed
  return {
    cap,
    lowercase: appearanceLowercase(size, outlineAnchor(h.fontId, h.variant)),
    exactFace: hasExactFace(h.fontId, h.variant),
    advance,
    above,
    below,
    height: above + advance + below,
  }
}
function witness(h: History): History {
  return {
    ...h,
    role: `heading`,
    configuration: `custom`,
    presence: 15,
    base: 15.5,
    ratio: 2,
    step: 1,
    bodyLeading: 1.45,
    headingLeading: 1.1,
    profile: { above: 1.5, below: 0.5, bleed: 2 },
    fontId: `lato`,
    variant: `regular`,
    dpr: 1,
  }
}
const histories = {
  fixed: [
    {
      name: `review partial body theme`,
      history: {
        role: `body`,
        configuration: `custom`,
        presence: 1,
        missingForm: `omitted`,
        base: 20,
        ratio: 2,
        step: 0,
        bodyLeading: 1.45,
        headingLeading: 1.1,
        profile: { above: 1.25, below: 0.375, bleed: 2 },
        fontId: `inter`,
        variant: `regular`,
        dpr: 1,
      },
    },
  ] as { name: string; history: History }[],
  arbitrary,
  runs: 25,
  fixedSeeds: [20261120],
  bases: 1,
  states: [
    `exact-selected-face`,
    `missing-selected-face`,
    ...Array.from({ length: 16 }, (_, mask) => [
      `presence-${mask}-body`,
      `presence-${mask}-heading`,
    ]).flat(),
    `body-default`,
    `body-custom`,
    `heading-default`,
    `heading-custom`,
    `fractional-base`,
    `tight-leading`,
    `shallow`,
    `deep`,
    `dpr-1`,
    `dpr-2`,
    ...fontIds.map((id) => `font-${id}`),
    ...variants.map((variant) => `style-${variant}`),
  ],
  constructed: [
    {
      name: `exact selected face`,
      enters: [`exact-selected-face`],
      build: (h: History): History => ({
        ...witness(h),
        fontId: `instrument-serif`,
        variant: `regular`,
      }),
    },
    {
      name: `missing selected bold face`,
      enters: [`missing-selected-face`],
      build: (h: History): History => ({
        ...witness(h),
        fontId: `instrument-serif`,
        variant: `bold`,
      }),
    },

    {
      name: `custom heading`,
      enters: [`heading-custom`, `fractional-base`, `dpr-1`],
      build: witness,
    },
    {
      name: `default heading`,
      enters: [`heading-default`],
      build: (h: History): History => ({
        ...witness(h),
        configuration: `defaults`,
      }),
    },
    {
      name: `custom body`,
      enters: [`body-custom`],
      build: (h: History): History => ({ ...witness(h), role: `body` }),
    },
    {
      name: `default body`,
      enters: [`body-default`],
      build: (h: History): History => ({
        ...witness(h),
        role: `body`,
        configuration: `defaults`,
      }),
    },
    {
      name: `tight selected leading`,
      enters: [`tight-leading`],
      build: (h: History): History => ({
        ...witness(h),
        headingLeading: 0.5,
        bodyLeading: 0.5,
      }),
    },
    {
      name: `shallow outside bounds`,
      enters: [`shallow`],
      build: (h: History): History => ({
        ...witness(h),
        profile: { above: 1, below: 0, bleed: 0 },
      }),
    },
    {
      name: `deep outside bounds`,
      enters: [`deep`],
      build: (h: History): History => ({
        ...witness(h),
        profile: { above: 1.75, below: 0.75, bleed: 4 },
      }),
    },
    {
      name: `high density`,
      enters: [`dpr-2`],
      build: (h: History): History => ({ ...witness(h), dpr: 2 }),
    },
    ...fontIds.map((fontId) => ({
      name: `demo family ${fontId}`,
      enters: [`font-${fontId}`],
      build: (h: History): History => ({ ...witness(h), fontId }),
    })),
    ...variants.map((variant) => ({
      name: `requested style ${variant}`,
      enters: [`style-${variant}`],
      build: (h: History): History => ({ ...witness(h), variant }),
    })),
    ...Array.from({ length: 16 }, (_, presence) =>
      ([`body`, `heading`] as const).map((role) => ({
        name: `settings subset ${presence} ${role}`,
        enters: [`presence-${presence}-${role}`],
        build: (h: History): History => ({
          ...witness(h),
          role,
          presence,
          missingForm: presence % 2 ? `omitted` : `undefined`,
          base: 20,
          ratio: 1.5,
          bodyLeading: 1.25,
          headingLeading: 1.75,
        }),
      }))
    ).flat(),
  ],
}
function reached(h: History) {
  const states = [
    hasExactFace(h.fontId, h.variant)
      ? `exact-selected-face`
      : `missing-selected-face`,
    `${h.role}-${h.configuration === `defaults` ? `default` : `custom`}`,
    `font-${h.fontId}`,
    `style-${h.variant}`,
    `dpr-${h.dpr}`,
  ]
  if (h.configuration === `custom`)
    states.push(`presence-${h.presence}-${h.role}`)
  if (
    h.configuration === `custom` &&
    !!(h.presence & 1) &&
    !Number.isInteger(h.base)
  )
    states.push(`fractional-base`)
  if (
    h.configuration === `custom` &&
    (h.role === `body`
      ? !!(h.presence & 2) && h.bodyLeading < 1
      : !!(h.presence & 4) && h.headingLeading < 1)
  )
    states.push(`tight-leading`)
  if (h.profile.above === 1 && h.profile.below === 0 && h.profile.bleed === 0)
    states.push(`shallow`)
  if (
    h.profile.above === 1.75 &&
    h.profile.below === 0.75 &&
    h.profile.bleed === 4
  )
    states.push(`deep`)
  return states
}
type Layout = Awaited<ReturnType<typeof renderStyle>>
type Outcome = { ok: true; layout: Layout } | { ok: false; error: unknown }
// The driver runs the actual composition, including the absolute-to-ratio
// conversion in production, then measures native layout with loaded WOFF2.
async function driver(
  h: History,
  observe: (checkpoint: string, value: unknown) => void
) {
  const theme =
    h.configuration === `defaults`
      ? undefined
      : {
          ...(h.presence & 1
            ? { baseFontSize: `${h.base}px` as `${number}px` }
            : h.missingForm === `undefined`
              ? { baseFontSize: undefined }
              : {}),
          ...(h.presence & 2
            ? { baseLineHeight: h.bodyLeading }
            : h.missingForm === `undefined`
              ? { baseLineHeight: undefined }
              : {}),
          ...(h.presence & 4
            ? { headerLineHeight: h.headingLeading }
            : h.missingForm === `undefined`
              ? { headerLineHeight: undefined }
              : {}),
          ...(h.presence & 8
            ? { scaleRatio: h.ratio }
            : h.missingForm === `undefined`
              ? { scaleRatio: undefined }
              : {}),
        }
  let styles: ReturnType<typeof createThemeTextStyle>
  try {
    styles = createThemeTextStyle(
      h.role === `body`
        ? {
            role: `body`,
            theme,
            profile: { ...h.profile },
            font: hasExactFace(h.fontId, h.variant)
              ? outlineAnchor(h.fontId, h.variant)
              : undefined,
          }
        : {
            role: `heading`,
            step: h.step,
            theme,
            profile: { ...h.profile },
            font: hasExactFace(h.fontId, h.variant)
              ? outlineAnchor(h.fontId, h.variant)
              : undefined,
          }
    )
  } catch (error) {
    observe(`rendered`, { ok: false, error })
    return
  }
  // A malformed product return is observed before the browser collaborator.
  if (styles === null || typeof styles !== `object` || Array.isArray(styles)) {
    observe(`rendered`, { ok: false, returned: styles })
    return
  }
  const layout = await renderStyle(
    {
      fontId: h.fontId,
      variant: h.variant,
      dpr: h.dpr,
      text: `Agypqj\nÅgjpqy`,
      clipping: `self`,
    },
    styles,
    false
  )
  observe(`rendered`, { ok: true, layout })
}
function outcome(trace: readonly Observation[]) {
  return trace.find((x) => x.checkpoint === `rendered`)?.value as
    | Outcome
    | undefined
}
function changed(
  trace: readonly Observation[],
  field: `lowercase` | `advance` | `height`
) {
  return trace.map((item) => {
    const o = item.value as Outcome
    return o.ok
      ? {
          ...item,
          value: {
            ...o,
            layout: { ...o.layout, [field]: Number(o.layout[field]) + 1 },
          },
        }
      : item
  })
}
function near(actual: unknown, expected: number, law: string, epsilon = 0.05) {
  return typeof actual === `number` && Math.abs(actual - expected) <= epsilon
    ? undefined
    : violation(`rendered`, `expected ${expected}, got ${String(actual)}`, law)
}
const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-20: Inter-reference font scale, shared explicit baseline advance, exterior ink reserves and valid returns, with exact theme scales and independent body/heading leading. This receiving driver strengthens those adopted laws through the theme-to-CSS composition.`
const limits = `Real macOS Chrome; demo WOFF2 at DPR1/2; explicit lines; custom base 9..36px, ratio 1..2, step 0..1, leading .5..2.5 and resulting size 9..72px. .05px per edge/advance and .1px two-line-height tolerance. No new paint, fallback, soft-wrap, component or malformed-input certificate.`
oracleProperty({
  id: `theme-render-reference`,
  owns: [`src/typography/theme-style.ts#createThemeTextStyle`],
  law: {
    statement: `For every valid theme/role with exact selected-face evidence, rendered physical glyph scale equates the provisional blended appearance score to Inter at the authored scale size, independently of font and exterior profile.`,
    authority,
    limits,
  },
  histories,
  model,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const o = outcome(trace)
    return o?.ok && expected.exactFace
      ? (near(o.layout.lowercase, expected.lowercase, `reference scale`) ??
          pass)
      : pass
  },
  calibrations: [
    {
      name: `uses the body size for a heading`,
      law: `reference scale`,
      history: { constructed: `custom heading` },
      corrupt: (trace) => changed(trace, `lowercase`),
    },
  ],
})
oracleProperty({
  id: `theme-render-advance`,
  owns: [`src/typography/theme-style.ts#createThemeTextStyle`],
  law: {
    statement: `For every selected body or heading leading, rendered baseline advance is its authored size times that leading, independently of font and exterior profile.`,
    authority,
    limits,
  },
  histories,
  model,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const o = outcome(trace)
    return o?.ok
      ? (near(o.layout.leading, expected.advance, `user advance`) ??
          near(o.layout.advance, expected.advance, `user advance`) ??
          pass)
      : pass
  },
  calibrations: [
    {
      name: `passes absolute advance as a ratio`,
      law: `user advance`,
      history: { constructed: `custom heading` },
      corrupt: (trace) => changed(trace, `advance`),
    },
  ],
})
oracleProperty({
  id: `theme-render-exterior`,
  owns: [`src/typography/theme-style.ts#createThemeTextStyle`],
  law: {
    statement: `For every valid profile, rendered exterior bounds are aboveFirst + one shared advance + belowLast for the two explicit lines, with each outside reserve determined by its authored profile and bleed.`,
    authority,
    limits,
  },
  histories,
  model,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const o = outcome(trace)
    return o?.ok
      ? (near(o.layout.above, expected.above, `exterior profile`) ??
          near(o.layout.below, expected.below, `exterior profile`) ??
          near(o.layout.height, expected.height, `exterior profile`, 0.1) ??
          pass)
      : pass
  },
  calibrations: [
    {
      name: `loses exterior height at composition`,
      law: `exterior profile`,
      history: { constructed: `deep outside bounds` },
      corrupt: (trace) => changed(trace, `height`),
    },
  ],
})
oracleProperty({
  id: `theme-render-valid-return`,
  owns: [`src/typography/theme-style.ts#createThemeTextStyle`],
  law: {
    statement: `For every valid theme composition, styles return and render without throwing.`,
    authority,
    limits,
  },
  histories,
  model: () => undefined,
  reached,
  driver,
  check: (_h, trace) =>
    outcome(trace)?.ok
      ? pass
      : violation(
          `rendered`,
          `valid theme style did not render`,
          `valid return`
        ),
  calibrations: [
    {
      name: `throws during valid composition`,
      law: `valid return`,
      history: { constructed: `custom heading` },
      corrupt: (trace) =>
        trace.map((item) => ({
          ...item,
          value: { ok: false, error: `mutant` },
        })),
    },
  ],
})
