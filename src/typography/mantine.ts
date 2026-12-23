import { splitStylesheet } from "./css-optimizer"
import { codeInlineStyle } from "./code-styles"
import {
  activeFontSize,
  nativeFontSizeTokens,
  sourceWeightContext,
} from "./font-normalization"
import { integrationSpacingUnit } from "./integration-spacing"
import { portableFontFamily } from "./portable-block"
import { createReferenceLayout } from "./reference-layout"
import { createFlowTextStyle } from "./text-style"
import type { Typography } from "./typography"
import { headingRoleProperties, hostTextColor } from "./internal-symbols"

/** Mantine's size names, and the library scale step each one takes. */
const sizes = [
  [`xs`, 1],
  [`sm`, 2],
  [`md`, 3],
  [`lg`, 4],
  [`xl`, 5],
] as const
/** Mantine's button weight (its `--button-fw` default). */
const mantineButtonWeight = 600
/** Mantine's default spacing scale, native px. */
const spacing = { xs: 10, sm: 12, md: 16, lg: 20, xl: 32 }

const declarations = (style: Record<string, string>) =>
  Object.entries(style)
    .map(([property, value]) => `  ${property}: ${value};`)
    .join(`\n`)
const rule = (selector: string, style: Record<string, string>) =>
  `${selector} {\n${declarations(style)}\n}`

/**
 * The face context of an element whose size is a Mantine size variable:
 * `reference` is the element's unnormalized (reference) size, and the font
 * size is that size times the face's normalization at this element.
 */
function faceContext(
  typography: Typography,
  reference: string,
  heading = false
): Record<string, string> {
  return {
    ...typography.fontStyle(heading, typography.tokens[2].fontSize),
    "--type-reference-size": reference,
    "font-size": activeFontSize,
  }
}

/**
 * The Mantine stylesheet layer: Mantine's CSS variables bound to the theme's
 * scale inside the scope, and Mantine's text components bound to the face
 * normalization. Size props keep working: Mantine resolves `size` to its own
 * size variables, which point at the theme's tokens here.
 */
