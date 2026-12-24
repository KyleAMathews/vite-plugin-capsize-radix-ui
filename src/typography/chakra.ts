import { splitStylesheet } from "./css-optimizer"
import { notWidgetItem } from "./block-flow"
import { snappedPx } from "./font-size-grid"
import { codeInlineStyle } from "./code-styles"
import { nativeFontSizeTokens, sourceWeightContext } from "./font-normalization"
import { integrationSpacingUnit } from "./integration-spacing"
import { portableFontFamily } from "./portable-block"
import { createReferenceLayout } from "./reference-layout"
import { createTextStyle } from "./text-style"
import type { Typography } from "./typography"
import {
  headingRoleProperties,
  hostTextColor,
  scaleStepToken,
} from "./internal-symbols"

/**
 * Chakra's font size names, the theme's scale step each one takes, and
 * Chakra's own line height for it (a text style's literal), which applies
 * outside the scope. `xs`–`5xl` are the theme's nine tokens (steps 1–9). The
 * theme has no token for `2xs` and `6xl`–`9xl`: they come from its own
 * `scale()`, one step below step 1 and beyond step 9 at that step's spacing,
 * so every size stays distinct and follows the theme (decision by Kyle Mathews
 * (GitHub KyleAMathews), 2026-12-18).
 */
