import { snapFontSize, snappedPx } from "./font-size-grid"
import { inkCoverTerms, inputLineBox } from "./input-line-box"
import { radixButtonSourceRules } from "./native-control-source"
import { blockFontFamilies, type BlockFontFamilies } from "./portable-block"
import {
  resolvePreparedFontSources,
  resolvePreparedInputView,
  type PreparedFontFamily,
} from "./prepared-font-family"
import {
  resolveInputSource,
  type NativeInputFamily,
} from "./native-input-family"
import {
  paragraphTokens,
  paragraphStyles,
  type ParagraphSeparation,
} from "./paragraphs"
import { responsivePatches, responsiveQuery } from "./responsive"
import {
  declarationMap,
  hostTextColor,
  headingRoleProperties,
  headingRoleTokens,
  scaleStepToken,
  scalarStylesheet,
  themeStyleHookKeys,
  themeStyleHooks,
} from "./internal-symbols"
import {
  themeRank,
  themeStyleCSS,
  lastChildPin,
  themeStyleEntries,
  themeStyleRules,
  type RankedRule,
  type ThemeStyleHooks,
  type ThemeStyleObject,
} from "./theme-overrides"
import { scopeStyles } from "./scope-styles"
import { isNestedRuleKey } from "./stylesheet-shape"
export { isNestedRuleKey, unnestedRules } from "./stylesheet-shape"
import { renderScalarStylesheet, renderStylesheetSnapshots } from "./stylesheet"
import {
  createControlLabelStyle,
  controlMinimumHeight,
  referenceEm,
  relativeReference,
} from "./control-layout"
import type { FontCoverage } from "./font-coverage"
import { resolveCodeRole, type CodeFontAnchor } from "./code-roles"
import {
  isSystemStack,
  systemFontKeywords,
  systemAdjustValue,
  systemFamilyValue,
  systemFontStack,
  systemFontStyles,
} from "./system-fonts"
import {
  codeSourceStyle,
  createCodeStyles,
  resizedCodeSourceStyle,
  nativeCodeWeightStyles,
} from "./code-styles"
import { createFlowTextStyle, type VerticalProfile } from "./text-style"
import { createReferenceLayout } from "./reference-layout"
import {
  flowBlocks,
  flowParent,
  flowRootRules,
  notWidgetList,
} from "./block-flow"
import { resolveThemeMeasures } from "./theme-measures"
import { createProseStyles, relativeBlocks } from "./prose-styles"
import { selectContext, type TypographyConfig } from "./theme-context"
import { resolveQuantity, type Quantity } from "./quantities"
import { radixSpacing, typographySpacing } from "./integration-spacing"
import inter from "@capsizecss/metrics/inter/regular"
import { optimizeStylesheet } from "./css-optimizer"
import {
  fallbackFaces,
  type FallbackClass,
  type FallbackSource,
} from "./fallback-faces"
import {
  fontSourceStyle,
  sourceWeightContext,
  physicalFontSize,
  activeFontSize,
  fontNormalizationRules,
  selectFontAnchor,
} from "./font-normalization"

export type Leading = number | `normal`
export interface InterReference {
  /** Loaded Inter family and rendering context, retained with the snapshot. */
  family: string
  context: string
  /** Absolute normal line heights keyed by exact reference size in CSS px. */
  lineHeights: Readonly<Record<string, number>>
}
export interface TypographyOptions {
  title?: string
  baseFontSize?: `${number}px`
  baseLineHeight?: Leading
  headerLineHeight?: Leading
  scaleRatio?: number
  bodyFontFamily?: readonly string[]
  headerFontFamily?: readonly string[]
  codeFontFamily?: readonly string[]
  codeBlockFontSize?: `${number}px`
  codeBlockLineHeight?: Leading | `body`
  bodyWeight?: number | `normal` | `bold`
  headerWeight?: number | `normal` | `bold`
  boldWeight?: number | `normal` | `bold`
  bodyColor?: string
  headerColor?: string
  /** Paragraph/block gap as a multiple of normalized body size. */
  blockMarginBottom?: number
  paragraphSeparation?: ParagraphSeparation
  profile?: VerticalProfile
  coverage?: FontCoverage
  /**
   * typography.js's theme-style hooks, called as typography.js calls them with
   * this theme's rhythm and scale (see theme-overrides.ts). Their rules come
   * after the theme's, inside its scope.
   */
  plugins?: ThemeStyleHooks[`plugins`]
  overrideStyles?: ThemeStyleHooks[`overrideStyles`]
  overrideThemeStyles?: ThemeStyleHooks[`overrideThemeStyles`]
  /**
   * typography.js's base reset in the plain-CSS stylesheet (default true):
   * `html` box-sizing border-box, everything else inheriting it, and
   * normalize's `body { margin: 0 }`. `false` leaves the page's own reset.
   */
  baseReset?: boolean
  /** typography.js's option: `false` drops the reset's normalize part (body margin). */
  includeNormalize?: boolean
}
/**
 * typography.js's default text color, used by the plain-CSS stylesheet when a
 * theme sets no bodyColor. Decision by Kyle Mathews (GitHub KyleAMathews),
 * 2026-12-12: default bodyColor is typography.js's hsla(0,0%,0%,0.8).
 * Component-library adapters keep their host's text color.
 */
export const typographyJsBodyColor = `hsla(0,0%,0%,0.8)`
/** A theme's options with defaults applied; the hooks stay optional. */
export type ResolvedTypographyOptions = Required<
  Omit<
    TypographyOptions,
    | `plugins`
    | `overrideStyles`
    | `overrideThemeStyles`
    | `baseReset`
    | `includeNormalize`
  >
> &
  ThemeStyleHooks &
  Pick<TypographyOptions, `baseReset` | `includeNormalize`>
/**
 * typography.js's base reset, as typography.js 0.16 emits it: createStyles'
 * `html { box-sizing: border-box }` and `*, *:before, *:after { box-sizing:
 * inherit }`, and normalize's `body { margin: 0 }` (dropped with
 * includeNormalize: false). Unscoped, before the theme, so a page's own rules
 * win. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the
 * typography.js-style API emits it by default, with an option to turn it off;
 * the adapters keep their host's reset.
 */
function typographyJsReset(o: ResolvedTypographyOptions) {
  if (o.baseReset === false) return ``
  return [
    `html {\n  box-sizing: border-box;\n}`,
    `*, *::before, *::after {\n  box-sizing: inherit;\n}`,
    ...(o.includeNormalize === false ? [] : [`body {\n  margin: 0;\n}`]),
  ].join(`\n`)
}
const warnedHooks = new WeakSet<object>()
export interface StylesheetOptions {
  adapter?: `css` | `radix` | `base-ui`
  /** Valid root selector. Mark nested roots with data-typography-scope. */
  scope?: string
  /** Scale layout spacing; 1 maps native 16px to the normalized body size. */
  density?: number
  /** Package-private: the adapter's host owns the text color. */
  [hostTextColor]?: boolean
  /** Package-private: emit the h1–h6 sizes as root custom properties. */
  [headingRoleProperties]?: boolean
  /** Package-private: an adapter's own roles for the flow's keyed offsets. */
}
export interface TypographyToken {
  step: number
  fontSize: number
  bodyLineHeight: number | null
  headingLineHeight: number | null
}
/** Declarations of one selector, or descriptors of one `@font-face`. */
export type StyleDeclarations = Record<string, string>
/** Selector (or `@font-face N`) → declarations, with no at-rule nesting. */
export type StyleRules = Record<string, StyleDeclarations>
/**
 * toJSON(): selector → declarations. An engine-conditional at-rule key such as
 * `@supports (-moz-appearance: none)` maps one level deeper, to selector (or
 * `@font-face N`) → declarations; emit it as that at-rule wrapping its rules.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-09: toJSON()
 * carries engine-conditional rules as nested at-rule keys, e.g.
 * '@supports (-moz-appearance: none)': { ':root': {...} }; the Stylesheet type
 * allows one level of at-rule nesting.
 */
export type Stylesheet = Record<string, StyleDeclarations | StyleRules>
/** Which face a native input renders: the body weight, or Radix's regular 400. */
type InputFaceKind = `body` | `regular`
export { declarationMap }
/** Top-level `prelude { body }` blocks; bodies may nest braces and quotes. */
function cssBlocks(text: string): [prelude: string, body: string][] {
  const blocks: [string, string][] = []
  let start = 0
  while (start < text.length) {
    const open = text.indexOf(`{`, start)
    if (open < 0) break
    let depth = 1,
      quote = ``,
      i = open + 1
    for (; i < text.length && depth; i++) {
      const c = text[i]
      if (quote) {
        if (c === quote) quote = ``
      } else if (c === `"` || c === `'`) quote = c
      else if (c === `{`) depth++
      else if (c === `}`) depth--
    }
    blocks.push([text.slice(start, open).trim(), text.slice(open + 1, i - 1)])
    start = i
  }
  return blocks
}
/**
 * Face CSS as toJSON() entries: each `@font-face` is `@font-face N`, numbered
 * in emission order; a grouping at-rule (`@supports …`) is one nested key
 * whose rules are selectors or further `@font-face N` faces.
 */
