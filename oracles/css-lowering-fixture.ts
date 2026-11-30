// Histories for the CSS lowering oracle: a theme, an adapter, a document and
// competing author CSS. Every field is a primitive index so each constructed
// history goes back through the arbitrary without a `.map`.
import fc from "fast-check"
import fs from "node:fs"
import path from "node:path"

export const adapters = [`radix`, `base-ui`, `shadcn`, `mui`] as const
export const normalizations = [`css`, `asset`, `none`] as const
const prepared = JSON.parse(
  fs.readFileSync(
    path.resolve(`prototype/dist/demo/prepared-font-sources.json`),
    `utf8`
  )
) as { sources: { sourceFamily: string }[] }
export const families = prepared.sources.map((s) => s.sourceFamily)
const codeFamilies = [`Source Code Pro`, `Space Mono`]
// The documented vertical profiles, as plain input data for both compilers.
const profiles = [
  { above: 1.3, below: 0.3, bleed: 2 },
  { above: 1.5, below: 0.45, bleed: 2 },
  { above: 2.4, below: 0.7, bleed: 2 },
] as const

// Tags the emitters name, plus ordinary neighbors. The document is built with
// DOM calls, so a cell or list item can appear anywhere a selector could meet it.
export const tags = [
  `div`,
  `span`,
  `p`,
  `h1`,
  `h2`,
  `h3`,
  `h4`,
  `h5`,
  `h6`,
  `ul`,
  `ol`,
  `li`,
  `blockquote`,
  `table`,
  `tbody`,
  `tr`,
  `th`,
  `td`,
  `pre`,
  `code`,
  `kbd`,
  `samp`,
  `strong`,
  `b`,
  `em`,
  `i`,
  `sub`,
  `sup`,
  `abbr`,
  `dl`,
  `dt`,
  `dd`,
  `figure`,
  `figcaption`,
  `hr`,
  `img`,
  `button`,
  `input`,
  `select`,
  `textarea`,
  `fieldset`,
  `form`,
  `hgroup`,
  `label`,
  `a`,
  `small`,
  `q`,
] as const
export const voidTags = new Set([`hr`, `img`, `input`])
// Radix roles combine freely, because the emitters write selectors such as
// `.rt-Button.rt-Heading.rt-r-size-9` and exclusions such as `:not(.rt-Code)`.
const roles = [
  ``,
  `rt-Text`,
  `rt-Heading`,
  `rt-Button rt-BaseButton`,
  `rt-Code`,
  `rt-Strong`,
  `rt-Em`,
  `rt-Quote`,
  `rt-Button rt-BaseButton rt-Heading`,
  `rt-SelectTrigger`,
  `rt-TextFieldRoot`,
  `rt-TextFieldInput`,
] as const
const weights = [``, `light`, `regular`, `medium`, `bold`] as const
const prefixes = [``, `xs:`, `sm:`, `md:`, `lg:`, `xl:`] as const
const tailwind = [
  ``,
  `text-xs`,
  `text-sm`,
  `text-base`,
  `text-lg`,
  `text-xl`,
  `text-2xl`,
  `text-3xl`,
  `text-4xl`,
  `text-5xl`,
  `text-6xl`,
  `text-7xl`,
  `text-8xl`,
  `text-9xl`,
] as const
export const extras = [
  `type-prose`,
  `type-flow`,
  `type-control`,
  `type-control-frame`,
  `type-control-input`,
  `type-control-label`,
  `rt-variant-ghost`,
  `rt-Flex`,
  `rt-Grid`,
  `MuiTypography-root`,
  `MuiButtonBase-root`,
  `MuiInputBase-root`,
  `MuiInputBase-input`,
  `font-medium`,
] as const
const slots = [``, `button`, `input`, `dialog-title`] as const
const inputTypes = [
  ``,
  `text`,
  `button`,
  `checkbox`,
  `color`,
  `image`,
  `radio`,
  `range`,
  `reset`,
  `submit`,
] as const
/** 0: none; 1: a foreign typography root; 2: a nested root of the same theme. */
const boundaries = 3

export interface Atom {
  tag: number
  role: number
  size: number
  prefix: number
  responsiveSize: number
  weight: number
  tailwind: number
  tailwindPrefix: number
  extras: number[]
  slot: number
  type: number
  boundary: number
}
export interface Node {
  atom: Atom
  children: Node[]
}
export interface AuthorRule {
  /** Index into the document's elements, in tree order, modulo their count. */
  target: number
  /** 0 tag, 1 class, 2 scope class + tag, 3 id, 4 :where(tag). */
  form: number
  property: number
  placement: `before` | `after`
}
export const authorProperties = [
  [`font-size`, `13px`],
  [`line-height`, `2`],
  [`margin-block-end`, `7px`],
  [`margin-block-start`, `5px`],
  [`padding-block-start`, `3px`],
  [`font-family`, `serif`],
  [`font-weight`, `300`],
  [`letter-spacing`, `1px`],
  [`text-indent`, `9px`],
  [`gap`, `11px`],
] as const

