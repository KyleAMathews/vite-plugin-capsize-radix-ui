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

/**
 * Whether every comma part sits in a code block (a `pre` compound): there a
 * plugin's line-height is the code block's own, as typography-plugin-code's
 * `pre` and `pre code` rules set it, not the engine's text metrics.
 */
function inCodeBlock(selector: string) {
  return splitTop(selector, /,/).every((part) =>
    splitTop(part, /[\s>+~]/).some((compound) =>
      /^pre(?![\w-])/i.test(compound)
    )
  )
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
      codeBlock = inCodeBlock(selector),
      kept: Record<string, unknown> = {}
    for (const [property, value] of Object.entries(body))
      if (
        sized &&
        !isObject(value) &&
        engineOwned(property) &&
        !(codeBlock && kebab(property) === `line-height`)
      )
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
 * only raises a boost).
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

/** Top-level splits, ignoring separators inside parentheses and brackets. */
function splitTop(text: string, separator: RegExp) {
  const parts: string[] = []
  let depth = 0,
    start = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!
    if (c === `(` || c === `[`) depth++
    else if (c === `)` || c === `]`) depth--
    else if (depth === 0 && separator.test(c)) {
      parts.push(text.slice(start, i))
      start = i + 1
    }
  }
  parts.push(text.slice(start))
  return parts.map((p) => p.trim()).filter(Boolean)
}

