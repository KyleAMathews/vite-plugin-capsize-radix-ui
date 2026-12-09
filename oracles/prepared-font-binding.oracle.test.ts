/**
 * Prepared source metadata changes the served face/evidence, while Typography
 * keeps authored family names, reference measures and independent recipes.
 * This owns the metadata handoff at constructor/context/width and numeric code
 * results; a separate real-font receiver owns browser selection and paint.
 *
 * new Typography({bodyFontFamily:['Body Face']}, {fonts, preparedSources})
 * // → authored Body Face, final resource and once-only final measurements
 * theme.context('article') // → named recipe with the same source binding
 *
 * The familiar name is not the private registration alias. For every valid
 * supplied source, exact final faces replace its original family evidence;
 * unprovided real faces stay unverified. Explicit oblique evidence follows only
 * its exact normal source resource and remains synthetic. Invalid and duplicate
 * bindings keep ordinary CSS evidence and expose an unverified source record.
 * No binding may mutate a sibling's shared source data or authored settings.
 * Authority: Kyle Mathews (KyleAMathews),2026-11-29 transparent-source plan,
 * existing exact-source/structured-unverified/context and source-code laws.
 *
 * The model is a slot/resource relation over controlled caller data and direct
 * appearance ratios, not production normalization or binding helpers. Fifty
 * histories include missing, subset, duplicate, borrowed and conflicting
 * resources, explicit synthetic slant and lawful shared aliases. Each visits
 * base, root-selected article and both cumulative width snapshots. This checks
 * SSR metadata/numeric geometry, not real files, CSS syntax, loading or paint.
 */
import { Typography } from "../src/typography"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import {
  histories,
  inputs,
  model,
  names,
  scale,
  familyNames,
  genericFamilies,
  type History,
} from "./prepared-font-binding-model"
import type { CodeFontAnchor } from "../src/typography"
import { isDeepStrictEqual } from "node:util"
import {
  inspectTypographyProject,
  previewTypographyProject,
} from "../src/typography/project-inspection"

const config = {
  baseFontSize: `16px` as const,
  baseLineHeight: 1.45,
  headerLineHeight: 1.1,
  bodyFontFamily: [names.body, `Fallback, Serif`, `system-ui`],
  headerFontFamily: [names.heading, `serif`],
  codeFontFamily: [names.code, `monospace`],
  contexts: {
    article: {
      baseFontSize: `19px` as const,
      bodyFontFamily: [names.heading, names.body, `serif`],
    },
  },
  responsive: {
    breakpoints: [
      { minWidth: 640, options: { baseFontSize: `18px` as const } },
      { minWidth: 960, options: { bodyFontFamily: [names.heading, `serif`] } },
    ],
  },
}
const views = [
  { name: `base`, size: 16, body: names.body },
  { name: `article`, size: 19, body: names.heading },
  { name: `width640`, size: 18, body: names.body },
  { name: `width960`, size: 18, body: names.heading },
  { name: `responsive640`, size: 18, body: names.body },
  { name: `responsive960`, size: 18, body: names.heading },
] as const
const near = (a: number, b: number) =>
  Number.isFinite(a) && Math.abs(a - b) <= 1e-8 * Math.max(1, Math.abs(b))
