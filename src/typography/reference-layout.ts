import inter from "@capsizecss/metrics/inter/regular"
import type { TextStyleOptions } from "./text-style"

/** Ordinary Inter line-box insets relative to its alphabetic baseline. */
function referenceInsets(text: TextStyleOptions) {
  const cap = (text.fontSize * inter.capHeight) / inter.unitsPerEm
  const height = text.fontSize * text.lineHeight
  return {
    start: (height + cap) / 2,
    end: (height - cap) / 2,
    above: cap * text.profile.above + text.profile.bleed,
    below: cap * text.profile.below + text.profile.bleed,
  }
}

/** Additive margins for noncollapsing managed flow; retain protected padding. */
export function createReferenceLayout(
  text: TextStyleOptions
): Record<string, string> {
  const box = referenceInsets(text)
  return {
    "--type-before-offset": `calc(${box.start}px - max(1ex, ${box.above}px))`,
    "--type-after-offset": `${box.end - box.below}px`,
    // The reference line box's halves about the first and last baselines: a
    // flow block's padding (block-flow.ts).
    "--type-line-start": `${box.start}px`,
    "--type-line-end": `${box.end}px`,
  }
}

export type TextSpacingOptions =
  | {
      kind: `between`
      space: number
      previous: TextStyleOptions
      next: TextStyleOptions
    }
  | { kind: `start`; space: number; next: TextStyleOptions }
  | { kind: `end`; space: number; previous: TextStyleOptions }

/** Conservative envelope clearance at authored reference placement, in px. */
export function assessTextSpacing(options: TextSpacingOptions) {
  const previous =
    options.kind === `start` ? undefined : referenceInsets(options.previous)
  const next =
    options.kind === `end` ? undefined : referenceInsets(options.next)
  const needed =
    (previous ? previous.below - previous.end : 0) +
    (next ? next.above - next.start : 0)
  const clearance = options.space - needed
  return {
    status:
      clearance < 0
        ? (`potential-overlap` as const)
        : (`no-envelope-overlap` as const),
    clearance,
    minimumSpace: Math.max(0, needed),
  }
}
