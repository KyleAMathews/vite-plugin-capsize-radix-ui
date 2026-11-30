/**
 * This oracle owns assessLineSpacing's conservative multiline-envelope
 * diagnostic at its return. The diagnostic compares authored baseline advance
 * with measured ink extents; it cannot certify actual glyph intersections or
 * change leading. It owns src/typography/line-spacing.ts#assessLineSpacing.
 *
 * ```ts
 * assessLineSpacing({ measure: { fontSize: 16, lineHeight: 17.4609375 },
 *   faces: [{ above: 1, below: .5, known: true }], multiline: true })
 * // → no-envelope-overlap; minimumAdvance 17.4609375; clearance 0
 * assessLineSpacing({ measure, faces: [], multiline: true }) // → unverified
 * assessLineSpacing({ measure, faces: [], multiline: false }) // → not-applicable
 * ```
 * The highest ascent and deepest descent may come from different requested
 * faces. Taking the maximum per-face sum loses that cross-face envelope.
 * Exterior profiles and raster bleed do not participate: they protect the
 * outside of a block, while this comparison concerns adjacent baselines.
 *
 * For every single-line input, leading assessment is not applicable. For
 * every multiline empty/incomplete set, it is unverified. For every complete
 * multiline set, the numeric envelope minimum is reference cap height times
 * maximum above plus maximum below, and clearance is authored advance minus
 * that minimum. For every complete multiline set, negative clearance reports
 * potential overlap and zero or positive clearance reports no envelope overlap.
 * For every valid input, structured finite results return without throwing.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: use this
 * conservative multiline diagnostic, equality fits, missing evidence is
 * unverified, single-line is not applicable and settings never change.
 *
 * The pure model uses input rectangles and external Inter reference metrics.
 * Histories construct touching edges, epsilon neighbors, mixed face extrema,
 * zero ink, missing evidence and single-line precedence. The driver calls the
 * real assessor and observes its returned data/error at spacing. Checks judge
 * each law there. The same model/comparison checks the receiving theme entry.
 *
 * The domain is reference size 9..72px, absolute advance 0..180px, and 0..4
 * finite face rectangles (above 0..4, below 0..2). Numeric comparisons allow
 * 1e-10px arithmetic error; classification uses the sign, with no epsilon band.
 * No unknown/single-line result exposes numeric clearance. Measurements are
 * supplied premises: extraction, coverage, fallback, rendering and actual
 * contour intersections are not established by an envelope comparison.
 */
import fc from "fast-check"
import {
  oracleProperty,
  pass,
  violation,
  differs,
  type Observation,
} from "@tanstack/oracles"
import { assessLineSpacing } from "../src/typography/line-spacing"
import {
  lineSpacingModel,
  checkLineSpacing,
  clearanceStatusViolation,
  type SpacingObservation,
} from "./line-spacing-model"