function faceStylesheet(css: string): Stylesheet {
  const out: Stylesheet = {}
  let faces = 0
  for (const [prelude, body] of cssBlocks(css)) {
    if (prelude === `@font-face`)
      out[`@font-face ${++faces}`] = parseDescriptors(body)
    else if (isNestedRuleKey(prelude)) {
      const rules = (out[prelude] ?? {}) as StyleRules
      for (const [inner, declarations] of cssBlocks(body))
        rules[inner === `@font-face` ? `@font-face ${++faces}` : inner] =
          parseDescriptors(declarations)
      out[prelude] = rules
    }
  }
  return out
}
/** Descriptors of one @font-face body; values may hold commas, quotes and parentheses. */
function parseDescriptors(body: string): Record<string, string> {
  const out: Record<string, string> = {}
  let depth = 0,
    quote = ``,
    start = 0
  const take = (end: number) => {
    const part = body.slice(start, end).trim()
    const colon = part.indexOf(`:`)
    if (colon > 0)
      out[part.slice(0, colon).trim()] = part.slice(colon + 1).trim()
  }
  for (let i = 0; i < body.length; i++) {
    const c = body[i]
    if (quote) {
      if (c === quote) quote = ``
    } else if (c === `"` || c === `'`) quote = c
    else if (c === `(`) depth++
    else if (c === `)`) depth--
    else if (c === `;` && depth === 0) {
      take(i)
      start = i + 1
    }
  }
  take(body.length)
  return out
}
export const typographySteps = [
  -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2,
] as const
/**
 * h1–h6 scale steps of the default theme, as typography.js sizes headings
 * (typography.js 0.16.24, createStyles.js "Set header sizes": h1 = scale(5/5)
 * … h6 = scale(-1.5/5)). Decision by Kyle Mathews (GitHub KyleAMathews),
 * 2026-12-12: the default scale is typography.js's; Radix's token steps apply
 * only with the Radix adapter; each adapter follows its host's scale.
 */
export const typographyJsHeadingSteps = [
  5 / 5,
  3 / 5,
  2 / 5,
  0 / 5,
  -1 / 5,
  -1.5 / 5,
] as const
/** h1–h6 on Radix's token steps (typographySteps indexes 6..1). */
const radixHeadingSteps = [1, 0.75, 0.5, 0.25, 0, -0.25] as const
export const verticalProfiles = {
  compact: { above: 1.3, below: 0.3, bleed: 2 },
  regular: { above: 1.5, below: 0.45, bleed: 2 },
  extended: { above: 2.4, below: 0.7, bleed: 2 },
} satisfies Record<string, VerticalProfile>

const genericFamilies = new Set([
  `serif`,
  `sans-serif`,
  `monospace`,
  `cursive`,
  `fantasy`,
  `system-ui`,
  `ui-serif`,
  `ui-sans-serif`,
  `ui-monospace`,
  `ui-rounded`,
  `emoji`,
  `math`,
  `fangsong`,
])
const family = (names: readonly string[]) =>
  names
    .map((name) =>
      genericFamilies.has(name.toLowerCase()) ||
      systemFontKeywords.has(name.toLowerCase())
        ? name
        : JSON.stringify(name)
    )
    .join(`, `)

/** A typography.js-shaped theme with Inter-reference geometry and scoped CSS. */
export class Typography {
  readonly options: ResolvedTypographyOptions
  private readonly config: TypographyConfig
  private readonly reference?: InterReference
  private readonly inputSources: readonly NativeInputFamily[]
  private readonly fonts: readonly CodeFontAnchor[]
  private readonly originalFonts: readonly CodeFontAnchor[]
  /** Per input face kind: false when a theme of the responsive chain lacks its metrics. */
  private readonly chainInputLineBox: Record<InputFaceKind, boolean>
  private readonly preparedSources: readonly PreparedFontFamily[]
  private readonly preparedBinding: ReturnType<
    typeof resolvePreparedFontSources
  >
  private readonly measures: ReturnType<typeof resolveThemeMeasures>

  constructor(
    options: TypographyConfig = {},
    context: {
      reference?: InterReference
      fonts?: readonly CodeFontAnchor[]
      inputSources?: readonly NativeInputFamily[]
      preparedSources?: readonly PreparedFontFamily[]
      /** Package-private: whether every theme of the responsive chain has each input face's metrics. */
      inputLineBox?: Record<InputFaceKind, boolean>
    } = {}
  ) {
    responsivePatches(options.responsive)
    this.config = options
    const supplied = this.authoredOptions
    this.options = {
      title: `Untitled`,
      baseFontSize: `16px`,
      baseLineHeight: 1.45,
      headerLineHeight: 1.1,
      scaleRatio: 2,
      bodyFontFamily: systemFontStack,
      headerFontFamily: supplied.bodyFontFamily ?? systemFontStack,
      codeFontFamily: [`monospace`],
      codeBlockFontSize: `${Number.parseFloat(supplied.baseFontSize ?? `16px`) * 0.85}px`,
      codeBlockLineHeight: `body`,
      bodyWeight: `normal`,
      headerWeight: `bold`,
      boldWeight: `bold`,
      bodyColor: `inherit`,
      headerColor: `inherit`,
      blockMarginBottom: 1,
      paragraphSeparation: { mode: `gap` },
      profile: verticalProfiles.regular,
      coverage: { sets: [`basic-latin`], samples: [] },
      ...supplied,
    }
    this.originalFonts = context.fonts ?? []
    this.chainInputLineBox = context.inputLineBox ?? {
      body: true,
      regular: true,
    }
    this.preparedSources = context.preparedSources ?? []
    this.preparedBinding = resolvePreparedFontSources(
      this.originalFonts,
      this.preparedSources
    )
    this.fonts = this.preparedBinding.fonts
    const suppliedInputs = (context.inputSources ?? []).map((input) => {
      const prepared = this.preparedBinding.status.find(
        (s) =>
          s.status === `ready` &&
          s.sourceFamily.toLowerCase() === input.sourceFamily.toLowerCase()
      )
      return prepared?.status === `ready`
        ? resolvePreparedInputView({ ...prepared, input })
        : input
    })
    this.inputSources = [
      ...suppliedInputs,
      ...this.preparedBinding.status.flatMap((s) =>
        s.status === `ready` &&
        s.input &&
        !suppliedInputs.some(
          (i) => i.sourceFamily.toLowerCase() === s.sourceFamily.toLowerCase()
        )
          ? [s.input]
          : []
      ),
    ]
    this.reference = context.reference
    this.measures = resolveThemeMeasures({
      baseFontSize: this.options.baseFontSize,
      scaleRatio: this.options.scaleRatio,
    })
    // typography.js returned rhythm and scale bound to their theme, and sites
    // destructure them (`const { rhythm, scale } = typography`); keep that.
    this.rhythm = this.rhythm.bind(this)
    this.scale = this.scale.bind(this)
  }

  /** Select a recipe without changing this theme or its other contexts. */
  context(name: string): Typography {
    return new Typography(selectContext(this.config, name), {
      reference: this.reference,
      fonts: this.originalFonts,
      preparedSources: this.preparedSources,
      inputSources: this.inputSources,
    })
  }

  /** Resolve an explicit environment for diagnostics; the original stays scalar. */
  atWidth(width: number): Typography {
    if (!Number.isFinite(width) || width < 0)
      throw new RangeError(`Expected a finite nonnegative width`)
    let options = this.authoredOptions
    for (const patch of responsivePatches(this.config.responsive))
      if (width >= patch.minWidth)
        options = this.mergeOptions(options, patch.options)
    return this.snapshot(options)
  }

  private get authoredOptions(): TypographyOptions {
    return Object.fromEntries(
      Object.entries(this.config).filter(
        ([key, value]) =>
          key !== `contexts` && key !== `responsive` && value !== undefined
      )
    )
  }

  private mergeOptions(
    base: TypographyOptions,
    patch: TypographyOptions
  ): TypographyOptions {
    return {
      ...base,
      ...Object.fromEntries(
        Object.entries(patch).filter(([, v]) => v !== undefined)
      ),
    }
  }
  private snapshot(
    options: TypographyOptions,
    inputLineBox: Record<InputFaceKind, boolean> = {
      body: this.responsiveInputLineBox(`body`),
      regular: this.responsiveInputLineBox(`regular`),
    }
  ): Typography {
    return new Typography(options, {
      reference: this.reference,
      fonts: this.originalFonts,
      preparedSources: this.preparedSources,
      inputSources: this.inputSources,
      inputLineBox,
    })
  }