/** What the last compound of one selector can match. */
interface Subject {
  /** `root` for html/body/:root/:scope alone; element names; or neither. */
  root: boolean
  elements: Set<string>
  classes: Set<string>
}
function subject(part: string): Subject {
  const compounds = splitTop(part, /[\s>+~]/),
    last = compounds[compounds.length - 1] ?? ``
  if (/^(html|body|:root|:scope)$/i.test(last))
    return { root: true, elements: new Set(), classes: new Set() }
  const elements = new Set(
    [...last.matchAll(/(?:^|[(,\s])([a-z][a-z0-9]*)/gi)].map((m) =>
      m[1]!.toLowerCase()
    )
  )
  const classes = new Set(
    [...last.matchAll(/\.([\w-]+)|\[([\w-]+)/g)].map((m) => m[1] ?? m[2]!)
  )
  return { root: false, elements, classes }
}
/** A property's cascade family: margins, paddings, borders, fonts, … */
const family = (property: string) =>
  property.match(/^(margin|padding|border|inset|background|font|text)/)?.[1] ??
  property

/** One theme selector part: its specificity, subject and property families. */
export interface RankedRule {
  specificity: number
  subject: Subject
  families: Set<string>
}
/** The theme's rules, for ranking hook rules above the ones they compete with. */
export function themeRank(
  rules: Record<string, unknown>
): readonly RankedRule[] {
  const ranked: RankedRule[] = []
  for (const [selector, body] of Object.entries(rules)) {
    if (selector.startsWith(`@`) || !isObject(body)) continue
    const families = new Set(Object.keys(body).map(family))
    for (const part of splitTop(selector, /,/))
      ranked.push({
        specificity: classSpecificity(part),
        subject: subject(part),
        families,
      })
  }
  return ranked
}
/** Whether a theme rule's subject can be a hook rule's subject. */
function competes(theme: Subject, hook: Subject) {
  if (theme.root || hook.root) return theme.root && hook.root
  const hookAny = hook.elements.size === 0
  if (theme.elements.size)
    return hookAny || [...theme.elements].some((e) => hook.elements.has(e))
  // A theme compound with no element: a class (or attribute) one competes only
  // with hook rules naming that class; a pseudo-class-only one with every rule.
  if (theme.classes.size)
    return [...theme.classes].some((c) => hook.classes.has(c))
  return true
}

/** How many `:scope`s a hook part needs to outrank the rules it competes with. */
function boost(
  part: string,
  rank: readonly RankedRule[],
  families: Set<string>
) {
  const own = subject(part)
  let need = 0
  for (const rule of rank)
    if (
      competes(rule.subject, own) &&
      [...rule.families].some((f) => families.has(f))
    )
      need = Math.max(need, rule.specificity)
  return need ? Math.max(0, need + 1 - classSpecificity(part)) : 0
}

/**
 * typography.js's `li *:last-child` (and its blockquote, dd and figure
 * counterparts) set no end margin; at (0,1,1) they outranked an override
 * merged into a classless selector such as `li > p`. Hook parts are boosted
 * above every theme rule they compete with, so the last-child rule is
 * restated one `:scope` above the highest boost among classless hook parts
 * that set a margin, keeping typography.js's order on last children.
 */
export function lastChildPin(
  rules: ThemeStyleObject,
  scope = `:scope`,
  rank: readonly RankedRule[] = []
): { selector: string; body: Record<string, string> } | null {
  let top = 0
  const visit = (object: ThemeStyleObject) => {
    for (const [selector, body] of Object.entries(object)) {
      if (!isObject(body)) continue
      if (selector.startsWith(`@`)) continue
      const margins = Object.keys(body).filter(
        (p) => !isObject(body[p]) && family(kebab(p)) === `margin`
      )
      if (!margins.length) continue
      for (const part of splitTop(selector, /,/))
        if (classSpecificity(part) === 0 && !subject(part).root)
          top = Math.max(top, boost(part, rank, new Set([`margin`])))
    }
  }
  visit(rules)
  if (!top) return null
  const repeats = top + 1,
    root =
      scope === `:scope`
        ? `:scope`.repeat(repeats)
        : scope + `:is(${scope})`.repeat(repeats - 1)
  return {
    selector: `${root} :where(blockquote, li, dd, figure) :last-child`,
    body: { "margin-block-end": `0` },
  }
}

/**
 * Each comma part inside the scope (html, body and :root are the root). Inside
 * `@scope` a part stays bare, so it ranks like typography.js's global rules
 * against a site's own CSS; where a theme rule competes for the same element
 * and property family, `:scope` is repeated until the part outranks it, as
 * typography.js's overrides, merged into the theme's own selectors, did. For
 * toJSON() (any other `scope`) the scope prefixes every part.
 */
export function scopedSelector(
  selector: string,
  scope = `:scope`,
  rank: readonly RankedRule[] = [],
  properties: readonly string[] = []
) {
  const families = new Set(properties.map((p) => family(kebab(p))))
  return splitTop(selector, /,/)
    .map((part) => {
      const repeats = boost(part, rank, families)
      if (scope === `:scope`) {
        const root = repeats ? `:scope`.repeat(repeats) : `:scope`
        if (/^(html|body|:root)$/i.test(part)) return root
        if (/^(html|body|:root)(?=[\s>+~:.[#])/i.test(part))
          return part.replace(/^(html|body|:root)/i, root)
        return repeats ? `${root} ${part}` : part
      }
      const root = scope + `:is(${scope})`.repeat(Math.max(0, repeats - 1))
      if (/^(html|body|:root)$/i.test(part)) return root
      if (/^(html|body|:root)(?=[\s>+~:.[#])/i.test(part))
        return part.replace(/^(html|body|:root)/i, root)
      return `${root} ${part}`
    })
    .join(`, `)
}

/**
 * A rule's declarations grouped by the scoped selector each one needs: a
 * declaration outranks only the theme rules it competes with, so the rest of
 * the rule keeps its own selector's weight (typography-plugin-code's
 * `pre code { background: none }` still beats its `tt,code` background when a
 * site's `tt,code { font-size }` merges into that rule and is raised).
 */
function rankedGroups(
  selector: string,
  body: Record<string, unknown>,
  scope: string,
  rank: readonly RankedRule[]
) {
  const groups = new Map<string, Record<string, unknown>>()
  for (const [property, value] of Object.entries(body)) {
    if (isObject(value)) continue
    const key = scopedSelector(selector, scope, rank, [property])
    groups.set(key, { ...groups.get(key), [property]: value })
  }
  return groups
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
  rank: readonly RankedRule[] = []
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
        if (isObject(b))
          inner[scopedSelector(s, scope, rank, Object.keys(b))] = flat(b)
      out[selector] = inner
      continue
    }
    for (const [group, own] of rankedGroups(selector, body, scope, rank))
      out[group] = { ...(out[group] as Record<string, string>), ...flat(own) }
    const key = scopedSelector(selector, scope, rank, Object.keys(body))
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
  rank: readonly RankedRule[] = []
) {
  const blocks: string[] = []
  for (const [selector, body] of Object.entries(rules)) {
    if (!isObject(body)) continue
    if (selector.startsWith(`@`)) {
      const inner = themeStyleCSS(body as ThemeStyleObject, scope, rank)
      if (inner) blocks.push(`${selector} {\n${inner}\n}`)
      continue
    }
    for (const [group, part] of rankedGroups(selector, body, scope, rank)) {
      const own = declarations(part)
      if (own) blocks.push(`${group} {\n${own}\n}`)
    }
    const scoped = scopedSelector(selector, scope, rank, Object.keys(body))
    for (const [nested, value] of Object.entries(body))
      if (isObject(value) && nested.startsWith(`@`)) {
        const inner = declarations(value)
        if (inner) blocks.push(`${nested} {\n${scoped} {\n${inner}\n}\n}`)
      }
  }
  return blocks.join(`\n`)
}
