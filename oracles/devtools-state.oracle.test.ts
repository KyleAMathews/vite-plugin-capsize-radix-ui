/**
 * Theme selection follows the new preset only for font fields still equal to
 * the previous preset's defaults. Explicit font overrides and other controls
 * survive every selection. This owns selectTypographyPreset at its return.
 *
 * ```ts
 * selectTypographyPreset(workdayDefaults, fieldNotes) // → Work Sans / Fraunces
 * selectTypographyPreset({...workdayDefaults, body: "Lato"}, fieldNotes) // → Lato / Fraunces
 * ```
 * An override may become the next preset's default: Lato retained while
 * selecting a Lato preset follows that preset again on the following switch.
 * Tracking a permanent dirty flag would preserve a value that is now default.
 * For every selection, each font follows the new preset iff it equals the old
 * default; all remaining settings and the caller's input stay unchanged.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: retain overrides
 * on theme changes unless they are at the theme default.
 *
 * The model represents each font as an effective value and its current
 * default, independently of production's settings object. Histories vary
 * matching/overridden fonts, overlapping defaults, repeated selections,
 * fractional controls and finite coverage samples. Each call is checked.
 * This is the existing flat editor model: presets vary font pairing only.
 * Full TypographyConfig recipes, responsive defaults, font loading and React
 * events belong to separate boundaries; this oracle does not certify them.
 */