  /**
   * Inputs get the line box only when every theme of the responsive chain
   * knows its input face's metrics: a breakpoint without them would otherwise
   * inherit an earlier breakpoint's literal box.
   */
  private responsiveInputLineBox(kind: InputFaceKind): boolean {
    if (!this.chainInputLineBox[kind]) return false
    const memo = this.responsiveInputLineBoxMemo
    if (memo[kind] === undefined) {
      let options = this.authoredOptions
      memo[kind] = responsivePatches(this.config.responsive).every((patch) => {
        options = this.mergeOptions(options, patch.options)
        return (
          this.snapshot(options, {
            body: true,
            regular: true,
          }).inputFaceMetrics(kind) !== undefined
        )
      })
    }
    return memo[kind]!
  }
  private readonly responsiveInputLineBoxMemo: Partial<
    Record<InputFaceKind, boolean>
  > = {}
  /** Complete scalar themes in CSS cascade order, retaining source evidence. */
  get responsiveVariants() {
    let options = this.authoredOptions
    return responsivePatches(this.config.responsive).map((patch) => {
      options = this.mergeOptions(options, patch.options)
      return {
        minWidth: patch.minWidth,
        query: responsiveQuery(
          patch.minWidth,
          this.config.responsive?.container
        ),
        theme: this.snapshot(options),
      }
    })
  }

  private get inputSourceBindings() {
    return [
      this.options.bodyFontFamily[0],
      this.options.headerFontFamily[0],
    ].map((family) => resolveInputSource(family, this.inputSources, this.fonts))
  }

  /** Artifact binding evidence only; browser paint remains separately verified. */
  get inputSourceStatus() {
    return this.inputSourceBindings.map((binding) => {
      if (binding.status !== `ready`) return binding
      return {
        status: binding.status,
        sourceFamily: binding.sourceFamily,
        family: binding.family,
        faces: binding.faces,
      }
    })
  }

  /** Resolve an authored length in CSS pixels at a selected scale step. */
  resolve(quantity: Quantity, step = 0): number | null {
    return resolveQuantity(quantity, {
      body: this.measures.baseFontSize,
      role: this.measures.scale(step),
      rhythm: this.measures.baseFontSize,
    })
  }

  resolveLineHeight(size: number, leading: Leading): number | null {
    if (leading !== `normal`) return size * leading
    // The default reference is fixed font-file geometry, usable during SSR.
    // A supplied browser snapshot is an explicit alternative with exact keys.
    return this.reference
      ? (this.reference.lineHeights[String(size)] ?? null)
      : (size * (inter.ascent - inter.descent + inter.lineGap)) /
          inter.unitsPerEm
  }

  /** Source-face normalization; native regular weight is independent of headings. */
  /** Whether a role renders the system font stack (sized by font-size-adjust). */
  systemRole(role: `body` | `heading` | `code` = `body`) {
    return isSystemStack(
      role === `heading`
        ? this.options.headerFontFamily
        : role === `code`
          ? this.options.codeFontFamily
          : this.options.bodyFontFamily
    )
  }

  /**
   * The font-size-adjust that re-sized body text (weights, emphasis, controls)
   * keeps: the role's own where a role is the system stack, else none.
   */
  get normalizedFontSizeAdjust() {
    return this.systemRole(`body`) || this.systemRole(`heading`)
      ? `var(--type-font-size-adjust, none)`
      : `none`
  }

  fontStyle(
    heading = false,
    size = this.measures.baseFontSize,
    /**
     * Relative sizing (decision by Kyle Mathews, GitHub KyleAMathews,
     * 2026-12-12): the element takes its size by inheritance, so a container's
     * font-size override reaches it, and the registered reference resolves at
     * this boundary as the role's reference em (relativeReference).
     */
    relative?: string
  ): Record<string, string> {
    const o = this.options
    const numeric = (w: number | `normal` | `bold`) =>
      w === `normal` ? 400 : w === `bold` ? 700 : w
    return {
      ...sourceWeightContext(heading ? `heading` : undefined),
      // The system stack is sized as Inter: Inter's per-face corrections
      // where this theme has Inter's measurements, then Inter's x-height.
      ...fontSourceStyle(
        this.fonts,
        this.systemRole(heading ? `heading` : `body`)
          ? `Inter`
          : (heading ? o.headerFontFamily : o.bodyFontFamily)[0],
        numeric(heading ? o.headerWeight : o.bodyWeight),
        numeric(o.boldWeight),
        numeric(o.bodyWeight),
        numeric(o.headerWeight)
      ),
      ...(this.systemRole(heading ? `heading` : `body`)
        ? {
            "--type-font-size-adjust": systemAdjustValue,
            "font-size-adjust": systemAdjustValue,
          }
        : {}),
      "--type-input-family": (() => {
        const binding = this.inputSourceBindings[heading ? 1 : 0]
        return binding.status === `ready`
          ? JSON.stringify(binding.family)
          : `initial`
      })(),
      "--type-reference-size": relative ?? snappedPx(size),
      // The role's rendered em, resolved here and inherited resolved
      // (font-normalization.ts's emphasis reads it): a relative role takes
      // its size by inheritance, so its rendered em is the inherited one;
      // a role that declares its size reads its own.
      "--type-flow-em": relative
        ? `1em`
        : `calc(var(--type-reference-size) * var(--type-font-scale))`,
      "--type-block-family":
        this[blockFontFamilies]()?.[heading ? `heading` : `body`] ??
        this.fontFamily(heading ? `heading` : `body`),
      "--type-ordinary-family": this.fontFamily(heading ? `heading` : `body`),
      ...(relative
        ? {}
        : {
            "font-size": this.fonts.length ? activeFontSize : snappedPx(size),
          }),
    }
  }

  /** Artifact evidence for the separate managed-block channel; not download state. */
  get blockSourceStatus() {
    return this.preparedBinding.blockStatus
  }

  /**
   * The physical-em ratio of the role's face at `weight`: the face the
   * browser renders for that weight (CSS font matching among the family's
   * known faces), or 1 without evidence. For a host that sizes a control at
   * its own weight (Mantine's buttons at 600).
   */
  faceRatio(
    weight: number,
    role: `body` | `heading` = `body`,
    style: `normal` | `italic` = `normal`
  ): number {
    const o = this.options
    const family = this.systemRole(role)
      ? `Inter`
      : (role === `heading` ? o.headerFontFamily : o.bodyFontFamily)[0]
    const weights = [
      ...new Set(
        this.fonts
          .filter(
            (f) =>
              f.family.toLowerCase() === family.toLowerCase() &&
              f.style === style
          )
          .map((f) => f.weight)
      ),
    ]
    // CSS font matching: 400–500 look up to 500, then down, then up; below
    // 400 down, then up; above 500 up, then down.
    const above = weights.filter((w) => w >= weight).sort((a, b) => a - b)
    const below = weights.filter((w) => w < weight).sort((a, b) => b - a)
    const order =
      weight >= 400 && weight <= 500
        ? [
            ...above.filter((w) => w <= 500),
            ...below,
            ...above.filter((w) => w > 500),
          ]
        : weight < 400
          ? [
              ...weights.filter((w) => w <= weight).sort((a, b) => b - a),
              ...above.filter((w) => w > weight),
            ]
          : [...above, ...below]
    for (const w of order) {
      const anchor = selectFontAnchor(this.fonts, family, w, style)
      if (anchor) return physicalFontSize(1, anchor)
    }
    return 1
  }

  get normalizationStatus() {
    return [false, true].map((heading) => {
      const o = this.options
      const family = (heading ? o.headerFontFamily : o.bodyFontFamily)[0]
      const normal = heading ? o.headerWeight : o.bodyWeight
      const faces = [normal, o.boldWeight].flatMap((w) =>
        [`normal`, `italic`].map((style) => {
          const weight = w === `normal` ? 400 : w === `bold` ? 700 : w
          const anchor = selectFontAnchor(
            this.fonts,
            family,
            weight,
            style as `normal` | `italic`
          )
          return {
            weight,
            style,
            status: anchor ? (`ready` as const) : (`unverified` as const),
            resource: anchor?.resource ?? null,
          }
        })
      )
      return {
        role: heading ? `heading` : `body`,
        family,
        status: faces.every((f) => f.status === `ready`)
          ? (`ready` as const)
          : (`unverified` as const),
        faces,
      }
    })
  }

