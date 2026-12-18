/**
 * This oracle owns named-context quantities at the managed CSS flow boundary.
 *
 * theme.context("article").resolve(bodySize(1)) // → 18 at article size 18px
 * // → 27px lines and a 45px paragraph boundary with article leading 1.5
 *
 * For every generated explicit-leading context, text uses its authored size
 * and line height and flow adds exactly the selected quantity to the boundary;
 * changing profiles preserves placement and exterior protection. Decision by
 * Kyle Mathews (GitHub KyleAMathews), 2026-11-21: context/quantity plan and
 * adopted reference composition laws.
 *
 * The model derives size, leading, gap and protection from authored numbers.
 * The driver selects the context through the public barrel and renders real
 * paragraphs. Baseline markers and border bounds are separate observations.
 * Constructed histories cover both contexts, all bases, three fonts and two
 * profile depths. Browser/setup errors propagate separately from product errors.
 *
 * Explicit two-line Latin blocks, sizes 12..22, ratios 1..2, multipliers 0..2,
 * steps -.5..1; .12px local tolerance and 11/64px total-height accumulation. One selected browser per run. Normal acquisition,
 * wrapping, native controls and glyph paint are outside this receiving claim.
 * General spacing uses normalized body size independently of leading; list and
 * quote insets use 1.5 body sizes, tables 1 inline and .75 vertically.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23.
 */
