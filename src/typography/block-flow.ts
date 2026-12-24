import type { StyleRules } from "./typography"

/**
 * Managed prose flow in ordinary block layout.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the flow root is
 * not a flex column; its end edge is open, so the last child keeps its normal
 * bottom margin as in typography.js; .type-flow (author-written gap) stays
 * flex.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-16: flow blocks are
 * reference line boxes, with the engine's offsets in their padding. An author
 * margin, top or bottom, any value including 0, is space between line boxes,
 * as in typography.js, and collapses or adds as plain CSS does. Flow blocks at
 * tight leading may let their ink overflow the box; standalone text keeps its
 * protected box. This supersedes the 2026-12-13 per-pair keyed offsets, the
 * end-only author-margin rule and the "top margins are plain CSS" rule.
 *
 * A text role's padding reads `--type-flow-pad-start/-end` before its
 * protected extent. Every element in the scope resets them; a flow parent's
 * direct children set them to the role's reference line-box halves (less the
 * trimmed 1ex above), so the border box is the reference line box and the
 * default margins are just 0 at the start and the block gap at the end.
 */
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
    // No element inherits a flow child's line-box padding.
    [`:where(${scope}, ${scope} *)`]: {
      "--type-flow-pad-start": `initial`,
      "--type-flow-pad-end": `initial`,
    },
    // A flow child's box is its reference line box (2026-12-16). Keep the
    // line halves and final pads raw: rounding either amplifies a container's
    // snapped render against a theme compiled at the inherited size (the
    // container-size-receiving law). Snap only the current font's ex operand
    // before subtracting it. On Linux Chromium the exact Instrument Serif
    // fallback and the web face left padding values 0.00031px apart on either
    // side of a layout-unit boundary; the resulting one-unit difference in
    // each body box accumulated at the following baseline. The element's own
    // line also lands on the layout unit (text-style.ts's line-height).
    [`${parent} > *`]: {
      "--type-flow-pad-start": `max(0px, calc(var(--type-line-start) - round(nearest, 1ex, 0.015625px)))`,
      "--type-flow-pad-end": `max(0px, var(--type-line-end))`,
    },
    // A paragraph without text has no text box: an empty one, or one whose
    // only child is media (gatsby-remark-images wraps an image in a span and
    // a link). Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-16.
    [`:where(${scope}) p:where(${textlessParagraph})`]: {
      "--type-flow-pad-start": `0px`,
      "--type-flow-pad-end": `0px`,
    },
    // A nested first or last child's margin cannot cross a container's edge.
    [`${parent} > :where(blockquote, ul, ol, dl, figure, details, fieldset)${notWidgetList}`]:
      {
        display: `flow-root`,
      },
  }
}

const media = `img, picture, video, iframe`
/**
 * Paragraphs with no text: empty, or holding only one media element or one
 * span or link around media (:has() cannot nest, so that is a descendant).
 */
export const textlessParagraph = `:empty, :has(> :only-child:is(${media})), :has(> :only-child:is(span, a) :is(${media}))`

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
