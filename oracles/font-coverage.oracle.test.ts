/**
 * This oracle owns finite coverage expansion and profile recommendations at
 * inspectFontCoverage's returned report. Provider subset names identify sets
 * of delivered characters; custom samples add exact shaped sequences.
 *
 * ```ts
 * inspectFontCoverage({coverage:{sets:['latin'],samples:['A\u0301']}, sets, faces, profiles})
 * // → union of requested samples, with missing text and identities visible
 * // → first fitting candidate profile only when every requested sample is measured
 * ```
 * A provider's Latin subset can include accents. Intersecting the request with
 * the font's cmap would hide precisely the unsupported text the report needs
 * to disclose. A tall ascent and deep descent may come from different faces.
 * For every request, expansion preserves the first occurrence of each complete
 * sample and reports unknown set names. For every finite provider result,
 * the report retains identities, missing samples, normalized union bounds and
 * every tied extremum. For every nonempty completely measured scope, the
 * recommendation is the first candidate enclosing both extrema; incomplete
 * scope remains unverified without a recommendation. Equality fits.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: coverage-aware
 * profiles reuse provider character groups, accept custom samples, identify
 * limiting characters/styles and missing evidence, and never change font size
 * or authored line height. This report only recommends exterior room.
 *
 * The model expands generated sets independently, sorts baseline interval
 * endpoints and selects a candidate from the complete union. Histories reach
 * custom-only and empty requests, unknown sets, partial evidence, two faces
 * with separate extrema, ties, exact fits and absence of a sufficient profile.
 * The driver calls the report entry with a controlled measurement provider.
 * This checks finite geometry and provenance, not shaping or browser paint;
 * arbitrary mark stacking and languages outside the requested scope are absent.
 */
import fc from "fast-check"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { inspectFontCoverage } from "../src/typography/font-coverage"

