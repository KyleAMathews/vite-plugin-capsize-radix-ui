// Cascade-safe reduction of generated CSS. Redundant redeclarations are
// removed only when nothing between the copies can take their place, and
// responsive snapshots that only rescale values are written once as base
// formulas. Rules are never merged across selectors: shared selector lists
// made style recalculation about 10% slower for little compressed saving.

type Declaration = [property: string, value: string]
interface StyleRule {
  kind: `rule`
  selectors: string[]
  declarations: Declaration[]
}
interface AtRule {
  kind: `at`
  prelude: string
  /** Nested rules, or undefined for a declaration block kept verbatim. */
  children?: Item[]
  raw?: string
}
type Item = StyleRule | AtRule

class Unsupported extends Error {}

// ---------------------------------------------------------------- parsing

function stripComments(css: string) {
  let out = ``
  for (let i = 0; i < css.length; i++) {
    const c = css[i]
    if (c === `"` || c === `'`) {
      const start = i
      for (i++; i < css.length && css[i] !== c; i++) if (css[i] === `\\`) i++
      out += css.slice(start, i + 1)
    } else if (c === `\\`) {
      out += css.slice(i, i + 2)
      i++
    } else if (c === `/` && css[i + 1] === `*`) {
      const end = css.indexOf(`*/`, i + 2)
      if (end < 0) throw new Unsupported()
      // A comment between rules or declarations is dropped. One that touches
      // a token (`0/**/auto`) separates tokens, so the input is kept as is.
      const before = out[out.length - 1] ?? ` `,
        after = css[end + 2] ?? ` `
      if (!/[\s{};]/.test(before) || !/[\s{};]/.test(after))
        throw new Unsupported()
      out += ` `
      i = end + 1
    } else out += c
  }
  return out
}

/** Index of the last character of the escape that starts at `i`. */
function escapeEnd(text: string, i: number) {
  if (!/[0-9a-f]/i.test(text[i + 1] ?? ``)) return i + 1
  let j = i + 1
  while (j < i + 7 && /[0-9a-f]/i.test(text[j] ?? ``)) j++
  return /\s/.test(text[j] ?? ``) ? j : j - 1
}

/** Index of the first `stop` character outside strings, escapes and brackets. */
function scan(text: string, from: number, stops: string): number {
  let depth = 0
  for (let i = from; i < text.length; i++) {
    const c = text[i]
    if (depth === 0 && stops.includes(c)) return i
    if (c === `\\`) i = escapeEnd(text, i)
    else if (c === `"` || c === `'`) {
      for (i++; i < text.length && text[i] !== c; i++) if (text[i] === `\\`) i++
    } else if (c === `(` || c === `[`) depth++
    else if (c === `)` || c === `]`) depth--
  }
  return text.length
}

function split(text: string, separator: string): string[] {
  const parts: string[] = []
  let start = 0
  for (;;) {
    const end = scan(text, start, separator)
    parts.push(text.slice(start, end))
    if (end >= text.length) return parts
    start = end + 1
  }
}

const important = /!\s*important\s*$/i
const verbatimAtRules =
  /^@(font-face|property|counter-style|font-feature-values|font-palette-values|page|(-[a-z]+-)?keyframes|position-try|view-transition)\b/i

function parseBlock(text: string, from: number): [Item[], number] {
  const items: Item[] = []
  let i = from
  for (;;) {
    const stop = scan(text, i, `{};`)
    const prelude = text.slice(i, stop).trim()
    if (stop >= text.length || text[stop] === `}`) {
      if (prelude) throw new Unsupported()
      return [items, stop + 1]
    }
    if (text[stop] === `;`) {
      if (!prelude.startsWith(`@`)) throw new Unsupported()
      items.push({ kind: `at`, prelude, raw: `${prelude};` })
      i = stop + 1
      continue
    }
    if (prelude.startsWith(`@`)) {
      if (verbatimAtRules.test(prelude)) {
        const end = scan(text, stop + 1, `}`)
        items.push({
          kind: `at`,
          prelude,
          raw: text.slice(i, end + 1).trim(),
        })
        i = end + 1
      } else {
        const [children, next] = parseBlock(text, stop + 1)
        items.push({ kind: `at`, prelude, children })
        i = next
      }
      continue
    }
    const end = scan(text, stop + 1, `{}`)
    if (text[end] !== `}`) throw new Unsupported()
    const declarations: Declaration[] = []
    for (const part of split(text.slice(stop + 1, end), `;`)) {
      const colon = part.indexOf(`:`)
      if (!part.trim()) continue
      if (colon < 0) throw new Unsupported()
      const property = part.slice(0, colon).trim()
      declarations.push([
        property.startsWith(`--`) ? property : property.toLowerCase(),
        part.slice(colon + 1).trim(),
      ])
    }
    items.push({
      kind: `rule`,
      selectors: split(prelude, `,`).map((s) => s.trim()),
      declarations,
    })
    i = end + 1
  }
}

// The emitters' own layout: tooling and receivers read this text.
function serialize(items: Item[]): string {
  return items
    .map((item) => {
      if (item.kind === `rule`)
        return item.declarations.length
          ? `${item.selectors.join(`,\n`)} {\n${item.declarations.map(([p, v]) => `  ${p}: ${v};`).join(`\n`)}\n}`
          : ``
      if (item.raw !== undefined) return item.raw
      return `${item.prelude} {\n${serialize(item.children!)}\n}`
    })
    .filter(Boolean)
    .join(`\n\n`)
}

// ------------------------------------------------------- selector analysis

type Specificity = number // a * 2^20 + b * 2^10 + c
interface Term {
  tag?: string
  classes: Set<string>
  notClasses: Set<string>
  notTags: Set<string>
  attributes: Map<string, string>
  pseudo: string
}
/** Disjunction of terms; undefined when the subject cannot be bounded. */
type Subject = Term[] | undefined
const maxTerms = 64

