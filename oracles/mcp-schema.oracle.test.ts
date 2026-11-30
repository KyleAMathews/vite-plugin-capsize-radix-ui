/**
 * Snapshot validation preserves valid supplied JSON and rejects malformed
 * project values at parseTypographyProject return or its validation error.
 * It owns mcp/src/schema.ts#parseTypographyProject, including own-map validation.
 *
 * ```ts
 * parseTypographyProject({config:{baseFontSize:"1e2px"}}) // → same valid project data
 * parseTypographyProject({config:{contexts:{article:null}}}) // → validation error identifying the context
 * ```
 * A map entry named __proto__ has the same value rules as article. Dropping it
 * loses both evidence and validation. Valid omitted measurements remain omitted.
 * For every supported JSON project, parsing retains its values without mutation;
 * for every malformed field, parsing returns an error with an actionable path.
 * Authority: the common engine complete-config/data handoff and read-only agent
 * inspection decisions by Kyle Mathews (GitHub KyleAMathews),2026-11-20/23;
 * supported JSON format in docs/mcp.md. No defaults are supplied by validation.
 *
 * The pure model reads authored input plans: valid values must round-trip;
 * malformed pixel-string map values retain expected-type information in structured
 * detail or explanatory text, without fixing diagnostic wording. Deliberately
 * wrong field types, nonpositive pixel sizes and invalid map
 * values must fail. Dynamic import errors are observations. This parser driver
 * complements the real SDK oracle, which receives the same schema downstream.
 * Bounded malformed families do not establish arbitrary JS object/proxy handling
 * or every schema mutation; no font arithmetic or browser verification is done.
 */
