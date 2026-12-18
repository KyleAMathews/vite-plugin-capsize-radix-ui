/**
 * Author margins mean what they did in typography.js: the space between the
 * blocks' line boxes.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-16: flow blocks are
 * reference line boxes, with the engine's offsets in their padding; an author
 * margin, top or bottom, any value including 0, is space between line boxes,
 * as in typography.js; flow blocks at tight leading may let their ink overflow
 * the box, and standalone text keeps its protected box. This supersedes the
 * 2026-12-13 per-pair keyed offsets, the end-only author-margin rule and the
 * "top margins are plain CSS" rule. Also 2026-12-16: `:empty` paragraphs and
 * paragraphs whose only child is media drop the text padding; the last child
 * of a list item has no end margin, as typography.js's `li *:last-child`; the
 * scope root's line height is the theme's unitless ratio.
 *
 * ```ts
 * <p style="margin-bottom:6px">…</p><p>…</p> // → 6px between line boxes
 * <p style="margin:0">…</p><div/><p>…</p>    // → line boxes touch the div
 * ```
 * A flow block's reference line box is its first baseline less (lh + cap) / 2
 * to its last baseline plus (lh − cap) / 2, with cap Inter's cap height at the
 * role's reference size. Laws, all inside one theme scope, in a block, flex
 * (column, no gap) and grid parent padded so no margin passes its edges:
 * - margins: between consecutive blocks the gap from one line box (or a
 *   non-flow div's box) to the next is plain CSS on the margins: the author's
 *   value, or the engine's default (0 at the start, the block gap at the end
 *   of a flow block, 0 on a div), collapsed in block flow and summed in flex
 *   and grid; the first block's line box starts its start margin from the
 *   container's content top and the last ends its end margin before its
 *   bottom;
 * - default spacing: with no author margin, consecutive flow line boxes are one
 *   block gap apart (the reference composition, kept);
 * - line boxes: a flow block's border box is its reference line box;
 * - textless paragraphs: an empty paragraph has no height and its margins
 *   collapse through it; a paragraph whose only child is a media block (an
 *   image, or a span/a wrapping one, as gatsby-remark-images makes) is
 *   exactly that block's box;
 * - list items: the last child of a list item has no end margin even when a
 *   typography.js hook sets `li > p` margins, which still apply to the others;
 * - root leading: text without a role (`small`, a div at another size) has the
 *   theme's line-height ratio times its own font size; roles keep their line
 *   heights.
 *
 * Inter only, the theme's built-in profiles, finite margin values; Chromium,
 * Firefox and WebKit. Ink overflow at tight leading, nested scopes and
 * adapters' own spacing props are covered by other laws.
 */
import fc from "fast-check"
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import type { Observation } from "@tanstack/oracles"
import {
  closeMargins,
  itemHTML,
  marginValues,
  renderMargins,
  theme,
  type Item,
  type MarginPlan,
  type MarginReading,
  type Margin,
  type Theme,
} from "./author-margins-driver"

afterAll(closeMargins)
const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-16: flow blocks are reference line boxes with the engine's offsets in their padding; an author margin, top or bottom, any value including 0, is space between line boxes, as in typography.js; flow blocks at tight leading may let their ink overflow, standalone text keeps its protected box; this supersedes the 2026-12-13 per-pair keyed offsets, the end-only author-margin rule and the "top margins are plain CSS" rule.`
const themeArbitrary = fc.record({
  size: fc.constantFrom(14, 16, 18, 21),
  leading: fc.constantFrom(1.25, 1.45, 1.7),
  ratio: fc.constantFrom(1.5, 2),
  spacing: fc.constantFrom(0.5, 1, 1.5),
  profile: fc.constantFrom(
    `compact` as const,
    `regular` as const,
    `extended` as const
  ),
})
const margin = fc.constantFrom(...marginValues)
const itemArbitrary = fc.record({
  kind: fc.constantFrom(
    `p` as const,
    `h1` as const,
    `p2` as const,
    `div` as const
  ),
  top: margin,
  bottom: margin,
})
const arbitrary = fc.record({
  theme: themeArbitrary,
  layout: fc.constantFrom(`block` as const, `flex` as const, `grid` as const),
  items: fc
    .array(itemArbitrary, { minLength: 2, maxLength: 6 })
    .filter((items) => items.some((i) => i.kind !== `div`)),
})
const base: Theme = {
  size: 18,
  leading: 1.45,
  ratio: 2,
  spacing: 1,
  profile: `regular`,
}
const flow = (kind: Item[`kind`], top: Margin = null, bottom: Margin = null) =>
  ({ kind, top, bottom }) as Item
