import inter from "@capsizecss/metrics/inter/regular"
import { snapFontSize } from "./font-size-grid"

// Native controls resolve their own font size and line height. Keep this
// packet relative to that role, including small/large host variants.
// Font size is a physical em; divide out its selected-face correction to recover
// the authored reference em. Arbitrary raw CSS overrides do not owe this geometry.
export const referenceEm = `calc(1em / var(--type-font-scale, 1))`

/**
 * The prose path's reference em (decision by Kyle Mathews, GitHub
 * KyleAMathews, 2026-12-12): the authored reference size over the rendered em,
 * so the em rhythm and reserves reproduce the theme's authored geometry at the
 * inherited size. The scope root's rendered size is its snapped literal (the
 * 2026-12-07 grid), so the expression carries the authored-over-rendered
 * factor; it scales linearly with a container's font-size override.
 */
export function relativeReference(base: number): {
  /** The reference em as a CSS length expression over the inherited size. */
  em: string
  /** The authored-over-rendered factor, for em products off the same base. */
  factor: number
} {
  const snapped = snapFontSize(base)
  const factor = base / snapped
  return {
    em: `calc(${factor} * 1em / var(--type-font-scale, 1))`,
    factor,
  }
}
export function createControlLabelStyle() {
  const cap = `calc(${inter.capHeight / inter.unitsPerEm} * ${referenceEm})`
  const above = `calc(var(--type-profile-above) * ${cap} + var(--type-profile-bleed))`
  const below = `calc(var(--type-profile-below) * ${cap} + var(--type-profile-bleed))`
  return {
    display: `block`,
    "text-box": `trim-both cap alphabetic`,
    "padding-block-start": `max(0px, calc(${above} - 1cap))`,
    "padding-block-end": below,
    // Center the reference line box, rather than its asymmetric ink padding.
    // The browser can retain a larger cap edge; compensate for that too.
    "margin-block-start": `calc((1lh + ${cap}) / 2 - max(1cap, ${above}))`,
    "margin-block-end": `calc((1lh - ${cap}) / 2 - ${below})`,
  }
}

/** Preserve a host's existing profile floor using reference dimensions. */
export function controlMinimumHeight(inset: number) {
  return `calc((var(--type-profile-above) + var(--type-profile-below)) * ${inter.capHeight / inter.unitsPerEm} * ${referenceEm} + 2 * var(--type-profile-bleed) + ${inset}px)`
}

/**
 * Center the reference cap in the editor's frame, preserving that frame. The
 * frame is the input's margin box: the library's own margins center a
 * line-box editor in its host frame on whole pixels, so the input's border box
 * can sit up to half a pixel off center; the cap is centered on the frame.
 */
export function createControlInputStyle({
  baseline,
  frame,
  size,
}: {
  /** Editor baseline below the frame's top (the input's margin-box top). */
  baseline: number
  /** The frame's height: the input's margin box. */
  frame: number
  /** Authored Inter-reference size, rather than the selected physical em. */
  size: number
}) {
  return {
    offset:
      (frame + size * (inter.capHeight / inter.unitsPerEm)) / 2 - baseline,
  }
}
