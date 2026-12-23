import { snappedPx, snapFontSize } from "./font-size-grid"
import { relativeReference } from "./control-layout"
import type { Typography, StyleRules } from "./typography"

const variants = [
  `normal`,
  `bold`,
  `italic`,
  `bold-italic`,
  `regular`,
  `regular-italic`,
  `light`,
  `light-italic`,
  `medium`,
  `medium-italic`,
  `button`,
  `button-italic`,
  `button-bold`,
  `button-bold-italic`,
] as const
// These flags belong to the current source role. A native role that sets its
// own weight resets the bold flag; a size-only inline request inherits it.
const activeSize = `calc(var(--type-code-normal-size) * (1 - var(--type-code-is-bold, 0)) * (1 - var(--type-code-is-italic, 0)) + var(--type-code-bold-size) * var(--type-code-is-bold, 0) * (1 - var(--type-code-is-italic, 0)) + var(--type-code-italic-size) * (1 - var(--type-code-is-bold, 0)) * var(--type-code-is-italic, 0) + var(--type-code-bold-italic-size) * var(--type-code-is-bold, 0) * var(--type-code-is-italic, 0))`

// Registered lengths compute relative units at the source boundary. Untyped
// custom properties would re-evaluate em when nested code changes font size.
function codeLengthRegistrations(): StyleRules {
  return {
    ...referenceSizeRegistration(),
    ...Object.fromEntries(
      variants.map((name) => [
        `@property --type-code-${name}-size`,
        { syntax: `"<length>"`, inherits: `true`, "initial-value": `0px` },
      ])
    ),
  }
}
/**
 * The inherited reference size as a registered length (decision by Kyle
 * Mathews, GitHub KyleAMathews, 2026-12-12): a prose role declares the role's
 * reference em, so it resolves once at that role's boundary against the size
 * the container gave it, and inherits resolved — emphasis and code never
 * re-apply a ratio through nesting, and a container's font-size override
 * reaches them.
 */
export function referenceSizeRegistration(): StyleRules {
  return {
    // The body face's normalization scale, resolved once at the scope root:
    // block code divides its inherited em by it, so a host's re-declaration of
    // `--type-font-scale` above the block (an adapter text style on the block
    // element itself) cannot stand in for the body's.
    [`@property --type-body-scale`]: {
      syntax: `"<number>"`,
      inherits: `true`,
      "initial-value": `1`,
    },
    [`@property --type-reference-size`]: {
      syntax: `"<length>"`,
      inherits: `true`,
      "initial-value": `0px`,
    },
    // The role's rendered em, resolved once at each role boundary (1em there)
    // and inherited resolved: emphasis and strong render at the size their
    // surrounding text renders at, so an inline box never extends its line
    // box by the authored-over-rendered factor's sub-pixel remainder — which
    // Chromium's line-box rounding turns into a whole pixel (the
    // code-inline-leading law's random seed 1510834149).
    [`@property --type-flow-em`]: {
      syntax: `"<length>"`,
      inherits: `true`,
      "initial-value": `0px`,
    },
  }
}
const activeRatio = activeSize.replace(
  /--type-code-(normal|bold|italic|bold-italic)-size/g,
  `--type-source-code-$1-ratio`
)
function codeSubRatios(): Record<string, string> {
  return {
    "--type-code-scale": activeRatio,
    ...Object.fromEntries(
      variants.map((name) => [
        `--type-sub-code-${name}-ratio`,
        `calc(var(--type-source-code-${name}-ratio) / var(--type-code-scale))`,
      ])
    ),
  }
}

/** Relative reductions start from the surrounding physical em. */
export function sourceCodeSubRatios(): Record<string, string> {
  return Object.fromEntries(
    variants.map((name) => [
      `--type-sub-code-${name}-ratio`,
      `calc(var(--type-source-code-${name}-ratio) / var(--type-font-scale, 1))`,
    ])
  )
}

