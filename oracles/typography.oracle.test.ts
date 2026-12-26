/**
 * This oracle owns the Typography facade's reference sizes, authored line
 * heights, rhythm helpers and CSS handoff. Its checkpoints are the public
 * helper results, reference status, token measures and emitted stylesheet.
 *
 * ```ts
 * new Typography({ baseFontSize: '15.5px', scaleRatio: 2 }).scale(1)
 * // → a CSS style object with fontSize '31px'
 * new Typography({ baseLineHeight: 1.25 }).rhythm(.5) // → '8px'
 * new Typography({ baseLineHeight: 'normal' }, { reference }).tokens
 * // → each body size uses Inter's measured line height at that exact size
 * new Typography({ baseLineHeight: 'normal' }).referenceStatus
 * // → ready with deterministic bundled Inter normal leading during SSR
 * ```
 * Inter normal at 16px cannot be multiplied to predict normal at 31px:
 * browser rounding belongs to each reference size. An explicit numeric ratio
 * instead multiplies the authored reference size. Profiles affect exterior
 * reserves alone. The reference snapshot supplies only normal line heights;
 * it never decides the type scale, numeric leading or font selection.
 *
 * For every valid theme, scale returns the exact fractional reference size as
 * a CSS style object and all nine tokens follow the documented quarter-step
 * scale. For every role and token, line height retains the explicit ratio or
 * the matching per-size Inter observation; missing normal data stays visible
 * as unverified only for explicitly supplied incomplete snapshots. A normal
 * leading requests the nine token sizes, then the sizes of typography.js's
 * h1–h6 steps (5/5, 3/5, 2/5, 0, -1/5, -1.5/5), which the default headings use.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12. Without a
 * snapshot, normal uses pinned Inter metrics and compiles synchronously. For every
 * signed rhythm multiplier, rhythm is that multiplier times normalized body
 * size, including before normal line-height evidence is available. For every ready stylesheet, semantic
 * and Radix size, family and leading declarations convey those measures and
 * the authored profile without altering inline prose or control padding.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: preserve the
 * typography.js-style API and translate ordinary Inter sizing and line height
 * across fonts, with exterior-only profiles and no automatic leading repair.
 * Existing numeric defaults remain the typography.js defaults; normal is an
 * explicit mode used by the browser-default UI preset.
 *
 * The pure model uses authored inputs, external Inter metrics, and a supplied
 * non-proportional reference table. The driver alone calls production. The
 * grammar varies omissions, fractional sizes, scale ratios, both leading
 * modes, missing reference points, profiles, font families and adapter kinds.
 * A browser receiver compares independently serialized public JSON, emitted
 * CSS and the legacy alias over the same semantic/native-token specimen.
 * Numeric helpers and the surface/source receivers separately anchor the public
 * provider. Rule layout, selector spelling and declaration expressions are not
 * observations. Exact font loading/paint, arbitrary CSS input,
 * mutation after construction, responsive variants and legacy callback hooks
 * are outside this initial facade boundary.
 */
import fc from "fast-check"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import inter from "@capsizecss/metrics/inter/regular"
import { Typography } from "../src/typography/typography"
import { literalSize } from "./font-size-grid-model"
import { afterAll } from "vitest"
import { receivingBrowserChoice } from "./browser-launch"
import {
  renderFacadeStyles,
  closeFacadeStyles,
  type FacadeFrame,
} from "./facade-rendering"

// These public steps are part of the first facade's documented token map.
// The model computes scale via exp/log rather than the production resolver.

