/**
 * typography.js's theme-style hooks: `plugins`, `overrideStyles` and
 * `overrideThemeStyles`. Each is called as typography.js calls it,
 * `fn({ rhythm, scale }, options, styles)`, in typography.js's order (plugins,
 * then overrideStyles, then overrideThemeStyles), and returns selector → style
 * objects that are deep-merged in that order.
 *
 * The `rhythm` and `scale` passed in are the theme's own: rhythm(1) is one
 * normalized body size, not typography.js's one line. Decision by Kyle
 * Mathews (GitHub KyleAMathews), 2026-12-12: callbacks get the library's
 * rhythm().
 *
 * The merged rules are emitted after the theme's own, inside the theme's
 * scope: `html`, `body` and `:root` select the scope root itself, and every
 * other selector matches inside it. A user's overrideStyles and
 * overrideThemeStyles are emitted as written. A plugin is generic code, so
 * properties the engine computes for the roles it sizes (font-size,
 * line-height, margins and font-family on text elements) are left out of a
 * plugin's rules, with one console warning naming them: set them through the
 * theme (for example `codeFontFamily`) instead.
 *
 * ```ts
 * new Typography({ plugins: [new CodePlugin()], overrideThemeStyles: ({ rhythm }) => ({
 *   blockquote: { paddingLeft: rhythm(5 / 8) },
 * }) })
 * ```
 */
export type StyleValue = string | number
/** Declarations, or a nested rule (an `@media` block or a nested selector). */
export interface StyleDeclarationObject {
  [property: string]: StyleValue | StyleDeclarationObject
}
/** typography.js's style object: selector (or `@media …`) → declarations. */
export interface ThemeStyleObject {
  [selector: string]: StyleDeclarationObject | ThemeStyleObject
}
export interface ThemeStyleHelpers {
  rhythm: (multiplier?: number) => string
  scale: (step?: number) => { fontSize: string; lineHeight?: string }
}
/** A typography.js plugin, overrideStyles or overrideThemeStyles callback. */
export type ThemeStyleFunction = (
  helpers: ThemeStyleHelpers,
  options: Record<string, unknown>,
  styles: ThemeStyleObject
) => ThemeStyleObject | undefined | null
export interface ThemeStyleHooks {
  plugins?: readonly ThemeStyleFunction[]
  overrideStyles?: ThemeStyleFunction
  overrideThemeStyles?: ThemeStyleFunction
}

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === `object` && v !== null && !Array.isArray(v)

function merge(a: ThemeStyleObject, b: ThemeStyleObject): ThemeStyleObject {
  const out: Record<string, unknown> = { ...a }
  for (const [key, value] of Object.entries(b))
    out[key] =
      isObject(value) && isObject(out[key])
        ? merge(out[key] as ThemeStyleObject, value as ThemeStyleObject)
        : value
  return out as ThemeStyleObject
}

/** Text elements the engine sizes; a plugin may not reset their metrics. */
const engineSizedElements = new Set([
  `html`,
  `body`,
  `h1`,
  `h2`,
  `h3`,
  `h4`,
  `h5`,
  `h6`,
  `p`,
  `ul`,
  `ol`,
  `li`,
  `dl`,
  `dt`,
  `dd`,
  `blockquote`,
  `pre`,
  `code`,
  `tt`,
  `kbd`,
  `samp`,
  `table`,
  `th`,
  `td`,
  `figure`,
  `figcaption`,
  `hr`,
])
const kebab = (property: string) => {
  const name = property.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
  return /^(webkit|moz|ms|o)-/.test(name) ? `-${name}` : name
}
/** font-size, line-height, margins and font-family, in any spelling. */
const engineOwned = (property: string) =>
  /^(font-size|line-height|font-family|font|margin(-.+)?)$/.test(
    kebab(property)
  )
/** The last compound's element, if it is one the engine sizes. */
function sizesRole(selector: string) {
  return selector
    .split(`,`)
    .map((part) => part.trim())
    .some((part) => {
      const parts = part.split(/\s+|>|\+|~/).filter(Boolean),
        last = parts[parts.length - 1] ?? ``
      const element = last.match(/^[a-z][a-z0-9]*/i)?.[0]?.toLowerCase()
      return element !== undefined && engineSizedElements.has(element)
    })
}

/** A plugin's rules without the engine-owned properties of sized roles. */
function withoutEngineProperties(
  rules: ThemeStyleObject,
  skipped: Set<string>
): ThemeStyleObject {
  const out: Record<string, unknown> = {}
  for (const [selector, body] of Object.entries(rules)) {
    if (!isObject(body)) continue
    if (selector.startsWith(`@`)) {
      out[selector] = withoutEngineProperties(body as ThemeStyleObject, skipped)
      continue
    }
    const sized = sizesRole(selector),
      kept: Record<string, unknown> = {}
    for (const [property, value] of Object.entries(body))
      if (sized && !isObject(value) && engineOwned(property))
        skipped.add(`${selector} { ${kebab(property)} }`)
      else kept[property] = value
    out[selector] = kept
  }
  return out as ThemeStyleObject
}

