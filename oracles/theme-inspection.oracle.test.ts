/**
 * This oracle owns the selected role's numeric measure and measured-profile
 * status and leading assessment returned by inspectThemeText. Inspection must
 * preserve authored size and advance even when the supplied faces overflow or lack evidence. It owns
 * src/typography/theme-inspection.ts#inspectThemeText and its static call tree.
 *
 * ```ts
 * inspectThemeText({ role: 'heading', step: 1, theme: {
 *   baseFontSize: '15.5px', scaleRatio: 2, headerLineHeight: 1.1 },
 *   profile: { above: 1.25, below: .375, bleed: 2 },
 *   faces: [{ above: 1.25, below: .375, known: true }], multiline: true })
 * // → measure { fontSize: 31, lineHeight: 34.1 }; compatible profile
 * // → potential line-envelope overlap; minimumAdvance 36.6497802734375
 * inspectThemeText({ role: 'body', profile, faces: [], multiline: true })
 * // → measure { fontSize: 16, lineHeight: 23.2 }; unverified profile
 * ```
 * Enlarging raster bleed cannot make an overflowing outline eligible for a
 * profile. Nor may a requires-larger-profile result enlarge the selected size
 * or baseline advance. Profile eligibility uses normalized outline extents;
 * the role measure uses familiar Inter-reference pixels and explicit leading.
 *
 * For every valid role/configuration, reference size is B for body and B*R^s
 * for heading. For every selected measure, baseline advance uses that role's
 * explicit leading. For every complete nonempty measurement set, the profile
 * is compatible iff every face fits both edges, equality included. For every
 * empty or incomplete set it is unverified, including known overflow mixed
 * with unknown evidence. For every valid call, inspection returns structured,
 * finite measures without throwing. Leading assessment follows the conservative
 * multiline envelope law: single-line is not-applicable, incomplete evidence
 * is unverified, and complete evidence compares the common ink envelope with
 * selected advance, equality included. Decision by Kyle Mathews (GitHub
 * KyleAMathews), 2026-11-20: theme and profile laws; 2026-11-21:
 * conservative multiline diagnostics without automatic settings changes.
 *
 * The pure input-to-result model derives measures from authored numbers with
 * an exponential/logarithmic scale, and asks whether all measured rectangles
 * are contained. It imports no engine semantics. The histories combine both
 * roles, defaults/custom settings, fractions and tight leading with equality,
 * failed edges, later overflow, missing evidence and independent raster bleed.
 * The driver calls inspection and records its complete returned data or error;
 * the checks compare that data at the inspected checkpoint.
 *
 * Production receives private copies of model premises. All 16 per-field
 * presence subsets reach both roles, including omitted/undefined fields.
 * Numeric inputs use the theme oracle's bounds: B=9..72px, leading=.5..2.5,
 * R=1..3, step=-2..2; arithmetic tolerance is 1e-10px. Faces are 0..4 records,
 * with above=0..4 and below=0..2; profile above=1..3, below=0..1.5, bleed=0..4.
 * This establishes the receiving composition, not upstream font extraction,
 * specimen/Unicode coverage, loading, actual glyph collisions, DOM or
 * component safety.
 */
