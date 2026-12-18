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
  text: TextStyleOptions & { relative?: string; leading?: string }
): Record<string, string> {
  // Relative sizing (decision by Kyle Mathews, GitHub KyleAMathews,
  // 2026-12-12): the reference line box's halves over the inherited size —
  // the role's unitless leading times the em (the element's own used line is
  // the root's leading ratio times its font size; `1lh` reads that imprecisely
  // in Chromium when the leading is an inherited number) — and the role's
  // reference cap over the reference em. A container's font-size override
  // scales them.
  if (text.relative) {
    const capRef = `calc(${inter.capHeight / inter.unitsPerEm} * ${text.relative})`
    const line = `calc(${text.leading ?? 1} * 1em)`
    return {
      "--type-before-offset": `calc((${line} + ${capRef}) / 2 - max(1ex, var(--type-profile-above) * ${capRef} + var(--type-profile-bleed)))`,
      "--type-after-offset": `calc((${line} - ${capRef}) / 2 - var(--type-profile-below) * ${capRef} - var(--type-profile-bleed))`,
      "--type-line-start": `calc((${line} + ${capRef}) / 2)`,
      "--type-line-end": `calc((${line} - ${capRef}) / 2)`,
    }
  }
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