function mantineStyles(
  typography: Typography,
  scope: string,
  density: number
): string {
  const o = typography.options
  const unit = integrationSpacingUnit(
    Number.parseFloat(typography.rhythm()),
    density
  )
  const root: Record<string, string> = {
    "--mantine-font-family": portableFontFamily(typography, `body`),
    "--mantine-font-family-headings": portableFontFamily(typography, `heading`),
    "--mantine-font-family-monospace": typography.codeFamily,
    "--mantine-line-height": `var(--type-line-height-3)`,
    "--mantine-heading-font-weight": String(o.headerWeight),
  }
  for (const [name, step] of sizes) {
    root[`--mantine-font-size-${name}`] = `var(--type-size-${step})`
    root[`--mantine-line-height-${name}`] = `var(--type-line-height-${step})`
  }
  // Title order N takes the library's hN in this scope (typography.js's
  // heading steps). Decision by Kyle Mathews (GitHub KyleAMathews),
  // 2026-12-12: the default scale is typography.js's; Radix's token steps
  // apply only with the Radix adapter.
  for (let n = 1; n <= 6; n++) {
    root[`--mantine-h${n}-font-size`] = `var(--type-h${n}-size)`
    root[`--mantine-h${n}-line-height`] = `var(--type-h${n}-line-height)`
    root[`--mantine-h${n}-font-weight`] = String(o.headerWeight)
  }
  for (const [name, px] of Object.entries(spacing))
    root[`--mantine-spacing-${name}`] = `${px * unit}px`

  const rules = [rule(scope, root)]
  // Mantine's own rules are single classes (or a class in @layer mantine);
  // these carry the scope class too, so they win in either load order.
  rules.push(
    rule(`${scope} .mantine-Text-root`, {
      ...faceContext(typography, `var(--text-fz, var(--mantine-font-size-md))`),
      "line-height": `var(--text-lh, var(--mantine-line-height-md))`,
    })
  )
  // Mantine's own Text.css zeroes margin and padding at its class weight,
  // which would drop the block role's exterior reserve (decision by Kyle
  // Mathews, GitHub KyleAMathews, 2026-12-16: flow blocks are reference line
  // boxes; standalone text keeps its protected box). Each size's rule
  // restates the role's trim packet at the adapter's class weight, and the
  // flow pad reads the context's --type-flow-pad-start first, as every flow
  // block's does.
  for (const [name, step] of sizes) {
    const token = typography.tokens[step - 1]
    const leading = token.bodyLineHeight! / token.fontSize
    const trim = createFlowTextStyle({
      fontSize: token.fontSize,
      lineHeight: leading,
      profile: o.profile,
    })
    const layout = createReferenceLayout({
      fontSize: token.fontSize,
      lineHeight: leading,
      profile: o.profile,
    })
    const wrapper =
      name === `md`
        ? `:is([data-size="md"], :not([data-size]))`
        : `[data-size="${name}"]`
    rules.push(
      rule(`${scope} .mantine-Text-root${wrapper}`, {
        "--type-line-start": layout[`--type-line-start`]!,
        "--type-line-end": layout[`--type-line-end`]!,
        "padding-block-start": trim[`padding-block-start`]!,
        "padding-block-end": trim[`padding-block-end`]!,
      })
    )
  }
  rules.push(
    rule(`${scope} .mantine-Title-root`, {
      ...faceContext(typography, `var(--title-fz)`, true),
      "font-family": `var(--mantine-font-family-headings)`,
      "line-height": `var(--title-lh)`,
    })
  )
  rules.push(
    rule(`${scope} .mantine-List-root`, {
      ...faceContext(typography, `var(--list-fz, var(--mantine-font-size-md))`),
      "line-height": `var(--list-lh, var(--mantine-line-height-md))`,
    })
  )
  rules.push(rule(`${scope} .mantine-Code-root`, codeInlineStyle(typography)))

  // Controls: buttons take the button face and editors the input face, as
  // every adapter's controls do. Frames (heights, paddings) stay Mantine's.
  const control = (owner: `button` | `input`) => ({
    ...nativeFontSizeTokens(),
    "font-size-adjust": typography.normalizedFontSizeAdjust,
    ...sourceWeightContext(owner),
    "--type-font-is-bold": `0`,
    "--type-font-normal-ratio": `var(--type-font-${owner}-ratio)`,
    "--type-font-italic-ratio": `var(--type-font-${owner}-italic-ratio)`,
    "--type-font-bold-ratio": `var(--type-font-${owner}-ratio)`,
    "--type-font-bold-italic-ratio": `var(--type-font-${owner}-italic-ratio)`,
  })
  // Mantine's buttons keep its 600 weight, sized from the face the browser
  // renders at 600 (that face, or the nearest by CSS font matching), not the
  // library's 500 button face (decision by Kyle Mathews, 2026-12-12).
  const buttonRatio = String(typography.faceRatio(mantineButtonWeight))
  const buttonItalicRatio = String(
    typography.faceRatio(mantineButtonWeight, `body`, `italic`)
  )
  rules.push(
    rule(`${scope} .mantine-Button-root`, {
      ...control(`button`),
      "--type-font-normal-ratio": buttonRatio,
      "--type-font-italic-ratio": buttonItalicRatio,
      "--type-font-bold-ratio": buttonRatio,
      "--type-font-bold-italic-ratio": buttonItalicRatio,
      "font-weight": String(mantineButtonWeight),
      "font-family": `var(--mantine-font-family)`,
      "--type-reference-size": `var(--button-fz, var(--mantine-font-size-sm))`,
      "--type-flow-em": `calc(var(--type-reference-size) * var(--type-font-scale))`,
      "font-size": activeFontSize,
    })
  )
  const editor = `${scope} input.mantine-Input-input:is(:not([type]),[type="text"])`
  rules.push(
    rule(editor, {
      ...control(`input`),
      "--type-reference-size": `var(--_input-fz, var(--input-fz, var(--mantine-font-size-md)))`,
      "--type-flow-em": `calc(var(--type-reference-size) * var(--type-font-scale))`,
      "font-size": activeFontSize,
      // Without the face's vertical metrics the line box is unverified: the
      // editor keeps the engine's own (the size rules below replace it).
      "line-height": `normal`,
      position: `relative`,
      top: `var(--type-input-offset, 0px)`,
      ...(typography.inputSourceStatus.some(
        (binding) => binding.status === `ready`
      )
        ? { "font-family": `var(--type-input-family, inherit)` }
        : {}),
    })
  )
  // The editor is the input line box. Mantine's editor has a fixed height
  // (its content box is the frame less its 1px border); an auto height held
  // at that height by min/max-height keeps the authored line-height in
  // Chromium, which otherwise lays a fixed-height editor's line out at
  // normal. The engine centers the line box in the content box, and a
  // taller line box spills past it: content boxes do not clip (decisions by
  // Kyle Mathews, 2026-12-11: a fixed-height host keeps its content box;
  // 2026-12-12: the input line box covers the face's ink in every clipping
  // engine, and a taller line box spills into the padding).
  for (const [name, step] of sizes) {
    const box = typography.inputLineBoxCSS(step)
    if (!box) continue
    const wrapper =
      name === `sm`
        ? `:is([data-size="sm"], :not([data-size]))`
        : `[data-size="${name}"]`
    rules.push(
      rule(
        `${scope} .mantine-Input-wrapper${wrapper} input.mantine-Input-input:is(:not([type]),[type="text"])`,
        {
          "line-height": box,
          height: `auto`,
          "min-height": `var(--input-size)`,
          "max-height": `var(--input-size)`,
        }
      )
    )
  }
  return rules.join(`\n\n`)
}

