/**
 * Container overrides reach lists, paragraphs and code, with no compounding.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: prose sizes and
 * metrics become relative to the inherited size (em, calc on custom
 * properties), so a container's font-size override such as
 * `.toc { font-size: 85% }` reaches lists, paragraphs and code inside it, with
 * paragraph geometry kept relative to the new size; the engine scales relative
 * to the inherited size once per role, not compound; the prose law is restated
 * from "repeats the paragraph's px values" to "keeps paragraph geometry at the
 * inherited size". Controls inside a resized container follow it too. The
 * proposal's enumeration names lists, paragraphs and code: headings and tables
 * keep typography.js's absolute px, as do the app spacing tokens and explicit
 * native size requests.
 *
 * ```ts
 * new Typography({ baseFontSize: "18px" }).toJSON()
 * // → the paragraph rule pins no font-size or line-height; it declares the
 * //   registered inherited reference (`--type-reference-size: 1em`), em-based
 * //   reference line-box halves, and registered em code sizes
 * // → the list and blockquote rules repeat the paragraph's geometry, with em
 * //   rhythm margins; a nested list repeats no ratio (no compounding)
 * // → headings and tables keep their px; the scope root keeps its px base
 * ```
 *
 * The mechanism makes compounding structurally impossible: body-role elements
 * inherit their size, and ratio-bearing lengths are registered `<length>`
 * properties whose em resolves once at the role boundary and inherits
 * resolved. Repeated code nesting applying matching once stays (its own law).
 * This schema oracle owns the declaration handoff; the rendered geometry at
 * the inherited size is the receiving law's (container-size-receiving).
 */
import fc from "fast-check"
import inter from "@capsizecss/metrics/inter/regular"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { Typography } from "../src/typography/typography"
import { snapFontSize } from "../src/typography/font-size-grid"
import { codeAnchors } from "./code-font-inputs"

const arbitrary = fc.record({
  size: fc.double({ min: 12, max: 22, noNaN: true }),
  leading: fc.double({ min: 1.1, max: 1.8, noNaN: true }),
  spacing: fc.double({ min: 0.4, max: 1.5, noNaN: true }),
  normal: fc.boolean(),
  scope: fc.constantFrom(`.typography`, `#article`),
  adapter: fc.constantFrom(`css` as const, `radix` as const),
  bold: fc.constantFrom(600, 700),
})
type History = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never

const widget = `:is(ul, ol):is(${[
    `.MuiList-root`,
    ...[
      `menu`,
      `menubar`,
      `listbox`,
      `tree`,
      `tablist`,
      `radiogroup`,
      `grid`,
      `toolbar`,
    ].map((r) => `[role="${r}"]`),
  ].join(`, `)})`,
  list = `:where(:not(${widget}))`,
  widgetItem = `:where(:not(${widget} > *))`

// The relative forms the engine emits (decision 2026-12-12). The reference em
// divides the element's physical em by its face's normalization scale, as the
// control label's packet does, because the authored rhythm is in
// reference-size units; it also carries the authored-over-rendered factor, so
// the em geometry keeps the theme's authored values over the root's snapped
// rendered size.
function referenceEmOf(size: number) {
  return `calc(${size / snapFontSize(size)} * 1em / var(--type-font-scale, 1))`
}
/** The role's reference line for a leading setting, as a ratio of its size. */
function leadingRatio(size: number, leading: number | `normal`) {
  const line =
    leading === `normal`
      ? size *
        ((inter.ascent - inter.descent + inter.lineGap) / inter.unitsPerEm)
      : size * leading
  return line / size
}

