import { snappedPx } from "./font-size-grid"
import type { Typography, StyleRules } from "./typography"
import { codeSourceStyle } from "./code-styles"
import { createFlowTextStyle } from "./text-style"
import { createReferenceLayout } from "./reference-layout"
import {
  activeFontSize,
  sourceWeightContext,
  sourceWeights,
} from "./font-normalization"

const breakpoints = { xs: 520, sm: 768, md: 1024, lg: 1280, xl: 1640 }
type SourceContext = Pick<
  Typography,
  `options` | `resolveLineHeight` | `codeRole`
>
function weightContext(
  theme: Typography,
  weight: number | `normal` | `bold`
): SourceContext {
  return {
    options: theme.options,
    resolveLineHeight: theme.resolveLineHeight.bind(theme),
    codeRole: (request = {}) =>
      theme.codeRole({
        ...request,
        weight: request.weight ?? weight,
        baseWeight: request.baseWeight ?? weight,
      }),
  }
}

// A family-only native boundary keeps the nearest source's requested weight.
function inheritedSource(
  theme: Typography,
  size: number
): Record<string, string> {
  const font = theme.fontStyle(false, size)
  const code = codeSourceStyle(theme, size)
  const heading = codeSourceStyle(
    weightContext(theme, theme.options.headerWeight),
    size
  )
  const input = codeSourceStyle(weightContext(theme, 400), size)
  // A native button's base face is 500 at the button's own em.
  const button = codeSourceStyle(weightContext(theme, 500), size)
  type Weights = Record<(typeof sourceWeights)[number], string>
  const choose = (normal: string, values: Weights) =>
    `calc(${normal} * (1 - ${sourceWeights.map((name) => `var(--type-source-weight-${name}, 0)`).join(` - `)}) + ${sourceWeights.map((name) => `${values[name]} * var(--type-source-weight-${name}, 0)`).join(` + `)})`
  return Object.fromEntries(
    [false, true].flatMap((italic) => {
      const suffix = italic ? `-italic` : ``,
        normal = italic ? `italic` : `normal`,
        ratio = choose(
          font[`--type-font-${normal}-ratio`],
          Object.fromEntries(
            sourceWeights.map((name) => [
              name,
              font[`--type-font-${name}${suffix}-ratio`],
            ])
          ) as Weights
        )
      // Emphasis keeps the font designer's sizing (decision by Kyle Mathews,
      // GitHub KyleAMathews, 2026-12-08): Strong's bold renders at the
      // surrounding base face's em, as Em's italic and Quote do.
      return [
        [`--type-font-${normal}-ratio`, ratio],
        [`--type-font-bold${suffix}-ratio`, ratio],
        ...[`size`, `ratio`].flatMap((kind) => {
          const key = (name: string) =>
            kind === `size`
              ? `--type-code-${name}-size`
              : `--type-source-code-${name}-ratio`
          // Bold code inside Strong follows the surrounding base face's em too
          // (a Heading's, or the root's), matching the bold face's lowercase.
          const bold = `bold${suffix}`
          return [
            [
              key(normal),
              choose(
                code[key(normal)],
                Object.fromEntries(
                  sourceWeights.map((name) => [
                    name,
                    name === `heading`
                      ? heading[key(normal)]
                      : name === `input`
                        ? input[key(normal)]
                        : name === `button`
                          ? button[key(normal)]
                          : code[key(`${name}${suffix}`)],
                  ])
                ) as Weights
              ),
            ],
            [
              key(bold),
              choose(
                code[key(bold)],
                Object.fromEntries(
                  sourceWeights.map((name) => [
                    name,
                    name === `heading`
                      ? heading[key(bold)]
                      : name === `input`
                        ? input[key(bold)]
                        : name === `button`
                          ? button[key(bold)]
                          : code[key(bold)],
                  ])
                ) as Weights
              ),
            ],
          ]
        }),
      ]
    })
  )
}