// The plain root div inherits the root's unitless line height (the body line
// over the root's rendered size); the helper div has the body line in px. A
// number line height and the same computed px lay out up to a few layout units
// apart per line: measured over 615 size/line pairs (probes/ratio-hist.mjs,
// ratio-hist1.mjs), at most 2 units in Chromium, 3 in WebKit and 1 in Firefox.
// Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-23: the check allows
// each engine's measured maximum per line (refining the 2026-12-17 ratio
// decision). Both frames hold two lines (facade-rendering.ts, lines()).
const inheritedLines = 2
const inheritedLineUnits = {
  chromium: [2, 1 / 64],
  webkit: [3, 1 / 64],
  firefox: [1, 1 / 60],
} as const
function inheritedLineAllowance(extraUnits = 0) {
  const [units, unit] = inheritedLineUnits[receivingBrowserChoice().engine]
  return inheritedLines * (units + extraUnits) * unit + 1e-6
}
const steps = [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2]
// typography.js's h1–h6 steps (0.16.24 createStyles.js), which the default
// headings use, so a normal leading requests their sizes after the tokens'.
// Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12.
const headingSteps = [5 / 5, 3 / 5, 2 / 5, 0 / 5, -1 / 5, -1.5 / 5]
const themeSteps = [...steps, ...headingSteps]
const arbitrary = fc.record({
  omitted: fc.boolean(),
  hasReference: fc.boolean(),
  base: fc.double({ min: 9, max: 24, noNaN: true }),
  ratio: fc.double({ min: 1, max: 2, noNaN: true }),
  bodyNormal: fc.boolean(),
  headingNormal: fc.boolean(),
  bodyLeading: fc.double({ min: 0.5, max: 2.5, noNaN: true }),
  headingLeading: fc.double({ min: 0.5, max: 2.5, noNaN: true }),
  step: fc.double({ min: -1, max: 2, noNaN: true }),
  multiplier: fc.double({ min: -4, max: 4, noNaN: true }),
  missing: fc.integer({ min: -1, max: 8 }),
  adapter: fc.constantFrom(`css` as const, `radix` as const),
  family: fc.constantFrom(`Inter`, `Playfair Display`, `Alegreya Sans`),
  headingFamily: fc.constantFrom(`Inter`, `Fraunces`, `Raleway`),
  above: fc.double({ min: 1, max: 2, noNaN: true }),
  below: fc.double({ min: 0, max: 0.8, noNaN: true }),
  bleed: fc.double({ min: 0, max: 4, noNaN: true }),
})
type History = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
// Construct the controlled provider INPUTS once. Exact size keys can coincide
// after floating-point rounding; closeness is not measurement identity.
function referenceInputs(h: History) {
  const base = h.omitted ? 16 : h.base,
    ratio = h.omitted ? 2 : h.ratio
  const sizes = [...themeSteps, h.step].map((step) => base * ratio ** step)
  const heights: Record<string, number> = {}
  for (const n of sizes)
    heights[String(n)] = Math.ceil(n * 1.173 * 2) / 2 + (n < base ? 0.25 : 0.5)
  if (h.missing >= 0) delete heights[String(sizes[h.missing])]
  if (!h.hasReference)
    for (const key of Object.keys(heights)) delete heights[key]
  return { sizes, heights }
}
function model(h: History) {
  const base = h.omitted ? 16 : h.base,
    ratio = h.omitted ? 2 : h.ratio
  const size = (step: number) => base * Math.exp(step * Math.log(ratio))
  const inputs = referenceInputs(h)
  const reference = (index: number) =>
    h.hasReference
      ? (inputs.heights[String(inputs.sizes[index])] ?? null)
      : inputs.sizes[index] * (2478 / 2048)
  const body = (n: number, index: number) =>
    h.omitted ? n * 1.45 : h.bodyNormal ? reference(index) : n * h.bodyLeading
  const heading = (n: number, index: number) =>
    h.omitted
      ? n * 1.1
      : h.headingNormal
        ? reference(index)
        : n * h.headingLeading
  const sizes = steps.map(size)
  const missingSizes =
    !h.omitted && h.hasReference && (h.bodyNormal || h.headingNormal)
      ? [
          ...new Set(
            inputs.sizes
              .slice(0, themeSteps.length)
              .filter((n) => inputs.heights[String(n)] === undefined)
          ),
        ]
      : []
  const baseLeading = body(base, 2)
  return {
    base,
    sizes,
    customSize: size(h.step),
    capRatio: inter.capHeight / inter.unitsPerEm,
    referenceKeys:
      !h.omitted && (h.bodyNormal || h.headingNormal)
        ? [...new Set(inputs.sizes.map(String))]
        : [],
    baseLeading,
    body: sizes.map(body),
    heading: sizes.map(heading),
    customLeading: body(size(h.step), themeSteps.length),
    rhythm: base * h.multiplier,
    missingSizes,
  }
}
function witness(h: History): History {
  return {
    ...h,
    omitted: false,
    hasReference: true,
    base: 15.5,
    ratio: 2,
    bodyNormal: true,
    headingNormal: false,
    bodyLeading: 1.25,
    headingLeading: 1.1,
    step: 0.375,
    multiplier: 0.5,
    missing: -1,
    adapter: `radix`,
    family: `Playfair Display`,
    headingFamily: `Raleway`,
    above: 1.5,
    below: 0.45,
    bleed: 2,
  }
}
// Measured 2026-12-24 on macOS WebKit 26.5, geometry-dense-grid.jsonl:
// 305 two-line samples, sizes 9..24px by .25 and numeric leading .5.. .7
// by .05, with the controlled fallback font. At .5 the deficit rises in
// .5px steps. geometry-step-probe.jsonl samples each transition at 1/60px:
// the first changes are 10, 1000/60 and 1400/60px. A further 45 samples in
// geometry-transition-leading.jsonl cover each threshold's adjacent sizes
// at all five leading ratios. Each .05 rise in leading removes approximately
// half that extra line height from the deficit. The model falls short of
// the measured grid by at most .031px; .05px covers rounding.
function webkitTrimBound(size: number, leading: number) {
  const step =
    size >= 1400 / 60 ? 2 : size >= 1000 / 60 ? 1.5 : size >= 10 ? 1 : 0.5
  return Math.max(0, step - ((leading - 0.5) * size) / 2) + 0.05
}
function trimCase(h: History, base: number, leading: number): History {
  return {
    ...witness(h),
    hasReference: false,
    base,
    ratio: 1,
    bodyNormal: false,
    headingNormal: false,
    bodyLeading: leading,
    headingLeading: leading,
    adapter: `css`,
    family: `Inter`,
    headingFamily: `Inter`,
    above: 1,
    below: 0,
    bleed: 0,
  }
}
const histories = {
  arbitrary,
  runs: 100,
  fixedSeeds: [20261121],
  bases: 1,
  states: [
    `defaults`,
    `default-css-entry`,
    `numeric`,
    `normal`,
    `mixed`,
    `missing`,
    `missing-base`,
    `identity`,
    `fractional`,
    `negative-rhythm`,
    `zero-rhythm`,
    `css`,
    `radix`,
    `deep`,
    `no-reference`,
    `short-leading`,
    `tight-trim-witness`,
  ],
  constructed: [
    {
      name: `tight trim witness`,
      enters: [`tight-trim-witness`],
      build: (h: History): History => trimCase(h, 9, 0.5),
    },
    ...([15.5, 23.5] as const).map((base) => ({
      name: `tight trim witness ${base}px`,
      enters: [`short-leading`],
      build: (h: History): History => trimCase(h, base, 0.5),
    })),
    ...([0.6, 0.7] as const).map((leading) => ({
      name: `tight trim witness 15.5px at ${leading} leading`,
      enters: [`numeric`],
      build: (h: History): History => trimCase(h, 15.5, leading),
    })),
    ...([599, 999, 1399] as const).map((units) => ({
      name: `tight trim witness ${units}/60px`,
      enters: [`short-leading`],
      build: (h: History): History => trimCase(h, units / 60, 0.5),
    })),
    {
      name: `short numeric leading`,
      enters: [`short-leading`],
      build: (h: History): History => ({
        ...witness(h),
        bodyNormal: false,
        headingNormal: false,
        bodyLeading: 0.5,
        headingLeading: 0.5,
      }),
    },
    {
      name: `defaults`,
      enters: [`defaults`],
      build: (h: History): History => ({ ...witness(h), omitted: true }),
    },
    {
      name: `default CSS entry`,
      enters: [`defaults`, `default-css-entry`, `css`],
      build: (h: History): History => ({
        ...witness(h),
        omitted: true,
        adapter: `css`,
      }),
    },
    {
      name: `numeric`,
      enters: [`numeric`],
      build: (h: History): History => ({ ...witness(h), bodyNormal: false }),
    },
    {
      name: `normal`,
      enters: [`normal`, `fractional`],
      build: (h: History): History => ({ ...witness(h), headingNormal: true }),
    },
    { name: `mixed`, enters: [`mixed`, `radix`], build: witness },
    {
      name: `missing`,
      enters: [`missing`],
      build: (h: History): History => ({ ...witness(h), missing: 5 }),
    },
    {
      name: `missing body`,
      enters: [`missing-base`],
      build: (h: History): History => ({ ...witness(h), missing: 2 }),
    },
    {
      name: `no reference snapshot`,
      enters: [`no-reference`],
      build: (h: History): History => ({ ...witness(h), hasReference: false }),
    },
    {
      name: `identity`,
      enters: [`identity`],
      build: (h: History): History => ({ ...witness(h), ratio: 1 }),
    },
    {
      name: `negative rhythm`,
      enters: [`negative-rhythm`],
      build: (h: History): History => ({ ...witness(h), multiplier: -0.75 }),
    },
    {
      name: `zero rhythm`,
      enters: [`zero-rhythm`],
      build: (h: History): History => ({ ...witness(h), multiplier: 0 }),
    },
    {
      name: `semantic css`,
      enters: [`css`],
      build: (h: History): History => ({ ...witness(h), adapter: `css` }),
    },
    {
      name: `deep exterior`,
      enters: [`deep`],
      build: (h: History): History => ({
        ...witness(h),
        above: 2,
        below: 0.8,
        bleed: 4,
      }),
    },
  ],
}
function tightTrimWitness(h: History) {
  return (
    !h.omitted &&
    !h.hasReference &&
    [9, 15.5, 23.5].includes(h.base) &&
    h.ratio === 1 &&
    !h.bodyNormal &&
    !h.headingNormal &&
    h.bodyLeading === 0.5 &&
    h.headingLeading === 0.5 &&
    h.adapter === `css` &&
    h.family === `Inter` &&
    h.headingFamily === `Inter` &&
    h.above === 1 &&
    h.below === 0 &&
    h.bleed === 0
  )
}
function reached(h: History) {
  return [
    h.omitted
      ? `defaults`
      : h.bodyNormal || h.headingNormal
        ? `normal`
        : `numeric`,
    h.adapter,
    ...(h.omitted && h.adapter === `css` ? [`default-css-entry`] : []),
    ...(!h.omitted &&
    !h.bodyNormal &&
    !h.headingNormal &&
    h.bodyLeading === 0.5 &&
    h.headingLeading === 0.5
      ? [`short-leading`]
      : []),
    ...(!h.hasReference ? [`no-reference`] : []),
    ...(!h.omitted && h.bodyNormal !== h.headingNormal ? [`mixed`] : []),
    ...(!h.omitted && h.bodyNormal && h.missing >= 0 ? [`missing`] : []),
    ...(!h.omitted && h.bodyNormal && h.missing === 2 ? [`missing-base`] : []),
    ...(h.ratio === 1 ? [`identity`] : []),
    ...(!Number.isInteger(h.base) ? [`fractional`] : []),
    ...(h.multiplier < 0 ? [`negative-rhythm`] : []),
    ...(h.multiplier === 0 ? [`zero-rhythm`] : []),
    ...(h.above === 2 && h.below === 0.8 && h.bleed === 4 ? [`deep`] : []),
    ...(tightTrimWitness(h) ? [`tight-trim-witness`] : []),
  ]
}

