import {
  resolveThemeMeasures,
  type ThemeMeasureOptions,
} from "./theme-measures"
import { createTextStyle, type VerticalProfile } from "./text-style"

import type { FontScaleAnchor } from "./font-normalization"

export type ThemeTextStyleOptions = {
  theme?: ThemeMeasureOptions
  profile: VerticalProfile
  font?: FontScaleAnchor
} & ({ role: `body` } | { role: `heading`; step: number })

/** Compile a role's numeric measure using the shared native text geometry. */
export function createThemeTextStyle(options: ThemeTextStyleOptions) {
  const theme = resolveThemeMeasures(options.theme)
  const measure =
    options.role === `body` ? theme.body : theme.heading(options.step)
  return createTextStyle({
    fontSize: measure.fontSize,
    lineHeight: measure.lineHeight / measure.fontSize,
    profile: options.profile,
    font: options.font,
  })
}