// The blog index's entry: an h3 with a raw bottom margin, a block <small>
// standing in as a non-flow div, then a description with margin 0.
const constructed = (layout: MarginPlan[`layout`]) => [
  {
    name: `${layout}: index entry`,
    enters: [`layout-${layout}`, `raw-zero`, `raw-positive`, `non-flow`],
    build: (): MarginPlan => ({
      theme: base,
      layout,
      items: [
        flow(`h1`, null, 3),
        flow(`div`, 0, 6),
        flow(`p`, 0, 0),
        flow(`h1`, null, 3),
      ],
    }),
  },
  {
    name: `${layout}: negative and top margins`,
    enters: [`layout-${layout}`, `raw-negative`, `raw-top`],
    build: (): MarginPlan => ({
      theme: { ...base, profile: `extended` },
      layout,
      items: [
        flow(`p2`, null, -4),
        flow(`p`, 13, null),
        flow(`h1`, 6, 0),
        flow(`p`),
      ],
    }),
  },
  {
    name: `${layout}: defaults`,
    enters: [`layout-${layout}`, `defaults`, `non-flow`],
    build: (): MarginPlan => ({
      theme: { ...base, profile: `compact`, leading: 1.25 },
      layout,
      items: [flow(`h1`), flow(`p2`), flow(`p`), flow(`div`), flow(`p`)],
    }),
  },
]
const states = [
  ...[`block`, `flex`, `grid`].map((l) => `layout-${l}`),
  `raw-zero`,
  `raw-positive`,
  `raw-negative`,
  `raw-top`,
  `non-flow`,
  `defaults`,
]
const reached = (h: MarginPlan) => [
  `layout-${h.layout}`,
  ...(h.items.some((i) => i.top === 0 || i.bottom === 0) ? [`raw-zero`] : []),
  ...(h.items.some((i) => (i.top ?? 0) > 0 || (i.bottom ?? 0) > 0)
    ? [`raw-positive`]
    : []),
  ...(h.items.some((i) => (i.top ?? 0) < 0 || (i.bottom ?? 0) < 0)
    ? [`raw-negative`]
    : []),
  ...(h.items.some((i) => i.kind !== `div` && i.top !== null)
    ? [`raw-top`]
    : []),
  ...(h.items.some((i) => i.kind === `div`) ? [`non-flow`] : []),
  ...(h.items.every((i) => i.top === null && i.bottom === null)
    ? [`defaults`]
    : []),
]
const cap = 1490 / 2048
/** Each item's effective margins and, for flow blocks, line-box geometry. */
function model(h: MarginPlan) {
  const t = h.theme,
    gap = t.size * t.spacing
  return h.items.map((i) => {
    const size = i.kind === `h1` ? t.size * t.ratio : t.size,
      line = i.kind === `h1` ? size * 1.1 : t.size * t.leading
    return {
      flow: i.kind !== `div`,
      start: i.top ?? 0,
      end: i.bottom ?? (i.kind === `div` ? 0 : gap),
      above: (line + size * cap) / 2,
      below: (line - size * cap) / 2,
    }
  })
}
const collapse = (a: number, b: number) =>
  a >= 0 && b >= 0 ? Math.max(a, b) : a < 0 && b < 0 ? Math.min(a, b) : a + b
