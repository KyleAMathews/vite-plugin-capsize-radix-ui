/**
 * The public stylesheet preserves typography.js's prose spacing relationships
 * inside the .typography scope (decision by Kyle Mathews, 2026-12-12: the
 * subtree class is .typography, no global mode). This oracle owns the facade and its prose compiler at
 * toJSON(), including Markdown list paragraphs and the table border allowance.
 *
 * ```ts
 * new Typography().toJSON() // → reference boxes separated by one body rhythm
 * new Typography({blockMarginBottom: .5}).toJSON()
 * // → list items and nested list gaps use half the chosen block spacing
 * // → final list/quote children contribute no trailing margin
 * ```
 * A paragraph inside a list item must not introduce another full block gap.
 * The block spacing is authored independently of the line height; indentation
 * and table cell padding still follow the body rhythm when block spacing is 0.
 * The typography.js createStyles source supplies the reset, half-spacing,
 * final-child, emphasis, rule, table and abbreviation relationships. Decision
 * by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: carry those tested details
 * into the new compiler. Normalized containers reserve the profile once;
 * managed outer margins consume that reserve. Nested list/quote paragraphs
 * retain edge metadata so trimming reaches the outer lines. Automatic code
 * sizing and separate block controls belong to code-rendering.oracle.test.ts.
 *
 * For every ready finite theme, the emitted prose declarations preserve those
 * rhythm relationships within the requested scope, for both CSS adapters.
 * A source-derived declaration table predicts the handoff independently of
 * production. Native component roots are excluded from semantic resets and
 * receive their adapter relationships. Histories vary rhythm, block spacing, normal reference results,
 * adapter, scope and bold weight, with constructed zero and fractional cases.
 * The driver records the public stylesheet and errors. This schema oracle
 * does not establish browser margin collapse, text-box propagation, paint or
 * universal glyph safety; a separate receiving harness measures real DOM flow.
 * General spacing uses normalized body size independently of leading; list and
 * quote insets use 1.5 body sizes, tables 1 inline and .75 vertically.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23.
 *
 * Restated by decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12
 * (relative prose sizing): the body-role block rules carry the rhythm as em of
 * the inherited size over the face's normalization scale, so a container's
 * font-size override reaches lists, paragraphs and code with no compounding;
 * the paragraph rule pins no font-size or line-height (the scope root's
 * unitless leading rules them), and headings and tables keep their px. The
 * rendered geometry at the inherited size is the container-size laws'.
 */
import fc from "fast-check"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { Typography } from "../src/typography/typography"
import { snapFontSize } from "../src/typography/font-size-grid"
import { literalSize } from "./font-size-grid-model"

const arbitrary = fc.record({
  size: fc.double({ min: 10, max: 24, noNaN: true }),
  leading: fc.double({ min: 1, max: 2, noNaN: true }),
  spacing: fc.double({ min: 0, max: 2, noNaN: true }),
  normal: fc.boolean(),
  scope: fc.constantFrom(`.typography`, `#article`),
  adapter: fc.constantFrom(`css` as const, `radix` as const),
  bold: fc.constantFrom(600, 700),
})
type History = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never

