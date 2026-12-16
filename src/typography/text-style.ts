import { snappedPx } from "./font-size-grid"
import inter from "@capsizecss/metrics/inter/regular"
import { physicalFontSize, type FontScaleAnchor } from "./font-normalization"

export interface VerticalProfile {
  /** Exterior room above the first baseline, in Inter-reference capital units (independent of the selected font). */
  above: number
  /** Exterior room below the last baseline, in Inter-reference capital units (independent of the selected font). */
  below: number
  /** Additional raster protection at each outside edge, in CSS pixels. */
  bleed: number
}

export interface TextStyleOptions {
  /** Familiar CSS sizing, referenced to Inter at the same size. */
  fontSize: number
  /** Baseline advance as a multiple of the reference size. */
  lineHeight: number
  profile: VerticalProfile
  /** Exact measured face; omission retains unverified reference sizing. */
  font?: FontScaleAnchor
}

/** Normalize scale and reserve exterior ink space without changing leading. */
export function createTextStyle({
  fontSize,
  lineHeight,
  profile,
  font,
}: TextStyleOptions): Record<string, string> {
  const referenceRatio = inter.capHeight / inter.unitsPerEm
  const cap = fontSize * referenceRatio
  return {
    "font-size": snappedPx(physicalFontSize(fontSize, font)),
    "font-size-adjust": `none`,
    "line-height": `${fontSize * lineHeight}px`,
    "text-box": `trim-both ex alphabetic`,
    // A flow block reads its line-box padding first (block-flow.ts).
    "padding-block-start": `var(--type-flow-pad-start, calc(${profile.above * cap + profile.bleed}px - 1ex))`,
    "padding-block-end": `var(--type-flow-pad-end, ${profile.below * cap + profile.bleed}px)`,
  }
}
