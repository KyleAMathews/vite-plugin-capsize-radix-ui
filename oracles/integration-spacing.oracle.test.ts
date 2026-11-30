/**
 * Native spacing steps follow the body rhythm without losing the framework's
 * own ratios. This oracle owns the Radix token handoff in Typography.toJSON;
 * receiving component drivers reuse its independent scale model.
 *
 * ```ts
 * new Typography({baseLineHeight: 1.25}).toJSON({adapter: 'radix'})
 * // → space4 = 16px; space5 = 24px
 * new Typography({baseLineHeight: 1.75}).toJSON({adapter: 'radix'})
 * // → space4 = 16px; space5 = 24px
 * ```
 * Radix's fifth step is 24 native pixels, not five equal units. A linear
 * replacement would break familiar ratios even if space4 looked right.
 * For every ready theme, native spacing pixels scale by body rhythm / 16;
 * heading leading and exterior reserves have no influence. For unresolved
 * custom Inter normal, no resolved spacing stylesheet is emitted. Omission uses bundled Inter normal without browser measurement. Decision by Kyle
 * Mathews (GitHub KyleAMathews), 2026-11-21: keep each host's native step
 * relationships, anchoring its native 16px step to one body rhythm.
 *
 * The model uses a separately written native scale and authored reference
 * inputs. The driver records the public stylesheet, including missing normal
 * evidence. Checks compare all nine tokens. Fractional sizes and leading,
 * profiles, normal and numeric modes distinguish fixed, flattened and
 * heading-driven scales. Negative gaps are excluded by using nonnegative
 * native tokens; signed margin receiving cases belong to the browser driver.
 * This boundary checks declarations, not browser layout or portalled content.
 * General spacing uses normalized body size independently of leading; list and
 * quote insets use 1.5 body sizes, tables 1 inline and .75 vertically.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23.
 */