  /**
   * A native input's line box at an Inter-reference size, literal px: the
   * larger of the theme's line height there and the input face's normal line
   * height in every engine (input-line-box.ts). A prepared input face uses its
   * own written metrics. Undefined when the face's vertical metrics are not
   * known: the input then keeps the engine's own line box.
   */
  /**
   * The input face's vertical metrics and its anchor, when known. A body input
   * (Base UI, MUI, shadcn) renders the body weight; a Radix TextField renders
   * the regular weight, 400.
   */
  private inputFaceMetrics(kind: InputFaceKind = `body`) {
    if (this.systemRole(`body`)) return
    const o = this.options
    const weight =
      kind === `regular`
        ? 400
        : o.bodyWeight === `normal`
          ? 400
          : o.bodyWeight === `bold`
            ? 700
            : o.bodyWeight
    const family = o.bodyFontFamily[0]
    const anchor = selectFontAnchor(this.fonts, family, weight, `normal`)
    if (!anchor) return
    const binding = this.inputSourceBindings[0]
    const prepared =
      binding.status === `ready`
        ? binding.faces.find(
            (f) =>
              f.provenance.weight === weight && f.provenance.style === `normal`
          )
        : undefined
    const metrics =
      binding.status === `ready`
        ? prepared?.vertical && {
            vertical: prepared.vertical,
            unitsPerEm: prepared.measurement.unitsPerEm,
          }
        : anchor.vertical && anchor
    return metrics && { metrics, anchor }
  }

  inputLineBoxAt(
    reference: number,
    themeLine: number,
    kind: InputFaceKind = `body`
  ): number | undefined {
    const face = this.inputFaceMetrics(kind)
    if (!face || !this.responsiveInputLineBox(kind)) return
    return inputLineBox(
      themeLine,
      face.metrics,
      physicalFontSize(snapFontSize(reference), face.anchor)
    )
  }

  /**
   * The input line box as a CSS length: the literal px at the step, growing
   * in proportion with the input's own em when raw CSS enlarges its font, so
   * an explicit size is never clipped by the step's box.
   */
  inputLineBoxValue(
    reference: number,
    themeLine: number,
    kind: InputFaceKind = `body`
  ): string | undefined {
    const box = this.inputLineBoxAt(reference, themeLine, kind)
    const face = this.inputFaceMetrics(kind)
    if (box === undefined || !face) return
    const physical = physicalFontSize(snapFontSize(reference), face.anchor)
    // The em ratio is taken against a size a little above the physical one:
    // Firefox stores the computed size on 1/60px, which can put 1em just
    // above it, and the px term must win at the step's own size everywhere.
    // A raw CSS size also keeps the face's ink inside the line box in every
    // clipping engine (decision by Kyle Mathews, 2026-12-12): the ink cover
    // does not scale with the size, since each engine rounds the metrics.
    return `max(${[
      `${box}px`,
      `${box / (physical + 1 / 30)}em`,
      ...inkCoverTerms(face.metrics.vertical!, face.metrics.unitsPerEm),
    ].join(`, `)})`
  }

  /** The input line box at scale step `step` (1-based), literal px. */
  inputLineBox(step: number, kind: InputFaceKind = `body`): number | undefined {
    const token = this.tokens[step - 1]
    return (
      token && this.inputLineBoxAt(token.fontSize, token.bodyLineHeight!, kind)
    )
  }

  /** The input line box at scale step `step` (1-based), as a CSS length. */
  inputLineBoxCSS(
    step: number,
    kind: InputFaceKind = `body`
  ): string | undefined {
    const token = this.tokens[step - 1]
    return (
      token &&
      this.inputLineBoxValue(token.fontSize, token.bodyLineHeight!, kind)
    )
  }

  /** Whether native inputs get a measured line box, or keep the engine's own. */
  get inputLineBoxStatus():
    | { status: `ready` }
    | { status: `unverified`; reason: string } {
    return this.inputLineBox(3) === undefined
      ? {
          status: `unverified`,
          reason: `The input face's vertical metrics are not known (in this theme or one of its responsive breakpoints)`,
        }
      : { status: `ready` }
  }

  get codeFamily(): string {
    return this.fontFamily(`code`)
  }

  /** Rendering stack; authored options and labels retain their original names. */
  fontFamily(role: `body` | `heading` | `code` = `body`): string {
    if (this.systemRole(role)) return systemFamilyValue
    const names =
      role === `heading`
        ? this.options.headerFontFamily
        : role === `code`
          ? this.options.codeFontFamily
          : this.options.bodyFontFamily
    return names
      .map((name) => {
        const alias = this.preparedBinding.families.get(name.toLowerCase())
        const rendered = alias ?? name
        const fallbacks = genericFamilies.has(name.toLowerCase())
          ? []
          : this.fallbackFamilies(role, name, rendered, `ordinary`).families
        return [
          alias === undefined ? family([name]) : JSON.stringify(alias),
          ...fallbacks.map((f) => JSON.stringify(f)),
        ].join(`, `)
      })
      .join(`, `)
  }

  /**
   * Every name a role's authored families render under (the family itself or
   * its prepared alias, and its block alias), and their local fallback
   * families. Runtime status reports map `rendered` back to `family`.
   */
  renderedFamilies(
    role: `body` | `heading` | `code` = `body`
  ): { family: string; rendered: string[]; fallbacks: string[] }[] {
    const names =
      role === `heading`
        ? this.options.headerFontFamily
        : role === `code`
          ? this.options.codeFontFamily
          : this.options.bodyFontFamily
    // The system stack has no web faces: nothing to load or report.
    if (isSystemStack(names)) return []
    return names
      .filter((name) => !genericFamilies.has(name.toLowerCase()))
      .map((name) => {
        const key = name.toLowerCase()
        const ordinary = this.preparedBinding.families.get(key) ?? name
        const block = this.preparedBinding.blocks.get(key)
        return {
          family: name,
          rendered: block ? [ordinary, block] : [ordinary],
          fallbacks: [
            ...this.fallbackFamilies(role, name, ordinary, `ordinary`).families,
            ...(block
              ? this.fallbackFamilies(role, name, block, `block`).families
              : []),
          ],
        }
      })
  }

  /** The author's generic class for a role: the first generic keyword, or monospace by advances. */
  private fallbackClass(
    role: `body` | `heading` | `code`,
    name: string
  ): FallbackClass | undefined {
    const names =
      role === `heading`
        ? this.options.headerFontFamily
        : role === `code`
          ? this.options.codeFontFamily
          : this.options.bodyFontFamily
    for (const n of names) {
      const g = n.toLowerCase()
      if (g === `serif` || g === `ui-serif`) return `serif`
      if (g === `sans-serif` || g === `ui-sans-serif` || g === `system-ui`)
        return `sans-serif`
      if (g === `monospace` || g === `ui-monospace`) return `monospace`
    }
    const face = this.fonts.find(
      (f) => f.family.toLowerCase() === name.toLowerCase() && f.fallback
    )?.fallback
    const letters = face?.advances.filter((a, i) => a && i >= 33 && i <= 90)
    return letters?.length && letters.every((a) => a === letters[0])
      ? `monospace`
      : undefined
  }

  private fallbackCache = new Map<string, { css: string; families: string[] }>()
  /**
   * Local fallback faces for one rendered family. `ordinary` names use the
   * file's own vertical metrics; `block` names use the symmetric block
   * geometry (ascent and descent both the hhea ascent, no line gap).
   */
  private fallbackFamilies(
    role: `body` | `heading` | `code`,
    name: string,
    rendered: string,
    kind: `ordinary` | `block`
  ): { css: string; families: string[] } {
    const key = `${kind}\u0000${rendered}`
    const cached = this.fallbackCache.get(key)
    if (cached) return cached
    const generic = this.fallbackClass(role, name)
    const sources: FallbackSource[] = generic
      ? this.fonts
          .filter(
            (f) =>
              f.family.toLowerCase() === name.toLowerCase() &&
              f.style === `normal` &&
              f.synthesis === `none` &&
              f.fallback
          )
          .map((f) => ({
            weight: f.weight,
            unitsPerEm: f.unitsPerEm,
            outlineXHeight: f.fallback!.outlineXHeight,
            os2XHeight: f.fallback!.os2XHeight,
            ascent: f.fallback!.ascent,
            descent:
              kind === `block` ? f.fallback!.ascent : f.fallback!.descent,
            lineGap: kind === `block` ? 0 : f.fallback!.lineGap,
            advances: f.fallback!.advances,
          }))
      : []
    // Weights the theme uses that the family does not supply: browsers
    // synthesize them from the nearest lighter face.
    for (const weight of new Set(
      [
        this.options.bodyWeight,
        this.options.headerWeight,
        this.options.boldWeight,
      ].map((w) => (w === `normal` ? 400 : w === `bold` ? 700 : Number(w)))
    )) {
      if (!Number.isFinite(weight) || sources.some((s) => s.weight === weight))
        continue
      const base = sources
        .filter((s) => !s.synthetic && s.weight < weight)
        .sort((a, b) => b.weight - a.weight)[0]
      if (base && weight >= 600)
        sources.push({ ...base, weight, synthetic: true })
    }
    const result =
      generic && sources.length
        ? fallbackFaces(rendered, generic, sources)
        : { css: ``, families: [] }
    this.fallbackCache.set(key, result)
    return result
  }