// Supply only independently requested reference inputs. Production receives
// private copies. Include the custom helper size in addition to token sizes.
function driver(
  h: History,
  observe: (checkpoint: string, value: unknown) => void
) {
  const { heights } = referenceInputs(h)
  try {
    const t = new Typography(
      h.omitted
        ? undefined
        : {
            baseFontSize: `${h.base}px`,
            scaleRatio: h.ratio,
            baseLineHeight: h.bodyNormal ? `normal` : h.bodyLeading,
            headerLineHeight: h.headingNormal ? `normal` : h.headingLeading,
            bodyFontFamily: [h.family],
            headerFontFamily: [h.headingFamily],
            profile: { above: h.above, below: h.below, bleed: h.bleed },
          },
      h.hasReference
        ? {
            reference: {
              family: `Inter`,
              context: `controlled oracle`,
              lineHeights: heights,
            },
          }
        : undefined
    )
    observe(`compiled`, {
      ok: true,
      tokens: t.tokens,
      scale: t.scale(h.step),
      rhythm: t.rhythm(h.multiplier),
      status: t.referenceStatus,
      referenceSizes: t.getReferenceSizes([h.step]),
      defaultScale: t.scale(),
      helperStyles: steps.map((step) => t.scale(step)),
      defaultRhythm: t.rhythm(),
      json: t.toJSON({ adapter: h.adapter }),
      css:
        h.omitted && h.adapter === `css`
          ? t.toString()
          : t.toString({ adapter: h.adapter }),
      alias: t.createStyles({ adapter: h.adapter }),
    })
  } catch (error) {
    observe(`compiled`, { ok: false, error })
  }
}
interface Outcome {
  ok: boolean
  tokens: {
    step: number
    fontSize: number
    bodyLineHeight: number | null
    headingLineHeight: number | null
  }[]
  scale: Record<string, string>
  rhythm: string | null
  defaultScale: Record<string, string>
  helperStyles: Record<string, string>[]
  defaultRhythm: string | null
  referenceSizes: number[]
  status: { status: string; missingSizes: number[] }
  json: Record<string, Record<string, string | Record<string, string>>>
  css: string
  alias: string
}
function outcome(trace: readonly Observation[]) {
  return trace.find((o) => o.checkpoint === `compiled`)?.value as
    | Outcome
    | undefined
}
function near(a: unknown, b: number) {
  return typeof a === `number` && Number.isFinite(a) && Math.abs(a - b) < 1e-8
}
function px(a: unknown, b: number) {
  return (
    typeof a === `string` && a.endsWith(`px`) && near(Number(a.slice(0, -2)), b)
  )
}
afterAll(closeFacadeStyles)
const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-25: record WebKit's tight-leading trim-end defect with a size- and leading-dependent bound from the measured grid. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-24: record WebKit's tight-leading alphabetic trim defect as an engine limit; its witness must fail when the defect disappears. CSS Inline 3: https://drafts.csswg.org/css-inline-3/#text-box-trim . Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: absent custom snapshots use deterministic Inter metrics for SSR; explicit custom snapshots retain exact-size completeness. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: spacing rhythm is normalized body size independent of line height and normal evidence. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: preserve the typography.js-style API and ordinary Inter reference sizing/line height across fonts, with exterior-only profiles. Numeric defaults and exact fractional scales from the adopted 2026-11-20 theme-measure laws are retained. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the default scale is typography.js's (headings and scale() as typography.js computes them); Radix's token steps apply only with the Radix adapter; each adapter follows its host's scale.`
const limits = `Controlled per-size reference table; base9..24, ratio1..2, leading.5..2.5, step-1..2, rhythm-4..4, nine documented tokens plus typography.js's six heading steps. Browser layout with controlled fallback fonts and a non-interfering calibrated ruler. macOS WebKit 26.5: numeric leading below 0.7 may put the last baseline below the alphabetic edge by the measured, size-stepped bound with 0.05px rounding margin (geometry-dense-grid.jsonl, 305 samples; decision 2026-12-25). The 9px, 15.5px and 23.5px witnesses at 0.5 leading must keep showing that symptom. The same check remains exact outside that symptom and in Chromium and Firefox. Exact source-font loading/ink, arbitrary CSS input, responsive variants, mutation after construction and legacy callback hooks are separate.`
for (const law of [
  `reference scale`,
  `line height`,
  `rhythm`,
  `css handoff`,
] as const) {
  oracleProperty({
    id: `typography-${law.replaceAll(` `, `-`)}`,
    owns: [
      `src/typography/typography.ts`,
      `src/typography/stylesheet.ts#renderScalarStylesheet`,
      `src/typography/stylesheet.ts#renderStylesheetSnapshots`,
      `src/typography/stylesheet-groups.ts`,
    ],
    law: {
      statement: {
        "reference scale": `For every theme, scale() returns a CSS style object and each token preserves the exact Inter-reference scale size.`,
        "line height": `For every role and size, explicit leading or matching Inter normal determines line height; unavailable normal remains visible and cannot emit resolved CSS. A normal leading requests the nine token sizes and then typography.js's h1–h6 sizes.`,
        rhythm: `For every multiplier, rhythm is linear in normalized body size, independent of leading or measurement readiness.`,
        "css handoff": `For every ready theme, semantic and Radix CSS convey the theme's reference scale, fonts, leading and exterior profile while inline prose and native controls keep their padding.`,
      }[law],
      authority,
      limits,
    },
    histories,
    model,
    reached,
    driver:
      law === `css handoff`
        ? async (h, observe) => {
            const compiled: Outcome[] = []
            driver(h, (checkpoint, value) => {
              observe(checkpoint, value)
              if (checkpoint === `compiled`) compiled.push(value as Outcome)
            })
            const o = compiled[0]
            if (
              o?.ok &&
              o.status?.status === `ready` &&
              typeof o.css === `string` &&
              typeof o.alias === `string` &&
              o.json
            )
              observe(
                `rendered`,
                await renderFacadeStyles(
                  o.json,
                  o.css,
                  o.alias,
                  h.adapter === `radix`,
                  o.helperStyles
                )
              )
          }
        : driver,
    check: (h, trace, m) => {
      const o = outcome(trace),
        fail = (message: string) => violation(`compiled`, message, law)
      if (!o?.ok) return fail(`valid theme did not return`)
      if (
        !o.scale ||
        !o.defaultScale ||
        !Array.isArray(o.tokens) ||
        !o.status ||
        !Array.isArray(o.status.missingSizes) ||
        !Array.isArray(o.referenceSizes)
      )
        return fail(`public result is malformed`)
      if (law === `reference scale`) {
        if (
          o.tokens.length !== 9 ||
          !px(o.scale.fontSize, literalSize(m.customSize))
        )
          return fail(`scale helper or token count differs`)
        for (let i = 0; i < 9; i++)
          if (
            !near(o.tokens[i].fontSize, m.sizes[i]) ||
            o.tokens[i].step !== steps[i]
          )
            return fail(`token ${i + 1} reference size differs`)
        if (!px(o.defaultScale.fontSize, literalSize(m.base)))
          return fail(`default scale size differs`)
      } else if (law === `line height`) {
        if (o.tokens.length !== 9) return fail(`missing role tokens`)
        for (let i = 0; i < 9; i++)
          for (const [field, expected] of [
            [`bodyLineHeight`, m.body[i]],
            [`headingLineHeight`, m.heading[i]],
          ] as const)
            if (
              expected === null
                ? o.tokens[i][field] !== null
                : !near(o.tokens[i][field], expected)
            )
              return fail(`token ${i + 1} ${field} differs`)
        if (
          m.customLeading === null
            ? `lineHeight` in o.scale
            : !px(o.scale.lineHeight, m.customLeading)
        )
          return fail(`scale leading differs`)
        if (
          m.baseLeading === null
            ? `lineHeight` in o.defaultScale
            : !px(o.defaultScale.lineHeight, m.baseLeading)
        )
          return fail(`default helper leading differs`)
        if (
          JSON.stringify(o.referenceSizes.map(String)) !==
          JSON.stringify(m.referenceKeys)
        )
          return fail(`reference request sizes differ`)
        if (
          o.status.status !==
            (m.missingSizes.length ? `unverified` : `ready`) ||
          JSON.stringify(o.status.missingSizes.map(String)) !==
            JSON.stringify(m.missingSizes.map(String))
        )
          return fail(`missing reference status differs`)
        if (
          m.missingSizes.length &&
          (o.css !== `` || Object.keys(o.json).length !== 0)
        )
          return fail(`unresolved normal emitted resolved CSS`)
      } else if (law === `rhythm`) {
        if (m.rhythm === null ? o.rhythm !== null : !px(o.rhythm, m.rhythm))
          return fail(`rhythm differs from normalized body size`)
        if (!px(o.defaultRhythm, m.base)) return fail(`default rhythm differs`)
      } else {
        if (m.missingSizes.length) return pass
        const rendered = trace.find((item) => item.checkpoint === `rendered`)
          ?.value as
          | {
              frames: Record<`api` | `css` | `alias`, FacadeFrame>
              errors: string[]
            }
          | undefined
        if (
          o.status.status !== `ready` ||
          typeof o.css !== `string` ||
          typeof o.alias !== `string` ||
          !o.json
        )
          return fail(
            `Expected-ready stylesheet handoff was suppressed or malformed`
          )
        const renderFail = (message: string) =>
          violation(`rendered`, message, law)
        if (!rendered || rendered.errors.length)
          throw Error(
            `Facade browser receiving failed: ` + JSON.stringify(rendered)
          )
        const difference = (
          a: unknown,
          b: unknown,
          path: string
        ): string | undefined => {
          if (typeof a === `number` && typeof b === `number`)
            return Number.isFinite(a) &&
              Number.isFinite(b) &&
              Math.abs(a - b) <= 0.05
              ? undefined
              : path + `: ` + a + ` != ` + b
          if (a === b) return undefined
          if (
            a === null ||
            b === null ||
            typeof a !== `object` ||
            typeof b !== `object`
          )
            return path + ` differs`
          const aa = a as Record<string, unknown>,
            bb = b as Record<string, unknown>
          const keys = Object.keys(aa).sort()
          if (JSON.stringify(keys) !== JSON.stringify(Object.keys(bb).sort()))
            return path + ` members differ`
          for (const key of keys) {
            const d = difference(aa[key], bb[key], path + `.` + key)
            if (d) return d
          }
          return undefined
        }
        for (const route of [`css`, `alias`] as const) {
          const frame = rendered.frames[route]
          const d = difference(frame, rendered.frames.api, route)
          if (d)
            return renderFail(`Public style routes render differently: ` + d)
          for (const [role, leading] of [
            [`plain`, m.body[2]],
            [`body`, m.body[2]],
            [`flow`, m.body[2]],
            [`heading`, m.heading[6]],
            ...(h.adapter === `radix`
              ? m.body.map((line, i) => [`native-` + (i + 1), line] as const)
              : []),
          ] as const) {
            const distance =
              frame.baselines[role + `-last`] - frame.baselines[role + `-first`]
            if (
              leading === null ||
              !Number.isFinite(distance) ||
              Math.abs(distance - leading) > 0.05
            )
              return renderFail(route + ` ` + role + ` line height differs`)
          }
          const plain = frame.targets.find((target) => target.name === `plain`)!
          const helper = frame.targets.find(
            (target) => target.name === `helper-2`
          )!
          const lineRun = (name: string) =>
            frame.targets
              .find((target) => target.name === name)!
              .text.filter((box) => box[2] > 0 && box[3] > 0)
              .map((box) => box.slice(2))
          const rootRunDifference = difference(
            lineRun(`plain`),
            lineRun(`helper-2`),
            route + ` default/helper glyph run`
          )
          if (
            rootRunDifference ||
            Math.abs(plain.box[3] - helper.box[3]) > inheritedLineAllowance()
          )
            return renderFail(
              rootRunDifference ?? route + ` default/helper line frame differs`
            )
          if (h.adapter === `radix`)
            for (let i = 0; i < 9; i++) {
              const d = difference(
                lineRun(`native-` + (i + 1)),
                lineRun(`helper-` + i),
                route + ` native/helper glyph run`
              )
              if (d) return renderFail(d)
            }
          // The exterior profile is a stack's text box (.type-flow); a flow
          // paragraph's box is its reference line box (amended 2026-12-16:
          // decision by Kyle Mathews, GitHub KyleAMathews, flow blocks are
          // reference line boxes; standalone text keeps its protected box).
          const stacked = frame.targets.find(
              (target) => target.name === `flow`
            )!,
            body = frame.targets.find((target) => target.name === `body`)!
          const cap = m.base * m.capRatio
          const above =
            (h.omitted ? 1.5 : h.above) * cap + (h.omitted ? 2 : h.bleed)
          const below =
            (h.omitted ? 0.45 : h.below) * cap + (h.omitted ? 2 : h.bleed)
          const end =
            stacked.box[1] +
            stacked.box[3] -
            frame.baselines[`flow-last`] -
            below
          // CSS Inline 3 trims to the alphabetic edge; the witnesses must
          // fail when WebKit starts doing so (decision 2026-12-24). The 305
          // samples in geometry-dense-grid.jsonl show no deficit over the
          // original 0.05px tolerance at 0.7 leading; apply the measured
          // stepped bound only below that threshold (decision 2026-12-25).
          const webkitTight =
            process.platform === `darwin` &&
            receivingBrowserChoice().engine === `webkit` &&
            !h.omitted &&
            !h.bodyNormal &&
            h.bodyLeading < 0.7
          const recordedTrim =
            webkitTight &&
            end < -0.05 &&
            end >= -webkitTrimBound(literalSize(m.base), h.bodyLeading)
          if (webkitTight && tightTrimWitness(h) && !recordedTrim)
            return renderFail(route + ` WebKit trim limit not observed`)
          if (
            Math.abs(frame.baselines[`flow-first`] - stacked.box[1] - above) >
              0.05 ||
            (Math.abs(end) > 0.05 && !recordedTrim)
          )
            return renderFail(route + ` exterior profile differs`)
          // The line box's halves clamp at the trimmed ex and at 0 when the
          // leading is shorter than the cap height.
          const top = frame.baselines[`body-first`] - body.box[1],
            bottom = body.box[1] + body.box[3] - frame.baselines[`body-last`],
            expectedBottom = Math.max(0, (m.body[2] - cap) / 2),
            // The same WebKit trim defect also affects the ordinary flow
            // paragraph's last line. Require its deficit to agree with the
            // independently checked stack's bounded deficit.
            paragraphTrim =
              recordedTrim &&
              expectedBottom === 0 &&
              Math.abs(bottom - end) <= 0.05
          if (
            top < (m.body[2] + cap) / 2 - 0.05 ||
            (Math.abs(bottom - expectedBottom) > 0.05 && !paragraphTrim)
          )
            return renderFail(route + ` flow paragraph line box differs`)
          if (
            frame.controlPadding.some(
              (value, i) => Math.abs(value - [5, 7, 5, 7][i]) > 0.05
            ) ||
            frame.inlinePadding.some(
              (value, i) => Math.abs(value - [3, 4, 3, 4][i]) > 0.05
            )
          )
            return renderFail(route + ` authored control/inline inset changed`)
        }
      }
      return pass
    },
    calibrations: [
      ...(law === `css handoff` &&
      receivingBrowserChoice().engine === `webkit` &&
      process.platform === `darwin`
        ? [
            {
              name: `WebKit trim reaches the alphabetic baseline`,
              constructed: `tight trim witness`,
              target: `flow`,
              deficit: 0,
            },
            ...[
              { size: 9, bound: 0.55 },
              { size: 15.5, bound: 1.05 },
              { size: 23.5, bound: 2.05 },
            ].map(({ size, bound }) => ({
              name: `WebKit trim exceeds the recorded bound at ${size}px`,
              constructed:
                size === 9
                  ? `tight trim witness`
                  : `tight trim witness ${size}px`,
              target: `flow`,
              // Independent values, one layout unit past the bound.
              deficit: bound + 1 / 64,
            })),
            ...[
              { units: 599, bound: 0.55 },
              { units: 999, bound: 1.05 },
              { units: 1399, bound: 1.55 },
            ].map(({ units, bound }) => ({
              name: `WebKit trim exceeds the bound below ${units + 1}/60px`,
              constructed: `tight trim witness ${units}/60px`,
              target: `flow`,
              deficit: bound + 1 / 64,
            })),
            {
              name: `WebKit trim exceeds the reduced 0.6-leading bound`,
              constructed: `tight trim witness 15.5px at 0.6 leading`,
              target: `flow`,
              deficit: 0.275 + 1 / 64,
            },
            {
              name: `WebKit trim stays exact at 0.7 leading`,
              constructed: `tight trim witness 15.5px at 0.7 leading`,
              target: `flow`,
              deficit: 0.1,
            },
            {
              name: `WebKit flow paragraph has a different trim deficit`,
              constructed: `tight trim witness`,
              target: `body`,
              deficit: 0.6,
            },
          ].map(({ name, constructed, target: selected, deficit }) => ({
            name,
            law,
            history: { constructed },
            corrupt: (trace: readonly Observation[]) =>
              trace.map((item) => {
                if (item.checkpoint !== `rendered`) return item
                const r = item.value as {
                  frames: Record<`api` | `css` | `alias`, FacadeFrame>
                }
                return {
                  ...item,
                  value: {
                    ...r,
                    frames: Object.fromEntries(
                      Object.entries(r.frames).map(([route, frame]) => [
                        route,
                        {
                          ...frame,
                          targets: frame.targets.map((target) =>
                            target.name === selected ||
                            (selected === `flow` && target.name === `body`)
                              ? {
                                  ...target,
                                  box: [
                                    target.box[0],
                                    target.box[1],
                                    target.box[2],
                                    frame.baselines[target.name + `-last`] -
                                      target.box[1] -
                                      deficit,
                                  ],
                                }
                              : target
                          ),
                        },
                      ])
                    ),
                  },
                }
              }),
          }))
        : []),
      ...(law === `css handoff`
        ? [
            {
              name: `different route root origin`,
              law,
              history: { constructed: `mixed` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  if (item.checkpoint !== `rendered`) return item
                  const r = item.value as {
                    frames: Record<`api` | `css` | `alias`, FacadeFrame>
                  }
                  return {
                    ...item,
                    value: {
                      ...r,
                      frames: {
                        ...r.frames,
                        css: {
                          ...r.frames.css,
                          origin: r.frames.css.origin.map((n) => n + 1),
                        },
                      },
                    },
                  }
                }),
            },
            {
              name: `different route resolved font style`,
              law,
              history: { constructed: `mixed` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  if (item.checkpoint !== `rendered`) return item
                  const r = item.value as {
                    frames: Record<`api` | `css` | `alias`, FacadeFrame>
                  }
                  return {
                    ...item,
                    value: {
                      ...r,
                      frames: {
                        ...r.frames,
                        css: {
                          ...r.frames.css,
                          targets: r.frames.css.targets.map((target) => ({
                            ...target,
                            fontStyle:
                              target.fontStyle === `normal`
                                ? `italic`
                                : `normal`,
                          })),
                        },
                      },
                    },
                  }
                }),
            },
            {
              name: `common-mode profile shift`,
              law,
              history: { constructed: `mixed` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  if (item.checkpoint !== `rendered`) return item
                  const r = item.value as {
                    frames: Record<`api` | `css` | `alias`, FacadeFrame>
                  }
                  const frames = Object.fromEntries(
                    Object.entries(r.frames).map(([route, frame]) => [
                      route,
                      {
                        ...frame,
                        baselines: {
                          ...frame.baselines,
                          "body-first": frame.baselines[`body-first`] + 1,
                          "body-last": frame.baselines[`body-last`] + 1,
                        },
                      },
                    ])
                  )
                  return { ...item, value: { ...r, frames } }
                }),
            },
          ]
        : []),
      ...(law === `css handoff`
        ? [
            {
              // One layout unit per line past the engine's allowance.
              name: `inherited line one unit past the allowance`,
              law,
              history: { constructed: `mixed` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  if (item.checkpoint !== `rendered`) return item
                  const r = item.value as {
                    frames: Record<`api` | `css` | `alias`, FacadeFrame>
                  }
                  const frames = Object.fromEntries(
                    Object.entries(r.frames).map(([route, frame]) => {
                      const helper = frame.targets.find(
                        (t) => t.name === `helper-2`
                      )!
                      return [
                        route,
                        {
                          ...frame,
                          targets: frame.targets.map((t) =>
                            t.name === `plain`
                              ? {
                                  ...t,
                                  box: [
                                    t.box[0],
                                    t.box[1],
                                    t.box[2],
                                    helper.box[3] +
                                      inheritedLineAllowance(1) +
                                      1e-6,
                                  ],
                                }
                              : t
                          ),
                        },
                      ]
                    })
                  )
                  return { ...item, value: { ...r, frames } }
                }),
            },
            {
              name: `different route geometry`,
              law,
              history: { constructed: `mixed` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  if (item.checkpoint !== `rendered`) return item
                  const r = item.value as {
                    frames: Record<`api` | `css` | `alias`, FacadeFrame>
                  }
                  return {
                    ...item,
                    value: {
                      ...r,
                      frames: {
                        ...r.frames,
                        css: { ...r.frames.css, controlPadding: [0, 0, 0, 0] },
                      },
                    },
                  }
                }),
            },
          ]
        : []),
      ...(law === `line height`
        ? [
            {
              name: `normal leading requests only the nine token sizes`,
              law,
              history: { constructed: `normal` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  if (item.checkpoint !== `compiled`) return item
                  const o = item.value as Outcome
                  return {
                    ...item,
                    value: {
                      ...o,
                      referenceSizes: o.referenceSizes.filter(
                        (_, i) =>
                          i < steps.length || i === o.referenceSizes.length - 1
                      ),
                    },
                  }
                }),
            },
          ]
        : []),
      {
        name: `corrupt ` + law + ` at the public checkpoint`,
        law,
        history: { constructed: `mixed` },
        corrupt: (trace) =>
          trace.map((item) => {
            if (law === `css handoff`) {
              if (item.checkpoint !== `rendered`) return item
              const r = item.value as {
                frames: Record<`api` | `css` | `alias`, FacadeFrame>
              }
              const frames = Object.fromEntries(
                Object.entries(r.frames).map(([route, frame]) => [
                  route,
                  {
                    ...frame,
                    baselines: {
                      ...frame.baselines,
                      "plain-last": frame.baselines[`plain-last`] + 1,
                    },
                  },
                ])
              )
              return { ...item, value: { ...r, frames } }
            }
            const o = item.value as Outcome
            return {
              ...item,
              value:
                law === `reference scale`
                  ? { ...o, scale: { ...o.scale, fontSize: `1px` } }
                  : law === `line height`
                    ? {
                        ...o,
                        tokens: o.tokens.map((t) => ({
                          ...t,
                          bodyLineHeight: 1,
                        })),
                      }
                    : { ...o, rhythm: `1px` },
            }
          }),
      },
    ],
  })
}
