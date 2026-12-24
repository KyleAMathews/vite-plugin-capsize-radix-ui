import { splitStylesheet } from "./css-optimizer"
import { codeInlineStyle } from "./code-styles"
import {
  activeFontSize,
  nativeFontSizeTokens,
  sourceWeightContext,
} from "./font-normalization"
import { integrationSpacingUnit } from "./integration-spacing"
import { portableFontFamily } from "./portable-block"
import type { Typography } from "./typography"
import {
  headingRoleProperties,
  headingRoleTokens,
  hostTextColor,
} from "./internal-symbols"

/**
 * antd's margin tokens (native px) that bind to the theme's spacing. Its
 * padding tokens are left to antd: they size the control frames.
 */
const margins = {
  xxs: 4,
  xs: 8,
  sm: 12,
  "": 16,
  md: 20,
  lg: 24,
  xl: 32,
  xxl: 48,
}
/** antd's own default for a Button or Input frame (controlHeight*), native px. */
const controlFrames = {
  sm: `var(--ant-control-height-sm)`,
  md: `var(--ant-control-height)`,
  lg: `var(--ant-control-height-lg)`,
}
/** antd's Button weight (fontWeight, the regular face). */
const antdButtonWeight = 400

const declarations = (style: Record<string, string>) =>
  Object.entries(style)
    .map(([property, value]) => `  ${property}: ${value};`)
    .join(`\n`)
const rule = (selector: string, style: Record<string, string>) =>
  `${selector} {\n${declarations(style)}\n}`

const numeric = (w: number | `normal` | `bold`) =>
  w === `normal` ? 400 : w === `bold` ? 700 : w

/**
 * The face context of an element whose size is an antd size variable:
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
 * The antd stylesheet layer. antd (v5, cssVar mode) reads its sizes, line
 * heights, families, weights and margins from CSS variables on each of its
 * elements; `cssVar.key` is a class on every one of them. Those variables are
 * bound to the theme's tokens on each element of the scope, and antd's text,
 * heading, code, button and input rules take the face normalization. Frames
 * (heights, paddings) stay antd's. Its JS-computed heights, paddings and
 * line-height calcs are not variables, so the editor's line box and the
 * heading margins are set on its stable `ant-*` classes instead.
 */