/**
 * The merged rules of a theme's hooks, typography.js's order. Plugins lose
 * engine-owned properties (reported through `warn`); the user's own hooks
 * are kept as written.
 */
export function themeStyleRules(
  hooks: ThemeStyleHooks,
  helpers: ThemeStyleHelpers,
  options: Record<string, unknown>,
  warn: (message: string) => void = (m) => console.warn(m)
): ThemeStyleObject {
  let styles: ThemeStyleObject = {}
  const skipped = new Set<string>()
  for (const plugin of hooks.plugins ?? []) {
    if (typeof plugin !== `function`) continue
    const rules = plugin(helpers, options, styles)
    if (isObject(rules))
      styles = merge(styles, withoutEngineProperties(rules, skipped))
  }
  if (skipped.size)
    warn(
      `typography: a plugin set properties the engine computes, which were left out: ${[...skipped].join(`; `)}. Set them through the theme (for example codeFontFamily) instead.`
    )
  for (const hook of [hooks.overrideStyles, hooks.overrideThemeStyles]) {
    if (typeof hook !== `function`) continue
    const rules = hook(helpers, options, styles)
    if (isObject(rules)) styles = merge(styles, rules)
  }
  return styles
}

/**
 * The class-level specificity (the middle number) of a selector, counting
 * classes, attributes and pseudo-classes; `:where()` counts nothing and other
 * functional pseudo-classes count their whole argument (an over-count, which
 * only raises the boost). Used to rank hook rules above the theme's rules.
 */
export function classSpecificity(selector: string) {
  let text = selector,
    previous = ``
  while (text !== previous) {
    previous = text
    text = text.replace(/:where\([^()]*\)/g, ``)
  }
  return (text.match(/\.[\w-]|\[|:(?!:)(?!where\b)[\w-]+/g) ?? []).length
}

/**
 * Each comma part inside the scope, its scope repeated `boost` extra times so
 * that it outranks the theme's rules: html, body and :root are the root.
 */
export function scopedSelector(selector: string, scope = `:scope`, boost = 0) {
  const root =
    scope +
    (scope === `:scope` ? `:scope` : `:is(${scope})`).repeat(Math.max(0, boost))
  return selector
    .split(`,`)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) =>
      /^(html|body|:root)$/i.test(part)
        ? root
        : /^(html|body|:root)(?=[\s>+~:.[#])/i.test(part)
          ? part.replace(/^(html|body|:root)/i, root)
          : `${root} ${part}`
    )
    .join(`, `)
}

const declarations = (body: Record<string, unknown>) =>
  Object.entries(body)
    .filter(([, v]) => !isObject(v) && v !== undefined && v !== null)
    .map(([p, v]) => `  ${kebab(p)}: ${String(v)};`)
    .join(`\n`)

/** Selector → declarations, scoped, for toJSON(); at-rules nest one level. */
export function themeStyleEntries(
  rules: ThemeStyleObject,
  scope = `:scope`,
  boost = 0
): Record<
  string,
  Record<string, string> | Record<string, Record<string, string>>
> {
  const out: Record<
    string,
    Record<string, string> | Record<string, Record<string, string>>
  > = {}
  const flat = (body: Record<string, unknown>) =>
    Object.fromEntries(
      Object.entries(body)
        .filter(([, v]) => !isObject(v) && v !== undefined && v !== null)
        .map(([p, v]) => [kebab(p), String(v)])
    )
  for (const [selector, body] of Object.entries(rules)) {
    if (!isObject(body)) continue
    if (selector.startsWith(`@`)) {
      const inner: Record<string, Record<string, string>> = {}
      for (const [s, b] of Object.entries(body))
        if (isObject(b)) inner[scopedSelector(s, scope, boost)] = flat(b)
      out[selector] = inner
      continue
    }
    const key = scopedSelector(selector, scope, boost)
    out[key] = { ...(out[key] as Record<string, string>), ...flat(body) }
    for (const [nested, value] of Object.entries(body))
      if (isObject(value) && nested.startsWith(`@`))
        out[nested] = {
          ...((out[nested] as Record<string, Record<string, string>>) ?? {}),
          [key]: flat(value),
        }
  }
  return out
}

/** The merged rules as CSS, each selector inside `scope` (`:scope` by default). */
export function themeStyleCSS(
  rules: ThemeStyleObject,
  scope = `:scope`,
  boost = 0
) {
  const blocks: string[] = []
  for (const [selector, body] of Object.entries(rules)) {
    if (!isObject(body)) continue
    if (selector.startsWith(`@`)) {
      const inner = themeStyleCSS(body as ThemeStyleObject, scope, boost)
      if (inner) blocks.push(`${selector} {\n${inner}\n}`)
      continue
    }
    const scoped = scopedSelector(selector, scope, boost),
      own = declarations(body)
    if (own) blocks.push(`${scoped} {\n${own}\n}`)
    for (const [nested, value] of Object.entries(body))
      if (isObject(value) && nested.startsWith(`@`)) {
        const inner = declarations(value)
        if (inner) blocks.push(`${nested} {\n${scoped} {\n${inner}\n}\n}`)
      }
  }
  return blocks.join(`\n`)
}