import fc from "fast-check"
import {
  oracleProperty,
  differs,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { inspectThemeText } from "../src/typography/theme-inspection"
import {
  lineSpacingModel,
  checkLineSpacing,
  type SpacingObservation,
} from "./line-spacing-model"

// Primitive leaves reconstruct every constructed boundary. Role/settings
// select measures; face rectangles and known flags decide profile evidence.
// Base 0, NaN and negative extents are nearby values outside this domain.
const arbitrary = fc.record({
  multiline: fc.boolean(),
  role: fc.constantFrom(`body` as const, `heading` as const),
  configuration: fc.constantFrom(`defaults` as const, `custom` as const),
  presence: fc.integer({ min: 0, max: 15 }),
  missingForm: fc.constantFrom(`omitted` as const, `undefined` as const),
  base: fc.double({ min: 9, max: 72, noNaN: true }),
  ratio: fc.double({ min: 1, max: 3, noNaN: true }),
  step: fc.double({ min: -2, max: 2, noNaN: true }),
  bodyLeading: fc.double({ min: 0.5, max: 2.5, noNaN: true }),
  headingLeading: fc.double({ min: 0.5, max: 2.5, noNaN: true }),
  profile: fc.record({
    above: fc.double({ min: 1, max: 3, noNaN: true }),
    below: fc.double({ min: 0, max: 1.5, noNaN: true }),
    bleed: fc.double({ min: 0, max: 4, noNaN: true }),
  }),
  faces: fc.array(
    fc.record({
      above: fc.double({ min: 0, max: 4, noNaN: true }),
      below: fc.double({ min: 0, max: 2, noNaN: true }),
      known: fc.boolean(),
    }),
    { minLength: 0, maxLength: 4 }
  ),
})
type History = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never

// These are the adopted theme formulas and rectangle containment definition,
// independent of the resolver/assessor's branches or returned classifications.
function model(h: History) {
  const mask = h.configuration === `custom` ? h.presence : 0
  const [base, ratio, bodyLeading, headingLeading] = [
    mask & 1 ? h.base : 16,
    mask & 8 ? h.ratio : 2,
    mask & 2 ? h.bodyLeading : 1.45,
    mask & 4 ? h.headingLeading : 1.1,
  ]
  const [fontSize, leading] =
    h.role === `body`
      ? [base, bodyLeading]
      : [base * Math.exp(h.step * Math.log(ratio)), headingLeading]
  const measure = { fontSize, lineHeight: fontSize * leading }
  return {
    ...measure,
    spacing: lineSpacingModel({
      measure,
      faces: h.faces,
      multiline: h.multiline,
    }),
    complete: h.faces.length > 0 && h.faces.every((face) => face.known),
    contained: h.faces.every(
      (face) => face.above <= h.profile.above && face.below <= h.profile.below
    ),
  }
}
function witness(h: History): History {
  return {
    ...h,
    multiline: true,
    role: `heading`,
    configuration: `custom`,
    presence: 15,
    base: 15.5,
    ratio: 2,
    step: 1,
    bodyLeading: 1.45,
    headingLeading: 1.1,
    profile: { above: 1.25, below: 0.375, bleed: 0 },
    faces: [{ above: 1.25, below: 0.375, known: true }],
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
        faces: [{ above: 1, below: 0.25, known: true }],
        multiline: true,
      },
    },
    {
      name: `review original face premise`,
      history: {
        role: `body`,
        configuration: `defaults`,
        presence: 0,
        missingForm: `omitted`,
        base: 16,
        ratio: 2,
        step: 0,
        bodyLeading: 1.45,
        headingLeading: 1.1,
        profile: { above: 1.25, below: 0.375, bleed: 2 },
        faces: [{ above: 1, below: 0.25, known: true }],
        multiline: true,
      },
    },
  ] as { name: string; history: History }[],
  arbitrary,
  runs: 100,
  fixedSeeds: [20261121],
  bases: 1,
  states: [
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
    `equality`,
    `above-only`,
    `below-only`,
    `later-overflow`,
    `empty`,
    `unknown-only`,
    `known-overflow-with-unknown`,
    `bleed-overflow`,
    `single-line`,
    `multiline`,
    `leading-positive`,
    `leading-negative`,
    `leading-touching`,
    `cross-face-extremes`,
    `interior-ink-with-bleed`,
  ],
  constructed: [
    {
      name: `touching line envelope`,
      enters: [`leading-touching`],
      build: (h: History): History => ({
        ...witness(h),
        role: `body`,
        base: 16,
        bodyLeading: 1.09130859375,
        faces: [{ above: 1, below: 0.5, known: true }],
      }),
    },
    {
      name: `cross face line envelope`,
      enters: [`cross-face-extremes`],
      build: (h: History): History => ({
        ...witness(h),
        role: `body`,
        base: 16,
        bodyLeading: 1.25,
        faces: [
          { above: 2, below: 0, known: true },
          { above: 0, below: 1, known: true },
        ],
      }),
    },
    {
      name: `single line without evidence`,
      enters: [`single-line`],
      build: (h: History): History => ({
        ...witness(h),
        multiline: false,
        faces: [],
      }),
    },
    {
      name: `fractional custom heading`,
      enters: [
        `heading-custom`,
        `fractional-base`,
        `equality`,
        `multiline`,
        `leading-negative`,
      ],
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
      enters: [`body-custom`, `leading-positive`],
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
      build: (h: History): History => ({ ...witness(h), headingLeading: 0.5 }),
    },
    {
      name: `above by epsilon`,
      enters: [`above-only`],
      build: (h: History): History => ({
        ...witness(h),
        faces: [{ above: 1.250001, below: 0.375, known: true }],
      }),
    },
    {
      name: `below by epsilon`,
      enters: [`below-only`],
      build: (h: History): History => ({
        ...witness(h),
        faces: [{ above: 1.25, below: 0.375001, known: true }],
      }),
    },
    {
      name: `later face overflows`,
      enters: [`later-overflow`],
      build: (h: History): History => ({
        ...witness(h),
        faces: [...witness(h).faces, { above: 1.25, below: 0.5, known: true }],
      }),
    },
    {
      name: `no evidence`,
      enters: [`empty`],
      build: (h: History): History => ({ ...witness(h), faces: [] }),
    },
    {
      name: `unknown face`,
      enters: [`unknown-only`],
      build: (h: History): History => ({
        ...witness(h),
        faces: [{ above: 1.25, below: 0.375, known: false }],
      }),
    },
    {
      name: `known overflow mixed with unknown`,
      enters: [`known-overflow-with-unknown`],
      build: (h: History): History => ({
        ...witness(h),
        faces: [
          { above: 1.25, below: 0.5, known: true },
          { above: 1, below: 0.25, known: false },
        ],
      }),
    },
    {
      name: `bleed cannot qualify outlines`,
      enters: [`bleed-overflow`],
      build: (h: History): History => ({
        ...witness(h),
        profile: { above: 1.25, below: 0.375, bleed: 4 },
        faces: [{ above: 1.25, below: 0.5, known: true }],
      }),
    },
    {
      name: `independent face premise with bleed`,
      enters: [`interior-ink-with-bleed`],
      build: (h: History): History => ({
        ...witness(h),
        role: `body`,
        base: 16,
        bodyLeading: 1.45,
        profile: {
          above: 1.25,
          below: 0.375,
          bleed: Math.max(1, h.profile.bleed),
        },
        faces: [{ above: 1, below: 0.25, known: true }],
      }),
    },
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
  const isolatedPremise =
    h.profile.bleed > 0 &&
    h.faces.length > 0 &&
    h.faces.every(
      (face) => face.known && face.above > 0 && face.above < h.profile.above
    )
  const states = [
    `${h.role}-${h.configuration === `defaults` ? `default` : `custom`}`,
  ]
  states.push(h.multiline ? `multiline` : `single-line`)
  const spacing = model(h).spacing
  if (h.multiline && spacing.complete) {
    if (spacing.clearance > 0) states.push(`leading-positive`)
    if (spacing.clearance < 0) states.push(`leading-negative`)
    if (spacing.clearance === 0) states.push(`leading-touching`)
  }
  if (
    h.faces.some((f) => f.above === 2 && f.below === 0) &&
    h.faces.some((f) => f.above === 0 && f.below === 1)
  )
    states.push(`cross-face-extremes`)
  if (isolatedPremise) states.push(`interior-ink-with-bleed`)
  const p = h.profile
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
  if (h.faces.some((f) => f.above === p.above && f.below === p.below))
    states.push(`equality`)
  if (h.faces.some((f) => f.above > p.above && f.below <= p.below))
    states.push(`above-only`)
  if (h.faces.some((f) => f.below > p.below && f.above <= p.above))
    states.push(`below-only`)
  if (h.faces.length > 1 && h.faces[1].below > p.below)
    states.push(`later-overflow`)
  if (!h.faces.length) states.push(`empty`)
  if (h.faces.length === 1 && !h.faces[0].known) states.push(`unknown-only`)
  if (
    h.faces.some((f) => f.known && (f.above > p.above || f.below > p.below)) &&
    h.faces.some((f) => !f.known)
  )
    states.push(`known-overflow-with-unknown`)
  if (
    p.bleed > 0 &&
    h.faces.some((f) => f.above > p.above || f.below > p.below)
  )
    states.push(`bleed-overflow`)
  return states
}
type Actual = {
  measure?: { fontSize?: number; lineHeight?: number }
  profileAssessment?: { status?: string }
  leadingAssessment?: SpacingObservation
}
type Outcome =
  | { ok: true; value: Actual | undefined | null }
  | { ok: false; error: string }

