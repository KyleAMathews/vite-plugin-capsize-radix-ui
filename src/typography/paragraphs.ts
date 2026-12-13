import type { Quantity } from "./quantities"
import type { Typography, Stylesheet } from "./typography"
import { flowEnd, flowParent } from "./block-flow"

/** Structural block spacing stays separate from paragraph separation. */
export type ParagraphSeparation =
  | { mode: `gap` }
  | { mode: `indent`; indent?: Quantity }

export function paragraphTokens(theme: Typography): Record<string, string> {
  const recipe = theme.options.paragraphSeparation
  const indent =
    recipe.mode === `indent`
      ? theme.resolve(recipe.indent ?? { basis: `body`, value: 1 })!
      : 0
  return {
    "--type-paragraph-gap":
      recipe.mode === `gap`
        ? theme.rhythm(theme.options.blockMarginBottom)
        : `0px`,
    "--type-paragraph-indent": `${indent}px`,
  }
}

/** Only the implicit end gap of an immediately preceding paragraph is spent. */
export function paragraphStyles(theme: Typography, scope: string): Stylesheet {
  // Plain-element rules weigh only their own selector (see prose-styles.ts);
  // pair rules apply to a flow parent's children at any depth (block-flow.ts).
  const flow = `:where(${scope})`,
    parent = flowParent(scope)
  const rules: Stylesheet = {
    [`${flow} p`]: { "text-indent": `0px` },
    [`${flow} p + p`]: { "text-indent": `var(--type-paragraph-indent)` },
  }
  const gap =
    theme.options.paragraphSeparation.mode === `indent`
      ? `0px`
      : theme.rhythm(theme.options.blockMarginBottom)
  Object.assign(rules, {
    [`${flow} p:has(+ p)`]: { "--type-prose-gap": gap },
    [`${parent} > p:where(:not(.rt-Text):not(.MuiTypography-root)):has(+ p)`]: {
      "margin-block-end": flowEnd(
        `${gap} + max(0px, var(--type-after-offset, 0px))`
      ),
    },
    [`${parent} > p.rt-Text:has(+ p)`]: {
      "margin-block-end": flowEnd(
        `var(--margin-bottom, ${gap}) + max(0px, var(--type-after-offset, 0px))`
      ),
    },
    [`${parent} > p.MuiTypography-root:has(+ p)`]: {
      "margin-block-end": flowEnd(
        `var(--type-margin-end, ${gap}) + max(0px, var(--type-after-offset, 0px))`
      ),
    },
    [`${flow} li > p:is(.rt-Text,.MuiTypography-root):has(+ p)`]: {
      "margin-block-end": `var(--type-margin-end, var(--margin-bottom, ${theme.options.paragraphSeparation.mode === `indent` ? `0px` : theme.rhythm(theme.options.blockMarginBottom / 2)}))`,
    },
    [`${flow} :where(blockquote, dd) > p:where(:not(.rt-Text):not(.MuiTypography-root)):has(+ p)`]:
      { "margin-block-end": gap },
    [`${flow} li > p:where(:not(.rt-Text):not(.MuiTypography-root)):has(+ p)`]:
      {
        "margin-block-end":
          theme.options.paragraphSeparation.mode === `indent`
            ? `0px`
            : theme.rhythm(theme.options.blockMarginBottom / 2),
      },
  })
  return rules
}
