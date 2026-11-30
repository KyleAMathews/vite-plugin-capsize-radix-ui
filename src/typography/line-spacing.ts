import inter from "@capsizecss/metrics/inter/regular"
import type { TextMeasure } from "./theme-measures"
import type { FaceBounds } from "./vertical-profile"

export interface LineSpacingOptions {
  measure: TextMeasure
  faces: readonly FaceBounds[]
  /** Whether the text can have adjacent lines, including soft wrapping. */
  multiline: boolean
}

export type LineSpacingAssessment =
  | { status: `not-applicable` | `unverified` }
  | {
      status: `potential-overlap` | `no-envelope-overlap`
      /** Advance needed to separate the measured common ink envelope. */
      minimumAdvance: number
      /** Authored baseline advance minus that envelope's minimum. */
      clearance: number
    }

/** Compare measured line envelopes without changing the authored advance. */
export function assessLineSpacing({
  measure,
  faces,
  multiline,
}: LineSpacingOptions): LineSpacingAssessment {
  if (!multiline) return { status: `not-applicable` }
  if (!faces.length || faces.some((face) => !face.known)) {
    return { status: `unverified` }
  }
  const above = Math.max(...faces.map((face) => face.above))
  const below = Math.max(...faces.map((face) => face.below))
  const cap = measure.fontSize * (inter.capHeight / inter.unitsPerEm)
  const minimumAdvance = cap * (above + below)
  const clearance = measure.lineHeight - minimumAdvance
  return {
    status: clearance < 0 ? `potential-overlap` : `no-envelope-overlap`,
    minimumAdvance,
    clearance,
  }
}
