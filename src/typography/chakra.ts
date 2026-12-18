import { splitStylesheet } from "./css-optimizer"
import { codeInlineStyle } from "./code-styles"
import { nativeFontSizeTokens, sourceWeightContext } from "./font-normalization"
import { portableFontFamily } from "./portable-block"
import type { Typography } from "./typography"
import { headingRoleProperties, hostTextColor } from "./internal-symbols"

/**
 * Chakra's font size names, the library scale step each one takes, and
 * Chakra's own line height for it (a text style's literal), which applies
 * outside the scope. Chakra names its sizes up to `9xl`; the theme has nine
 * steps, so `2xs` takes step 1 and `6xl`–`9xl` take step 9.
 */
const sizes = [
  [`2xs`, 1, `0.75rem`],
  [`xs`, 1, `1rem`],
  [`sm`, 2, `1.25rem`],
  [`md`, 3, `1.5rem`],
  [`lg`, 4, `1.75rem`],
  [`xl`, 5, `1.875rem`],
  [`2xl`, 6, `2rem`],
  [`3xl`, 7, `2.375rem`],
  [`4xl`, 8, `2.75rem`],
  [`5xl`, 9, `3.75rem`],
  [`6xl`, 9, `4.5rem`],
  [`7xl`, 9, `5.75rem`],
  [`8xl`, 9, undefined],
  [`9xl`, 9, undefined],
] as const
/** Chakra's Input size to the text style its recipe uses, and so its step. */
const inputSteps = {
  "2xs": 1,
  xs: 1,
  sm: 2,
  md: 2,
  lg: 3,
  xl: 3,
  "2xl": 4,
} as const
/** Chakra's button weight (its `medium`). */
const chakraButtonWeight = 500
/** Chakra's font size in this scope, with the face normalization applied. */
const normalizedSize = `calc(var(--type-reference-size) * var(--type-font-scale, 1))`

const declarations = (style: Record<string, string>) =>
  Object.entries(style)
    .map(([property, value]) => `  ${property}: ${value};`)
    .join(`\n`)
const rule = (selector: string, style: Record<string, string>) =>
  `${selector} {\n${declarations(style)}\n}`

/**
 * The system config Chakra takes for its own text styles and recipes
 * (`createSystem(defaultConfig, chakra.system)`). Chakra writes a text
 * style's line height as a literal, and its Input and Heading sizes through
 * recipes, so those are the library's own places to bind the theme's line
 * heights and the face normalization. Every value falls back to Chakra's own
 * outside the scope.
 */
function chakraSystem(typography: Typography) {
  const textStyles: Record<string, unknown> = {}
  const headingSizes: Record<string, unknown> = {}
  for (const [name, step, literal] of sizes) {
    if (name === `2xs`) continue
    textStyles[name] = {
      value: {
        fontSize: normalizedSize,
        lineHeight: `var(--type-line-height-${step}${literal ? `, ${literal}` : ``})`,
        "--type-reference-size": `var(--chakra-font-sizes-${name})`,
      },
    }
    headingSizes[name] = {
      textStyle: name,
      lineHeight: `var(--type-heading-line-height-${step}${literal ? `, ${literal}` : ``})`,
    }
  }
  const inputSizes: Record<string, unknown> = {}
  for (const [name, step] of Object.entries(inputSteps)) {
    const box = typography.inputLineBoxCSS(step)
    if (box) inputSizes[name] = { "--type-input-line-box": box }
  }
  return {
    theme: {
      textStyles,
      recipes: {
        heading: { variants: { size: headingSizes } },
        input: { variants: { size: inputSizes } },
      },
    },
  }
}

/**
 * The Chakra stylesheet layer: Chakra's token variables bound to the theme's
 * scale inside the scope, and Chakra's text and control components bound to
 * the face normalization. Chakra's size props keep working: they resolve to
 * Chakra's own token variables, which point at the theme here.
 */