// Content lists only: widget lists (MUI's List and the ARIA widget roles) and
// their items take no prose list layout. Decision by Kyle Mathews (GitHub
// KyleAMathews), 2026-12-14: prose layout is for content lists, not widgets.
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
// Values are numeric CSS pixels, literal CSS keywords, or the relative em
// forms (decision 2026-12-12), from the original createStyles contract. Keep
// rhythm and block spacing as separate inputs.
function model(h: History) {
  const rhythm = h.size,
    gap = rhythm * h.spacing
  // The reference em carries the authored-over-rendered factor (the root's
  // rendered size is its snapped literal), so the em rhythm keeps the theme's
  // authored geometry (decision 2026-12-12).
  const ref = `calc(${h.size / snapFontSize(h.size)} * 1em / var(--type-font-scale, 1))`,
    gapEm = `calc(${h.spacing} * ${ref})`,
    halfEm = `calc(${h.spacing / 2} * ${ref})`,
    indentEm = `calc(1.5 * ${ref})`
  return {
    // Headings and tables keep their px (the 2026-12-12 decision names lists,
    // paragraphs and code).
    [`:where(h1, h2, h3, h4, h5, h6, hgroup, table, fieldset, form, noscript, iframe, img):where(:not(.rt-Text):not(.rt-Heading):not(.MuiTypography-root))${list}`]:
      {
        "margin-inline": `0`,
        "margin-block-start": `0`,
        "margin-block-end": gap,
        padding: `0`,
      },
    [`:where(ul, ol, dl, dd, p, figure, pre, blockquote, address):where(:not(.rt-Text):not(.rt-Heading):not(.MuiTypography-root))${list}`]:
      {
        "margin-inline": `0`,
        "margin-block-start": `0`,
        "margin-block-end": gapEm,
        padding: `0`,
      },
    [`:where(ul, ol)${list}`]: {
      "margin-inline-start": indentEm,
      "list-style-position": `outside`,
      "list-style-image": `none`,
      "text-box": `trim-both ex alphabetic`,
    },
    [`li${widgetItem}`]: {
      "margin-block-start": `0`,
      "margin-block-end": halfEm,
      padding: `0`,
    },
    [`:where(li + li)${widgetItem}`]: { "margin-block-start": `0` },
    [`li${widgetItem} > :where(ul, ol)`]: {
      "margin-block-start": halfEm,
      "margin-block-end": halfEm,
      "padding-block": `0`,
      "text-box-trim": `none`,
      "text-box-edge": `ex alphabetic`,
    },
    ":where(li, blockquote, dd) p": {
      "padding-block": `0`,
      "text-box-trim": `none`,
      "text-box-edge": `ex alphabetic`,
    },
    [`li${widgetItem} > p`]: { "margin-block-end": halfEm },
    [`:where(blockquote, li${widgetItem}, dd, figure) :last-child`]: {
      "margin-block-end": `0`,
    },
    [`li${widgetItem}:last-child`]: { "margin-block-end": `0` },
    [`li${widgetItem}::marker`]: { "line-height": `0` },
    ":where(strong, b, dt, th)": { "font-weight": String(h.bold) },
    blockquote: {
      "margin-inline": indentEm,
      "text-box": `trim-both ex alphabetic`,
    },
    img: { "max-width": `100%`, height: `auto` },
    hr: {
      border: `0`,
      height: `1px`,
      background: `rgba(0, 0, 0, 0.2)`,
      "margin-block-end": `calc(${h.spacing} * ${ref} - 1px)`,
    },
    table: {
      "border-collapse": `collapse`,
      width: `100%`,
      "font-size": literalSize(h.size),
      "line-height": h.size * h.leading,
    },
    ":where(td, th)": {
      "text-align": `start`,
      "font-variant-numeric": `tabular-nums`,
      "padding-inline": rhythm,
      "padding-block-start": 0.75 * rhythm,
      "padding-block-end": 0.75 * rhythm - 1,
      "border-block-end": `1px solid rgba(0, 0, 0, 0.12)`,
    },
    ":where(th, td):first-child": { "padding-inline-start": `0` },
    ":where(th, td):last-child": { "padding-inline-end": `0` },
    ":where(abbr, acronym)": {
      "text-decoration": `underline dotted`,
      cursor: `help`,
    },
    ":where(sub, sup)": {
      "font-size": `75%`,
      "line-height": `0`,
      position: `relative`,
      "vertical-align": `baseline`,
    },
    sub: { bottom: `-0.25em` },
    sup: { top: `-0.5em` },
  } satisfies Record<string, Record<string, string | number>>
}