/**
 * Scoped CSS for Mantine (v8, CSS-variable theming), plus props for its root
 * and each portalled popup. Mantine's variables (font sizes, line heights,
 * headings, families, spacing) take the theme's values inside the scope, and
 * Text, Title, List, Code, Button and TextInput take its face normalization;
 * Mantine's size props keep selecting their sizes. Controls keep Mantine's
 * frames. Spread rootProps on a wrapper inside MantineProvider and pass
 * portalProps to each portal (`portalProps` on Modal, Popover, Menu,
 * Combobox). Load the CSS after Mantine's styles, or Mantine's in
 * `@layer mantine`; its rules win in either order. No Mantine or React
 * runtime is imported. Unverified Inter-normal evidence returns no CSS.
 */
export function createMantineThemeOptions(
  typography: Typography,
  {
    className = `typography`,
    density = 1,
  }: { className?: string; density?: number } = {}
) {
  if (typography.referenceStatus.status !== `ready`)
    return {
      status: `unverified` as const,
      missingSizes: typography.referenceStatus.missingSizes,
    }
  const scope = `.${className}`
  const css = `${typography.toString({
    scope,
    density,
    [hostTextColor]: true,
    [headingRoleProperties]: true,
  })}\n\n${mantineStyles(typography, scope, density)}`
  return {
    status: `ready` as const,
    /** For MantineProvider's `theme`: the families, for components outside the scope. */
    theme: {
      fontFamily: portableFontFamily(typography, `body`),
      fontFamilyMonospace: typography.codeFamily,
      headings: { fontFamily: portableFontFamily(typography, `heading`) },
    },
    rootProps: { className, "data-typography-scope": `` },
    portalProps: { className, "data-typography-scope": `` },
    css,
    /** `css` split for `<link rel="stylesheet" media>`, in order. */
    stylesheets: splitStylesheet(css),
  }
}