const arbitrary = fc.record({
  set: fc.constantFrom(`basic`, `accent`, `both`, `unknown`, `none`),
  custom: fc.boolean(),
  extra: fc.string({ unit: `binary`, maxLength: 4 }),
  basic: fc.array(fc.string({ unit: `binary`, maxLength: 4 }), {
    maxLength: 5,
  }),
  accent: fc.array(fc.string({ unit: `binary`, maxLength: 4 }), {
    maxLength: 5,
  }),
  missingFace: fc.integer({ min: 0, max: 2 }),
  missingIndex: fc.integer({ min: 0, max: 4 }),
  otherTop: fc.integer({ min: -8, max: 8 }),
  plain: fc.integer({ min: -8, max: 8 }),
  capacityBelow: fc.integer({ min: 0, max: 8 }),
  emptyProfiles: fc.boolean(),
  second: fc.boolean(),
  missing: fc.boolean(),
  absentFaces: fc.boolean(),
  cap: fc.integer({ min: 1, max: 4096 }),
  top: fc.integer({ min: -8, max: 8 }),
  bottom: fc.integer({ min: -8, max: 8 }),
  capacity: fc.integer({ min: 0, max: 8 }),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
const witness = (h: H): H => ({
  ...h,
  set: `both`,
  custom: true,
  second: true,
  missing: false,
  absentFaces: false,
  cap: 100,
  top: 3,
  bottom: 2,
  capacity: 4,
  capacityBelow: 3,
  otherTop: 4,
  plain: 1,
  missingFace: 1,
  missingIndex: 0,
  emptyProfiles: false,
  extra: `x`,
  basic: [`x`, `g`, `x`],
  accent: [`Å`, `g`],
})
const names = (h: H) =>
  h.set === `both` ? [`basic`, `accent`] : h.set === `none` ? [] : [h.set]
const specs = (h: H) =>
  h.emptyProfiles
    ? []
    : [
        {
          name: `tight`,
          profile: { above: h.capacity, below: h.capacityBelow },
        },
        {
          name: `wide`,
          profile: { above: h.capacity + 1, below: h.capacityBelow + 1 },
        },
      ]
const samples = (h: H) => {
  const requested = [
    ...(h.set === `basic` || h.set === `both` ? h.basic : []),
    ...(h.set === `accent` || h.set === `both` ? h.accent : []),
    ...(h.custom ? [`A\u0301`, h.extra] : []),
  ]
  return requested.filter(
    (sample, index) => requested.indexOf(sample) === index
  )
}
function rows(h: H) {
  return (
    h.absentFaces ? [] : h.second ? [`normal`, `bold`] : [`normal`]
  ).flatMap((identity, face) =>
    samples(h).map((sample, index) => ({
      identity,
      sample,
      present: !(
        h.missing &&
        (h.missingFace === 2 || h.missingFace === face) &&
        index === h.missingIndex
      ),
      above: face
        ? h.otherTop
        : sample === `Å` || sample === `A\u0301`
          ? h.top
          : h.plain,
      below: sample === `g` ? h.bottom + face : 0,
    }))
  )
}
function model(h: H) {
  const all = rows(h),
    present = all
      .filter((row) => row.present)
      .map((row) => ({
        ...row,
        above: Math.max(0, row.above),
        below: Math.max(0, row.below),
      }))
  const above = [...present.map((row) => row.above), 0].sort((a, b) => b - a)[0]
  const below = [...present.map((row) => row.below), 0].sort((a, b) => b - a)[0]
  const known =
    h.set !== `unknown` &&
    !h.absentFaces &&
    samples(h).length > 0 &&
    all.every((row) => row.present)
  const fitting = specs(h).filter(
    ({ profile }) => profile.above >= above && profile.below >= below
  )
  return {
    samples: samples(h),
    missingSets: h.set === `unknown` ? [`unknown`] : [],
    above,
    below,
    status: !known
      ? `unverified`
      : fitting.length
        ? `compatible`
        : `requires-larger-profile`,
    minimumProfile: known ? (fitting[0]?.name ?? null) : null,
    limiting: present
      .filter(
        (row) =>
          (above > 0 && row.above === above) ||
          (below > 0 && row.below === below)
      )
      .map(({ identity, sample, above, below }) => ({
        identity,
        sample,
        above,
        below,
      })),
    faces: (h.absentFaces
      ? []
      : h.second
        ? [`normal`, `bold`]
        : [`normal`]
    ).map((identity) => ({
      identity,
      missing: all
        .filter((row) => row.identity === identity && !row.present)
        .map((row) => row.sample),
    })),
  }
}
const cases: { name: string; enters?: string[]; build: (h: H) => H }[] = [
  { name: `complete`, build: witness },
  { name: `unknown`, build: (h) => ({ ...witness(h), set: `unknown` }) },
  {
    name: `empty`,
    build: (h) => ({ ...witness(h), set: `none`, custom: false }),
  },
  { name: `custom`, build: (h) => ({ ...witness(h), set: `none` }) },
  { name: `partial`, build: (h) => ({ ...witness(h), missing: true }) },
  { name: `absent`, build: (h) => ({ ...witness(h), absentFaces: true }) },
  {
    name: `larger`,
    build: (h) => ({ ...witness(h), capacity: 3, capacityBelow: 3 }),
  },
  { name: `no-fit`, build: (h) => ({ ...witness(h), capacity: 0 }) },
  {
    name: `empty-profiles`,
    build: (h) => ({ ...witness(h), emptyProfiles: true }),
  },
  {
    name: `zero-ink`,
    build: (h) => ({
      ...witness(h),
      set: `basic`,
      custom: false,
      plain: 0,
      otherTop: 0,
      bottom: -1,
    }),
  },
  {
    name: `ascent-only`,
    build: (h) => ({ ...witness(h), capacity: 3, capacityBelow: 8 }),
  },
  {
    name: `descent-only`,
    build: (h) => ({ ...witness(h), capacity: 8, capacityBelow: 2 }),
  },
  {
    name: `signed below limiter`,
    enters: [`signed-below`],
    build: (h: H): H => ({
      ...witness(h),
      basic: [`g`],
      set: `basic`,
      custom: false,
      second: false,
      plain: 1,
      bottom: -1,
    }),
  },
  {
    name: `signed above limiter`,
    enters: [`signed-above`],
    build: (h: H): H => ({
      ...witness(h),
      basic: [`g`],
      set: `basic`,
      custom: false,
      second: false,
      plain: -1,
      bottom: 1,
    }),
  },
  {
    name: `tie`,
    build: (h) => ({ ...witness(h), bottom: 0, top: 1, otherTop: 1 }),
  },
]
const state = (h: H) => [
  ...(rows(h).some((r) => r.present && r.above > 0 && r.below < 0)
    ? [`signed-below`]
    : []),
  ...(rows(h).some((r) => r.present && r.above < 0 && r.below > 0)
    ? [`signed-above`]
    : []),
  ...(h.emptyProfiles ? [`empty-profiles`] : []),
  ...(rows(h).length && rows(h).every((r) => r.above <= 0 && r.below <= 0)
    ? [`zero-ink`]
    : []),
  ...(h.capacity < model(h).above && h.capacityBelow >= model(h).below
    ? [`ascent-only`]
    : []),
  ...(h.capacity >= model(h).above && h.capacityBelow < model(h).below
    ? [`descent-only`]
    : []),
  ...(h.set === `unknown` ? [`unknown`] : []),
  ...(samples(h).length === 0 ? [`empty`] : []),
  ...(h.set === `none` && h.custom ? [`custom`] : []),
  ...(rows(h).some((r) => !r.present) ? [`partial`] : []),
  ...(h.absentFaces ? [`absent`] : []),
  ...(model(h).status === `compatible` ? [`complete`] : []),
  ...(model(h).minimumProfile === `wide` ? [`larger`] : []),
  ...(model(h).status === `requires-larger-profile` ? [`no-fit`] : []),
  ...(model(h).limiting.filter((row) => row.above === model(h).above).length > 1
    ? [`tie`]
    : []),
]
const histories = {
  arbitrary,
  runs: 100,
  fixedSeeds: [20261122],
  bases: 1,
  states: cases.flatMap((c) => c.enters ?? [c.name]),
  constructed: cases.map((c) => ({ ...c, enters: c.enters ?? [c.name] })),
}
type Result = ReturnType<typeof inspectFontCoverage>
function result(trace: readonly Observation[]) {
  return trace[0]?.value as { ok: boolean; result: Result } | undefined
}
function driver(h: H, observe: (checkpoint: string, value: unknown) => void) {
  try {
    const all = rows(h)
    const r = inspectFontCoverage({
      coverage: {
        sets: names(h),
        samples: h.custom ? [`A\u0301`, h.extra] : [],
      },
      sets: { basic: { samples: h.basic }, accent: { samples: h.accent } },
      profiles: specs(h),
      faces: (h.absentFaces
        ? []
        : h.second
          ? [`normal`, `bold`]
          : [`normal`]
      ).map((identity, face) => ({
        identity,
        referenceCapHeight: h.cap + face,
        read: (sample: string) => {
          const row = all.find(
            (r) => r.identity === identity && r.sample === sample
          )!
          return row.present
            ? {
                above: row.above * (h.cap + face),
                below: row.below * (h.cap + face),
              }
            : null
        },
      })),
    })
    observe(`report`, { ok: true, result: r })
  } catch (error) {
    observe(`report`, { ok: false, error: String(error) })
  }
}
for (const law of [`scope`, `envelope`, `recommendation`] as const)
  oracleProperty({
    id: `font-coverage-${law}`,
    owns: [`src/typography/font-coverage.ts`],
    law: {
      statement:
        law === `scope`
          ? `For every request, the report retains ordered complete samples, unknown sets and per-face missing samples.`
          : law === `envelope`
            ? `For every finite provider measurement, the report retains normalized union bounds and all tied limiting samples with identities.`
            : `For every complete nonempty scope, return the first candidate enclosing both extrema; incomplete scope has no recommendation and stays unverified.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: finite character categories and custom samples, smallest fitting profile recommendation, visible limiting characters/styles and missing evidence; no automatic sizing or leading changes.`,
      limits: `Controlled finite providers: two variable registries of up to5 binary strings, custom sequences,0..2 faces, signed integer extents-8..9 and positive reference units1..4097; ordered asymmetric candidates or none; actual font shaping, browser paint and unbounded Unicode sequences remain outside this report.`,
    },
    histories,
    model,
    reached: state,
    driver,
    check: (_h, trace, m) => {
      const o = result(trace),
        fail = (s: string) => violation(`report`, s, law)
      if (!o?.ok) return fail(`valid coverage report failed`)
      const r = o.result
      if (
        !r ||
        !Array.isArray(r.samples) ||
        !Array.isArray(r.missingSets) ||
        !Array.isArray(r.faces) ||
        r.faces.some((f) => !f || !Array.isArray(f.missing)) ||
        !Array.isArray(r.limiting)
      )
        return fail(`malformed report`)
      if (
        law === `scope` &&
        JSON.stringify([
          r.samples,
          r.missingSets,
          r.faces.map((f) => ({ identity: f.identity, missing: f.missing })),
        ]) !== JSON.stringify([m.samples, m.missingSets, m.faces])
      )
        return fail(`coverage or missing evidence changed`)
      if (
        law === `envelope` &&
        JSON.stringify([r.above, r.below, r.limiting]) !==
          JSON.stringify([m.above, m.below, m.limiting])
      )
        return fail(`envelope or limiting evidence changed`)
      if (
        law === `recommendation` &&
        (r.status !== m.status || r.minimumProfile !== m.minimumProfile)
      )
        return fail(`recommendation exceeds available evidence`)
      return pass
    },
    calibrations: [
      {
        name: `corrupt ${law}`,
        law,
        history: { constructed: `complete` },
        corrupt: (trace: readonly Observation[]) =>
          trace.map((o) => ({
            ...o,
            value: {
              ...(o.value as object),
              result: {
                ...result(trace)!.result,
                ...(law === `scope`
                  ? { samples: [] }
                  : law === `envelope`
                    ? { above: 999 }
                    : { minimumProfile: null }),
              },
            },
          })),
      },
    ],
  })