// Ordinary Radix Buttons select body500; the native ghost button reset uses400.
// Publish their original nominal request on that element, independently of a
// later physical font-size override or an ancestor's source context.
function buttonSource(
  theme: Typography,
  size: number,
  role: `button` | `ghost` | `heading` | `inherited` = `button`,
  queryBindings = false
): Record<string, string> {
  const inherited = role === `inherited`
  // Native controls are base faces: text-field ghost buttons at 400, buttons
  // at 500. Their code sizes follow that face at its own em.
  const source =
    role === `ghost`
      ? weightContext(theme, 400)
      : role === `button`
        ? weightContext(theme, 500)
        : theme
  const result = {
    ...Object.fromEntries(
      Object.entries(codeSourceStyle(source, size, role === `heading`)).filter(
        ([property]) => !inherited || property !== `--type-code-is-bold`
      )
    ),
    ...Object.fromEntries(
      Object.entries(theme.fontStyle(role === `heading`, size)).filter(
        ([property]) =>
          property !== `font-size` &&
          (!inherited ||
            (property !== `--type-font-is-bold` &&
              !property.startsWith(`--type-source-weight-`)))
      )
    ),
    "--type-font-is-italic": `0`,
    "--type-code-is-italic": `0`,
    ...(inherited ? inheritedSource(theme, size) : {}),
    ...(role === `ghost`
      ? {
          ...sourceWeightContext(`input`),
          "--type-font-normal-ratio": `var(--type-font-input-ratio)`,
          "--type-font-italic-ratio": `var(--type-font-input-italic-ratio)`,
          "--type-font-bold-ratio": `var(--type-font-input-ratio)`,
          "--type-font-bold-italic-ratio": `var(--type-font-input-italic-ratio)`,
        }
      : {}),
    ...(role === `button`
      ? {
          ...sourceWeightContext(`button`),
          "--type-font-normal-ratio": `var(--type-font-button-ratio)`,
          "--type-font-italic-ratio": `var(--type-font-button-italic-ratio)`,
          "--type-font-bold-ratio": `var(--type-font-button-ratio)`,
          "--type-font-bold-italic-ratio": `var(--type-font-button-italic-ratio)`,
        }
      : {}),
  }
  return queryBindings
    ? bindNativeQueryCaptures(theme, source, size, role, result)
    : result
}

