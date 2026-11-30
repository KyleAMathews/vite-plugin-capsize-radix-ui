import {
  Typography,
  typographySteps,
  verticalProfiles,
} from "../src/typography/typography"
import { input, type History } from "./surface-input-model"

// Style injection is received in a native browser realm by the shared active
// source driver. No simulated document or free DOM-constructor list is used.

// Only actual public product calls enter the product-error outcome. Browser,
// source acquisition and transport failures occur in the receiving driver.
export function acquire(
  history: History,
  observe: (checkpoint: string, value: unknown) => void
) {
  try {
    const typography = new Typography(input(history)),
      options = history.defaultStyles
        ? undefined
        : { adapter: history.adapter, scope: history.scope }
    observe(`surface`, {
      ok: true,
      options: typography.options,
      defaultScale: typography.scale(),
      defaultRhythm: typography.rhythm(),
      referenceSizes: typography.getReferenceSizes(),
      extraReferenceSizes: typography.getReferenceSizes([0.375]),
      json: typography.toJSON(options),
      css: typography.toString(options),
      alias: typography.createStyles(options),
      steps: typographySteps,
      profiles: verticalProfiles,
    })
  } catch (error) {
    observe(`surface`, { ok: false, error })
  }
}