oracleProperty({
  id: `typography-prose-relationships`,
  owns: [`src/typography/typography.ts`, `src/typography/prose-styles.ts`],
  law: {
    statement: `For every ready finite theme, scoped prose preserves the adopted typography.js block, nested-list, final-child, inline and table spacing relationships without changing the requested line height; body-role blocks carry the rhythm relative to the inherited size, so a container's font-size override reaches lists, paragraphs and code with no compounding, and headings and tables keep their px.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: general spacing rhythm is normalized body font size, independent of line height; list/quote insets use 1.5 rhythms and table padding uses 1 rhythm inline and .75 vertically. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: copy the tested typography.js generated prose CSS details. Source: https://github.com/KyleAMathews/typography.js/blob/master/packages/typography/src/utils/createStyles.js. Automatic inline matching supersedes fixed code percentages by decision on 2026-11-21. Restated by decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the px rhythm becomes em of the inherited size over the face's normalization scale; the prose law reads "keeps paragraph geometry at the inherited size".`,
    limits: `Declaration handoff for finite sizes 10–24, leading 1–2 and block multipliers 0–2. Browser flow, margin collapse, text-box propagation, heading scale compatibility and glyph paint require separate observations. No global normalize.css reset or legacy override hooks.`,
  },
  histories: {
    arbitrary,
    runs: 100,
    fixedSeeds: [20261121],
    bases: 1,
    states: [`zero`, `fractional`, `normal`, `numeric`, `css`, `radix`],
    constructed: [
      {
        name: `zero block spacing`,
        enters: [`zero`, `css`, `numeric`],
        build: (h: History): History => ({
          ...h,
          spacing: 0,
          adapter: `css`,
          normal: false,
        }),
      },
      {
        name: `fractional normal spacing`,
        enters: [`fractional`, `radix`, `normal`],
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
    ...(h.spacing === 0 ? [`zero`] : []),
    ...(h.spacing > 0 && h.spacing < 1 ? [`fractional`] : []),
  ],
  driver: (h, observe) => {
    try {
      const options = {
        baseFontSize: `${h.size}px` as const,
        baseLineHeight: h.normal ? (`normal` as const) : h.leading,
        blockMarginBottom: h.spacing,
        boldWeight: h.bold,
      }
      const t = new Typography(options)
      const reference = {
        family: `Inter`,
        context: `prose oracle`,
        lineHeights: Object.fromEntries(
          t.getReferenceSizes().map((size) => [String(size), size * h.leading])
        ),
      }
      observe(`stylesheet`, {
        ok: true,
        json: new Typography(options, { reference }).toJSON({
          scope: h.scope,
          adapter: h.adapter,
        }),
      })
    } catch (error) {
      observe(`stylesheet`, { ok: false, error })
    }
  },
  check: (h, trace, expected) => {
    const o = trace.find((item) => item.checkpoint === `stylesheet`)?.value as
      | { ok: boolean; json: Record<string, Record<string, string>> }
      | undefined
    const fail = (message: string) =>
      violation(`stylesheet`, message, `prose relationships`)
    if (!o?.ok) return fail(`valid prose generation failed`)
    // The scope root is the flow root; its own rule weighs nothing.
    const prose = `:where(${h.scope})`
    for (const [key, value] of Object.entries({
      "overflow-wrap": `break-word`,
      "font-kerning": `normal`,
      "font-variant-ligatures": `common-ligatures contextual`,
    }))
      if (o.json[prose]?.[key] !== value)
        return fail(`prose root ${key} differs`)
    // Element rules weigh only their own selector: the flow prefix is in
    // :where() (2026-12-12), so their keys carry it that way.
    const flow = `:where(${h.scope})`
    const paragraph =
      o.json[`${flow} p:where(:not(.rt-Text):not(.MuiTypography-root))`]
    if (!paragraph) return fail(`missing semantic paragraph receiving packet`)
    // Restated (decision 2026-12-12): the paragraph pins no font-size; its
    // line is the root's leading ratio over the inherited em, so it scales
    // with a container.
    const expectedLine = `round(nearest, calc(${String(Number(((h.size * h.leading) / snapFontSize(h.size)).toPrecision(12)))} * 1em), 0.015625px)`
    if (paragraph[`line-height`] !== expectedLine)
      return fail(`the paragraph line is ${paragraph[`line-height`]}`)
    const root = o.json[h.scope]
    // The ratio runs over the root's rendered (snapped) size; the driver's
    // reference table carries the authored leading in every state.
    const expectedRatio =
      (h.size * h.leading) / Number.parseFloat(root?.[`font-size`] ?? `NaN`)
    if (
      root?.[`line-height`] === undefined ||
      Math.abs(Number.parseFloat(root[`line-height`]) - expectedRatio) > 1e-9 ||
      /px$/.test(root[`line-height`])
    )
      return fail(`the scope root's unitless leading is not the theme's ratio`)
    for (const suffix of [`:where(ul, ol)${list}`, `blockquote`])
      for (const key of [
        `font-size`,
        `font-size-adjust`,
        `line-height`,
        `text-box`,
        `padding-block-start`,
        `padding-block-end`,
        `font-family`,
        `font-weight`,
      ])
        if (o.json[`${flow} ${suffix}`]?.[key] !== paragraph?.[key])
          return fail(`${suffix} loses paragraph geometry ${key}`)
    for (const [suffix, declarations] of Object.entries(expected)) {
      const selector = `:where(${h.scope}) ${suffix}`,
        style = o.json[selector]
      if (!style) return fail(`missing ${selector}`)
      for (const [key, value] of Object.entries(declarations)) {
        const got = style[key]
        if (
          typeof value === `number`
            ? !(
                got?.endsWith(`px`) &&
                Math.abs(Number.parseFloat(got) - value) < 1e-8
              )
            : got !== value
        )
          return fail(`${selector}: ${key} is ${got}, expected ${value}`)
      }
    }
    return pass
  },
  calibrations: [
    {
      name: `lose final-child cleanup`,
      law: `prose relationships`,
      history: { constructed: `fractional normal spacing` },
      corrupt: (trace) =>
        trace.map((item) => {
          const o = item.value as {
            ok: boolean
            json: Record<string, Record<string, string>>
          }
          return {
            ...item,
            value: {
              ...o,
              json: {
                ...o.json,
                [`:where(#article) li${widgetItem}:last-child`]: {},
                [`:where(.typography) li${widgetItem}:last-child`]: {},
              },
            },
          }
        }),
    },
  ],
})
