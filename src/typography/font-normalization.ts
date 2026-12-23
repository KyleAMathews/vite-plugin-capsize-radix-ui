import { sourceCodeSubRatios } from "./code-styles"
import type { CodeFontAnchor } from "./code-roles"

/** Versioned mean visible glyph width, in the face's design units. */
export interface FontAppearance {
  metric: `latin-prose-ui-v1`
  meanGlyphWidth: number
}
/** Actual outline measurements for one exact face/instance. */
export interface FontScaleAnchor {
  capHeight: number
  xHeight: number
  unitsPerEm: number
  /** Missing legacy appearance data leaves normalization unverified. */
  appearance?: FontAppearance
}
export const interXRatio = 1118 / 2048

/** Provisional Latin sizing candidate; shared with build-time measurement. */
export const appearanceCorpus = `A desk by the window. A notebook with a few good questions. The conditions for good work are often simpler than we expect. We spend a lot of time thinking about what to make. Consistency gives us something to work with. Save changes. New project. Search all documents. Last updated November 22, 2026.`

/** One uniform scale; neither ink mass nor capital height changes this score. */
export function fontScale(font?: FontScaleAnchor): number | undefined {
  if (
    !font ||
    font.appearance?.metric !== `latin-prose-ui-v1` ||
    ![
      font.capHeight,
      font.xHeight,
      font.unitsPerEm,
      font.appearance.meanGlyphWidth,
    ].every((n) => Number.isFinite(n) && n > 0)
  )
    return undefined
  // Differences avoid intermediate ratio overflow and keep Inter exactly 1.
  const units = Math.log2(font.unitsPerEm) - Math.log2(2048)
  const x = Math.log2(1118) - Math.log2(font.xHeight) + units
  const width =
    Math.log2(214949 / 238) - Math.log2(font.appearance.meanGlyphWidth) + units
  const scale = 2 ** ((5 * x + 3 * width) / 8)
  return Number.isFinite(scale) && scale > 0 ? scale : undefined
}

/** Physical em for a familiar Inter-reference apparent size. */
export function physicalFontSize(size: number, font?: FontScaleAnchor): number {
  const scale = fontScale(font)
  if (scale === undefined) return size
  const physical = size * scale
  return Number.isFinite(physical) && physical > 0 ? physical : size
}

// Evidence identifies an exact face. Its absence does not prove that the
// browser will select a nearby face from this evidence array.
export function selectFontAnchor(
  fonts: readonly CodeFontAnchor[],
  family: string,
  weight: number,
  style: `normal` | `italic`
) {
  const matches = fonts.filter(
    (font) =>
      font.family.toLowerCase() === family.toLowerCase() &&
      font.weight === weight &&
      font.style === style
  )
  if (matches.length !== 1) return undefined
  const font = matches[0]
  return font.resource.trim() && fontScale(font) !== undefined
    ? font
    : undefined
}

const activeRatio = `calc(var(--type-font-normal-ratio) * (1 - var(--type-font-is-bold, 0)) * (1 - var(--type-font-is-italic, 0)) + var(--type-font-bold-ratio) * var(--type-font-is-bold, 0) * (1 - var(--type-font-is-italic, 0)) + var(--type-font-italic-ratio) * (1 - var(--type-font-is-bold, 0)) * var(--type-font-is-italic, 0) + var(--type-font-bold-italic-ratio) * var(--type-font-is-bold, 0) * var(--type-font-is-italic, 0))`
export const activeFontSize = `calc(var(--type-reference-size) * var(--type-font-scale))`

// Recompute native tokens at each source/weight boundary. Custom-property var()
// references resolve where declared, so inheriting root-calculated tokens would
// otherwise retain the wrong face correction on headings and medium controls.
export function nativeFontSizeTokens(): Record<string, string> {
  return {
    ...sourceCodeSubRatios(),
    "--type-font-scale": activeRatio,
    ...Object.fromEntries(
      Array.from({ length: 9 }, (_, i) => [
        `--font-size-${i + 1}`,
        `calc(var(--type-size-${i + 1}) * var(--type-font-scale))`,
      ])
    ),
    ...Object.fromEntries(
      [
        `xs`,
        `sm`,
        `base`,
        `lg`,
        `xl`,
        `2xl`,
        `3xl`,
        `4xl`,
        `5xl`,
        `6xl`,
        `7xl`,
        `8xl`,
        `9xl`,
      ].map((name) => [
        `--text-${name}`,
        `calc(var(--type-utility-size-${name}) * var(--type-font-scale))`,
      ])
    ),
    ...Object.fromEntries(
      Object.entries({
        none: 1,
        tight: 1.25,
        snug: 1.375,
        normal: 1.5,
        relaxed: 1.625,
        loose: 2,
      }).map(([name, ratio]) => [
        `--leading-${name}`,
        `calc(${ratio} / var(--type-font-scale))`,
      ])
    ),
  }
}

