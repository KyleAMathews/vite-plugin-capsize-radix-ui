/**
 * Source token consumers retain the selected native source face and authored
 * reference leading after SSR source/weight changes. This strengthens existing
 * native role fidelity through createMuiThemeOptions and selected token packets;
 * it owns local normalization in fontNormalizationRules.
 *
 * ```ts
 * createMuiThemeOptions(theme) // → native body/heading sources survive source updates
 * createRadixThemeOptions(theme) // → font-size token consumers keep source-scaled glyphs
 * createShadcnThemeOptions(theme) // → text/leading token consumers keep reference leading
 * ```
 * A heading changes its local source without changing its ancestor. An inherited
 * alias has already resolved that ancestor's scale: nested strong/em or an
 * explicit native weight can therefore show the wrong glyph width even when the
 * alias name is present. The source, the consumer and the line displacement are
 * separate observations; declaration placement and formula spelling are free.
 *
 * For every bounded selected source/weight request with exact supplied evidence,
 * original-size shaped glyph em follows the adopted independent5:3appearance
 * score. Missing evidence stays visibly unverified and receives finite positive
 * fallback glyph and line receiving. For every exactly supplied leading consumer, corresponding lines
 * remain one authored reference line apart while the source changes and returns.
 * These are the existing native/source relationship and evidence guarantees.
 *
 * Twelve histories cross the two selected token vocabularies, either ordinary
 * stylesheet order and all/none/partial compiler metadata. Each has26body/heading
 * consumers, nested strong/em orders and regular/bold/light/medium requests at
 * widths639→640→639. The ordinary weight request is explicit; a foreign class
 * alone is not presumed to supply host CSS. A CSS fallback defines leading when
 * no alias exists under missing evidence. All exact font resources remain loaded
 * independently of compiler metadata. Source advances infer glyph em without
 * computed font-size, and identical line runs cancel their baseline offset.
 *
 * This is finite token-consumer preservation, not a new same-scope mixed-host API,
 * arbitrary override-placement guarantee, paint certificate or cross-OS result.
 * Missing-evidence line receiving here is finite-only because the ordinary
 * alias may require its authored CSS fallback. Existing recipe/native authored
 * line-height owners still require deterministic reference geometry under
 * missing metadata; their laws, histories and budgets remain unchanged.
 * Other native/control/code/profile histories remain in their existing owners.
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
  sourceTokenHistories,
  sourceTokenStates,
  sourceTokenReached,
  sourceTokenModel,
} from "./source-token-model"
import {
  receiveSourceTokens,
  closeSourceTokenReceiver,
  type SourceTokenOutcome,
} from "./source-token-receiver"

afterAll(closeSourceTokenReceiver)
const law = `source token relationships`
const corrupt = (field: `width` | `line`) => (trace: readonly Observation[]) =>
  trace.map((entry) => {
    if (entry.checkpoint !== `received`) return entry
    const value = structuredClone(entry.value) as SourceTokenOutcome
    if (value.kind === `returned`) value.frames[0].samples[1][field] += 1
    return { ...entry, value }
  })

oracleProperty({
  id: `source-token-consumers`,
  timeout: 90000,
  owns: [
    `src/typography/font-normalization.ts#fontNormalizationRules`,
    `src/typography/stylesheet.ts#renderScalarStylesheet`,
    `src/typography/stylesheet.ts#renderStylesheetSnapshots`,
  ],
  law: {
    statement: `For every bounded native/source token consumer, exact supplied faces retain normalized glyph em and reference leading across source/weight changes and return; absent exact metadata remains unverified with finite positive receiving.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21/22: shared integration roles, native scale relationships and native weights. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-22/23: exact face measurements supply normalization; missing evidence stays unverified with finite fallback, and appearance follows the adopted5:3score without changing authored leading or geometry. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: SSR viewport recipes select the active source cumulatively and return.`,
    limits: `Finite same-root token consumers, two selected vocabularies and ordinary sheet orders, JosefinSans/Literata300/400/500/700normal/italic with all/none/400normal-only metadata,26targets and widths639/640/639. Ordinary weights and missing-leading fallback are authored fixture inputs. No new mixed-host API, arbitrary placement, native editors/controls/code, paint or cross-OS claim.`,
  },
  histories: { enumerated: sourceTokenHistories, states: sourceTokenStates },
  label: (h) => `${h.foreign}/${h.order}/${h.metadata}`,
  reached: sourceTokenReached,
  model: sourceTokenModel,
  driver: async (h, observe) => {
    try {
      observe(`received`, await receiveSourceTokens(h))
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
        enumerated: sourceTokenHistories.findIndex(
          (h) =>
            h.foreign === `radix` &&
            h.order === `mui-first` &&
            h.metadata === `none`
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
  ],
})