  /** Every fallback face the rendering stacks name, once each. */
  private fallbackFaceStyles(themes: readonly Typography[]): string[] {
    const css = new Set<string>()
    for (const theme of themes)
      for (const role of [`body`, `heading`, `code`] as const) {
        theme.fontFamily(role)
        theme[blockFontFamilies]()
      }
    for (const theme of themes)
      for (const { css: rules } of theme.fallbackCache.values())
        if (rules) css.add(rules)
    if (
      themes.some((t) =>
        ([`body`, `heading`, `code`] as const).some((r) => t.systemRole(r))
      )
    )
      css.add(systemFontStyles())
    return [...css]
  }

  /** Package-private rendering channel; missing role variants stay ordinary. */
  [blockFontFamilies](): BlockFontFamilies | undefined {
    const result = {} as BlockFontFamilies
    for (const role of [`body`, `heading`, `code`] as const) {
      const names =
        role === `body`
          ? this.options.bodyFontFamily
          : role === `heading`
            ? this.options.headerFontFamily
            : this.options.codeFontFamily
      if (!this.preparedBinding.blocks.has(names[0].toLowerCase())) return
      const stack: string[] = []
      for (const name of names) {
        const alias = this.preparedBinding.blocks.get(name.toLowerCase())
        if (!alias && !genericFamilies.has(name.toLowerCase())) return
        stack.push(alias ? JSON.stringify(alias) : family([name]))
        if (alias)
          stack.push(
            ...this.fallbackFamilies(role, name, alias, `block`).families.map(
              (f) => JSON.stringify(f)
            )
          )
      }
      result[role] = stack.join(`, `)
    }
    return result
  }

  /** Query the exact active face; absent or ambiguous evidence stays absent. */
  fontFace(
    role: `body` | `heading` | `code` = `body`,
    request: {
      weight?: number | `normal` | `bold`
      style?: `normal` | `italic`
    } = {}
  ): CodeFontAnchor | undefined {
    const names =
      role === `heading`
        ? this.options.headerFontFamily
        : role === `code`
          ? this.options.codeFontFamily
          : this.options.bodyFontFamily
    const weight =
      request.weight ??
      (role === `heading` ? this.options.headerWeight : this.options.bodyWeight)
    const found = selectFontAnchor(
      this.fonts,
      names[0],
      weight === `normal` ? 400 : weight === `bold` ? 700 : weight,
      request.style ?? `normal`
    )
    return found
      ? {
          ...found,
          ...(found.appearance ? { appearance: { ...found.appearance } } : {}),
        }
      : undefined
  }

  /** Source/alias provenance; ready describes binding, not loaded font paint. */
  get preparedSourceStatus(): readonly PreparedFontFamily[] {
    return this.preparedBinding.status
  }

  /** Resolve inline code from a source role; missing anchors remain visible. */
  codeRole({
    fontSize = this.measures.baseFontSize,
    heading = false,
    codeBlock = false,
    weight,
    style = `normal`,
    baseWeight,
  }: {
    fontSize?: number
    heading?: boolean
    codeBlock?: boolean
    weight?: number | `normal` | `bold`
    style?: `normal` | `italic`
    /** The role's base weight, whose upright face sets the em. */
    baseWeight?: number | `normal` | `bold`
  } = {}) {
    const roleWeight = heading
      ? this.options.headerWeight
      : this.options.bodyWeight
    const w = weight ?? roleWeight
    const numeric = w === `normal` ? 400 : w === `bold` ? 700 : w
    const b = baseWeight ?? roleWeight
    const baseNumeric = b === `normal` ? 400 : b === `bold` ? 700 : b
    const family = (
      codeBlock
        ? this.options.codeFontFamily
        : heading
          ? this.options.headerFontFamily
          : this.options.bodyFontFamily
    )[0]
    return resolveCodeRole(
      {
        // Normalize exact outlines, then keep inline code visually subordinate.
        // Blocks have a separately authored size and bypass this role scale.
        fontSize: codeBlock ? fontSize : fontSize * 0.92,
        codeBlock,
        source: { family, weight: numeric, style },
        // Emphasis keeps the designer's sizing: the role's upright base face
        // sets the em (decision by Kyle Mathews, 2026-12-08).
        base: { family, weight: baseNumeric, style: `normal` },
        code: {
          family: this.options.codeFontFamily[0],
          weight: numeric,
          style,
        },
      },
      this.fonts
    )
  }

  get codeStatus() {
    const roles = [false, true].flatMap((heading) =>
      [undefined, this.options.boldWeight].flatMap((weight) =>
        [`normal`, `italic`].map((style) =>
          this.codeRole({
            heading,
            weight,
            style: style as `normal` | `italic`,
          })
        )
      )
    )
    return {
      status: roles.every((r) => r.status === `ready`)
        ? (`ready` as const)
        : (`unverified` as const),
      roles,
    }
  }

  get tokens(): TypographyToken[] {
    return typographySteps.map((step) => this.stepToken(step))
  }

  /** A token at any scale step (the nine-step scale's tokens are these). */
  private stepToken(step: number): TypographyToken {
    const fontSize = this.measures.scale(step)
    return {
      step,
      fontSize,
      bodyLineHeight: this.resolveLineHeight(
        fontSize,
        this.options.baseLineHeight
      ),
      headingLineHeight: this.resolveLineHeight(
        fontSize,
        this.options.headerLineHeight
      ),
    }
  }

  /** h1–h6 tokens: typography.js's steps, or Radix's with the Radix adapter. */
  private headingTokens(adapter: string): TypographyToken[] {
    return (
      adapter === `radix` ? radixHeadingSteps : typographyJsHeadingSteps
    ).map((step) => this.stepToken(step))
  }

  /** Package-private: the token at a scale step (any step, not only the nine). */
  [scaleStepToken](step: number): TypographyToken {
    return this.stepToken(step)
  }

  /** Package-private: the h1–h6 tokens the adapter's heading rules use. */
  [headingRoleTokens](adapter = `css`): TypographyToken[] {
    return this.headingTokens(adapter)
  }

  /** Optional browser-snapshot sizes; ordinary compilation needs no measurement. */
  getReferenceSizes(extraSteps: readonly number[] = []): number[] {
    const own =
      this.options.baseLineHeight !== `normal` &&
      this.options.headerLineHeight !== `normal` &&
      this.options.codeBlockLineHeight !== `normal`
        ? []
        : // A normal heading leading needs Inter's normal at typography.js's
          // heading steps too (they fall between the nine token steps).
          [...typographySteps, ...typographyJsHeadingSteps, ...extraSteps]
            .map((step) => this.measures.scale(step))
            .concat(
              this.options.codeBlockLineHeight === `normal`
                ? [Number.parseFloat(this.options.codeBlockFontSize)]
                : []
            )
    return [
      ...new Set([
        ...own,
        ...this.responsiveVariants.flatMap(({ theme }) =>
          theme.getReferenceSizes(extraSteps)
        ),
      ]),
    ]
  }

  get referenceStatus(): {
    status: `ready` | `unverified`
    missingSizes: number[]
  } {
    const missingSizes = this.reference
      ? this.getReferenceSizes().filter(
          (size) => this.reference!.lineHeights[String(size)] === undefined
        )
      : []
    return {
      status: missingSizes.length ? `unverified` : `ready`,
      missingSizes,
    }
  }

  /** CSS style object, matching the familiar typography.js helper shape. */
  scale(step = 0): {
    fontSize: string
    lineHeight?: string
    [key: string]: string | undefined
  } {
    const fontSize = this.measures.scale(step),
      lineHeight = this.resolveLineHeight(fontSize, this.options.baseLineHeight)
    return {
      ...codeSourceStyle(this, fontSize),
      "--type-reference-size": snappedPx(fontSize),
      "--type-flow-em": `calc(var(--type-reference-size) * var(--type-font-scale))`,
      fontSize: snappedPx(
        physicalFontSize(
          fontSize,
          selectFontAnchor(
            this.fonts,
            this.options.bodyFontFamily[0],
            this.options.bodyWeight === `normal`
              ? 400
              : this.options.bodyWeight === `bold`
                ? 700
                : this.options.bodyWeight,
            `normal`
          )
        )
      ),
      ...(lineHeight === null ? {} : { lineHeight: `${lineHeight}px` }),
    }
  }

