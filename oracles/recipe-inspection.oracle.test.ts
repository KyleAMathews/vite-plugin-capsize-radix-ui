/**
 * Responsive inspection forwards complete public query snapshots and locates
 * each evidence warning at its root/context/query. This owns project inspection
 * and preview at return; it treats Typography's public scalar data as a trusted
 * provider already maintained by the engine oracles.
 *
 * ```ts
 * inspectTypographyProject(project).theme.responsive // → every root query with its public source and role facts
 * inspectTypographyProject(project).contexts.article.responsive // → the selected context's own query schedule
 * previewTypographyProject(project, proposed) // → both complete reports, same supplied evidence; input unchanged
 * ```
 * A warning for an18px body face at600px is not a warning for the16px base or
 * another context. Query identity must accompany the diagnostic as well as the
 * snapshot. For every supplied responsive project, each scalar/query report
 * preserves the public provider's options, tokens, evidence and provenance.
 * For every missing category, diagnostics preserve category, role and its
 * context/query/minimum. For every complete proposal, both reports use the same
 * measurements and no input or active configuration changes.
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: agents use the same
 * approved responsive/paragraph model and warnings; existing read-only complete
 * project and preview decisions remain in force.
 *
 * The driver independently records flat public-provider frames before calling
 * the inspector. The pure model groups those input frames by context/query and
 * applies a missing-category table; it never reads the inspector's results.
 * Histories force independent context schedules, partial normal-reference
 * tables, query-only missing families, prepared identities and full proposals.
 * This is an adapter handoff, not another font-size or shaping model. Controlled
 * metadata is not real-byte verification; live/browser/file/SDK transport is
 * covered separately. JSON sizes12..22px in quarter steps and two query levels
 * are bounded; arbitrary recursive contexts are outside the public config type.
 */
import fc from "fast-check"
import {
  oracleProperty,
  differs,
  pass,
  type Observation,
} from "@tanstack/oracles"
import {
  Typography,
  type TypographyConfig,
  type CodeFontAnchor,
} from "../src/typography"
import {
  inspectTypographyProject,
  previewTypographyProject,
  type TypographyProject,
  type TypographyThemeReport,
} from "../src/typography/project-inspection"
import { projectInputSources } from "./input-source-project-inputs"

