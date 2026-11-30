/**
 * This oracle owns `optimizeStylesheet`'s promise over its whole input
 * grammar, checked on `transformStylesheet`, which applies every pass even when
 * the result is not shorter (small inputs would otherwise hide the passes):
 * the optimized stylesheet gives every element the same computed
 * values as the stylesheet it was given. It owns
 * `src/typography/css-optimizer.ts`.
 *
 * ```ts
 * optimizeStylesheet(css) // → same computed values as css on every element
 * optimizeStylesheet(css) // → same values on both sides of each @media width
 * ```
 *
 * The emitters never write the cases where a careless optimizer goes wrong,
 * so the adapter oracle cannot see them. `padding-block: 1px` followed by
 * `padding-block-start: 9px` on the same element is one such case: moving
 * the longhand ahead of the shorthand changes the element's top padding.
 * Others are `font` against `line-height`, `margin-top` against
 * `margin-block-start`, `all`, an equal value under a different `@media`
 * condition, `:has()` weight, and selector syntax the analyzer cannot parse.
 *
 * Three parts decide the result. The cascade orders matching declarations by
 * specificity, then position, so a move is safe only past declarations that
 * cannot meet it at equal weight. Property interaction (shorthands, longhands,
 * logical and physical pairs, `all`) decides which declarations compete.
 * Conditions decide when a repeated declaration still has its earlier copy.
 *
 * Computed equivalence: for every stylesheet in the generated grammar, every
 * generated document and author CSS, and widths on both sides of each
 * `@media` threshold, every standard computed property of every element and
 * its generated boxes equals its value under the unoptimized stylesheet,
 * with every number within 0.1px for lengths and 0.002 otherwise (decision by
 * Kyle Mathews, GitHub KyleAMathews, 2026-11-30).
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-29: the naive
 * compiler is the oracle for the optimized one.
 *
 * Histories pair the adapter oracle's documents with stylesheets of 2–24
 * rules, built from twelve selector forms over the document's tags and
 * classes. Each rule has 1–4 declarations from eighteen properties with
 * recurring values, and sits unconditionally or under one of two widths.
 * The model, driver and check are the adapter oracle's; the reference is the
 * generated stylesheet itself.
 *
 * Limits: Chromium by default; the grammar covers the syntax the emitters can
 * write plus the hazards above, not arbitrary CSS; output size is not judged.
 */
import { afterAll } from "vitest"
import fc from "fast-check"
import { oracleProperty } from "@tanstack/oracles"
import { transformStylesheet } from "../src/typography/css-optimizer"
import { law, model, check } from "./css-lowering-check"
import { closeLoweringBrowser, observeLowering } from "./css-lowering-driver"
import {
  historyArbitrary,
  resolveFixture,
  tags as fixtureTags,
  type Node,
  type FixturePlan,
  type LoweringHistory,
} from "./css-lowering-fixture"

afterAll(closeLoweringBrowser)
// CSS_ORACLE_QUICK=1: an inner-loop smoke run; canonical evidence uses the full budget.
const quick = process.env.CSS_ORACLE_QUICK === `1`