// Positive sizes, nonnegative advance/extents, and primitive records only.
// Negative advance or extent and NaN are nearby excluded histories.
const arbitrary = fc.record({
  measure: fc.record({
    fontSize: fc.double({ min: 9, max: 72, noNaN: true }),
    lineHeight: fc.double({ min: 0, max: 180, noNaN: true }),
  }),
  faces: fc.array(
    fc.record({
      above: fc.double({ min: 0, max: 4, noNaN: true }),
      below: fc.double({ min: 0, max: 2, noNaN: true }),
      known: fc.boolean(),
    }),
    { minLength: 0, maxLength: 4 }
  ),
  multiline: fc.boolean(),
})
type History = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
function touching(h: History): History {
  return {
    ...h,
    measure: { fontSize: 16, lineHeight: 17.4609375 },
    faces: [{ above: 1, below: 0.5, known: true }],
    multiline: true,
  }
}
const histories = {
  fixed: [
    {
      name: `review clearance sign at touching`,
      history: {
        measure: { fontSize: 16, lineHeight: 17.4609375 },
        faces: [{ above: 1, below: 0.5, known: true }],
        multiline: true,
      },
    },
  ] as { name: string; history: History }[],
  arbitrary,
  runs: 100,
  fixedSeeds: [20261121],
  bases: 1,
  states: [
    `touching`,
    `tiny-overlap`,
    `tiny-clearance`,
    `below-boundary`,
    `above-boundary`,
    `cross-face`,
    `single-line`,
    `single-line-unknown`,
    `empty`,
    `incomplete`,
    `zero-ink`,
    `zero-advance`,
  ],
  constructed: [
    { name: `exactly touching`, enters: [`touching`], build: touching },
    {
      name: `epsilon tighter`,
      enters: [`below-boundary`],
      build: (h: History): History => ({
        ...touching(h),
        measure: { fontSize: 16, lineHeight: 17.4609365 },
      }),
    },
    {
      name: `epsilon looser`,
      enters: [`above-boundary`],
      build: (h: History): History => ({
        ...touching(h),
        measure: { fontSize: 16, lineHeight: 17.4609385 },
      }),
    },
    {
      name: `opposing face extremes`,
      enters: [`cross-face`],
      build: (h: History): History => ({
        ...touching(h),
        measure: { fontSize: 16, lineHeight: 20 },
        faces: [
          { above: 2, below: 0, known: true },
          { above: 0, below: 1, known: true },
        ],
      }),
    },
    {
      name: `single line`,
      enters: [`single-line`],
      build: (h: History): History => ({ ...touching(h), multiline: false }),
    },
    {
      name: `single line without measurements`,
      enters: [`single-line-unknown`],
      build: (h: History): History => ({
        ...touching(h),
        multiline: false,
        faces: [],
      }),
    },
    {
      name: `no measurements`,
      enters: [`empty`],
      build: (h: History): History => ({ ...touching(h), faces: [] }),
    },
    {
      name: `partially known measurements`,
      enters: [`incomplete`],
      build: (h: History): History => ({
        ...touching(h),
        faces: [...touching(h).faces, { above: 4, below: 2, known: false }],
      }),
    },
    {
      name: `measured zero ink`,
      enters: [`zero-ink`],
      build: (h: History): History => ({
        ...touching(h),
        faces: [{ above: 0, below: 0, known: true }],
      }),
    },
    {
      name: `zero advance`,
      enters: [`zero-advance`],
      build: (h: History): History => ({
        ...touching(h),
        measure: { fontSize: 16, lineHeight: 0 },
      }),
    },
    ...([-1, 1] as const).map((direction) => ({
      name: direction < 0 ? `tiny overlap` : `tiny clearance`,
      enters: [direction < 0 ? `tiny-overlap` : `tiny-clearance`],
      build: (h: History): History => ({
        ...touching(h),
        measure: {
          fontSize: 16,
          lineHeight:
            17.4609375 +
            direction * Math.max(2 ** -47, h.measure.fontSize * 1e-13),
        },
      }),
    })),
  ],
}
function reached(h: History) {
  const states: string[] = []
  const expected = lineSpacingModel(h)
  if (
    expected.multiline &&
    expected.complete &&
    Math.abs(expected.clearance) < 1e-10
  ) {
    if (expected.clearance < 0) states.push(`tiny-overlap`)
    if (expected.clearance > 0) states.push(`tiny-clearance`)
  }
  if (!h.multiline) states.push(`single-line`)
  if (!h.multiline && (!h.faces.length || h.faces.some((f) => !f.known)))
    states.push(`single-line-unknown`)
  if (h.multiline && !h.faces.length) states.push(`empty`)
  if (h.multiline && h.faces.some((f) => !f.known)) states.push(`incomplete`)
  if (h.faces.length && h.faces.every((f) => f.above === 0 && f.below === 0))
    states.push(`zero-ink`)
  if (h.measure.lineHeight === 0) states.push(`zero-advance`)
  if (
    h.measure.fontSize === 16 &&
    h.faces.length === 1 &&
    h.faces[0].above === 1 &&
    h.faces[0].below === 0.5
  ) {
    if (h.measure.lineHeight === 17.4609375) states.push(`touching`)
    if (h.measure.lineHeight === 17.4609365) states.push(`below-boundary`)
    if (h.measure.lineHeight === 17.4609385) states.push(`above-boundary`)
  }
  if (
    h.faces.some((f) => f.above === 2 && f.below === 0) &&
    h.faces.some((f) => f.above === 0 && f.below === 1)
  )
    states.push(`cross-face`)
  return states
}
type Outcome =
  | { ok: true; value: SpacingObservation | null | undefined }
  | { ok: false; error: string }
