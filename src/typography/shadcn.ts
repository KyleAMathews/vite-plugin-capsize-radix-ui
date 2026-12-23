import { snappedPx } from "./font-size-grid"
import { createFlowTextStyle } from "./text-style"
import { createReferenceLayout } from "./reference-layout"
import { optimizeStylesheet, splitStylesheet } from "./css-optimizer"
import { scopeStyles } from "./scope-styles"
import { unnestedRules } from "./stylesheet-shape"
import type { Typography } from "./typography"
import { baseUIThemePacket } from "./base-ui-packet"
import { scalarStylesheet } from "./stylesheet"
import { nativeFontSizeTokens } from "./font-normalization"
import { resizedCodeSourceStyle } from "./code-styles"

// Tailwind4 native rem relationships; independent of the semantic heading scale.
const nativeText = {
  "2xl": 1.5,
  "3xl": 1.875,
  "4xl": 2.25,
  "5xl": 3,
  "6xl": 3.75,
  "7xl": 4.5,
  "8xl": 6,
  "9xl": 8,
  base: 1,
  lg: 1.125,
  sm: 0.875,
  xl: 1.25,
  xs: 0.75,
}
const declarations = (style: Record<string, string>) =>
  Object.entries(style)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join(`\n`)

/**
 * Optional Tailwind4/new-york-v4 integration. Mount CSS once, spread rootProps
 * and portalProps on marked scopes, and labelProps around protected button text.
 * Tailwind's native --spacing scales every utility that consumes it, including
 * frame sizes and icons. Inline overrides remain ordinary CSS. No component
 * runtime is imported. Distinct themes need distinct single CSS class names.
 *
 * Native shadcn inputs decorate the editor itself. Attach observeControlInputs
 * to redistribute existing vertical padding without moving that border. The
 * mounted editor reports aligned or unverified when its padding cannot fit.
 */