type Reading = {
  unchanged: boolean
  sibling: unknown
  records: {
    name: string
    options: unknown
    authored: unknown
    rhythm: string
    lineHeight: number | null
    normalization: Typography[`normalizationStatus`]
    code: ReturnType<Typography[`codeRole`]>[]
    faces: {
      role: string
      weight: number
      style: string
      anchor: CodeFontAnchor | null
    }[]
    families: {
      body: ReturnType<typeof familyNames>
      heading: ReturnType<typeof familyNames>
      code: ReturnType<typeof familyNames>
    }
    sources?: { sourceFamily: string; status: string; family?: string }[]
  }[]
}
function selected(
  fonts: CodeFontAnchor[],
  family: string,
  weight: number,
  style: string
) {
  const found = fonts.filter(
    (f) =>
      f.family.toLowerCase() === family.toLowerCase() &&
      f.weight === weight &&
      f.style === style
  )
  const face = found.length === 1 ? found[0] : undefined
  return face?.resource &&
    face.appearance?.metric === `latin-prose-ui-v1` &&
    [
      face.capHeight,
      face.xHeight,
      face.unitsPerEm,
      face.appearance.meanGlyphWidth,
    ].every((v) => Number.isFinite(v) && v > 0) &&
    Number.isFinite(scale(face)) &&
    scale(face) > 0
    ? face
    : undefined
}
for (const law of [`authored`, `evidence`, `code`] as const)
  oracleProperty({
    id: `prepared-font-binding-${law}`,
    owns: [
      `src/typography/typography.ts#Typography.constructor`,
      `src/typography/typography.ts#Typography.context`,
      `src/typography/typography.ts#Typography.snapshot`,
      `src/typography/typography.ts#Typography.fontFamily`,
      `src/typography/typography.ts#Typography.fontFace`,
      `src/typography/prepared-font-family.ts#resolvePreparedFontSources`,
    ],
    law: {
      statement:
        law === `authored`
          ? `Prepared bindings preserve authored settings, body rhythm, leading and sibling source inputs through named contexts and cumulative snapshots.`
          : law === `evidence`
            ? `Valid prepared families select only their exact final resource evidence, expose authored source labels and aliases, and invalid families retain original evidence with unverified diagnostics.`
            : `Inline code uses the selected exact final source/code geometry once, preserving explicit synthetic lineage and leaving missing real slots unverified.`,
      authority: `Kyle Mathews (GitHub KyleAMathews),2026-11-29 approved transparent binding/demo plan; existing source identity, structured unverified, code0.92, context and SSR measures.`,
      limits: `50 controlled metadata histories, three families,400/700 normal/italic or explicit oblique; six views; no real-file, alias CSS selection or browser paint certificate.`,
    },
    histories: {
      enumerated: histories,
      states: [
        `absent`,
        `bound`,
        `refused`,
        `subset`,
        `synthetic`,
        `shared-alias`,
      ],
    },
    label: (h: History) =>
      `${h.fault}/${h.synthetic}/${h.metric ?? `none`}/${h.reverse ?? false}`,
    model: (h: History) => {
      const input = inputs(h),
        expected = model(input)
      return { input, ...expected }
    },
    reached: (_h, _trace, m) => [
      ...(m.input.preparedSources.length ? [] : [`absent`]),
      ...(m.usable.length ? [`bound`] : []),
      ...(m.input.preparedSources.length !== m.usable.length
        ? [`refused`]
        : []),
      ...(m.usable.some((s) => s.faces.every((f) => f.source.weight === 400))
        ? [`subset`]
        : []),
      ...(m.fonts.some((f) => f.synthesis === `oblique`) ? [`synthetic`] : []),
      ...(m.usable.some((s, i) =>
        m.usable.some((t, j) => i !== j && s.family === t.family)
      )
        ? [`shared-alias`]
        : []),
    ],
    driver: (h, observe) => {
      const context = inputs(h),
        before = structuredClone(context)
      const localConfig = structuredClone(config),
        configBefore = structuredClone(localConfig)
      const plain = new Typography(localConfig, { fonts: context.fonts })
      const sibling = plain.normalizationStatus
      const plainViews = [
        plain,
        plain.context(`article`),
        plain.atWidth(640),
        plain.atWidth(960),
        ...plain.responsiveVariants.map((v) => v.theme),
      ]
      const authored = plainViews.map((snapshot) =>
        structuredClone(snapshot.options)
      )
      const theme = new Typography(localConfig, context)
      const snapshots = [
        theme,
        theme.context(`article`),
        theme.atWidth(640),
        theme.atWidth(960),
        ...theme.responsiveVariants.map((v) => v.theme),
      ]
      observe(`compiled`, {
        unchanged:
          isDeepStrictEqual(before, context) &&
          isDeepStrictEqual(configBefore, localConfig),
        sibling: plain.normalizationStatus,
        records: snapshots.map((snapshot, index) => ({
          name: views[index].name,
          options: snapshot.options,
          authored: authored[index],
          rhythm: snapshot.rhythm(),
          lineHeight: snapshot.tokens[2].bodyLineHeight,
          normalization: snapshot.normalizationStatus,
          code: [400, 700].flatMap((weight) =>
            ([`normal`, `italic`] as const).map((style) =>
              snapshot.codeRole({ weight, style })
            )
          ),
          faces: ([`body`, `heading`, `code`] as const).flatMap((role) =>
            [400, 700].flatMap((weight) =>
              ([`normal`, `italic`] as const).map((style) => ({
                role,
                weight,
                style,
                anchor:
                  typeof Reflect.get(snapshot, `fontFace`) === `function`
                    ? (Reflect.get(snapshot, `fontFace`).call(snapshot, role, {
                        weight,
                        style,
                      }) ?? null)
                    : null,
              }))
            )
          ),
          families: {
            body: familyNames(snapshot.fontFamily()),
            heading: familyNames(snapshot.fontFamily(`heading`)),
            code: familyNames(snapshot.fontFamily(`code`)),
          },
          sources: Reflect.get(snapshot, `preparedSourceStatus`),
        })),
      })
      observe(`sibling`, { before: sibling, after: plain.normalizationStatus })
    },
    check: (_h, trace, m) => {
      const o = trace.find((t) => t.checkpoint === `compiled`)?.value as
        | Reading
        | undefined
      if (!o || o.records.length !== views.length)
        return violation(`compiled`, `Missing view`, law)
      const sibling = trace.find((t) => t.checkpoint === `sibling`)?.value as {
        before: unknown
        after: unknown
      }
      if (
        law === `authored` &&
        (!o.unchanged || !isDeepStrictEqual(sibling.before, sibling.after))
      )
        return violation(`compiled`, `Binding changed shared source data`, law)
      for (const [index, view] of views.entries()) {
        const actual = o.records[index]
        // This preservation relation compares two driver runs; numeric geometry
        // uses only literal reference inputs and the authored recipe.
        if (law === `authored`) {
          if (
            !isDeepStrictEqual(actual.options, actual.authored) ||
            actual.rhythm !== `${view.size}px` ||
            !near(actual.lineHeight!, view.size * 1.45)
          )
            return violation(
              `compiled`,
              `${view.name}: authored geometry/settings changed`,
              law
            )
        }
        if (law === `evidence`) {
          const bodyStack =
            view.name === `article`
              ? [names.heading, names.body, `serif`]
              : view.name.endsWith(`960`)
                ? [names.heading, `serif`]
                : config.bodyFontFamily
          for (const [role, stack] of Object.entries({
            body: bodyStack,
            heading: config.headerFontFamily,
            code: config.codeFontFamily,
          })) {
            const expected = stack.map((family) => {
              const bound = m.usable.find(
                (s) => s.sourceFamily.toLowerCase() === family.toLowerCase()
              )
              const name = (bound?.family ?? family).toLowerCase()
              return { name, generic: !bound && genericFamilies.has(name) }
            })
            if (
              !isDeepStrictEqual(
                actual.families[role as keyof typeof actual.families],
                expected
              )
            )
              return violation(
                `compiled`,
                `${view.name}: resolved family/fallback stack differs`,
                law
              )
          }
          if (actual.faces.length !== 12)
            return violation(`compiled`, `Missing public face queries`, law)
          for (const queried of actual.faces) {
            const family =
              queried.role === `body`
                ? view.body
                : queried.role === `heading`
                  ? names.heading
                  : names.code
            const expected = selected(
              m.fonts,
              family,
              queried.weight,
              queried.style
            )
            if (!isDeepStrictEqual(queried.anchor, expected ?? null))
              return violation(
                `compiled`,
                `${view.name}: public final face query differs`,
                law
              )
          }
          for (const role of actual.normalization) {
            const requested = role.role === `body` ? view.body : names.heading
            if (role.family !== requested)
              return violation(
                `compiled`,
                `Private alias leaked as authored family`,
                law
              )
            for (const face of role.faces) {
              const expected = selected(
                m.fonts,
                requested,
                face.weight,
                face.style
              )
              if (
                face.resource !== (expected?.resource ?? null) ||
                face.status !== (expected ? `ready` : `unverified`)
              )
                return violation(
                  `compiled`,
                  `${view.name}: wrong final resource or missing face`,
                  law
                )
            }
          }
          if (
            !actual.sources ||
            actual.sources.length !== m.input.preparedSources.length
          )
            return violation(
              `compiled`,
              `${view.name}: source diagnostics missing`,
              law
            )
          if (
            JSON.stringify(
              actual.sources.map((s) => s.sourceFamily.toLowerCase()).sort()
            ) !==
            JSON.stringify(
              m.input.preparedSources
                .map((s) => s.sourceFamily.toLowerCase())
                .sort()
            )
          )
            return violation(
              `compiled`,
              `${view.name}: source diagnostic family omitted`,
              law
            )
          for (const source of actual.sources) {
            const bound = m.usable.find(
              (s) =>
                s.sourceFamily.toLowerCase() ===
                source.sourceFamily.toLowerCase()
            )
            if (
              source.status !== (bound ? `ready` : `unverified`) ||
              (bound && source.family !== bound.family)
            )
              return violation(
                `compiled`,
                `${view.name}: source diagnostics disagree`,
                law
              )
          }
        }
        if (law === `code`) {
          if (actual.code.length !== 4)
            return violation(`compiled`, `Missing code readings`, law)
          for (const [i, role] of actual.code.entries()) {
            const weight = i < 2 ? 400 : 700,
              style = i % 2 ? `italic` : `normal`
            // Emphasis keeps the font designer's sizing: the body's upright
            // base face sets the em (decision by Kyle Mathews, GitHub
            // KyleAMathews, 2026-12-08: bold and italic emphasis keeps the
            // font designer's sizing; emphasis inherits the surrounding size,
            // and only each role's base face is normalized).
            const source = selected(m.fonts, view.body, weight, style),
              code = selected(m.fonts, names.code, weight, style),
              base = selected(m.fonts, view.body, 400, `normal`)
            if (!source || !code || !base) {
              if (role.status !== `unverified`)
                return violation(
                  `compiled`,
                  `Missing code/source face certified`,
                  law
                )
              continue
            }
            const physical =
              (view.size *
                0.92 *
                scale(base) *
                (source.xHeight / source.unitsPerEm) *
                code.unitsPerEm) /
              code.xHeight
            if (
              role.status !== `ready` ||
              !near(role.physicalFontSize, physical) ||
              role.source.resource !== source.resource ||
              role.code.resource !== code.resource ||
              role.source.synthesis !== source.synthesis ||
              role.code.synthesis !== code.synthesis
            )
              return violation(
                `compiled`,
                `${view.name}: code normalization/lineage differs`,
                law
              )
          }
        }
      }
      return pass
    },
    calibrations: [
      {
        name: `changed bound observation`,
        law,
        history: { enumerated: 2 },
        corrupt: (trace) =>
          trace.map((t) => {
            if (t.checkpoint !== `compiled`) return t
            const value = structuredClone(t.value) as Reading
            if (law === `authored`) value.unchanged = false
            if (law === `evidence`)
              value.records[0].normalization[0].faces[0].resource = `wrong served file`
            if (law === `code`) value.records[0].code = []
            return { ...t, value }
          }),
      },
    ],
  })

