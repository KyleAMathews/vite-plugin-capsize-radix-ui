import inter from "@capsizecss/metrics/inter/regular"
import type { StyleRules } from "./typography"

/**
 * Managed prose flow in ordinary block layout.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the flow root is
 * not a flex column; its start edge is contained and its end edge is open, so
 * the last child keeps its normal bottom margin as in typography.js;
 * .type-flow (author-written gap) stays flex.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-13: flow spacing uses
 * per-pair keyed offsets with opposite signs (positive on the previous block's
 * end, negative on the next block's start), so collapsing block flow and
 * non-collapsing flex/grid give the same sum; author space is end-only
 * (--type-margin-end, or a raw margin-bottom that drops only that pair's
 * offsets); top margins are the author's own and follow plain CSS (collapse in
 * block flow, add in flex/grid); .type-flow stays the opt-in for author gap.
 *
 * A pair's space is gap + after(previous) + before(next). Adjacent block
 * margins collapse unless their signs differ, so the positive parts ride on
 * the previous block's end and the negative parts on the next block's start:
 * each element contributes its own term in its own context, and reads the
 * neighbour's term as a static length keyed by the neighbour's role
 * (`:has(+ role)` forward, `role + *` backward). A raw margin-bottom replaces
 * that end, dropping only this pair's positive offsets.
 */
export interface FlowRole {
  /** The role's element selector (compound, no combinators). */
  selector: string
  fontSize: number
  /** Line height in px. */
  lineHeight: number
}

/** A role's static reference offsets (createReferenceLayout's, built-in profiles' above exceeds 1ex). */
export function flowOffsets(
  role: Pick<FlowRole, `fontSize` | `lineHeight`>,
  profile: { above: number; below: number; bleed: number }
) {
  const cap = (role.fontSize * inter.capHeight) / inter.unitsPerEm
  return {
    before: (role.lineHeight + cap) / 2 - (cap * profile.above + profile.bleed),
    after: (role.lineHeight - cap) / 2 - (cap * profile.below + profile.bleed),
  }
}

/** The role keyed rules: what each role lends its previous and next sibling. */
export function flowRoleRules(
  parent: string,
  roles: readonly FlowRole[],
  profile: { above: number; below: number; bleed: number }
): StyleRules {
  const rules: StyleRules = {}
  for (const role of roles) {
    const { before, after } = flowOffsets(role, profile)
    if (before > 0)
      rules[`${parent} > :has(+ ${role.selector})`] = {
        "--type-next-before": `${before}px`,
      }
    if (after < 0) {
      rules[`${parent} > ${role.selector} + *`] = {
        "--type-prev-after": `${after}px`,
      }
      // A next sibling that takes no flow start margin (a plain div, a
      // component) cannot carry the negative part, so this block keeps it on
      // its own end; the pair's sum is unchanged.
      rules[`${parent} > ${role.selector}:has(+ :not(${flowConsumers}))`] = {
        "--type-next-before": `${after}px`,
      }
    }
  }
  return rules
}

/**
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-13: flow spacing
 * applies at any depth inside `.typography`, as typography.js's element styles
 * did; list, quote, dd and table internals keep their own nested rules; each
 * parent's first and last children take their own whole offsets, and edges
 * pass through unpadded parents as plain CSS does.
 *
 * A flow parent is the scope root, or any element in it that is not a nested
 * internal (or inside one within the scope) and not a native stack with its
 * own spacing. A scope root placed inside a list or table outside it (a menu
 * item, a cell) still starts its own flow.
 */
const internals = `ul, ol, dl, li, blockquote, dd, dt, table, thead, tbody, tfoot, tr, td, th, figure, figcaption, .type-flow, .rt-Flex, .rt-Grid, .MuiStack-root`
export const flowParents = (scope: string) =>
  `${scope}, ${scope} :not(${internals}, ${scope} :is(${internals}) *)`
