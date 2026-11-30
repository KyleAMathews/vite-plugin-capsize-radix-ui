/**
 * This oracle owns profile assessment at assessVerticalProfile's return.
 * Complete measured ink must fit both normalized profile edges; incomplete
 * evidence cannot become a compatibility certificate. It owns the assessor,
 * not font extraction or a browser's shaping of new glyph sequences.
 *
 * ```ts
 * assessVerticalProfile([{ above: 1.2, below: .3, known: true }], profile)
 * // → compatible when profile includes both edges, equality included
 * assessVerticalProfile([{ above: 1.2, below: .3, known: false }], profile)
 * // → unverified, even if those numeric bounds fit
 * ```
 *
 * A deep italic can be the second face: checking only the first face is not
 * enough. Conversely, rejecting equality needlessly excludes an exact fit.
 * The evidence describes every requested face. The profile describes the
 * common exterior bounds in units of normalized capital height. Raster bleed
 * is a separate CSS-pixel guard, not extra eligibility for a font's outlines.
 *
 * For every nonempty set of known, finite ink bounds, compatibility holds
 * exactly when all requested faces fit both profile edges, inclusively.
 * For every empty or incomplete set, the result is unverified, even if a
 * known face already overflows. For every valid input, assessment returns a
 * structured result without throwing. Decision by Kyle Mathews (GitHub
 * KyleAMathews), 2026-11-20: these are the approved profile-assessment rules.
 *
 * The independent model asks whether each measured rectangle is contained;
 * it imports no production logic. Histories construct equality, each failed
 * edge, a later failing style, and missing evidence. The driver observes only
 * the returned result/error; the checks compare that data at assessment.
 *
 * Finite nonnegative ink and finite profile edges define valid measurement
 * inputs here. This does not establish the upstream measurements' accuracy,
 * arbitrary Unicode coverage, fallback behavior, or font-loading safety.
 */
