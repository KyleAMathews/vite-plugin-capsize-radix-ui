import { resolveThemeMeasures, type TextMeasure } from "./theme-measures"
import type { ThemeTextStyleOptions } from "./theme-style"
import {
  assessVerticalProfile,
  type FaceBounds,
  type ProfileAssessment,
} from "./vertical-profile"
import { assessLineSpacing, type LineSpacingAssessment } from "./line-spacing"

export type ThemeTextInspectionOptions = ThemeTextStyleOptions & {
  faces: readonly FaceBounds[]
  multiline: boolean
}

export interface ThemeTextInspection {
  measure: TextMeasure
  profileAssessment: ProfileAssessment
  leadingAssessment: LineSpacingAssessment
}

/** Inspect authored role measures and measured ink without repairing settings. */
export function inspectThemeText(
  options: ThemeTextInspectionOptions
): ThemeTextInspection {
  const theme = resolveThemeMeasures(options.theme)
  const measure =
    options.role === `body` ? theme.body : theme.heading(options.step)
  return {
    measure,
    profileAssessment: assessVerticalProfile(options.faces, options.profile),
    leadingAssessment: assessLineSpacing({
      measure,
      faces: options.faces,
      multiline: options.multiline,
    }),
  }
}
