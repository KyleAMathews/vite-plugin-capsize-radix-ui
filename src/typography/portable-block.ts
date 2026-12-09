import type { Typography, StyleRules } from "./typography"
import { serializeStylesheetRules } from "./stylesheet-groups"

// Shared by separately bundled entries; this is build context, not a theme flag.
export const blockFontFamilies = Symbol.for(
  `typography.js.internal.block-families.v1`
)
type Role = `body` | `heading` | `code`
export type BlockFontFamilies = Record<Role, string>
const roles: Role[] = [`body`, `heading`, `code`]
// The metrics view is an enhancement. Require the received Chromium/Gecko
// capabilities and units; other engines retain ordinary readable text.
export const portableBlockQuery = `@supports (not (text-box: trim-both ex alphabetic)) and ((-webkit-app-region: drag) or (-moz-appearance: none)) and (height: 1lh) and (font-size: 1cap)`
const controlTargets = `button,input,select,textarea,.rt-BaseButton,.rt-SelectTrigger,.rt-TextFieldRoot,.MuiButtonBase-root,.MuiInputBase-root,.type-control,.type-control-frame,[data-slot="button"],[data-slot="input"]`
export const portableBlockGuard = `:where(:not(${controlTargets}))`
const blockTags = `:where(p,div,h1,h2,h3,h4,h5,h6,ul,ol,blockquote,pre,.type-control-label)${portableBlockGuard}`
const roundQuery = `(-webkit-app-region: drag) and (margin-top: round(down, 1.25px, 1px))`
const oldRoundQuery = `${roundQuery} and (not (text-box: trim-both ex alphabetic))`
const outsideCode = `:not(pre *,code *,kbd *,samp *,.rt-Code *,pre,code,kbd,samp,.rt-Code)`

/** Split generated selector lists without changing any branch's specificity. */
function branches(selector: string): string[] {
  const result: string[] = []
  let depth = 0,
    quote = ``,
    start = 0
  for (let i = 0; i < selector.length; i++) {
    const c = selector[i]
    if (c === `\\`) {
      i++
      continue
    }
    if (quote) {
      if (c === quote) quote = ``
      continue
    }
    if (c === `"` || c === `'`) {
      quote = c
      continue
    }
    if (c === `(` || c === `[`) depth++
    else if (c === `)` || c === `]`) depth--
    else if (c === `,` && !depth) {
      result.push(selector.slice(start, i).trim())
      start = i + 1
    }
  }
  result.push(selector.slice(start).trim())
  return result
}
const qualify = (selector: string) =>
  branches(selector)
    .map((s) => s + blockTags)
    .join(`, `)

/** Ordinary source outside a managed line, corresponding block source within it. */
export function portableFontFamily(theme: Typography, role: Role): string {
  const ordinary = theme.fontFamily(role)
  return theme[blockFontFamilies]()
    ? `var(--type-render-${role}-family, ${ordinary})`
    : ordinary
}
const renderFamilies = (theme: Typography, active: boolean) => {
  const block = theme[blockFontFamilies]()
  return Object.fromEntries(
    roles.map((role) => [
      `--type-render-${role}-family`,
      active ? (block?.[role] ?? theme.fontFamily(role)) : `initial`,
    ])
  )
}

/** Local activation; common pseudo geometry is emitted once by the core CSS. */
export function portableBlockStyle(
  theme: Typography,
  edge = `1ex`
): Record<string, string> {
  return {
    ...renderFamilies(theme, true),
    "--type-portable-content": `var(--type-block-enabled, none)`,
    "--type-portable-edge": edge,
    "font-family": `var(--type-block-family)`,
  }
}

// The family switch stays local to managed lines. Every explicit family in the
// scalar producer retains its role; controls reset the inherited rendering vars.
function sourceRules(theme: Typography, rules: StyleRules): StyleRules {
  const sources = new Map(
    roles.map((role) => [
      theme.fontFamily(role),
      portableFontFamily(theme, role),
    ])
  )
  return Object.fromEntries(
    Object.entries(rules).map(([selector, style]) => [
      selector,
      style[`font-family`] && sources.has(style[`font-family`])
        ? { ...style, "font-family": sources.get(style[`font-family`])! }
        : style,
    ])
  )
}

/** Receive full scalar rules, before responsive invariant pruning. */
export function portableBlockStylesheet(
  theme: Typography,
  rules: StyleRules,
  force = false
) {
  if (!Object.keys(rules).length) return { rules, css: `` }
  if (!theme[blockFontFamilies]() && !force) return { rules, css: `` }
  const active = theme[blockFontFamilies]() !== undefined
  const control = `:scope :is(${controlTargets})${outsideCode}`
  const fallback: StyleRules = {
    [`:scope`]: {
      "--type-block-enabled": active ? `""` : `none`,
      ...renderFamilies(theme, false),
    },
    [`:scope :where(*)`]: { "--type-portable-content": `none` },
    [`:scope ${blockTags}`]: { "--type-portable-baseline": `calc(1lh / 2)` },
    [`:scope ${blockTags}::before`]: {
      content: `var(--type-portable-content, none)`,
      display: `table`,
      "margin-block-end": `calc(var(--type-portable-edge, 1ex) - var(--type-portable-baseline))`,
    },
    [`:scope ${blockTags}::after`]: {
      content: `var(--type-portable-content, none)`,
      display: `table`,
      "margin-block-start": `calc(var(--type-portable-baseline) - 1lh)`,
    },
  }
  for (const [selector, style] of Object.entries(rules)) {
    if (selector.startsWith(`@`) || selector.includes(`::`)) continue
    if (style[`text-box`]?.startsWith(`trim-both `))
      fallback[qualify(selector)] = portableBlockStyle(
        theme,
        style[`text-box`].includes(` cap `) ? `1cap` : `1ex`
      )
    else if (style[`text-box-trim`] === `none`)
      fallback[qualify(selector)] = { "--type-portable-content": `none` }
  }
  // Input protection remains on its own source. This reset does not replace a
  // protected editor's more specific family rule or same-element raw CSS.
  fallback[control] = {
    ...renderFamilies(theme, false),
    "font-family": `var(--type-ordinary-family, ${theme.fontFamily()})`,
    "--type-portable-content": `none`,
  }
  // Decorated shadcn editors carry their protection on the input itself. The
  // frame reset must not outrank that source when its native packet is appended.
  fallback[
    `:scope :is(input.rt-TextFieldInput,input.MuiInputBase-input,input.type-control-input,input[data-slot="input"]):is(:not([type]),[type="text"])${outsideCode}`
  ] = {
    "font-family": `var(--type-input-family, var(--type-ordinary-family, ${theme.fontFamily()}))`,
  }
  // A wrapped label re-enters the managed-block channel inside an ordinary frame.
  fallback[`:scope .type-control-label${portableBlockGuard}`] =
    portableBlockStyle(theme, `1cap`)
  const baseline = (value: string) =>
    serializeStylesheetRules({
      [`:scope ${blockTags}`]: { "--type-portable-baseline": value },
    })
  return {
    rules: sourceRules(theme, rules),
    css: `${portableBlockQuery} {\n${serializeStylesheetRules(fallback)}\n@supports ${oldRoundQuery} {\n${baseline(`calc(round(down, 1lh, 1px) / 2)`)}\n}\n}`,
  }
}