export interface LoweringHistory {
  adapter: (typeof adapters)[number]
  normalization: (typeof normalizations)[number]
  className: `typography` | `brand-type`
  density: number
  body: number
  heading: number
  code: number
  size: number
  /** Body leading in hundredths. */
  leading: number
  headingLeading: number
  /** Scale ratio in hundredths. */
  ratio: number
  bodyWeight: number
  indent: boolean
  profile: number
  /** Breakpoint minimum widths with their body size and ratio. */
  breakpoints: { minWidth: number; size: number; ratio: number }[]
  container: boolean
  /** Viewport widths to observe, in CSS pixels. */
  widths: number[]
  tree: Node[]
  author: AuthorRule[]
  /** Element to focus, in tree order, or -1. */
  focus: number
}

const index = (values: { length: number }) =>
  fc.integer({ min: 0, max: values.length - 1 })
const atom: fc.Arbitrary<Atom> = fc.record({
  tag: index(tags),
  role: index(roles),
  size: fc.integer({ min: 0, max: 9 }),
  prefix: index(prefixes),
  responsiveSize: fc.integer({ min: 1, max: 9 }),
  weight: index(weights),
  tailwind: index(tailwind),
  tailwindPrefix: index(prefixes),
  extras: fc.uniqueArray(index(extras), { maxLength: 2 }),
  slot: index(slots),
  type: index(inputTypes),
  // Nested roots are rare, so most generated content stays inside the scope.
  boundary: fc.oneof(
    { arbitrary: fc.constant(0), weight: 30 },
    { arbitrary: fc.integer({ min: 1, max: boundaries - 1 }), weight: 1 }
  ),
})
const { forest } = fc.letrec<{ node: Node; forest: Node[] }>((tie) => ({
  node: fc.record({
    atom,
    children: tie(`forest`) as fc.Arbitrary<Node[]>,
  }),
  forest: fc.oneof(
    { depthSize: `small`, withCrossShrink: true },
    fc.array(tie(`node`) as fc.Arbitrary<Node>, { maxLength: 0 }),
    fc.array(tie(`node`) as fc.Arbitrary<Node>, { minLength: 1, maxLength: 5 })
  ),
}))
// Media thresholds the emitters and their hosts write; the oracle observes on
// both sides of each one it chooses.
const hostThresholds = [520, 640, 768, 1024, 1280, 1536, 1640]

export const historyArbitrary: fc.Arbitrary<LoweringHistory> = fc.record({
  adapter: fc.constantFrom(...adapters),
  normalization: fc.constantFrom(...normalizations),
  className: fc.constantFrom(`typography` as const, `brand-type` as const),
  density: fc.constantFrom(1, 0.75, 1.25),
  body: index(families),
  heading: index(families),
  code: index(codeFamilies),
  size: fc.integer({ min: 12, max: 24 }),
  leading: fc.integer({ min: 110, max: 190 }),
  headingLeading: fc.integer({ min: 95, max: 140 }),
  ratio: fc.integer({ min: 150, max: 300 }),
  bodyWeight: fc.constantFrom(400, 300, 500),
  indent: fc.boolean(),
  profile: index(profiles),
  breakpoints: fc.array(
    fc.record({
      minWidth: fc.integer({ min: 400, max: 1800 }),
      size: fc.integer({ min: 12, max: 26 }),
      ratio: fc.integer({ min: 150, max: 300 }),
    }),
    { maxLength: 2 }
  ),
  container: fc.boolean(),
  widths: fc.uniqueArray(
    fc.oneof(
      fc.constantFrom(...hostThresholds.flatMap((w) => [w - 1, w])),
      fc.integer({ min: 320, max: 1900 })
    ),
    { minLength: 1, maxLength: 3 }
  ),
  tree: fc.array(fc.record({ atom, children: forest }), {
    minLength: 4,
    maxLength: 24,
  }),
  author: fc.array(
    fc.record({
      target: fc.nat({ max: 400 }),
      form: fc.integer({ min: 0, max: 4 }),
      property: index(authorProperties),
      placement: fc.constantFrom(`before` as const, `after` as const),
    }),
    { maxLength: 4 }
  ),
  focus: fc.integer({ min: -1, max: 400 }),
})

