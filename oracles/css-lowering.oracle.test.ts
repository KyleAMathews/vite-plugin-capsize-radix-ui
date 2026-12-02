/**
 * This oracle owns the lowering from a resolved theme to adapter CSS: every
 * computed value a page can observe stays what the pinned naive compiler
 * produced. It checks each adapter factory's `css` in a real browser and owns
 * the serializers, groupers, responsive pruning and the cascade-safe optimizer.
 *
 * ```ts
 * createRadixThemeOptions(theme).css // → same computed styles as the pinned compiler's css
 * createRadixThemeOptions(theme).css // → same documented --type-* tokens on every element
 * createShadcnThemeOptions(theme).css // → same at both sides of every breakpoint
 * ```
 *
 * Why can two equal custom-property declarations not simply move to a shared
 * ancestor? `--a: calc(var(--size) * 1.2)` substitutes `--size` on the element
 * that declares it, and descendants inherit the finished value. Hoisted to a
 * parent, a heading that sets its own `--size` silently keeps the parent's
 * product. The bytes shrink, the selector still matches, and only the
 * heading's computed `font-size` shows the defect.
 *
 * Three parts decide every computed value. The cascade weighs each matching
 * declaration by origin, scope, specificity and order, so author CSS before or
 * after the stylesheet competes with each emitted rule's exact weight. The
 * substitution site is the element where a `var()` resolves. The boundary is
 * the `@scope` limit at the next `[data-typography-scope]` root, which keeps a
 * foreign root's content untouched.
 *
 * Computed equivalence: for every theme, adapter, prepared-font mode,
 * document, focused element, competing author rule and observed width, each
 * element and its `::before`, `::after`, `::marker` and `::placeholder` has
 * the same value for every standard property, and each element has the same
 * documented public token (`--type-space-*`, `--space-*`, `--type-rhythm`,
 * `--type-block-gap` and the prose tokens), under current CSS as under the
 * reference CSS, with every number within 0.1px for lengths and 0.002
 * otherwise; text outside numbers is exact. Decision by Kyle Mathews (GitHub
 * KyleAMathews), 2026-11-30: sub-pixel float noise is not a difference. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-29:
 * the naive compiler is the oracle for the optimized one. Private `--type-*`
 * names, selector spelling and rule organization are free. A wrong lowering
 * shows as an element whose size, leading, margin, family or token changed.
 *
 * The reference is the emitters at commit `CSS_LOWERING_BASELINE` (default
 * 67b8c93) plus the approved fixes in `css-lowering-baseline-patches/`, built
 * from `git archive` and never from the working tree. Each
 * history renders one document with real prepared fonts, Radix's own CSS for
 * Radix, and author rules at five specificity forms on either side of the
 * stylesheet. The driver reads the reference, then current, then the
 * reference again at each width: a changed reference is a setup failure. It
 * hashes every reading and fetches per-property detail only for keys that
 * differ. The model predicts which elements, pseudo-elements and widths must
 * be observed, so a driver that reads nothing cannot pass. Histories reach
 * every adapter, normalization mode, viewport and container breakpoints,
 * both author placements, both nested-root kinds, focus-visible controls and
 * indent paragraphs.
 *
 * Limits: Chromium only; one viewport height; no hover, active or print
 * state; MUI's Emotion-generated native CSS and JavaScript theme options are
 * outside this stylesheet; layout, paint and font loading are judged only
 * through computed values. A deliberate output change needs a new baseline
 * commit.
 */
import { afterAll } from "vitest"
import { oracleProperty } from "@tanstack/oracles"
import { legacyStylesheet } from "../src/typography/css-optimizer"
import { codeAnchors } from "./code-font-inputs"
import { baselineCommit, loadBaseline } from "./css-lowering-baseline"
import * as current from "./css-lowering-current"
import { law, model, check } from "./css-lowering-check"
import {
  closeLoweringBrowser,
  compile,
  observeLowering,
} from "./css-lowering-driver"
import {
  extras,
  historyArbitrary,
  resolveFixture,
  tags,
  type Atom,
  type FixturePlan,
  type LoweringHistory,
  type Node,
} from "./css-lowering-fixture"
import type { LoweringModule } from "./css-lowering-baseline"

