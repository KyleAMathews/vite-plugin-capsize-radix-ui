import { notWidgetItem, notWidgetList } from "./block-flow"
import { activeFontSize, nativeFontSizeTokens } from "./font-normalization"
import type { StyleRules } from "./typography"

/** Body-role flow blocks whose spacing follows the inherited size. */
export const relativeBlocks = `ul, ol, dl, dd, p, figure, pre, blockquote, address`
/** Flow blocks that keep typography.js's absolute px (headings, tables). */
export const pxBlocks = `h1, h2, h3, h4, h5, h6, hgroup, table, fieldset, form, noscript, iframe, img`

/** typography.js prose defaults, scoped and expressed in the resolved rhythm. */
export function createProseStyles({
  scope,
  rhythm,
  blockMarginBottom,
  referenceEm,
  bodyStyle,
  bodyFontStyle,
  codeFamily,
  boldWeight,
}: {
  scope: string
  rhythm: number
  blockMarginBottom: number
  /** The body role's reference em (relativeReference), for the em rhythm. */
  referenceEm: string
  bodyStyle: Record<string, string>
  bodyFontStyle: Record<string, string>
  codeFamily: string
  boldWeight: string
}): StyleRules {
  // The scope root is the flow root (decision by Kyle Mathews, 2026-12-12: the
  // subtree class is .typography; no global mode). Element rules carry only
  // their own specificity, as typography.js's bare element rules did, so a
  // site's class rule (0,1,0) outranks them; every flow rule loses the same
  // prefix, so their order among themselves holds. Decision by Kyle Mathews
  // (GitHub KyleAMathews), 2026-12-12.
  const flow = `:where(${scope})`,
    gap = rhythm * blockMarginBottom
  // Relative prose sizing (decision by Kyle Mathews, GitHub KyleAMathews,
  // 2026-12-12): a container's font-size override reaches lists, paragraphs
  // and code, with no compounding through nesting. The authored rhythm is in
  // reference-size units, so the em margins divide the element's em by its
  // face's normalization scale, as the control label's packet does.
  const gapEm = `calc(${blockMarginBottom} * ${referenceEm})`,
    halfEm = `calc(${blockMarginBottom / 2} * ${referenceEm})`,
    indentEm = `calc(1.5 * ${referenceEm})`
  return {
    [flow]: {
      "overflow-wrap": `break-word`,
      "font-kerning": `normal`,
      "font-variant-ligatures": `common-ligatures contextual`,
    },
    // Headings and tables keep their px (the decision names lists, paragraphs
    // and code); body-role blocks follow the inherited size.
    [`${flow} :where(${pxBlocks}):where(:not(.rt-Text):not(.rt-Heading):not(.MuiTypography-root))${notWidgetList}`]:
      {
        "margin-inline": `0`,
        "margin-block-start": `0`,
        "margin-block-end": `${gap}px`,
        padding: `0`,
      },
    [`${flow} :where(${relativeBlocks}):where(:not(.rt-Text):not(.rt-Heading):not(.MuiTypography-root))${notWidgetList}`]:
      {
        "margin-inline": `0`,
        "margin-block-start": `0`,
        "margin-block-end": gapEm,
        padding: `0`,
      },
    [`${flow} p:where(:not(.rt-Text):not(.MuiTypography-root))`]: bodyStyle,
    // Trim and reserve the outside of the entire list, once. Applying the
    // profile to each li would enlarge every gap between list items.
    [`${flow} :where(ul, ol)${notWidgetList}`]: {
      ...bodyStyle,
      "margin-inline-start": indentEm,
      "list-style-position": `outside`,
      "list-style-image": `none`,
    },
    // A description list owns no text box (as before), but its terms'
    // normalization resolves at the list, so it follows the container too.
    [`${flow} :where(dl)${notWidgetList}`]: {
      "--type-reference-size": referenceEm,
      "--type-flow-em": `1em`,
    },
    [`${flow} li${notWidgetItem}`]: {
      "margin-block-start": `0`,
      "margin-block-end": halfEm,
      padding: `0`,
    },
    [`${flow} :where(li + li)${notWidgetItem}`]: { "margin-block-start": `0` },
    [`${flow} li${notWidgetItem} > :where(ul, ol)`]: {
      "margin-block-start": halfEm,
      "margin-block-end": halfEm,
      "padding-block": `0`,
      "text-box-trim": `none`,
      "text-box-edge": `ex alphabetic`,
    },
    [`${flow} blockquote`]: {
      ...bodyStyle,
      "margin-inline": indentEm,
    },
    [`${flow} :where(li, blockquote, dd) p`]: {
      "padding-block": `0`,
      "text-box-trim": `none`,
      "text-box-edge": `ex alphabetic`,
    },
    // Native Radix/MUI paragraphs carry a protected role box. Inside a list
    // item they are list text, so this context must beat the host role without
    // changing li > ul/ol's own half-gap margins.
    [`${scope} li > p:is(.rt-Text, .MuiTypography-root)`]: {
      "padding-block": `0`,
      "text-box-trim": `none`,
      "text-box-edge": `ex alphabetic`,
    },
    [`${flow} :where(ul, ol, blockquote) :where(ul, ol), ${flow} :where(ul, ol, blockquote) blockquote`]:
      {
        "padding-block": `0`,
        "text-box-trim": `none`,
      },
    // Keep the edge metadata on descendants: the container's trim propagates
    // to its first/last line, without trimming every interior paragraph.
    [`${flow} li${notWidgetItem} > p`]: { "margin-block-end": halfEm },
    [`${flow} :where(blockquote, li${notWidgetItem}, dd, figure) :last-child`]:
      {
        "margin-block-end": `0`,
      },
    [`${flow} li${notWidgetItem}:last-child`]: { "margin-block-end": `0` },
    // Firefox can give the marker a taller adjusted-font strut than the text.
    [`${flow} li${notWidgetItem}::marker`]: { "line-height": `0` },
    [`${flow} :where(strong, b, dt, th)`]: { "font-weight": boldWeight },
    [`${flow} :where(dt, th)`]: {
      "--type-font-is-bold": `1`,
      "--type-code-is-bold": `1`,
      "--type-flow-em": `calc(var(--type-reference-size) * var(--type-font-scale))`,
      "font-size": activeFontSize,
      "font-size-adjust":
        (bodyFontStyle[`font-size-adjust`] ?? `none`) !== `none`
          ? `var(--type-font-size-adjust, none)`
          : `none`,
      ...nativeFontSizeTokens(),
    },
    [`${flow} :where(code, pre, kbd, samp)`]: { "font-family": codeFamily },
    [`${flow} img`]: { "max-width": `100%`, height: `auto` },
    [`${flow} hr`]: {
      border: `0`,
      height: `1px`,
      background: `rgba(0, 0, 0, 0.2)`,
      "margin-block-end": `calc(${blockMarginBottom} * ${referenceEm} - 1px)`,
    },
    [`${flow} table`]: {
      ...bodyFontStyle,
      "border-collapse": `collapse`,
      width: `100%`,
    },
    [`${flow} :where(td, th)`]: {
      "text-align": `start`,
      "font-variant-numeric": `tabular-nums`,
      "border-block-end": `1px solid rgba(0, 0, 0, 0.12)`,
      "padding-inline": `${rhythm}px`,
      "padding-block-start": `${0.75 * rhythm}px`,
      "padding-block-end": `${0.75 * rhythm - 1}px`,
    },
    [`${flow} :where(th, td):first-child`]: { "padding-inline-start": `0` },
    [`${flow} :where(th, td):last-child`]: { "padding-inline-end": `0` },
    [`${flow} :where(abbr, acronym)`]: {
      "text-decoration": `underline dotted`,
      cursor: `help`,
    },
    [`${flow} :where(sub, sup)`]: {
      "font-size": `75%`,
      "line-height": `0`,
      position: `relative`,
      "vertical-align": `baseline`,
    },
    [`${flow} sub`]: { bottom: `-0.25em` },
    [`${flow} sup`]: { top: `-0.5em` },
  }
}