import fc from "fast-check"
import {
  oracleProperty,
  differs,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { assessVerticalProfile } from "../src/typography/vertical-profile"

const arbitrary = fc.record({
  profile: fc.record({
    above: fc.double({ min: 0, max: Number.MAX_VALUE, noNaN: true }),
    below: fc.double({ min: 0, max: Number.MAX_VALUE, noNaN: true }),
  }),
  faces: fc.array(
    fc.record({
      above: fc.double({ min: 0, max: Number.MAX_VALUE, noNaN: true }),
      below: fc.double({ min: 0, max: Number.MAX_VALUE, noNaN: true }),
      known: fc.boolean(),
    }),
    { minLength: 0, maxLength: 4 }
  ),
})
type History = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
type Outcome =
  | { ok: true; result: { status?: string } | null | undefined }
  | { ok: false; error: string }

// The comparison-only domain spans all finite nonnegative double extents.
// Containment is a mathematical specification of rectangles, not a copy of
// the assessor's control flow. Unknown evidence is represented independently.
function model(history: History) {
  return {
    complete:
      history.faces.length > 0 && history.faces.every((face) => face.known),
    contained: history.faces.every(
      (face) =>
        face.above <= history.profile.above &&
        face.below <= history.profile.below
    ),
  }
}
const boundary = { above: 1.25, below: 0.3 }
const known = { ...boundary, known: true }
const constructed = [
  {
    name: `exact edges`,
    enters: [`equality`],
    build: (h: History): History => ({
      ...h,
      profile: boundary,
      faces: [known],
    }),
  },
  {
    name: `above only`,
    enters: [`above-only`],
    build: (h: History): History => ({
      ...h,
      profile: boundary,
      faces: [{ ...known, above: 1.250001 }],
    }),
  },
  {
    name: `below only`,
    enters: [`below-only`],
    build: (h: History): History => ({
      ...h,
      profile: boundary,
      faces: [{ ...known, below: 0.300001 }],
    }),
  },
  {
    name: `later style overflows`,
    enters: [`later-overflow`],
    build: (h: History): History => ({
      ...h,
      profile: boundary,
      faces: [known, { ...known, below: 0.4 }],
    }),
  },
  {
    name: `missing evidence`,
    enters: [`unknown-overflow`],
    build: (h: History): History => ({
      ...h,
      profile: boundary,
      faces: [{ above: 2, below: 1, known: false }],
    }),
  },
  {
    name: `no requested faces`,
    enters: [`empty`],
    build: (h: History): History => ({ ...h, faces: [] }),
  },
  {
    name: `sub-cap exact fit`,
    enters: [`sub-cap`],
    build: (h: History): History => {
      const above = Math.min(0.75, h.profile.above / 4)
      return {
        ...h,
        profile: { above, below: 0 },
        faces: [{ above, below: 0, known: true }],
      }
    },
  },
  {
    name: `zero exact fit`,
    enters: [`zero-profile`],
    build: (h: History): History => ({
      ...h,
      profile: { above: 0, below: 0 },
      faces: [{ above: 0, below: 0, known: true }],
    }),
  },
]
const histories = {
  fixed: [
    {
      name: `review sub-cap profile`,
      history: {
        profile: { above: 0.5, below: 0 },
        faces: [{ above: 0.5, below: 0, known: true }],
      },
    },
  ] as { name: string; history: History }[],
  arbitrary,
  runs: 100,
  fixedSeeds: [20261120],
  bases: 1,
  states: [
    `equality`,
    `sub-cap`,
    `zero-profile`,
    `above-only`,
    `below-only`,
    `later-overflow`,
    `unknown-overflow`,
    `empty`,
  ],
  constructed,
}
// These are input boundary states, not a hidden production lifecycle.
function reached(h: History) {
  const p = h.profile
  const f = h.faces
  const names: string[] = []
  if (
    p.above < 1 &&
    f.length > 0 &&
    f.every(
      (face) => face.known && face.above <= p.above && face.below <= p.below
    )
  )
    names.push(`sub-cap`)
  if (p.above === 0 && p.below === 0) names.push(`zero-profile`)
  if (!f.length) names.push(`empty`)
  if (f.some((x) => !x.known) && f.some((x) => x.above > p.above))
    names.push(`unknown-overflow`)
  if (f.some((x) => x.above === p.above && x.below === p.below))
    names.push(`equality`)
  if (f.some((x) => x.above > p.above && x.below <= p.below))
    names.push(`above-only`)
  if (f.some((x) => x.below > p.below && x.above <= p.above))
    names.push(`below-only`)
  if (f.length > 1 && f[1].below > p.below) names.push(`later-overflow`)
  return names
}
function driver(
  h: History,
  observe: (checkpoint: string, data: unknown) => void
) {
  try {
    observe(`assessment`, {
      ok: true,
      result: assessVerticalProfile(
        h.faces.map((face) => ({ ...face })),
        { ...h.profile }
      ),
    })
  } catch (error) {
    observe(`assessment`, { ok: false, error: String(error) })
  }
}
function outcome(trace: readonly Observation[]) {
  return trace.find((item) => item.checkpoint === `assessment`)?.value as
    | Outcome
    | undefined
}
function corruptStatus(trace: readonly Observation[], status: string) {
  return trace.map((item) => ({
    ...item,
    value: { ok: true, result: { status } },
  }))
}
const authority =
  `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-20: ` +
  `complete measured bounds qualify iff every face fits inclusively; ` +
  `missing coverage is unverified; valid calls return structured results.`
const limits =
  `Finite nonnegative measured extents; no claim about upstream extraction, ` +
  `Unicode sequences, raster bleed, font loading or fallback.`

oracleProperty({
  id: `profile-known-containment`,
  owns: [`src/typography/vertical-profile.ts#assessVerticalProfile`],
  law: {
    statement: `For every complete nonempty measurement set, the result is compatible iff all faces fit both profile edges, equality included.`,
    authority,
    limits,
  },
  histories,
  model,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const actual = outcome(trace)
    if (!actual?.ok || !expected.complete) return pass
    return (
      differs(
        `assessment`,
        `known containment`,
        actual.result?.status,
        expected.contained ? `compatible` : `requires-larger-profile`
      ) ?? pass
    )
  },
  calibrations: [
    {
      name: `rejects an exact fit`,
      law: `known containment`,
      history: { constructed: `exact edges` },
      corrupt: (trace) => corruptStatus(trace, `requires-larger-profile`),
    },
  ],
})
oracleProperty({
  id: `profile-incomplete-evidence`,
  owns: [`src/typography/vertical-profile.ts#assessVerticalProfile`],
  law: {
    statement: `For every empty or incomplete measurement set, the result is unverified rather than a compatibility certificate.`,
    authority,
    limits,
  },
  histories,
  model,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const actual = outcome(trace)
    if (!actual?.ok || expected.complete) return pass
    return (
      differs(
        `assessment`,
        `incomplete evidence`,
        actual.result?.status,
        `unverified`
      ) ?? pass
    )
  },
  calibrations: [
    {
      name: `certifies missing evidence`,
      law: `incomplete evidence`,
      history: { constructed: `missing evidence` },
      corrupt: (trace) => corruptStatus(trace, `compatible`),
    },
  ],
})
oracleProperty({
  id: `profile-valid-return`,
  owns: [`src/typography/vertical-profile.ts#assessVerticalProfile`],
  law: {
    statement: `For every valid measurement input, assessment returns a structured result without throwing.`,
    authority,
    limits,
  },
  histories,
  model: () => undefined,
  reached,
  driver,
  check: (_h, trace) => {
    const actual = outcome(trace)
    return actual?.ok && typeof actual.result?.status === `string`
      ? pass
      : violation(
          `assessment`,
          `valid assessment did not return`,
          `valid return`
        )
  },
  calibrations: [
    {
      name: `throws on valid evidence`,
      law: `valid return`,
      history: { constructed: `exact edges` },
      corrupt: (trace) =>
        trace.map((item) => ({
          ...item,
          value: { ok: false, error: `mutant` },
        })),
    },
  ],
})