afterAll(closeLoweringBrowser)
// CSS_ORACLE_QUICK=1: an inner-loop smoke run; canonical evidence uses the full budget.
const quick = process.env.CSS_ORACLE_QUICK === `1`
const working = current as unknown as LoweringModule

async function run(
  plan: FixturePlan,
  observe: (checkpoint: string, value: unknown) => void,
  lower: (css: string) => string = (css) => css,
  split = false
) {
  type Compiled = {
    css?: string
    stylesheets?: { media?: string; css: string }[]
    error?: string
  }
  const compiled = await Promise.all(
    [loadBaseline(), Promise.resolve(working)].map(
      async (module): Promise<Compiled> => {
        try {
          return compile(await module, plan, codeAnchors)
        } catch (error) {
          return { error: String(error) }
        }
      }
    )
  )
  const [reference, production] = compiled
  if (reference.error !== undefined || production.error !== undefined) {
    observe(`refusal`, {
      reference: reference.error ?? null,
      production: production.error ?? null,
    })
    return
  }
  await observeLowering(
    plan,
    {
      reference: reference.css!,
      production:
        split && production.stylesheets
          ? production.stylesheets
          : lower(production.css!),
    },
    observe
  )
}

// Constructed documents. Each atom is written in the arbitrary's own indices.
const atomOf = (
  tag: (typeof tags)[number],
  fields: Partial<Omit<Atom, `tag` | `extras`>> & {
    extras?: (typeof extras)[number][]
  } = {}
): Atom => ({
  tag: tags.indexOf(tag),
  role: 0,
  size: 0,
  prefix: 0,
  responsiveSize: 1,
  weight: 0,
  tailwind: 0,
  tailwindPrefix: 0,
  slot: 0,
  type: 0,
  boundary: 0,
  ...fields,
  extras: (fields.extras ?? []).map((e) => extras.indexOf(e)),
})
const node = (atom: Atom, ...children: Node[]): Node => ({ atom, children })
const prose = node(
  atomOf(`div`, { extras: [`type-prose`] }),
  node(atomOf(`h2`)),
  node(atomOf(`p`)),
  node(atomOf(`p`), node(atomOf(`code`))),
  node(atomOf(`ul`), node(atomOf(`li`)), node(atomOf(`li`)))
)
const at = (h: LoweringHistory, patch: Partial<LoweringHistory>) => ({
  ...h,
  ...patch,
})
const withTree = (h: LoweringHistory, ...front: Node[]) =>
  at(h, { tree: [...front, ...h.tree].slice(0, 24) })