/** Publish face-specific ratios once per source role, not per nominal size. */
export function fontSourceStyle(
  fonts: readonly CodeFontAnchor[],
  family: string,
  weight: number,
  boldWeight: number,
  regularWeight = weight,
  headingWeight = weight
): Record<string, string> {
  const weights = {
    normal: weight,
    bold: boldWeight,
    regular: regularWeight,
    light: 300,
    medium: 500,
    input: 400,
    heading: headingWeight,
  }
  const requests = Object.entries(weights).flatMap(([name, w]) => [
    { name, weight: w, style: `normal` as const },
    {
      name: name === `normal` ? `italic` : `${name}-italic`,
      weight: w,
      style: `italic` as const,
    },
  ])
  const anchors = requests.map((request) =>
    selectFontAnchor(fonts, family, request.weight, request.style)
  )
  // Exact faces publish physical-em corrections. Missing variants retain
  // ordinary CSS sizing and remain unverified; no nearby face supplies evidence.
  const known = anchors.some(Boolean)
  const result: Record<string, string> = {
    "--type-font-is-bold": `0`,
    "--type-font-metric": known ? `cap-height` : `ex-height`,
    "font-size-adjust": `none`,
    ...(known ? nativeFontSizeTokens() : { "--type-font-scale": activeRatio }),
  }
  // Emphasis keeps the font designer's sizing (decision by Kyle Mathews,
  // GitHub KyleAMathews, 2026-12-08): bold, italic and other weights render at
  // the em of the face that owns the size. Only base faces are normalized: the
  // role's own face, a native heading boundary's heading face, and the native
  // controls' faces (text fields at 400, buttons at 500).
  const ratioOf = (name: string) => {
    const anchor = anchors[requests.findIndex((r) => r.name === name)]
    return String(anchor ? physicalFontSize(1, anchor) : 1)
  }
  const owners: Record<string, string> = {
    normal: `normal`,
    heading: `heading`,
    input: `input`,
    button: `medium`,
  }
  for (const request of requests) {
    const base = request.name.replace(/-?italic$/, ``) || `normal`
    result[`--type-font-${request.name}-ratio`] = ratioOf(
      base in owners ? owners[base] : `normal`
    )
  }
  for (const name of [`button`, `button-italic`])
    result[`--type-font-${name}-ratio`] = ratioOf(owners.button)
  return result
}

// Carry the authored weight through a native family-only source boundary.
// `button` is the native button's own base face (500 at the button's em),
// separate from `medium`, the medium-weight emphasis at the surrounding em.
export const sourceWeights = [
  `heading`,
  `regular`,
  `light`,
  `medium`,
  `input`,
  `bold`,
  `button`,
] as const
export function sourceWeightContext(
  name?: (typeof sourceWeights)[number]
): Record<string, string> {
  return Object.fromEntries(
    sourceWeights.map((weight) => [
      `--type-source-weight-${weight}`,
      weight === name ? `1` : `0`,
    ])
  )
}

// Code owns normalization on its roots and descendants, including asChild
// mergers; source-body adjustments would otherwise rescale its physical em.
/** Emphasis and native Radix weight classes select the current source face. */
export function fontNormalizationRules(
  scope: string,
  /** `none`, or the role's own adjustment where a role is the system stack. */
  adjust = `none`
): Record<string, Record<string, string>> {
  const codeOwner = `${scope} :is(pre,code,kbd,samp,.rt-Code)`
  const bodyText = `:where(:not(${codeOwner},${codeOwner} *))`
  const weights = [`regular`, `bold`, `light`, `medium`]
  const strong = `${scope} :is(strong:not(.MuiTypography-root),b:not(.MuiTypography-root),.rt-Strong)${bodyText}`
  const italic = `${scope} :is(em,i,.rt-Em)${bodyText}`
  const weightSelector = (name: string) =>
    `${scope} :is(.rt-Text,.rt-Heading).rt-r-weight-${name}${bodyText}`
  const controls = [
    [
      `${scope} :where(.rt-BaseButton:not(.rt-variant-ghost):not(.rt-Heading):not(.rt-Em))`,
      `medium`,
    ],
    [`${scope} :where(.rt-TextFieldRoot, .rt-TextFieldInput)`, `input`],
  ]
  // Ordinary selector lists retain specificity and evaluate every expression
  // on its original element. Body and control feature sets stay separate.
  const rules: Record<string, Record<string, string>> = {
    [[strong, italic, ...weights.map(weightSelector)].join(`,\n`)]: {
      ...nativeFontSizeTokens(),
      "font-size-adjust": adjust,
      // The surrounding role's rendered em (--type-flow-em, resolved at the
      // role boundary): the authored-over-rendered factor in a relative
      // role's reference is geometry, not text size, and rendering emphasis
      // 0.008px larger than its surrounding text puts Chromium's line-box
      // rounding a whole pixel out (the code-inline-leading law).
      "font-size": `var(--type-flow-em)`,
    },
    [strong]: { "--type-font-is-bold": `1` },
    [italic]: { "--type-font-is-italic": `1` },
  }
  for (const name of weights)
    rules[weightSelector(name)] = {
      ...sourceWeightContext(name as (typeof sourceWeights)[number]),
      "--type-font-is-bold": `0`,
      "--type-font-normal-ratio": `var(--type-font-${name}-ratio)`,
      "--type-font-italic-ratio": `var(--type-font-${name}-italic-ratio)`,
    }
  // Native control weights are independent of the body's authored regular
  // weight. Buttons use medium and text editors use400; geometry stays native.
  rules[controls.map(([selector]) => selector).join(`,\n`)] = {
    ...nativeFontSizeTokens(),
    "font-size-adjust": adjust,
  }
  for (const [selector, name] of controls) {
    // Buttons own the medium face's size (a control base face, not emphasis).
    const owner = name === `medium` ? `button` : name
    rules[selector] = {
      ...sourceWeightContext(owner as (typeof sourceWeights)[number]),
      "--type-font-is-bold": `0`,
      "--type-font-normal-ratio": `var(--type-font-${owner}-ratio)`,
      "--type-font-italic-ratio": `var(--type-font-${owner}-italic-ratio)`,
      // Bold and bold italic emphasis inside a control keep its em too.
      "--type-font-bold-ratio": `var(--type-font-${owner}-ratio)`,
      "--type-font-bold-italic-ratio": `var(--type-font-${owner}-italic-ratio)`,
    }
  }
  return rules
}
