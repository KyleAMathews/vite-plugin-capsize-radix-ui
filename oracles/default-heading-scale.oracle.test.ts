/**
 * This oracle owns the heading scale each stylesheet adapter emits for
 * h1–h6 in the typography scope.
 *
 * ```ts
 * new Typography({ baseFontSize: `16px` }).toJSON()
 * // → `:where(.typography) h2:where(…)` at reference size 16 × 2^(3/5)
 * new Typography({ baseFontSize: `16px` }).toJSON({ adapter: `radix` })
 * // → `:where(.typography) h2:where(…)` at reference size 16 × 2^(3/4)
 * ```
 *
 * The default theme (the css adapter, and Base UI, which has no scale of its
 * own) sizes headings as typography.js does: h1–h6 at scale(5/5), scale(3/5),
 * scale(2/5), scale(0/5), scale(-1/5) and scale(-1.5/5), where scale(s) is
 * baseFontSize × scaleRatio^s (typography.js 0.16.24,
 * packages/typography/src/utils/createStyles.js, "Set header sizes"; scale()
 * in packages/typography/src/index.js, using modularscale's ratio^value).
 * The Radix adapter follows Radix's own token steps: h1–h6 on steps 1, 3/4,
 * 1/2, 1/4, 0 and -1/4 of the nine-step token scale. Each heading's line
 * height is its reference size times headerLineHeight in both, as in
 * typography.js (createStyles.js sets h1–h6 lineHeight to
 * options.headerLineHeight).
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the default
 * scale is typography.js's (headings and scale() as typography.js computes
 * them); Radix's token steps apply only with the Radix adapter; each adapter
 * follows its host's scale.
 *
 * The model is the typography.js step table and Radix's token table, computed
 * here with exp/log, not the engine's scale helper. The driver reads
 * `--type-reference-size` and `line-height` from toJSON's prose heading rules.
 * Reference sizes are snapped to the engine's font-size grid (at most 1/60px
 * apart from the exact value at these sizes), so checks allow 1/30px.
 *
 * Bases 9–72px, ratios 1–3, header leading .9–1.6, three adapters. Physical
 * (normalized) font size, MUI and shadcn host scales, responsive breakpoints,
 * scale()'s own returned line height and browser rendering are not judged.
 */
import fc from "fast-check"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { Typography } from "../src/typography/typography"

const typographyJsSteps = [5 / 5, 3 / 5, 2 / 5, 0 / 5, -1 / 5, -1.5 / 5]
const radixSteps = [1, 0.75, 0.5, 0.25, 0, -0.25]
const adapters = [`css`, `base-ui`, `radix`] as const

const arbitrary = fc.record({
  base: fc.integer({ min: 9, max: 72 }),
  ratio: fc.double({ min: 1, max: 3, noNaN: true }),
  headerLeading: fc.double({ min: 0.9, max: 1.6, noNaN: true }),
  // A normal heading leading takes each size's line height from a supplied
  // browser reference; the snapshot covers exactly what the theme requests.
  normal: fc.boolean(),
  adapter: fc.constantFrom(...adapters),
})
/** Synthetic Inter normal line height per reference size (snapshot data). */
const normalRatio = 1.21
type History = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never

function model(h: History) {
  const steps = h.adapter === `radix` ? radixSteps : typographyJsSteps
  return steps.map((s) => {
    const size = h.base * Math.exp(s * Math.log(h.ratio))
    return { size, line: size * (h.normal ? normalRatio : h.headerLeading) }
  })
}
type Expected = ReturnType<typeof model>
type Heading = { size: number; line: number } | null
type Outcome = { ok: true; headings: Heading[] } | { ok: false; error: string }

function driver(h: History, observe: (c: string, v: unknown) => void) {
  try {
    const options = {
      baseFontSize: `${h.base}px` as `${number}px`,
      scaleRatio: h.ratio,
      headerLineHeight: h.normal ? (`normal` as const) : h.headerLeading,
    }
    // The snapshot answers every size the theme itself requests, as a browser
    // measurement would; a size it never requests stays unanswered.
    const lineHeights = Object.fromEntries(
      new Typography(options)
        .getReferenceSizes()
        .map((size) => [String(size), size * normalRatio])
    )
    const t = h.normal
      ? new Typography(options, {
          reference: { family: `Inter`, context: `synthetic`, lineHeights },
        })
      : new Typography(options)
    const json = t.toJSON({ adapter: h.adapter }) as Record<
      string,
      Record<string, string>
    >
    const headings: Heading[] = [1, 2, 3, 4, 5, 6].map((n) => {
      const key = Object.keys(json).find((k) =>
        new RegExp(`^:where\\(\\.typography\\) h${n}:where\\(`).test(k)
      )
      const rule = key ? json[key] : undefined
      if (!rule) return null
      return {
        size: Number.parseFloat(rule[`--type-reference-size`] ?? `NaN`),
        line: Number.parseFloat(rule[`line-height`] ?? `NaN`),
      }
    })
    observe(`stylesheet`, { ok: true, headings })
  } catch (error) {
    observe(`stylesheet`, { ok: false, error: String(error) })
  }
}
const outcome = (trace: readonly Observation[]) =>
  trace.find((x) => x.checkpoint === `stylesheet`)?.value as Outcome | undefined

