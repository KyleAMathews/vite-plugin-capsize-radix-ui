/**
 * A container's font-size override renders lists, paragraphs and code at the
 * inherited size, with paragraph geometry kept relative to it and no
 * compounding through nesting.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: prose sizing is
 * relative to the inherited size (em, calc on custom properties), so
 * `.toc { font-size: 85% }` reaches lists, paragraphs and code inside it as in
 * typography.js; the engine scales relative to the inherited size once per
 * role, not compound (a list inside a list inside the container is the same
 * size as the outer list); the prose law is restated as "keeps paragraph
 * geometry at the inherited size". Controls inside a resized container follow
 * it too. The enumeration names lists, paragraphs and code: headings keep
 * typography.js's absolute px, so a heading inside the container renders at
 * the same size as its sibling outside it.
 *
 * ```ts
 * <div class="typography"><div style="font-size:85%">
 *   <p>…<ul>…</ul></p>  // → the theme compiled at 85% of the body size
 * ```
 *
 * The law renders the contained document and, as its reference, the same
 * theme compiled at the inherited size without any container. Paragraph,
 * list, list item, nested list item, inline code, emphasis and block code
 * must read the reference's font size, line height, line-box geometry and
 * rhythm margins; the heading must not move. Inter and Work Sans (whose
 * normalization scale is not 1, exercising the reference-em division),
 * shrink and grow overrides, and a nested container apply once per container.
 * Relative values go through more calc() steps, and Firefox computes them in
 * float32 and app units (decision 2026-12-12, tradeoff 2): the allowances
 * cover the app-unit grid. The declaration handoff is the schema law's
 * (container-size-prose-reach).
 */
import fc from "fast-check"
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import type { Observation } from "@tanstack/oracles"
import {
  closeContainerSize,
  renderContainerSize,
  theme,
  type ContainerPlan,
  type ElementName,
  type Render,
} from "./container-size-receiving-driver"

afterAll(closeContainerSize)
const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: prose sizing becomes relative to the inherited size, so a container's font-size override reaches lists, paragraphs and code inside it, with no compounding through nesting; paragraph geometry is kept relative to the new size; controls follow too. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-18: headings and tables keep their fixed px sizes inside a resized container, and code blocks follow the container too — a pre placed directly in a resized container scales with it, once and without compounding, the same as inline code.`
const themeArbitrary = fc.record({
  size: fc.constantFrom(16, 18),
  leading: fc.constantFrom(1.25, 1.45),
  ratio: fc.constant(2),
  spacing: fc.constantFrom(0.5, 1),
  profile: fc.constantFrom(`compact` as const, `regular` as const),
  family: fc.constantFrom(`inter` as const, `work-sans` as const),
})
const arbitrary = fc.record({
  theme: themeArbitrary,
  override: fc.constantFrom(0.85, 1.25),
  nested: fc.boolean(),
})
const base: ContainerPlan = {
  theme: {
    size: 18,
    leading: 1.45,
    ratio: 2,
    spacing: 1,
    profile: `regular`,
    family: `inter`,
  },
  override: 0.85,
  nested: false,
}
const states = [`inter`, `work-sans`, `shrink`, `grow`, `nested`, `compact`]
const constructed: {
  name: string
  enters: string[]
  build: () => ContainerPlan
}[] = [
  {
    name: `the toc case`,
    enters: [`inter`, `shrink`],
    build: () => ({ ...base }),
  },
  {
    name: `nested containers`,
    enters: [`nested`, `shrink`],
    build: () => ({ ...base, nested: true }),
  },
  {
    name: `grow`,
    enters: [`grow`],
    build: () => ({ ...base, override: 1.25 }),
  },
  {
    name: `work sans at the inherited size`,
    enters: [`work-sans`, `compact`],
    build: () => ({
      theme: {
        ...base.theme,
        family: `work-sans`,
        profile: `compact`,
        leading: 1.25,
      },
      override: 0.85,
      nested: false,
    }),
  },
]
const sizeTolerance = 1 / 30
// Firefox computes the relative line through more float32/app-unit steps
// (the root's leading ratio over a quantized size, twice quantized on each
// side of the comparison); the allowance models that drift (decision
// 2026-12-12, tradeoff 2).
const lineTolerance = 1 / 15
// The list geometry accumulates per-element app-unit roundings across items,
// the nested list and their margins; the accumulated allowance matches the
// reference-composition law's (11/64px).
const geometryTolerance = 11 / 64
const law = `container overrides render at the inherited size`
type Outcome = { ok: boolean; errors: string[] } & Render
const get = (trace: readonly Observation[]) =>
  trace[0]?.value as Outcome | undefined
const near = (
  a: number | null | undefined,
  b: number | null | undefined,
  t: number
) =>
  a !== null && a !== undefined && b !== null && b !== undefined
    ? Math.abs(a - b) <= t
    : false
/** The nested-container plan's inherited size compounds once per container. */
const inherited = (h: ContainerPlan) =>
  h.theme.size * h.override ** (h.nested ? 2 : 1)