import fc from "fast-check"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { Typography } from "../src/typography/typography"
import { spacingModel } from "./integration-model"
const arbitrary = fc.record({
  base: fc.double({ min: 12, max: 22, noNaN: true }),
  leading: fc.double({ min: 0.8, max: 1.9, noNaN: true }),
  heading: fc.double({ min: 0.8, max: 1.6, noNaN: true }),
  normal: fc.boolean(),
  referenceMode: fc.constantFrom(
    `default` as const,
    `custom-complete` as const,
    `custom-incomplete` as const
  ),
  above: fc.double({ min: 1, max: 2.4, noNaN: true }),
  below: fc.double({ min: 0, max: 0.7, noNaN: true }),
})
type History = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
function witness(h: History): History {
  return {
    ...h,
    base: 16,
    leading: 1.25,
    heading: 1.1,
    normal: false,
    referenceMode: `custom-complete`,
    above: 1.5,
    below: 0.45,
  }
}
const histories = {
  arbitrary,
  runs: 100,
  fixedSeeds: [20261121],
  bases: 1,
  states: [
    `numeric`,
    `normal`,
    `missing`,
    `fractional`,
    `deep`,
    `default-normal`,
    `numeric-incomplete`,
  ],
  constructed: [
    { name: `numeric rhythm`, enters: [`numeric`], build: witness },
    {
      name: `bundled normal`,
      enters: [`normal`, `default-normal`],
      build: (h: History): History => ({
        ...witness(h),
        normal: true,
        referenceMode: `default`,
      }),
    },
    {
      name: `numeric incomplete`,
      enters: [`numeric`, `numeric-incomplete`],
      build: (h: History): History => ({
        ...witness(h),
        referenceMode: `custom-incomplete`,
      }),
    },
    {
      name: `normal rhythm`,
      enters: [`normal`],
      build: (h: History) => ({ ...witness(h), normal: true }),
    },
    {
      name: `missing normal`,
      enters: [`missing`],
      build: (h: History): History => ({
        ...witness(h),
        normal: true,
        referenceMode: `custom-incomplete`,
      }),
    },
    {
      name: `fractional rhythm`,
      enters: [`fractional`],
      build: (h: History) => ({ ...witness(h), base: 15.5, leading: 1.37 }),
    },
    {
      name: `deep profile`,
      enters: [`deep`],
      build: (h: History) => ({ ...witness(h), above: 2.4, below: 0.7 }),
    },
  ],
}
function driver(
  h: History,
  observe: (checkpoint: string, value: unknown) => void
) {
  try {
    const options = {
      baseFontSize: `${h.base}px` as const,
      baseLineHeight: h.normal ? (`normal` as const) : h.leading,
      headerLineHeight: h.heading,
      profile: { above: h.above, below: h.below, bleed: 2 },
    }
    const draft = new Typography(options)
    const reference = {
      family: `Inter`,
      context: `controlled oracle`,
      lineHeights: Object.fromEntries(
        draft.getReferenceSizes().map((s) => [s, s * h.leading])
      ),
    }
    const t = new Typography(options, {
      reference:
        h.referenceMode === `default`
          ? undefined
          : h.referenceMode === `custom-incomplete`
            ? { ...reference, lineHeights: {} }
            : reference,
    })
    observe(`compiled`, {
      ok: true,
      json: t.toJSON({ adapter: `radix` }),
      status: t.referenceStatus,
    })
  } catch (error) {
    observe(`compiled`, { ok: false, error })
  }
}
interface Result {
  ok: boolean
  json: Record<string, Record<string, string>>
  status: { status: string; missingSizes: number[] }
}
function outcome(trace: readonly Observation[]) {
  return trace[0]?.value as Result | undefined
}
oracleProperty({
  id: `integration-radix-spacing-declarations`,
  owns: [`src/typography/typography.ts#Typography.toJSON`],
  law: {
    statement: `For every ready theme, Radix native spacing pixels scale by resolved body rhythm / 16 without changing native step ratios; missing normal evidence stays unverified.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: omitted normal uses deterministic bundled Inter metrics without browser measurement; supplied custom snapshots use exact keys and incomplete custom normal stays unverified. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: general spacing rhythm is normalized body font size, independent of line height; list/quote insets use 1.5 rhythms and table padding uses 1 rhythm inline and .75 vertically. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: preserve native step relationships; native 16px anchors one body rhythm.`,
    limits: `Nine Radix spacing declarations, base12..22, body ratio.8..1.9 and heading.8..1.6, finite double values. No receiving geometry in this driver.`,
  },
  histories,
  model: (h: History) => ({
    values: spacingModel(h.base, 1).radix,
    ready: !(h.normal && h.referenceMode === `custom-incomplete`),
  }),
  reached: (h: History) => [
    h.normal
      ? h.referenceMode === `custom-incomplete`
        ? `missing`
        : `normal`
      : `numeric`,
    ...(h.normal && h.referenceMode === `default` ? [`default-normal`] : []),
    ...(!h.normal && h.referenceMode === `custom-incomplete`
      ? [`numeric-incomplete`]
      : []),
    ...(!Number.isInteger(h.base) ? [`fractional`] : []),
    ...(h.above === 2.4 ? [`deep`] : []),
  ],
  driver,
  check: (_h, trace, m) => {
    const o = outcome(trace),
      fail = (why: string) => violation(`compiled`, why, `native spacing`)
    if (!o?.ok) return fail(`valid theme did not compile`)
    if (!m.ready)
      return o.status.status === `unverified` &&
        Object.keys(o.json).length === 0
        ? pass
        : fail(`missing normal was resolved`)
    if (
      o.status?.status !== `ready` ||
      !Array.isArray(o.status.missingSizes) ||
      o.status.missingSizes.length
    )
      return fail(`ready CSS contradicted reference readiness`)
    const root = o.json[`.typography`]
    for (let i = 0; i < 9; i++)
      if (
        !root ||
        Math.abs(parseFloat(root[`--space-${i + 1}`]) - m.values[i]) > 1e-7 ||
        !Number.isFinite(parseFloat(root[`--space-${i + 1}`]))
      )
        return fail(
          `space${i + 1}: expected ${m.values[i]}, got ${root?.[`--space-${i + 1}`]}`
        )
    return pass
  },
  calibrations: [
    {
      name: `default CSS with unverified status`,
      law: `native spacing`,
      history: { constructed: `bundled normal` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => ({
          ...item,
          value: {
            ...(item.value as Result),
            status: { status: `unverified`, missingSizes: [16] },
          },
        })),
    },
    {
      name: `fixed native gaps`,
      law: `native spacing`,
      history: { constructed: `numeric rhythm` },
      corrupt: (trace) =>
        trace.map((item) => {
          const o = item.value as Result
          return {
            ...item,
            value: {
              ...o,
              json: {
                ...o.json,
                ".typography": {
                  ...o.json[`.typography`],
                  "--space-4": `19px`,
                },
              },
            },
          }
        }),
    },
  ],
})
