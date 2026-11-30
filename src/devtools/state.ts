import type { ParagraphSeparation, ResponsiveRecipe } from "../typography"
import type { Leading } from "../typography"

/** The font-pairing defaults shown by the current editor. */
export interface TypographyPreset {
  id: string
  title: string
  description?: string
  body: string
  heading: string
}

/** Editor values; the host compiles these into its own TypographyConfig. */
export interface TypographySettings<
  P extends TypographyPreset = TypographyPreset,
> {
  preset: P
  body: string
  heading: string
  size: number
  ratio: number
  leading: Leading
  headingLeading: Leading
  profile: `compact` | `regular` | `extended`
  coverage: string
  customSamples: string
  paragraphSeparation?: ParagraphSeparation
  responsive?: ResponsiveRecipe
}

/** A value equal to the current default follows the next preset again. */
export function selectTypographyPreset<P extends TypographyPreset>(
  settings: TypographySettings<P>,
  preset: P
): TypographySettings<P> {
  return {
    ...settings,
    preset,
    body: settings.body === settings.preset.body ? preset.body : settings.body,
    heading:
      settings.heading === settings.preset.heading
        ? preset.heading
        : settings.heading,
  }
}