const queryCaptureVariants = [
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
// The existing D guard establishes the unit-coefficient premise. Unverified
// and extreme paths keep their complete original physical captures.
function hasQueryUnit(
  context: SourceContext,
  size: number,
  heading: boolean,
  weight: number | `normal` | `bold` | undefined,
  style: `normal` | `italic`
): boolean {
  const r = context.codeRole({ fontSize: size, heading, weight, style })
  const unit = context.codeRole({ fontSize: 1, heading, weight, style })
  if (r.status !== `ready` || unit.status !== `ready`) return false
  const physical = r.physicalFontSize,
    coefficient = unit.physicalFontSize,
    originalRatio = physical / size
  return (
    size >= 2 ** -1022 &&
    r.fontSize >= 2 ** -1022 &&
    r.xHeight >= 2 ** -1022 &&
    physical >= 2 ** -1022 &&
    Number.isFinite(unit.xHeight) &&
    unit.xHeight >= 2 ** -1022 &&
    Number.isFinite(originalRatio) &&
    originalRatio >= 2 ** -1022 &&
    Number.isFinite(coefficient) &&
    coefficient >= 2 ** -1022 &&
    Number.isFinite(size * coefficient) &&
    size * coefficient >= 2 ** -1022
  )
}
function bindNativeQueryCaptures(
  theme: Typography,
  source: SourceContext,
  size: number,
  role: string,
  original: Record<string, string>
): Record<string, string> {
  const result = { ...original }
  let bound = false
  for (const name of queryCaptureVariants) {
    const key = `--type-code-${name}-size`,
      capture = original[key],
      ratio = original[`--type-source-code-${name}-ratio`],
      style = name.includes(`italic`) ? `italic` : `normal`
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
    let eligible = false
    if (/^[+\-0-9.eE]+px$/.test(capture) && Number.isFinite(Number(ratio)))
      eligible = hasQueryUnit(source, size, role === `heading`, weight, style)
    else if (
      role === `inherited` &&
      (name === `normal` || name === `italic`) &&
      capture.startsWith(`calc(`) &&
      ratio.startsWith(`calc(`)
    ) {
      eligible = [
        undefined,
        theme.options.headerWeight,
        theme.options.bodyWeight,
        300,
        500,
        400,
        theme.options.boldWeight,
      ].every((requested) => hasQueryUnit(theme, size, false, requested, style))
    }
    if (!eligible) continue
    result[key] =
      `calc(var(--type-native-control-code-request) * var(--type-source-code-${name}-ratio))`
    bound = true
  }
  if (bound) result[`--type-native-control-code-request`] = snappedPx(size)
  return result
}

const nativeButtonSelector = `.rt-Button:not(.rt-Code):not(.rt-Strong):not(.rt-Quote)`
const nativeCodeGuard = `:where(:not(pre,code,kbd,samp,.rt-Code,pre *,code *,kbd *,samp *,.rt-Code *))`
const inheritedNativeRoles = `:is(.rt-Strong,.rt-Quote,.rt-Em:not(.rt-Heading))`
const plainNativeSources = `:is(.rt-Heading:not(.rt-Button,.rt-Strong,.rt-Quote),.rt-Text:not(.rt-Button,.rt-Heading,.rt-Em,.rt-Strong,.rt-Quote))`
function inheritedCodeCaptures(): Record<string, string> {
  return Object.fromEntries(
    queryCaptureVariants.map((name) => [
      `--type-code-${name}-size`,
      `calc(var(--type-native-control-code-request) * var(--type-source-code-${name}-ratio))`,
    ])
  )
}
// These native1em roles change face/modifiers, not their inherited nominal
// font/code requests. Keep the two requests separate for public fontStyle.
function inheritedNativeSourceRules(
  theme: Typography,
  scope: string
): StyleRules {
  const style: Record<string, string> = {
    ...buttonSource(theme, theme.tokens[2].fontSize, `inherited`),
    ...inheritedCodeCaptures(),
    "--type-reference-size": `inherit`,
    "--type-flow-em": `calc(var(--type-reference-size) * var(--type-font-scale))`,
    "--type-native-control-code-request": `inherit`,
    "--type-font-is-bold": `inherit`,
    "--type-code-is-bold": `inherit`,
    "--type-font-is-italic": `inherit`,
    "--type-code-is-italic": `inherit`,
    "font-family": `var(--default-font-family)`,
    "font-weight": `inherit`,
    "font-size": activeFontSize,
  }
  delete style[`--type-code-source-line-height`]
  for (const name of sourceWeights)
    style[`--type-source-weight-${name}`] = `inherit`
  return {
    [`${scope} :where(${inheritedNativeRoles})${nativeCodeGuard}`]: style,
    [`${scope} .rt-Em:where(:not(.rt-Heading,.rt-Strong,.rt-Quote))${nativeCodeGuard}`]:
      {
        "--type-font-is-italic": `1`,
        "--type-code-is-italic": `1`,
      },
    [`${scope} .rt-Quote:where(:not(.rt-Strong))${nativeCodeGuard}`]: {
      "--type-font-is-italic": `1`,
      "--type-code-is-italic": `1`,
      "--type-font-is-bold": `inherit`,
      "--type-code-is-bold": `inherit`,
    },
    [`${scope} .rt-Strong${nativeCodeGuard}`]: {
      "font-weight": `var(--strong-font-weight)`,
      "--type-font-is-bold": `1`,
      "--type-code-is-bold": `1`,
      "--type-font-is-italic": `inherit`,
      "--type-code-is-italic": `inherit`,
    },
    [`${scope} .rt-Heading.rt-Em:where(:not(.rt-Strong,.rt-Quote))${nativeCodeGuard}`]:
      {
        "--type-font-is-italic": `0`,
        "--type-code-is-italic": `0`,
      },
  }
}
function nativePrefixSizes(prefix: string): string {
  return `:is(${Array.from({ length: 9 }, (_, i) => `.${prefix}rt-r-size-${i + 1}`).join(`,`)})`
}
function plainNativeCaptureRules(scope: string): StyleRules {
  const prefixes = Object.keys(breakpoints).map((prefix) => `${prefix}\\:`)
  const sizes = `:is(${prefixes.map((prefix) => nativePrefixSizes(prefix)).join(`,`)})`
  return {
    [`${scope} :where(${plainNativeSources}${sizes})${nativeCodeGuard}`]:
      inheritedCodeCaptures(),
  }
}
function plainNativeReferenceQueries(
  theme: Typography,
  prefix: string
): string {
  const selector = (sizes: string, role = plainNativeSources) =>
    `:scope :where(${role}${sizes})${nativeCodeGuard}`
  const heading = `.rt-Heading:not(.rt-Button,.rt-Strong,.rt-Quote)`
  const text = `.rt-Text:not(.rt-Button,.rt-Heading,.rt-Em,.rt-Strong,.rt-Quote)`
  const rules: StyleRules = {
    [selector(nativePrefixSizes(prefix))]: inheritedCodeCaptures(),
  }
  for (const [index, token] of theme.tokens.entries()) {
    const size = `.${prefix}rt-r-size-${index + 1}`
    rules[selector(size)] = {
      "--type-reference-size": snappedPx(token.fontSize),
      "--type-flow-em": `calc(var(--type-reference-size) * var(--type-font-scale))`,
      "--type-native-control-code-request": snappedPx(token.fontSize),
    }
    for (const isHeading of [false, true]) {
      const leading = isHeading
        ? token.headingLineHeight!
        : token.bodyLineHeight!
      const options = {
        fontSize: token.fontSize,
        lineHeight: leading / token.fontSize,
        profile: theme.options.profile,
      }
      const layout = createFlowTextStyle(options)
      // The existing source context owns normalized physical font sizing.
      // Only block roles acquire trim/reserves; inline Text keeps its box.
      delete layout[`font-size`]
      delete layout[`font-size-adjust`]
      const source = {
        "line-height": `${leading}px`,
        "--type-code-source-line-height": `${leading}px`,
      }
      if (!isHeading) rules[selector(size, text)] = source
      rules[selector(size, isHeading ? heading : `:is(p,div)${text}`)] = {
        ...source,
        ...layout,
        ...createReferenceLayout(options),
      }
    }
  }
  return serializeNativeQueryRules(rules)
}

function nativeRoleSelectors() {
  const button = nativeButtonSelector
  const reset = `:is(button,select,[type="button"],[type="image"],[type="reset"],[type="submit"],[type="checkbox"],[type="color"],[type="radio"],[type="range"])`
  return [
    [`${button}:not(.rt-variant-ghost):not(.rt-Heading):not(.rt-Em)`, `button`],
    [
      `${button}.rt-variant-ghost${reset}:not(.rt-Heading):not(.rt-Em)`,
      `ghost`,
    ],
    [
      `${button}.rt-variant-ghost:not(${reset}):not(.rt-Heading):not(.rt-Em)`,
      `inherited`,
    ],
    [`${button}.rt-Heading`, `heading`],
  ] as const
}

// Merged Heading nodes carry both components' classes. Native Heading rules
// cover1..9; the remaining Button source roles own only Button's1..4 range.
const nativeRoleSizes = (role: string) =>
  Array.from({ length: role === `heading` ? 9 : 4 }, (_, index) => index + 1)

/** Native Button props establish a source context without changing host sizing. */
export function radixButtonSourceRules(
  theme: Typography,
  scope: string,
  prefix = ``,
  queryBindings = false
): StyleRules {
  const roles = nativeRoleSelectors()
  const rules: StyleRules = Object.fromEntries(
    roles.flatMap(([selector, role]) => [
      ...(!prefix
        ? [
            [
              `${scope} :where(${selector})`,
              buttonSource(
                theme,
                theme.tokens[1].fontSize,
                role,
                queryBindings
              ),
            ] as const,
          ]
        : []),
      ...nativeRoleSizes(role).map(
        (size) =>
          [
            `${scope} :where(${selector}.${prefix}rt-r-size-${size})`,
            buttonSource(
              theme,
              theme.tokens[size - 1].fontSize,
              role,
              queryBindings
            ),
          ] as const
      ),
    ])
  )
  return prefix
    ? rules
    : {
        ...rules,
        ...inheritedNativeSourceRules(theme, scope),
        ...plainNativeCaptureRules(scope),
      }
}

// Only generated native query selectors enter this serializer. Ordinary comma
// branches keep specificity and var() resolution on every original element.
function serializeNativeQueryRules(rules: StyleRules): string {
  type Rule = [string, Record<string, string>]
  const entries = Object.entries(rules)
  const groups = new Map<
    string,
    { indices: number[]; style: Record<string, string> }
  >()
  const serialize = (rows: Rule[]) =>
    rows
      .map(
        ([selector, style]) =>
          `${selector} {\n${Object.entries(style)
            .map(([key, value]) => `  ${key}: ${value};`)
            .join(`\n`)}\n}`
      )
      .join(`\n\n`)
  const properties = new Set(
    entries.flatMap(([, style]) =>
      Object.keys(style).filter((key) => key.startsWith(`--`))
    )
  )
  for (const property of properties) {
    const runs: number[][] = []
    let previous: string | undefined
    entries.forEach(([, style], index) => {
      if (!Object.prototype.hasOwnProperty.call(style, property)) return
      const value = style[property]
      if (value !== previous) runs.push([])
      previous = value
      runs[runs.length - 1].push(index)
    })
    for (const indices of runs) {
      if (indices.length < 2) continue
      const key = indices.join(`,`)
      const group = groups.get(key) ?? { indices, style: {} }
      group.style[property] = entries[indices[0]][1][property]
      groups.set(key, group)
    }
  }
  const remaining: Rule[] = entries.map(([selector, style]) => [
    selector,
    { ...style },
  ])
  const insertions: Rule[][] = entries.map(() => [])
  for (const { indices, style } of groups.values()) {
    insertions[indices[0]].push([
      indices.map((index) => entries[index][0]).join(`,\n`),
      style,
    ])
    for (const index of indices)
      for (const property of Object.keys(style))
        delete remaining[index][1][property]
  }
  const original = serialize(entries)
  const grouped = serialize(
    remaining.flatMap(([selector, style], index): Rule[] => [
      ...insertions[index],
      ...(Object.keys(style).length ? [[selector, style] as Rule] : []),
    ])
  )
  return grouped.length < original.length ? grouped : original
}

type NativeStyle = Record<string, string>
// Four own-size roles partition native Buttons after inherited Strong/Quote
// and Em-without-Heading are excluded. Heading may share Em and still wins.
function nativeQueryMatrix(
  rules: StyleRules,
  prefix: string
): NativeStyle[][] | undefined {
  const roles = nativeRoleSelectors(),
    entries = Object.entries(rules)
  const matrix: NativeStyle[][] = []
  let index = 0
  for (const [selector, role] of roles) {
    const row: NativeStyle[] = []
    for (const size of nativeRoleSizes(role)) {
      const entry = entries[index++]
      if (!entry) return undefined
      const [actual, style] = entry
      if (
        actual !== `:scope :where(${selector}.${prefix}rt-r-size-${size})` ||
        Object.entries(style).some(
          ([key, value]) =>
            typeof value !== `string` ||
            (!key.startsWith(`--`) && key !== `font-size-adjust`)
        )
      )
        return undefined
      row.push(style)
    }
    matrix.push(row)
  }
  return index === entries.length ? matrix : undefined
}
function nativeMatrixSelector(
  indices: number[],
  sizes: number[],
  prefix: string
): string {
  const roles = nativeRoleSelectors(),
    button = nativeButtonSelector
  const role =
    indices.length === roles.length
      ? `${button}:not(.rt-Em:not(.rt-Heading))`
      : indices.length === 1
        ? roles[indices[0]][0]
        : `${button}:is(${indices.map((i) => roles[i][0].slice(button.length)).join(`,`)})`
  const size =
    sizes.length === 0
      ? ``
      : sizes.length === 1
        ? `.${prefix}rt-r-size-${sizes[0]}`
        : `:is(${sizes.map((s) => `.${prefix}rt-r-size-${s}`).join(`,`)})`
  return `:scope :where(${role}${size})`
}
// Across disjoint roles, group equal values without crossing any same-element
// writer. Each property has at most one group for a given role in this phase.
function serializeDisjointNativeRoles(
  styles: NativeStyle[],
  sizes: number[],
  prefix: string
): string {
  const groups = new Map<string, { roles: number[]; style: NativeStyle }>()
  const properties = new Set(styles.flatMap((style) => Object.keys(style)))
  for (const property of properties) {
    const values = new Map<string, number[]>()
    styles.forEach((style, r) => {
      if (!Object.prototype.hasOwnProperty.call(style, property)) return
      const indices = values.get(style[property]) ?? []
      indices.push(r)
      values.set(style[property], indices)
    })
    for (const indices of values.values()) {
      const key = indices.join(`,`),
        group = groups.get(key) ?? { roles: indices, style: {} }
      group.style[property] = styles[indices[0]][property]
      groups.set(key, group)
    }
  }
  return [...groups.values()]
    .map(
      ({ roles, style }) =>
        `${nativeMatrixSelector(roles, sizes, prefix)} {\n${Object.entries(
          style
        )
          .map(([key, value]) => `  ${key}: ${value};`)
          .join(`\n`)}\n}`
    )
    .join(`\n\n`)
}
function serializeNativeMatrix(rules: StyleRules, prefix: string): string {
  const matrix = nativeQueryMatrix(rules, prefix)
  if (!matrix) return serializeNativeQueryRules(rules)
  const remaining = matrix.map((row) => row.map((style) => ({ ...style })))
  const invariant = matrix.map(() => ({}) as NativeStyle)
  matrix.forEach((row, r) => {
    for (const [property, value] of Object.entries(row[0]))
      if (
        row.every(
          (style) =>
            Object.prototype.hasOwnProperty.call(style, property) &&
            style[property] === value
        )
      ) {
        invariant[r][property] = value
        remaining[r].forEach((style) => {
          delete style[property]
        })
      }
  })
  // Every invariant keeps exactly its role's native size guards. Heading
  // has nine guards; other roles have four. Remaining writers retain native
  // ascending-size precedence, including omitted fields.
  return [
    ...[4, 9].map((count) =>
      serializeDisjointNativeRoles(
        invariant.map((style, index) =>
          matrix[index].length === count ? style : {}
        ),
        Array.from({ length: count }, (_, index) => index + 1),
        prefix
      )
    ),
    ...nativeRoleSizes(`heading`).map((size) =>
      serializeDisjointNativeRoles(
        remaining.map((row) => row[size - 1] ?? {}),
        [size],
        prefix
      )
    ),
  ]
    .filter(Boolean)
    .join(`\n\n`)
}

const nativeExpressionFields = [
  `--type-font-scale`,
  `--type-font-normal-ratio`,
  `--type-font-italic-ratio`,
  `--type-source-code-normal-ratio`,
  `--type-source-code-italic-ratio`,
  ...[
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
  ].map((name) => `--type-sub-code-${name}-ratio`),
]
function nativeExpressionBindings(theme: Typography) {
  const sample = nativeQueryMatrix(
    radixButtonSourceRules(theme, `:scope`, `xs\\:`, true),
    `xs\\:`
  )
  const fields = nativeRoleSelectors().map(
    () => new Map<string, { value: string; alias: string }>()
  )
  const publishers: StyleRules = {}
  if (!sample) return { fields, publishers }
  const roles = nativeRoleSelectors()
  sample.forEach((row, r) => {
    const bindings: NativeStyle = {}
    nativeExpressionFields.forEach((property, index) => {
      const value = row[0][property],
        name = `--type-nx-${index}`,
        alias = `var(${name})`
      if (
        typeof value !== `string` ||
        !value.includes(`var(`) ||
        value.length <= alias.length ||
        !row.every(
          (style) =>
            Object.prototype.hasOwnProperty.call(style, property) &&
            style[property] === value
        )
      )
        return
      bindings[name] = value
      fields[r].set(property, { value, alias })
    })
    if (Object.keys(bindings).length)
      publishers[`:scope :where(${roles[r][0]})`] = bindings
  })
  return { fields, publishers }
}
function bindNativeExpressions(
  rules: StyleRules,
  prefix: string,
  fields: ReturnType<typeof nativeExpressionBindings>[`fields`]
): StyleRules {
  const matrix = nativeQueryMatrix(rules, prefix)
  if (!matrix) return rules
  const owners = matrix.flatMap((row, index) => row.map(() => index))
  return Object.fromEntries(
    Object.entries(rules).map(([selector, original], index) => {
      const style = { ...original }
      for (const [property, { value, alias }] of fields[owners[index]])
        if (style[property] === value) style[property] = alias
      return [selector, style]
    })
  )
}

/** Keep native viewport props outside the general responsive pruner. */
export function radixButtonSourceQueries(theme: Typography): string {
  const bindings = nativeExpressionBindings(theme)
  const prelude = serializeDisjointNativeRoles(
    nativeRoleSelectors().map(
      ([selector]) => bindings.publishers[`:scope :where(${selector})`] ?? {}
    ),
    [],
    ``
  )
  const queries = Object.entries(breakpoints)
    .map(([prefix, width]) => {
      const escaped = `${prefix}\\:`
      const original = radixButtonSourceRules(theme, `:scope`, escaped, true)
      const rules = bindNativeExpressions(original, escaped, bindings.fields)
      const css = serializeNativeMatrix(rules, escaped)
      return `@media (min-width: ${width}px) {\n${css}\n\n${plainNativeReferenceQueries(theme, escaped)}\n}`
    })
    .join(`\n\n`)
  const inherited = serializeNativeQueryRules({
    ...inheritedNativeSourceRules(theme, `:scope`),
    ...plainNativeCaptureRules(`:scope`),
  })
  return [prelude, inherited, queries].filter(Boolean).join(`\n\n`)
}
