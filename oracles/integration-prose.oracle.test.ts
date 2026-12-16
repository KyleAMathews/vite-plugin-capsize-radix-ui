/**
 * This oracle owns explicit native margins on protected Radix Text/Heading and
 * MUI Typography in prose, managed flow and native column stacks. It checks
 * reference positions, trailing height and protection after every prop, theme,
 * profile and viewport update through the public factories.
 *
 * ```ts
 * <Text as="p" mb="0" /> // → zero requested end gap, with profile protection
 * <Typography sx={{mb:2}} /> // → native space2 replaces the prose end gap
 * <Typography gutterBottom /> // → native gutter survives terminal cleanup
 * <Typography /> // → prose default; terminal implicit gap removed
 * ```
 * Removing every last-child margin erases a terminal explicit request. Treating
 * zero as omission instead adds the prose default. Neither decision may erase
 * the independent profile correction that keeps reference positions stable.
 *
 * For every ready numeric theme and supported finite native margin request,
 * each edge consumes the explicit request when present, otherwise its context
 * default; only an implicit trailing prose default disappears at the terminal
 * edge, while reference sizing, line height and protected bounds remain.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: people can override
 * the engine's spacing defaults, including zero; preserve profile corrections.
 * The reference/protection equations reuse his 2026-11-21 composition decision.
 *
 * The reduced model combines native edge input, context default and reference
 * geometry. Unadapted native controls resolve public requests without emitted
 * CSS/config; an additional scalar formulation checks simple native token and
 * length meanings. Unscoped ex measurements supply the ordinary block trim floor.
 * The pure model accumulates reference line boxes and selected edge budgets;
 * it never derives expectations from managed margins or protected positions.
 * Histories vary signed/fractional values, heading/body fonts, profiles and
 * density. Each goes terminal→interior→zero→removed→reapplied→terminal→interior
 * across 519/520/521 and 599/600/601px, retaining live React identities. These
 * continuations distinguish omission, explicit zero and default-equal values.
 * Calibrations corrupt edge budgets, terminal height and protective bounds.
 *
 * This is finite scalar/1..4-term length spacing and native responsive numeric
 * requests, not automatic margin distribution, CSS-wide inheritance, arbitrary
 * nested sx selectors or external CSS. MUI gutterBottom=false is native absence;
 * sx mb:0 explicitly removes a default. Physical glyph collisions remain a
 * diagnostic. DOM rounding allows .2px per block; cap protection allows .1px.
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
import { closeProseBrowser, renderProse } from "./integration-prose-driver"
import { literalSize } from "./font-size-grid-model"
import {
  proseUnits,
  proseRecipes,
  prosePhases,
  type ProsePlan,
  type ProseResult,
} from "./integration-prose-plan"
afterAll(closeProseBrowser)
const arbitrary = fc.record({
  unit: fc.constantFrom(...proseUnits),
  targetHeading: fc.boolean(),
  base: fc.double({ min: 12, max: 22, noNaN: true }),
  ratio: fc.double({ min: 1.2, max: 2.5, noNaN: true }),
  leading: fc.double({ min: 0.8, max: 1.9, noNaN: true }),
  heading: fc.double({ min: 0.8, max: 1.6, noNaN: true }),
  gap: fc.double({ min: 0, max: 1.5, noNaN: true }),
  density: fc.double({ min: 0.5, max: 1.5, noNaN: true }),
  above: fc.double({ min: 1, max: 3.5, noNaN: true }),
  below: fc.double({ min: 0, max: 1.2, noNaN: true }),
  bleed: fc.double({ min: 0, max: 4, noNaN: true }),
  terms: fc.integer({ min: 1, max: 4 }),
  token: fc.integer({ min: -3, max: 3 }),
  amount: fc.double({ min: -3, max: 3, noNaN: true }),
  recipe: fc.constantFrom(...proseRecipes),
  font: fc.constantFrom(`inter`, `work-sans`, `bodoni-moda`),
  headingFont: fc.constantFrom(`inter`, `work-sans`, `bodoni-moda`),
  context: fc.constantFrom(`prose` as const, `flow` as const, `stack` as const),
  ancestor: fc.boolean(),
})
const get = (trace: readonly Observation[]) =>
  trace.find((e) => e.checkpoint === `composed`)?.value as
    | ProseResult
    | undefined
// Provider inputs are unadapted native spacing and unscoped browser ex trim floors.
// Everything else follows the authored reference sizes/leading and edge law.
function model(h: ProsePlan, trace: readonly Observation[]) {
  const observed = get(trace)
  return prosePhases(h).map((p, i) =>
    Object.fromEntries(
      ([`radix`, `mui`] as const).map((host) => {
        const raw = observed?.phases?.[i]?.[host],
          nodes = Array.from({ length: p.count }, (_, j) => {
            // The font size is a snapped literal; the line box is leading
            // times the raw calc size.
            const rawSize =
                j === 0 && p.targetHeading ? p.base * p.ratio : p.base,
              size = literalSize(rawSize),
              line =
                rawSize * (j === 0 && p.targetHeading ? p.heading : p.leading),
              cap = (size * 1490) / 2048,
              input = raw?.requests[j],
              // Prose's end edge is open: the last block keeps its gap too
              // (decision by Kyle Mathews, 2026-12-12).
              gap = p.context === `prose` ? p.base * p.gap : 0
            return {
              size,
              line,
              cap,
              first: (line + cap) / 2,
              start: input?.start ?? 0,
              end: input?.end ?? gap,
              // In prose a flow block's box is its reference line box
              // (amended 2026-12-16: decision by Kyle Mathews, GitHub
              // KyleAMathews, flow blocks are reference line boxes); a stack
              // keeps the protected box.
              above: Math.max(
                raw?.trimFloors[j] ?? Number.NaN,
                p.context === `prose`
                  ? (line + cap) / 2
                  : p.above * cap + p.bleed
              ),
              below:
                p.context === `prose`
                  ? Math.max(0, (line - cap) / 2)
                  : p.below * cap + p.bleed,
            }
          })
        let origin = 0
        const baselines = nodes.flatMap((n, j) => {
          // Prose is block flow of reference line boxes: a pair's two margins
          // collapse as in plain CSS (decision by Kyle Mathews, GitHub
          // KyleAMathews, 2026-12-16: an author margin is space between line
          // boxes; this replaces the 2026-12-13 keyed offsets).
          if (p.context === `prose` && j > 0) {
            const end = nodes[j - 1].end,
              start = n.start
            origin -=
              end > 0 && start > 0
                ? Math.min(end, start)
                : end < 0 && start < 0
                  ? Math.max(end, start)
                  : 0
          }
          const first = origin + n.start + n.first
          origin += n.start + 2 * n.line + n.end
          return [first, first + n.line]
        })
        // The root box can't be shorter than 0; in prose the last end
        // margin then collapses out of the open end edge (2026-12-12).
        const trailing =
          p.context === `prose` && nodes.length
            ? nodes[nodes.length - 1].end
            : 0
        return [
          host,
          {
            nodes,
            baselines,
            height: Math.max(0, origin - trailing) + trailing,
          },
        ]
      })
    )
  )
}
const states = [
  `zero`,
  `omitted`,
  `terminal`,
  `updated`,
  `reset`,
  `responsive`,
  `inherited`,
  `signed`,
  `native-order`,
  `default-equal`,
  `target-body`,
  `target-heading`,
  ...proseUnits.map((unit) => `unit-${unit}`),
  `logical-single`,
  `logical-pair`,
  ...[1, 2, 3, 4].map((terms) => `physical-terms-${terms}`),
  `context-prose`,
  `context-flow`,
  `context-stack`,
]
const witness = (h: ProsePlan): ProsePlan => ({
  ...h,
  base: 16,
  ratio: 2,
  leading: 1.25,
  heading: 1.1,
  gap: 1,
  density: 1,
  above: 1.3,
  below: 0.3,
  bleed: 2,
  token: -2,
  amount: -0.5,
  font: `work-sans`,
  headingFont: `bodoni-moda`,
  context: `prose`,
  ancestor: true,
})
oracleProperty({
  id: `integration-native-prose-overrides`,
  owns: [
    `src/typography/typography.ts#Typography.toJSON`,
    `src/typography/mui.ts#createMuiThemeOptions`,
    `src/typography/reference-layout.ts`,
  ],
  law: {
    statement: `Explicit native spacing replaces each contextual default while reference geometry and protected bounds remain at every checkpoint.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: general spacing rhythm is normalized body font size, independent of line height; list/quote insets use 1.5 rhythms and table padding uses 1 rhythm inline and .75 vertically. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: explicit native margins override engine defaults, including zero; terminal cleanup removes only implicit gaps and profile correction stays separate. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-16 (superseding the 2026-12-13 keyed offsets and end-only author space): flow blocks are reference line boxes with the engine's offsets in their padding; an author margin, top or bottom, any value including 0, is space between line boxes, collapsed in block flow and summed in flex/grid; a stack (.type-flow, native stacks) keeps the protected box. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-13: flow spacing applies at any depth inside .typography; list, quote, dd and table internals keep their own nested rules; each parent's first and last children are judged, and edges pass through unpadded parents as plain CSS does.`,
    limits: `Bounded finite token/numeric/length margin requests and native responsive schedules in two-line blocks, loaded Inter/Work Sans/Bodoni; auto, percentage margins, CSS-wide values, arbitrary nested sx selectors and external overrides excluded. .2px/block DOM rounding, .1px protection.`,
  },
  histories: {
    arbitrary,
    runs: 25,
    fixedSeeds: [20261122],
    bases: 1,
    states,
    constructed: [
      ...([`prose`, `flow`, `stack`] as const).flatMap((context) =>
        [false, true].flatMap((targetHeading) =>
          proseRecipes.map((recipe) => ({
            name: `native ${recipe}${context === `prose` ? `` : ` ${context}`}${targetHeading ? `` : ` body`}`,
            enters: [
              `zero`,
              `omitted`,
              `terminal`,
              `updated`,
              `reset`,
              `inherited`,
              `context-${context}`,
              targetHeading ? `target-heading` : `target-body`,
              ...([
                `end`,
                `start`,
                `both`,
                `all`,
                `mixed`,
                `length`,
                `logical`,
                `logical-block`,
                `array`,
                `callback`,
                `gutter`,
                `shorthand`,
              ].includes(recipe)
                ? [`signed`]
                : []),
              ...(recipe === `responsive` || recipe === `late`
                ? [`responsive`]
                : []),
              ...(recipe === `mixed` || recipe === `array`
                ? [`native-order`]
                : []),
              ...(recipe === `default-equal` ? [`default-equal`] : []),
            ],
            build: (h: ProsePlan) => ({
              ...witness(h),
              recipe,
              context,
              targetHeading,
              terms: recipe === `logical-block` ? 2 : h.terms,
            }),
          }))
        )
      ),
      ...[1, 2].map((terms) => ({
        name: `logical terms ${terms}`,
        enters: [terms === 1 ? `logical-single` : `logical-pair`],
        build: (h: ProsePlan) => ({
          ...witness(h),
          recipe: `logical-block` as const,
          terms,
        }),
      })),
      ...[1, 2, 3, 4].map((terms) => ({
        name: `physical terms ${terms}`,
        enters: [`physical-terms-${terms}`],
        build: (h: ProsePlan) => ({
          ...witness(h),
          recipe: `shorthand` as const,
          terms,
        }),
      })),
      ...proseUnits.map((unit) => ({
        name: `native unit ${unit}`,
        enters: [`unit-${unit}`],
        build: (h: ProsePlan) => ({
          ...witness(h),
          unit,
          recipe: `length` as const,
        }),
      })),
    ],
  },
  model,
  reached: (h, trace) => {
    const o = get(trace),
      phases = prosePhases(h)
    if (!o?.ok || o.phases.length !== phases.length) return []
    const requests = o.phases.flatMap((p) =>
      [p.radix, p.mui].flatMap((b) => b.requests)
    )
    return [
      `context-${h.context}`,
      ...(h.recipe === `logical-block`
        ? [h.terms === 1 ? `logical-single` : `logical-pair`]
        : []),
      ...(h.recipe === `shorthand` ? [`physical-terms-${h.terms}`] : []),
      ...(h.recipe === `length` ? [`unit-${h.unit}`] : []),
      h.targetHeading ? `target-heading` : `target-body`,
      ...(requests.some((v) => v.start === 0 || v.end === 0) ? [`zero`] : []),
      ...(o.phases[3].radix.requests.every(
        (v) => v.start === null && v.end === null
      ) &&
      o.phases[3].mui.requests.every((v) => v.start === null && v.end === null)
        ? [`omitted`, `reset`]
        : []),
      ...(o.phases[0].radix.requests.length === 1 &&
      o.phases[1].radix.requests.length === 3
        ? [`terminal`]
        : []),
      ...(o.phases[2].radix.sizes[1] > h.base ? [`updated`] : []),
      ...(h.ancestor ? [`inherited`] : []),
      ...(requests.some((v) => (v.start ?? 0) < 0 || (v.end ?? 0) < 0)
        ? [`signed`]
        : []),
      ...(h.recipe === `responsive` || h.recipe === `late`
        ? [`responsive`]
        : []),
      ...(h.recipe === `mixed` || h.recipe === `array` ? [`native-order`] : []),
      ...(h.recipe === `default-equal` ? [`default-equal`] : []),
    ]
  },
  driver: async (h, observe) => observe(`composed`, await renderProse(h)),
  check: (h, trace, expected) => {
    const o = get(trace),
      fail = (s: string) => violation(`composed`, s, `native spacing priority`)
    if (!o?.ok || o.errors.length)
      return fail(`native mount failed ${JSON.stringify(o)}`)
    if (
      o.phases.length !== 7 ||
      o.phases.some(
        (p, i) => p.width !== [519, 520, 521, 599, 600, 601, 519][i]
      )
    )
      return fail(`checkpoint count/viewport differs`)
    for (let i = 0; i < 7; i++)
      for (const host of [`radix`, `mui`] as const) {
        const actual = o.phases[i][host],
          m = expected[i][host] as {
            nodes: {
              size: number
              line: number
              above: number
              below: number
              start: number
              end: number
            }[]
            baselines: number[]
            height: number
          },
          p = prosePhases(h)[i]
        if (
          !actual ||
          actual.requests.length !== p.count ||
          actual.trimFloors.length !== p.count ||
          actual.baselines.length !== 2 * p.count
        )
          return fail(`missing native/provider observations`)
        if (actual.trimFloors.some((c) => !Number.isFinite(c) || c <= 0))
          return fail(`invalid independent trim floors`)
        const near = (a: number, b: number, t = 0.2 * p.count) =>
          Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= t
        if (!near(actual.height, m.height))
          return fail(
            `${host} phase${i} height ${actual.height} != ${m.height}`
          )
        // Layout-agnostic flow (decision by Kyle Mathews, 2026-12-13): without
        // an author top margin or a negative author end margin (plain CSS:
        // either collapses with the neighbour's same-signed margin in block
        // flow and adds in flex/grid), a flex column and a grid place text
        // where block flow does, within one layout unit.
        if (
          p.context === `prose` &&
          actual.requests.every(
            (r, j) => (j === 0 || !r.start) && !((r.end ?? 0) < 0)
          )
        )
          for (const [kind, ys] of Object.entries(actual.containers ?? {})) {
            if (!ys) continue
            if (ys.length !== actual.baselines.length)
              return fail(`${host} phase${i} ${kind} baseline count differs`)
            for (let j = 0; j < ys.length; j++)
              if (Math.abs(ys[j] - actual.baselines[j]) > 1 / 60 + 1e-6)
                return fail(
                  `${host} phase${i} ${kind} baseline${j} ${ys[j]} vs block flow ${actual.baselines[j]}`
                )
          }
        for (let j = 0; j < m.baselines.length; j++)
          if (!near(actual.baselines[j], m.baselines[j]))
            return fail(
              `${host} phase${i} baseline${j} ${actual.baselines[j]} != ${m.baselines[j]}`
            )
        for (let j = 0; j < p.count; j++)
          if (
            !near(actual.sizes[j], m.nodes[j].size, 0.01) ||
            !near(actual.lines[j], m.nodes[j].line, 0.01) ||
            !near(actual.bounds[j].above, m.nodes[j].above, 0.1) ||
            !near(actual.bounds[j].below, m.nodes[j].below, 0.1)
          )
            return fail(
              `${host} phase${i} node${j} reference/protection differs`
            )
        // A second formulation validates the independent native provider at
        // scalar endpoints; more complex aliases retain native CSS precedence.
        const input = actual.requests[0],
          native =
            host === `mui`
              ? (p.amount * p.base * p.density) / 2
              : (Math.sign(p.token) *
                  [0, 4, 8, 12][Math.abs(p.token)] *
                  p.base *
                  p.density) /
                16
        const scalar =
          p.recipe === `zero`
            ? 0
            : p.recipe === `end`
              ? native
              : p.recipe === `length` && p.unit === `px`
                ? p.amount * 7
                : p.recipe === `default-equal`
                  ? h.base * h.gap
                  : undefined
        if (
          scalar !== undefined &&
          !near(input.end ?? Number.NaN, scalar, 0.05)
        )
          return fail(`raw ${host} scalar receiving premise differs`)
        if (
          p.recipe === `omitted` &&
          (input.start !== null || input.end !== null)
        )
          return fail(`raw omitted request acquired a margin`)
      }
    return pass
  },
  calibrations: [
    {
      // One same-signed pair: block flow collapses it, a flex column adds it.
      name: `same-signed pair collapses in block flow`,
      law: `native spacing priority`,
      history: { constructed: `native zero` },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = e.value as ProseResult
          if (!o?.phases) return e
          return {
            ...e,
            value: {
              ...o,
              phases: o.phases.map((p) => ({
                ...p,
                radix: p.radix?.containers?.flex
                  ? {
                      ...p.radix,
                      containers: {
                        ...p.radix.containers,
                        flex: p.radix.containers.flex.map((y, j) =>
                          j >= 2 ? y + 1.5 : y
                        ),
                      },
                    }
                  : p.radix,
              })),
            },
          }
        }),
    },
    {
      name: `add default to explicit zero`,
      law: `native spacing priority`,
      history: { constructed: `native zero` },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = e.value as ProseResult
          return {
            ...e,
            value: {
              ...o,
              phases: o.phases.map((p, i) =>
                i === 2
                  ? {
                      ...p,
                      radix: {
                        ...p.radix,
                        baselines: p.radix.baselines.map((b, j) =>
                          j < 2 ? b : b + 10
                        ),
                      },
                    }
                  : p
              ),
            },
          }
        }),
    },
    {
      name: `erase terminal explicit end`,
      law: `native spacing priority`,
      history: { constructed: `native end` },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = e.value as ProseResult
          return {
            ...e,
            value: {
              ...o,
              phases: o.phases.map((p, i) =>
                i === 0
                  ? { ...p, mui: { ...p.mui, height: p.mui.height + 10 } }
                  : p
              ),
            },
          }
        }),
    },
    {
      name: `drop profile correction`,
      law: `native spacing priority`,
      history: { constructed: `native omitted` },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = e.value as ProseResult
          return {
            ...e,
            value: {
              ...o,
              phases: o.phases.map((p, i) =>
                i === 3
                  ? {
                      ...p,
                      mui: {
                        ...p.mui,
                        bounds: p.mui.bounds.map((b) => ({
                          ...b,
                          above: b.above + 5,
                        })),
                      },
                    }
                  : p
              ),
            },
          }
        }),
    },
  ],
})