const term = (): Term => ({
  classes: new Set(),
  notClasses: new Set(),
  notTags: new Set(),
  attributes: new Map(),
  pseudo: ``,
})
function merge(a: Term, b: Term): Term | undefined {
  if (a.tag && b.tag && a.tag !== b.tag) return undefined
  if (a.pseudo && b.pseudo && a.pseudo !== b.pseudo) return undefined
  const t: Term = {
    tag: a.tag ?? b.tag,
    classes: new Set([...a.classes, ...b.classes]),
    notClasses: new Set([...a.notClasses, ...b.notClasses]),
    notTags: new Set([...a.notTags, ...b.notTags]),
    attributes: new Map(a.attributes),
    pseudo: a.pseudo || b.pseudo,
  }
  for (const [k, v] of b.attributes) {
    const existing = t.attributes.get(k)
    if (existing !== undefined && existing !== v && existing !== `` && v !== ``)
      return undefined
    if (existing === undefined || existing === ``) t.attributes.set(k, v)
  }
  return contradicts(t) ? undefined : t
}
function contradicts(t: Term) {
  return (
    (t.tag !== undefined && t.notTags.has(t.tag)) ||
    [...t.classes].some((c) => t.notClasses.has(c))
  )
}
function and(a: Subject, b: Subject): Subject {
  if (!a || !b) return a && !b ? a : b && !a ? b : undefined
  const out: Term[] = []
  for (const x of a)
    for (const y of b) {
      const m = merge(x, y)
      if (m) out.push(m)
      if (out.length > maxTerms) return undefined
    }
  return out
}
function or(parts: Subject[]): Subject {
  if (parts.some((p) => !p)) return undefined
  const out = parts.flat() as Term[]
  return out.length > maxTerms ? undefined : out
}

interface Analysis {
  specificity: Specificity
  subject: Subject
}

/** Specificity and subject constraint of one complex selector. */
function analyze(selector: string): Analysis {
  // Split into compounds at descendant/child/sibling combinators.
  const compounds: string[] = []
  let start = 0
  for (let i = 0; i <= selector.length; ) {
    const stop = scan(selector, i, ` >+~`)
    if (stop > start || stop >= selector.length) {
      if (stop > start) compounds.push(selector.slice(start, stop))
    }
    if (stop >= selector.length) break
    i = stop + 1
    start = i
  }
  let specificity = 0
  let subject: Subject = [term()]
  compounds.forEach((compound, index) => {
    const result = compoundAnalysis(compound)
    specificity += result.specificity
    if (index === compounds.length - 1) subject = result.subject
  })
  return { specificity, subject }
}

function compoundAnalysis(compound: string): Analysis {
  let specificity = 0
  let subject: Subject = [term()]
  const only = (t: Partial<Term>) => [{ ...term(), ...t }]
  for (let i = 0; i < compound.length; ) {
    const c = compound[i]
    if (c === `*`) {
      i++
      continue
    }
    if (c === `.` || c === `#`) {
      const end = identifierEnd(compound, i + 1)
      const name = (c === `#` ? `#` : ``) + compound.slice(i + 1, end)
      specificity += c === `#` ? 1 << 20 : 1 << 10
      subject = and(subject, only({ classes: new Set([name]) }))
      i = end
    } else if (c === `[`) {
      const end = scan(compound, i + 1, `]`)
      const body = compound.slice(i + 1, end)
      // A value proves disjointness only when it is plain lowercase text
      // with no flag or escape: HTML compares some attributes (type)
      // case-insensitively. Any other attribute selector proves presence.
      const exact =
        /^\s*([\w-]+)\s*=\s*(?:"([a-z0-9_-]*)"|'([a-z0-9_-]*)'|([a-z0-9_-]+))\s*$/.exec(
          body
        )
      const name = (exact?.[1] ?? /^\s*([\w-]+)/.exec(body)?.[1])?.toLowerCase()
      specificity += 1 << 10
      if (name)
        subject = and(
          subject,
          only({
            attributes: new Map([
              [name, exact ? (exact[2] ?? exact[3] ?? exact[4])! : ``],
            ]),
          })
        )
      i = end + 1
    } else if (c === `:`) {
      const element = compound[i + 1] === `:`
      const nameStart = i + (element ? 2 : 1)
      const nameEnd = identifierEnd(compound, nameStart)
      const name = compound.slice(nameStart, nameEnd).toLowerCase()
      let args: string | undefined
      let end = nameEnd
      if (compound[nameEnd] === `(`) {
        end = scan(compound, nameEnd + 1, `)`)
        args = compound.slice(nameEnd + 1, end)
        end++
      }
      // Legacy single-colon pseudo-elements weigh as pseudo-elements.
      const legacy = [`before`, `after`, `first-line`, `first-letter`]
      if (element || legacy.includes(name)) {
        // Functional pseudo-elements (::part, ::slotted) are not modelled.
        if (args !== undefined) throw new Unsupported()
        specificity += 1
        subject = and(subject, only({ pseudo: name }))
      } else if (name === `where` || name === `is` || name === `not`) {
        const branches = split(args ?? ``, `,`).map((s) => analyze(s.trim()))
        if (name !== `where`)
          specificity += Math.max(0, ...branches.map((b) => b.specificity))
        if (name === `not`) subject = and(subject, negation(args ?? ``))
        else subject = and(subject, or(branches.map((b) => b.subject)))
      } else if (name === `has`) {
        specificity += Math.max(
          0,
          ...split(args ?? ``, `,`).map(
            (s) => analyze(s.trim().replace(/^[>+~]\s*/, ``)).specificity
          )
        )
      } else {
        // Only argument forms that carry no selector weight are modelled:
        // `:nth-child(2n of .x)`, `:host(.x)` and the like are not.
        if (
          args !== undefined &&
          !(
            /^nth-(last-)?(child|of-type)$/.test(name) && !/\bof\b/i.test(args)
          ) &&
          name !== `lang` &&
          name !== `dir`
        )
          throw new Unsupported()
        specificity += 1 << 10
      }
      i = end
    } else {
      const end = identifierEnd(compound, i)
      if (end === i) {
        throw new Unsupported()
      }
      specificity += 1
      subject = and(
        subject,
        only({ tag: compound.slice(i, end).toLowerCase() })
      )
      i = end
    }
  }
  return { specificity, subject }
}

/** `:not()` of simple selectors forbids each; anything else is unbounded. */
function negation(args: string): Subject {
  const t = term()
  for (const raw of split(args, `,`)) {
    const s = raw.trim()
    if (/^\.[\w-]+$/.test(s)) t.notClasses.add(s.slice(1))
    else if (/^[a-z][a-z0-9]*$/i.test(s)) t.notTags.add(s.toLowerCase())
  }
  return [t]
}

function identifierEnd(text: string, from: number) {
  let i = from
  while (i < text.length) {
    if (text[i] === `\\`) i = escapeEnd(text, i) + 1
    else if (/[\w-]/.test(text[i]) || text.charCodeAt(i) > 127) i++
    else break
  }
  return i
}

function termsDisjoint(a: Term, b: Term) {
  return merge(a, b) === undefined
}
function disjoint(a: Subject, b: Subject) {
  if (!a || !b) return false
  return a.every((x) => b.every((y) => termsDisjoint(x, y)))
}

// ---------------------------------------------------------- the factoring

