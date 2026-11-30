/**
 * Responsive recipes select cumulative authored options at every minimum-width
 * boundary without consulting the DOM. This owns Typography.atWidth and its
 * emitted viewport/named-container schedules, including context selection.
 *
 * ```ts
 * new Typography({baseFontSize:'16px', responsive:{breakpoints:[
 *   {minWidth:600,options:{baseFontSize:'18px'}},
 *   {minWidth:900,options:{scaleRatio:1.5}}]}}).atWidth(900)
 * // → body18px, step-one27px; the first patch remains active
 * theme.toString() // → all query branches, usable during SSR
 * ```
 * Resolving each breakpoint against the initial theme loses earlier patches.
 * For every valid recipe width, all patches whose minimum is at most that width
 * apply in ascending order before dependent defaults, roles, leading and rhythm
 * resolve. For every emitted recipe, CSS includes all sorted minimum queries,
 * using the named container only when requested; scalar options exclude config.
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: mobile-first
 * cumulative viewport/named-container SSR recipes recompute roles and spacing.
 *
 * The independent model chooses each field's last eligible authored value.
 * Histories vary size, ratio, leading, code defaults, context and target; every
 * threshold is observed below/equal/above and on return to the smaller width.
 * The driver calls public helpers and records CSS; no document is installed.
 * Browser/native component receiving checks the CSS query result separately.
 * Finite positive pixel schedules; malformed config and fluid interpolation are
 * separate boundaries. Helpers on the original theme describe its base state.
 */