import fc from "fast-check"
import { afterAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import {
  Typography,
  bodySize,
  roleSize,
  rhythm,
  px,
  type TypographyOptions,
} from "../src/typography"
import {
  renderComposition,
  closeCompositionBrowser,
} from "./composition-browser-driver"

afterAll(closeCompositionBrowser)
const arbitrary = fc.record({
  size: fc.double({ min: 12, max: 22, noNaN: true }),
  leading: fc.double({ min: 1, max: 1.8, noNaN: true }),
  ratio: fc.double({ min: 1, max: 2, noNaN: true }),
  multiplier: fc.double({ min: 0, max: 2, noNaN: true }),
  step: fc.double({ min: -0.5, max: 1, noNaN: true }),
  context: fc.constantFrom(`ui` as const, `article` as const),
  basis: fc.constantFrom(
    `body` as const,
    `role` as const,
    `rhythm` as const,
    `px` as const
  ),
  font: fc.constantFrom(`inter`, `lato`, `work-sans`),
  deep: fc.boolean(),
})
type History = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
function model(h: History) {
  const size = h.context === `article` ? h.size * 1.125 : h.size
  const leading = h.context === `article` ? 1.5 : h.leading
  const line = size * leading,
    cap = (size * 1490) / 2048
  const gap =
    h.multiplier *
    {
      body: size,
      role: size * Math.exp(h.step * Math.log(h.ratio)),
      rhythm: size,
      px: 1,
    }[h.basis]
  return {
    size,
    line,
    boundary: line + gap,
    first: 40 + (line + cap) / 2,
    height: 80 + 4 * line + gap,
    above: cap * (h.deep ? 2.4 : 1.3) + 2,
    below: cap * (h.deep ? 0.7 : 0.3) + 2,
  }
}
function witness(h: History): History {
  return {
    ...h,
    size: 16,
    leading: 1.25,
    ratio: 1.7,
    multiplier: 0.75,
    step: 0.5,
    context: `article`,
    basis: `body`,
    font: `inter`,
    deep: false,
  }
}
const constructed = [
  ...([`ui`, `article`] as const).map((context) => ({
    name: `context ` + context,
    enters: [context],
    build: (h: History): History => ({ ...witness(h), context }),
  })),
  ...([`body`, `role`, `rhythm`, `px`] as const).map((basis) => ({
    name: `basis ` + basis,
    enters: [basis],
    build: (h: History): History => ({ ...witness(h), basis }),
  })),
  ...([`inter`, `lato`, `work-sans`] as const).map((font) => ({
    name: `font ` + font,
    enters: [font],
    build: (h: History): History => ({ ...witness(h), font }),
  })),
  {
    name: `deep profile`,
    enters: [`deep`],
    build: (h: History): History => ({ ...witness(h), deep: true }),
  },
  { name: `compact profile`, enters: [`compact`], build: witness },
]
// Retain the fractional WebKit witness through the same generated grammar.
constructed.push({
  name: `fractional WebKit accumulation`,
  enters: [`article`],
  build: (h: History): History => ({
    ...witness(h),
    size: 16.601111111111113,
    leading: 1,
    ratio: 1,
    multiplier: 0,
    step: 0,
  }),
})
const histories = {
  arbitrary,
  runs: 25,
  fixedSeeds: [20261121],
  bases: 1,
  constructed,
  states: [
    `ui`,
    `article`,
    `body`,
    `role`,
    `rhythm`,
    `px`,
    `inter`,
    `lato`,
    `work-sans`,
    `compact`,
    `deep`,
  ],
}
type Rendered = Awaited<ReturnType<typeof renderComposition>>
interface Outcome {
  ok: boolean
  error?: string
  rendered?: Rendered
}
async function driver(
  h: History,
  observe: (checkpoint: string, value: unknown) => void
) {
  let css: string, size: number, leading: number, gap: number
  const profile = {
    above: h.deep ? 2.4 : 1.3,
    below: h.deep ? 0.7 : 0.3,
    bleed: 2,
  }
  try {
    const t = new Typography({
      baseFontSize: (String(h.size) +
        `px`) as TypographyOptions[`baseFontSize`],
      baseLineHeight: h.leading,
      scaleRatio: h.ratio,
      bodyFontFamily: [h.font],
      profile,
      contexts: {
        ui: {},
        article: {
          baseFontSize: (String(h.size * 1.125) +
            `px`) as TypographyOptions[`baseFontSize`],
          baseLineHeight: 1.5,
        },
      },
    }).context(h.context)
    css = t.toString({ scope: `.managed-root` })
    size = Number.parseFloat(t.options.baseFontSize)
    leading = t.tokens[2].bodyLineHeight! / size
    gap = t.resolve(
      { body: bodySize, role: roleSize, rhythm, px }[h.basis](h.multiplier),
      h.step
    )!
  } catch (error) {
    observe(`rendered`, { ok: false, error: String(error) })
    return
  }
  const rendered = await renderComposition(css, {
    size,
    leading,
    ratio: h.ratio,
    spacing: gap / size,
    inset: 40,
    ...profile,
    font: h.font,
    shape: `flow`,
  })
  observe(`rendered`, { ok: true, rendered })
}
function near(a: number | undefined, b: number) {
  return a !== undefined && Number.isFinite(a) && Math.abs(a - b) < 0.12
}
oracleProperty({
  id: `context-quantity-rendering`,
  owns: [
    `src/typography/typography.ts#Typography.context`,
    `src/typography/typography.ts#Typography.resolve`,
  ],
  law: {
    statement: `For every supported explicit-leading context, managed text preserves authored size, line height and quantity-based boundary placement while keeping the selected exterior profile.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: general spacing rhythm is normalized body font size, independent of line height; list/quote insets use 1.5 rhythms and table padding uses 1 rhythm inline and .75 vertically. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: context/quantity implementation plan and adopted reference composition laws. Restated by decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the geometry is authored-exact at the inherited size, with the relative math's accumulated engine rounding modeled in the accumulated allowance.`,
    limits: `Bounded explicit two-line Inter/Lato/Work Sans specimens in one selected browser per run; .12px local tolerance, 11/64px accumulated allowance for the total height and the last baseline (restated by decision by Kyle Mathews, GitHub KyleAMathews, 2026-12-12: relative prose sizing accumulates per-element engine rounding over the specimen's depth); no wrapping, normal acquisition, native integration or universal paint claim.`,
  },
  histories,
  model,
  reached: (h) => [h.context, h.basis, h.font, h.deep ? `deep` : `compact`],
  driver,
  check: (_h, trace: readonly Observation[], m) => {
    const o = trace.find((x) => x.checkpoint === `rendered`)?.value as
      | Outcome
      | undefined
    const r = o?.rendered?.managed
    if (!o?.ok || !r)
      return violation(
        `rendered`,
        `context failed to render`,
        `context rendering`
      )
    // The last baseline accumulates three lines and a boundary of relative
    // math, so it takes the law's accumulated allowance (11/64px), as the
    // height does; the single-step quantities keep the .12px local one.
    // Restated by decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12:
    // relative prose sizing goes through more calc() steps, whose per-element
    // engine rounding accumulates over the depth of the specimen.
    if (
      r.baselines.length !== 4 ||
      r.blocks.length !== 2 ||
      !Number.isFinite(r.height) ||
      Math.abs(r.height - m.height) > 11 / 64 ||
      !near(r.baselines[0], m.first) ||
      Math.abs(r.baselines[3] - (m.first + 2 * m.line + m.boundary)) >
        11 / 64 ||
      !near(r.baselines[3] - r.baselines[2], m.line) ||
      !near(r.baselines[1] - r.baselines[0], m.line) ||
      !near(r.baselines[2] - r.baselines[1], m.boundary) ||
      r.blocks.some(
        (b) =>
          !near(b.fontSize, m.size) ||
          !near(b.above, m.above) ||
          !near(b.below, m.below)
      )
    )
      return violation(
        `rendered`,
        `context geometry differs from authored relationships: ` +
          JSON.stringify({ actual: r, expected: m }),
        `context rendering`
      )
    return pass
  },
  calibrations: [
    {
      name: `nonfinite height`,
      law: `context rendering`,
      history: { constructed: `deep profile` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => {
          const o = item.value as Outcome,
            r = o.rendered!
          return {
            ...item,
            value: {
              ...o,
              rendered: { ...r, managed: { ...r.managed, height: NaN } },
            },
          }
        }),
    },
    ...([`last line`, `common translation`] as const).map((fault) => ({
      name: `reject ` + fault,
      law: `context rendering`,
      history: { constructed: `deep profile` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => {
          const o = item.value as Outcome,
            r = o.rendered!
          return {
            ...item,
            value: {
              ...o,
              rendered: {
                ...r,
                managed: {
                  ...r.managed,
                  height:
                    fault === `common translation`
                      ? r.managed.height + 10
                      : r.managed.height,
                  baselines: r.managed.baselines.map((b, i) =>
                    fault === `common translation`
                      ? b + 10
                      : i === 3
                        ? r.managed.baselines[2]
                        : b
                  ),
                },
              },
            },
          }
        }),
    })),

    {
      name: `profile reserves added on top of authored gap`,
      law: `context rendering`,
      history: { constructed: `deep profile` },
      corrupt: (trace) =>
        trace.map((item) => {
          const o = item.value as Outcome,
            r = o.rendered!
          return {
            ...item,
            value: {
              ...o,
              rendered: {
                ...r,
                managed: {
                  ...r.managed,
                  baselines: r.managed.baselines.map((b, i) =>
                    i >= 2 ? b + 10 : b
                  ),
                },
              },
            },
          }
        }),
    },
  ],
})