  /** General spacing in normalized body-size units, independent of leading. */
  rhythm(multiplier = 1): string {
    return `${this.measures.rhythm(multiplier)}px`
  }

  /**
   * The theme as a declaration map, keyed by selector, plus the `@font-face`
   * rules its stacks need: the system stack's faces, the local fallback faces
   * and the input faces. Each face is one key, `@font-face 1`, `@font-face 2`,
   * …, in the order toString() writes them, with its descriptors as the value
   * (`font-family`, `src`, `font-weight`, `size-adjust`, …). Consumers that
   * write CSS emit each key's descriptors as one `@font-face` block.
   *
   * Engine-conditional rules are nested at-rule keys (isNestedRuleKey): the
   * system stack's Firefox override is
   * `"@supports (-moz-appearance: none)": { ":root": { … } }`. Emit such a key
   * as the at-rule wrapping its rules, at the top level like the faces.
   */
  toJSON(options: StylesheetOptions = {}): Stylesheet {
    if (this.referenceStatus.status === `unverified`) return {}
    const faces = this.fontFaceDescriptors(),
      rules = this[declarationMap](options),
      scope = options.scope ?? `.typography`,
      hooks = this[themeStyleHooks](scope, rules)
    this[themeStyleHookKeys].set(scope, hooks.keys)
    return { ...faces, ...rules, ...hooks.entries } as Stylesheet
  }

  /** Package-private: which toJSON() keys are hook rules, by scope. */
  readonly [themeStyleHookKeys] = new Map<string, Set<string>>()