import fc from "fast-check"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { Typography } from "../src/typography"
const arbitrary = fc.record({
  base: fc.integer({ min: 48, max: 88 }),
  larger: fc.integer({ min: 60, max: 104 }),
  ratio: fc.integer({ min: 12, max: 24 }),
  leading: fc.integer({ min: 10, max: 18 }),
  heading: fc.integer({ min: 9, max: 14 }),
  threshold: fc.integer({ min: 300, max: 700 }),
  distance: fc.integer({ min: 50, max: 300 }),
  count: fc.integer({ min: 0, max: 2 }),
  container: fc.boolean(),
  context: fc.boolean(),
  explicitCode: fc.boolean(),
})
type H = typeof arbitrary extends fc.Arbitrary<infer H> ? H : never
const base: H = {
  base: 64,
  larger: 72,
  ratio: 15,
  leading: 15,
  heading: 11,
  threshold: 600,
  distance: 300,
  count: 2,
  container: false,
  context: false,
  explicitCode: false,
}
const histories = {
  arbitrary,
  runs: 35,
  fixedSeeds: [20261124],
  states: [
    `empty`,
    `one`,
    `cumulative`,
    `viewport`,
    `container`,
    `context`,
    `dependent-code`,
    `explicit-code`,
  ],
  constructed: [
    ...[0, 1, 2].map((count) => ({
      name: `schedule-${count}`,
      enters: [[`empty`, `one`, `cumulative`][count]],
      build: () => ({ ...base, count }),
    })),
    ...[false, true].map((container) => ({
      name: `target-${container}`,
      enters: [container ? `container` : `viewport`],
      build: () => ({ ...base, container }),
    })),
    {
      name: `named-context`,
      enters: [`context`],
      build: () => ({ ...base, context: true }),
    },
    ...[false, true].map((explicitCode) => ({
      name: `code-${explicitCode}`,
      enters: [explicitCode ? `explicit-code` : `dependent-code`],
      build: () => ({ ...base, explicitCode }),
    })),
  ],
}
const reached = (h: H) => [
  [`empty`, `one`, `cumulative`][h.count],
  h.container ? `container` : `viewport`,
  h.explicitCode ? `explicit-code` : `dependent-code`,
  ...(h.context ? [`context`] : []),
]
const widths = (h: H) => {
  const a = h.threshold + 0.25,
    b = a + h.distance
  return [a - 0.25, a, a + 0.25, b - 0.25, b, b + 0.25, a - 0.25]
}
function model(h: H) {
  const a = h.threshold + 0.25,
    b = a + h.distance
  return widths(h).map((width) => {
    const body = (h.count > 0 && width >= a ? h.larger : h.base) / 4
    const ratio = h.count > 1 && width >= b ? h.ratio / 10 : 2
    return {
      body,
      heading: body * ratio,
      line: (body * h.leading) / 10,
      headingLine: (body * ratio * h.heading) / 10,
      rhythm: body,
      code: h.explicitCode ? 13 : body * 0.85,
    }
  })
}
function driver(h: H, observe: (checkpoint: string, value: unknown) => void) {
  try {
    const responsive = {
      ...(h.container ? { container: `article` } : {}),
      breakpoints: [
        {
          minWidth: h.threshold + 0.25,
          options: { baseFontSize: `${h.larger / 4}px` },
        },
        {
          minWidth: h.threshold + 0.25 + h.distance,
          options: { scaleRatio: h.ratio / 10 },
        },
      ].slice(0, h.count),
    }
    const options = {
      baseFontSize: `${h.base / 4}px`,
      baseLineHeight: h.leading / 10,
      headerLineHeight: h.heading / 10,
      ...(h.explicitCode ? { codeBlockFontSize: `13px` } : {}),
      responsive,
    }
    const theme0 = new Typography(
      (h.context
        ? { ...options, contexts: { reading: { title: `Reading` } } }
        : options) as never
    )
    const theme = h.context ? theme0.context(`reading`) : theme0
    const snapshots = widths(h).map((w) => {
      const t = (
        theme as unknown as { atWidth: (w: number) => Typography }
      ).atWidth(w)
      return {
        body: t.tokens[2].fontSize,
        heading: t.tokens[6].fontSize,
        line: t.tokens[2].bodyLineHeight,
        headingLine: t.tokens[6].headingLineHeight,
        rhythm: parseFloat(t.rhythm()),
        code: parseFloat(t.options.codeBlockFontSize),
      }
    })
    observe(`responsive`, {
      snapshots,
      css: theme.toString(),
      options: theme.options,
    })
  } catch (e) {
    observe(`responsive`, { error: String(e) })
  }
}
for (const law of [`cumulative selection`, `SSR schedule`] as const)
  oracleProperty({
    id: `responsive-${law.replaceAll(` `, `-`)}`,
    owns: [
      `src/typography/responsive.ts`,
      `src/typography/typography.ts#Typography.atWidth`,
      `src/typography/typography.ts#Typography.toString`,
    ],
    law: {
      statement:
        law === `cumulative selection`
          ? `For every valid recipe and width, cumulative eligible patches resolve all dependent theme measures before helpers return.`
          : `For every recipe, SSR emits every minimum-width branch in ascending order using its viewport or named container, and config keys never become scalar options.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: approved cumulative viewport/named-container SSR recipes with coordinated role/leading/spacing.`,
      limits: `Finite positive px schedules, two patches, numeric leading, code default and selected context; actual CSS and component receiving separate.`,
    },
    histories,
    reached,
    model,
    driver,
    check: (h, trace, m) => {
      const r = trace[0]?.value as {
          error?: string
          snapshots: ReturnType<typeof model>
          css: string
          options: Record<string, unknown>
        },
        fail = (s: string) => violation(`responsive`, s, law)
      if (!r || r.error) return fail(`acquisition:${r?.error}`)
      if (law === `cumulative selection`) {
        for (let i = 0; i < m.length; i++)
          for (const key of Object.keys(m[i]) as (keyof (typeof m)[number])[])
            if (
              !Number.isFinite(r.snapshots[i]?.[key]) ||
              Math.abs(r.snapshots[i][key] - m[i][key]) > 1e-9
            )
              return fail(`${i}/${key}:${r.snapshots[i][key]} != ${m[i][key]}`)
      } else {
        const thresholds = [
          h.threshold + 0.25,
          h.threshold + 0.25 + h.distance,
        ].slice(0, h.count)
        const queries = thresholds.map(
          (w) =>
            `${h.container ? `@container article` : `@media`} (min-width: ${w}px)`
        )
        let last = -1
        for (const query of queries) {
          const i = r.css.indexOf(query)
          if (i <= last) return fail(`missing/unordered query:${query}`)
          last = i
        }
        if (`responsive` in r.options || `contexts` in r.options)
          return fail(`configuration leaked into scalar options`)
      }
      return pass
    },
    calibrations: [
      {
        name: `wrong ${law}`,
        law,
        history: { constructed: `schedule-2` },
        corrupt: (trace) =>
          trace.map((t) => {
            const v = structuredClone(t.value) as {
              snapshots: ReturnType<typeof model>
              css: string
            }
            if (law === `cumulative selection`) v.snapshots[4].body += 2
            else v.css = ``
            return { ...t, value: v }
          }),
      },
    ],
  })