const model = (h: ContainerPlan) => inherited(h)
const names: ElementName[] = [
  `p`,
  `ul`,
  `li`,
  `nestedLi`,
  `code`,
  `strong`,
  `pre`,
]
/** Block roles carry baseline marks; inline roles compare their font only. */
const inlineNames: ElementName[] = [`code`, `strong`]
oracleProperty<ContainerPlan, number>({
  id: `container-size-receiving`,
  owns: [
    `src/typography/typography.ts#Typography.toJSON`,
    `src/typography/prose-styles.ts`,
    `src/typography/text-style.ts`,
    `src/typography/reference-layout.ts`,
    `src/typography/code-styles.ts`,
  ],
  law: {
    statement: `Inside one theme scope, a container's font-size override renders the paragraphs, lists (outer and nested), inline code, emphasis and block code inside it — a pre directly in the container included — with the font size, line height, line-box geometry and rhythm margins of the same theme compiled at the inherited size, once and without compounding; a list inside a list is the size of the outer list; a heading inside the container renders at its sibling's size, and the block code outside the container at the theme's size.`,
    authority,
    limits: `Inter and Work Sans with measured anchors, overrides 85% and 125%, one nesting level, one browser per run; font sizes 1/30px, geometry 0.1px. Container overrides outside the scope root do not reach the prose (the scope root pins the theme's normalized body size, as typography.js's body rule did); adapter-native size requests and the app spacing tokens keep their px.`,
  },
  histories: {
    arbitrary,
    runs: 12,
    fixedSeeds: [20261212],
    bases: 1,
    states,
    constructed,
  },
  model,
  reached: (h) => [
    h.theme.family ?? `inter`,
    h.override < 1 ? `shrink` : `grow`,
    ...(h.nested ? [`nested`] : []),
    ...(h.theme.profile === `compact` ? [`compact`] : []),
  ],
  driver: async (h, observe) =>
    observe(
      `mounted`,
      await renderContainerSize(
        h,
        theme(h.theme).toString({ scope: `.cs` }),
        theme(h.theme, inherited(h)).toString({ scope: `.cs` })
      )
    ),
  check: (h, trace, size) => {
    const o = get(trace),
      fail = (s: string) => violation(`mounted`, s, law)
    if (!o?.ok || !o.scenario || !o.reference)
      return fail(`receiving failed: ${JSON.stringify(o?.errors)}`)
    const s = o.scenario,
      r = o.reference
    for (const name of names) {
      const a = s[name],
        b = r[name]
      if (!a || !b) return fail(`${name} missing`)
      if (!near(a.fontSize, b.fontSize, sizeTolerance))
        return fail(
          `${name} font size ${a.fontSize?.toFixed(3)} at the ${h.override} container, expected the ${size.toFixed(3)} theme's ${b.fontSize?.toFixed(3)}`
        )
      // The line height crosses one more calc step (the root's leading ratio
      // over the inherited em), so Firefox's float32 app-unit rounding gets
      // one more app unit than the font size (decision 2026-12-12, tradeoff 2).
      if (!near(a.lineHeight, b.lineHeight, lineTolerance))
        return fail(
          `${name} line height ${a.lineHeight?.toFixed(3)}, expected ${b.lineHeight?.toFixed(3)}`
        )
      if (inlineNames.includes(name)) continue
      for (const key of [
        `first`,
        `last`,
        `height`,
        `paddingTop`,
        `paddingBottom`,
      ] as const)
        if (!near(a[key], b[key], geometryTolerance))
          return fail(
            `${name} ${key} ${a[key]?.toFixed?.(3)} at the inherited size, expected ${b[key]?.toFixed?.(3)}`
          )
    }
    // No compounding: the nested list is the outer list's size.
    if (!near(s.nestedLi.fontSize, s.li.fontSize, 1 / 60))
      return fail(
        `a list inside a list inside the container is ${s.nestedLi.fontSize?.toFixed(3)} against the outer list's ${s.li.fontSize?.toFixed(3)}`
      )
    // Rhythm margins follow the inherited size.
    for (const [name, key] of [
      [`p`, `marginBottom`],
      [`li`, `marginBottom`],
      [`ul`, `marginTop`],
    ] as const)
      if (!near(s[name][key], r[name][key], sizeTolerance))
        return fail(
          `${name} ${key} ${s[name][key]?.toFixed(3)} at the inherited size, expected ${r[name][key]?.toFixed(3)}`
        )
    if (o.gap && !near(o.gap.scenario, o.gap.reference, geometryTolerance))
      return fail(
        `the paragraph→list gap is ${o.gap.scenario.toFixed(3)} at the inherited size, expected ${o.gap.reference.toFixed(3)}`
      )
    // The pre outside the container stays at the theme's size.
    if (!near(s.preRoot.fontSize, r.pre.fontSize, 1 / 60))
      return fail(
        `the block code outside the container is ${s.preRoot.fontSize?.toFixed(3)}, expected the theme's ${r.pre.fontSize?.toFixed(3)}`
      )
    // Headings keep their px: the contained heading is its sibling's size.
    if (!near(s.h1.fontSize, s.outsideH1.fontSize, 1 / 60))
      return fail(
        `the heading inside the container is ${s.h1.fontSize?.toFixed(3)} against its sibling's ${s.outsideH1.fontSize?.toFixed(3)}`
      )
    // The override reaches the prose: the contained paragraph moves with the
    // override against the one outside it.
    if (!((s.p.fontSize - s.outside.fontSize) * (h.override - 1) > 0))
      return fail(
        `the container's paragraph ${s.p.fontSize?.toFixed(3)} did not follow the ${h.override} override against ${s.outside.fontSize?.toFixed(3)}`
      )
    return pass
  },
  timeout: 180000,
  calibrations: [
    {
      name: `a px pin inside the container`,
      law,
      history: { constructed: `the toc case` },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = structuredClone(e.value) as Outcome
          for (const name of [`ul`, `li`, `nestedLi`, `code`, `pre`]) {
            const b = o.scenario![name]
            b.fontSize = o.scenario!.outside.fontSize
            if (b.first !== null) b.first += 2
          }
          return { ...e, value: o }
        }),
    },
  ],
})
