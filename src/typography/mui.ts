import { snapFontSize } from "./font-size-grid"
import { createMuiRolePruner } from "./mui-role-invariants"
import { splitStylesheet } from "./css-optimizer"
import { unnestedRules } from "./stylesheet-shape"
import {
  portableBlockStyle,
  portableBlockQuery,
  portableBlockGuard,
  portableFontFamily,
} from "./portable-block"
import { createControlLabelStyle } from "./control-layout"
import {
  codeSourceStyle,
  codeInlineStyle,
  resizedCodeSourceStyle,
} from "./code-styles"
import {
  flowEnd,
  flowFirst,
  flowLast,
  flowParent,
  flowStart,
  ownAfterPos,
  ownBeforeNeg,
  type FlowRole,
} from "./block-flow"
import { createReferenceLayout } from "./reference-layout"
import { createTextStyle } from "./text-style"
import type { Typography } from "./typography"
import { fontNormalizationRules } from "./font-normalization"
import { integrationSpacingUnit } from "./integration-spacing"
import { flowExtraRoles, hostTextColor } from "./internal-symbols"

// Native Emotion rules live outside emitted CSS scopes. Exclude every marked
// descendant root before decorating labels, including foreign host themes.
const labelSelector = `& .type-control-label:not(& [data-typography-scope], & [data-typography-scope] .type-control-label)`

const camel = (property: string) =>
  property.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())
const cssObject = (style: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(style).map(([key, value]) => [
      key.startsWith(`--`) ? key : camel(key),
      value,
    ])
  )

// MUI resolves aliases, spacing units, callbacks and responsive values itself.
// Preserve resolved same-element font size and vertical margins in native order.
// Zero is explicit; font size keeps native priority and margins keep profile offsets.
type NativeTypographyInput = {
  ownerState: { sx?: unknown; gutterBottom?: boolean }
  theme: { unstable_sx: (sx: never) => unknown }
}
type NativeTypographyStyle = {
  [property: string]: string | number | NativeTypographyStyle
}
function marginTerms(value: string): string[] {
  const terms: string[] = []
  let depth = 0,
    term = ``
  for (const char of value.trim()) {
    if (/\s/.test(char) && depth === 0) {
      if (term) terms.push(term)
      term = ``
    } else {
      term += char
      if (char === `(`) depth++
      if (char === `)`) depth--
    }
  }
  if (term) terms.push(term)
  return terms
}
function nativeTypographyRequests(value: unknown): NativeTypographyStyle[] {
  if (Array.isArray(value)) return value.flatMap(nativeTypographyRequests)
  if (!value || typeof value !== `object`) return []
  return Object.entries(value).flatMap(
    ([key, request]): NativeTypographyStyle[] => {
      if (key.startsWith(`@media`))
        return nativeTypographyRequests(request).map((style) => ({
          [key]: style,
        }))
      if (typeof request !== `number` && typeof request !== `string`) return []
      if (key === `fontSize`)
        return [
          {
            "&&&": {
              fontSize: request,
            },
          },
        ]
      const terms = marginTerms(
        typeof request === `number` ? `${request}px` : request
      )
      if (!terms.length) return []
      switch (key) {
        case `margin`:
          return [
            {
              "--type-margin-start": terms[0],
              "--type-margin-end": terms[2] ?? terms[0],
            },
          ]
        case `marginBlock`:
          return [
            {
              "--type-margin-start": terms[0],
              "--type-margin-end": terms[1] ?? terms[0],
            },
          ]
        case `marginTop`:
        case `marginBlockStart`:
          return [{ "--type-margin-start": terms[0] }]
        case `marginBottom`:
        case `marginBlockEnd`:
          return [{ "--type-margin-end": terms[0] }]
        default:
          return []
      }
    }
  )
}

/**
 * ThemeOptions for MUI's createTheme(). No React or MUI runtime is imported by
 * this optional entry point. Unverified Inter-normal evidence returns no theme.
 * Pass the same Typography instance to the scoped semantic CSS emitter.
 */