function reached(h: History) {
  const states = [`adapter-${h.adapter}`]
  if (h.normal) states.push(`normal-heading-leading`)
  if (h.ratio === 1) states.push(`identity-ratio`)
  return states
}

const constructed = [
  ...adapters.map((adapter) => ({
    name: `default theme, ${adapter}`,
    enters: [`adapter-${adapter}`],
    build: (h: History): History => ({
      ...h,
      base: 16,
      ratio: 2,
      headerLeading: 1.1,
      adapter,
    }),
  })),
  {
    name: `identity ratio`,
    enters: [`adapter-css`, `identity-ratio`],
    build: (h: History): History => ({ ...h, ratio: 1, adapter: `css` }),
  },
  {
    name: `normal heading leading`,
    enters: [`adapter-css`, `normal-heading-leading`],
    build: (h: History): History => ({
      ...h,
      base: 16,
      ratio: 2,
      normal: true,
      adapter: `css`,
    }),
  },
]

const tolerance = 1 / 30

oracleProperty({
  id: `default-heading-scale`,
  owns: [`src/typography/typography.ts#Typography.toJSON`],
  law: {
    statement: `For every theme, the css and Base UI adapters size h1–h6 in the typography scope at typography.js's scale steps (5/5, 3/5, 2/5, 0, −1/5, −1.5/5 of baseFontSize × scaleRatio^s) and the Radix adapter at Radix's token steps (1, 3/4, 1/2, 1/4, 0, −1/4), each with headerLineHeight times its reference size (with a normal heading leading, the supplied reference's normal line height at that size, which the theme requests), within 1/30px.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the default scale is typography.js's (headings and scale() as typography.js computes them); Radix's token steps apply only with the Radix adapter; each adapter follows its host's scale. typography.js 0.16.24: createStyles.js "Set header sizes" (h1 = scale(5/5) … h6 = scale(-1.5/5), lineHeight = options.headerLineHeight); index.js scale() = modularscale(value, scaleRatio) × baseFontSize.`,
    limits: `Bases 9–72px, ratios 1–3, header leading .9–1.6 or normal from a synthetic snapshot; css, base-ui and radix adapters; toJSON's scoped heading rules. Physical (normalized) sizes, MUI/shadcn/Mantine host scales, responsive variants, scale()'s returned line height and rendering are not judged.`,
  },
  histories: {
    fixed: [] as { name: string; history: History }[],
    arbitrary,
    runs: 60,
    fixedSeeds: [20261212],
    bases: 1,
    states: [
      `adapter-css`,
      `adapter-base-ui`,
      `adapter-radix`,
      `identity-ratio`,
      `normal-heading-leading`,
    ],
    constructed,
  },
  model,
  reached,
  driver,
  check: (_h, trace, expected: Expected) => {
    const o = outcome(trace)
    if (!o)
      return violation(`stylesheet`, `no stylesheet observed`, `heading scale`)
    if (!o.ok) return violation(`stylesheet`, o.error, `heading scale`)
    for (const [i, e] of expected.entries()) {
      const a = o.headings[i]
      if (!a)
        return violation(
          `stylesheet`,
          `h${i + 1} rule missing`,
          `heading scale`
        )
      if (!(Math.abs(a.size - e.size) <= tolerance))
        return violation(
          `stylesheet`,
          `h${i + 1} reference size ${a.size}px, expected ${e.size}px`,
          `heading scale`
        )
      if (!(Math.abs(a.line - e.line) <= tolerance * 2))
        return violation(
          `stylesheet`,
          `h${i + 1} line height ${a.line}px, expected ${e.line}px`,
          `heading scale`
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `css adapter on Radix token steps`,
      law: `heading scale`,
      history: { constructed: `default theme, css` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => {
          const o = item.value as Outcome
          if (!o.ok) return item
          return {
            ...item,
            value: {
              ...o,
              headings: radixSteps.map((s) => ({
                size: 16 * 2 ** s,
                line: 16 * 2 ** s * 1.1,
              })),
            },
          }
        }),
    },
    {
      name: `radix adapter on typography.js steps`,
      law: `heading scale`,
      history: { constructed: `default theme, radix` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => {
          const o = item.value as Outcome
          if (!o.ok) return item
          return {
            ...item,
            value: {
              ...o,
              headings: typographyJsSteps.map((s) => ({
                size: 16 * 2 ** s,
                line: 16 * 2 ** s * 1.1,
              })),
            },
          }
        }),
    },
  ],
})