import fc from "fast-check"
import { oracleProperty, differs, pass } from "@tanstack/oracles"
const kinds = [
  `options`,
  `anchor`,
  `map-null`,
  `map-array`,
  `map-value`,
  `reference-value`,
  `pixels-zero`,
  `pixels-infinite`,
] as const
const fields = [
  `title`,
  `baseFontSize`,
  `baseLineHeight`,
  `headerLineHeight`,
  `scaleRatio`,
  `bodyFontFamily`,
  `headerFontFamily`,
  `codeFontFamily`,
  `codeBlockFontSize`,
  `codeBlockLineHeight`,
  `bodyWeight`,
  `headerWeight`,
  `boldWeight`,
  `bodyColor`,
  `headerColor`,
  `blockMarginBottom`,
  `profile`,
  `coverage`,
] as const
const anchorFields = [
  `family`,
  `weight`,
  `style`,
  `synthesis`,
  `resource`,
  `capHeight`,
  `unitsPerEm`,
  `xHeight`,
] as const
const arbitrary = fc.record({
  kind: fc.constantFrom(...kinds),
  field: fc.constantFrom(...fields),
  anchorField: fc.constantFrom(...anchorFields),
  key: fc.constantFrom(`article`, `__proto__`, `toString`),
  valid: fc.boolean(),
  size: fc.integer({ min: 1, max: 100 }),
  title: fc.string({ maxLength: 12 }),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
function plan(h: H) {
  const project: Record<string, unknown> = {
    config: {
      title: h.title,
      baseFontSize: `${h.size}px`,
      contexts: Object.fromEntries([[h.key, { baseLineHeight: 1.4 }]]),
    },
  }
  let path: (string | number)[] = []
  if (!h.valid) {
    const config = project.config as Record<string, unknown>
    switch (h.kind) {
      case `options`:
        config[h.field] = false
        path = [`config`, h.field]
        break
      case `anchor`: {
        const anchor: Record<string, unknown> = {
          family: `Body`,
          weight: 400,
          style: `normal`,
          synthesis: `none`,
          resource: `font.woff2`,
          capHeight: 700,
          unitsPerEm: 1000,
          xHeight: 500,
        }
        anchor[h.anchorField] = false
        project.measurements = { fonts: [anchor] }
        path = [`measurements`, `fonts`, 0, h.anchorField]
        break
      }
      case `map-null`:
        config.contexts = null
        path = [`config`, `contexts`]
        break
      case `map-array`:
        config.contexts = []
        path = [`config`, `contexts`]
        break
      case `map-value`:
        config.contexts = Object.fromEntries([[h.key, { baseFontSize: false }]])
        path = [`config`, `contexts`, h.key, `baseFontSize`]
        break
      case `reference-value`:
        project.measurements = {
          reference: {
            family: `Inter`,
            context: `test`,
            lineHeights: Object.fromEntries([[h.key, -1]]),
          },
        }
        path = [`measurements`, `reference`, `lineHeights`, h.key]
        break
      case `pixels-zero`:
        config.baseFontSize = `0px`
        path = [`config`, `baseFontSize`]
        break
      case `pixels-infinite`:
        config.baseFontSize = `1e999px`
        path = [`config`, `baseFontSize`]
        break
    }
  }
  return { project, path }
}
const states = [...kinds.map((k) => `invalid-${k}`), `valid`]
const histories = {
  arbitrary,
  runs: 100,
  fixedSeeds: [20261123],
  bases: 1,
  states,
  constructed: [
    {
      name: `valid`,
      enters: [`valid`],
      build: (h: H): H => ({ ...h, valid: true }),
    },
    ...kinds.map((kind) => ({
      name: `invalid-${kind}`,
      enters: [`invalid-${kind}`],
      build: (h: H): H => ({ ...h, kind, valid: false }),
    })),
  ],
}
oracleProperty({
  id: `mcp-schema-json`,
  owns: [`mcp/src/schema.ts#parseTypographyProject`],
  law: {
    statement: `For every supported supplied JSON project validation preserves its values without mutation; malformed fields return validation errors identifying their path.`,
    authority: `Common complete-config/read-only inspection decisions by Kyle Mathews (GitHub KyleAMathews),2026-11-20/23; supported JSON format docs/mcp.md.`,
    limits: `Bounded authored valid projects and malformed type/map/pixel families; JSON object data, no getters/proxies/live browser evidence.`,
  },
  histories,
  model: (h) => {
    const p = plan(h)
    return {
      input: p.project,
      valid: h.valid,
      path: p.path,
      expectedType: !h.valid && h.kind === `map-value` ? `string` : null,
    }
  },
  reached: (h) => [h.valid ? `valid` : `invalid-${h.kind}`],
  driver: async (h, observe) => {
    const { project } = plan(h)
    const before = structuredClone(project)
    try {
      const { parseTypographyProject } = await import(`../mcp/src/schema`)
      observe(`return`, {
        value: parseTypographyProject(project),
        error: null,
        issues: [],
      })
    } catch (error) {
      const e = error as {
        issues?: { path: unknown; message: unknown; expected?: unknown }[]
      }
      observe(`return`, {
        value: null,
        error: String(error),
        issues:
          e.issues?.map((i) => ({
            path: i.path,
            message: i.message,
            ...(i.expected ? { expected: i.expected } : {}),
          })) ?? [],
      })
    }
    observe(`inputs`, { before, after: project })
  },
  check: (_h, trace, expected) => {
    const o = trace.find((t) => t.checkpoint === `return`)?.value as {
      value: unknown
      error: unknown
      issues: { path: unknown; message: unknown; expected?: unknown }[]
    }
    const input = trace.find((t) => t.checkpoint === `inputs`)?.value as {
      before: unknown
      after: unknown
    }
    return (
      (expected.valid
        ? differs(`return`, `json`, o, {
            value: expected.input,
            error: null,
            issues: [],
          })
        : differs(
            `return`,
            `json`,
            !!o?.error &&
              o.issues.some(
                (i) =>
                  JSON.stringify(i.path) === JSON.stringify(expected.path) &&
                  typeof i.message === `string` &&
                  i.message.length > 0 &&
                  (expected.expectedType === null ||
                    i.expected === expected.expectedType ||
                    /expected.*string/i.test(i.message))
              ),
            true
          )) ??
      differs(`inputs`, `json`, input?.after, input?.before) ??
      pass
    )
  },
  calibrations: [
    {
      name: `accept malformed map`,
      law: `json`,
      history: { constructed: `invalid-map-value` },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `return`
            ? { ...t, value: { value: {}, error: null, issues: [] } }
            : t
        ),
    },
  ],
})