import fc from "fast-check"
import {
  oracleProperty,
  differs,
  pass,
  type Observation,
} from "@tanstack/oracles"
import {
  selectTypographyPreset,
  type TypographySettings,
  type TypographyPreset,
} from "../src/devtools/state"
const basePresets: TypographyPreset[] = [
  { id: `a`, title: `Workday`, body: `Inter`, heading: `Inter` },
  { id: `b`, title: `Field notes`, body: `Lato`, heading: `Fraunces` },
  { id: `c`, title: `Mixed`, body: `Lato`, heading: `Inter` },
]
const arbitrary = fc.record({
  metadata: fc.string({ minLength: 1, maxLength: 24 }),
  body: fc.constantFrom(`Inter`, `Lato`, `Work Sans`),
  heading: fc.constantFrom(`Inter`, `Fraunces`, `Newsreader`),
  size: fc.double({ min: 12, max: 22, noNaN: true }),
  ratio: fc.double({ min: 1.2, max: 2.5, noNaN: true }),
  leading: fc.oneof(
    fc.constant(`normal` as const),
    fc.double({ min: 0.8, max: 1.9, noNaN: true })
  ),
  headingLeading: fc.oneof(
    fc.constant(`normal` as const),
    fc.double({ min: 0.8, max: 1.6, noNaN: true })
  ),
  profile: fc.constantFrom(
    `compact` as const,
    `regular` as const,
    `extended` as const
  ),
  coverage: fc.constantFrom(`basic-latin`, `latin-extended`, `custom`),
  customSamples: fc.constantFrom(``, `Ågyp`, `one\ntwo`, `a\u0301`),
  selections: fc.array(fc.integer({ min: 0, max: 2 }), {
    minLength: 1,
    maxLength: 8,
  }),
})
type History = typeof arbitrary extends fc.Arbitrary<infer H> ? H : never
function presets(h: History): TypographyPreset[] {
  return basePresets.map((preset, i) => ({
    ...preset,
    title: `${h.metadata}-${i}`,
    description: `${i}-${h.metadata}`,
  }))
}
function settings(h: History): TypographySettings {
  const { selections: _selections, metadata: _metadata, ...controls } = h
  void _selections
  void _metadata
  return { ...controls, preset: presets(h)[0] }
}
// A font's current default is distinct from its effective value. Equality
// releases the override, including one that became default on a prior switch.
function model(h: History) {
  const fonts: { effective: string; fallback: string }[] = [
    h.body,
    h.heading,
  ].map((effective) => ({
    effective,
    fallback: `Inter`,
  }))
  return h.selections.map((selection) => {
    const preset = presets(h)[selection]
    for (const [i, key] of ([`body`, `heading`] as const).entries()) {
      const next = new Map([
        [true, preset[key]],
        [false, fonts[i].effective],
      ])
      fonts[i] = {
        effective: next.get(fonts[i].effective === fonts[i].fallback)!,
        fallback: preset[key],
      }
    }
    return {
      ...settings(h),
      preset,
      body: fonts[0].effective,
      heading: fonts[1].effective,
    }
  })
}
const histories = {
  arbitrary,
  runs: 100,
  fixedSeeds: [20261123],
  bases: 2,
  states: [`defaults`, `overrides`, `mixed`, `becomes-default`, `reselected`],
  constructed: [
    {
      name: `defaults`,
      enters: [`defaults`],
      build: (h: History): History => ({
        ...h,
        body: `Inter`,
        heading: `Inter`,
        selections: [1, 2, 0],
      }),
    },
    {
      name: `overrides`,
      enters: [`overrides`],
      build: (h: History): History => ({
        ...h,
        body: `Work Sans`,
        heading: `Newsreader`,
        selections: [1, 2, 0],
      }),
    },
    {
      name: `mixed`,
      enters: [`mixed`],
      build: (h: History): History => ({
        ...h,
        body: `Work Sans`,
        heading: `Inter`,
        selections: [1, 0],
      }),
    },
    {
      name: `becomes default`,
      enters: [`becomes-default`],
      build: (h: History): History => ({
        ...h,
        body: `Lato`,
        heading: `Fraunces`,
        selections: [1, 0],
      }),
    },
    {
      name: `reselected`,
      enters: [`reselected`],
      build: (h: History): History => ({ ...h, selections: [0, 0, 1, 1] }),
    },
  ],
}
// ORC-004: axes distinguish independent roles, default equality across switches,
// non-font preservation and finite numeric/fractional boundaries. The demo's
// Inter→Field notes and explicit-font examples are reconstructible. Empty
// selections are excluded by minLength; unknown preset indexes by integer range.
oracleProperty({
  id: `devtools-preset-overrides`,
  owns: [`src/devtools/state.ts#selectTypographyPreset`],
  law: {
    statement: `For every preset selection, each font follows the new preset iff equal to its previous default; all remaining settings and input values are preserved.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: keep overrides unless on a default.`,
    limits: `Flat editor presets vary font pairing only. Finite font strings, 1–8 selections, size12–22, ratio1.2–2.5, leading .8–1.9; no font loading or UI-event certification.`,
  },
  histories,
  model,
  reached: (h) => [
    ...(h.body === `Inter` && h.heading === `Inter` ? [`defaults`] : []),
    ...(h.body === `Work Sans` && h.heading === `Newsreader`
      ? [`overrides`]
      : []),
    ...(h.body === `Work Sans` && h.heading === `Inter` ? [`mixed`] : []),
    ...(h.body === `Lato` &&
    h.heading === `Fraunces` &&
    h.selections[0] === 1 &&
    h.selections[1] === 0
      ? [`becomes-default`]
      : []),
    ...(h.selections.some((x, i) => i > 0 && x === h.selections[i - 1])
      ? [`reselected`]
      : []),
  ],
  driver: (h, observe) => {
    let current = settings(h)
    for (const selection of h.selections) {
      const before = structuredClone(current)
      const target = presets(h)[selection]
      const targetBefore = structuredClone(target)
      try {
        const output = selectTypographyPreset(current, target)
        observe(
          `selected`,
          structuredClone({
            output,
            before,
            after: current,
            targetBefore,
            targetAfter: target,
            error: null,
          })
        )
        current = output
      } catch (error) {
        observe(`selected`, {
          output: null,
          before,
          after: current,
          targetBefore,
          targetAfter: target,
          error: String(error),
        })
      }
    }
  },
  check: (_h, trace, expected) => {
    const actual = trace.map(
      (entry) =>
        entry.value as {
          output: unknown
          before: unknown
          after: unknown
          error: unknown
        }
    )
    return (
      differs(
        `selected`,
        `overrides`,
        actual,
        expected.map((output, i) => ({
          output,
          before: i ? expected[i - 1] : settings(_h),
          after: i ? expected[i - 1] : settings(_h),
          targetBefore: presets(_h)[_h.selections[i]],
          targetAfter: presets(_h)[_h.selections[i]],
          error: null,
        }))
      ) ?? pass
    )
  },
  calibrations: [
    {
      name: `overwrite explicit body`,
      law: `overrides`,
      history: { constructed: `overrides` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((entry, i) =>
          i
            ? entry
            : {
                ...entry,
                value: {
                  ...(entry.value as object),
                  output: {
                    ...(entry.value as { output: object }).output,
                    body: `Lato`,
                  },
                },
              }
        ),
    },
  ],
})