// Two declarations compete when they set a common longhand. Each property
// maps to the longhands ("atoms") it sets. A logical side is one atom; a
// physical side may be any logical side under some writing mode, so it covers
// all four. A shorthand covers its longhands; aliases share atoms. `all`, a
// vendor-prefixed or an unlisted property competes with every standard one.
// Custom properties compete only with themselves.
const sides = [`block-start`, `block-end`, `inline-start`, `inline-end`]
function boxAtoms(box: string, rest: string): string[] | undefined {
  const atom = (side: string) => `${box}:${side}`
  if (rest === ``) return sides.map(atom)
  if (rest === `block`) return [atom(`block-start`), atom(`block-end`)]
  if (rest === `inline`) return [atom(`inline-start`), atom(`inline-end`)]
  if (sides.includes(rest)) return [atom(rest)]
  if ([`top`, `right`, `bottom`, `left`].includes(rest)) return sides.map(atom)
  return undefined
}
const fontLonghands = [
  `font-family`,
  `font-size`,
  `font-style`,
  `font-weight`,
  `font-stretch`,
  `font-width`,
  `line-height`,
  `font-size-adjust`,
  `font-kerning`,
  `font-optical-sizing`,
  `font-feature-settings`,
  `font-variation-settings`,
  `font-language-override`,
  `font-variant-caps`,
  `font-variant-ligatures`,
  `font-variant-numeric`,
  `font-variant-east-asian`,
  `font-variant-alternates`,
  `font-variant-position`,
  `font-variant-emoji`,
  `font-synthesis-weight`,
  `font-synthesis-style`,
  `font-synthesis-small-caps`,
  `font-synthesis-position`,
]
const shorthands: Record<string, string[]> = {
  font: fontLonghands,
  "font-variant": fontLonghands.filter((p) => p.startsWith(`font-variant-`)),
  "font-synthesis": fontLonghands.filter((p) =>
    p.startsWith(`font-synthesis-`)
  ),
  "text-box": [`text-box-trim`, `text-box-edge`],
  gap: [`row-gap`, `column-gap`],
  "grid-gap": [`row-gap`, `column-gap`],
  "grid-row-gap": [`row-gap`],
  "grid-column-gap": [`column-gap`],
  "list-style": [`list-style-position`, `list-style-image`, `list-style-type`],
  "white-space": [`white-space-collapse`, `text-wrap-mode`],
  "text-wrap": [`text-wrap-mode`, `text-wrap-style`],
  "word-wrap": [`overflow-wrap`],
  overflow: [`overflow-x`, `overflow-y`],
  "overflow-inline": [`overflow-x`, `overflow-y`],
  "overflow-block": [`overflow-x`, `overflow-y`],
  "text-decoration": [
    `text-decoration-line`,
    `text-decoration-color`,
    `text-decoration-style`,
    `text-decoration-thickness`,
  ],
  "place-items": [`align-items`, `justify-items`],
  "place-content": [`align-content`, `justify-content`],
  "place-self": [`align-self`, `justify-self`],
  flex: [`flex-grow`, `flex-shrink`, `flex-basis`],
  "flex-flow": [`flex-direction`, `flex-wrap`],
}
// Longhands that only their listed shorthands set.
const longhands = new Set([
  ...Object.values(shorthands).flat(),
  `color`,
  `display`,
  `position`,
  `vertical-align`,
  `text-align`,
  `text-indent`,
  `cursor`,
  `content`,
  `z-index`,
  `opacity`,
  `visibility`,
  `box-sizing`,
  `text-transform`,
  `letter-spacing`,
  `word-spacing`,
  `tab-size`,
  `hyphens`,
  `text-rendering`,
  `float`,
  `clear`,
])
const sizes: Record<string, string[]> = {
  width: [`inline`, `block`],
  height: [`inline`, `block`],
  "inline-size": [`inline`],
  "block-size": [`block`],
}
function atoms(property: string): string[] | undefined {
  const box =
    /^(margin|padding|scroll-margin|scroll-padding|inset)(?:-(.*))?$/.exec(
      property
    )
  if (box) return boxAtoms(box[1], box[2] ?? ``)
  if ([`top`, `right`, `bottom`, `left`].includes(property))
    return boxAtoms(`inset`, property)
  const size = /^(min-|max-)?(.*)$/.exec(property)!
  if (sizes[size[2]])
    return sizes[size[2]].map((axis) => `${size[1] ?? ``}size:${axis}`)
  if (/^(border|outline|background)(-|$)/.test(property))
    return [property.split(`-`)[0]]
  if (shorthands[property]) return shorthands[property]
  return longhands.has(property) ? [property] : undefined
}
// Bookkeeping buckets: every standard property shares one, so `all` and any
// shorthand see every declaration they might compete with.
function family(property: string) {
  return property.startsWith(`--`) ? property : `standard`
}
// Hot loops compare property ids: small integers with a numeric pair cache.
const propertyIds = new Map<string, number>()
const propertyNames: string[] = []
function propertyId(property: string) {
  let id = propertyIds.get(property)
  if (id === undefined) {
    id = propertyNames.length
    propertyIds.set(property, id)
    propertyNames.push(property)
  }
  return id
}
const interactions = new Map<number, boolean>()
function interactsById(x: number, y: number) {
  if (x === y) return true
  const key = x < y ? x * 1048576 + y : y * 1048576 + x
  let known = interactions.get(key)
  if (known === undefined) {
    known = interacts(propertyNames[x], propertyNames[y])
    interactions.set(key, known)
  }
  return known
}
function interacts(a: string, b: string) {
  if (a === b) return true
  if (a.startsWith(`--`) || b.startsWith(`--`)) return false
  const x = atoms(a),
    y = atoms(b)
  return !x || !y || x.some((atom) => y.includes(atom))
}

/** First index whose order is after `at`, in a list sorted by `order`. */
function firstAfter<T>(list: T[], at: number, order: (item: T) => number) {
  let lo = 0,
    hi = list.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (order(list[mid]) <= at) lo = mid + 1
    else hi = mid
  }
  return lo
}

interface Branch {
  specificity: Specificity
  subject: Subject
}
interface Entry {
  /** Rules in a nested @scope weigh proximity, so they meet everything. */
  opaque: boolean
  branches: Branch[]
}

const analysisCache = new Map<string, Branch>()
function branch(selector: string): Branch {
  let cached = analysisCache.get(selector)
  if (!cached) {
    try {
      const a = analyze(selector)
      cached = { specificity: a.specificity, subject: a.subject }
    } catch {
      // Unknown syntax: its weight is unknown, so it meets everything.
      cached = { specificity: NaN, subject: undefined }
    }
    analysisCache.set(selector, cached)
  }
  return cached
}

/** Whether one element can match both rules at equal specificity. */
function mayConflict(a: Entry, b: Entry) {
  if (a.opaque || b.opaque) return true
  return a.branches.some((x) =>
    b.branches.some(
      (y) =>
        Number.isNaN(x.specificity) ||
        Number.isNaN(y.specificity) ||
        (x.specificity === y.specificity && !disjoint(x.subject, y.subject))
    )
  )
}