const tags = [`p`, `h2`, `li`, `span`, `div`, `code`, `input`, `strong`]
const classes = [
  `rt-Text`,
  `rt-Heading`,
  `rt-Code`,
  `type-prose`,
  `type-flow`,
  `MuiTypography-root`,
  `font-medium`,
  `type-control-frame`,
]
const slots = [`button`, `input`]
const selectorForms = [
  () => `:scope`,
  (t: string) => `:scope ${t}`,
  (_t: string, c: string) => `:scope .${c}`,
  (t: string, c: string) => `:scope :where(${t}.${c})`,
  (_t: string, c: string, d: string) => `:scope :where(.${c}:not(.${d}))`,
  (t: string, c: string) => `:scope ${t}.${c}`,
  (t: string) => `:scope > ${t}`,
  (t: string, c: string) => `:scope :is(${t}, .${c})`,
  (t: string, c: string) => `:scope .${c}:has(> ${t})`,
  // Namespace syntax the analyzer cannot parse.
  (t: string) => `:scope *|${t}`,
  (t: string) => `:scope :where(${t})::before`,
  (_t: string, _c: string, _d: string, s: string) =>
    `:scope [data-slot="${s}"]`,
  // Hazards a careless analyzer misweighs or misproves disjoint.
  (t: string) => `:scope ${t}:before`,
  (t: string, c: string) => `:scope ${t}:nth-child(1 of .${c})`,
  // `\72 ` is a hex escape for `r`: `.\72 t-Text` is `.rt-Text`.
  (t: string) => `:scope ${t}.\\72 t-Text`,
  (_t: string, _c: string, _d: string, s: string) =>
    `:scope [data-slot="${s.toUpperCase()}" i]`,
  () => `:scope input[type=TEXT]`,
]
// Recurring values make equal declarations, the optimizer's raw material.
const properties: [string, string[]][] = [
  [`margin`, [`2px`, `6px 3px`]],
  [`margin-block`, [`4px`, `8px 1px`]],
  [`margin-block-start`, [`5px`, `var(--x1, 3px)`]],
  [`margin-top`, [`7px`, `5px`]],
  [`padding-block`, [`1px`, `3px 6px`]],
  [`padding-block-end`, [`9px`, `2px`]],
  [`padding-bottom`, [`4px`, `9px`]],
  [`font`, [`700 15px/1.2 serif`, `italic 13px monospace`]],
  [`font-size`, [`17px`, `11px`, `var(--x2, 14px)`]],
  [`line-height`, [`1.7`, `22px`]],
  [`font-weight`, [`300`, `700`]],
  [`gap`, [`3px`, `5px 2px`]],
  [`row-gap`, [`6px`, `1px`]],
  [`all`, [`revert`, `initial`]],
  [`--x1`, [`3px`, `9px`, `var(--x2, 5px)`]],
  [`--x2`, [`12px`, `16px`]],
  [`color`, [`rgb(1, 2, 3)`, `var(--x1, red)`]],
  [`text-indent`, [`4px`, `var(--x1, 0px)`]],
  [`place-items`, [`end`, `center start`]],
  [`align-items`, [`center`, `start`]],
  [`flex-flow`, [`row wrap`, `column`]],
  [`flex-direction`, [`column`, `row-reverse`]],
  [`border-color`, [`red`, `rgb(0, 0, 9)`]],
  [`border-block-start-color`, [`blue`, `red`]],
  [`white-space`, [`nowrap`, `pre`]],
  [`text-wrap-mode`, [`wrap`, `nowrap`]],
  [`word-wrap`, [`break-word`, `normal`]],
  [`overflow-wrap`, [`anywhere`, `normal`]],
  // An uppercase name is the same property.
  [`COLOR`, [`rgb(1, 2, 3)`, `blue`]],
  // A comment that separates tokens.
  [`margin-inline`, [`0/**/auto`, `3px`]],
  // With padding-block, closes the chain start ~ padding-block ~ end.
  [`padding-block-start`, [`3px`, `7px`]],
]
const conditions = [
  ``,
  `@media (min-width: 600px)`,
  `@media (min-width: 900px)`,
  // Layers order by first appearance; an emptied block still counts.
  `@layer late`,
  `@layer early`,
]
const thresholds = [599, 600, 899, 900]

interface RuleSpec {
  form: number
  tag: number
  cls: number
  other: number
  slot: number
  block: number
  /** change: in snapshots, 0 keeps the value, 1 scales px, 2 changes it. */
  declarations: { property: number; value: number; change: number }[]
}
interface OptimizerHistory {
  base: LoweringHistory
  rules: RuleSpec[]
  /** Responsive snapshots: the rules again under min-width media. */
  snapshots: number
}
const index = (n: number) => fc.integer({ min: 0, max: n - 1 })
const ruleArbitrary: fc.Arbitrary<RuleSpec> = fc.record({
  form: index(selectorForms.length),
  tag: index(tags.length),
  cls: index(classes.length),
  other: index(classes.length),
  slot: index(slots.length),
  block: index(conditions.length),
  declarations: fc.array(
    fc.record({
      property: index(properties.length),
      value: index(3),
      change: index(3),
    }),
    { minLength: 1, maxLength: 4 }
  ),
})
const arbitrary: fc.Arbitrary<OptimizerHistory> = fc.record({
  base: historyArbitrary,
  rules: fc.array(ruleArbitrary, { minLength: 2, maxLength: 24 }),
  snapshots: fc.integer({ min: 0, max: 2 }),
})

