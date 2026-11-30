/**
 * The MCP snapshot boundary preserves authored responsive/paragraph recipes and
 * rejects malformed or contradictory recipes. This extends the existing exact
 * project-data handoff, checked at parseTypographyProject return/error.
 *
 * ```ts
 * parseTypographyProject({config:{paragraphSeparation:{mode:'indent',indent:{basis:'body',value:1.5}}}})
 * // → the same authored data, without defaults
 * parseTypographyProject({config:{responsive:{breakpoints:[{minWidth:600,options:{baseFontSize:'18px'}}]}}})
 * // → complete schedule remains available to inspection/preview
 * ```
 * A schema that accepts scalar settings but drops or rejects recipe fields is a
 * different engine API. For every supported recipe snapshot, the parser retains
 * all authored values without mutation; malformed values fail with an actionable
 * path. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: expose the same
 * approved responsive/paragraph model through agent tools and DevTools.
 *
 * The model reads valid/invalid input plans. The driver calls the actual parser
 * with root/context recipes and observes independent input copies. Quantity
 * basis, empty/multiple schedules and both query targets vary. Finite JSON
 * boundary; browser layout and arbitrary hostile JS objects are not claimed.
 */
import { isDeepStrictEqual } from "node:util"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { parseTypographyProject } from "../mcp/src/schema"
const cases = [
  ...[`body`, `role`, `rhythm`, `px`].flatMap((basis) =>
    [false, true].map((container) => ({
      kind: `valid`,
      config: {
        paragraphSeparation: { mode: `indent`, indent: { basis, value: 1.5 } },
        responsive: {
          ...(container ? { container: `article` } : {}),
          breakpoints: [
            {
              minWidth: 600.25,
              options: {
                baseFontSize: `18px`,
                paragraphSeparation: { mode: `gap` },
              },
            },
          ],
        },
        contexts: {
          article: {
            responsive: { breakpoints: [] },
            paragraphSeparation: { mode: `gap` },
          },
        },
      },
    }))
  ),
  { kind: `valid`, config: { responsive: { breakpoints: [] } } },
  ...[
    {
      paragraphSeparation: { mode: `gap`, indent: { basis: `body`, value: 1 } },
    },
    {
      paragraphSeparation: {
        mode: `indent`,
        indent: { basis: `font`, value: 1 },
      },
    },
    {
      paragraphSeparation: {
        mode: `indent`,
        indent: { basis: `body`, value: -1 },
      },
    },
    { responsive: { container: `none`, breakpoints: [] } },
    { responsive: { container: `a b`, breakpoints: [] } },
    { responsive: { breakpoints: [{ minWidth: -1, options: {} }] } },
    {
      responsive: {
        breakpoints: [{ minWidth: 600, options: { baseFontSize: `0px` } }],
      },
    },
    {
      responsive: {
        breakpoints: [{ minWidth: 600, options: { arbitrary: `css` } }],
      },
    },
    {
      responsive: {
        breakpoints: [
          { minWidth: 600, options: { responsive: { breakpoints: [] } } },
        ],
      },
    },
  ].map((config) => ({ kind: `invalid`, config })),
]
oracleProperty({
  id: `recipe-project-schema`,
  owns: [`mcp/src/schema.ts#parseTypographyProject`],
  law: {
    statement: `For every supported recipe project, parsing preserves complete authored JSON without mutation; contradictory or malformed recipe fields produce a validation error with a path.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: the same responsive/paragraph model is available to agents; existing strict complete-project-data handoff.`,
    limits: `Finite valid and malformed JSON recipe families; proxies and general JS objects, sizing math and browser verification separate.`,
  },
  histories: { enumerated: cases, states: [`valid`, `invalid`] },
  reached: (h) => [h.kind],
  model: (h) => ({ valid: h.kind === `valid`, expected: { config: h.config } }),
  driver: (h, observe) => {
    const input = { config: structuredClone(h.config) },
      before = structuredClone(input)
    try {
      const value = parseTypographyProject(input)
      observe(`parse`, { returned: true, value, before, after: input })
    } catch (e) {
      observe(`parse`, {
        returned: false,
        issues: (e as { issues?: unknown[] }).issues,
        before,
        after: input,
      })
    }
  },
  check: (_h, trace, m) => {
    const r = trace[0]?.value as {
        returned: boolean
        value: unknown
        issues?: { path: unknown[] }[]
        before: unknown
        after: unknown
      },
      fail = (s: string) => violation(`parse`, s, `recipe data`)
    if (!r || JSON.stringify(r.before) !== JSON.stringify(r.after))
      return fail(`input mutation`)
    if (r.returned !== m.valid) return fail(`validation:${JSON.stringify(r)}`)
    if (m.valid && !isDeepStrictEqual(r.value, m.expected))
      return fail(`lost data`)
    if (!m.valid && !r.issues?.some((i) => i.path.length))
      return fail(`missing diagnostic path`)
    return pass
  },
  calibrations: [
    {
      name: `recipe dropped`,
      law: `recipe data`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: { ...(t.value as object), value: { config: {} } },
        })),
    },
  ],
})

// Inspection reports each authored query's resolved theme, rather than implying
// that base diagnostics describe every responsive font/role/evidence branch.
import { inspectTypographyProject } from "../src/typography/project-inspection"
oracleProperty({
  id: `recipe-project-inspection`,
  owns: [`src/typography/project-inspection.ts#inspectTypographyProject`],
  law: {
    statement: `For every supplied responsive project, inspection exposes each resolved query snapshot with its own theme facts while retaining the base/context reports and original input.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: agents use the same responsive model and evidence; existing read-only project inspection contract.`,
    limits: `Finite valid recipes from the schema receiver; one18px query and an empty context schedule, no live browser attestation.`,
  },
  histories: {
    enumerated: cases.filter((h) => h.kind === `valid`),
    states: [`scheduled`, `empty`],
  },
  reached: (h) => [
    (h.config as { responsive?: { breakpoints: unknown[] } }).responsive
      ?.breakpoints.length
      ? `scheduled`
      : `empty`,
  ],
  model: (h) => ({
    scheduled: Boolean(
      (h.config as { responsive?: { breakpoints: unknown[] } }).responsive
        ?.breakpoints.length
    ),
    container: (h.config as { responsive?: { container?: string } }).responsive
      ?.container,
  }),
  driver: (h, observe) => {
    const input = { config: structuredClone(h.config) }
    observe(`inspection`, inspectTypographyProject(input as never))
  },
  check: (_h, trace, m) => {
    const r = trace[0]?.value as {
        theme: {
          responsive?: {
            query: string
            theme: {
              options: { baseFontSize: string }
              tokens: { fontSize: number }[]
            }
          }[]
        }
      },
      fail = (s: string) => violation(`inspection`, s, `query snapshots`)
    if (!m.scheduled)
      return r.theme.responsive === undefined
        ? pass
        : fail(`unexpected schedule`)
    const p = r.theme.responsive?.[0]
    return r.theme.responsive?.length === 1 &&
      p?.query ===
        `${m.container ? `@container ` + m.container : `@media`} (min-width: 600.25px)` &&
      p.theme.options.baseFontSize === `18px` &&
      p.theme.tokens[2].fontSize === 18
      ? pass
      : fail(`missing query facts`)
  },
  calibrations: [
    {
      name: `query snapshot dropped`,
      law: `query snapshots`,
      history: { enumerated: 0 },
      corrupt: (trace) => trace.map((t) => ({ ...t, value: { theme: {} } })),
    },
  ],
})