// --------------------------------------------- redundant redeclarations

/**
 * A declaration that repeats an earlier identical one (same scope, same
 * selector list, same property and value, under a subset of its conditions)
 * is removed when nothing between them can take its place: no interacting
 * declaration that may meet it on one element at equal specificity. Removals
 * run in document order, each judged on the stylesheet the previous ones left.
 */
function dedupe(items: Item[]): Item[] {
  interface Flat {
    rule: StyleRule
    scope: string
    conditions: string[]
    entry: Entry
  }
  const flat: Flat[] = []
  const walk = (list: Item[], scope: string[], conditions: string[]) => {
    for (const item of list) {
      if (item.kind === `rule`) {
        const branches = item.selectors.map(branch)
        flat.push({
          rule: item,
          scope: scope.join(`\u0000`),
          conditions,
          // Identical selector text needs no weight; an unknown weight still
          // meets every intervening declaration through mayConflict.
          entry: { opaque: false, branches },
        })
      } else if (item.children) {
        // Conditions gate whether a rule applies; every other block
        // (@scope, @layer, @starting-style) changes how it cascades.
        const condition = /^@(media|supports|container)\b/i.test(item.prelude)
        walk(
          item.children,
          condition ? scope : [...scope, item.prelude],
          condition ? [...conditions, item.prelude] : conditions
        )
      }
    }
  }
  walk(items, [], [])
  // Declarations by family, in document order, with liveness.
  interface Site {
    rule: number
    index: number
    property: string
    id: number
    value: string
    alive: boolean
  }
  const families = new Map<string, Site[]>()
  const sitesOf: Site[][] = flat.map((f, rule) =>
    f.rule.declarations.map(([property, value], index) => {
      const site = {
        rule,
        index,
        property,
        id: propertyId(property),
        value,
        alive: true,
      }
      const list = families.get(family(property)) ?? []
      list.push(site)
      families.set(family(property), list)
      return site
    })
  )
  const order = (site: Site) => site.rule * 65536 + site.index
  const keyed = new Map<string, number[]>()
  const conflicts = new Map<number, boolean>()
  const conflict = (a: number, b: number) => {
    if (flat[a].scope !== flat[b].scope) return true
    const key = a * 1048576 + b
    let known = conflicts.get(key)
    if (known === undefined) {
      known = mayConflict(flat[a].entry, flat[b].entry)
      conflicts.set(key, known)
    }
    return known
  }
  for (const [d, f] of flat.entries()) {
    const key = `${f.scope}\u0001${f.rule.selectors.join(`,`)}`
    const earlier = keyed.get(key) ?? []
    const count = earlier.length
    earlier.push(d)
    keyed.set(key, earlier)
    if (!count) continue
    const declarations = f.rule.declarations
    for (const site of sitesOf[d]) {
      const { property, value } = site
      if (
        important.test(value) ||
        declarations.filter(([p]) => p === property).length !== 1 ||
        declarations.some(([p]) => p !== property && interacts(p, property))
      )
        continue
      for (let k = count - 1; k >= 0; k--) {
        const b = earlier[k]
        const base = flat[b]
        if (
          base.conditions.length > f.conditions.length ||
          base.conditions.some((c, i) => c !== f.conditions[i])
        )
          continue
        const matches = sitesOf[b].filter(
          (s) => s.alive && s.property === property
        )
        if (
          matches.length !== 1 ||
          base.rule.declarations.filter(([p]) => p === property).length !== 1
        )
          continue
        if (matches[0].value !== value) break
        const from = order(matches[0])
        const to = order(site)
        // Sites are in document order: scan only those strictly between.
        const list = families.get(family(property)) ?? []
        let clear = true
        for (let k = firstAfter(list, from, order); k < list.length; k++) {
          const e = list[k]
          if (order(e) >= to) break
          if (
            e.alive &&
            interactsById(e.id, site.id) &&
            !(e.property === property && e.value === value) &&
            conflict(e.rule, d)
          ) {
            clear = false
            break
          }
        }
        if (clear) site.alive = false
        break
      }
    }
  }
  const survivors = new Map<StyleRule, Declaration[]>()
  for (const [rule, f] of flat.entries())
    survivors.set(
      f.rule,
      f.rule.declarations.filter((_, i) => sitesOf[rule][i].alive)
    )
  const rewrite = (list: Item[]): Item[] =>
    list.flatMap((item): Item[] => {
      if (item.kind === `rule`) {
        const declarations = survivors.get(item)!
        return declarations.length ? [{ ...item, declarations }] : []
      }
      if (!item.children) return [item]
      const children = rewrite(item.children)
      // An emptied @layer block still fixes its layer's order.
      return children.length || /^@layer\b/i.test(item.prelude)
        ? [{ ...item, children }]
        : []
    })
  return rewrite(items)
}

// ------------------------------------------------- relative lowering

const pxValue = /^-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?px$/i
const roundsEqual = (a: number, b: number) =>
  Math.round(a * 1000) === Math.round(b * 1000)
/**
 * Gecko stores a computed length in app units of 1/60px from a float32
 * (Au::from_f32_px: `(px * 60).round()`, half away from zero), and evaluates
 * `calc(<number> * <length>)` as a float32 product. A factored value then
 * lands in a different app unit from its literal when the exact value sits on
 * a half unit: `calc(1.6666667 * 20.925px)` is 34.874996px in float32, 2092
 * app units, while `34.875px` is 2092.5, so 2093. One app unit per line adds
 * up over a block's lines (css-lowering split equivalence, Firefox 159).
 */
const geckoAppUnits = (px: number) => {
  const units = Math.fround(Math.fround(px) * 60)
  return Math.sign(units) * Math.round(Math.abs(units))
}
const geckoProductMatches = (base: number, factor: number, literal: number) =>
  geckoAppUnits(Math.fround(Math.fround(base) * Math.fround(factor))) ===
  geckoAppUnits(literal)

/**
 * Responsive snapshots re-declare most values at each breakpoint, many of
 * them unchanged or a constant multiple of the base value. A property group
 * whose snapshot declarations are all unchanged or such multiples, in every
 * snapshot, is written once: its base declarations become
 * `calc(var(--type-kN, 1) * value)`, each snapshot's `:scope` sets the
 * factors, and the snapshot copies go. The base order then decides on every
 * element exactly as the snapshots' identical order did. Values match after
 * rounding to three decimals (decision by Kyle Mathews, 2026-11-30).
 */
