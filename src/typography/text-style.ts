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
    "padding-block-start": `calc(${profile.above * cap + profile.bleed}px - 1ex)`,
    "padding-block-end": `${profile.below * cap + profile.bleed}px`,
  }
}

/**
 * A text role's style for the library's own role rules: createTextStyle's,
 * with its padding reading a flow block's line-box padding first
 * (block-flow.ts: decision by Kyle Mathews, GitHub KyleAMathews, 2026-12-16,
 * flow blocks are reference line boxes). createTextStyle itself stays the
 * standalone protected box.
 */
export function createFlowTextStyle(
  options: TextStyleOptions
): Record<string, string> {
  const style = createTextStyle(options)
  return {
    ...style,
    "padding-block-start": `var(--type-flow-pad-start, ${style[`padding-block-start`]})`,
    "padding-block-end": `var(--type-flow-pad-end, ${style[`padding-block-end`]})`,
  }
}