/** The expected paragraph geometry at the inherited size. */
function model(h: History) {
  const ref = referenceEmOf(h.size),
    capRatio = `${inter.capHeight / inter.unitsPerEm}`,
    capRef = `calc(${capRatio} * ${ref})`,
    factor = `${h.size / snapFontSize(h.size)}`,
    // The scope root's leading ratio runs over its rendered (snapped) size,
    // and the element's used line is that ratio over the inherited em
    // (decision 2026-12-17).
    lineRatio = plain(
      (h.size * leadingRatio(h.size, h.normal ? `normal` : h.leading)) /
        snapFontSize(h.size)
    ),
    line = `calc(${lineRatio} * 1em)`
  return {
    paragraph: {
      "font-size": undefined,
      // The role's line is the root's leading ratio over the inherited em:
      // it scales with the container and lays out as one resolved length.
      "line-height": line,
      "--type-reference-size": ref,
      // Block code reads the surrounding role's reference through this
      // separate registered length, so a host's own --type-reference-size on
      // the block element itself cannot stand in for the prose's.
      "--type-prose-reference": ref,
      "text-box": `trim-both ex alphabetic`,
      "padding-block-start": `var(--type-flow-pad-start, calc(var(--type-profile-above) * ${capRef} + var(--type-profile-bleed) - 1ex))`,
      "padding-block-end": `var(--type-flow-pad-end, calc(var(--type-profile-below) * ${capRef} + var(--type-profile-bleed)))`,
      "--type-line-start": `calc((${line} + ${capRef}) / 2)`,
      "--type-line-end": `calc((${line} - ${capRef}) / 2)`,
      "--type-before-offset": `calc((${line} + ${capRef}) / 2 - max(1ex, var(--type-profile-above) * ${capRef} + var(--type-profile-bleed)))`,
      "--type-after-offset": `calc((${line} - ${capRef}) / 2 - var(--type-profile-below) * ${capRef} - var(--type-profile-bleed))`,
      "--type-code-normal-size": `calc(${factor} * 1em * var(--type-sub-code-normal-ratio))`,
      "--type-code-bold-size": `calc(${factor} * 1em * var(--type-sub-code-bold-ratio))`,
      "--type-code-source-line-height": `calc(${leadingRatio(
        h.size,
        h.normal ? `normal` : h.leading
      )} * ${ref})`,
    },
    /** The body-role blocks whose spacing follows the inherited size. */
    blockGap: `calc(${h.spacing} * ${ref})`,
    listIndent: `calc(1.5 * ${ref})`,
    halfGap: `calc(${h.spacing / 2} * ${ref})`,
    hrGap: `calc(${h.spacing} * ${ref} - 1px)`,
    /** Headings keep their px shorthand (decision 2026-12-12). */
    headingMargin: `0 ${h.size * h.spacing}px`,
  }
}
/** The engine's 12-significant-digit plain number, as rootLeading writes it. */
function plain(n: number) {
  return String(Number(n.toPrecision(12)))
}
type Model = ReturnType<typeof model>