// Serialize in the emitters' layout, grouping consecutive rules by condition.
// Snapshots repeat every rule, as the theme compiler's breakpoints do; each
// declaration keeps, scales (px only) or changes its value.
const snapshotFactors = [1.125, 1.25]
function stylesheet(h: OptimizerHistory): string {
  const scope = `@scope (.${h.base.className}) to ([data-typography-scope])`
  const snapshots = snapshotFactors
    .slice(0, h.snapshots)
    .map(
      (factor, s) =>
        `@media (min-width: ${[600, 900][s]}px) {\n${scope} {\n${body(h, factor)}\n}\n}`
    )
  return [`${scope} {\n${body(h, 1)}\n}`, ...snapshots].join(`\n\n`)
}
function body(h: OptimizerHistory, factor: number): string {
  const valueOf = (property: number, value: number, change: number) => {
    const values = properties[property][1]
    const original = values[value % values.length]
    if (factor === 1 || change === 0) return original
    const px = /^(\d+(?:\.\d+)?)px$/.exec(original)
    // A changed px value is never a constant multiple of the original.
    if (change === 2)
      return px
        ? `calc(${original} + 1em)`
        : values[(value + 1) % values.length]
    return px ? `${Number(px[1]) * factor}px` : original
  }
  const rule = (r: RuleSpec) =>
    `${selectorForms[r.form](tags[r.tag], classes[r.cls], classes[r.other], slots[r.slot])} {\n${r.declarations
      .map(
        ({ property, value, change }) =>
          `  ${properties[property][0]}: ${valueOf(property, value, change)};`
      )
      .join(`\n`)}\n}`
  const parts: string[] = []
  let open = -1
  for (const r of h.rules) {
    if (r.block !== open) {
      if (open > 0) parts.push(`}`)
      if (r.block > 0) parts.push(`${conditions[r.block]} {`)
      open = r.block
    }
    parts.push(rule(r))
  }
  if (open > 0) parts.push(`}`)
  return parts.join(`\n\n`)
}

type Plan = FixturePlan & { css: string; rules: RuleSpec[]; snapshots: number }
function resolve(h: OptimizerHistory): Plan {
  const plan = resolveFixture(h.base)
  return {
    ...plan,
    widths: [...new Set([...thresholds, plan.widths[0]])].sort((a, b) => a - b),
    css: stylesheet(h),
    rules: h.rules,
    snapshots: h.snapshots,
  }
}

// Constructed stylesheets for each hazard. Every rule is in the arbitrary's
// own indices; the document comes from the generated base.
const at = (form: number, block = 0) => ({
  form,
  tag: 0,
  cls: 0,
  other: 1,
  slot: 0,
  block,
})
const propertyIndex = (name: string) =>
  properties.findIndex(([p]) => p === name)
const declare = (property: number, value = 0, change = 0) => ({
  property,
  value,
  change,
})
const hazards: [string, RuleSpec[]][] = [
  [
    `shorthand then longhand`,
    [
      { ...at(1), declarations: [declare(4)] },
      { ...at(5), declarations: [declare(5)] },
      { ...at(1), declarations: [declare(5)] },
    ],
  ],
  [
    `logical against physical`,
    [
      { ...at(1), declarations: [declare(2)] },
      { ...at(1), declarations: [declare(3)] },
      { ...at(5), declarations: [declare(2)] },
    ],
  ],
  [
    `font against line-height`,
    [
      { ...at(1), declarations: [declare(9)] },
      { ...at(5), declarations: [declare(7)] },
      { ...at(1), declarations: [declare(9, 1)] },
    ],
  ],
  [
    `equal value under another condition`,
    [
      { ...at(1, 1), declarations: [declare(8)] },
      { ...at(1, 2), declarations: [declare(8, 1)] },
      { ...at(1, 2), declarations: [declare(8)] },
    ],
  ],
  [
    `repeat after a conditional change`,
    [
      { ...at(1), declarations: [declare(8)] },
      { ...at(5, 1), declarations: [declare(8, 1)] },
      { ...at(1, 1), declarations: [declare(8)] },
    ],
  ],
  [
    `has weight`,
    [
      { ...at(8), declarations: [declare(10)] },
      { ...at(5), declarations: [declare(10, 1)] },
      { ...at(1), declarations: [declare(10)] },
    ],
  ],
  [
    `unparsed selector`,
    [
      { ...at(9), declarations: [declare(16)] },
      { ...at(1), declarations: [declare(16, 1)] },
      { ...at(9), declarations: [declare(16)] },
    ],
  ],
  [
    `alias shorthand`,
    [
      { ...at(1), declarations: [declare(19)] },
      { ...at(5), declarations: [declare(18)] },
      { ...at(1), declarations: [declare(19)] },
    ],
  ],
  [
    `layer order`,
    [
      { ...at(1), declarations: [declare(16)] },
      { ...at(1, 3), declarations: [declare(16)] },
      { ...at(5, 4), declarations: [declare(16, 1)] },
      { ...at(5, 3), declarations: [declare(16, 2)] },
    ],
  ],
  [
    `escaped class weight`,
    [
      { ...at(14), declarations: [declare(16)] },
      { ...at(5), declarations: [declare(16, 1)] },
      { ...at(14), declarations: [declare(16)] },
    ],
  ],
  [
    `attribute flag`,
    [
      { ...at(15), declarations: [declare(16)] },
      { ...at(11), declarations: [declare(16, 1)] },
      { ...at(15), declarations: [declare(16)] },
    ],
  ],
  [
    // A kept snapshot shorthand must not start beating a dropped longhand:
    // padding-block-end ~ padding-block ~ padding-bottom move as one group.
    `snapshot interaction group`,
    [
      { ...at(1), declarations: [declare(4)] },
      { ...at(1), declarations: [declare(5, 0, 1)] },
      {
        ...at(5),
        declarations: [declare(propertyIndex(`padding-block-start`), 0, 2)],
      },
    ],
  ],
  [
    `all against custom properties`,
    [
      { ...at(1), declarations: [declare(14, 2), declare(17, 1)] },
      { ...at(5), declarations: [declare(13)] },
      { ...at(1), declarations: [declare(14, 2)] },
    ],
  ],
]
const states = hazards.map(([name]) => name)

