import inter from "@capsizecss/metrics/inter/regular"
import type { StyleRules, TypographyToken } from "./typography"

/**
 * Managed prose flow in ordinary block layout.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the flow root is
 * not a flex column — display: flow-root at its start edge with one-sided
 * margins; its end edge is open, so the last child keeps its normal bottom
 * margin and collapses with following content as in typography.js; .type-flow
 * (author-written gap) stays flex.
 *
 * A block's end margin (gap + its after-offset) and the next block's start
 * margin (its before-offset) must add, but adjacent block margins collapse:
 * two positive margins give the larger, two negative the more negative. Only
 * margins of opposite sign collapse to their sum. So every root child but the
 * last adds a theme constant C to its end margin, and every child but the
 * first subtracts C from its start margin. C bounds every role's positive
 * before-offset and negative after-offset, so ends are never negative and
 * starts never positive, and each pair collapses to exactly
 * gap + after + before. Each offset keeps its own context (`1lh`, `1ex`),
 * which is what lets unsized Radix text and MUI variants take part.
 *
 * The start edge stays contained by a zero-height `display: table`
 * `::before`, which keeps the first child's margin inside the root without
 * making the root a formatting context, so its end edge stays open.
 */
export function flowCarry(
  tokens: readonly TypographyToken[],
  profile: { above: number; below: number; bleed: number },
  /** The largest native margin token magnitude (Radix's --space-9). */
  nativeMargin = 0
): number {
  let carry = 0
  for (const t of tokens)
    for (const height of [t.bodyLineHeight, t.headingLineHeight]) {
      if (height == null) continue
      const cap = (t.fontSize * inter.capHeight) / inter.unitsPerEm
      const start = (height + cap) / 2,
        end = (height - cap) / 2
      // before = start - max(1ex, above) <= start - above;
      // after = end - below, judged negative.
      carry = Math.max(
        carry,
        start - (cap * profile.above + profile.bleed),
        -(end - (cap * profile.below + profile.bleed))
      )
    }
  return Math.ceil(carry + nativeMargin) + 1
}

/** Elements the prose base rule spaces; inline replaced ones excluded. */
export const flowBlocks = `h1, h2, h3, h4, h5, h6, hgroup, ul, ol, dl, dd, p, figure, pre, table, fieldset, blockquote, form, noscript, address`

export function flowRootRules(scope: string, carry: number): StyleRules {
  const prose = `${scope} .type-prose`
  return {
    [prose]: { "--type-flow-carry": `${carry}px` },
    [`${prose}::before`]: { content: `""`, display: `table` },
    // A flex item was its own formatting context; block containers get one
    // so a nested first or last child's margin cannot cross their edge.
    [`${prose} > :where(blockquote, ul, ol, dl, figure, details, fieldset)`]: {
      display: `flow-root`,
    },
  }
}

const carry = `var(--type-flow-carry, 0px)`

/**
 * The last rendered root child: no rendered sibling follows it. A trailing
 * script, style, template or [hidden] element does not take the open end.
 */
const unrendered = `script, style, template, link, meta, [hidden]`
export const flowLast = `:not(:has(~ :not(${unrendered})))`
/** The first rendered root child: no rendered sibling precedes it. */
export const flowFirst = `:not(:not(${unrendered}) ~ *)`

/** Start margin for a root child after the first; `own` is its own term. */
export const flowStart = (own: string) => `calc(${own} - ${carry})`
/** End margin for a root child before the last; `own` is its own term. */
export const flowEnd = (own: string) => `calc(${own} + ${carry})`