oracleProperty<History, Model>({
  id: `container-size-prose-reach`,
  owns: [
    `src/typography/typography.ts#Typography.toJSON`,
    `src/typography/prose-styles.ts`,
    `src/typography/text-style.ts`,
    `src/typography/reference-layout.ts`,
    `src/typography/code-styles.ts`,
  ],
  law: {
    statement: `For every ready finite theme, the prose element rules pin no absolute font-size on body-role blocks: paragraphs, lists and blockquotes declare the registered inherited reference size, the leading as em of the inherited size, em-based reference line-box halves and reserves, and registered em code sizes; the list and blockquote rules repeat the paragraph's geometry with em rhythm margins, nested lists repeat no ratio; headings and tables keep their px and the scope root keeps its px base.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: prose sizing becomes relative to the inherited size so a container's font-size override reaches lists, paragraphs and code inside it, with no compounding through nesting; the prose law is restated as "keeps paragraph geometry at the inherited size". The registered-length mechanism follows the flow report: px tokens become em ratios against a registered inherited size. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-18: headings and tables keep their fixed px sizes inside a resized container.`,
    limits: `Declaration handoff for finite sizes 12–22, leading 1.1–1.8 and block multipliers {0.5, 0.8, 1, 1.5}, css and radix adapters. Rendered geometry at the inherited size, browser calc rounding, controls and adapter-native size requests are other laws or recorded scopes.`,
  },
  histories: {
    arbitrary,
    runs: 60,
    fixedSeeds: [20261212],
    bases: 1,
    states: [`zero-and-fractional`, `normal`, `numeric`, `css`, `radix`],
    constructed: [
      {
        name: `the toc case`,
        enters: [`css`, `numeric`],
        build: (h: History): History => ({
          ...h,
          size: 18,
          leading: 1.45,
          spacing: 1,
          normal: false,
          adapter: `css`,
          scope: `.typography`,
        }),
      },
      {
        name: `fractional normal spacing`,
        enters: [`normal`, `radix`, `zero-and-fractional`],
        build: (h: History): History => ({
          ...h,
          size: 18.5,
          leading: 1.3,
          spacing: 0.75,
          adapter: `radix`,
          normal: true,
        }),
      },
    ],
  },
  model,
  reached: (h) => [
    h.adapter,
    h.normal ? `normal` : `numeric`,
    ...(h.spacing < 1 ? [`zero-and-fractional`] : []),
  ],
  driver: (h, observe) => {
    try {
      const options = {
        baseFontSize: `${h.size}px` as const,
        baseLineHeight: h.normal ? (`normal` as const) : h.leading,
        blockMarginBottom: h.spacing,
        boldWeight: h.bold,
      }
      const reference = {
        family: `Inter`,
        context: `container-size oracle`,
        lineHeights: Object.fromEntries(
          new Typography(options)
            .getReferenceSizes()
            .map((size) => [
              String(size),
              size *
                (h.normal
                  ? (inter.ascent - inter.descent + inter.lineGap) /
                    inter.unitsPerEm
                  : h.leading),
            ])
        ),
      }
      observe(`stylesheet`, {
        ok: true,
        json: new Typography(options, { reference, fonts: codeAnchors }).toJSON(
          {
            scope: h.scope,
            adapter: h.adapter,
          }
        ),
      })
    } catch (error) {
      observe(`stylesheet`, { ok: false, error })
    }
  },
  check: (h, trace, m) => {
    const o = trace.find((item) => item.checkpoint === `stylesheet`)?.value as
      | { ok: boolean; json: Record<string, Record<string, string>> }
      | undefined
    const fail = (message: string) =>
      violation(`stylesheet`, message, `container overrides reach prose`)
    if (!o?.ok) return fail(`valid generation failed`)
    const json = o.json,
      flow = `:where(${h.scope})`
    const paragraph =
      json[`${flow} p:where(:not(.rt-Text):not(.MuiTypography-root))`]
    if (!paragraph) return fail(`missing paragraph rule`)
    for (const [key, value] of Object.entries(m.paragraph))
      if (paragraph[key] !== value)
        return fail(
          `paragraph ${key} is ${String(paragraph[key])}, expected ${String(value)}`
        )
    // The restated prose law: the list and blockquote rules keep the
    // paragraph's geometry at the inherited size, with em rhythm spacing.
    const geometry = [
      `line-height`,
      `--type-prose-reference`,
      `text-box`,
      `padding-block-start`,
      `padding-block-end`,
      `font-family`,
      `font-weight`,
      `--type-reference-size`,
      `--type-line-start`,
      `--type-line-end`,
      `--type-code-normal-size`,
      `--type-code-source-line-height`,
    ]
    for (const [suffix, extra] of [
      [`:where(ul, ol)${list}`, { "margin-inline-start": m.listIndent }],
      [`blockquote`, { "margin-inline": m.listIndent }],
    ] as const) {
      const rule = json[`${flow} ${suffix}`]
      if (!rule) return fail(`missing ${suffix}`)
      if (rule[`font-size`] !== undefined)
        return fail(
          `${suffix} pins an absolute size; the container cannot reach it`
        )
      for (const key of geometry)
        if (rule[key] !== paragraph[key])
          return fail(`${suffix} loses paragraph geometry ${key}`)
      for (const [key, value] of Object.entries(extra))
        if (rule[key] !== value)
          return fail(`${suffix} ${key} is ${rule[key]}, expected ${value}`)
    }
    // Em rhythm margins; no compounding: the nested list repeats no ratio.
    const bodyRule =
      json[
        `${flow} :where(ul, ol, dl, dd, p, figure, pre, blockquote, address):where(:not(.rt-Text):not(.rt-Heading):not(.MuiTypography-root))${list}`
      ]
    if (!bodyRule) return fail(`missing body block margin rule`)
    if (bodyRule[`margin-block-end`] !== m.blockGap)
      return fail(`body block gap is ${bodyRule[`margin-block-end`]}`)
    const li = json[`${flow} li${widgetItem}`]
    if (!li || li[`margin-block-end`] !== m.halfGap)
      return fail(`list item end margin is ${li?.[`margin-block-end`]}`)
    const nested = json[`${flow} li${widgetItem} > :where(ul, ol)`]
    if (!nested) return fail(`missing nested list rule`)
    if (nested[`margin-block-start`] !== m.halfGap)
      return fail(`nested list start margin is ${nested[`margin-block-start`]}`)
    if (nested[`font-size`] !== undefined)
      return fail(`nested list pins a font-size; it would compound`)
    const hr = json[`${flow} hr`]
    if (!hr || hr[`margin-block-end`] !== m.hrGap)
      return fail(`hr end margin is ${hr?.[`margin-block-end`]}`)
    // Headings and tables keep typography.js's absolute px; the root keeps
    // its px base (the approved enumeration names lists, paragraphs, code).
    const heading =
      json[`${flow} h1:where(:not(.rt-Heading):not(.MuiTypography-root))`]
    if (
      !heading?.[`font-size`] ||
      heading[`font-size`].includes(`1em`) ||
      !heading[`--type-reference-size`]?.endsWith(`px`)
    )
      return fail(
        `heading font-size is ${heading?.[`font-size`]} over reference ${heading?.[`--type-reference-size`]}`
      )
    if (heading[`margin-block`] !== m.headingMargin)
      return fail(`heading end margin is ${heading[`margin-block`]}`)
    const table = json[`${flow} table`]
    if (
      !table?.[`font-size`] ||
      table[`font-size`].includes(`1em`) ||
      !table[`--type-reference-size`]?.endsWith(`px`)
    )
      return fail(
        `table font-size is ${table?.[`font-size`]} over reference ${table?.[`--type-reference-size`]}`
      )
    if (!paragraphIsRegistered(json))
      return fail(`the inherited reference size is not a registered length`)
    const root = json[h.scope]
    if (
      !root?.[`font-size`] ||
      root[`font-size`].includes(`1em`) ||
      !root[`--type-reference-size`]?.endsWith(`px`)
    )
      return fail(`the scope root's px base is gone`)
    return pass
  },
  calibrations: [
    {
      name: `re-pin the list's absolute size`,
      law: `container overrides reach prose`,
      history: { constructed: `the toc case` },
      corrupt: (trace) =>
        trace.map((item) => {
          const o = structuredClone(item.value) as {
            ok: boolean
            json: Record<string, Record<string, string>>
          }
          for (const scope of [`.typography`, `#article`])
            o.json[`:where(${scope}) :where(ul, ol)${list}`] = {
              ...o.json[`:where(${scope}) :where(ul, ol)${list}`],
              "font-size": `18.9px`,
              "line-height": `26.1px`,
            }
          return { ...item, value: o }
        }),
    },
  ],
})

function paragraphIsRegistered(json: Record<string, Record<string, string>>) {
  const registration = json[`@property --type-reference-size`]
  return (
    registration?.[`syntax`] === `"<length>"` &&
    registration[`inherits`] === `true` &&
    registration[`initial-value`] !== undefined
  )
}