const arbitrary = fc.record({
  quarters: fc.integer({ min: 48, max: 88 }),
  contextQuarters: fc.integer({ min: 52, max: 100 }),
  delta: fc.integer({ min: 1, max: 16 }),
  ratio: fc.integer({ min: 13, max: 22 }),
  normal: fc.boolean(),
  reference: fc.constantFrom(`none`, `complete`, `partial`),
  missingFamily: fc.boolean(),
  faces: fc.boolean(),
  container: fc.boolean(),
  contextName: fc.constantFrom(`article`, `__proto__`, `toString`),
  contextSchedule: fc.constantFrom(`inherit`, `own`, `empty`),
  prepared: fc.constantFrom(
    `none` as const,
    `ready` as const,
    `partial` as const,
    `unverified` as const
  ),
  proposal: fc.constantFrom(`copy`, `replace`, `reset`),
  nonce: fc.integer({ min: 0, max: 1000000 }),
})
type H = typeof arbitrary extends fc.Arbitrary<infer H> ? H : never
function inputs(h: H) {
  const size = h.quarters / 4,
    contextSize = h.contextQuarters / 4,
    wide = size + h.delta / 4
  const shared = {
    ...(h.container ? { container: `article` } : {}),
    breakpoints: [
      {
        minWidth: 600.25,
        options: {
          baseFontSize: `${wide}px` as const,
          bodyFontFamily: [h.missingFamily ? `Missing wide` : `Body B`],
          paragraphSeparation: {
            mode: `indent` as const,
            indent: { basis: `body` as const, value: 1.5 },
          },
        },
      },
      {
        minWidth: 900.75,
        options: {
          scaleRatio: h.ratio / 10,
          headerFontFamily: [`Heading B`],
          paragraphSeparation: { mode: `gap` as const },
        },
      },
    ],
  }
  const local: TypographyConfig = {
    baseFontSize: `${contextSize}px`,
    bodyFontFamily: [`Body B`],
    ...(h.contextSchedule === `inherit`
      ? {}
      : {
          responsive: {
            ...(h.container ? { container: `column` } : {}),
            breakpoints:
              h.contextSchedule === `empty`
                ? []
                : [
                    {
                      minWidth: 420.5,
                      options: {
                        baseFontSize: `${contextSize + 2}px`,
                        bodyFontFamily: [
                          h.missingFamily ? `Missing context` : `Body A`,
                        ],
                      },
                    },
                    { minWidth: 820.25, options: { headerLineHeight: 1.25 } },
                  ],
          },
        }),
  }
  const config: TypographyConfig = {
    title: `project-${h.nonce}`,
    baseFontSize: `${size}px`,
    baseLineHeight: h.normal ? `normal` : 1.45,
    headerLineHeight: 1.1,
    bodyFontFamily: [`Body A`],
    headerFontFamily: [`Heading A`],
    codeFontFamily: [`Mono`],
    bodyWeight: 400,
    headerWeight: 700,
    boldWeight: 700,
    responsive: shared,
    contexts: Object.fromEntries([[h.contextName, local]]),
  }
  const fonts: CodeFontAnchor[] = h.faces
    ? [`Body A`, `Body B`, `Heading A`, `Heading B`, `Mono`].flatMap((family) =>
        [400, 700].flatMap((weight) =>
          ([`normal`, `italic`] as const).map((style) => ({
            family,
            weight,
            style,
            synthesis: `none` as const,
            resource: `urn:recipe-review:${h.nonce}:${family}:${weight}:${style}`,
            capHeight: 700,
            xHeight: 500,
            unitsPerEm: 1000,
            appearance: {
              metric: `latin-prose-ui-v1` as const,
              meanGlyphWidth: 450,
            },
          }))
        )
      )
    : []
  const project: TypographyProject = {
    config,
    measurements: {
      fonts,
      inputSources: projectInputSources(fonts, h.prepared, {
        instance: `variable`,
        weight: -1,
        style: `italic`,
        resource: `urn:rejected:${h.nonce}`,
      }),
    },
  }
  if (h.reference !== `none`) {
    const request = new Typography(config)
    const sizes = [
      ...request.getReferenceSizes(),
      ...request.context(h.contextName).getReferenceSizes(),
    ]
    const lineHeights = Object.fromEntries(
      sizes.map((s) => [String(s), s * 1.3])
    )
    if (h.reference === `partial`) {
      delete lineHeights[String(wide)]
      delete lineHeights[String(contextSize + 2)]
    }
    project.measurements!.reference = {
      family: `Inter`,
      context: `controlled-${h.nonce}`,
      lineHeights,
    }
  }
  const proposed: TypographyConfig =
    h.proposal === `reset`
      ? {}
      : h.proposal === `copy`
        ? {
            ...structuredClone(config),
            title: `proposed-${h.nonce}`,
            blockMarginBottom: 0.75,
          }
        : {
            baseFontSize: `${size + 0.5}px`,
            baseLineHeight: h.normal ? `normal` : 1.6,
            bodyFontFamily: [`Missing proposal`],
            responsive: {
              breakpoints: [
                {
                  minWidth: 320.25,
                  options: { baseFontSize: `${size + 3}px` },
                },
              ],
            },
            contexts: Object.fromEntries([
              [
                h.contextName,
                {
                  baseFontSize: `14px`,
                  responsive: {
                    breakpoints: [
                      { minWidth: 500.25, options: { scaleRatio: 1.8 } },
                    ],
                  },
                },
              ],
            ]),
          }
  return { project, proposed }
}
type Facts = Pick<
  TypographyThemeReport,
  | `options`
  | `tokens`
  | `referenceStatus`
  | `normalizationStatus`
  | `preparedSourceStatus`
  | `blockSourceStatus`
  | `codeStatus`
  | `inputSourceStatus`
  | `rhythm`
