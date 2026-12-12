import {
  Typography,
  type ResolvedTypographyOptions,
  type TypographyToken,
} from "./typography"
import type { TypographyConfig } from "./theme-context"

export interface TypographyProject {
  config: TypographyConfig
  /** Supplied measurements retain their source; inspection does not measure fonts. */
  measurements?: ConstructorParameters<typeof Typography>[1]
}
export interface TypographyThemeReport {
  options: ResolvedTypographyOptions
  tokens: TypographyToken[]
  referenceStatus: Typography[`referenceStatus`]
  normalizationStatus: Typography[`normalizationStatus`]
  preparedSourceStatus: Typography[`preparedSourceStatus`]
  blockSourceStatus: Typography[`blockSourceStatus`]
  codeStatus: Typography[`codeStatus`]
  /** Prepared artifact binding only; browser paint is separate evidence. */
  inputSourceStatus: Typography[`inputSourceStatus`]
  rhythm: string | null
  /** Explicit query snapshots; supplied data is still not live paint evidence. */
  responsive?: {
    minWidth: number
    query: string
    theme: TypographyThemeReport
  }[]
}
export interface TypographyDiagnostic {
  context: string | null
  code:
    | `reference-unverified`
    | `normalization-unverified`
    | `prepared-source-unverified`
    | `prepared-block-unverified`
    | `code-unverified`
    | `glyph-envelope-unverified`
  role?: `body` | `heading`
  query?: string
  minWidth?: number
  sourceFamily?: string
}
export interface TypographyProjectReport {
  input: TypographyProject
  theme: TypographyThemeReport
  contexts: Record<string, TypographyThemeReport>
  warnings: TypographyDiagnostic[]
}
function describe(theme: Typography): TypographyThemeReport {
  return {
    options: theme.options,
    tokens: theme.tokens,
    referenceStatus: theme.referenceStatus,
    normalizationStatus: theme.normalizationStatus,
    preparedSourceStatus: theme.preparedSourceStatus,
    blockSourceStatus: theme.blockSourceStatus,
    codeStatus: theme.codeStatus,
    inputSourceStatus: theme.inputSourceStatus,
    rhythm: theme.rhythm(),
    ...(theme.responsiveVariants.length
      ? {
          responsive: theme.responsiveVariants.map(
            ({ minWidth, query, theme }) => ({
              minWidth,
              query,
              theme: describe(theme),
            })
          ),
        }
      : {}),
  }
}
function diagnostics(
  report: TypographyThemeReport,
  context: string | null
): TypographyDiagnostic[] {
  const own: TypographyDiagnostic[] = [
    ...report.blockSourceStatus
      .filter(
        (source) =>
          source.status === `unverified` &&
          report.preparedSourceStatus.some(
            (ordinary) =>
              ordinary.status === `ready` &&
              ordinary.block !== undefined &&
              ordinary.sourceFamily.toLowerCase() ===
                source.sourceFamily.toLowerCase()
          ) &&
          [
            ...report.options.bodyFontFamily,
            ...report.options.headerFontFamily,
            ...report.options.codeFontFamily,
          ].some(
            (family) =>
              family.toLowerCase() === source.sourceFamily.toLowerCase()
          )
      )
      .map((source) => ({
        context,
        code: `prepared-block-unverified` as const,
        sourceFamily: source.sourceFamily,
      })),
    ...report.preparedSourceStatus
      .filter(
        (source) =>
          source.status === `unverified` &&
          [
            ...report.options.bodyFontFamily,
            ...report.options.headerFontFamily,
            ...report.options.codeFontFamily,
          ].some(
            (family) =>
              family.toLowerCase() === source.sourceFamily.toLowerCase()
          )
      )
      .map((source) => ({
        context,
        code: `prepared-source-unverified` as const,
        sourceFamily: source.sourceFamily,
      })),
    ...(report.referenceStatus.status === `unverified`
      ? [{ context, code: `reference-unverified` as const }]
      : []),
    ...report.normalizationStatus
      .filter((face) => face.status === `unverified`)
      .map((face) => ({
        context,
        code: `normalization-unverified` as const,
        role: face.role as `body` | `heading`,
      })),
    ...(report.codeStatus.status === `unverified`
      ? [{ context, code: `code-unverified` as const }]
      : []),
    // Exact lowercase anchors do not verify a repertoire's ascenders/descenders.
    { context, code: `glyph-envelope-unverified` },
  ]
  return [
    ...own,
    ...(report.responsive ?? []).flatMap(({ query, minWidth, theme }) =>
      diagnostics(theme, context).map((warning) => ({
        ...warning,
        query,
        minWidth,
      }))
    ),
  ]
}
/** Forward public engine facts. Supplied data is not a live browser attestation. */
export function inspectTypographyProject(
  project: TypographyProject
): TypographyProjectReport {
  const theme = new Typography(project.config, project.measurements)
  const main = describe(theme)
  const contexts = Object.fromEntries(
    Object.keys(project.config.contexts ?? {}).map((name) => [
      name,
      describe(theme.context(name)),
    ])
  )
  return structuredClone({
    input: project,
    theme: main,
    contexts,
    warnings: [
      ...diagnostics(main, null),
      ...Object.entries(contexts).flatMap(([name, report]) =>
        diagnostics(report, name)
      ),
    ],
  })
}
/** Compare a complete proposed config using the same supplied measurement data. */
export function previewTypographyProject(
  project: TypographyProject,
  proposed: TypographyConfig
) {
  return {
    current: inspectTypographyProject(project),
    proposed: inspectTypographyProject({ ...project, config: proposed }),
  }
}