const constructed = [
  {
    name: `radix prepared css`,
    enters: [`adapter:radix`, `normalization:css`],
    build: (h: LoweringHistory) =>
      withTree(at(h, { adapter: `radix`, normalization: `css` }), prose),
  },
  {
    name: `base-ui prepared assets`,
    enters: [`adapter:base-ui`, `normalization:asset`],
    build: (h: LoweringHistory) =>
      at(h, { adapter: `base-ui`, normalization: `asset` }),
  },
  {
    name: `shadcn plain fonts`,
    enters: [`adapter:shadcn`, `normalization:none`],
    build: (h: LoweringHistory) =>
      at(h, { adapter: `shadcn`, normalization: `none` }),
  },
  {
    name: `mui prepared css`,
    enters: [`adapter:mui`, `normalization:css`],
    build: (h: LoweringHistory) =>
      at(h, { adapter: `mui`, normalization: `css` }),
  },
  {
    name: `viewport breakpoints`,
    enters: [`responsive:viewport`],
    build: (h: LoweringHistory) =>
      at(h, {
        container: false,
        breakpoints: [
          { minWidth: 700, size: 18, ratio: 210 },
          { minWidth: 1100, size: 20, ratio: 240 },
        ],
      }),
  },
  {
    name: `container breakpoints`,
    enters: [`responsive:container`],
    build: (h: LoweringHistory) =>
      at(h, {
        container: true,
        breakpoints: [{ minWidth: 900, size: 19, ratio: 220 }],
      }),
  },
  {
    // The root's own size: a stylesheet that loses weight yields to this rule.
    name: `author rule before the stylesheet`,
    enters: [`author:before`],
    build: (h: LoweringHistory) =>
      at(h, {
        author: [{ target: 0, form: 1, property: 0, placement: `before` }],
      }),
  },
  {
    name: `author rule after the stylesheet`,
    enters: [`author:after`],
    build: (h: LoweringHistory) =>
      withTree(
        at(h, {
          author: [{ target: 1, form: 3, property: 1, placement: `after` }],
        }),
        node(atomOf(`h3`, { role: 2, size: 5 }))
      ),
  },
  {
    name: `foreign nested root`,
    enters: [`boundary:foreign`],
    build: (h: LoweringHistory) =>
      withTree(
        h,
        node(
          atomOf(`div`, { boundary: 1 }),
          node(atomOf(`h1`)),
          node(atomOf(`p`, { role: 1, size: 3 }))
        )
      ),
  },
  {
    name: `same-theme nested root`,
    enters: [`boundary:same`],
    build: (h: LoweringHistory) =>
      withTree(h, node(atomOf(`div`, { boundary: 2 }), prose)),
  },
  // Legacy counterexamples (Linux Firefox and WebKit lanes, December 2): an
  // argument :scope is the nearest root, and a selector chain starts inside
  // the nested root. Code and Flex above the nested root must not count.
  {
    name: `strong and em inside a nested root inside code`,
    enters: [`boundary:same`],
    build: (h: LoweringHistory) =>
      withTree(
        h,
        node(
          atomOf(`div`, { role: 4 }),
          node(
            atomOf(`div`, { boundary: 2 }),
            node(atomOf(`div`), node(atomOf(`div`, { role: 5 }))),
            node(atomOf(`div`), node(atomOf(`div`, { role: 6 })))
          )
        )
      ),
  },
  {
    name: `flex heading inside a nested root inside flex`,
    enters: [`boundary:same`],
    build: (h: LoweringHistory) =>
      withTree(
        h,
        node(
          atomOf(`div`, { extras: [`rt-Flex`] }),
          node(
            atomOf(`div`, { boundary: 2 }),
            node(
              atomOf(`dd`, { extras: [`rt-Flex`] }),
              node(atomOf(`div`, { role: 2, extras: [`rt-variant-ghost`] }))
            )
          )
        )
      ),
  },
  {
    // Element 0 is the root, 1 the frame, 2 its input.
    name: `focused control input`,
    enters: [`focus:control`],
    build: (h: LoweringHistory) =>
      withTree(
        at(h, { focus: 2 }),
        node(
          atomOf(`div`, { extras: [`type-control-frame`] }),
          node(atomOf(`input`, { type: 1, extras: [`type-control-input`] }))
        )
      ),
  },
  {
    name: `indent paragraphs`,
    enters: [`paragraphs:indent`],
    build: (h: LoweringHistory) =>
      withTree(
        at(h, { indent: true }),
        node(
          atomOf(`div`, { extras: [`type-flow`] }),
          node(atomOf(`p`)),
          node(atomOf(`p`))
        )
      ),
  },
]
const states = [
  ...new Set(constructed.flatMap((c) => c.enters)),
  `adapter:shadcn`,
  `adapter:mui`,
]

// Reach is a predicate over the plan, so a driver cannot choose it.
function reached(plan: FixturePlan) {
  const h = plan.history
  const atoms = plan.elements.filter(
    (e) => e.key !== `root` && e.key !== `portal`
  )
  const focused = plan.elements.find((e) => e.key === plan.focus)
  const frame = plan.elements.find((e) =>
    e.children.some((c) => c.key === plan.focus)
  )
  return [
    `adapter:${h.adapter}`,
    `normalization:${h.normalization}`,
    ...(h.breakpoints.length
      ? [h.container ? `responsive:container` : `responsive:viewport`]
      : []),
    ...new Set(h.author.map((r) => `author:${r.placement}`)),
    ...(atoms.some(
      (e) =>
        `data-typography-scope` in e.attributes &&
        !e.classes.includes(h.className)
    )
      ? [`boundary:foreign`]
      : []),
    ...(atoms.some(
      (e) =>
        `data-typography-scope` in e.attributes &&
        e.classes.includes(h.className)
    )
      ? [`boundary:same`]
      : []),
    ...(focused?.tag === `input` &&
    focused.classes.includes(`type-control-input`) &&
    frame?.classes.includes(`type-control-frame`)
      ? [`focus:control`]
      : []),
    ...(h.indent ? [`paragraphs:indent`] : []),
  ]
}