type Outcome = { ok: boolean; errors: string[]; reading?: MarginReading }
const get = (trace: readonly Observation[]) =>
  trace[0]?.value as Outcome | undefined
const lineBoxes = (h: MarginPlan, r: MarginReading) =>
  model(h).map((m, i) => {
    const b = r.items[i]
    return m.flow && b.first !== null && b.last !== null
      ? { top: b.first - m.above, bottom: b.last + m.below }
      : { top: b.top, bottom: b.bottom }
  })
const tolerance = 0.05
const marginsLaw = `author margins are line-box gaps`
const driver = async (h: MarginPlan) =>
  renderMargins(
    h,
    h.items.map(itemHTML).join(``),
    theme(h.theme).toString({ scope: `.am` })
  )
oracleProperty<MarginPlan, ReturnType<typeof model>>({
  id: `author-margins-line-box-gaps`,
  owns: [
    `src/typography/block-flow.ts`,
    `src/typography/typography.ts#Typography.toJSON`,
  ],
  law: {
    statement: `Inside a theme scope, in a block, flex or grid parent, the gap between consecutive blocks' line boxes (a non-flow div's box) is plain CSS on their margins, the author's raw value or the engine's default (0 at the start, the block gap at a flow block's end, 0 on a div), collapsed in block flow and summed in flex and grid, and the first and last line boxes sit their margins from the container's content edges.`,
    authority,
    limits: `Inter, built-in profiles, margins in {unset, 0, 3, 6, −4, 13}px, padded parents; 1/20px.`,
  },
  histories: {
    arbitrary,
    runs: 20,
    fixedSeeds: [20261216],
    bases: 1,
    states,
    constructed: ([`block`, `flex`, `grid`] as const).flatMap(constructed),
  },
  model,
  reached,
  driver: async (h, observe) => observe(`mounted`, await driver(h)),
  check: (h, trace, m) => {
    const o = get(trace),
      fail = (s: string) => violation(`mounted`, s, marginsLaw)
    if (!o?.ok || !o.reading)
      return fail(`receiving failed: ${JSON.stringify(o?.errors)}`)
    const r = o.reading,
      boxes = lineBoxes(h, r),
      block = h.layout === `block`
    if (r.items.length !== m.length) return fail(`items missing`)
    if (Math.abs(boxes[0].top - r.content.top - m[0].start) > tolerance)
      return fail(
        `first line box ${boxes[0].top - r.content.top} from the content top, expected ${m[0].start}`
      )
    for (let i = 1; i < m.length; i++) {
      const want = block
          ? collapse(m[i - 1].end, m[i].start)
          : m[i - 1].end + m[i].start,
        got = boxes[i].top - boxes[i - 1].bottom
      if (Math.abs(got - want) > tolerance)
        return fail(
          `gap ${i - 1}→${i} (${h.items[i - 1].kind}→${h.items[i].kind}) is ${got.toFixed(3)}, plain CSS gives ${want}`
        )
    }
    const last = m.length - 1
    if (
      Math.abs(r.content.bottom - boxes[last].bottom - m[last].end) > tolerance
    )
      return fail(
        `last line box ${r.content.bottom - boxes[last].bottom} before the content bottom, expected ${m[last].end}`
      )
    return pass
  },
  timeout: 120000,
  calibrations: [
    {
      // The 2026-12-13 rule: a raw margin drops the pair's offsets.
      name: `a line box shifted by its offset`,
      law: marginsLaw,
      history: { constructed: `block: index entry` },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = structuredClone(e.value) as Outcome
          for (const b of o.reading!.items.slice(2)) {
            b.first! += 2
            b.last! += 2
            b.top += 2
            b.bottom += 2
          }
          return { ...e, value: o }
        }),
    },
  ],
})