// The real receiving entry owns measure selection and assessment composition.
// The driver passes independent outline evidence through unchanged.
function driver(
  h: History,
  observe: (checkpoint: string, value: unknown) => void
) {
  try {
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
    const options = {
      theme,
      profile: { ...h.profile },
      faces: h.faces.map((face) => ({ ...face })),
      multiline: h.multiline,
    }
    observe(`inspected`, {
      ok: true,
      value: inspectThemeText(
        h.role === `body`
          ? { ...options, role: `body` }
          : { ...options, role: `heading`, step: h.step }
      ),
    })
  } catch (error) {
    observe(`inspected`, { ok: false, error: String(error) })
  }
}
function outcome(trace: readonly Observation[]) {
  return trace.find((o) => o.checkpoint === `inspected`)?.value as
    | Outcome
    | undefined
}
function corrupt(
  trace: readonly Observation[],
  change: (value: Actual) => Actual
) {
  return trace.map((item) => {
    const o = item.value as Outcome
    return o.ok && o.value
      ? { ...item, value: { ...o, value: change(o.value) } }
      : item
  })
}
function near(actual: unknown, expected: number, law: string) {
  return typeof actual === `number` && Math.abs(actual - expected) <= 1e-10
    ? undefined
    : violation(`inspected`, `expected ${expected}, got ${String(actual)}`, law)
}
const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-20: exact theme reference sizes, explicit body/heading advance, inclusive all-face profile containment, missing evidence unverified and valid returns. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: conservative multiline envelope diagnostic, single-line not-applicable, incomplete unverified, equality fits, settings unchanged.`
const limits = `B=9..72px, leading=.5..2.5, R=1..3, step=-2..2, defaults/custom; 1e-10px tolerance. 0..4 measured faces, above=0..4, below=0..2; profile above=1..3, below=0..1.5, bleed=0..4. No upstream extraction, Unicode/fallback, loading, actual glyph-collision or browser certificate.`

oracleProperty({
  id: `inspection-reference-size`,
  owns: [`src/typography/theme-inspection.ts#inspectThemeText`],
  law: {
    statement: `For every valid theme/role, the inspected reference size is the authored body base or heading scale, independently of profile eligibility.`,
    authority,
    limits,
  },
  histories,
  timeout: 2_000,
  model,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const o = outcome(trace)
    return o?.ok
      ? (near(
          o.value?.measure?.fontSize,
          expected.fontSize,
          `reference size`
        ) ?? pass)
      : pass
  },
  calibrations: [
    {
      name: `reports the base for a heading`,
      law: `reference size`,
      history: { constructed: `fractional custom heading` },
      corrupt: (trace) =>
        corrupt(trace, (v) => ({
          ...v,
          measure: { ...v.measure, fontSize: 15.5 },
        })),
    },
  ],
})
oracleProperty({
  id: `inspection-explicit-advance`,
  owns: [`src/typography/theme-inspection.ts#inspectThemeText`],
  law: {
    statement: `For every valid theme/role, the inspected baseline advance is its reference size times its selected leading, including when a profile requires enlargement.`,
    authority,
    limits,
  },
  histories,
  timeout: 2_000,
  model,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const o = outcome(trace)
    return o?.ok
      ? (near(
          o.value?.measure?.lineHeight,
          expected.lineHeight,
          `explicit advance`
        ) ?? pass)
      : pass
  },
  calibrations: [
    {
      name: `enlarges advance to fix the profile`,
      law: `explicit advance`,
      history: { constructed: `later face overflows` },
      corrupt: (trace) =>
        corrupt(trace, (v) => ({
          ...v,
          measure: { ...v.measure, lineHeight: 100 },
        })),
    },
  ],
})
oracleProperty({
  id: `inspection-known-profile`,
  owns: [`src/typography/theme-inspection.ts#inspectThemeText`],
  law: {
    statement: `For every complete nonempty face set, inspection is compatible iff all requested faces fit both normalized profile edges, equality included and raster bleed excluded from eligibility.`,
    authority,
    limits,
  },
  histories,
  timeout: 2_000,
  model,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const o = outcome(trace)
    return o?.ok && expected.complete
      ? (differs(
          `inspected`,
          `known profile`,
          o.value?.profileAssessment?.status,
          expected.contained ? `compatible` : `requires-larger-profile`
        ) ?? pass)
      : pass
  },
  calibrations: [
    {
      name: `bleed qualifies overflowing outlines`,
      law: `known profile`,
      history: { constructed: `bleed cannot qualify outlines` },
      corrupt: (trace) =>
        corrupt(trace, (v) => ({
          ...v,
          profileAssessment: { status: `compatible` },
        })),
    },
  ],
})
oracleProperty({
  id: `inspection-incomplete-profile`,
  owns: [`src/typography/theme-inspection.ts#inspectThemeText`],
  law: {
    statement: `For every empty or incomplete face set, inspection reports an unverified profile even when a known face already overflows.`,
    authority,
    limits,
  },
  histories,
  timeout: 2_000,
  model,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const o = outcome(trace)
    return o?.ok && !expected.complete
      ? (differs(
          `inspected`,
          `incomplete profile`,
          o.value?.profileAssessment?.status,
          `unverified`
        ) ?? pass)
      : pass
  },
  calibrations: [
    {
      name: `certifies missing coverage`,
      law: `incomplete profile`,
      history: { constructed: `known overflow mixed with unknown` },
      corrupt: (trace) =>
        corrupt(trace, (v) => ({
          ...v,
          profileAssessment: { status: `compatible` },
        })),
    },
  ],
})
oracleProperty({
  id: `inspection-valid-return`,
  owns: [`src/typography/theme-inspection.ts#inspectThemeText`],
  law: {
    statement: `For every valid inspection, a structured measure with finite reference size and baseline advance and a structured profile status returns without throwing.`,
    authority,
    limits,
  },
  histories,
  timeout: 2_000,
  model: () => undefined,
  reached,
  driver,
  check: (_h, trace) => {
    const o = outcome(trace)
    const v = o?.ok ? o.value : undefined
    return o?.ok &&
      Number.isFinite(v?.measure?.fontSize) &&
      Number.isFinite(v?.measure?.lineHeight) &&
      typeof v?.profileAssessment?.status === `string`
      ? pass
      : violation(
          `inspected`,
          `valid inspection did not return structured finite data`,
          `valid return`
        )
  },
  calibrations: [
    {
      name: `throws on valid inspection`,
      law: `valid return`,
      history: { constructed: `fractional custom heading` },
      corrupt: (trace) =>
        trace.map((item) => ({
          ...item,
          value: { ok: false, error: `mutant` },
        })),
    },
  ],
})

// The leading law also runs at the real receiving inspector. Its expectations
// come from authored theme numbers and rectangles, never its returned measure.
oracleProperty({
  id: `inspection-leading-assessment`,
  owns: [`src/typography/theme-inspection.ts#inspectThemeText`],
  law: {
    statement: `For every valid role inspection, leading assessment applies the conservative multiline-envelope comparison to its authored measure and supplied faces, with single-line not-applicable, incomplete evidence unverified and equality fitting.`,
    authority,
    limits,
  },
  histories,
  timeout: 2_000,
  model,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const o = outcome(trace)
    return o?.ok
      ? checkLineSpacing(
          o.value?.leadingAssessment,
          expected.spacing,
          `inspected`
        )
      : pass
  },
  calibrations: [
    {
      name: `uses body advance for the heading diagnostic`,
      law: `leading assessment`,
      history: { constructed: `fractional custom heading` },
      corrupt: (trace) =>
        corrupt(trace, (v) => ({
          ...v,
          leadingAssessment: {
            status: `no-envelope-overlap`,
            minimumAdvance: 0,
            clearance: 34.1,
          },
        })),
    },
  ],
})
