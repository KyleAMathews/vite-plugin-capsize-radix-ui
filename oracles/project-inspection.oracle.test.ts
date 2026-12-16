/**
 * Read-only project inspection forwards the engine's public theme data and
 * evidence without changing supplied configuration or measurements. A preview
 * reports a complete proposed configuration separately from the current one.
 * It owns inspectTypographyProject and previewTypographyProject at return.
 *
 * ```ts
 * inspectTypographyProject(project) // → current public theme/context facts and missing-evidence diagnostics
 * previewTypographyProject(project, proposedConfig) // → current and proposed reports; project unchanged
 * ```
 * A16px reference table does not verify18px normal leading after a proposed
 * size change. Nor does resolved numeric leading prove that font outlines or
 * glyph envelopes were measured. Each evidence category stays independent.
 * For every valid supplied project, inspection preserves the engine's public
 * values, contexts and provenance; diagnostics reflect each missing category;
 * prepared-input binding status retains exact original/prepared identities and never certifies paint; every preview preserves current inputs and reports the proposed config using
 * the same supplied measurements, without applying it or fabricating evidence.
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-20/23: agents inspect
 * the same typography model, warnings and possible changes without auto-fixes.
 *
 * The trusted provider is Typography's public options/tokens/status/rhythm and prepared-input binding
 * contract, maintained by its existing oracles. The driver reads that provider
 * separately on independent input copies. The model consumes those recorded
 * provider inputs, never the inspector's output; it predicts the adapter's
 * handoff and missing-category diagnostics. This does not rejudge engine math.
 * Generated histories vary exact/missing/ambiguous faces, reference table gaps,
 * font profiles, recipes, sizes and proposed replacements. Return and input
 * checkpoints are compared, including metadata and original measurement data.
 * Supplied JSON data is not live-browser verification. Glyph envelopes remain
 * unverified in this slice. SDK transport/validation are separate receiving.
 */