function createShadcnScalarThemeOptions(
  typography: Typography,
  {
    className = `typography`,
    density = 1,
  }: { className?: string; density?: number } = {}
) {
  const base = typography.tokens[2].fontSize
  const requests = [
    ...Object.values(nativeText).map((ratio) => ({
      size: base * ratio,
      leading: typography.options.baseLineHeight,
    })),
    {
      size: base * nativeText.lg,
      leading: typography.options.headerLineHeight,
    },
  ]
  const missingSizes = [
    ...new Set([
      ...typography.referenceStatus.missingSizes,
      ...requests
        .filter(
          ({ size, leading }) =>
            typography.resolveLineHeight(size, leading) === null
        )
        .map(({ size }) => size),
    ]),
  ].sort((a, b) => a - b)
  if (missingSizes.length)
    return { status: `unverified` as const, missingSizes }
  // The same referenceStatus was checked above; the shared scoped core is ready.
  const core = baseUIThemePacket(
    typography,
    { className, density },
    (options) => typography[scalarStylesheet](options)
  ) as Extract<ReturnType<typeof baseUIThemePacket>, { status: `ready` }>
  // A native input's line box at a utility size (relative to the base size),
  // or the engine's own when the input face's metrics are unknown.
  const inputLine = (ratio: number) => {
    const size = base * ratio
    const box = typography.inputLineBoxValue(
      size,
      typography.resolveLineHeight(size, typography.options.baseLineHeight)!
    )
    return box ?? `normal`
  }
  const tokens: Record<string, string> = {
    ...nativeFontSizeTokens(),
    "--spacing": `${(parseFloat(typography.rhythm()) * density) / 4}px`,
  }
  for (const [name, ratio] of Object.entries(nativeText)) {
    const size = base * ratio
    tokens[`--type-utility-size-${name}`] = snappedPx(size)
    tokens[`--text-${name}--line-height`] =
      `${typography.resolveLineHeight(size, typography.options.baseLineHeight)!}px`
  }
  // Native utilities carry the reference intent to nested emphasis/code. They
  // do not assign font-size: inline CSS remains the browser's physical size.
  // These are Tailwind4's default breakpoints for this pinned integration.
  // Tailwind prefixes such as 2xl need an escaped leading CSS identifier digit.
  const utilityRules = (prefix = ``) => {
    const requests = Object.entries(nativeText).map(([name, ratio]) => ({
      name,
      className: `${prefix.replace(/^[0-9]/, (digit) => `\\3${digit} `)}text-${name}`,
      selector: `:scope :where(.${prefix.replace(/^[0-9]/, (digit) => `\\3${digit} `)}text-${name})`,
      size: base * ratio,
      ratio,
    }))
    // Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-15: the adapter
    // maps utilities. Tailwind's utilities sit in a cascade layer, which any
    // unlayered element rule beats, so on an element the theme styles the
    // utility's step is restated unlayered with the class's weight (0,1,0):
    // the author's utility wins over the element rules and the text keeps the
    // theme's size, line height and trim for that step. The adapter's own
    // slot roles (the dialog title, below) still win by order.
    const styled = requests.map(({ name, className, size }) => {
      const line = typography.resolveLineHeight(
        size,
        typography.options.baseLineHeight
      )!
      const layout = createReferenceLayout({
        fontSize: size,
        lineHeight: line / size,
        profile: typography.options.profile,
      })
      const trim = createFlowTextStyle({
        fontSize: size,
        lineHeight: line / size,
        profile: typography.options.profile,
      })
      return `:scope :where(.${className}:is(p, h1, h2, h3, h4, h5, h6, ul, ol, li, blockquote)) {\n${declarations(
        {
          "font-size": `var(--text-${name})`,
          "line-height": `var(--tw-leading, var(--text-${name}--line-height))`,
          "text-box": trim[`text-box`]!,
          "padding-block-start": trim[`padding-block-start`]!,
          "padding-block-end": trim[`padding-block-end`]!,
          // As a flow block, the step's own reference line box (block-flow.ts).
          "--type-line-start": layout[`--type-line-start`]!,
          "--type-line-end": layout[`--type-line-end`]!,
        }
      )}\n}`
    })
    const inputs = requests.map(
      ({ selector, ratio }) =>
        `${selector}:where(input[data-slot="input"]) {\n  line-height: ${inputLine(ratio)};\n}`
    )
    // The typed captures still compute on each actual matching utility element.
    // Only their common formula is shared; every utility owns its source size.
    const captures = Object.fromEntries(
      Object.keys(resizedCodeSourceStyle(1)).map((property) => [
        property,
        `calc(var(--type-utility-code-reference) * var(${property.replace(`--type-code-`, `--type-source-code-`).replace(/-size$/, `-ratio`)}))`,
      ])
    )
    return [
      `${requests.map(({ selector }) => selector).join(`,\n`)} {\n${declarations(captures)}\n}`,
      ...requests.map(
        ({ selector, size }) =>
          `${selector} {\n${declarations({
            "--type-reference-size": snappedPx(size),
            "--type-flow-em": `calc(var(--type-reference-size) * var(--type-font-scale))`,
            "--type-utility-code-reference": snappedPx(size),
            "--type-code-source-line-height": `${typography.resolveLineHeight(size, typography.options.baseLineHeight)!}px`,
          })}\n}`
      ),
      ...inputs,
      ...styled,
    ].join(`\n`)
  }
  const utilityCSS = [
    utilityRules(),
    ...Object.entries({ sm: 40, md: 48, lg: 64, xl: 80, "2xl": 96 }).map(
      ([prefix, rem]) => `@media (min-width: ${rem}rem) {
${utilityRules(`${prefix}\\:`)}
}`
    ),
  ].join(`\n`)
  const title = {
    ...typography.fontStyle(true, base * nativeText.lg),
    "font-family": unnestedRules(typography.toJSON({ scope: `:scope` }))[
      `:where(:scope .type-flow) > :where(h1:not(.rt-Heading):not(.MuiTypography-root))`
    ][`font-family`],
    "font-weight": String(typography.options.headerWeight),
    color: typography.options.headerColor,
    "line-height": `${typography.resolveLineHeight(base * nativeText.lg, typography.options.headerLineHeight)!}px`,
  }
  return {
    status: `ready` as const,
    rootProps: core.rootProps,
    portalProps: core.portalProps,
    labelProps: core.labelProps,
    nativeInputGeometry: {
      status: `unverified` as const,
      reason: `decorated-editor` as const,
    },
    css: `${core.css}\n${scopeStyles(
      `.${className}`,
      `:scope {
${declarations(tokens)}
}
:scope :where([data-slot="button"]) {
  font-family: inherit;
  --type-font-is-bold: 0;
  --type-font-normal-ratio: var(--type-font-button-ratio);
  --type-font-italic-ratio: var(--type-font-button-italic-ratio);
  --type-font-bold-ratio: var(--type-font-button-ratio);
  --type-font-bold-italic-ratio: var(--type-font-button-italic-ratio);
  font-size-adjust: none;
${declarations(nativeFontSizeTokens())}
}
:scope :where(input[data-slot="input"]) {
  font-family: var(--type-input-family, inherit);
  line-height: ${inputLine(1)};
  font-size-adjust: none;
${declarations(nativeFontSizeTokens())}
}
${utilityCSS}
/* A medium-weight utility is emphasis: it keeps the font designer's sizing at
   the surrounding em (the published medium ratio is the base face's), and its
   inline code matches the medium face there. */
:scope :where(.font-medium) {
  --type-font-is-bold: 0;
  --type-font-normal-ratio: var(--type-font-medium-ratio);
  --type-font-italic-ratio: var(--type-font-medium-italic-ratio);
  --type-font-bold-ratio: var(--type-font-medium-ratio);
  --type-font-bold-italic-ratio: var(--type-font-medium-italic-ratio);
  --type-code-is-bold: 0;
  --type-code-normal-size: var(--type-code-medium-size);
  --type-code-italic-size: var(--type-code-medium-italic-size);
  --type-source-code-normal-ratio: var(--type-source-code-medium-ratio);
  --type-source-code-italic-ratio: var(--type-source-code-medium-italic-ratio);
${declarations(nativeFontSizeTokens())}
}
/* A button is a native control whose base face is medium, also when it carries
   the medium utility: it keeps the button's own em. */
:scope :where([data-slot="button"].font-medium) {
  --type-font-normal-ratio: var(--type-font-button-ratio);
  --type-font-italic-ratio: var(--type-font-button-italic-ratio);
  --type-font-bold-ratio: var(--type-font-button-ratio);
  --type-font-bold-italic-ratio: var(--type-font-button-italic-ratio);
  --type-code-normal-size: var(--type-code-button-size);
  --type-code-italic-size: var(--type-code-button-italic-size);
  --type-code-bold-size: var(--type-code-button-bold-size);
  --type-code-bold-italic-size: var(--type-code-button-bold-italic-size);
  --type-source-code-normal-ratio: var(--type-source-code-button-ratio);
  --type-source-code-italic-ratio: var(--type-source-code-button-italic-ratio);
  --type-source-code-bold-ratio: var(--type-source-code-button-bold-ratio);
  --type-source-code-bold-italic-ratio: var(--type-source-code-button-bold-italic-ratio);
${declarations(nativeFontSizeTokens())}
}
:scope :where([data-slot="dialog-title"]) {
${declarations(title)}
}
`
    )}`,
  }
}

/** Tailwind utility metadata and --spacing follow the shared recipe schedule. */
export function createShadcnThemeOptions(
  typography: Typography,
  options: { className?: string; density?: number } = {}
) {
  const result = createShadcnScalarThemeOptions(typography, options)
  if (result.status !== `ready`) return result
  for (const { query, theme } of typography.responsiveVariants) {
    const next = createShadcnScalarThemeOptions(theme, options)
    if (next.status !== `ready`) return next
    result.css += `\n${query} {\n${next.css}\n}`
  }
  result.css = optimizeStylesheet(result.css)
  return { ...result, stylesheets: splitStylesheet(result.css) }
}