/** Zero-weight prefix for a flow parent's direct children. */
export const flowParent = (scope: string) => `:where(${flowParents(scope)})`

export function flowRootRules(scope: string): StyleRules {
  const parent = flowParent(scope)
  return {
    // Children inherit no neighbour term unless a role rule lends one.
    [`:where(${scope}, ${scope} *)`]: {
      "--type-next-before": `0px`,
      "--type-prev-after": `0px`,
    },
    // Keeps the first child's start margin inside the scope root without
    // making it a formatting context, so its end edge stays open.
    [`${scope}::before`]: { content: `""`, display: `table` },
    // A nested first or last child's margin cannot cross a container's edge.
    [`${parent} > :where(blockquote, ul, ol, dl, figure, details, fieldset)${notWidgetList}`]:
      {
        display: `flow-root`,
      },
  }
}

/**
 * Lists a component owns. Decision by Kyle Mathews (GitHub KyleAMathews),
 * 2026-12-14: prose layout (list indent, markers, list-item margins, the
 * list's outer trim) is for content lists, not widgets. These components
 * follow the theme through their adapter (MUI's List takes its variants), or
 * by inheritance when there is no adapter (an unstyled ARIA widget), as
 * `.rt-Text`, `.rt-Heading` and `.MuiTypography-root` text does beside them.
 */
export const ownedLists = [
  `.MuiList-root`,
  ...[
    `menu`,
    `menubar`,
    `listbox`,
    `tree`,
    `tablist`,
    `radiogroup`,
    `grid`,
    `toolbar`,
  ].map((role) => `[role="${role}"]`),
]
/** A list a component owns. */
export const widgetList = `:is(ul, ol):is(${ownedLists.join(`, `)})`
/** Zero-weight: not a widget list. */
export const notWidgetList = `:where(:not(${widgetList}))`
/** Zero-weight: not an item of a widget list. */
export const notWidgetItem = `:where(:not(${widgetList} > *))`

/** Elements the prose base rule spaces; inline replaced ones excluded. */
export const flowBlocks = `h1, h2, h3, h4, h5, h6, hgroup, ul, ol, dl, dd, p, figure, pre, table, fieldset, blockquote, form, noscript, address`

/**
 * The elements that take a flow start margin (and so read the previous
 * block's keyed negative term): the spaced blocks, hr, and the Radix and MUI
 * text roles.
 */
export const flowConsumers = `:is(${flowBlocks}, hr):not(.rt-Text, .rt-Heading, .MuiTypography-root, ${widgetList}), p.rt-Text, div.rt-Text, .rt-Heading, .MuiTypography-root:is(p, h1, h2, h3, h4, h5, h6, div)`

const unrendered = `script, style, template, link, meta, [hidden]`
// Both weigh nothing (the `[hidden]` inside would add a class's weight), so
// a component's or a site's own margin rule still wins over the flow's.
/**
 * The last rendered root child: no rendered sibling follows it. Spelled with
 * `of S` rather than `:not(:has(~ …))`: Firefox re-evaluates a subsequent-
 * sibling :has() on every sibling change, which made style updates several
 * times slower.
 */
export const flowLast = `:where(:nth-last-child(1 of :not(${unrendered})))`
/** The first rendered root child: no rendered sibling precedes it. */
export const flowFirst = `:where(:not(:not(${unrendered}) ~ *))`

/** A start margin: its own (negative) term plus the previous block's. */
export const flowStart = (own: string) =>
  `calc(${own} + var(--type-prev-after, 0px))`
/** An end margin: its own (positive) term plus the next block's. */
export const flowEnd = (own: string) =>
  `calc(${own} + var(--type-next-before, 0px))`
/** This element's before-offset, negative part. */
export const ownBeforeNeg = `min(0px, var(--type-before-offset, 0px))`
/** This element's after-offset, positive part. */
export const ownAfterPos = `max(0px, var(--type-after-offset, 0px))`