import { projectInputSources } from "./input-source-project-inputs"
import fc from "fast-check"
import {
  oracleProperty,
  differs,
  pass,
  type Observation,
} from "@tanstack/oracles"
import { Typography } from "../src/typography"
import type { TypographyConfig, CodeFontAnchor } from "../src/typography"
import {
  inspectTypographyProject,
  previewTypographyProject,
  type TypographyProject,
} from "../src/typography/project-inspection"
import { coreReferenceSizes } from "./reference-provider-model"
const arbitrary = fc.record({
  halfSize: fc.integer({ min: 24, max: 40 }),
  ratio: fc.constantFrom(1.5, 2),
  normal: fc.boolean(),
  reference: fc.constantFrom(`none`, `partial`, `complete`),
  faces: fc.constantFrom(`none`, `complete`, `ambiguous`),
  rejectedInstance: fc.constantFrom(
    `static` as const,
    `variable` as const,
    `collection` as const
  ),
  rejectedWeight: fc.double({ min: -100, max: 1100, noNaN: true }),
  rejectedStyle: fc.constantFrom(`normal` as const, `italic` as const),
  rejectedResource: fc.string({ unit: `binary`, maxLength: 12 }),
  prepared: fc.constantFrom(
    `none` as const,
    `ready` as const,
    `partial` as const,
    `unverified` as const
  ),
  profile: fc.constantFrom(`compact` as const, `extended` as const),
  recipe: fc.constantFrom(`none`, `article`, `__proto__`, `toString`),
  title: fc.string({ minLength: 1, maxLength: 16 }),
  proposal: fc.constantFrom(`size-title`, `replacement`, `reset`),
  proposedFonts: fc.constantFrom(`Body`, `Different`),
  proposedLeading: fc.constantFrom(1.2, 1.6, `normal` as const),
  proposedRatio: fc.constantFrom(1.5, 2),
  proposedProfile: fc.constantFrom(`compact` as const, `extended` as const),
  proposedContexts: fc.constantFrom(`none`, `article`, `__proto__`, `toString`),
})
type History = typeof arbitrary extends fc.Arbitrary<infer H> ? H : never
const profiles = {
  compact: { above: 1.05, below: 0.25, bleed: 0.5 },
  extended: { above: 1.5, below: 0.6, bleed: 1 },
}
function inputs(h: History) {
  const size = h.halfSize / 2
  const config: TypographyConfig = {
    title: h.title,
    baseFontSize: `${size}px`,
    scaleRatio: h.ratio,
    baseLineHeight: h.normal ? `normal` : 1.45,
    headerLineHeight: 1.1,
    bodyFontFamily: [`Body`],
    headerFontFamily: [`Heading`],
    codeFontFamily: [`Mono`],
    profile: profiles[h.profile],
    ...(h.recipe === `none`
      ? {}
      : {
          contexts: Object.fromEntries([
            [
              h.recipe,
              {
                baseFontSize: `${size + 2}px`,
                baseLineHeight: 1.5,
                bodyFontFamily: [`Heading`],
              },
            ],
          ]),
        }),
  }
  // The theme's requested sizes: the nine tokens, then typography.js's h1–h6.
  const sizes = coreReferenceSizes(size, h.ratio)
  const fonts: CodeFontAnchor[] =
    h.faces === `none`
      ? []
      : [`Body`, `Heading`, `Mono`].flatMap((family) =>
          [400, 700].flatMap((weight) =>
            ([`normal`, `italic`] as const).map((style) => ({
              family,
              weight,
              style,
              synthesis: `none` as const,
              resource: `${h.title}/${family}-${weight}-${style}.woff2`,
              capHeight: 700,
              unitsPerEm: 1000,
              xHeight: 500,
              appearance: {
                metric: `latin-prose-ui-v1` as const,
                meanGlyphWidth: 450,
              },
            }))
          )
        )
  if (h.faces === `ambiguous`)
    fonts.push({ ...fonts[0], resource: `duplicate.woff2` })
  const project: TypographyProject = {
    config,
    measurements: {
      fonts,
      inputSources: projectInputSources(fonts, h.prepared, {
        instance: h.rejectedInstance,
        weight: h.rejectedWeight,
        style: h.rejectedStyle,
        resource: h.rejectedResource,
      }),
      ...(h.reference === `none`
        ? {}
        : {
            reference: {
              family: `Inter`,
              context: h.title,
              lineHeights: Object.fromEntries(
                sizes
                  .slice(h.reference === `partial` ? 1 : 0)
                  .map((n) => [String(n), n * 1.25])
              ),
            },
          }),
    },
  }
  // A complete proposal replaces the old config, including omitted contexts.
  const proposed: TypographyConfig =
    h.proposal === `reset`
      ? {}
      : {
          ...(h.proposal === `size-title`
            ? config
            : {
                bodyFontFamily: [h.proposedFonts],
                headerFontFamily: [`${h.proposedFonts} Heading`],
                codeFontFamily: [`${h.proposedFonts} Mono`],
                bodyWeight: 500,
                headerWeight: 600,
                boldWeight: 800,
                baseLineHeight: h.proposedLeading,
                headerLineHeight: 1.05,
                codeBlockFontSize: `13px`,
                codeBlockLineHeight: 1.3,
                scaleRatio: h.proposedRatio,
                blockMarginBottom: 0.6,
                bodyColor: `#123456`,
                headerColor: `#654321`,
                profile: profiles[h.proposedProfile],
                coverage: { sets: [`latin-extended`], samples: [h.title] },
                ...(h.proposedContexts === `none`
                  ? {}
                  : {
                      contexts: Object.fromEntries([
                        [
                          h.proposedContexts,
                          {
                            baseFontSize: `21px`,
                            baseLineHeight: 1.7,
                            bodyFontFamily: [`Context body`],
                          },
                        ],
                      ]),
                    }),
              }),
          title: `${h.title}-proposed`,
          baseFontSize: `${size + 0.5}px`,
        }
  return { project, proposed }
}
// Provider facts are the public input to this adapter contract, not expected
// values captured from the inspector. Engine formula/evidence laws live elsewhere.
const publicFields = [
  `options`,
  `tokens`,
  `referenceStatus`,
  `normalizationStatus`,
  `preparedSourceStatus`,
  `blockSourceStatus`,
  `codeStatus`,
  `inputSourceStatus`,
] as const
function provider(project: TypographyProject) {
  const theme = new Typography(project.config, project.measurements)
  const read = (t: Typography) =>
    Object.fromEntries([
      ...publicFields.map((key) => [key, t[key]]),
      [`rhythm`, t.rhythm()],
    ])
  return structuredClone({
    input: project,
    theme: read(theme),
    contexts: Object.fromEntries(
      Object.keys(project.config.contexts ?? {}).map((name) => [
        name,
        read(theme.context(name)),
      ])
    ),
  })
}
type Provider = ReturnType<typeof provider>
// A table treats each evidence category independently. Coverage requires a glyph
// envelope, which this project format does not supply, even with exact x anchors.
function warnings(p: Provider) {
  return [[null, p.theme], ...Object.entries(p.contexts)].flatMap(
    ([context, report]) => {
      const r = report as {
        referenceStatus: { status: string }
        normalizationStatus: { role: string; status: string }[]
        codeStatus: { status: string }
      }
      const rows = [
        {
          context,
          code: `reference-unverified`,
          missing: r.referenceStatus.status === `unverified`,
        },
        ...r.normalizationStatus.map((n) => ({
          context,
          code: `normalization-unverified`,
          role: n.role,
          missing: n.status === `unverified`,
        })),
        {
          context,
          code: `code-unverified`,
          missing: r.codeStatus.status === `unverified`,
        },
        { context, code: `glyph-envelope-unverified`, missing: true },
      ]
      return rows
        .filter((row) => row.missing)
        .map(({ missing: _missing, ...warning }) => {
          void _missing
          return warning
        })
    }
  )
}
const model = (_h: History, trace: readonly Observation[]) => {
  const p = trace.find((x) => x.checkpoint === `provider`)!.value as {
    current: Provider
    proposed: Provider
  }
  return {
    current: { ...p.current, warnings: warnings(p.current) },
    proposed: { ...p.proposed, warnings: warnings(p.proposed) },
  }
}
const histories = {
  arbitrary,
  runs: 100,
  fixedSeeds: [20261123],
  bases: 1,
  states: [
    `rejected-variable`,
    `rejected-collection`,
    `normal-missing`,
    `prepared-none`,
    `prepared-ready`,
    `prepared-partial`,
    `prepared-unverified`,
    `normal-measured`,
    `partial-reference`,
    `no-faces`,
    `exact-faces`,
    `ambiguous-face`,
    `recipe`,
    `prototype-name`,
    `fractional`,
    `proposal-replacement`,
    `proposal-context-removal`,
    `proposal-context-replacement`,
    `proposal-reset`,
    `proposal-size-title`,
  ],
  constructed: [
    ...([`variable`, `collection`] as const).map((rejectedInstance) => ({
      name: `rejected ${rejectedInstance}`,
      enters: [`rejected-${rejectedInstance}`],
      build: (h: History): History => ({
        ...h,
        faces: `complete`,
        prepared: `unverified`,
        rejectedInstance,
        rejectedWeight: -1,
        rejectedStyle: `italic`,
      }),
    })),
    ...([`none`, `ready`, `partial`, `unverified`] as const).map(
      (prepared) => ({
        name: `prepared ${prepared}`,
        enters: [`prepared-${prepared}`],
        build: (h: History): History => ({
          ...h,
          faces: `complete`,
          prepared,
          recipe: `article`,
          proposal: `replacement`,
          proposedFonts: `Different`,
        }),
      })
    ),
    {
      name: `complete replacement`,
      enters: [`proposal-replacement`],
      build: (h: History): History => ({
        ...h,
        proposal: `replacement`,
        proposedFonts: `Different`,
      }),
    },
    {
      name: `remove contexts`,
      enters: [`proposal-context-removal`],
      build: (h: History): History => ({
        ...h,
        recipe: `article`,
        proposal: `replacement`,
        proposedContexts: `none`,
      }),
    },
    {
      name: `replace contexts`,
      enters: [`proposal-context-replacement`],
      build: (h: History): History => ({
        ...h,
        recipe: `article`,
        proposal: `replacement`,
        proposedContexts: `__proto__`,
      }),
    },
    {
      name: `reset defaults`,
      enters: [`proposal-reset`],
      build: (h: History): History => ({ ...h, proposal: `reset` }),
    },
    {
      name: `size title only`,
      enters: [`proposal-size-title`],
      build: (h: History): History => ({ ...h, proposal: `size-title` }),
    },
    {
      name: `missing normal`,
      enters: [`normal-missing`],
      build: (h: History): History => ({
        ...h,
        normal: true,
        reference: `none`,
      }),
    },
    {
      name: `measured normal`,
      enters: [`normal-measured`],
      build: (h: History): History => ({
        ...h,
        normal: true,
        reference: `complete`,
      }),
    },
    {
      name: `partial table`,
      enters: [`partial-reference`],
      build: (h: History): History => ({
        ...h,
        normal: true,
        reference: `partial`,
      }),
    },
    {
      name: `no exact fonts`,
      enters: [`no-faces`],
      build: (h: History): History => ({ ...h, faces: `none` }),
    },
    {
      name: `exact fonts`,
      enters: [`exact-faces`],
      build: (h: History): History => ({ ...h, faces: `complete` }),
    },
    {
      name: `ambiguous face`,
      enters: [`ambiguous-face`],
      build: (h: History): History => ({ ...h, faces: `ambiguous` }),
    },
    {
      name: `article context`,
      enters: [`recipe`],
      build: (h: History): History => ({ ...h, recipe: `article` }),
    },
    {
      name: `prototype context`,
      enters: [`prototype-name`],
      build: (h: History): History => ({ ...h, recipe: `__proto__` }),
    },
    {
      name: `fractional reference`,
      enters: [`fractional`],
      build: (h: History): History => ({ ...h, halfSize: 33 }),
    },
  ],
}
// ORC004: all observed missing/reference/context examples reconstruct. Each axis
// changes forwarded evidence, warnings or proposed geometry. Range12–20px in .5
// steps, ratio1.5/2, finite12faces; zero size and unknown recipes are not generated.
for (const law of [`handoff`, `diagnostics`, `preview`] as const)
  oracleProperty({
    id: `project-inspection-${law}`,
    owns: [
      `src/typography/project-inspection.ts#inspectTypographyProject`,
      `src/typography/project-inspection.ts#previewTypographyProject`,
    ],
    law: {
      statement: {
        handoff: `For every valid supplied project, inspection forwards the public engine values, contexts and measurement provenance.`,
        diagnostics: `For every supplied project, missing reference, face, code and glyph-envelope evidence remain distinct diagnostic categories.`,
        preview: `For every complete proposed configuration, preview reports current and proposed public facts using the same measurements without applying the change or mutating inputs.`,
      }[law],
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-20/23: read-only agent inspection and possible-change information from the common model; no automatic sizing changes.`,
      limits: `Adapter handoff over trusted public Typography provider; bounded JSON configurations/static anchors, supplied data only, no live-browser or glyph-envelope certification. MCP protocol/validation separately received.`,
    },
    histories,
    model,
    reached: (h) => [
      ...(h.faces !== `none` &&
      h.prepared === `unverified` &&
      h.rejectedInstance !== `static`
        ? [`rejected-${h.rejectedInstance}`]
        : []),
      `prepared-${h.prepared}`,
      ...(h.normal && h.reference === `none` ? [`normal-missing`] : []),
      ...(h.normal && h.reference === `complete` ? [`normal-measured`] : []),
      ...(h.normal && h.reference === `partial` ? [`partial-reference`] : []),
      ...{
        none: [`no-faces`],
        complete: [`exact-faces`],
        ambiguous: [`ambiguous-face`],
      }[h.faces],
      ...(h.recipe === `article` ? [`recipe`] : []),
      ...(h.recipe === `__proto__` ? [`prototype-name`] : []),
      ...(h.halfSize % 2 ? [`fractional`] : []),
      ...(h.proposal === `replacement` && h.proposedFonts === `Different`
        ? [`proposal-replacement`]
        : []),
      ...(h.recipe === `article` &&
      h.proposal === `replacement` &&
      h.proposedContexts === `none`
        ? [`proposal-context-removal`]
        : []),
      ...(h.recipe === `article` &&
      h.proposal === `replacement` &&
      h.proposedContexts === `__proto__`
        ? [`proposal-context-replacement`]
        : []),
      ...(h.proposal === `reset` ? [`proposal-reset`] : []),
      ...(h.proposal === `size-title` ? [`proposal-size-title`] : []),
    ],
    driver: (h, observe) => {
      const { project, proposed } = inputs(h)
      const before = structuredClone({ project, proposed })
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
      } catch (error) {
        observe(`current`, { value: null, error: String(error) })
      }
      try {
        observe(`preview`, {
          value: previewTypographyProject(project, proposed),
          error: null,
        })
      } catch (error) {
        observe(`preview`, { value: null, error: String(error) })
      }
      observe(`inputs`, { before, after: { project, proposed } })
    },
    check: (_h, trace, expected) => {
      const outcome = (point: string) =>
        trace.find((x) => x.checkpoint === point)?.value as
          | { value?: unknown; error?: string | null }
          | undefined
      const current = outcome(`current`),
        preview = outcome(`preview`)
      if (law === `handoff`) {
        const actual = current?.value as Record<string, unknown> | undefined
        return (
          differs(
            `current`,
            law,
            { ...actual, warnings: undefined, error: current?.error },
            { ...expected.current, warnings: undefined, error: null }
          ) ?? pass
        )
      }
      if (law === `diagnostics`) {
        const actual = current?.value as { warnings?: unknown } | undefined
        return (
          differs(
            `current`,
            law,
            actual?.warnings,
            expected.current.warnings
          ) ?? pass
        )
      }
      const actualInput = trace.find((x) => x.checkpoint === `inputs`)
        ?.value as { before?: unknown; after?: unknown } | undefined
      return (
        differs(`preview`, law, preview, { value: expected, error: null }) ??
        differs(`inputs`, law, actualInput?.after, actualInput?.before) ??
        pass
      )
    },
    calibrations: [
      {
        name: `wrong ${law}`,
        law,
        history: { constructed: `missing normal` },
        corrupt: (trace) =>
          trace.map((entry) => {
            if (law === `preview` && entry.checkpoint === `preview`)
              return { ...entry, value: { value: null, error: null } }
            if (entry.checkpoint !== `current`) return entry
            const value = (entry.value as { value: Record<string, unknown> })
              .value
            return {
              ...entry,
              value: {
                value:
                  law === `diagnostics`
                    ? { ...value, warnings: [] }
                    : { ...value, input: null },
                error: null,
              },
            }
          }),
      },
    ],
  })