>
type Frame = {
  context: string | null
  query?: string
  minWidth?: number
  facts: Facts
}
type Provider = { input: TypographyProject; frames: Frame[] }
// Public scalar facts are a controlled provider premise. Grouping and warning
// attribution below remain independent of the inspector's recursive describe.
function provider(project: TypographyProject): Provider {
  const root = new Typography(project.config, project.measurements),
    frames: Frame[] = []
  const read = (t: Typography): Facts => ({
    options: t.options,
    tokens: t.tokens,
    referenceStatus: t.referenceStatus,
    normalizationStatus: t.normalizationStatus,
    preparedSourceStatus: t.preparedSourceStatus,
    blockSourceStatus: t.blockSourceStatus,
    codeStatus: t.codeStatus,
    inputSourceStatus: t.inputSourceStatus,
    rhythm: t.rhythm(),
  })
  for (const context of [null, ...Object.keys(project.config.contexts ?? {})]) {
    const theme = context === null ? root : root.context(context)
    frames.push({ context, facts: read(theme) })
    for (const { query, minWidth, theme: variant } of theme.responsiveVariants)
      frames.push({ context, query, minWidth, facts: read(variant) })
  }
  return structuredClone({ input: project, frames })
}
function report(p: Provider) {
  const describe = (context: string | null) => {
    const base = p.frames.find(
      (f) => f.context === context && f.query === undefined
    )!
    const variants = p.frames
      .filter((f) => f.context === context && f.query !== undefined)
      .map((f) => ({ query: f.query, minWidth: f.minWidth, theme: f.facts }))
    return {
      ...base.facts,
      ...(variants.length ? { responsive: variants } : {}),
    }
  }
  const warnings = p.frames.flatMap((f) => {
    const r = f.facts,
      where = {
        context: f.context,
        ...(f.query === undefined
          ? {}
          : { query: f.query, minWidth: f.minWidth }),
      }
    const rows = [
      {
        code: `reference-unverified`,
        missing: r.referenceStatus.status === `unverified`,
      },
      ...r.normalizationStatus.map((n) => ({
        code: `normalization-unverified`,
        role: n.role,
        missing: n.status === `unverified`,
      })),
      {
        code: `code-unverified`,
        missing: r.codeStatus.status === `unverified`,
      },
      { code: `glyph-envelope-unverified`, missing: true },
    ]
    return rows
      .filter((row) => row.missing)
      .map(({ missing, ...row }) => {
        void missing
        return { ...where, ...row }
      })
  })
  return {
    input: p.input,
    theme: describe(null),
    contexts: Object.fromEntries(
      [
        ...new Set(
          p.frames.flatMap((f) => (f.context === null ? [] : [f.context]))
        ),
      ].map((context) => [context, describe(context)])
    ),
    warnings,
  }
}
const histories = {
  arbitrary,
  runs: 100,
  fixedSeeds: [20261124],
  bases: 1,
  states: [
    `viewport`,
    `container`,
    `context-own`,
    `context-inherit`,
    `context-empty`,
    `query-family-gap`,
    `query-reference-gap`,
    `sources-ready`,
    `sources-partial`,
    `sources-unverified`,
    `sources-none`,
    `proposal-copy`,
    `proposal-replace`,
    `proposal-reset`,
    `prototype-context`,
  ],
  constructed: [
    ...[false, true].map((container) => ({
      name: `target-${container}`,
      enters: [container ? `container` : `viewport`],
      build: (h: H): H => ({ ...h, container }),
    })),
    ...([`own`, `inherit`, `empty`] as const).map((contextSchedule) => ({
      name: `context-${contextSchedule}`,
      enters: [`context-${contextSchedule}`],
      build: (h: H): H => ({ ...h, contextSchedule }),
    })),
    {
      name: `query-family-gap`,
      enters: [`query-family-gap`],
      build: (h: H): H => ({ ...h, faces: true, missingFamily: true }),
    },
    {
      name: `query-reference-gap`,
      enters: [`query-reference-gap`],
      build: (h: H): H => ({
        ...h,
        normal: true,
        reference: `partial`,
        contextSchedule: `own`,
      }),
    },
    ...([`none`, `ready`, `partial`, `unverified`] as const).map(
      (prepared) => ({
        name: `source-${prepared}`,
        enters: [`sources-${prepared}`],
        build: (h: H): H => ({ ...h, faces: true, prepared }),
      })
    ),
    ...([`copy`, `replace`, `reset`] as const).map((proposal) => ({
      name: `proposal-${proposal}`,
      enters: [`proposal-${proposal}`],
      build: (h: H): H => ({ ...h, proposal }),
    })),
    {
      name: `prototype-context`,
      enters: [`prototype-context`],
      build: (h: H): H => ({
        ...h,
        contextName: `__proto__`,
        contextSchedule: `own`,
      }),
    },
  ],
}
const reached = (h: H) => [
  h.container ? `container` : `viewport`,
  `context-${h.contextSchedule}`,
  ...(h.faces || h.prepared === `none` ? [`sources-${h.prepared}`] : []),
  `proposal-${h.proposal}`,
  ...(h.faces && h.missingFamily ? [`query-family-gap`] : []),
  ...(h.normal && h.reference === `partial` && h.contextSchedule === `own`
    ? [`query-reference-gap`]
    : []),
  ...(h.contextName === `__proto__` ? [`prototype-context`] : []),
]
const model = (_h: H, trace: readonly Observation[]) => {
  const p = trace.find((t) => t.checkpoint === `provider`)!.value as {
    current: Provider
    proposed: Provider
  }
  return { current: report(p.current), proposed: report(p.proposed) }
}
for (const law of [`handoff`, `diagnostics`, `preview`] as const)
  oracleProperty({
    id: `recipe-inspection-${law}`,
    owns: [
      `src/typography/project-inspection.ts#inspectTypographyProject`,
      `src/typography/project-inspection.ts#previewTypographyProject`,
    ],
    law: {
      statement: {
        handoff: `For every supplied responsive project, all public root/context/query scalar facts and exact measurement identities are forwarded without loss.`,
        diagnostics: `For every root/context/query evidence gap, the warning retains its category, role and exact query/minimum identity.`,
        preview: `For every complete proposal, inspection reports both full query trees with the same supplied measurements without mutating current inputs.`,
      }[law],
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: the same responsive model and warnings are available to agents; existing read-only complete-project/preview handoff.`,
      limits: `Trusted public Typography scalar provider, supplied JSON metadata, quarter-pixel sizes12..22, two query levels and one selected context. No real font bytes, live browser or SDK/file transport certification.`,
    },
    histories,
    reached,
    model,
    driver: (h, observe) => {
      const { project, proposed } = inputs(h),
        before = structuredClone({ project, proposed })
      observe(`provider`, {
        current: provider(structuredClone(project)),
        proposed: provider({
          ...structuredClone(project),
          config: structuredClone(proposed),
        }),
      })
      try {
        observe(`current`, {
          value: inspectTypographyProject(project),
          error: null,
        })
      } catch (e) {
        observe(`current`, { value: null, error: String(e) })
      }
      try {
        observe(`preview`, {
          value: previewTypographyProject(project, proposed),
          error: null,
        })
      } catch (e) {
        observe(`preview`, { value: null, error: String(e) })
      }
      observe(`inputs`, { before, after: { project, proposed } })
    },
    check: (_h, trace, expected) => {
      const outcome = (point: string) =>
        trace.find((t) => t.checkpoint === point)?.value as
          | { value: Record<string, unknown> | null; error: string | null }
          | undefined
      const current = outcome(`current`)
      if (law === `handoff`)
        return (
          differs(
            `current`,
            law,
            { ...current?.value, warnings: undefined, error: current?.error },
            { ...expected.current, warnings: undefined, error: null }
          ) ?? pass
        )
      if (law === `diagnostics`)
        return (
          differs(
            `current`,
            law,
            { warnings: current?.value?.warnings, error: current?.error },
            { warnings: expected.current.warnings, error: null }
          ) ?? pass
        )
      const inputs = trace.find((t) => t.checkpoint === `inputs`)?.value as {
        before: unknown
        after: unknown
      }
      return (
        differs(`preview`, law, outcome(`preview`), {
          value: expected,
          error: null,
        }) ??
        differs(`inputs`, law, inputs.after, inputs.before) ??
        pass
      )
    },
    calibrations: [
      {
        name: `lost ${law}`,
        law,
        history: { constructed: `query-family-gap` },
        corrupt: (trace) =>
          trace.map((t) => {
            if (law === `preview` && t.checkpoint === `preview`)
              return { ...t, value: { value: null, error: null } }
            if (t.checkpoint !== `current`) return t
            const v = structuredClone(t.value) as {
              value: {
                theme: { responsive?: unknown[] }
                warnings: { query?: string; minWidth?: number }[]
              }
            }
            if (law === `handoff`) delete v.value.theme.responsive
            else if (law === `diagnostics`)
              v.value.warnings = v.value.warnings.map(
                ({ query, minWidth, ...warning }) => {
                  void query
                  void minWidth
                  return warning
                }
              )
            return { ...t, value: v }
          }),
      },
    ],
  })
