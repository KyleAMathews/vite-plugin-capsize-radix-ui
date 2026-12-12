/**
 * This oracle owns resolveThemeMeasures' numeric settings and helper results.
 * Defaults, reference sizes, spacing and explicit leading must agree before
 * CSS or a component adapter consumes them. It owns the resolver and its
 * returned helpers in src/typography/theme-measures.ts#resolveThemeMeasures.
 *
 * ```ts
 * resolveThemeMeasures().body // → { fontSize: 16, lineHeight: 23.2 }
 * resolveThemeMeasures({ baseFontSize: '15.5px', scaleRatio: 2 }).scale(1) // → 31
 * resolveThemeMeasures().rhythm(-.5) // → -8
 * resolveThemeMeasures({ headerLineHeight: 1.1 }).heading(1)
 * // → { fontSize: 32, lineHeight: 35.2 }, without automatic rhythm snapping
 * ```
 * A fractional base of 15.5px must not become 15px before scaling. Likewise,
 * rhythm is a spacing unit, not permission to round a heading's advance onto
 * a grid. The settings are reference size B, body leading L, heading leading
 * H and scale ratio R. A scale step s selects B*R^s; a rhythm multiplier n
 * selects n*B; body and heading advance use their own selected leading.
 *
 * For every valid configuration, omitted numeric settings use B=16, L=1.45,
 * H=1.1 and R=2, while explicit values are retained. For every scale step,
 * reference size is B*R^s without fractional truncation. For every rhythm
 * multiplier, spacing is n*B, including zero and negative spacing. For
 * every body or heading measure, advance follows its selected leading,
 * without automatic snapping. For every valid call, all numeric measures
 * return finite results without throwing. Decision by Kyle Mathews (GitHub
 * KyleAMathews), 2026-11-20: retain these numeric defaults and relationships
 * with explicit leading. The familiar helper defaults are scale() at step 0
 * and rhythm() at multiplier 1, as in typography.js's public helper API.
 *
 * The pure model reads numeric inputs, not engine options or helper output.
 * It uses an exponential/logarithmic scale formulation independently of the
 * production exponent operation; the driver alone serializes the px option.
 * Histories require omitted, undefined, mixed and explicit settings, fractions
 * and equivalent decimal spellings,
 * reciprocal steps, signed rhythm, ratio 1, range endpoints and tight leading.
 * Each check compares returned data at the measures checkpoint; errors are data.
 *
 * The domain is B=9..72px, L/H=.5..2.5, R=1..3, steps=-2..2 and rhythm=-4..4;
 * omission and explicit undefined are legal. Checks allow 1e-10 CSS px for
 * arithmetic rounding and accept either sign of zero. Malformed settings,
 * other CSS units, responsive ratios, font selection, CSS formatting, mutation
 * after resolution and browser/component rendering are outside this boundary.
 * General spacing uses normalized body size independently of leading; list and
 * quote insets use 1.5 body sizes, tables 1 inline and .75 vertically.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23.
 */
