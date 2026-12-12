import inter from "@capsizecss/metrics/inter/regular"
import type { StyleRules } from "./typography"

/**
 * PROTOTYPE (flow-flex investigation, 2026-12-12), off by default.
 *
 * `.type-prose` is a flex column so that a block's end margin (gap + its
 * after-offset) and the next block's start margin (its before-offset) add
 * instead of collapsing. In block flow two positive margins collapse to the
 * larger, so every positive before-offset would be lost. This variant keeps
 * the sums exact without flex:
 * - the root is `display: flow-root`, so its first and last child's margins
 *   stay inside it;
 * - a managed block's start margin is 0 (its own before-offset only on the
 *   first child), and the previous sibling's end margin carries the next
 *   block's before-offset, read as a static length through `:has(+ …)`.
 *
 * The before-offset is `start - max(1ex, above)`; every built-in profile's
 * `above` (1.3–2.4 caps plus 2px) exceeds 1ex, so the static `start - above`
 * equals it. A custom profile with `above` under 1ex would not.
 */
export const blockFlowEnabled = () =>
  (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process?.env?.TYPOGRAPHY_FLOW === `block`

export interface BlockFlowRole {
  /** Selector for the next sibling, inside `:has(+ …)`. */
  next: string
  fontSize: number
  lineHeight: number
}

export function staticBeforeOffset(
  role: BlockFlowRole,
  profile: { above: number; bleed: number }
) {
  const cap = (role.fontSize * inter.capHeight) / inter.unitsPerEm
  const height = role.fontSize * role.lineHeight
  return (height + cap) / 2 - (cap * profile.above + profile.bleed)
}

export function blockFlowRules(
  scope: string,
  roles: BlockFlowRole[],
  profile: { above: number; bleed: number }
): StyleRules {
  const prose = `${scope} .type-prose`
  const rules: StyleRules = {
    [prose]: { display: `flow-root`, "--type-next-before": `0px` },
    // Only the root's children read it; their descendants inherit 0.
    [`${prose} > * *`]: { "--type-next-before": `0px` },
    // A flex item is its own formatting context; block containers get one
    // too, so a nested first or last child's margin cannot cross their edge.
    [`${prose} > :where(blockquote, ul, ol, dl, figure, details, fieldset)`]: {
      display: `flow-root`,
    },
  }
  for (const role of roles)
    rules[`${prose} > :has(+ ${role.next})`] = {
      "--type-next-before": `${staticBeforeOffset(role, profile)}px`,
    }
  return rules
}

/** Managed child margins for block flow; replaces the flex-mode pair. */
export function blockFlowManaged(gap: string): Record<string, string> {
  return {
    "margin-block-start": `0px`,
    "margin-block-end": `calc(${gap} + var(--type-after-offset, 0px) + var(--type-next-before, 0px))`,
  }
}