function chakraStyles(typography: Typography, scope: string): string {
  const o = typography.options
  const root: Record<string, string> = {
    "--chakra-fonts-body": portableFontFamily(typography, `body`),
    "--chakra-fonts-heading": portableFontFamily(typography, `heading`),
    "--chakra-fonts-mono": typography.codeFamily,
    "--chakra-font-weights-normal": String(o.bodyWeight),
    // Chakra's Heading takes its semibold: the theme's heading weight.
    "--chakra-font-weights-semibold": String(o.headerWeight),
  }
  for (const [name, step] of sizes)
    root[`--chakra-font-sizes-${name}`] = `var(--type-size-${step})`
  // Chakra's named line heights are ratios: the body and heading leadings.
  const body = typography.tokens[2]
  if (body.bodyLineHeight)
    root[`--chakra-line-heights-moderate`] = String(
      body.bodyLineHeight / body.fontSize
    )
  if (body.headingLineHeight)
    root[`--chakra-line-heights-shorter`] = String(
      body.headingLineHeight / body.fontSize
    )

  const rules = [rule(scope, root)]
  // Chakra's recipes are in `@layer recipes`, which any unlayered rule
  // outranks, the core's role rules on `p` and `h1`–`h6` among them. The
  // library's own size and line height (Chakra's text styles, which carry the
  // theme's values and the face normalization above) are the ones to keep:
  // `revert-layer` rolls back to them.
  rules.push(
    rule(`${scope} .chakra-heading`, {
      ...typography.fontStyle(true, body.fontSize),
      "--type-reference-size": `revert-layer`,
      "font-size": `revert-layer`,
      "line-height": `revert-layer`,
    })
  )
  rules.push(rule(`${scope} .chakra-code`, codeInlineStyle(typography)))

  // Controls: buttons take the button face and editors the input face, as
  // every adapter's controls do. Frames (heights, paddings) stay Chakra's.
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
  // Chakra's buttons keep its medium (500) weight, sized from the face the
  // browser renders at 500 (that face, or the nearest by CSS font matching),
  // as Mantine's buttons are at theirs.
  const buttonRatio = String(typography.faceRatio(chakraButtonWeight))
  const buttonItalicRatio = String(
    typography.faceRatio(chakraButtonWeight, `body`, `italic`)
  )
  rules.push(
    rule(`${scope} .chakra-button`, {
      ...control(`button`),
      "--type-font-normal-ratio": buttonRatio,
      "--type-font-italic-ratio": buttonItalicRatio,
      "--type-font-bold-ratio": buttonRatio,
      "--type-font-bold-italic-ratio": buttonItalicRatio,
    })
  )
  const editor = `${scope} input.chakra-input:is(:not([type]),[type="text"])`
  // The editor is the input line box. Chakra's editor has a fixed height
  // (--input-height, its frame, border included); an auto height held at that
  // height by min/max-height keeps the authored line-height in Chromium,
  // which otherwise lays a fixed-height editor's line out at normal. The
  // engine centers the line box in the content box, and a taller line box
  // spills past it: content boxes do not clip (decisions by Kyle Mathews,
  // 2026-12-11: a fixed-height host keeps its content box; 2026-12-12: the
  // input line box covers the face's ink in every clipping engine, and a
  // taller line box spills into the padding). The box per size comes from
  // Chakra's input recipe (`system`); without the face's vertical metrics it
  // is unverified and the editor keeps the engine's own.
  rules.push(
    rule(editor, {
      ...control(`input`),
      "line-height": `var(--type-input-line-box, normal)`,
      height: `auto`,
      "min-height": `var(--input-height)`,
      "max-height": `var(--input-height)`,
      position: `relative`,
      top: `var(--type-input-offset, 0px)`,
      ...(typography.inputSourceStatus.some(
        (binding) => binding.status === `ready`
      )
        ? { "font-family": `var(--type-input-family, inherit)` }
        : {}),
    })
  )
  return rules.join(`\n\n`)
}

/**
 * Scoped CSS for Chakra UI (v3), plus props for its root and each portalled
 * popup, and the system config Chakra takes. Chakra's token variables (font
 * sizes, line heights, families, weights) take the theme's values inside the
 * scope, and Text, Heading, Code, Button and Input take its face
 * normalization; Chakra's size props and text styles keep selecting their
 * sizes. Controls keep Chakra's frames.
 *
 * Build Chakra's system with `createSystem(defaultConfig, chakra.system)`:
 * its text styles and recipes carry the theme's line heights and the face
 * normalization. Spread rootProps on a wrapper inside ChakraProvider and
 * rootProps or portalProps on each popup's `Positioner` (Dialog, Popover,
 * Menu). The CSS is unlayered, so it wins over Chakra's layered styles in
 * either load order. No Chakra or React runtime is imported. Unverified
 * Inter-normal evidence returns no CSS.
 */
export function createChakraThemeOptions(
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
  })}\n\n${chakraStyles(typography, scope)}`
  return {
    status: `ready` as const,
    /** For `createSystem(defaultConfig, system)`: text styles and recipes. */
    system: chakraSystem(typography),
    rootProps: { className, "data-typography-scope": `` },
    portalProps: { className, "data-typography-scope": `` },
    css,
    /** `css` split for `<link rel="stylesheet" media>`, in order. */
    stylesheets: splitStylesheet(css),
  }
}