export function themeOptions(h: LoweringHistory) {
  const leading = (value: number) => value / 100
  return {
    baseFontSize: `${h.size}px`,
    baseLineHeight: leading(h.leading),
    headerLineHeight: leading(h.headingLeading),
    scaleRatio: h.ratio / 100,
    bodyFontFamily: [families[h.body]],
    headerFontFamily: [families[h.heading]],
    codeFontFamily: [codeFamilies[h.code]],
    bodyWeight: h.bodyWeight,
    paragraphSeparation: h.indent
      ? { mode: `indent` as const }
      : { mode: `gap` as const },
    profile: { ...profiles[h.profile] },
    ...(h.breakpoints.length
      ? {
          responsive: {
            ...(h.container ? { container: `typography-page` } : {}),
            breakpoints: h.breakpoints.map((b) => ({
              minWidth: b.minWidth,
              options: {
                baseFontSize: `${b.size}px`,
                scaleRatio: b.ratio / 100,
              },
            })),
          },
        }
      : {}),
  }
}

/** Every width observed: the chosen ones and both sides of each theme breakpoint. */
export function observedWidths(h: LoweringHistory) {
  return [
    ...new Set([
      ...h.widths,
      ...h.breakpoints.flatMap((b) => [b.minWidth - 1, b.minWidth]),
    ]),
  ].sort((a, b) => a - b)
}

export interface ElementPlan {
  key: string
  tag: string
  classes: string[]
  attributes: Record<string, string>
  children: ElementPlan[]
}

function elementPlan(node: Node, key: string, className: string): ElementPlan {
  const a = node.atom
  const tag = tags[a.tag]
  const classes = [
    ...roles[a.role].split(` `).filter(Boolean),
    ...(a.size ? [`rt-r-size-${a.size}`] : []),
    ...(a.prefix ? [`${prefixes[a.prefix]}rt-r-size-${a.responsiveSize}`] : []),
    ...(a.weight ? [`rt-r-weight-${weights[a.weight]}`] : []),
    ...(a.tailwind
      ? [`${prefixes[a.tailwindPrefix]}${tailwind[a.tailwind]}`]
      : []),
    ...a.extras.map((e) => extras[e]),
    ...(a.boundary === 2 ? [className] : []),
  ]
  const attributes: Record<string, string> = { id: key }
  if (slots[a.slot]) attributes[`data-slot`] = slots[a.slot]
  if (tag === `input` && inputTypes[a.type])
    attributes.type = inputTypes[a.type]
  if (tag === `input` || tag === `textarea`) attributes.placeholder = `Name`
  if (a.boundary) attributes[`data-typography-scope`] = ``
  return {
    key,
    tag,
    classes,
    attributes,
    children: voidTags.has(tag)
      ? []
      : node.children.map((child, i) =>
          elementPlan(child, `${key}-${i}`, className)
        ),
  }
}

export interface FixturePlan {
  history: LoweringHistory
  options: ReturnType<typeof themeOptions>
  widths: number[]
  /** The typography root, then a portal root of the same theme. */
  roots: ElementPlan[]
  elements: ElementPlan[]
  authorBefore: string
  authorAfter: string
  focus: string | undefined
}

export function resolveFixture(h: LoweringHistory): FixturePlan {
  const roots = [`root`, `portal`].map(
    (key): ElementPlan => ({
      key,
      tag: `div`,
      classes: [h.className],
      attributes: { id: key, "data-typography-scope": `` },
      children: h.tree.map((node, i) =>
        elementPlan(node, `${key}-${i}`, h.className)
      ),
    })
  )
  const elements: ElementPlan[] = []
  const walk = (e: ElementPlan) => {
    elements.push(e)
    e.children.forEach(walk)
  }
  roots.forEach(walk)
  const rule = (r: AuthorRule) => {
    const e = elements[r.target % elements.length]
    const [property, value] = authorProperties[r.property]
    const cls = e.classes[0]
    const selector = [
      e.tag,
      cls ? `.${CSS_escape(cls)}` : e.tag,
      `.${h.className} ${e.tag}`,
      `#${e.key}`,
      `:where(${e.tag})`,
    ][r.form]
    return `${selector} { ${property}: ${value}; }`
  }
  return {
    history: h,
    options: themeOptions(h),
    widths: observedWidths(h),
    roots,
    elements,
    authorBefore: h.author
      .filter((r) => r.placement === `before`)
      .map(rule)
      .join(`\n`),
    authorAfter: h.author
      .filter((r) => r.placement === `after`)
      .map(rule)
      .join(`\n`),
    focus: h.focus < 0 ? undefined : elements[h.focus % elements.length].key,
  }
}

// Class names here contain only `:` beyond identifier characters.
function CSS_escape(name: string) {
  return name.replace(/:/g, `\\:`)
}
