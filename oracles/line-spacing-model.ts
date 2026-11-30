import { differs, pass, violation } from "@tanstack/oracles"
import { referenceRatio } from "./font-fixtures"

interface Inputs {
  measure: { fontSize: number; lineHeight: number }
  faces: readonly { above: number; below: number; known: boolean }[]
  multiline: boolean
}
export interface SpacingObservation {
  status?: string
  minimumAdvance?: number
  clearance?: number
}

// Pure interval geometry from the authored measure and supplied rectangles.
// A common envelope uses independent extrema, possibly from different faces.
// The reference ratio is external Inter data, not an engine calculation.
export function lineSpacingModel(input: Inputs) {
  const complete = input.faces.length > 0 && input.faces.every((f) => f.known)
  const upper = input.faces.reduce((edge, f) => Math.max(edge, f.above), 0)
  const lower = input.faces.reduce((edge, f) => Math.max(edge, f.below), 0)
  const minimumAdvance =
    input.measure.fontSize * referenceRatio * (upper + lower)
  const clearance = input.measure.lineHeight - minimumAdvance
  return { multiline: input.multiline, complete, minimumAdvance, clearance }
}
export type SpacingExpected = ReturnType<typeof lineSpacingModel>

// Arithmetic tolerance never permits the public status to contradict the
// public clearance sign. This relation does not recompute the geometry.
export function clearanceStatusViolation(
  actual: SpacingObservation | null | undefined,
  checkpoint: string,
  law: string
) {
  if (typeof actual?.clearance !== `number`) return undefined
  return differs(
    checkpoint,
    law,
    actual.status,
    actual.clearance < 0 ? `potential-overlap` : `no-envelope-overlap`
  )
}

// The receiving oracle uses this same comparison for the same diagnostic law.
// Unknown/single-line results must not expose numeric clearance as a certificate.
export function checkLineSpacing(
  actual: SpacingObservation | null | undefined,
  expected: SpacingExpected,
  checkpoint: string
) {
  const status = !expected.multiline
    ? `not-applicable`
    : !expected.complete
      ? `unverified`
      : expected.clearance < 0
        ? `potential-overlap`
        : `no-envelope-overlap`
  const wrongStatus = differs(
    checkpoint,
    `leading assessment`,
    actual?.status,
    status
  )
  if (wrongStatus) return wrongStatus
  if (!expected.multiline || !expected.complete) {
    return actual?.minimumAdvance === undefined &&
      actual?.clearance === undefined
      ? pass
      : violation(
          checkpoint,
          `inapplicable or incomplete evidence exposed numeric clearance`,
          `leading assessment`
        )
  }
  const inconsistent = clearanceStatusViolation(
    actual,
    checkpoint,
    `leading assessment`
  )
  if (inconsistent) return inconsistent
  return typeof actual?.minimumAdvance === `number` &&
    typeof actual?.clearance === `number` &&
    Math.abs(actual.minimumAdvance - expected.minimumAdvance) <= 1e-10 &&
    Math.abs(actual.clearance - expected.clearance) <= 1e-10
    ? pass
    : violation(
        checkpoint,
        `wrong minimum advance or clearance`,
        `leading assessment`
      )
}