// A hazard is entered when its rules lead the stylesheet.
function reached(plan: Plan) {
  return hazards.flatMap(([name, rules]) =>
    JSON.stringify(plan.rules.slice(0, rules.length)) ===
      JSON.stringify(rules) &&
    (name !== `snapshot interaction group` || plan.snapshots > 0)
      ? [name]
      : []
  )
}

// Every hazard needs elements its selectors meet: a p, a p.rt-Text and a
// p[data-slot=button].
const paragraph = (role: number, slot = 0): Node => ({
  atom: {
    tag: fixtureTags.indexOf(`p`),
    role,
    size: 0,
    prefix: 0,
    responsiveSize: 1,
    weight: 0,
    tailwind: 0,
    tailwindPrefix: 0,
    extras: [],
    slot,
    type: 0,
    boundary: 0,
  },
  children: [],
})

// The constructed hazard's third rule, moved ahead of the shorthand rule.
const longhand = `:scope p {\n  padding-block-end: 9px;\n}`
const shorthand = `:scope p {\n  padding-block: 1px;\n}`
const hoist = (css: string) => {
  const at = css.indexOf(longhand, css.indexOf(shorthand))
  const without = css.slice(0, at) + css.slice(at + longhand.length)
  return without.replace(shorthand, `${longhand}\n\n${shorthand}`)
}

oracleProperty<OptimizerHistory, ReturnType<typeof model>, Plan>({
  id: `css-optimizer-equivalence`,
  owns: [`src/typography/css-optimizer.ts`],
  law: {
    statement: `For every stylesheet in the generated grammar, document, author CSS and width on both sides of each @media threshold, every standard computed property of every element and its generated boxes equals its value under the unoptimized stylesheet, with every number within 0.1px for lengths and 0.002 otherwise (text outside numbers exact).`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-30: computed values match within sub-pixel tolerance (“absolutely nobody will notice this -- oracle checks should round”). Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-29: the naive compiler is the oracle for the optimized one; optimizeStylesheet's own contract.`,
    limits: `Chromium by default; the selector and property grammar above, not arbitrary CSS; output size is not judged.`,
  },
  histories: {
    arbitrary,
    states,
    runs: quick ? 4 : 25,
    fixedSeeds: [20261130],
    bases: quick ? 1 : 2,
    constructed: hazards.map(([name, rules]) => ({
      name,
      enters: [name],
      build: (h: OptimizerHistory) => ({
        base: {
          ...h.base,
          tree: [
            paragraph(0),
            paragraph(1),
            paragraph(0, 1),
            ...h.base.tree,
          ].slice(0, 24),
        },
        // The snapshot hazard stands alone: other generated padding rules
        // would block the whole group in every version alike.
        rules:
          name === `snapshot interaction group`
            ? rules
            : [...rules, ...h.rules].slice(0, 24),
        snapshots: name === `snapshot interaction group` ? 1 : h.snapshots,
      }),
    })),
  },
  resolve,
  model,
  reached,
  driver: (plan, observe) =>
    observeLowering(
      plan,
      { reference: plan.css, production: transformStylesheet(plan.css) },
      observe
    ),
  check,
  timeout: quick ? 120000 : 900000,
  calibrations: [
    {
      // Hoisting a longhand ahead of its shorthand is the defect under law.
      name: `longhand moved before its shorthand`,
      law,
      history: { constructed: `shorthand then longhand` },
      driver: (plan, observe) =>
        observeLowering(
          plan,
          {
            reference: plan.css,
            production: hoist(plan.css),
          },
          observe
        ),
    },
  ],
})