// This driver does no classification or measure conversion.
function driver(
  h: History,
  observe: (checkpoint: string, value: unknown) => void
) {
  try {
    observe(`spacing`, {
      ok: true,
      value: assessLineSpacing({
        ...h,
        measure: { ...h.measure },
        faces: h.faces.map((face) => ({ ...face })),
      }),
    })
  } catch (error) {
    observe(`spacing`, { ok: false, error: String(error) })
  }
}
function outcome(trace: readonly Observation[]) {
  return trace.find((o) => o.checkpoint === `spacing`)?.value as
    | Outcome
    | undefined
}
function corrupt(
  trace: readonly Observation[],
  change: (v: SpacingObservation) => SpacingObservation
) {
  return trace.map((item) => {
    const o = item.value as Outcome
    return o.ok && o.value
      ? { ...item, value: { ...o, value: change(o.value) } }
      : item
  })
}
const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: conservative common-envelope comparison for multiline text; equality fits, incomplete evidence unverified, single-line not applicable, and no automatic settings changes.`
const limits = `Size9..72px, absolute advance0..180px, 0..4 faces with above0..4/below0..2. 1e-10px arithmetic tolerance, no classification epsilon. No extraction, arbitrary Unicode/fallback, browser paint, contour collision or component certificate.`

oracleProperty({
  id: `leading-applicability`,
  owns: [`src/typography/line-spacing.ts#assessLineSpacing`],
  law: {
    statement: `For every single-line input, leading assessment is not-applicable and exposes no numeric clearance, independently of measurement completeness.`,
    authority,
    limits,
  },
  histories,
  timeout: 2_000,
  model: lineSpacingModel,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const o = outcome(trace)
    return o?.ok && !expected.multiline
      ? checkLineSpacing(o.value, expected, `spacing`)
      : pass
  },
  calibrations: [
    {
      name: `checks evidence before single-line applicability`,
      law: `leading assessment`,
      history: { constructed: `single line without measurements` },
      corrupt: (trace) => corrupt(trace, () => ({ status: `unverified` })),
    },
  ],
})
oracleProperty({
  id: `leading-incomplete`,
  owns: [`src/typography/line-spacing.ts#assessLineSpacing`],
  law: {
    statement: `For every multiline empty/incomplete measurement set, leading assessment is unverified and exposes no numeric clearance.`,
    authority,
    limits,
  },
  histories,
  timeout: 2_000,
  model: lineSpacingModel,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const o = outcome(trace)
    return o?.ok && expected.multiline && !expected.complete
      ? checkLineSpacing(o.value, expected, `spacing`)
      : pass
  },
  calibrations: [
    {
      name: `certifies the known subset`,
      law: `leading assessment`,
      history: { constructed: `partially known measurements` },
      corrupt: (trace) =>
        corrupt(trace, () => ({ status: `no-envelope-overlap` })),
    },
  ],
})
oracleProperty({
  id: `leading-envelope`,
  owns: [`src/typography/line-spacing.ts#assessLineSpacing`],
  law: {
    statement: `For every complete multiline measurement set, minimum advance is reference cap height times the common maximum above plus maximum below, and clearance is authored advance minus that minimum.`,
    authority,
    limits,
  },
  histories,
  timeout: 2_000,
  model: lineSpacingModel,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const o = outcome(trace)
    if (!o?.ok || !expected.multiline || !expected.complete) return pass
    const v = o.value
    return typeof v?.minimumAdvance === `number` &&
      typeof v?.clearance === `number` &&
      Math.abs(v.minimumAdvance - expected.minimumAdvance) <= 1e-10 &&
      Math.abs(v.clearance - expected.clearance) <= 1e-10
      ? pass
      : violation(
          `spacing`,
          `wrong common envelope or clearance`,
          `envelope geometry`
        )
  },
  calibrations: [
    {
      name: `uses the largest per-face sum`,
      law: `envelope geometry`,
      history: { constructed: `opposing face extremes` },
      corrupt: (trace) =>
        corrupt(trace, (v) => ({
          ...v,
          minimumAdvance: 23.28125,
          clearance: -3.28125,
        })),
    },
  ],
})
oracleProperty({
  id: `leading-overlap-boundary`,
  owns: [`src/typography/line-spacing.ts#assessLineSpacing`],
  law: {
    statement: `For every complete multiline measurement set, advance below its common envelope reports potential-overlap, while equality or a greater advance reports no-envelope-overlap.`,
    authority,
    limits,
  },
  histories,
  timeout: 2_000,
  model: lineSpacingModel,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const o = outcome(trace)
    return o?.ok && expected.multiline && expected.complete
      ? (differs(
          `spacing`,
          `overlap boundary`,
          o.value?.status,
          expected.clearance < 0 ? `potential-overlap` : `no-envelope-overlap`
        ) ??
          clearanceStatusViolation(o.value, `spacing`, `overlap boundary`) ??
          pass)
      : pass
  },
  calibrations: [
    {
      name: `negative returned clearance without warning`,
      law: `overlap boundary`,
      history: { constructed: `exactly touching` },
      corrupt: (trace) => corrupt(trace, (v) => ({ ...v, clearance: -5e-11 })),
    },
    {
      name: `positive returned clearance with warning`,
      law: `overlap boundary`,
      history: { constructed: `tiny overlap` },
      corrupt: (trace) => corrupt(trace, (v) => ({ ...v, clearance: 5e-11 })),
    },
    {
      name: `treats touching as overlapping`,
      law: `overlap boundary`,
      history: { constructed: `exactly touching` },
      corrupt: (trace) =>
        corrupt(trace, (v) => ({ ...v, status: `potential-overlap` })),
    },
  ],
})
oracleProperty({
  id: `leading-valid-return`,
  owns: [`src/typography/line-spacing.ts#assessLineSpacing`],
  law: {
    statement: `For every valid input, a structured leading assessment returns without throwing and any exposed numeric minimum/clearance is finite.`,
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
      typeof v?.status === `string` &&
      (v.minimumAdvance === undefined || Number.isFinite(v.minimumAdvance)) &&
      (v.clearance === undefined || Number.isFinite(v.clearance))
      ? pass
      : violation(
          `spacing`,
          `valid leading assessment did not return finite structured data`,
          `valid return`
        )
  },
  calibrations: [
    {
      name: `throws for valid input`,
      law: `valid return`,
      history: { constructed: `exactly touching` },
      corrupt: (trace) =>
        trace.map((item) => ({
          ...item,
          value: { ok: false, error: `mutant` },
        })),
    },
  ],
})