function antdStyles(
  typography: Typography,
  scope: string,
  key: string,
  density: number
): string {
  const o = typography.options
  const unit = integrationSpacingUnit(
    Number.parseFloat(typography.rhythm()),
    density
  )
  const vars: Record<string, string> = {
    "--ant-font-family": portableFontFamily(typography, `body`),
    "--ant-font-family-code": typography.codeFamily,
    "--ant-font-size": `var(--type-size-3)`,
    "--ant-font-size-sm": `var(--type-size-2)`,
    "--ant-font-size-lg": `var(--type-size-4)`,
    "--ant-font-size-xl": `var(--type-size-5)`,
    "--ant-line-height": `var(--type-line-height-3)`,
    "--ant-line-height-sm": `var(--type-line-height-2)`,
    "--ant-line-height-lg": `var(--type-line-height-4)`,
    "--ant-font-weight-strong": String(numeric(o.boldWeight ?? `bold`)),
  }
  for (let n = 1; n <= 5; n++) {
    vars[`--ant-font-size-heading-${n}`] = `var(--type-h${n}-size)`
    vars[`--ant-line-height-heading-${n}`] = `var(--type-h${n}-line-height)`
  }
  for (const [name, px] of Object.entries(margins))
    vars[`--ant-margin${name ? `-${name}` : ``}`] = `${px * unit}px`

  // Every antd element carries the key class and declares its variables on
  // itself, so the bindings sit on those elements (specificity 0,2,0 beats
  // antd's 0,1,0). The scope class on a portal's root matches its descendants.
  const rules = [rule(`${scope} .${key}, ${scope}.${key}`, vars)]

  // Text, Paragraph and Title are antd's `.ant-typography`; the body role.
  rules.push(
    rule(
      `${scope} .ant-typography`,
      faceContext(typography, `var(--ant-font-size)`)
    )
  )
  // Title levels 1–5 are the library's hN, in its heading family and weight.
  // Their margins are the prose margins (the heading's own block gap), which
  // antd sets through element variables at a higher specificity.
  for (let n = 1; n <= 5; n++)
    rules.push(
      rule(`${scope} h${n}.ant-typography`, {
        ...faceContext(typography, `var(--ant-font-size-heading-${n})`, true),
        "font-family": portableFontFamily(typography, `heading`),
        "font-weight": String(numeric(o.headerWeight ?? `bold`)),
        "--ant-typography-title-margin-top": `0px`,
        "--ant-typography-title-margin-bottom": `var(--type-block-gap)`,
      })
    )
  // Paragraph is a div, which the core's prose rules do not reach. It takes
  // the body paragraph's block declarations (its line box, text-box trim and
  // profile padding), read from the core's own declaration map, so its first
  // baseline and box match a prose paragraph's.
  const prose = typography.toJSON({
    scope,
    density,
    [hostTextColor]: true,
    [headingRoleProperties]: true,
  }) as Record<string, Record<string, string>>
  const bodyParagraph =
    prose[
      `:where(${scope}) p:where(:not(.rt-Text):not(.MuiTypography-root))`
    ] ?? {}
  // Its flow offsets (the line-start and line-end halves and the before and
  // after offsets) are the custom properties the flow padding reads.
  const block = Object.fromEntries(
    Object.entries(bodyParagraph).filter(
      ([name]) =>
        [
          `line-height`,
          `text-box`,
          `padding-block-start`,
          `padding-block-end`,
        ].includes(name) || /^--type-(line|before|after)-/.test(name)
    )
  )
  rules.push(rule(`${scope} div.ant-typography`, block))
  // Paragraph and the paragraphs inside text take the prose gap.
  rules.push(
    rule(`${scope} :is(div, p).ant-typography, ${scope} .ant-typography p`, {
      "margin-block-end": `var(--type-paragraph-gap)`,
    })
  )
  // antd's inline code: the library's inline code.
  rules.push(rule(`${scope} .ant-typography code`, codeInlineStyle(typography)))

  // Buttons keep antd's 400 weight, sized from the face the browser renders at
  // 400 (that face, or the nearest by CSS font matching), as Mantine's are at
  // their own weight. Frames stay antd's.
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
  const buttonRatio = String(typography.faceRatio(antdButtonWeight))
  const buttonItalicRatio = String(
    typography.faceRatio(antdButtonWeight, `body`, `italic`)
  )
  const button = `${scope} .ant-btn`
  rules.push(
    rule(button, {
      ...control(`button`),
      "--type-font-normal-ratio": buttonRatio,
      "--type-font-italic-ratio": buttonItalicRatio,
      "--type-font-bold-ratio": buttonRatio,
      "--type-font-bold-italic-ratio": buttonItalicRatio,
      "--type-reference-size": `var(--type-size-3)`,
      "font-size": activeFontSize,
    })
  )
  rules.push(
    rule(`${button}.ant-btn-sm`, {
      "--type-reference-size": `var(--type-size-2)`,
      "--type-flow-em": `calc(var(--type-reference-size) * var(--type-font-scale))`,
    })
  )
  rules.push(
    rule(`${button}.ant-btn-lg`, {
      "--type-reference-size": `var(--type-size-4)`,
      "--type-flow-em": `calc(var(--type-reference-size) * var(--type-font-scale))`,
    })
  )

  // Select's small and middle sizes both use fontSize; large uses fontSizeLG.
  // The selector's own reset redeclares font-size, so let it inherit the
  // normalized size while leaving its frame and centering to antd.
  const select = `${scope} .ant-select.ant-select`
  rules.push(
    rule(select, {
      ...control(`button`),
      "--type-font-normal-ratio": buttonRatio,
      "--type-font-italic-ratio": buttonItalicRatio,
      "--type-font-bold-ratio": buttonRatio,
      "--type-font-bold-italic-ratio": buttonItalicRatio,
      "--type-reference-size": `var(--type-size-3)`,
      "font-size": activeFontSize,
    }),
    rule(`${select}.ant-select-lg`, {
      "--type-reference-size": `var(--type-size-4)`,
      "font-size": activeFontSize,
    }),
    rule(`${select} .ant-select-selector`, { "font-size": `inherit` }),
    rule(`${select} .ant-select-selector .ant-select-selection-search-input`, {
      "font-size": `inherit`,
    })
  )
  // The popup is a listbox, not a prose list. Only bind its option text;
  // antd retains the option padding and list layout.
  rules.push(
    rule(
      `${scope}.ant-select-dropdown .ant-select-item-option, ${scope} .ant-select-dropdown .ant-select-item-option`,
      {
        ...faceContext(typography, `var(--type-size-3)`),
        "font-family": portableFontFamily(typography, `body`),
        "line-height": `var(--type-line-height-3)`,
      }
    )
  )

  // Table's own cell-font-size token is independent of the global font token.
  // Set the body role on its table and pagination, without changing cell frames.
  rules.push(
    rule(
      `${scope} .ant-table-wrapper .ant-table, ${scope} .ant-table-wrapper .ant-table table, ${scope} .ant-table-wrapper .ant-pagination`,
      {
        ...faceContext(typography, `var(--type-size-3)`),
        "font-family": portableFontFamily(typography, `body`),
        "line-height": `var(--type-line-height-3)`,
      }
    ),
    rule(
      `${scope} .ant-table-wrapper .ant-pagination-total-text, ${scope} .ant-table-wrapper .ant-pagination-item a`,
      {
        display: `inline-flex`,
        "align-items": `center`,
        "line-height": `var(--type-line-height-3)`,
      }
    ),
    // Pagination's li elements are controls, not prose list items.
    rule(`${scope} .ant-table-wrapper .ant-pagination > li`, {
      "margin-block": `0`,
    }),
    rule(`${scope} .ant-table-wrapper .ant-pagination-item a`, {
      height: `100%`,
      width: `100%`,
      "box-sizing": `border-box`,
      "justify-content": `center`,
    }),
    rule(
      `${scope} .ant-table-wrapper .ant-table-cell :is(p, div.ant-typography)`,
      {
        "margin-block": `0`,
        "padding-block": `0`,
        "text-box": `normal`,
      }
    )
  )

  // The editor is the input line box. Its face is the input's, and its frame
  // is antd's: the content box stays the frame less its border and padding,
  // and a taller line box spills past it (content boxes do not clip;
  // decisions by Kyle Mathews, 2026-12-11 and 2026-12-12).
  const editor = `${scope} input.ant-input:is(:not([type]),[type="text"])`
  const inputReady = typography.inputSourceStatus.some(
    (binding) => binding.status === `ready`
  )
  rules.push(
    rule(editor, {
      ...control(`input`),
      "--type-reference-size": `var(--type-size-3)`,
      "font-size": activeFontSize,
      // Without the face's vertical metrics the line box is unverified: the
      // editor keeps the engine's own (the size rules below replace it).
      "line-height": `normal`,
      position: `relative`,
      top: `var(--type-input-offset, 0px)`,
      ...(inputReady
        ? { "font-family": `var(--type-input-family, inherit)` }
        : {}),
    })
  )
  // antd's sizes: small, middle (the default) and large, at steps 2, 3 and 4.
  // antd derives its vertical padding in JS from its line-height token, so a
  // theme line box would move the content box. The padding is pinned to
  // antd's default for each size, (frame − 2px border − its default font
  // height) / 2: 1px, 4px and 7px, so the content box is antd's 20, 22 and 24px.
  const sizes = [
    {
      step: 2,
      reference: `var(--type-size-2)`,
      frame: controlFrames.sm,
      padding: `1px`,
      selector: `.ant-input-sm`,
    },
    {
      step: 3,
      reference: `var(--type-size-3)`,
      frame: controlFrames.md,
      padding: `4px`,
      selector: `:not(.ant-input-sm):not(.ant-input-lg)`,
    },
    {
      step: 4,
      reference: `var(--type-size-4)`,
      frame: controlFrames.lg,
      padding: `7px`,
      selector: `.ant-input-lg`,
    },
  ]
  for (const { step, reference, frame, padding, selector } of sizes) {
    const box = typography.inputLineBoxCSS(step)
    rules.push(
      rule(
        `${editor}${selector.startsWith(`.`) ? selector : `:is(${selector})`}`,
        {
          "--type-reference-size": reference,
          "--type-flow-em": `calc(var(--type-reference-size) * var(--type-font-scale))`,
          "padding-block": padding,
          ...(box
            ? {
                "line-height": box,
                height: `auto`,
                "min-height": frame,
                "max-height": frame,
              }
            : {}),
        }
      )
    )
  }
  return rules.join(`\n\n`)
}

