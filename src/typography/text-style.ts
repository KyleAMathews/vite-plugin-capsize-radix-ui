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
  /**
   * Relative sizing (decision by Kyle Mathews, GitHub KyleAMathews,
   * 2026-12-12): the element takes its size by inheritance, so a container's
   * font-size override reaches it, and the reserves are em of the inherited
   * size. The value is the role's reference em (relativeReference): the cap
   * reserve stays in Inter-reference capital units over it, as the control
   * label's packet is. Flow roles only: createTextStyle stays the standalone
   * protected box.
   */
  relative?: string
  /**
   * The role's unitless leading over the inherited em (the scope root's
   * leading ratio), emitted as the role's line-height length so the line
   * scales with the container and lays out as one resolved value.
   */
  leading?: string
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
 * A text role's style for the library's own role rules. With the relative
 * options (decision by Kyle Mathews, GitHub KyleAMathews, 2026-12-12) the
 * element takes its size and the scope root's leading by inheritance, so a
 * container's font-size override reaches it, and the reserves are em of the
 * inherited size. Otherwise this is createTextStyle's px style, with its
 * padding reading a flow block's line-box padding first (block-flow.ts:
 * decision by Kyle Mathews, GitHub KyleAMathews, 2026-12-16, flow blocks are
 * reference line boxes). createTextStyle itself stays the standalone
 * protected box.
 */
export function createFlowTextStyle({
  fontSize,
  lineHeight,
  profile,
  font,
  relative,
  leading,
}: TextStyleOptions): Record<string, string> {
  const referenceRatio = inter.capHeight / inter.unitsPerEm
  if (relative) {
    const capRef = `calc(${referenceRatio} * ${relative})`
    return {
      "font-size-adjust": `none`,
      // The line lands on the layout unit (1/64px): a relative line computed
      // per element otherwise accumulates each engine's sub-unit rounding
      // across nested blocks (decision by Kyle Mathews, GitHub KyleAMathews,
      // 2026-12-18).
      "line-height": `round(nearest, calc(${leading ?? 1} * 1em), 0.015625px)`,
      "text-box": `trim-both ex alphabetic`,
      // A flow block reads its line-box padding first (block-flow.ts).
      "padding-block-start": `var(--type-flow-pad-start, calc(var(--type-profile-above) * ${capRef} + var(--type-profile-bleed) - 1ex))`,
      "padding-block-end": `var(--type-flow-pad-end, calc(var(--type-profile-below) * ${capRef} + var(--type-profile-bleed)))`,
    }
  }
  const style = createTextStyle({ fontSize, lineHeight, profile, font })
  return {
    ...style,
    "padding-block-start": `var(--type-flow-pad-start, ${style[`padding-block-start`]})`,
    "padding-block-end": `var(--type-flow-pad-end, ${style[`padding-block-end`]})`,
  }
}