function createMuiScalarThemeOptions(
  typography: Typography,
  {
    density = 1,
    className = `typography`,
  }: { density?: number; className?: string } = {}
) {
  if (typography.referenceStatus.status !== `ready`)
    return {
      status: `unverified` as const,
      missingSizes: typography.referenceStatus.missingSizes,
    }
  const o = typography.options,
    tokens = typography.tokens
  // The text editor's height: MUI's frame keeps it; the input line box sits in it.
  const editorHeight = tokens[2].fontSize * 1.4375
  const inputBox = typography.inputLineBoxCSS(3)
  const stylesheet = unnestedRules(
    typography.toJSON({
      density,
      [hostTextColor]: true,
      [flowExtraRoles]: muiFlowRoles(typography),
    })
  )
  const root = cssObject(stylesheet[`.typography`])
  const role = (index: number, heading = false) => {
    const token = tokens[index]
    const block = cssObject(
      createTextStyle({
        fontSize: token.fontSize,
        lineHeight:
          (heading ? token.headingLineHeight! : token.bodyLineHeight!) /
          token.fontSize,
        profile: o.profile,
      })
    )
    return {
      ...codeSourceStyle(typography, token.fontSize, heading),
      fontSize: block.fontSize,
      ...cssObject(typography.fontStyle(heading, token.fontSize)),
      ...Object.fromEntries(
        Object.entries(
          fontNormalizationRules(`&`, typography.normalizedFontSizeAdjust)
        ).map(([selector, style]) => [selector, cssObject(style)])
      ),
      fontFamily: portableFontFamily(typography, `body`),
      fontWeight: heading ? o.headerWeight : o.bodyWeight,
      lineHeight: block.lineHeight,
      // Roles supply typography, while native components and same-element
      // requests own contrast. Layered color works in either native spread
      // order and preserves CSS-wide and application-variable color values.
      "@layer type-mui-role": { color: heading ? o.headerColor : o.bodyColor },
      ...(heading
        ? {
            fontFamily: portableFontFamily(typography, `heading`),
          }
        : {}),
      ".MuiStack-root > &.MuiTypography-root:is(p,h1,h2,h3,h4,h5,h6,div), .type-flow > &.MuiTypography-root:is(p,h1,h2,h3,h4,h5,h6,div)":
        {
          marginBlockStart: `calc(var(--type-margin-start, 0px) + var(--type-before-offset))`,
          marginBlockEnd: `calc(var(--type-margin-end, 0px) + var(--type-after-offset))`,
          flexShrink: 0,
        },
      // Managed block flow (block-flow.ts): keyed pair offsets; the first
      // child's start and the last child's end take their whole offsets. The
      // leading `*` keeps Emotion from reading a selector that starts with a
      // pseudo-class as one on `&`.
      [`*${flowParent(`.${className}`)} > &.MuiTypography-root:is(p,h1,h2,h3,h4,h5,h6,div)`]:
        {
          // sx mt is the author's own top margin (plain CSS); mb is its end space.
          marginBlockStart: flowStart(
            `var(--type-margin-start, 0px) + ${ownBeforeNeg}`
          ),
          marginBlockEnd: flowEnd(
            `var(--type-margin-end, var(--type-prose-gap, ${typography.rhythm(o.blockMarginBottom)})) + ${ownAfterPos}`
          ),
          [`&${flowFirst}`]: {
            marginBlockStart: `calc(var(--type-margin-start, 0px) + var(--type-before-offset))`,
          },
          [`&${flowLast}`]: {
            marginBlockEnd: `calc(var(--type-margin-end, ${typography.rhythm(o.blockMarginBottom)}) + var(--type-after-offset))`,
          },
        },
      "&.MuiTypography-root:is(p,h1,h2,h3,h4,h5,h6,div)": {
        ...cssObject(
          createReferenceLayout({
            fontSize: token.fontSize,
            lineHeight:
              (heading ? token.headingLineHeight! : token.bodyLineHeight!) /
              token.fontSize,
            profile: o.profile,
          })
        ),
        textBox: block.textBox,
        paddingBlockStart: block.paddingBlockStart,
        paddingBlockEnd: block.paddingBlockEnd,
        [portableBlockQuery]: {
          [`&${portableBlockGuard}`]: cssObject(portableBlockStyle(typography)),
        },
      },
    }
  }
  const body = cssObject(
    createTextStyle({
      fontSize: tokens[2].fontSize,
      lineHeight: tokens[2].bodyLineHeight! / tokens[2].fontSize,
      profile: o.profile,
    })
  )
  // Native controls own their color and decoration. Only the label's exterior
  // packet is needed: size, normalization and leading inherit from its control.
  const label = cssObject({
    "--type-profile-above": String(o.profile.above),
    "--type-profile-below": String(o.profile.below),
    "--type-profile-bleed": `${o.profile.bleed}px`,
    ...createControlLabelStyle(),
  })

  const control = {
    ...cssObject(typography.fontStyle()),
    lineHeight: body.lineHeight,
    minHeight: `calc(${body.paddingBlockStart} + 1ex + ${body.paddingBlockEnd})`,
  }
  const unit =
    8 * integrationSpacingUnit(Number.parseFloat(typography.rhythm()), density)
  const options = {
    spacing: unit as number | ((factor?: number | string) => string),
    typography: {
      fontFamily: root.fontFamily,
      fontSize: snapFontSize(tokens[2].fontSize),
      fontWeightRegular: o.bodyWeight,
      fontWeightBold: o.boldWeight,
      h1: role(6, true),
      h2: role(5, true),
      h3: role(4, true),
      h4: role(3, true),
      h5: role(2, true),
      h6: role(1, true),
      body1: role(2),
      body2: role(1),
      subtitle1: role(3),
      subtitle2: role(2),
      caption: role(0),
      button: role(2),
      overline: role(0),
    },
    components: {
      MuiPaper: { styleOverrides: { root: { color: o.bodyColor } } },
      MuiStack: { defaultProps: { useFlexGap: true } },
      MuiTypography: {
        styleOverrides: {
          root: ({ ownerState, theme }: NativeTypographyInput) => [
            {
              "--type-margin-start": `initial`,
              "--type-margin-end": ownerState.gutterBottom
                ? `calc(var(--type-reference-size) * 0.35)`
                : `initial`,
              "&:is(code,kbd,samp)": cssObject(codeInlineStyle(typography)),
              "&:not(code,kbd,samp,pre)": {
                "--type-code-inline-line-height": `0px`,
              },
              "&:is(pre)": {
                ...cssObject(stylesheet[`.typography pre`]),
                "& :is(code,kbd,samp)": {
                  fontSize: `inherit`,
                  fontFamily: `inherit`,
                  fontSizeAdjust: `inherit`,
                  lineHeight: `inherit`,
                },
              },
            },
            ...nativeTypographyRequests(
              theme.unstable_sx((ownerState.sx || {}) as never)
            ),
          ],
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            [labelSelector]: label,
            // Native Button variants otherwise replace the physically corrected
            // typography.button size with their uncorrected pxToRem request.
            ...Object.fromEntries(
              [
                [`Small`, 13 / 14],
                [`Medium`, 1],
                [`Large`, 15 / 14],
              ].map(([name, ratio]) => [
                `&.MuiButton-size${name}`,
                cssObject({
                  ...typography.fontStyle(
                    false,
                    tokens[2].fontSize * Number(ratio)
                  ),
                  ...resizedCodeSourceStyle(tokens[2].fontSize * Number(ratio)),
                }),
              ])
            ),
          },
        },
      },
      MuiSelect: {
        styleOverrides: {
          select: {
            // Native editor heights are reference-em dimensions. Enlarging the
            // physical em to normalize a face must not enlarge its frame too.
            "&.MuiSelect-select": {
              minHeight: `${tokens[2].fontSize * 1.4375}px`,
            },
            "&:has(> .type-control-label)": {
              display: `flex`,
              alignItems: `center`,
            },
            [labelSelector]: label,
          },
        },
      },
      MuiInputBase: {
        styleOverrides: {
          root: control,
          input: {
            height: `${editorHeight}px`,
            '&:is(input):is(:not([type]),[type="text"])': {
              position: `relative`,
              top: `var(--type-input-offset, 0px)`,
              // The editor is the input line box; margins keep MUI's frame.
              ...(inputBox
                ? {
                    lineHeight: inputBox,
                    // MUI's content box stays its editor height, and the
                    // engine centers the line box in it, shorter or taller
                    // (decision by Kyle Mathews, 2026-12-11: a fixed-height
                    // host keeps its content box; the line box is centered
                    // in it). An auto height is never "fixed", so Chromium
                    // keeps the authored line-height.
                    height: `auto`,
                    minHeight: `${editorHeight}px`,
                    maxHeight: `${editorHeight}px`,
                  }
                : { lineHeight: `normal` }),
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: { root: { ...root, [labelSelector]: label } },
      },
      MuiMenu: {
        styleOverrides: { root: { ...root, [labelSelector]: label } },
      },
    },
  }
  return {
    status: `ready` as const,
    options,
    rootProps: { className, "data-typography-scope": `` },
    portalProps: { className, "data-typography-scope": `` },
    css: typography.toString({
      scope: `.${className}`,
      density,
      [hostTextColor]: true,
      [flowExtraRoles]: muiFlowRoles(typography),
    }),
  }
}

/** MUI's variants as flow roles, for the managed flow's keyed offsets (block-flow.ts). */
function muiFlowRoles(typography: Typography): FlowRole[] {
  const tokens = typography.tokens
  const variants: [string, number, boolean][] = [
    [`h1`, 6, true],
    [`h2`, 5, true],
    [`h3`, 4, true],
    [`h4`, 3, true],
    [`h5`, 2, true],
    [`h6`, 1, true],
    [`body1`, 2, false],
    [`body2`, 1, false],
    [`subtitle1`, 3, false],
    [`subtitle2`, 2, false],
    [`caption`, 0, false],
    [`button`, 2, false],
    [`overline`, 0, false],
  ]
  return variants.map(([variant, index, heading]) => ({
    selector: `.MuiTypography-root.MuiTypography-${variant}`,
    fontSize: tokens[index].fontSize,
    lineHeight: heading
      ? tokens[index].headingLineHeight!
      : tokens[index].bodyLineHeight!,
  }))
}

/** Compile native MUI roles and spacing at the same CSS queries as core prose. */
export function createMuiThemeOptions(
  typography: Typography,
  options: { density?: number; className?: string } = {}
) {
  const result = createMuiResponsiveThemeOptions(typography, options)
  return result.status === `ready`
    ? { ...result, stylesheets: splitStylesheet(result.css) }
    : result
}

function createMuiResponsiveThemeOptions(
  typography: Typography,
  options: { density?: number; className?: string } = {}
) {
  const result = createMuiScalarThemeOptions(typography, options)
  if (result.status !== `ready`) return result
  // Native inherit uses the parent's face even on em/i. Keep its normalization
  // state inherited too; explicit code/emphasis mergers still own their slant.
  Object.assign(result.options.components.MuiTypography.styleOverrides, {
    inherit: {
      "&&&:not(:where(pre,code,kbd,samp,.rt-Code))": {
        "--type-font-is-italic": `inherit`,
        "--type-code-is-italic": `inherit`,
      },
    },
  })
  const variants = typography.responsiveVariants
  if (!variants.length) return result
  result.options.spacing = (factor: number | string = 1) =>
    typeof factor === `string`
      ? factor
      : `calc(${factor * 2} * var(--type-space-1))`
  type Styles = Record<string, unknown>
  const output = result.options as unknown as {
    typography: Styles
    components: Record<string, { styleOverrides?: Styles }>
  }
  const snapshots = []
  for (const { theme } of variants) {
    const next = createMuiScalarThemeOptions(theme, options)
    if (next.status !== `ready`) return next
    snapshots.push(next.options as unknown as typeof output)
  }
  // Preserve complete roles for every native consumer. Query copies may omit
  // invariant expressions only at the same original selector path; leading is
  // bound at the base so native declarations retain ordinary-property priority.
  // Component slots and lazy ownerState/sx callbacks retain their own assembly.
  const baseRoles = { ...output.typography }
  // Bind leading once, before a native consumer applies its own declaration.
  // Queries change the role's value without reasserting line-height after the
  // consumer's styles. InputBase's explicit body-leading slot remains separate.
  const leadingVariable = `--type-mui-role-leading`
  for (const [name, style] of Object.entries(baseRoles))
    if (style && typeof style === `object` && `lineHeight` in style)
      output.typography[name] = {
        ...(style as Styles),
        [leadingVariable]: (style as Styles).lineHeight,
        lineHeight: `var(${leadingVariable})`,
      }
  const prune = createMuiRolePruner([
    baseRoles,
    ...snapshots.map((snapshot) => snapshot.typography),
  ])
  for (const [index, { query }] of variants.entries()) {
    const input = snapshots[index]
    for (const [name, style] of Object.entries(input.typography))
      if (style && typeof style === `object`) {
        const { lineHeight, ...patch } = prune(baseRoles[name], style as Styles)
        output.typography[name] = {
          ...(output.typography[name] as Styles),
          [query]: {
            ...patch,
            ...(lineHeight === undefined
              ? {}
              : { [leadingVariable]: lineHeight }),
          },
        }
      }
    for (const [component, value] of Object.entries(input.components)) {
      const overrides = output.components[component]?.styleOverrides
      if (!overrides || !value.styleOverrides) continue
      for (const [slot, patch] of Object.entries(value.styleOverrides)) {
        const previous = overrides[slot]
        if (typeof previous === `function` || typeof patch === `function`)
          overrides[slot] = (arg: unknown) => [
            typeof previous === `function` ? previous(arg) : previous,
            { [query]: typeof patch === `function` ? patch(arg) : patch },
          ]
        else overrides[slot] = { ...(previous as Styles), [query]: patch }
      }
    }
  }
  return result
}