/**
 * Scoped CSS for antd (v5, cssVar mode), plus its ConfigProvider theme and
 * props for the app's wrapper and each portalled popup. antd's CSS variables
 * (font sizes, line heights, headings, families, weights, margins) take the
 * theme's values inside the scope, and its Text, Title, Paragraph, code,
 * Button, Input, Select and Table take the face normalization. antd's size props
 * (`size`, `level`) keep selecting their sizes. Frames stay antd's. Spread
 * `rootProps` on a wrapper inside `ConfigProvider theme={antd.theme}`, and pass
 * `portalProps` as `rootClassName` to each popup (Modal, Popover, Dropdown,
 * Select).
 * No antd or React runtime is imported. Unverified Inter-normal evidence
 * returns no CSS.
 */
export function createAntdThemeOptions(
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
  // antd's cssVar key: a class on every antd element of this scope.
  const key = `${className}-vars`
  const css = `${typography.toString({
    scope,
    density,
    [hostTextColor]: true,
    [headingRoleProperties]: true,
  })}\n\n${antdStyles(typography, scope, key, density)}`
  const body = typography.tokens[2]
  const headings = typography[headingRoleTokens]()
  return {
    status: `ready` as const,
    /**
     * For `<ConfigProvider theme>`: antd's CSS variables for this scope (its
     * `cssVar.key` is the class above) and its tokens at the theme's reference
     * sizes, so antd's own derivations and any unscoped use agree with the theme.
     */
    theme: {
      cssVar: { key },
      token: {
        fontFamily: portableFontFamily(typography, `body`),
        fontFamilyCode: typography.codeFamily,
        fontSize: body.fontSize,
        lineHeight: (body.bodyLineHeight ?? body.fontSize) / body.fontSize,
        fontSizeSM: typography.tokens[1].fontSize,
        fontSizeLG: typography.tokens[3].fontSize,
        fontSizeXL: typography.tokens[4].fontSize,
        fontSizeHeading1: headings[0].fontSize,
        fontSizeHeading2: headings[1].fontSize,
        fontSizeHeading3: headings[2].fontSize,
        fontSizeHeading4: headings[3].fontSize,
        fontSizeHeading5: headings[4].fontSize,
        lineHeightHeading1:
          (headings[0].headingLineHeight ?? headings[0].fontSize) /
          headings[0].fontSize,
        lineHeightHeading2:
          (headings[1].headingLineHeight ?? headings[1].fontSize) /
          headings[1].fontSize,
        lineHeightHeading3:
          (headings[2].headingLineHeight ?? headings[2].fontSize) /
          headings[2].fontSize,
        lineHeightHeading4:
          (headings[3].headingLineHeight ?? headings[3].fontSize) /
          headings[3].fontSize,
        lineHeightHeading5:
          (headings[4].headingLineHeight ?? headings[4].fontSize) /
          headings[4].fontSize,
        fontWeightStrong: numeric(typography.options.boldWeight ?? `bold`),
      },
    },
    rootProps: { className, "data-typography-scope": `` },
    portalProps: { rootClassName: className, "data-typography-scope": `` },
    css,
    /** `css` split for `<link rel="stylesheet" media>`, in order. */
    stylesheets: splitStylesheet(css),
  }
}
