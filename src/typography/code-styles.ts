import { snappedPx, snapFontSize } from "./font-size-grid"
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
  return Object.fromEntries(
    variants.map((name) => [
      `@property --type-code-${name}-size`,
      { syntax: `"<length>"`, inherits: `true`, "initial-value": `0px` },
    ])
  )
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
  heading = false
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
      leading === null ? `normal` : `${leading}px`,
  }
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
    result[`--type-code-${name}-size`] = snappedPx(physical)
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
    blockLeading =
      theme.options.codeBlockLineHeight === `body`
        ? theme.tokens[2].bodyLineHeight!
        : theme.resolveLineHeight(blockSize, theme.options.codeBlockLineHeight)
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
      "font-size": snappedPx(blockRole.physicalFontSize ?? blockSize),
      "font-size-adjust": `none`,
      "line-height": blockLeading === null ? `normal` : `${blockLeading}px`,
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