oracleProperty({
  id: `prepared-font-inspection`,
  owns: [`src/typography/project-inspection.ts`],
  law: {
    statement: `Inspection and proposals retain prepared source provenance and expose requested-invalid source warnings for active families without changing authored names.`,
    authority: `Kyle Mathews (GitHub KyleAMathews),2026-11-29 approved transparent binding; existing inspection forwards engine facts and never applies changes.`,
    limits: `Same finite caller metadata and named contexts; no live font loading or browser certificate.`,
  },
  histories: { enumerated: histories, states: [`absent`, `provided`] },
  reached: (h) => [inputs(h).preparedSources.length ? `provided` : `absent`],
  model: (h) => {
    const input = inputs(h)
    return { input, ...model(input) }
  },
  driver: (h, observe) => {
    const project = { config, measurements: inputs(h) }
    observe(`reports`, [
      inspectTypographyProject(project),
      previewTypographyProject(project, { ...config, baseFontSize: `20px` })
        .proposed,
    ])
  },
  check: (_h, trace, m) => {
    const reports = trace[0]?.value as ReturnType<
      typeof inspectTypographyProject
    >[]
    if (!reports || reports.length !== 2)
      return violation(
        `reports`,
        `Missing inspection/proposal`,
        `prepared source inspection`
      )
    const bagEqual = (a: readonly unknown[], b: readonly unknown[]) => {
      if (a.length !== b.length) return false
      const remaining = [...b]
      return a.every((item) => {
        const at = remaining.findIndex((other) =>
          isDeepStrictEqual(item, other)
        )
        if (at < 0) return false
        remaining.splice(at, 1)
        return true
      })
    }
    const sourceFactsMatch = (sources: Typography[`preparedSourceStatus`]) => {
      if (!sources || sources.length !== m.input.preparedSources.length)
        return false
      const remaining = [...sources]
      return m.input.preparedSources.every((requested) => {
        const ready = m.usable.includes(requested as (typeof m.usable)[number])
        const at = remaining.findIndex((actual) => {
          if (actual.sourceFamily !== requested.sourceFamily) return false
          if (ready && requested.status === `ready`)
            return (
              actual.status === `ready` &&
              actual.family === requested.family &&
              bagEqual(actual.faces, requested.faces)
            )
          const identities =
            requested.status === `ready`
              ? requested.faces.map((face) => face.source)
              : requested.requested
          return (
            actual.status === `unverified` &&
            typeof actual.reason === `string` &&
            actual.reason.length > 0 &&
            (requested.status === `ready` ||
              actual.reason === requested.reason) &&
            bagEqual(actual.requested, identities)
          )
        })
        if (at < 0) return false
        remaining.splice(at, 1)
        return true
      })
    }
    for (const report of reports) {
      // Both root and named recipe retain the complete source facts. Each
      // independently inherited responsive report receives the same metadata.
      for (const [scope, body] of [
        [report.theme, names.body],
        [report.contexts.article, names.heading],
      ] as const) {
        if (
          !scope ||
          scope.options.bodyFontFamily[0] !== body ||
          !sourceFactsMatch(scope.preparedSourceStatus)
        )
          return violation(
            `reports`,
            `Inspection lost authored name or source facts`,
            `prepared source inspection`
          )
        if (scope.responsive?.length !== 2)
          return violation(
            `reports`,
            `Inspection lost responsive source scopes`,
            `prepared source inspection`
          )
        for (const [i, width] of [640, 960].entries()) {
          const responsive = scope.responsive[i]
          if (
            responsive.minWidth !== width ||
            !sourceFactsMatch(responsive.theme.preparedSourceStatus) ||
            responsive.theme.options.bodyFontFamily[0] !==
              (i === 0 ? body : names.heading)
          )
            return violation(
              `reports`,
              `Responsive inspection lost source facts`,
              `prepared source inspection`
            )
        }
      }
      for (const source of m.input.preparedSources) {
        const bound = m.usable.includes(source as (typeof m.usable)[number])
        const warned = report.warnings.some(
          (w) =>
            w.code === `prepared-source-unverified` &&
            w.sourceFamily === source.sourceFamily
        )
        if (warned === bound)
          return violation(
            `reports`,
            `Inspection source warning differs`,
            `prepared source inspection`
          )
      }
    }
    return pass
  },
  calibrations: [
    ...([`faces`, `resource`, `context`, `responsive`] as const).map(
      (fault) => ({
        name: `lost provenance ${fault}`,
        law: `prepared source inspection`,
        history: { enumerated: 2 },
        corrupt: (trace: readonly Observation[]) =>
          trace.map((t) => {
            const value = structuredClone(t.value) as ReturnType<
              typeof inspectTypographyProject
            >[]
            const source = value[0].theme.preparedSourceStatus[0]
            if (fault === `faces` && source.status === `ready`)
              source.faces = []
            if (fault === `resource` && source.status === `ready`)
              source.faces[0].resource = `different final bytes`
            if (fault === `context`)
              value[0].contexts.article.preparedSourceStatus = []
            if (fault === `responsive`)
              value[1].theme.responsive![0].theme.preparedSourceStatus = []
            return { ...t, value }
          }),
      })
    ),
    ...([`requests`, `reason`] as const).map((fault) => ({
      name: `lost rejected provenance ${fault}`,
      law: `prepared source inspection`,
      history: {
        enumerated: histories.findIndex(
          (h) => h.fault === `rejected` && !h.synthetic
        ),
      },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((t) => {
          const value = structuredClone(t.value) as ReturnType<
            typeof inspectTypographyProject
          >[]
          const source = value[1].contexts.article.preparedSourceStatus[0]
          if (source.status === `unverified`) {
            if (fault === `requests`) source.requested = []
            else source.reason = ``
          }
          return { ...t, value }
        }),
    })),
  ],
})