oracleProperty<LoweringHistory, ReturnType<typeof model>, FixturePlan>({
  id: `css-lowering-equivalence`,
  owns: [
    `src/typography/stylesheet.ts`,
    `src/typography/stylesheet-groups.ts`,
    `src/typography/responsive-invariants.ts`,
    `src/typography/scope-styles.ts`,
    `src/typography/css-optimizer.ts`,
    `src/typography/typography.ts#Typography.toString`,
  ],
  law: {
    statement: `For every theme, adapter, document, focus, competing author rule and observed width, every standard computed property of every element and its ::before, ::after, ::marker and ::placeholder, and every documented public token on every element, equals its value under the reference compiler's CSS, with every number within 0.1px for lengths and 0.002 otherwise (text outside numbers exact).`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-30: computed values match within sub-pixel tolerance (“absolutely nobody will notice this -- oracle checks should round”). Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-29: the naive compiler (emitters at ${baselineCommit} plus the approved fixes in oracles/css-lowering-baseline-patches/) is the oracle for the optimized one; docs/HANDOFF-20261129.md: selector spelling, private variables and CSS organization are implementation choices; cascade order, specificity, nested roles and explicit overrides are preserved.`,
    limits: `Chromium only; hover, active and print states are not entered; MUI Emotion native CSS and JavaScript options are outside the stylesheet; layout and paint are judged only through computed values; an intended output change needs a new baseline commit.`,
  },
  histories: {
    arbitrary: historyArbitrary,
    states,
    runs: quick ? 4 : 25,
    fixedSeeds: [20261129],
    bases: quick ? 1 : 2,
    constructed,
  },
  resolve: resolveFixture,
  model,
  reached,
  driver: (plan, observe) => run(plan, observe),
  check,
  timeout: quick ? 120000 : 900000,
  calibrations: [
    {
      // Wrapping in a layer drops every rule below unlayered author CSS.
      name: `layered stylesheet loses to earlier author css`,
      law,
      difference: /font-size/,
      history: { constructed: `author rule before the stylesheet` },
      driver: (plan, observe) =>
        run(plan, observe, (css) => `@layer typography {\n${css}\n}`),
    },
    {
      name: `scope without its boundary`,
      law,
      history: { constructed: `foreign nested root` },
      driver: (plan, observe) =>
        run(plan, observe, (css) =>
          css.replaceAll(` to ([data-typography-scope])`, ``)
        ),
    },
    {
      name: `public rhythm token drifts`,
      law,
      difference: /--type-rhythm/,
      history: { constructed: `radix prepared css` },
      driver: (plan, observe) =>
        run(plan, observe, (css) =>
          css.replace(
            /--type-rhythm:\s*([\d.]+)px/,
            (_m, v) => `--type-rhythm:${Number(v) + 1}px`
          )
        ),
    },
  ],
})

// The same promise for the split output: every part linked in order with its
// media, as `<link rel="stylesheet" media>` elements, gives the reference's
// computed values at every width. Parts that do not match still load.
oracleProperty<LoweringHistory, ReturnType<typeof model>, FixturePlan>({
  id: `css-lowering-split-equivalence`,
  owns: [`src/typography/css-optimizer.ts#splitStylesheet`],
  law: {
    statement: `For every theme, adapter, document, focus, competing author rule and observed width, the packet's stylesheets, linked in order with their media, give every element and generated box the reference compiler's standard computed values and declared custom properties, with every number within 0.1px for lengths and 0.002 otherwise (text outside numbers exact).`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-30: computed values match within sub-pixel tolerance. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-30: split output by media for <link media> (“yeah <link media> is fine”); the naive compiler is the oracle for the optimized one.`,
    limits: `Chromium by default; every part is loaded before reading, so the transient while a lazily fetched part is in flight is not judged.`,
  },
  histories: {
    arbitrary: historyArbitrary,
    states,
    runs: quick ? 4 : 10,
    fixedSeeds: [20261130],
    bases: quick ? 1 : 1,
    constructed,
  },
  resolve: resolveFixture,
  model,
  reached,
  driver: (plan, observe) => run(plan, observe, undefined, true),
  check,
  timeout: quick ? 120000 : 900000,
  calibrations: [
    {
      // Linking the base part last lets every gated part lose to it. The
      // base part is the first unconditional one with style rules: fallback
      // @font-face registrations come before it and do not cascade.
      name: `base part linked last`,
      law,
      history: { constructed: `viewport breakpoints` },
      driver: async (plan, observe) => {
        const reference = compile(await loadBaseline(), plan, codeAnchors)
        const parts = compile(working, plan, codeAnchors).stylesheets!
        const base = parts.findIndex(
          (p) =>
            !p.media && /\{/.test(p.css.replace(/@font-face\s*\{[^}]*\}/g, ``))
        )
        await observeLowering(
          plan,
          {
            reference: reference.css,
            production: [...parts.filter((_, i) => i !== base), parts[base]],
          },
          observe
        )
      },
    },
  ],
})

// The legacy stylesheet for engines without @scope, checked in a modern
// engine (which applies none of @scope once it is gone): within one level of
// nesting and with competing author CSS placed before it, it gives the
// reference's computed values. Decision by Kyle Mathews (GitHub
// KyleAMathews), 2026-12-01: depth 1, limits stated; separate file loaded
// after a feature check (supportsCSSScope).
const legacyDomain = (h: LoweringHistory): LoweringHistory => {
  const nest = (nodes: Node[], foreign: boolean): Node[] =>
    nodes.map((n) => ({
      atom:
        foreign && n.atom.boundary === 2 ? { ...n.atom, boundary: 0 } : n.atom,
      children: nest(n.children, foreign || n.atom.boundary === 1),
    }))
  return {
    ...h,
    tree: nest(h.tree, false),
    author: h.author.filter((r) => r.placement === `before`),
  }
}
const legacyConstructed = constructed
  .filter((c) => !c.enters.includes(`author:after`))
  .map((c) => ({
    ...c,
    build: (h: LoweringHistory) => legacyDomain(c.build(h)),
  }))
oracleProperty<LoweringHistory, ReturnType<typeof model>, FixturePlan>({
  id: `css-lowering-legacy-equivalence`,
  owns: [`src/typography/css-optimizer.ts#legacyStylesheet`],
  law: {
    statement: `For every theme, adapter, document within one level of nested roots, focus, competing author rule placed before the stylesheet and observed width, the legacy (@scope-free) stylesheet gives every element and generated box the reference compiler's standard computed values and declared custom properties, with every number within 0.1px for lengths and 0.002 otherwise (text outside numbers exact).`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-01: a separate legacy stylesheet for engines without @scope, exact to one level of nesting with its limits stated, loaded after a feature check. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-29: the naive compiler is the oracle.`,
    limits: `Chromium with @scope removed by the transform, not an engine that lacks @scope; content of the theme inside a foreign root inside the theme loses its styles, and an equal-specificity author rule placed after the stylesheet wins where it loses to @scope (scope proximity), so both are outside the domain.`,
  },
  histories: {
    // In-domain histories map to themselves, so each is its own preimage.
    arbitrary: historyArbitrary.map(legacyDomain, (value) => {
      const h = value as LoweringHistory
      if (JSON.stringify(legacyDomain(h)) !== JSON.stringify(h))
        throw new Error(`outside the legacy domain`)
      return h
    }),
    states: states.filter((s) => s !== `author:after`),
    runs: quick ? 4 : 10,
    fixedSeeds: [20261201],
    bases: 1,
    constructed: legacyConstructed,
  },
  resolve: resolveFixture,
  model,
  reached: (plan: FixturePlan) =>
    reached(plan).filter((s) => s !== `author:after`),
  driver: (plan, observe) => run(plan, observe, legacyStylesheet),
  check,
  timeout: quick ? 120000 : 900000,
  calibrations: [
    {
      // Without its limit, a theme's rules reach into a nested foreign root.
      name: `legacy rules without the scope limit`,
      law,
      history: { constructed: `foreign nested root` },
      driver: (plan, observe) =>
        run(plan, observe, (css) =>
          legacyStylesheet(
            css.replace(/(@scope\s*\([^)]*\))\s*to\s*\([^)]*\)/g, `$1`)
          )
        ),
    },
  ],
})