const defaultsLaw = `default spacing unchanged`
const unset = (h: MarginPlan): MarginPlan => ({
  ...h,
  items: h.items.map((i) => ({ ...i, top: null, bottom: null })),
})
// In-domain histories map to themselves, so each is its own preimage.
const defaults = arbitrary.map(unset, (value) => {
  const h = value as MarginPlan
  if (JSON.stringify(unset(h)) !== JSON.stringify(h))
    throw new Error(`a history with author margins`)
  return h
})
oracleProperty<MarginPlan, ReturnType<typeof model>>({
  id: `author-margins-default-spacing`,
  owns: [`src/typography/block-flow.ts`],
  law: {
    statement: `Inside a theme scope with no author margins, consecutive flow blocks' line boxes are one block gap apart in block, flex and grid, and a non-flow div between keeps that gap on the flow block's end.`,
    authority: `${authority} The reference composition (reference-composition law) is kept: moving the offsets changes no default spacing.`,
    limits: `As author-margins-line-box-gaps, with every margin unset.`,
  },
  histories: {
    arbitrary: defaults,
    runs: 12,
    fixedSeeds: [20261216],
    bases: 1,
    states: [
      ...[`block`, `flex`, `grid`].map((l) => `layout-${l}`),
      `non-flow`,
      `defaults`,
    ],
    constructed: ([`block`, `flex`, `grid`] as const).flatMap((l) =>
      constructed(l).filter((c) => c.name.endsWith(`defaults`))
    ),
  },
  model,
  reached: (h) => [
    `layout-${h.layout}`,
    `defaults`,
    ...(h.items.some((i) => i.kind === `div`) ? [`non-flow`] : []),
  ],
  driver: async (h, observe) => observe(`mounted`, await driver(h)),
  check: (h, trace, m) => {
    const o = get(trace),
      fail = (s: string) => violation(`mounted`, s, defaultsLaw)
    if (!o?.ok || !o.reading) return fail(`receiving failed`)
    const boxes = lineBoxes(h, o.reading)
    for (let i = 1; i < m.length; i++) {
      const want =
          h.layout === `block`
            ? collapse(m[i - 1].end, m[i].start)
            : m[i - 1].end + m[i].start,
        got = boxes[i].top - boxes[i - 1].bottom
      if (Math.abs(got - want) > tolerance)
        return fail(
          `default gap ${i - 1}→${i} is ${got.toFixed(3)}, expected ${want}`
        )
    }
    return pass
  },
  timeout: 120000,
  calibrations: [
    {
      name: `a protected box spaced by the gap`,
      law: defaultsLaw,
      history: { constructed: `block: defaults` },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = structuredClone(e.value) as Outcome
          o.reading!.items.forEach((b, i) => {
            if (i) {
              b.first! += 5
              b.last! += 5
            }
          })
          return { ...e, value: o }
        }),
    },
  ],
})

const lineBoxLaw = `a flow block's box is its line box`
oracleProperty<MarginPlan, ReturnType<typeof model>>({
  id: `author-margins-flow-line-box`,
  owns: [
    `src/typography/block-flow.ts`,
    `src/typography/text-style.ts#createTextStyle`,
  ],
  law: {
    statement: `Inside a theme scope, every flow block's (p, h1) border box is its reference line box: its top is its first baseline less (lh + cap) / 2 and its bottom its last baseline plus (lh − cap) / 2, in block, flex and grid parents.`,
    authority,
    limits: `As author-margins-line-box-gaps; 1/20px. Standalone text's protected box is the geometry laws'.`,
  },
  histories: {
    arbitrary,
    runs: 12,
    fixedSeeds: [20261216],
    bases: 1,
    states,
    constructed: ([`block`, `flex`, `grid`] as const).flatMap(constructed),
  },
  model,
  reached,
  driver: async (h, observe) => observe(`mounted`, await driver(h)),
  check: (h, trace, m) => {
    const o = get(trace),
      fail = (s: string) => violation(`mounted`, s, lineBoxLaw)
    if (!o?.ok || !o.reading) return fail(`receiving failed`)
    const boxes = lineBoxes(h, o.reading)
    for (const [i, b] of o.reading.items.entries()) {
      if (!m[i].flow) continue
      if (
        Math.abs(b.top - boxes[i].top) > tolerance ||
        Math.abs(b.bottom - boxes[i].bottom) > tolerance
      )
        return fail(
          `${h.items[i].kind} ${i}: box ${b.top.toFixed(3)}–${b.bottom.toFixed(3)}, line box ${boxes[i].top.toFixed(3)}–${boxes[i].bottom.toFixed(3)}`
        )
    }
    return pass
  },
  timeout: 120000,
  calibrations: [
    {
      name: `protected padding shows`,
      law: lineBoxLaw,
      history: { constructed: `grid: defaults` },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = structuredClone(e.value) as Outcome
          o.reading!.items[0].top -= 4
          return { ...e, value: o }
        }),
    },
  ],
})