import fc from "fast-check"
import {
  oracleProperty,
  differs,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { resolveThemeMeasures } from "../src/typography/theme-measures"

const optional = (min: number, max: number) =>
  fc.option(fc.double({ min, max, noNaN: true }), { nil: undefined })
// Optional primitive leaves reconstruct omissions and explicit undefined.
// Each setting changes its own default; step controls scale, multiplier rhythm.
// Nearby invalid values (base 0, ratio 0, NaN) cannot enter this grammar.
const arbitrary = fc.record({
  call: fc.constantFrom(
    `omitted` as const,
    `object` as const,
    `object` as const,
    `undefined-fields` as const
  ),
  base: optional(9, 72),
  baseFormat: fc.constantFrom(
    `canonical` as const,
    `trailing-zero` as const,
    `scientific` as const,
    `leading-plus` as const,
    `fractional-exponent` as const
  ),
  bodyLeading: optional(0.5, 2.5),
  headingLeading: optional(0.5, 2.5),
  ratio: optional(1, 3),
  step: fc.double({ min: -2, max: 2, noNaN: true }),
  multiplier: fc.double({ min: -4, max: 4, noNaN: true }),
})
type History = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never

// Undefined inputs and no-argument calls have the same numeric defaults.
// The log formulation states the multiplicative relationship without using
// the resolver's parser, defaults object or scale helper.
function model(h: History) {
  const supplied: Partial<History> = h.call === `omitted` ? {} : h
  const baseFontSize = supplied.base ?? 16
  const baseLineHeight = supplied.bodyLeading ?? 1.45
  const headerLineHeight = supplied.headingLeading ?? 1.1
  const scaleRatio = supplied.ratio ?? 2
  const fontSize = baseFontSize * Math.exp(h.step * Math.log(scaleRatio))
  const baseline = baseFontSize * baseLineHeight
  return {
    settings: { baseFontSize, baseLineHeight, headerLineHeight, scaleRatio },
    body: { fontSize: baseFontSize, lineHeight: baseline },
    defaultSize: baseFontSize,
    selectedSize: fontSize,
    defaultRhythm: baseFontSize,
    selectedRhythm: h.multiplier * baseFontSize,
    heading: { fontSize, lineHeight: fontSize * headerLineHeight },
  }
}
type Expected = ReturnType<typeof model>
function explicit(h: History): History {
  return {
    ...h,
    call: `object`,
    base: 15.5,
    bodyLeading: 1.45,
    headingLeading: 1.1,
    ratio: 2,
    step: 1,
    multiplier: 0.5,
  }
}
const constructed = [
  {
    name: `no configuration`,
    enters: [`no-argument`],
    build: (h: History): History => ({ ...h, call: `omitted` }),
  },
  {
    name: `empty object`,
    enters: [`empty`],
    build: (h: History): History => ({
      ...h,
      call: `object`,
      base: undefined,
      bodyLeading: undefined,
      headingLeading: undefined,
      ratio: undefined,
    }),
  },
  {
    name: `explicit undefined`,
    enters: [`undefined-fields`],
    build: (h: History): History => ({
      ...h,
      call: `undefined-fields`,
      base: undefined,
      bodyLeading: undefined,
      headingLeading: undefined,
      ratio: undefined,
    }),
  },
  {
    name: `fractional base`,
    enters: [`explicit`, `fractional-base`, `distinct-leading`],
    build: explicit,
  },
  {
    name: `decimal zero padding`,
    enters: [`decimal-padding`],
    build: (h: History): History => ({
      ...explicit(h),
      baseFormat: `trailing-zero`,
    }),
  },
  {
    name: `base alone defaults`,
    enters: [`mixed`],
    build: (h: History): History => ({ ...explicit(h), base: undefined }),
  },
  {
    name: `body leading alone defaults`,
    enters: [`mixed`],
    build: (h: History): History => ({
      ...explicit(h),
      bodyLeading: undefined,
    }),
  },
  {
    name: `heading leading alone defaults`,
    enters: [`mixed`],
    build: (h: History): History => ({
      ...explicit(h),
      headingLeading: undefined,
    }),
  },
  {
    name: `ratio alone defaults`,
    enters: [`mixed`],
    build: (h: History): History => ({ ...explicit(h), ratio: undefined }),
  },
  {
    name: `zero step and rhythm`,
    enters: [`zero-step`, `zero-rhythm`],
    build: (h: History): History => ({
      ...explicit(h),
      step: 0,
      multiplier: 0,
    }),
  },
  {
    name: `negative step and rhythm`,
    enters: [`negative-step`, `negative-rhythm`],
    build: (h: History): History => ({
      ...explicit(h),
      step: -1.5,
      multiplier: -0.5,
    }),
  },
  {
    name: `fractional step and rhythm`,
    enters: [`fractional-step`, `fractional-rhythm`],
    build: (h: History): History => ({
      ...explicit(h),
      step: 0.5,
      multiplier: 0.25,
    }),
  },
  {
    name: `identity ratio`,
    enters: [`identity-ratio`],
    build: (h: History): History => ({ ...explicit(h), ratio: 1 }),
  },
  {
    name: `small tight measures`,
    enters: [`lower-bounds`, `tight-leading`],
    build: (h: History): History => ({
      ...explicit(h),
      base: 9,
      bodyLeading: 0.5,
      headingLeading: 0.5,
      ratio: 1,
      step: -2,
      multiplier: -4,
    }),
  },
  {
    name: `upper bounds`,
    enters: [`upper-bounds`],
    build: (h: History): History => ({
      ...explicit(h),
      base: 72,
      bodyLeading: 2.5,
      headingLeading: 2.5,
      ratio: 3,
      step: 2,
      multiplier: 4,
    }),
  },
  ...([`scientific`, `leading-plus`, `fractional-exponent`] as const).map(
    (baseFormat) => ({
      name: `numeric spelling ${baseFormat}`,
      enters: [`spelling-${baseFormat}`],
      build: (h: History): History => ({
        ...explicit(h),
        base: h.base ?? 16,
        baseFormat,
      }),
    })
  ),
]
const histories = {
  fixed: [
    {
      name: `review exponent px spelling`,
      history: {
        call: `object`,
        base: 16,
        baseFormat: `scientific`,
        bodyLeading: undefined,
        headingLeading: undefined,
        ratio: undefined,
        step: 1,
        multiplier: 1,
      },
    },
  ] as { name: string; history: History }[],
  arbitrary,
  runs: 100,
  fixedSeeds: [20261120],
  bases: 1,
  states: [
    `no-argument`,
    `empty`,
    `undefined-fields`,
    `explicit`,
    `mixed`,
    `fractional-base`,
    `decimal-padding`,
    `spelling-scientific`,
    `spelling-leading-plus`,
    `spelling-fractional-exponent`,
    `distinct-leading`,
    `zero-step`,
    `zero-rhythm`,
    `negative-step`,
    `negative-rhythm`,
    `fractional-step`,
    `fractional-rhythm`,
    `identity-ratio`,
    `lower-bounds`,
    `upper-bounds`,
    `tight-leading`,
  ],
  constructed,
}
// Reach describes inputs, not hidden production decisions or side effects.
function reached(h: History) {
  const states: string[] = []
  const settings = [h.base, h.bodyLeading, h.headingLeading, h.ratio]
  if (h.call === `omitted`) states.push(`no-argument`)
  else {
    if (settings.every((x) => x === undefined) && h.call === `object`)
      states.push(`empty`)
    if (h.call === `undefined-fields`) states.push(`undefined-fields`)
    if (settings.every((x) => x !== undefined)) states.push(`explicit`)
    if (
      settings.some((x) => x === undefined) &&
      settings.some((x) => x !== undefined)
    )
      states.push(`mixed`)
    if (h.base !== undefined && !Number.isInteger(h.base))
      states.push(`fractional-base`)
    if (
      h.base !== undefined &&
      [`scientific`, `leading-plus`, `fractional-exponent`].includes(
        h.baseFormat
      )
    )
      states.push(`spelling-${h.baseFormat}`)
    if (h.base !== undefined && h.baseFormat === `trailing-zero`)
      states.push(`decimal-padding`)
    if ((h.bodyLeading ?? 1.45) !== (h.headingLeading ?? 1.1))
      states.push(`distinct-leading`)
    if (h.ratio === 1) states.push(`identity-ratio`)
    if (h.bodyLeading === 0.5 || h.headingLeading === 0.5)
      states.push(`tight-leading`)
    if (
      h.base === 9 &&
      h.bodyLeading === 0.5 &&
      h.headingLeading === 0.5 &&
      h.ratio === 1 &&
      h.step === -2 &&
      h.multiplier === -4
    )
      states.push(`lower-bounds`)
    if (
      h.base === 72 &&
      h.bodyLeading === 2.5 &&
      h.headingLeading === 2.5 &&
      h.ratio === 3 &&
      h.step === 2 &&
      h.multiplier === 4
    )
      states.push(`upper-bounds`)
  }
  if (h.step === 0) states.push(`zero-step`)
  if (h.step < 0) states.push(`negative-step`)
  if (!Number.isInteger(h.step)) states.push(`fractional-step`)
  if (h.multiplier === 0) states.push(`zero-rhythm`)
  if (h.multiplier < 0) states.push(`negative-rhythm`)
  if (!Number.isInteger(h.multiplier)) states.push(`fractional-rhythm`)
  return states
}
type Actual = Partial<Omit<Expected, `settings` | `body` | `heading`>> & {
  settings?: Partial<Expected[`settings`]> | null
  body?: Partial<Expected[`body`]> | null
  heading?: Partial<Expected[`heading`]> | null
}
type Outcome = { ok: true; value: Actual } | { ok: false; error: string }
// Only this driver translates authored px strings and calls production. Every
// returned measure is observed as data, including errors from any helper.
function driver(
  h: History,
  observe: (checkpoint: string, value: unknown) => void
) {
  try {
    const options: Parameters<typeof resolveThemeMeasures>[0] = {}
    if (h.call === `undefined-fields` || h.base !== undefined) {
      let digits = String(h.base)
      if (h.base !== undefined && h.baseFormat === `scientific`)
        digits = h.base.toExponential()
      if (h.base !== undefined && h.baseFormat === `leading-plus`)
        digits = `+${h.base}`
      if (h.base !== undefined && h.baseFormat === `fractional-exponent`) {
        const [mantissa, exponent] = h.base.toExponential().split(`e`)
        digits = `.${mantissa.replace(`.`, ``)}e${Number(exponent) + 1}`
      }
      if (h.baseFormat === `trailing-zero`)
        digits += digits.includes(`.`) ? `0` : `.0`
      options.baseFontSize =
        h.base === undefined ? undefined : (`${digits}px` as `${number}px`)
    }
    if (h.call === `undefined-fields` || h.bodyLeading !== undefined)
      options.baseLineHeight = h.bodyLeading
    if (h.call === `undefined-fields` || h.headingLeading !== undefined)
      options.headerLineHeight = h.headingLeading
    if (h.call === `undefined-fields` || h.ratio !== undefined)
      options.scaleRatio = h.ratio
    const theme =
      h.call === `omitted`
        ? resolveThemeMeasures()
        : resolveThemeMeasures(options)
    observe(`measures`, {
      ok: true,
      value: {
        settings: {
          baseFontSize: theme.baseFontSize,
          baseLineHeight: theme.baseLineHeight,
          headerLineHeight: theme.headerLineHeight,
          scaleRatio: theme.scaleRatio,
        },
        body: theme.body,
        defaultSize: theme.scale(),
        selectedSize: theme.scale(h.step),
        defaultRhythm: theme.rhythm(),
        selectedRhythm: theme.rhythm(h.multiplier),
        heading: theme.heading(h.step),
      },
    })
  } catch (error) {
    observe(`measures`, { ok: false, error: String(error) })
  }
}
function outcome(trace: readonly Observation[]) {
  return trace.find((x) => x.checkpoint === `measures`)?.value as
    | Outcome
    | undefined
}
function corrupt(
  trace: readonly Observation[],
  change: (value: Actual) => Actual
) {
  return trace.map((item) => {
    const o = item.value as Outcome
    return o.ok ? { ...item, value: { ...o, value: change(o.value) } } : item
  })
}
function near(actual: unknown, expected: number, law: string) {
  return typeof actual === `number` && Math.abs(actual - expected) <= 1e-10
    ? undefined
    : violation(`measures`, `expected ${expected}, got ${String(actual)}`, law)
}
const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: general spacing rhythm is normalized body font size, independent of line height; list/quote insets use 1.5 rhythms and table padding uses 1 rhythm inline and .75 vertically. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-20: legacy numeric defaults, exact fractional scaling, linear rhythm spacing, explicit body/heading leading without automatic snapping, and finite returns on valid input. Helper call defaults retain typography.js's scale() and rhythm() conventions. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: scale()'s line height stays size × leading without rhythm snapping, unlike typography.js — "we're not trying to do vertical rhythm here so the snapping isn't useful".`
const limits = `B=9..72px, L/H=.5..2.5, R=1..3, step=-2..2, rhythm=-4..4; optional settings and helper arguments. 1e-10px arithmetic tolerance, either sign of zero. No malformed-input, other-unit, responsive-ratio, font, CSS or browser/component claim.`

oracleProperty({
  id: `theme-settings`,
  owns: [`src/typography/theme-measures.ts#resolveThemeMeasures`],
  law: {
    statement: `For every valid configuration, omitted settings resolve to base 16px, body leading 1.45, heading leading 1.1 and ratio 2, while explicit values are retained.`,
    authority,
    limits,
  },
  histories,
  model,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const o = outcome(trace)
    if (!o?.ok) return pass
    return (
      differs(`measures`, `settings`, o.value.settings, expected.settings) ??
      near(o.value.body?.fontSize, expected.body.fontSize, `settings`) ??
      pass
    )
  },
  calibrations: [
    {
      name: `substitutes conventional 1.5 leading`,
      law: `settings`,
      history: { constructed: `no configuration` },
      corrupt: (trace) =>
        corrupt(trace, (v) => ({
          ...v,
          settings: { ...v.settings, baseLineHeight: 1.5 },
        })),
    },
  ],
})
oracleProperty({
  id: `theme-scale`,
  owns: [`src/typography/theme-measures.ts#resolveThemeMeasures`],
  law: {
    statement: `For every scale step s, reference font size is B*R^s without fractional truncation, with the default step at zero.`,
    authority,
    limits,
  },
  histories,
  model,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const o = outcome(trace)
    if (!o?.ok) return pass
    return (
      near(o.value.defaultSize, expected.defaultSize, `scale`) ??
      near(o.value.selectedSize, expected.selectedSize, `scale`) ??
      near(o.value.heading?.fontSize, expected.heading.fontSize, `scale`) ??
      pass
    )
  },
  calibrations: [
    {
      name: `truncates the fractional base`,
      law: `scale`,
      history: { constructed: `fractional base` },
      corrupt: (trace) => corrupt(trace, (v) => ({ ...v, selectedSize: 30 })),
    },
  ],
})
oracleProperty({
  id: `theme-rhythm`,
  owns: [`src/typography/theme-measures.ts#resolveThemeMeasures`],
  law: {
    statement: `For every rhythm multiplier n, spacing is n*B including zero and negative values, with default multiplier one.`,
    authority,
    limits,
  },
  histories,
  model,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const o = outcome(trace)
    if (!o?.ok) return pass
    return (
      near(o.value.defaultRhythm, expected.defaultRhythm, `rhythm`) ??
      near(o.value.selectedRhythm, expected.selectedRhythm, `rhythm`) ??
      pass
    )
  },
  calibrations: [
    {
      name: `drops the negative spacing sign`,
      law: `rhythm`,
      history: { constructed: `negative step and rhythm` },
      corrupt: (trace) =>
        corrupt(trace, (v) => ({
          ...v,
          selectedRhythm: Math.abs(v.selectedRhythm!),
        })),
    },
  ],
})
oracleProperty({
  id: `theme-explicit-leading`,
  owns: [`src/typography/theme-measures.ts#resolveThemeMeasures`],
  law: {
    statement: `For every body or heading measure, baseline advance is its reference size times its selected leading, without automatic rhythm snapping.`,
    authority,
    limits,
  },
  histories,
  model,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const o = outcome(trace)
    if (!o?.ok) return pass
    return (
      near(
        o.value.body?.lineHeight,
        expected.body.lineHeight,
        `explicit leading`
      ) ??
      near(
        o.value.heading?.lineHeight,
        expected.heading.lineHeight,
        `explicit leading`
      ) ??
      pass
    )
  },
  calibrations: [
    {
      name: `snaps heading advance onto the body grid`,
      law: `explicit leading`,
      history: { constructed: `fractional base` },
      corrupt: (trace) =>
        corrupt(trace, (v) => ({
          ...v,
          heading: { ...v.heading, lineHeight: 44.95 },
        })),
    },
  ],
})
oracleProperty({
  id: `theme-finite-return`,
  owns: [`src/typography/theme-measures.ts#resolveThemeMeasures`],
  law: {
    statement: `For every valid theme-measure call, settings and helper measures return finite numbers without throwing.`,
    authority,
    limits,
  },
  histories,
  model: () => undefined,
  reached,
  driver,
  check: (_h, trace) => {
    const o = outcome(trace)
    const v = o?.ok ? o.value : undefined
    const values = [
      v?.settings?.baseFontSize,
      v?.settings?.baseLineHeight,
      v?.settings?.headerLineHeight,
      v?.settings?.scaleRatio,
      v?.body?.fontSize,
      v?.body?.lineHeight,
      v?.defaultSize,
      v?.selectedSize,
      v?.defaultRhythm,
      v?.selectedRhythm,
      v?.heading?.fontSize,
      v?.heading?.lineHeight,
    ]
    return o?.ok &&
      values.every((x) => typeof x === `number` && Number.isFinite(x))
      ? pass
      : violation(
          `measures`,
          `valid measures did not return finite numbers`,
          `finite return`
        )
  },
  calibrations: [
    {
      name: `throws for valid settings`,
      law: `finite return`,
      history: { constructed: `fractional base` },
      corrupt: (trace) =>
        trace.map((item) => ({
          ...item,
          value: { ok: false, error: `mutant` },
        })),
    },
  ],
})