function relativeLowering(items: Item[], lengths: Set<string>): Item[] {
  const firstMedia = items.findIndex(
    (i) => i.kind === `at` && /^@media\b/i.test(i.prelude) && i.children
  )
  if (firstMedia < 0) return items
  const bases = items
    .slice(0, firstMedia)
    .filter((i): i is AtRule => i.kind === `at` && /^@scope\b/i.test(i.prelude))
  const snapshots = items.slice(firstMedia)
  if (
    !bases.length ||
    snapshots.some(
      (s) =>
        s.kind !== `at` ||
        !/^@media\b/i.test(s.prelude) ||
        !s.children ||
        s.children.length !== bases.length ||
        s.children.some(
          (c, i) => c.kind !== `at` || c.prelude !== bases[i].prelude
        )
    )
  )
    return items
  interface Site {
    rule: StyleRule
    index: number
  }
  const collect = (blocks: AtRule[]) => {
    const sites = new Map<string, Site[]>()
    blocks.forEach((block, b) => {
      const walk = (list: Item[], path: string) => {
        for (const item of list)
          if (item.kind === `rule`)
            item.declarations.forEach(([property], index) => {
              const key = `${path}\u0002${item.selectors.join(`,`)}\u0002${property}`
              sites.set(key, [...(sites.get(key) ?? []), { rule: item, index }])
            })
          else if (item.children)
            walk(item.children, `${path}\u0001${item.prelude}`)
      }
      walk(block.children!, String(b))
    })
    return sites
  }
  const base = collect(bases)
  const snaps = snapshots.map((s) =>
    collect((s as AtRule).children as AtRule[])
  )
  // Property -> per key, its factor in each snapshot; undefined = not droppable.
  const factors = new Map<string, Map<string, number[]> | undefined>()
  const propertyOf = (key: string) => key.slice(key.lastIndexOf(`\u0002`) + 1)
  snaps.forEach((snap, s) => {
    for (const [key, sites] of snap) {
      const property = propertyOf(key)
      if (factors.has(property) && factors.get(property) === undefined) continue
      const fail = () => factors.set(property, undefined)
      const origin = base.get(key)
      // An unregistered custom property computes to its token text, so
      // `calc(var(--type-k1, 1) * 14px)` is not `14px` to code that reads it
      // (getComputedStyle). Only one this stylesheet registers as a <length>
      // computes to an absolute length and may be rewritten.
      if (property.startsWith(`--`) && !lengths.has(property)) {
        fail()
        continue
      }
      if (sites.length !== 1 || origin?.length !== 1) {
        fail()
        continue
      }
      const v = sites[0].rule.declarations[sites[0].index][1]
      const b = origin[0].rule.declarations[origin[0].index][1]
      if (important.test(v) || important.test(b)) {
        fail()
        continue
      }
      let factor: number | undefined
      if (v === b) factor = 1
      else if (pxValue.test(v) && pxValue.test(b)) {
        const x = parseFloat(v),
          y = parseFloat(b)
        if (y === 0) factor = x === 0 ? 1 : undefined
        else if (roundsEqual(x, y)) factor = 1
        else factor = x / y
        if (factor !== undefined && !roundsEqual(y * factor, x))
          factor = undefined
        // The factored form must also resolve to the literal's app unit in
        // Gecko, which computes the product in float32 (geckoAppUnits).
        if (factor !== undefined && !geckoProductMatches(y, factor, x))
          factor = undefined
      }
      if (factor === undefined) {
        fail()
        continue
      }
      const byKey = factors.get(property) ?? new Map<string, number[]>()
      factors.set(property, byKey)
      const vector = byKey.get(key) ?? snaps.map(() => 1)
      vector[s] = factor
      byKey.set(key, vector)
    }
  })
  // A snapshot that drops a property must have re-declared its complete
  // footprint: a base declaration it did not copy would otherwise start
  // winning by base order. Interacting properties, including ones declared
  // only in the base, move together or not at all.
  const keysOf = (sites: Map<string, Site[]>) => {
    const byProperty = new Map<string, Set<string>>()
    for (const key of sites.keys()) {
      const property = propertyOf(key)
      byProperty.set(property, (byProperty.get(property) ?? new Set()).add(key))
    }
    return byProperty
  }
  const baseKeys = keysOf(base)
  const snapKeys = snaps.map(keysOf)
  for (const [property, keys] of baseKeys)
    if (
      factors.get(property) !== undefined &&
      snapKeys.some(
        (s) =>
          s.get(property)?.size !== keys.size ||
          [...keys].some((k) => !s.get(property)!.has(k))
      )
    )
      factors.set(property, undefined)
  const properties = [...new Set([...factors.keys(), ...baseKeys.keys()])]
  // Interaction is not transitive (padding-block-end ~ padding ~
  // padding-block-start), so properties form connected groups, and a group
  // drops only when every member qualifies.
  const parent = new Map(properties.map((p) => [p, p]))
  const root = (p: string): string => {
    const up = parent.get(p)!
    if (up === p) return p
    const top = root(up)
    parent.set(p, top)
    return top
  }
  for (const [i, p] of properties.entries())
    for (const q of properties.slice(i + 1))
      if (interacts(p, q)) parent.set(root(p), root(q))
  const blocked = new Set(
    properties.filter((p) => factors.get(p) === undefined).map(root)
  )
  const droppable = new Set(properties.filter((p) => !blocked.has(root(p))))
  if (!droppable.size) return items
  // One variable per distinct factor vector; numbering avoids existing names.
  let next =
    Math.max(
      0,
      ...[...serialize(items).matchAll(/--type-k(\d+)\b/g)].map((m) =>
        Number(m[1])
      )
    ) + 1
  const variables = new Map<string, { name: string; vector: number[] }>()
  for (const property of droppable)
    for (const [key, vector] of factors.get(property)!) {
      if (vector.every((f) => f === 1)) continue
      // Factors equal to 1e-9 share one variable: the products differ only
      // in float noise, far below what any engine renders.
      const id = vector.map((f) => f.toFixed(9)).join(`,`)
      if (!variables.has(id))
        variables.set(id, { name: `--type-k${next++}`, vector })
      const [site] = base.get(key)!
      const value = site.rule.declarations[site.index][1]
      site.rule.declarations[site.index] = [
        site.rule.declarations[site.index][0],
        `calc(var(${variables.get(id)!.name}, 1) * ${value})`,
      ]
    }
  const strip = (list: Item[]): Item[] =>
    list.map((item) =>
      item.kind === `rule`
        ? {
            ...item,
            declarations: item.declarations.filter(([p]) => !droppable.has(p)),
          }
        : item.children
          ? { ...item, children: strip(item.children) }
          : item
    )
  return [
    ...items.slice(0, firstMedia),
    ...snapshots.map((snapshot, s) => {
      const media = snapshot as AtRule
      return {
        ...media,
        children: (media.children as AtRule[]).map((scope, b) => ({
          ...scope,
          children: [
            ...(b === 0 && variables.size
              ? [
                  {
                    kind: `rule` as const,
                    selectors: [`:scope`],
                    declarations: [...variables.values()].map(
                      ({ name, vector }): Declaration => [
                        name,
                        String(vector[s]),
                      ]
                    ),
                  },
                ]
              : []),
            ...strip(scope.children!),
          ],
        })),
      }
    }),
  ]
}