const sizes = [
  [`2xs`, -0.75, `0.75rem`],
  [`xs`, -0.5, `1rem`],
  [`sm`, -0.25, `1.25rem`],
  [`md`, 0, `1.5rem`],
  [`lg`, 0.25, `1.75rem`],
  [`xl`, 0.5, `1.875rem`],
  [`2xl`, 0.75, `2rem`],
  [`3xl`, 1, `2.375rem`],
  [`4xl`, 1.5, `2.75rem`],
  [`5xl`, 2, `3.75rem`],
  [`6xl`, 2.5, `4.5rem`],
  [`7xl`, 3, `5.75rem`],
  [`8xl`, 3.5, undefined],
  [`9xl`, 4, undefined],
] as const
/** Chakra's spacing tokens, in native rem: token N is N * 4 px. */
const spacingTokens = [
  `0.5`,
  `1`,
  `1.5`,
  `2`,
  `2.5`,
  `3`,
  `3.5`,
  `4`,
  `4.5`,
  `5`,
  `6`,
  `7`,
  `8`,
  `9`,
  `10`,
  `11`,
  `12`,
  `14`,
  `16`,
  `20`,
  `24`,
  `28`,
  `32`,
  `36`,
  `40`,
  `44`,
  `48`,
  `52`,
  `56`,
  `60`,
  `64`,
  `72`,
  `80`,
  `96`,
] as const
/** The theme's nine tokens, by scale step. */
const tokenSteps = [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2]
/** The size, body line height and heading line height of a scale step. */
function stepValues(typography: Typography, step: number) {
  const index = tokenSteps.indexOf(step)
  if (index >= 0)
    return {
      size: `var(--type-size-${index + 1})`,
      body: `var(--type-line-height-${index + 1})`,
      heading: `var(--type-heading-line-height-${index + 1})`,
    }
  const token = typography[scaleStepToken](step)
  return {
    size: typography.scale(step)[`--type-reference-size`]!,
    body: `${token.bodyLineHeight}px`,
    heading: `${token.headingLineHeight}px`,
  }
}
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
function chakraSystem(typography: Typography, scope: string) {
  const textStyles: Record<string, { value: Record<string, string | object> }> =
    {}
  const headingSizes: Record<
    string,
    { textStyle: string; lineHeight: string }
  > = {}
  for (const [name, step, literal] of sizes) {
    const values = stepValues(typography, step)
    const fallback = (value: string) =>
      value.startsWith(`var(`) && literal
        ? `${value.slice(0, -1)}, ${literal})`
        : value
    // Only flow blocks take the exterior reserve; labels, badges and controls
    // keep Chakra's padding. The values follow the scope's responsive theme,
    // while 1ex and the flow padding resolve on the receiving element.
    const reserve = (kind: `body` | `heading`) => {
      const prefix = `--type-chakra-${name}-${kind}`
      return {
        [`${scope} &:is(p, div, h1, h2, h3, h4, h5, h6)`]: {
          "--type-line-start": `var(${prefix}-start)`,
          "--type-line-end": `var(${prefix}-end)`,
          "padding-block-start": `var(--type-flow-pad-start, var(${prefix}-pad-start))`,
          "padding-block-end": `var(--type-flow-pad-end, var(${prefix}-pad-end))`,
        },
      }
    }
    textStyles[name] = {
      value: {
        ...reserve(`body`),
        fontSize: normalizedSize,
        lineHeight: `var(--type-chakra-${name}-body-line, ${fallback(values.body)})`,
        "--type-reference-size": `var(--chakra-font-sizes-${name})`,
        "--type-flow-em": `calc(var(--type-reference-size) * var(--type-font-scale, 1))`,
      },
    }
    headingSizes[name] = {
      textStyle: name,
      ...reserve(`heading`),
      lineHeight: `var(--type-chakra-${name}-heading-line, ${fallback(values.heading)})`,
    }
  }
  const inputSizes: Record<string, Record<`--type-input-line-box`, string>> = {}
  for (const [name, step] of Object.entries(inputSteps)) {
    const box = typography.inputLineBoxCSS(step)
    if (box)
      inputSizes[name] = {
        "--type-input-line-box": `var(--type-chakra-input-${name}, ${box})`,
      }
  }
  return {
    theme: {
      textStyles,
      // Prose lists trim their first and last lines as a whole. Chakra's
      // plain inline-flex items both sit side by side in a flow root and stop
      // that trim from reaching their lines, so use the prose item role.
      slotRecipes: {
        list: {
          slots: [`root`, `item`, `indicator`],
          variants: {
            variant: {
              plain: {
                item: {
                  [`${scope} &${notWidgetItem}`]: {
                    display: `list-item`,
                    listStyleType: `none`,
                  },
                },
              },
            },
          },
        },
      },
      recipes: {
        link: {
          base: { [`${scope} &`]: { color: `inherit` } },
        },
        // The Heading recipe takes the theme's heading weight (Chakra's own
        // weight tokens stay Chakra's; decision 2026-12-18).
        heading: {
          base: {
            fontWeight: `var(--type-chakra-heading-weight, ${typography.options.headerWeight})`,
          },
          variants: { size: headingSizes },
        },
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
function chakraStyles(
  typography: Typography,
  scope: string,
  density: number
): string {
  const root: Record<string, string> = {
    "--chakra-fonts-body": portableFontFamily(typography, `body`),
    "--chakra-fonts-heading": portableFontFamily(typography, `heading`),
    "--chakra-fonts-mono": typography.codeFamily,
  }
  root[`--type-chakra-heading-weight`] = String(typography.options.headerWeight)
  for (const [name, step] of sizes) {
    const values = stepValues(typography, step)
    const token = typography[scaleStepToken](step)
    root[`--chakra-font-sizes-${name}`] = values.size
    for (const kind of [`body`, `heading`] as const) {
      const lineHeight =
        kind === `body` ? token.bodyLineHeight : token.headingLineHeight
      const options = {
        fontSize: token.fontSize,
        lineHeight: lineHeight! / token.fontSize,
        profile: typography.options.profile,
      }
      const layout = createReferenceLayout(options)
      const trim = createTextStyle(options)
      const prefix = `--type-chakra-${name}-${kind}`
      root[`${prefix}-line`] = values[kind]
      root[`${prefix}-start`] = layout[`--type-line-start`]!
      root[`${prefix}-end`] = layout[`--type-line-end`]!
      root[`${prefix}-pad-start`] = trim[`padding-block-start`]!
      root[`${prefix}-pad-end`] = trim[`padding-block-end`]!
    }
  }
  for (const [name, step] of Object.entries(inputSteps)) {
    const box = typography.inputLineBoxCSS(step)
    if (box) root[`--type-chakra-input-${name}`] = box
  }
  // Chakra's spacing tokens are native px (token N is 4N px), scaled to the
  // theme's rhythm and density as the Mantine and Radix adapters scale theirs
  // (decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-18). Chakra's
  // size tokens, its control frames, stay Chakra's.
  const unit = integrationSpacingUnit(
    Number.parseFloat(typography.rhythm()),
    density
  )
  for (const token of spacingTokens)
    root[`--chakra-spacing-${token.replace(`.`, `\\.`)}`] =
      `${Number.parseFloat(token) * 4 * unit}px`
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
      // The size's own exterior reserve, not the hN role's at another step.
      "--type-line-start": `revert-layer`,
      "--type-line-end": `revert-layer`,
      "padding-block-start": `revert-layer`,
      "padding-block-end": `revert-layer`,
    })
  )
  rules.push(
    rule(`${scope} .chakra-code`, {
      ...codeInlineStyle(typography),
    })
  )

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
  // as Mantine's buttons are at theirs (decision by Kyle Mathews (GitHub
  // KyleAMathews), 2026-12-11: buttons keep their library's weight, sized
  // from that face).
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
  // Chakra's default text style carries no class: a Text without a textStyle
  // is a bare p, so neither Chakra's recipes nor the prose boundary's em
  // reference (which would cycle with a font size that reads it) can size it.
  // The scope's classless p takes the body role here, from the theme's own
  // physical px: a literal, because the core's size tokens sit inside `@scope`
  // and a portalled popup's Positioner carries the scope boundary attribute
  // (decision by Kyle Mathews, GitHub KyleAMathews, 2026-12-18).
  const bodyPhysical = typography.scale(0).fontSize
  rules.push(
    rule(
      `${scope} p:where(:not(.rt-Text):not(.MuiTypography-root)):is([class=""], :not([class]))`,
      {
        "font-size": bodyPhysical,
        "line-height": body.bodyLineHeight
          ? String(body.bodyLineHeight / Number.parseFloat(bodyPhysical))
          : `revert-layer`,
        // The reference stays the authored px: emphasis inside reads it over
        // its own face's scale, exactly as it does inside a scoped p.
        "--type-reference-size": snappedPx(
          Number.parseFloat(typography.options.baseFontSize)
        ),
      }
    )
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
  })}\n\n${chakraStyles(typography, scope, density)}${typography.responsiveVariants
    .map(
      ({ query, theme }) =>
        `\n\n${query} {\n${chakraStyles(theme, scope, density)}\n}`
    )
    .join(``)}`
  return {
    status: `ready` as const,
    /** For `createSystem(defaultConfig, system)`: text styles and recipes. */
    system: chakraSystem(typography, scope),
    rootProps: { className, "data-typography-scope": `` },
    portalProps: { className, "data-typography-scope": `` },
    css,
    /** `css` split for `<link rel="stylesheet" media>`, in order. */
    stylesheets: splitStylesheet(css),
  }
}