  /** The typography.js hooks' merged rules, computed once per theme. */
  private hookRules?: ThemeStyleObject
  /** The theme rules hook rules are ranked against (toJSON sets it). */
  private hookRank: readonly RankedRule[] = [];
  /**
   * Package-private: the hooks' rules for `scope`, as toJSON() entries (keys
   * that would repeat a theme selector gain `:where(*)`, which matches the
   * same elements at the same specificity) and as CSS for toString().
   */
  [themeStyleHooks](
    scope: string,
    theme: Record<string, unknown> = {}
  ): { entries: Stylesheet; keys: Set<string>; css: string } {
    const o = this.options
    if (!o.plugins?.length && !o.overrideStyles && !o.overrideThemeStyles)
      return { entries: {}, keys: new Set(), css: `` }
    // Hook rules outrank the theme rules they compete with, as typography.js's
    // overrides, merged into the theme's own selectors, always won; the
    // ranking comes from toJSON()'s theme rules (toString() reads it there).
    if (Object.keys(theme).length) this.hookRank = themeRank(theme)
    this.hookRules ??= themeStyleRules(
      o,
      { rhythm: this.rhythm, scale: this.scale },
      o as unknown as Record<string, unknown>,
      (message) => {
        // Once per plugins array: responsive variants share their base's.
        const plugins = o.plugins as object
        if (warnedHooks.has(plugins)) return
        warnedHooks.add(plugins)
        console.warn(message)
      }
    )
    const raw = themeStyleEntries(this.hookRules, scope, this.hookRank),
      entries: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(raw)) {
      const unique =
        key in theme && !key.startsWith(`@`)
          ? key
              .split(`, `)
              .map((part) => `${part}:where(*)`)
              .join(`, `)
          : key
      entries[unique] = value
    }
    // typography.js's last-child rules still win on last children (theme-overrides.ts).
    const pin = lastChildPin(this.hookRules, scope, this.hookRank),
      scopedPin = lastChildPin(this.hookRules, `:scope`, this.hookRank)
    if (pin) entries[pin.selector] = pin.body
    return {
      entries: entries as Stylesheet,
      keys: new Set(Object.keys(entries)),
      css: scopeStyles(
        scope,
        themeStyleCSS(this.hookRules, `:scope`, this.hookRank) +
          (scopedPin
            ? `\n${scopedPin.selector} {\n  margin-block-end: 0;\n}`
            : ``)
      ),
    }
  }

  /**
   * The face CSS of this theme alone (see toJSON): `@font-face N` descriptor
   * maps, and the engine-conditional rules written with them (the Firefox
   * system-family override) as nested at-rule keys.
   */
  private fontFaceDescriptors(): Stylesheet {
    return faceStylesheet(
      [
        ...this.inputFaceStyles([this]),
        ...this.fallbackFaceStyles([this]),
      ].join(`\n`)
    )
  }

  /** Package-private: the selector map without faces; the scalar emitters use it. */
  [declarationMap](options: StylesheetOptions = {}): StyleRules {
    if (this.referenceStatus.status === `unverified`) return {}
    const { adapter = `css`, scope = `.typography`, density = 1 } = options
    const { options: o } = this,
      tokens = this.tokens,
      body = tokens[2]
    const bodyFontStyle: Record<string, string> = {
      ...codeSourceStyle(this, body.fontSize),
      "font-family": this.fontFamily(),
      "font-size": snappedPx(body.fontSize),
      ...this.fontStyle(),
      "line-height": `${body.bodyLineHeight}px`,
      "font-weight": String(o.bodyWeight),
    }
    // Relative prose sizing (decision by Kyle Mathews, GitHub KyleAMathews,
    // 2026-12-12): the paragraph, list and quote roles take their size by
    // inheritance, so a container's font-size override reaches them. The
    // reference em carries the authored-over-rendered factor, so the em
    // rhythm and reserves keep the theme's authored geometry.
    const relativeRef = relativeReference(body.fontSize)
    const rootLeadingValue = rootLeading(bodyFontStyle, body.bodyLineHeight!)
    const root: Record<string, string> = {
      ...bodyFontStyle,
      // Text without its own role scales its line with its own size, as
      // typography.js's unitless leading did; every role sets its own exact
      // line-height. Decision by Kyle Mathews (GitHub KyleAMathews),
      // 2026-12-16. The ratio is over the body's rendered size, so text that
      // inherits it at body size gets exactly the body role's line (decision
      // 2026-12-17).
      "line-height": rootLeadingValue,
      color:
        this.authoredOptions.bodyColor ??
        (adapter === `css` && !options[hostTextColor]
          ? typographyJsBodyColor
          : o.bodyColor),
      ...typographySpacing(body.fontSize, o.blockMarginBottom, density),
      ...paragraphTokens(this),
      // The body face's scale, resolved once here: block code divides its
      // inherited em by it, so a host's re-declaration of --type-font-scale
      // above the block cannot stand in for the body's (decision 2026-12-18).
      "--type-body-scale": `var(--type-font-scale, 1)`,
      "--type-profile-above": String(o.profile.above),
      "--type-profile-below": String(o.profile.below),
      "--type-profile-bleed": `${o.profile.bleed}px`,
    }
    for (const [i, t] of tokens.entries()) {
      root[`--type-size-${i + 1}`] = snappedPx(t.fontSize)
      root[`--type-line-height-${i + 1}`] = `${t.bodyLineHeight}px`
      root[`--type-heading-line-height-${i + 1}`] = `${t.headingLineHeight}px`
    }
    const headingTokens = this.headingTokens(adapter)
    if (options[headingRoleProperties])
      for (const [i, t] of headingTokens.entries()) {
        root[`--type-h${i + 1}-size`] = snappedPx(t.fontSize)
        root[`--type-h${i + 1}-line-height`] = `${t.headingLineHeight}px`
      }
    const block = (
      token: TypographyToken,
      heading = false,
      relative?: string
    ) => ({
      ...codeSourceStyle(
        this,
        token.fontSize,
        heading,
        relative ? relativeRef : undefined
      ),
      ...createFlowTextStyle({
        fontSize: token.fontSize,
        lineHeight:
          (heading ? token.headingLineHeight! : token.bodyLineHeight!) /
          token.fontSize,
        profile: o.profile,
        relative,
        leading: relative ? rootLeadingValue : undefined,
      }),
      ...this.fontStyle(heading, token.fontSize, relative),
      ...createReferenceLayout({
        fontSize: token.fontSize,
        lineHeight:
          (heading ? token.headingLineHeight! : token.bodyLineHeight!) /
          token.fontSize,
        profile: o.profile,
        relative,
        // The element's used line is the scope root's leading ratio over the
        // inherited size (decision 2026-12-17).
        leading: relative ? rootLeadingValue : undefined,
      }),
      "font-family": this.fontFamily(heading ? `heading` : `body`),
      "font-weight": String(heading ? o.headerWeight : o.bodyWeight),
    })
    const bodyBlock = block(body, false, relativeRef.em)
    const rules: StyleRules = {
      [scope]: root,
      [`${scope} .type-flow`]: { display: `flex`, "flex-direction": `column` },
      [`:where(${scope} .type-flow) > :is(p, h1, h2, h3, h4, h5, h6)`]: {
        "margin-block-start": `var(--type-before-offset, 0px)`,
        "margin-block-end": `var(--type-after-offset, 0px)`,
        "flex-shrink": `0`,
      },
      [`:where(${scope} .type-flow) > :where(p:not(.rt-Text):not(.MuiTypography-root))`]:
        bodyBlock,
      ...createProseStyles({
        scope,
        rhythm: this.measures.rhythm(),
        blockMarginBottom: o.blockMarginBottom,
        referenceEm: relativeRef.em,
        bodyStyle: bodyBlock,
        bodyFontStyle,
        codeFamily: this.codeFamily,
        boldWeight: String(o.boldWeight),
      }),
      [`${scope} .type-control-label`]: createControlLabelStyle(),
    }
    for (const [i, token] of headingTokens.entries())
      rules[
        `:where(${scope}) h${i + 1}:where(:not(.rt-Heading):not(.MuiTypography-root))`
      ] = {
        ...block(token, true),
        color: o.headerColor,
        "margin-block": `0 ${this.rhythm(o.blockMarginBottom)}`,
      }
    for (const [i, token] of headingTokens.entries())
      rules[
        `:where(${scope} .type-flow) > :where(h${i + 1}:not(.rt-Heading):not(.MuiTypography-root))`
      ] = {
        ...block(token, true),
        color: o.headerColor,
      }
    // .type-flow's own margins outrank the prose element rules, which now reach
    // every element in the scope (decision 2026-12-13): it weighs its element's
    // own selector, as the heading rules do (a site's class rule still wins),
    // and comes after them.
    {
      const key = `:where(${scope} .type-flow) > :is(p, h1, h2, h3, h4, h5, h6)`
      const typeFlow = rules[key]
      delete rules[key]
      rules[key] = typeFlow
    }
    // Managed flow in block layout (block-flow.ts): per-pair keyed offsets,
    // positive on the previous block's end and negative on the next block's
    // start; the first child's start and the last child's end take their own
    // whole offset, and the end edge stays open as in typography.js.
    {
      const gap = this.rhythm(o.blockMarginBottom)
      // Relative prose sizing (decision by Kyle Mathews, GitHub KyleAMathews,
      // 2026-12-12): a body-role block's gap follows the inherited size; the
      // authored rhythm is in reference-size units over the face's scale.
      const gapEm = `calc(${o.blockMarginBottom} * ${relativeRef.em})`
      // Pair rules apply to a flow parent's children at any depth; plain-element
      // rules weigh only their own selector (block-flow.ts, prose-styles.ts).
      const flow = flowParent(scope)
      // Flow blocks are reference line boxes (block-flow.ts): the default
      // margins are 0 at the start and the block gap at the end, and an
      // author's margin is plain CSS between line boxes (decision by Kyle
      // Mathews, GitHub KyleAMathews, 2026-12-16).
      const spaced = { "margin-block-start": `0px`, "margin-block-end": gap }
      const spacedEm = {
        "margin-block-start": `0px`,
        "margin-block-end": gapEm,
      }
      rules[
        `${flow} > :where(${relativeBlocks}):where(:not(.rt-Text):not(.rt-Heading):not(.MuiTypography-root))${notWidgetList}`
      ] = spacedEm
      rules[
        `${flow} > :where(${flowBlocks}):where(:not(.rt-Text):not(.rt-Heading):not(.MuiTypography-root)):where(:not(${relativeBlocks}))${notWidgetList}`
      ] = spaced
      rules[`${flow} > hr`] = {
        "margin-block-start": `0px`,
        "margin-block-end": `calc(${o.blockMarginBottom} * ${relativeRef.em} - 1px)`,
      }
      // Match the heading role rules' specificity while keeping this rule last.
      for (let i = 1; i <= 6; i++)
        rules[
          `${flow} > h${i}:where(:not(.rt-Heading):not(.MuiTypography-root))`
        ] = spaced
      for (const [selector, declarations] of Object.entries(
        flowRootRules(scope)
      ))
        rules[selector] = { ...rules[selector], ...declarations }
    }
    if (adapter === `radix` || adapter === `base-ui`)
      Object.assign(root, radixSpacing(body.fontSize, density))
    if (adapter === `radix`) {
      Object.assign(root, {
        "--default-font-family": this.fontFamily(),
        "--heading-font-family": this.fontFamily(`heading`),
        "--code-font-family": this.codeFamily,
        "--em-font-family": this.fontFamily(),
        "--quote-font-family": this.fontFamily(),
        "--heading-font-size-adjust": `1`,
        "--code-font-size-adjust": `1`,
        "--em-font-size-adjust": `1`,
        "--quote-font-size-adjust": `1`,
        "--strong-font-size-adjust": `1`,
        "--default-font-size": snappedPx(body.fontSize),
        "--default-line-height": `${body.bodyLineHeight}px`,
        "--font-weight-regular": String(o.bodyWeight),
        "--font-weight-bold": String(o.boldWeight),
        "--strong-font-weight": String(o.boldWeight),
      })
      // Native leading-trim pseudo-elements would trim a second time beside
      // text-box and change the protected bounds (Dialog.Title enables it).
      rules[
        `${scope} :where(.rt-Text, .rt-Heading)::before, ${scope} :where(.rt-Text, .rt-Heading)::after`
      ] = { content: `none` }
      // Omitted Radix Text size inherits the surrounding native role. Reserve
      // its actual cap/line box without forcing it back to the body token.
      const inheritedCap = `calc(${inter.capHeight / inter.unitsPerEm} * ${referenceEm})`
      rules[`${scope} :where(p.rt-Text, div.rt-Text)`] = {
        "text-box": `trim-both ex alphabetic`,
        "padding-block-start": `var(--type-flow-pad-start, calc(var(--type-profile-above) * ${inheritedCap} + var(--type-profile-bleed) - 1ex))`,
        "padding-block-end": `var(--type-flow-pad-end, calc(var(--type-profile-below) * ${inheritedCap} + var(--type-profile-bleed)))`,
        "--type-line-start": `calc((1lh + ${inheritedCap}) / 2)`,
        "--type-line-end": `calc((1lh - ${inheritedCap}) / 2)`,
        "--type-before-offset": `calc((1lh + ${inheritedCap}) / 2 - max(1ex, var(--type-profile-above) * ${inheritedCap} + var(--type-profile-bleed)))`,
        "--type-after-offset": `calc((1lh - ${inheritedCap}) / 2 - var(--type-profile-below) * ${inheritedCap} - var(--type-profile-bleed))`,
      }
      for (const [i, t] of tokens.entries()) {
        root[`--font-size-${i + 1}`] ??= snappedPx(t.fontSize)
        root[`--line-height-${i + 1}`] = `${t.bodyLineHeight}px`
        root[`--heading-line-height-${i + 1}`] = `${t.headingLineHeight}px`
        rules[`${scope} :where(.rt-Text.rt-r-size-${i + 1})`] = {
          ...resizedCodeSourceStyle(t.fontSize, t.bodyLineHeight!),
          "--type-reference-size": snappedPx(t.fontSize),
          "--type-flow-em": `calc(var(--type-reference-size) * var(--type-font-scale))`,
          "font-size": this.fonts.length
            ? activeFontSize
            : snappedPx(t.fontSize),
          "line-height": `${t.bodyLineHeight}px`,
        }
        rules[`${scope} :where(.rt-Heading.rt-r-size-${i + 1})`] = {
          ...block(t, true),
          color: o.headerColor,
        }
        rules[
          `${scope} :where(p.rt-Text.rt-r-size-${i + 1}, div.rt-Text.rt-r-size-${i + 1})`
        ] = block(t)
      }
      // Reset inherited native margin variables at zero specificity so the
      // library's own responsive margin classes continue to win locally.
      rules[`:where(${scope} .rt-Text, ${scope} .rt-Heading)`] = {
        "--margin-top": `initial`,
        "--margin-bottom": `initial`,
      }
      rules[
        `${scope} :is(.rt-Flex, .rt-Grid, .type-flow) > :where(p.rt-Text, div.rt-Text, .rt-Heading)`
      ] = {
        "margin-block-start": `calc(var(--margin-top, 0px) + var(--type-before-offset, 0px))`,
        "margin-block-end": `calc(var(--margin-bottom, 0px) + var(--type-after-offset, 0px))`,
        "flex-shrink": `0`,
      }
      // Native margin presence stays distinct from zero at each breakpoint.
      // A terminal child discards only the implicit prose gap.
      // Managed block flow (block-flow.ts): Radix mt and mb are the author's
      // space between line boxes; mb falls back to the block gap.
      rules[`${flowParent(scope)} > :is(p.rt-Text, div.rt-Text, .rt-Heading)`] =
        {
          "margin-block-start": `var(--margin-top, 0px)`,
          "margin-block-end": `var(--margin-bottom, ${this.rhythm(o.blockMarginBottom)})`,
        }
      rules[
        `${scope} :where(.rt-TextFieldRoot, .rt-BaseButton, .rt-SelectTrigger)`
      ] = {
        "min-height": controlMinimumHeight(8),
      }
      // The field root sits at its input face's size, so it would scale the
      // root's ratio; it keeps the body line (decision 2026-12-17).
      rules[`${scope} :where(.rt-TextFieldRoot)`] = {
        "line-height": `${body.bodyLineHeight}px`,
      }
      rules[`${scope} :where(.rt-TextFieldInput)`] = {
        "font-size-adjust": root[`font-size-adjust`],
      }
      rules[
        `${scope} :where(input.rt-TextFieldInput:is(:not([type]),[type="text"]))`
      ] = {
        "line-height": `normal`,
        position: `relative`,
        top: `var(--type-input-offset, 0px)`,
      }
      // Each TextField size step's editor is its input line box, centered in
      // the root's frame.
      const radixFrame = `(max(var(--text-field-height), ${controlMinimumHeight(8)}) - 2 * var(--text-field-border-width))`
      // The editor's whole-pixel offset from the root's content top, and the
      // remainder below it.
      const radixStart = (box: string) =>
        `round(nearest, calc((${radixFrame} - ${box}) / 2), 1px)`
      const radixEnd = (box: string) =>
        `calc(${radixFrame} - ${box} - ${radixStart(box)})`
      for (const step of [1, 2, 3]) {
        const box = this.inputLineBoxCSS(step, `regular`)
        if (box)
          rules[
            `${scope} :where(.rt-TextFieldRoot.rt-r-size-${step}) :where(input.rt-TextFieldInput:is(:not([type]),[type="text"]))`
          ] = {
            "line-height": box,
            // The input stretches to fill the root, keeping its exterior; the
            // whole-pixel padding below centers the line box in it on the
            // root's raster phase, and any layout-unit rounding lands in the
            // content box, not the frame. An auto height is never "fixed", so
            // Chromium keeps the authored line-height.
            "box-sizing": `content-box`,
            height: `auto`,
            // The input keeps filling the root's content box: a taller line
            // box (a prepared face's) is centered in it and extends past it
            // (decisions by Kyle Mathews, 2026-12-09 and 2026-12-11: a
            // fixed-height host keeps its content box; the line box is
            // centered in it).
            "padding-block-start": `max(0px, ${radixStart(box)})`,
            "padding-block-end": `max(0px, ${radixEnd(box)})`,
          }
      }
    }
    Object.assign(rules, createCodeStyles(this, scope))
    if (adapter === `radix`) {
      for (const [i, t] of tokens.entries())
        rules[`${scope} .rt-Code.rt-r-size-${i + 1}`] = resizedCodeSourceStyle(
          t.fontSize,
          t.bodyLineHeight!
        )
      Object.assign(rules, nativeCodeWeightStyles(this, scope))
    }
    for (const [selector, style] of Object.entries(
      fontNormalizationRules(scope, this.normalizedFontSizeAdjust)
    ))
      rules[selector] = { ...rules[selector], ...style }
    // WebKit clips a placeholder at its own box, which a fractional DPR can
    // put a device row inside the line box; the editor still clips it at its
    // line box like the value, and horizontally it stays clipped.
    rules[
      `${scope} :where(input.rt-TextFieldInput,input.MuiInputBase-input,input.type-control-input,input[data-slot="input"]):is(:not([type]),[type="text"])::placeholder`
    ] = {
      "overflow-x": `clip`,
      "overflow-y": `visible`,
    }
    if (this.inputSourceBindings.some((binding) => binding.status === `ready`))
      rules[
        `${scope} :where(input.rt-TextFieldInput,input.MuiInputBase-input,input.type-control-input):is(:not([type]),[type="text"]):not(pre *,code *,kbd *,samp *,.rt-Code *,pre,code,kbd,samp,.rt-Code)`
      ] = {
        "font-family": `var(--type-input-family, inherit)`,
      }
    if (adapter === `radix`)
      Object.assign(rules, radixButtonSourceRules(this, scope))
    Object.assign(rules, paragraphStyles(this, scope))
    return rules
  }

  private inputFaceStyles(themes: readonly Typography[]): string[] {
    return [
      ...new Set(
        themes.flatMap((theme) =>
          theme.inputSourceBindings.flatMap((binding) =>
            binding.status === `ready` && binding.css.trim()
              ? [binding.css]
              : []
          )
        )
      ),
    ]
  }

  /** Package-private scalar emission retains its normal prepared-source prelude. */
  [scalarStylesheet](options?: StylesheetOptions): string {
    const themes = [this, ...this.responsiveVariants.map((v) => v.theme)]
    const rules = renderScalarStylesheet(this, options)
    // A theme that emits no rules (unresolved normal face) emits no faces.
    if (!rules.trim()) return rules
    return [
      ...this.inputFaceStyles(themes),
      ...this.fallbackFaceStyles(themes),
      rules,
      this[themeStyleHooks](options?.scope ?? `.typography`).css,
    ]
      .filter(Boolean)
      .join(`\n\n`)
  }

  toString(options?: StylesheetOptions): string {
    const variants = this.responsiveVariants
    const faces = [
      ...this.inputFaceStyles([this, ...variants.map((v) => v.theme)]),
      ...this.fallbackFaceStyles([this, ...variants.map((v) => v.theme)]),
    ]
    const snapshots = renderStylesheetSnapshots(
      [this, ...variants.map((v) => v.theme)],
      options
    )
    // A theme that emits no rules (unresolved normal face) emits no faces.
    if (snapshots.every((snapshot) => !snapshot.trim())) return ``
    const optimized = optimizeStylesheet(
      [
        ...faces,
        snapshots[0],
        ...variants.map(
          (variant, index) => `${variant.query} {\n${snapshots[index + 1]}\n}`
        ),
      ].join(`\n\n`)
    )
    // typography.js's hooks come after every theme rule, in their own scope.
    const hooks = this[themeStyleHooks](options?.scope ?? `.typography`).css
    // The plain-CSS stylesheet is the typography.js-style one: it starts with
    // typography.js's base reset. Adapters keep their host's reset.
    const reset =
      (options?.adapter ?? `css`) === `css` && !options?.[hostTextColor]
        ? typographyJsReset(this.options)
        : ``
    return [reset, optimized, hooks].filter(Boolean).join(`\n\n`)
  }

  createStyles(options?: StylesheetOptions): string {
    return this.toString(options)
  }

  /** Replace this instance's stylesheet without adding duplicate style nodes. */
  injectStyles(options?: StylesheetOptions, id = `typography.js`): void {
    if (typeof document === `undefined`) return
    const existing = document.getElementById(id),
      node = existing ?? document.createElement(`style`)
    node.id = id
    node.textContent = this.toString(options)
    if (!existing) document.head.append(node)
  }
}