// Themes recompile the same text repeatedly (adapters, contexts, tests); the
// result is a pure function of the input, so recent results are reused.
const recent = new Map<string, string>()

/** Optimize generated CSS; returns the input unchanged if it cannot be parsed. */
export function optimizeStylesheet(css: string): string {
  const cached = recent.get(css)
  if (cached !== undefined) return cached
  const result = optimizeUncached(css)
  recent.set(css, result)
  if (recent.size > 16) recent.delete(recent.keys().next().value!)
  return result
}

function optimizeUncached(css: string): string {
  const optimized = transformStylesheet(css)
  return optimized.length < css.length ? optimized : css
}

/**
 * Every pass, applied whether or not the result is shorter: the contract
 * `optimizeStylesheet` relies on, and what its oracle exercises. Unparsed
 * input comes back unchanged.
 */
/** Custom properties the stylesheet registers with syntax `<length>`. */
const registeredLengths = (css: string) =>
  new Set(
    [
      ...css.matchAll(
        /@property\s+(--[A-Za-z0-9_-]+)\s*\{[^}]*?syntax\s*:\s*(["'])<length>\2/g
      ),
    ].map((m) => m[1])
  )

export function transformStylesheet(css: string): string {
  let text: string
  let items: Item[]
  try {
    text = stripComments(css)
    const [parsed, end] = parseBlock(text + `}`, 0)
    if (end !== text.length + 1) return css
    items = parsed
  } catch (error) {
    if (error instanceof Unsupported) return css
    throw error
  }
  return serialize(dedupe(relativeLowering(items, registeredLengths(text))))
}

// ---------------------------------------------------------- media splitting

/** One stylesheet of a split, for `<link rel="stylesheet" media>`. */
export interface MediaStylesheet {
  /** The media query that gates this sheet; absent for the base sheet. */
  media?: string
  css: string
}

// Only plain feature queries conjoin exactly: `(a) and (b)` matches when both
// do. Lists, `not`, `only` and media types stay nested inside their part.
const conjoinable = /^\([^(),]*\)(\s+and\s+\([^(),]*\))*$/

/**
 * Split generated CSS, in document order, into one stylesheet per `@media`
 * context. Each part keeps its non-media wrappers (such as `@scope`), and
 * stylesheets in document order cascade exactly as the concatenated text, so
 * linking every part in order with its `media` applies the same rules.
 */
export function splitStylesheet(css: string): MediaStylesheet[] {
  let items: Item[]
  try {
    const text = stripComments(css)
    const [parsed, end] = parseBlock(text + `}`, 0)
    if (end !== text.length + 1) return [{ css }]
    items = parsed
  } catch (error) {
    if (error instanceof Unsupported) return [{ css }]
    throw error
  }
  interface Segment {
    media: string[]
    wrappers: string[]
    items: Item[]
  }
  const segments: Segment[] = []
  const place = (item: Item, wrappers: string[], media: string[]) => {
    const last = segments[segments.length - 1]
    if (
      last &&
      last.media.join(`\u0000`) === media.join(`\u0000`) &&
      last.wrappers.join(`\u0000`) === wrappers.join(`\u0000`)
    )
      last.items.push(item)
    else segments.push({ media, wrappers, items: [item] })
  }
  const walk = (list: Item[], wrappers: string[], media: string[]) => {
    for (const item of list) {
      if (item.kind === `at` && item.children?.length === 0)
        place(item, wrappers, media)
      else if (item.kind === `at` && item.children) {
        const query = /^@media\s+(.*)$/is.exec(item.prelude)?.[1].trim()
        if (query !== undefined && conjoinable.test(query))
          walk(item.children, wrappers, [...media, query])
        else walk(item.children, [...wrappers, item.prelude], media)
      } else place(item, wrappers, media)
    }
  }
  walk(items, [], [])
  // Empty wrappers emit nothing; registrations stay unconditional.
  return segments.map((segment) => ({
    ...(segment.media.length ? { media: segment.media.join(` and `) } : {}),
    css: segment.wrappers.reduceRight(
      (inner, prelude) => `${prelude} {\n${inner}\n}`,
      serialize(segment.items)
    ),
  }))
}

// ------------------------------------------------------- legacy (no @scope)

/**
 * The same stylesheet for engines without `@scope` (Firefox before 146),
 * which drop every `@scope` block. Each `@scope (R) to (L)` rule becomes an
 * unscoped rule of the same specificity: `:scope` is `:is(R)`, other
 * selectors gain the implicit `:where(:is(R))` ancestor, and every subject
 * gains `:where(:not(:is(R) L:not(:is(R)), :is(R) L:not(:is(R)) *))`, which
 * keeps it out of a foreign root nested inside R.
 *
 * Limits (decision by Kyle Mathews, GitHub KyleAMathews, 2026-12-01: depth 1,
 * limits stated): nesting is exact to one level, so content of R inside a
 * foreign root inside R (R → foreign → R) loses R's styles; and scope
 * proximity is gone, so an equal-specificity author rule placed after this
 * stylesheet wins where it loses to `@scope`.
 */
export function legacyStylesheet(css: string): string {
  let items: Item[]
  try {
    const text = stripComments(css)
    const [parsed, end] = parseBlock(text + `}`, 0)
    if (end !== text.length + 1) throw new Unsupported()
    items = parsed
  } catch (error) {
    if (error instanceof Unsupported)
      throw new Error(`legacyStylesheet: unsupported stylesheet syntax`)
    throw error
  }
  return serialize(unscope(items))
}

const scopePrelude = /^@scope\s*\(([^]*?)\)\s*(?:to\s*\(([^]*)\))?\s*$/i

function unscope(items: Item[]): Item[] {
  return items.flatMap((item): Item[] => {
    if (item.kind !== `at` || !item.children) return [item]
    const scope = item.prelude.match(scopePrelude)
    if (!scope) return [{ ...item, children: unscope(item.children) }]
    // A single simple selector needs no :is() wrapper.
    const simple = (s: string) =>
      /^(?:[.#][\w-]+|\[[\w-]+\])$/.test(s) ? s : `:is(${s})`
    const root = simple(scope[1].trim()),
      limit = scope[2] && simple(scope[2].trim())
    // A root subject (`:scope`) may itself be a nested same-theme root, which
    // starts its own scope; any other subject must not be a nested root at
    // all, since @scope's limit excludes it and the inner scope's rules reach
    // only descendants of their root.
    const rootGuard = limit
        ? `:where(:not(${root} ${limit}:not(${root}), ${root} ${limit}:not(${root}) *))`
        : ``,
      contentGuard = limit
        ? `:where(:not(${root} ${limit}, ${root} ${limit}:not(${root}) *))`
        : ``
    const rewrite = (children: Item[]): Item[] =>
      children.map((child) =>
        child.kind === `rule`
          ? {
              ...child,
              selectors: child.selectors.flatMap((s) =>
                scopeAlternatives(s).flatMap((alternative) =>
                  legacySelector(
                    alternative,
                    root,
                    limit,
                    rootGuard,
                    contentGuard
                  )
                )
              ),
            }
          : child.children && !scopePrelude.test(child.prelude)
            ? { ...child, children: rewrite(child.children) }
            : child
      )
    return rewrite(item.children)
  })
}

/**
 * One scoped selector as an unscoped one. Compounds are split at top-level
 * combinators. A root compound (top-level `:scope`) becomes the root, guarded
 * only as the subject; every other compound gains the content guard, since
 * @scope matches no compound against a nested root or anything inside a
 * foreign one. Without `:scope` the root is an implicit `:where` ancestor;
 * with `:scope` only inside arguments the subject may be the root or inside
 * it.
 */
function legacySelector(
  selector: string,
  root: string,
  limit: string | undefined,
  rootGuard: string,
  contentGuard: string
): string[] {
  const parts = compounds(selector.trim())
  const roots = parts.map((p) => compoundIsRoot(p.compound))
  const subject = parts.length - 1
  const rootAt = roots.indexOf(true)
  // Compounds between the root and the subject must sit inside the subject's
  // nearest root: the outer scope excludes a nested root's content, and the
  // inner scope requires its own ancestors inside it. Under one level of
  // nesting that is two alternatives: a subject inside no nested root, or one
  // whose chain starts inside the nested root.
  const chained =
    !!limit &&
    parts.slice(rootAt + 1, subject).some((_, i) => !roots[rootAt + 1 + i])
  const build = (inner: boolean) => {
    const out = parts.map((p, i) => {
      const compound = replaceScope(p.compound, root, limit)
      // A compound followed by a sibling combinator shares its parent with a
      // guarded compound; @scope matches it even when it is a scoping limit
      // (a foreign or nested root), so it takes no guard of its own.
      const sibling = /^\s*[+~]/.test(parts[i + 1]?.combinator ?? ``)
      const guard = roots[i]
        ? i === subject
          ? rootGuard
          : ``
        : sibling
          ? ``
          : contentGuard +
            (i === subject && chained && !inner
              ? `:where(:not(${root} ${limit} *))`
              : ``)
      return p.combinator + insertBeforePseudo(compound, guard)
    })
    const nested = inner ? ` :where(${limit})` : ``
    if (roots.some(Boolean)) {
      out[rootAt] += nested
      return out.join(``)
    }
    if (findScope(selector, 0) < 0)
      return `:where(${root})${nested} ${out.join(``)}`
    if (inner) return `:where(${root})${nested} ${out.join(``)}`
    out[subject] = insertBeforePseudo(
      out[subject],
      `:where(${root}, ${root} *)`
    )
    return out.join(``)
  }
  return chained ? [build(false), build(true)] : [build(false)]
}

/**
 * A top-level `:where(:scope, …)` compound is either the root or something
 * else; each alternative becomes its own selector so the root one keeps the
 * root's handling (a nested same-theme root is its own scope's `:scope`).
 * `:where` weighs nothing, so the split keeps every specificity.
 */
function scopeAlternatives(selector: string): string[] {
  const parts = compounds(selector.trim())
  for (const [n, part] of parts.entries()) {
    const c = part.compound
    for (let i = 0, depth = 0; i < c.length; i++) {
      const ch = c[i]
      if (ch === `\\`) i = escapeEnd(c, i)
      else if (ch === `"` || ch === `'`) {
        for (i++; i < c.length && c[i] !== ch; i++) if (c[i] === `\\`) i++
      } else if (depth === 0 && c.startsWith(`:where(`, i)) {
        const open = i + `:where(`.length,
          close = closingParen(c, open)
        const items = splitTopLevel(c.slice(open, close))
        if (items.length > 1 && items.some((x) => x === `:scope`)) {
          const rest = items.filter((x) => x !== `:scope`)
          const join = (inner: string) =>
            parts
              .map((p, k) =>
                k === n
                  ? p.combinator + c.slice(0, open) + inner + c.slice(close)
                  : p.combinator + p.compound
              )
              .join(``)
          return [
            ...scopeAlternatives(join(`:scope`)),
            ...scopeAlternatives(join(rest.join(`, `))),
          ]
        }
        i = close
      } else if (ch === `(` || ch === `[`) depth++
      else if (ch === `)` || ch === `]`) depth--
    }
  }
  return [selector]
}

/** Index of the `)` closing the group that starts at `from`. */
function closingParen(text: string, from: number) {
  let depth = 0
  for (let i = from; i < text.length; i++) {
    const c = text[i]
    if (c === `\\`) i = escapeEnd(text, i)
    else if (c === `"` || c === `'`) {
      for (i++; i < text.length && text[i] !== c; i++) if (text[i] === `\\`) i++
    } else if (c === `(` || c === `[`) depth++
    else if (c === `)` || c === `]`) {
      if (depth === 0) return i
      depth--
    }
  }
  return text.length
}

/** Comma-separated items at the top level of `text`, trimmed. */
function splitTopLevel(text: string) {
  const items: string[] = []
  let depth = 0,
    start = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (c === `\\`) i = escapeEnd(text, i)
    else if (c === `"` || c === `'`) {
      for (i++; i < text.length && text[i] !== c; i++) if (text[i] === `\\`) i++
    } else if (c === `(` || c === `[`) depth++
    else if (c === `)` || c === `]`) depth--
    else if (c === `,` && depth === 0) {
      items.push(text.slice(start, i).trim())
      start = i + 1
    }
  }
  items.push(text.slice(start).trim())
  return items
}

/** Top-level compounds, each with the combinator text before it. */
function compounds(selector: string) {
  const parts: { combinator: string; compound: string }[] = []
  let depth = 0,
    start = 0,
    combinator = ``
  for (let i = 0; i < selector.length; i++) {
    const c = selector[i]
    if (c === `\\`) i = escapeEnd(selector, i)
    else if (c === `"` || c === `'`) {
      for (i++; i < selector.length && selector[i] !== c; i++)
        if (selector[i] === `\\`) i++
    } else if (c === `(` || c === `[`) depth++
    else if (c === `)` || c === `]`) depth--
    else if (depth === 0 && /[\s>+~]/.test(c)) {
      if (i > start)
        parts.push({ combinator, compound: selector.slice(start, i) })
      let j = i
      while (j < selector.length && /[\s>+~]/.test(selector[j])) j++
      const symbol = selector.slice(i, j).trim()
      // A leading combinator (`> h1`) belongs to the first compound.
      combinator = parts.length
        ? symbol
          ? ` ${symbol} `
          : ` `
        : symbol
          ? `${symbol} `
          : ``
      start = j
      i = j - 1
    }
  }
  if (start < selector.length)
    parts.push({ combinator, compound: selector.slice(start) })
  return parts
}

/** Whether a compound is the scope root (top-level `:scope`). */
function compoundIsRoot(compound: string) {
  if (/:(?:where|is)\(\s*:scope\s*\)/.test(compound)) return true
  let depth = 0
  for (let i = 0; i < compound.length; i++) {
    const c = compound[i]
    if (c === `\\`) i = escapeEnd(compound, i)
    else if (c === `"` || c === `'`) {
      for (i++; i < compound.length && compound[i] !== c; i++)
        if (compound[i] === `\\`) i++
    } else if (c === `(` || c === `[`) depth++
    else if (c === `)` || c === `]`) depth--
    else if (
      depth === 0 &&
      compound.startsWith(`:scope`, i) &&
      !/[\w-]/.test(compound[i + 6] ?? ``)
    )
      return true
  }
  return false
}

/**
 * Replace `:scope` with the root. Inside an argument (`:not(:scope .x *)`),
 * `:scope` is the element's nearest root. When compounds follow the one after
 * it, those must sit inside that nearest root: under one level of nesting the
 * argument `:scope C …` becomes two alternatives, `R C:not(L) …:not(R L *)`
 * for an element outside any nested root and `R L C:not(L) …` for one inside
 * it, where the nested root is the nearest. `R` alone would also match the
 * outer root above a nested one.
 */
function replaceScope(text: string, root: string, limit?: string) {
  let out = ``,
    i = 0
  for (;;) {
    const at = findScope(text, i)
    if (at < 0) return out + text.slice(i)
    const after = at + `:scope`.length
    const expanded = limit ? argumentScope(text, at, root, limit) : undefined
    if (expanded) {
      out += text.slice(i, at) + expanded.text
      i = expanded.end
      continue
    }
    out += text.slice(i, at) + root
    i = after
    if (!limit || depthAt(text, at) === 0) continue
    // `:scope` inside an item: at least keep the next compound, when more
    // follow, from being a nested root.
    let j = i
    while (j < text.length && /[\s>+~]/.test(text[j])) j++
    if (j === i) continue
    const end = compoundEnd(text, j)
    let k = end
    while (k < text.length && /\s/.test(text[k])) k++
    if (k < text.length && !/[,)]/.test(text[k])) {
      out += text.slice(i, end) + `:not(${limit})`
      i = end
    }
  }
}

/**
 * The two-alternative form of an argument item that starts with `:scope` and
 * has compounds after the one following it, with the item's end; otherwise
 * undefined (top level, `:scope` not first in its item, or `:scope C` alone).
 */
function argumentScope(
  text: string,
  at: number,
  root: string,
  limit: string
): { text: string; end: number } | undefined {
  if (depthAt(text, at) === 0) return undefined
  let b = at - 1
  while (b >= 0 && /\s/.test(text[b])) b--
  if (b < 0 || !/[(,]/.test(text[b])) return undefined
  const after = at + `:scope`.length
  let j = after
  while (j < text.length && /[\s>+~]/.test(text[j])) j++
  if (j === after) return undefined
  const end = compoundEnd(text, j)
  let k = end
  while (k < text.length && /\s/.test(text[k])) k++
  if (k >= text.length || /[,)]/.test(text[k])) return undefined
  // The item ends at the next comma or closing parenthesis at its depth.
  let e = end
  for (let depth = 0; e < text.length; e++) {
    const c = text[e]
    if (c === `\\`) e = escapeEnd(text, e)
    else if (c === `"` || c === `'`) {
      for (e++; e < text.length && text[e] !== c; e++) if (text[e] === `\\`) e++
    } else if (c === `(` || c === `[`) depth++
    else if (c === `)` || c === `]`) {
      if (depth === 0) break
      depth--
    } else if (c === `,` && depth === 0) break
  }
  let itemEnd = e
  while (itemEnd > end && /\s/.test(text[itemEnd - 1])) itemEnd--
  const rest =
    text.slice(after, end) + `:not(${limit})` + text.slice(end, itemEnd)
  return {
    text: `${root}${rest}:not(${root} ${limit} *), ${root} ${limit}${rest}`,
    end: itemEnd,
  }
}

/** Parenthesis depth at index `at` of `text`. */
function depthAt(text: string, at: number) {
  let depth = 0
  for (let i = 0; i < at; i++) {
    const c = text[i]
    if (c === `\\`) i = escapeEnd(text, i)
    else if (c === `"` || c === `'`) {
      for (i++; i < text.length && text[i] !== c; i++) if (text[i] === `\\`) i++
    } else if (c === `(` || c === `[`) depth++
    else if (c === `)` || c === `]`) depth--
  }
  return depth
}

/** End of the compound starting at `from`: the next top-level boundary. */
function compoundEnd(text: string, from: number) {
  let depth = 0
  for (let i = from; i < text.length; i++) {
    const c = text[i]
    if (c === `\\`) i = escapeEnd(text, i)
    else if (c === `"` || c === `'`) {
      for (i++; i < text.length && text[i] !== c; i++) if (text[i] === `\\`) i++
    } else if (c === `(` || c === `[`) depth++
    else if (c === `)` || c === `]`) {
      if (depth === 0) return i
      depth--
    } else if (depth === 0 && /[\s>+~,]/.test(c)) return i
  }
  return text.length
}

/** Append to a compound, before any pseudo-element. */
function insertBeforePseudo(compound: string, extra: string) {
  if (!extra) return compound
  const pseudo = compound.search(
    /::|:(?:before|after|first-line|first-letter)(?![\w-])/i
  )
  const at = pseudo < 0 ? compound.length : pseudo
  return compound.slice(0, at) + extra + compound.slice(at)
}

function findScope(selector: string, from: number): number {
  for (let i = from; i < selector.length; i++) {
    const c = selector[i]
    if (c === `\\`) i = escapeEnd(selector, i)
    else if (c === `"` || c === `'`) {
      for (i++; i < selector.length && selector[i] !== c; i++)
        if (selector[i] === `\\`) i++
    } else if (
      selector.startsWith(`:scope`, i) &&
      !/[\w-]/.test(selector[i + 6] ?? ``)
    )
      return i
  }
  return -1
}