// Textless paragraphs and list items: fixed documents in each layout.
const gif = `data:image/gif;base64,R0lGODlhAQABAAAAACw=`
const media = {
  gatsby: `<p data-item><span class="gatsby-resp-image-wrapper" style="display:block"><a class="gatsby-resp-image-link" href="#" style="display:block"><img data-item style="display:block;width:40px;height:30px" src="${gif}" alt=""></a></span></p>`,
  img: `<p data-item><img data-item style="display:block;width:40px;height:30px" src="${gif}" alt=""></p>`,
  picture: `<p data-item><picture style="display:block"><img data-item style="display:block;width:40px;height:30px" src="${gif}" alt=""></picture></p>`,
}
type FixedPlan = {
  theme: Theme
  layout: MarginPlan[`layout`]
  media: keyof typeof media
}
const fixed: FixedPlan[] = ([`block`, `flex`, `grid`] as const).flatMap(
  (layout) =>
    (Object.keys(media) as (keyof typeof media)[]).map((m, i) => ({
      theme: {
        ...base,
        profile: ([`compact`, `regular`, `extended`] as const)[i],
      },
      layout,
      media: m,
    }))
)
const textlessLaw = `textless paragraphs have no text box`
oracleProperty<FixedPlan, null>({
  id: `author-margins-textless-paragraphs`,
  owns: [`src/typography/block-flow.ts`],
  law: {
    statement: `Inside a theme scope, an empty paragraph has no height and its margins collapse through it, so the blocks around it are one block gap apart in block flow; a paragraph whose only child is a media block (an image, picture, or a span or link wrapping one) has no padding and starts at its media, which sits one block gap from the line boxes around it (its own block gap below adds to the paragraph's in flex and grid).`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-16: :empty paragraphs and paragraphs whose only child is media (img, picture, video, iframe, or a span or a wrapping an image, as gatsby-remark-images makes) drop the text padding. ${authority}`,
    limits: `Three media markups (gatsby-remark-images, img, picture), one theme per layout; text nodes beside the media are outside the law.`,
  },
  histories: {
    enumerated: fixed,
    states: [`layout-block`, `layout-flex`, `layout-grid`],
  },
  model: () => null,
  reached: (h) => [`layout-${h.layout}`],
  driver: async (h, observe) => {
    const p = `<p data-item style="white-space:nowrap"><i data-mark style="display:inline-block;width:0;height:0;vertical-align:baseline"></i>Agypqj</p>`
    observe(
      `mounted`,
      await renderMargins(
        h,
        `${p}<p data-item></p>${p}${media[h.media]}${p}`,
        theme(h.theme).toString({ scope: `.am` })
      )
    )
  },
  check: (h, trace) => {
    const o = get(trace),
      fail = (s: string) => violation(`mounted`, s, textlessLaw)
    if (!o?.ok || !o.reading) return fail(`receiving failed`)
    const [a, empty, b, mediaP, img, c] = o.reading.items,
      t = h.theme,
      gap = t.size * t.spacing,
      line = t.size * t.leading,
      above = (line + t.size * cap) / 2,
      below = (line - t.size * cap) / 2,
      near = (x: number, y: number) => Math.abs(x - y) <= tolerance
    if (!near(empty.bottom - empty.top, 0))
      return fail(`empty paragraph is ${empty.bottom - empty.top}px tall`)
    if (
      h.layout === `block` &&
      !near(b.first! - above - (a.last! + below), gap)
    )
      return fail(
        `blocks around an empty paragraph are ${b.first! - above - (a.last! + below)} apart, expected ${gap}`
      )
    if (
      !near(empty.paddingTop + empty.paddingBottom, 0) ||
      !near(mediaP.paddingTop + mediaP.paddingBottom, 0)
    )
      return fail(
        `textless paragraphs keep padding ${empty.paddingTop}/${empty.paddingBottom}, ${h.media} ${mediaP.paddingTop}/${mediaP.paddingBottom}`
      )
    if (!near(mediaP.top, img.top))
      return fail(
        `${h.media} paragraph starts ${img.top - mediaP.top}px above its media`
      )
    // The image takes the block gap, as typography.js's img rule; in block
    // flow it collapses with the paragraph's, in flex and grid it adds.
    const after = h.layout === `block` ? gap : 2 * gap
    if (
      !near(img.top - (b.last! + below), gap) ||
      !near(c.first! - above - img.bottom, after)
    )
      return fail(
        `${h.media} is ${img.top - (b.last! + below)} / ${c.first! - above - img.bottom} from the line boxes around it, expected ${gap} / ${after}`
      )
    return pass
  },
  timeout: 120000,
  calibrations: [
    {
      name: `media paragraph keeps text padding`,
      law: textlessLaw,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = structuredClone(e.value) as Outcome
          o.reading!.items[3].paddingTop = 9
          return { ...e, value: o }
        }),
    },
  ],
})

const listLaw = `a list item's last child has no end margin`
oracleProperty<FixedPlan, null>({
  id: `author-margins-list-last-child`,
  owns: [
    `src/typography/theme-overrides.ts`,
    `src/typography/prose-styles.ts#createProseStyles`,
  ],
  law: {
    statement: `Inside a theme scope, the last child of a list item has no end margin, as typography.js's li *:last-child, even when a typography.js hook sets li > p margins, which still apply to a list item's other paragraphs.`,
    authority: `typography.js createStyles: li *:last-child { marginBottom: 0 } outranks li > p, and overrideStyles merged into li > p did not change that. Decision relayed 2026-12-16: the last li > p keeping a half-gap is a bug.`,
    limits: `One hook margin (13px), two list items; one theme per layout.`,
  },
  histories: {
    enumerated: fixed.filter((f) => f.media === `img`),
    states: [`layout-block`, `layout-flex`, `layout-grid`],
  },
  model: () => null,
  reached: (h) => [`layout-${h.layout}`],
  driver: async (h, observe) => {
    const t = theme(h.theme, {
      overrideStyles: () => ({ "li > p": { marginBottom: `13px` } }),
    })
    observe(
      `mounted`,
      await renderMargins(
        h,
        `<ul><li><p data-item>a</p></li><li><p data-item>b</p><p data-item>c</p></li></ul><p>after</p>`,
        t.toString({ scope: `.am` })
      )
    )
  },
  check: (_h, trace) => {
    const o = get(trace),
      fail = (s: string) => violation(`mounted`, s, listLaw)
    if (!o?.ok || !o.reading) return fail(`receiving failed`)
    const [a, b, c] = o.reading.items
    if (a.marginBottom !== 0 || c.marginBottom !== 0)
      return fail(
        `a list item's last paragraph keeps ${a.marginBottom}px / ${c.marginBottom}px`
      )
    if (Math.abs(b.marginBottom - 13) > 0.01)
      return fail(
        `the hook's li > p margin is ${b.marginBottom}px, expected 13px`
      )
    return pass
  },
  timeout: 120000,
  calibrations: [
    {
      name: `the hook margin wins on the last child`,
      law: listLaw,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = structuredClone(e.value) as Outcome
          o.reading!.items[2].marginBottom = 13
          return { ...e, value: o }
        }),
    },
  ],
})

const leadingLaw = `role-less text follows the root's ratio`
const leadingPlans = fixed
  .filter((f) => f.media === `gatsby`)
  .map((f, i) => ({
    ...f,
    theme: {
      ...f.theme,
      leading: ([1.25, 1.45, 1.7] as const)[i],
      // Work Sans renders larger than its reference size, so the rendered-size
      // ratio differs from the leading there.
      ...(i === 1 ? { family: `work-sans` as const } : {}),
    },
  }))
oracleProperty<FixedPlan, null>({
  id: `author-margins-root-leading`,
  owns: [`src/typography/typography.ts#Typography.toJSON`],
  law: {
    statement: `Inside a theme scope, text without a role (a small, a div at another font size) has the body line height over the body's rendered size, times its own font size; text without a role at body size has exactly the body role's line height; a paragraph keeps its role's line height.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-16: the scope root sets line-height as the theme's unitless ratio, as typography.js did, so text without its own role scales its line with its own font size; paragraphs, headings and every other role keep their exact computed line heights. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-17: the ratio is the body line height over the body's rendered (physical) size, not its reference size, so text that inherits body style at body size gets exactly the body role's line.`,
    limits: `small and a 12px div; three leadings.`,
  },
  histories: {
    enumerated: leadingPlans,
    states: [`layout-block`, `layout-flex`, `layout-grid`],
  },
  model: () => null,
  reached: (h) => [`layout-${h.layout}`],
  driver: async (h, observe) => {
    const t = theme(h.theme)
    const r = await renderMargins(
      h,
      `<small data-item style="display:block">Small</small><div data-item style="font-size:12px">Div</div><p data-item>Para</p><div data-item>Body div</div>`,
      t.toString({ scope: `.am` })
    )
    observe(`mounted`, r)
  },
  check: (h, trace) => {
    const o = get(trace),
      fail = (s: string) => violation(`mounted`, s, leadingLaw)
    if (!o?.ok || !o.reading) return fail(`receiving failed`)
    const [small, div, para, bodyDiv] = o.reading.items,
      near = (x: number, y: number) => Math.abs(x - y) <= tolerance,
      // The root's ratio is the body line over the body's rendered size
      // (the paragraph's computed size): decisions 2026-12-16 and 2026-12-17.
      ratio = (h.theme.size * h.theme.leading) / para.fontSize
    for (const [name, b] of [
      [`small`, small],
      [`div`, div],
    ] as const)
      if (!near(b.lineHeight, ratio * b.fontSize))
        return fail(
          `${name} line height ${b.lineHeight} at ${b.fontSize}px, expected ${ratio} × its size`
        )
    if (!near(para.lineHeight, h.theme.size * h.theme.leading))
      return fail(
        `paragraph line height ${para.lineHeight}, its role's is ${h.theme.size * h.theme.leading}`
      )
    if (!near(bodyDiv.lineHeight, para.lineHeight))
      return fail(
        `body-size text without a role has line ${bodyDiv.lineHeight}, the body role's is ${para.lineHeight}`
      )
    return pass
  },
  timeout: 120000,
  calibrations: [
    {
      name: `role-less text takes the body's px line`,
      law: leadingLaw,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = structuredClone(e.value) as Outcome
          o.reading!.items[0].lineHeight = h0(o)
          return { ...e, value: o }
        }),
    },
    {
      // The 2026-12-16 ratio over the reference size, not the rendered one.
      name: `role-less text scales by the reference-size ratio`,
      law: leadingLaw,
      history: { enumerated: 1 },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = structuredClone(e.value) as Outcome
          const t = (e.value as Outcome).reading!.items
          o.reading!.items[0].lineHeight = 1.45 * t[0].fontSize
          o.reading!.items[3].lineHeight = 1.45 * t[3].fontSize
          return { ...e, value: o }
        }),
    },
  ],
})
function h0(o: Outcome) {
  return o.reading!.items[2].lineHeight
}
