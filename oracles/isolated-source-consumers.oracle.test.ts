/**
 * Standalone source roles and public Radix aliases preserve the adopted source
 * relationship: exact supplied faces keep independent apparent glyph em and
 * authored reference leading; missing compiler evidence remains unverified and
 * receives finite positive glyph/line geometry only.
 *
 * The original six core/Radix-packet histories retain their seven consumers.
 * Three sole-Shadcn packet histories add semantic p/h1/th/dt consumers only;
 * they do not request Radix aliases. Every producer supplies the only CSS sheet,
 * without MUI/provider/native size classes that could repair damaged output.
 * At received, trusted outlines predict original-size glyph widths and authored
 * sizes predict line distance across639→640→639 source changes and return.
 * This finite JosefinSans/Literata all/none/partial metadata scope adds no CSS
 * shape, arbitrary placement, foreign-alias, paint or cross-OS requirement.
 */
import { normalizationEvidenceMatches } from "./normalization-evidence-check"
import { afterAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { describeHistoryFailure } from "./browser-history"
import {
  isolatedSourceHistories,
  isolatedSourceStates,
  isolatedSourceReached,
  isolatedSourceModel,
} from "./isolated-source-model"
import {
  receiveIsolatedSources,
  closeIsolatedSourceReceiver,
  type SourceTokenOutcome,
} from "./isolated-source-receiver"

afterAll(closeIsolatedSourceReceiver)
const law = `source token relationships`
const corrupt = (field: `width` | `line`) => (trace: readonly Observation[]) =>
  trace.map((entry) => {
    if (entry.checkpoint !== `received`) return entry
    const value = structuredClone(entry.value) as SourceTokenOutcome
    if (value.kind === `returned`) value.frames[0].samples[1][field] += 1
    return { ...entry, value }
  })

oracleProperty({
  id: `isolated-source-role-and-alias-consumers`,
  timeout: 90000,
  owns: [
    `src/typography/stylesheet.ts#renderScalarStylesheet`,
    `src/typography/stylesheet.ts#renderStylesheetSnapshots`,
    `src/typography/font-normalization.ts#fontNormalizationRules`,
    `src/typography/prose-styles.ts`,
    `src/typography/stylesheet-groups.ts`,
  ],
  law: {
    statement: `For every bounded native/source token consumer, exact supplied faces retain normalized glyph em and reference leading across source/weight changes and return; absent exact metadata remains unverified with finite positive receiving.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21/22: shared integration roles, native scale relationships and native weights. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-22/23: exact face measurements supply normalization; missing evidence stays unverified with finite fallback, and appearance follows the adopted5:3score without changing authored leading or geometry. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: SSR viewport recipes select the active source cumulatively and return.`,
    limits: `Supplemental original six core/packet × all/none/400normal-only metadata histories with seven consumers, plus three sole-Shadcn semantic p/h1/th/dt histories without Radix aliases, JosefinSans/Literata and widths639/640/639. Direct public Radix size7 and relaxed leading; authored scaleRatio2. No MUI/provider/native stylesheet or native size classes. Original joint source-token histories, limits and budgets remain unchanged. Finite receiving only; no arbitrary placement, CSS shape, optimization or cross-OS claim.`,
  },
  histories: {
    enumerated: isolatedSourceHistories,
    states: isolatedSourceStates,
  },
  label: (h) => `${h.producer}/${h.metadata}`,
  reached: isolatedSourceReached,
  model: isolatedSourceModel,
  driver: async (h, observe) => {
    try {
      observe(`received`, await receiveIsolatedSources(h))
    } catch (cause) {
      // Capture/acquisition never becomes a product-law violation. Preserve the
      // receiving diagnostic, then let the framework report driver failure.
      observe(`acquisition`, { error: describeHistoryFailure(cause) })
      throw new Error(
        `Source token receiving failed outside the semantic comparison`,
        { cause }
      )
    }
  },
  check: (_h, trace, expected) => {
    const out = trace.find((entry) => entry.checkpoint === `received`)
      ?.value as SourceTokenOutcome | undefined
    const fail = (detail: unknown) =>
      violation(`received`, JSON.stringify(detail), law)
    if (!out) return fail(`Missing received checkpoint`)
    if (out.kind === `factory-error`)
      return fail({ productCall: out.stage, error: out.error })
    if (out.pageErrors.length)
      throw Error(
        `Unexpected receiving page error: ${out.pageErrors.join(`; `)}`
      )
    if (out.statuses.some((status) => status !== `ready`))
      return fail({ statuses: out.statuses })
    if (out.frames.length !== expected.length)
      return fail({ frames: out.frames.length, expected: expected.length })
    if (out.normalization.length !== expected.length)
      return fail(`Missing normalization phase`)
    for (const [phase, prediction] of expected.entries())
      if (
        !normalizationEvidenceMatches(
          out.normalization[phase],
          prediction.normalization
        )
      )
        return fail({
          phase,
          evidence: out.normalization[phase],
          expected: prediction.normalization,
        })
    for (const [phase, prediction] of expected.entries()) {
      const observed = out.frames[phase]
      if (
        observed.width !== prediction.width ||
        observed.samples.length !== prediction.samples.length
      )
        return fail({
          phase,
          width: observed.width,
          count: observed.samples.length,
        })
      for (const p of prediction.samples) {
        const sample = observed.samples.find((o) => o.id === p.id)
        if (!sample) return fail({ phase, missing: p.id })
        const em = (sample.width * p.unitsPerEm) / p.advance
        const faceLoaded = observed.loadedSources.some(
          (f) =>
            f.family === p.family &&
            Number(f.weight) === p.weight &&
            f.style === p.style &&
            f.status === `loaded`
        )
        const supported =
          sample.context.tracking === `normal` &&
          sample.context.kerning === `normal` &&
          sample.context.features === `normal` &&
          sample.context.ligatures === `normal` &&
          sample.context.variations === `normal` &&
          [`normal`, `100%`].includes(sample.context.stretch) &&
          [`normal`, `0px`].includes(sample.context.wordSpacing) &&
          sample.context.rendering === `auto`
        if (
          !faceLoaded ||
          !supported ||
          sample.family !== p.family ||
          sample.weight !== p.weight ||
          sample.style !== p.style ||
          !Number.isFinite(em) ||
          em <= 0 ||
          !Number.isFinite(sample.line) ||
          sample.line <= 0 ||
          (p.expectedEm !== null && Math.abs(em - p.expectedEm) > 0.1) ||
          (p.line !== null && Math.abs(sample.line - p.line) > 0.1)
        )
          return fail({
            phase,
            expected: p,
            sample,
            inferredEm: em,
            faceLoaded,
            supported,
          })
      }
    }
    return pass
  },
  calibrations: [
    {
      name: `wrong original-size glyph width`,
      law,
      history: { enumerated: 0 },
      corrupt: corrupt(`width`),
    },
    {
      name: `wrong reference line displacement`,
      law,
      history: { enumerated: 0 },
      corrupt: corrupt(`line`),
    },
    {
      name: `unmeasured source certified ready`,
      law,
      history: {
        enumerated: isolatedSourceHistories.findIndex(
          (h) => h.producer === `core` && h.metadata === `none`
        ),
      },
      corrupt: (trace) =>
        trace.map((entry) => {
          if (entry.checkpoint !== `received`) return entry
          const value = structuredClone(entry.value) as SourceTokenOutcome
          if (value.kind === `returned`)
            (value.normalization[0] as { role: string; status: string }[]).find(
              (row) => row.role === `body`
            )!.status = `ready`
          return { ...entry, value }
        }),
    },
    {
      name: `exact face provenance changed`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((entry) => {
          if (entry.checkpoint !== `received`) return entry
          const value = structuredClone(entry.value) as SourceTokenOutcome
          if (value.kind === `returned`)
            (
              value.normalization[0] as {
                role: string
                faces: { resource: string }[]
              }[]
            ).find((row) => row.role === `body`)!.faces[0].resource =
              `sha256:wrong-resource`
          return { ...entry, value }
        }),
    },
    {
      name: `Shadcn wrong original-size glyph width`,
      law,
      history: { enumerated: 6 },
      corrupt: corrupt(`width`),
    },
    {
      name: `Shadcn wrong reference line displacement`,
      law,
      history: { enumerated: 6 },
      corrupt: corrupt(`line`),
    },
  ],
})
