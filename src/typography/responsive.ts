import type { TypographyOptions } from "./typography"

export interface ResponsiveRecipe {
  /** Named outer inline-size container; omission selects the viewport. */
  container?: string
  /** Minimum widths in CSS pixels. Equal thresholds retain author order. */
  breakpoints: readonly { minWidth: number; options: TypographyOptions }[]
}

/** Stable, mobile-first authored patches; no measurement or browser globals. */
export function responsivePatches(recipe?: ResponsiveRecipe) {
  if (!recipe) return []
  if (
    recipe.container !== undefined &&
    (!/^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(recipe.container) ||
      /^(none|initial|inherit|unset|revert|revert-layer|default|and|or|not)$/i.test(
        recipe.container
      ))
  )
    throw new RangeError(`Expected a CSS container name`)
  if (
    recipe.breakpoints.some(
      (p) => !Number.isFinite(p.minWidth) || p.minWidth < 0
    )
  )
    throw new RangeError(
      `Expected finite nonnegative responsive minimum widths`
    )
  // Array.sort is stable in the ES2020 target. Copying retains authored input
  // order while equal minima naturally keep their original priority.
  return [...recipe.breakpoints].sort((a, b) => a.minWidth - b.minWidth)
}

export function responsiveQuery(minWidth: number, container?: string) {
  return `${container === undefined ? `@media` : `@container ${container}`} (min-width: ${minWidth}px)`
}