export default Typography

/**
 * The scope root's unitless line height: the body line over the root's rendered
 * font size. A literal size gives a plain number; a size scaled by the face's
 * normalization gives the number over the scale, which is a plain number when
 * the scale's ratio is a literal and a number-typed calc() over the variable
 * otherwise (numbers inherit as computed, so descendants scale it by their
 * own size).
 */
function rootLeading(style: Record<string, string>, line: number) {
  const size = style[`font-size`] ?? ``,
    plain = (n: number) => String(Number(n.toPrecision(12)))
  if (/^-?[\d.]+px$/.test(size)) return plain(line / parseFloat(size))
  const reference = parseFloat(style[`--type-reference-size`] ?? size)
  if (size.includes(`var(--type-font-scale)`) && Number.isFinite(reference)) {
    // The root's own scale (activeRatio in font-normalization.ts) when every
    // term it reads is a literal; otherwise the calc() over the variable.
    const literal = (name: string, fallback?: number) => {
      const v = style[name]
      return v !== undefined && /^-?[\d.]+$/.test(v) ? Number(v) : fallback
    }
    const bold = literal(`--type-font-is-bold`, 0)!,
      italic = literal(`--type-font-is-italic`, 0)!,
      terms = [
        [`--type-font-normal-ratio`, (1 - bold) * (1 - italic)],
        [`--type-font-bold-ratio`, bold * (1 - italic)],
        [`--type-font-italic-ratio`, (1 - bold) * italic],
        [`--type-font-bold-italic-ratio`, bold * italic],
      ] as const
    let scale = 0
    for (const [name, weight] of terms) {
      if (!weight) continue
      const ratio = literal(name)
      if (ratio === undefined)
        return `calc(${plain(line / reference)} / var(--type-font-scale, 1))`
      scale += ratio * weight
    }
    return plain(line / (reference * scale))
  }
  return `${line}px`
}