/** Exact source-face ratios and absolute sizes; code tags never rescale them. */
export function codeSourceStyle(
  theme: Pick<Typography, `options` | `resolveLineHeight` | `codeRole`>,
  size: number,
  heading = false,
  /**
   * Relative sizing (decision 2026-12-12): the role's reference em, as
   * relativeReference gives it; the registered code sizes resolve at this
   * boundary (so repeated code nesting still matches once) and scale with a
   * container's font-size override.
   */
  relative?: { em: string; factor: number }
): Record<string, string> {
  const leading = theme.resolveLineHeight(
    size,
    heading ? theme.options.headerLineHeight : theme.options.baseLineHeight
  )
  const result: Record<string, string> = {
    ...sourceCodeSubRatios(),
    "--type-native-control-code-request": snappedPx(size),
    "--type-code-is-bold": `0`,
    "--type-code-source-line-height":
      leading === null
        ? `normal`
        : relative
          ? `calc(${leading / size} * ${relative.em})`
          : `${leading}px`,
  }
  if (relative)
    for (const name of variants)
      result[`--type-code-${name}-size`] =
        `calc(${relative.factor} * 1em * var(--type-sub-code-${name}-ratio))`
  for (const name of variants) {
    const weight =
      name.startsWith(`bold`) || name.startsWith(`button-bold`)
        ? theme.options.boldWeight
        : name.startsWith(`regular`)
          ? theme.options.bodyWeight
          : name.startsWith(`light`)
            ? 300
            : name.startsWith(`medium`) || name.startsWith(`button`)
              ? 500
              : undefined
    const style = name.includes(`italic`) ? `italic` : `normal`
    const baseWeight = name.startsWith(`button`) ? 500 : undefined
    const r = theme.codeRole({
      fontSize: size,
      heading,
      weight,
      style,
      ...(baseWeight ? { baseWeight } : {}),
    })
    const physical = r.physicalFontSize ?? r.fontSize ?? size
    if (!relative) result[`--type-code-${name}-size`] = snappedPx(physical)
    const originalRatio = physical / size
    const unit =
      r.status === `ready`
        ? theme.codeRole({
            fontSize: 1,
            heading,
            weight,
            style,
            ...(baseWeight ? { baseWeight } : {}),
          })
        : undefined
    const coefficient = unit?.status === `ready` ? unit.physicalFontSize : NaN
    const unitSourceX = unit?.status === `ready` ? unit.xHeight : NaN
    result[`--type-source-code-${name}-ratio`] = String(
      r.status === `ready` &&
        size >= 2 ** -1022 &&
        r.fontSize >= 2 ** -1022 &&
        r.xHeight >= 2 ** -1022 &&
        physical >= 2 ** -1022 &&
        Number.isFinite(unitSourceX) &&
        unitSourceX >= 2 ** -1022 &&
        Number.isFinite(originalRatio) &&
        originalRatio >= 2 ** -1022 &&
        Number.isFinite(coefficient) &&
        coefficient >= 2 ** -1022 &&
        Number.isFinite(size * coefficient) &&
        size * coefficient >= 2 ** -1022
        ? coefficient
        : originalRatio
    )
  }
  return result
}
/** Native inline size requests preserve the inherited source font and weight. */
export function resizedCodeSourceStyle(
  size: number,
  leading?: number
): Record<string, string> {
  return {
    "--type-native-control-code-request": snappedPx(size),
    ...Object.fromEntries(
      variants.map((name) => [
        `--type-code-${name}-size`,
        `calc(${snapFontSize(size)}px * var(--type-source-code-${name}-ratio))`,
      ])
    ),
    ...(leading === undefined
      ? {}
      : { "--type-code-source-line-height": `${leading}px` }),
  }
}
export function codeInlineStyle(theme: Typography): Record<string, string> {
  return {
    "font-family": theme.codeFamily,
    "font-size": activeSize,
    "font-size-adjust": `none`,
    "font-style": `inherit`,
    ...codeSubRatios(),
    "line-height": `var(--type-code-inline-line-height, var(--type-code-source-line-height, inherit))`,
  }
}
export function createCodeStyles(theme: Typography, scope: string): StyleRules {
  const code = `:is(code,kbd,samp,.rt-Code):where(:not(pre))`,
    inline = codeInlineStyle(theme),
    blockSize = Number.parseFloat(theme.options.codeBlockFontSize),
    blockRole = theme.codeRole({ fontSize: blockSize, codeBlock: true }),
    blockPhysical = blockRole.physicalFontSize ?? blockSize,
    blockLeading =
      theme.options.codeBlockLineHeight === `body`
        ? theme.tokens[2].bodyLineHeight!
        : theme.resolveLineHeight(blockSize, theme.options.codeBlockLineHeight),
    // The authored-over-rendered factor: the em carries the inherited size,
    // whose rendered value is the root's snapped literal (decision
    // 2026-12-12), so the block's authored size survives it.
    blockRelative = relativeReference(
      Number.parseFloat(theme.options.baseFontSize)
    )
  const rules: StyleRules = {
    ...codeLengthRegistrations(),
    [`${scope} :is(p,h1,h2,h3,h4,h5,h6,li,dt,dd,td,th,figcaption, .rt-Text,.rt-Heading,.MuiTypography-root:not(code,kbd,samp,pre))`]:
      { "--type-code-inline-line-height": `0px` },
    [`${scope} :is(strong:not(.MuiTypography-root),b:not(.MuiTypography-root),.rt-Strong)`]:
      {
        "--type-code-is-bold": `1`,
        "font-weight": String(theme.options.boldWeight),
      },
    [`${scope} :is(em,i,.rt-Em)`]: { "--type-code-is-italic": `1` },
    // Code in a sub or sup scales from the reduced text. A sub or sup that is
    // itself code or code text keeps the enclosing code's sizes: its own
    // font-size reads them, so an em here would be a cycle that engines
    // resolve differently.
    [`${scope} :is(sub,sup):where(:not(${code}, ${code} :is(strong,b,em,i,.rt-Strong,.rt-Em,.rt-Text,.rt-Heading,.MuiTypography-root)))`]:
      Object.fromEntries(
        variants.map((name) => [
          `--type-code-${name}-size`,
          `calc(1em * var(--type-sub-code-${name}-ratio))`,
        ])
      ),
    [`${scope} ${code}`]: inline,
    // A native emphasis merged onto code owns its slant on that same element.
    [`${scope} :is(pre,code,kbd,samp,.rt-Code):is(em,i,.rt-Em)`]: {
      "font-style": `italic`,
    },
    [`${scope} ${code} :where(strong,b,em,i,.rt-Strong,.rt-Em,.rt-Text,.rt-Heading,.MuiTypography-root)`]:
      {
        "font-family": theme.codeFamily,
        "line-height": `inherit`,
        "font-size": activeSize,
        "font-size-adjust": `none`,
        ...codeSubRatios(),
      },
    [`${scope} pre`]: {
      "font-family": theme.codeFamily,
      "font-weight": String(theme.options.bodyWeight),
      "font-style": `normal`,
      // Relative block code (decision by Kyle Mathews, GitHub KyleAMathews,
      // 2026-12-18): the block scales with any container, once and without
      // compounding — the em reads the inherited size (the parent's, so the
      // block's own size declarations cannot cycle it) and divides by the
      // body face's scale, resolved once at the scope root.
      "font-size": `calc(${(blockSize / Number.parseFloat(theme.options.baseFontSize)) * (blockPhysical / blockSize) * blockRelative.factor} * 1em / var(--type-body-scale, 1))`,
      "font-size-adjust": `none`,
      "line-height":
        blockLeading === null
          ? `normal`
          : String(blockLeading / (blockSize * (blockPhysical / blockSize))),
      "overflow-x": `auto`,
    },
    [`${scope} pre :is(strong,b,em,i,.rt-Strong,.rt-Em,.rt-Text,.rt-Heading,.MuiTypography-root), ${scope} pre ${code}, ${scope} pre ${code} *, ${scope} pre ${code} :is(strong,b,em,i,.rt-Strong,.rt-Em)`]:
      {
        "font-size": `inherit`,
        "font-family": `inherit`,
        "font-size-adjust": `inherit`,
        "line-height": `inherit`,
      },
  }
  return rules
}
/** The framework's native weight request wins over theme role defaults. */
export function nativeCodeWeightStyles(
  theme: Typography,
  scope: string
): StyleRules {
  const result: StyleRules = {}
  for (const [name, weight] of [
    [`regular`, theme.options.bodyWeight],
    [`bold`, theme.options.boldWeight],
    [`light`, 300],
    [`medium`, 500],
  ] as const) {
    const normal = name
    const italic = `${name}-italic`
    result[`${scope} :is(.rt-Text,.rt-Heading,.rt-Code).rt-r-weight-${name}`] =
      {
        "font-weight": String(weight),
        "--type-code-is-bold": `0`,
        "--type-code-normal-size": `var(--type-code-${normal}-size)`,
        "--type-code-italic-size": `var(--type-code-${italic}-size)`,
        "--type-source-code-normal-ratio": `var(--type-source-code-${normal}-ratio)`,
        "--type-source-code-italic-ratio": `var(--type-source-code-${italic}-ratio)`,
      }
    const codeOwner = `${scope} :is(pre,code,kbd,samp,.rt-Code)`
    result[
      `${scope} :is(.rt-Text,.rt-Heading).rt-r-weight-${name}:where(:not(${codeOwner},${codeOwner} *))`
    ] = sourceCodeSubRatios()
    result[`${scope} .rt-Code.rt-r-weight-${name}`] = codeSubRatios()
  }
  return result
}
