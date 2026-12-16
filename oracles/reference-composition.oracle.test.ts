/**
 * This oracle owns Typography's managed prose composition at rendered
 * baselines and protected border bounds. Layout follows ordinary Inter at the
 * authored size and line height; deeper profiles consume surrounding spacing.
 * It owns the theme/prose compilers, reference composition helper and the
 * browser read callback that supplies baseline and protected-bound measurements.
 *
 * ```ts
 * new Typography({baseFontSize:"16px",baseLineHeight:1.25}).toString()
 * // → 36px last-to-first baseline distance with a one-rhythm paragraph gap
 * new Typography({profile:verticalProfiles.extended}).toString()
 * // → the same reference positions with larger protected outside bounds
 * ```
 * Giving two paragraphs identical margins does not establish identical
 * spacing when each also has profile-dependent padding. The reference frame
 * determines placement; the protected envelope determines what can safely be
 * clipped. Neither observation may substitute for the other.
 *
 * For every valid managed paragraph/heading sequence, baselines and total
 * reference height match the authored Inter control across profiles. For every
 * direct text/list/quote block, the profile still reserves its requested first
 * and last baseline extents. The native trimmed edge is the minimum upper
 * extent when padding would otherwise be negative. For nested lists/quotes,
 * the exterior is accounted
 * for once and interior spacing remains profile invariant. Decision by Kyle
 * Mathews (GitHub KyleAMathews), 2026-11-21: surrounding spacing includes profile
 * protection; sizing, leading and rhythm remain authored; no silent expansion.
 *
 * The independent model predicts reserves from external cap metrics; an
 * independent authored-font probe measures the native trimmed edge. A raw
 * loaded Inter control observes baseline rounding and browser list formatting
 * without production declarations. Histories vary size, leading, gap, insets,
 * font, profile and nesting, including zero space and the Inter16/20 regression.
 * The driver receives compiled CSS from the instrumented production graph;
 * it never imports a prebuilt engine. Explicit leaf line counts establish the
 * required observation count independently of either receiver. Both receivers
 * must return finite geometry before comparisons; corrupt-baseline, missing-
 * protection and incomplete-measurement calibrations exercise these obligations.
 *
 * Domain: size12..24, leading1..2, ratio1.3..2.5, gap0..2 rhythms,
 * inset0..48px, finite loaded demo faces and one to three explicit lines per
 * leaf. Four recursive branching levels include paragraph and direct-text list/quote
 * leaves; generated ladders reach20, with a
 * constructed depth16 case. Raw Inter baseline comparisons allow .55px per
 * direct block for native rounding; local analytic placement allows .12px.
 * Envelope bounds allow .06px. Ordinary block-flow/arbitrary CSS overrides,
 * contour collisions, ancestor clipping and universal Unicode are separate.
 * General spacing uses normalized body size independently of leading; list and
 * quote insets use 1.5 body sizes, tables 1 inline and .75 vertically.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-13: flow spacing
 * applies at any depth inside .typography, as typography.js's element styles
 * did; list, quote, dd and table internals keep their own nested rules; the
 * laws judge each parent's first and last children, and edges pass through
 * unpadded parents as plain CSS does. Each history also renders nested in an
 * unpadded <main><article>, which must place text as the root does.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the flow root is
 * not a flex column — display: flow-root at its start edge with one-sided
 * margins; its end edge is open, so the last child keeps its normal bottom
 * margin and collapses with following content as in typography.js; .type-flow
 * (author-written gap) stays flex. The raw Inter control is therefore ordinary
 * block flow with an open end for prose, and a flex column only for .type-flow.
 */
import fc from "fast-check"
import { codeAnchors } from "./code-font-inputs"
import { afterAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { Typography } from "../src/typography/typography"
import { fontIds } from "./font-fixtures"
import {
  renderComposition,
  closeCompositionBrowser,
  type CompositionHistory,
  type CompositionNode,
} from "./composition-browser-driver"
type LayoutObservation = { ok: boolean; error?: string } & Awaited<
  ReturnType<typeof renderComposition>
>
afterAll(closeCompositionBrowser)
// Recursive, structurally shrinkable trees. Bare quote/list leaves exercise
// propagation to direct text, without a paragraph resetting its edge metadata.
// Four branching levels stay bounded; the constructed ladder reaches depth16.
const leaf = fc.record({
  kind: fc.constantFrom(
    `paragraph` as const,
    `bare-quote` as const,
    `bare-list` as const
  ),
  lines: fc.integer({ min: 1, max: 3 }),
})
const node = (depth: number): fc.Arbitrary<CompositionNode> =>
  depth === 0
    ? leaf
    : fc.oneof(
        { weight: 6, arbitrary: leaf },
        {
          weight: 1,
          arbitrary: fc.record({
            kind: fc.constant(`quote` as const),
            children: fc.array(node(depth - 1), { minLength: 1, maxLength: 2 }),
          }),
        },
        {
          weight: 1,
          arbitrary: fc.record({
            kind: fc.constant(`list` as const),
            items: fc.array(
              fc.array(node(depth - 1), { minLength: 1, maxLength: 2 }),
              { minLength: 1, maxLength: 2 }
            ),
          }),
        }
      )
function ladder(depth: number): CompositionNode {
  return depth === 0
    ? { kind: `paragraph`, lines: 2 }
    : depth % 2
      ? {
          kind: `quote`,
          children: [ladder(depth - 1), { kind: `paragraph`, lines: 1 }],
        }
      : {
          kind: `list`,
          items: [[ladder(depth - 1)], [{ kind: `paragraph`, lines: 2 }]],
        }
}
const arbitrary = fc.record({
  size: fc.double({ min: 12, max: 24, noNaN: true }),
  leading: fc.double({ min: 1, max: 2, noNaN: true }),
  ratio: fc.double({ min: 1.3, max: 2.5, noNaN: true }),
  spacing: fc.double({ min: 0, max: 2, noNaN: true }),
  inset: fc.double({ min: 0, max: 48, noNaN: true }),
  above: fc.double({ min: 1, max: 2.4, noNaN: true }),
  below: fc.double({ min: 0, max: 0.7, noNaN: true }),
  bleed: fc.double({ min: 0, max: 4, noNaN: true }),
  tree: fc.oneof(
    { weight: 8, arbitrary: fc.array(node(4), { minLength: 1, maxLength: 3 }) },
    {
      weight: 1,
      arbitrary: fc.integer({ min: 0, max: 20 }).map(
        (depth) =>
          [ladder(depth), { kind: `paragraph`, lines: 2 }] as CompositionNode[],
        (nodes) => {
          if (!Array.isArray(nodes) || nodes.length !== 2)
            throw new Error(`Expected ladder tree`)
          let depth = 0,
            current = nodes[0]
          while (current.kind === `quote` || current.kind === `list`) {
            current =
              current.kind === `quote`
                ? current.children[0]
                : current.items[0][0]
            depth++
          }
          if (
            JSON.stringify(nodes) !==
            JSON.stringify([ladder(depth), { kind: `paragraph`, lines: 2 }])
          )
            throw new Error(`Expected ladder tree`)
          return depth
        }
      ),
    }
  ),
  font: fc.constantFrom(...fontIds),
  shape: fc.constantFrom(
    `paragraphs` as const,
    `heading` as const,
    `nested` as const,
    `tree` as const,
    `flow` as const
  ),
})
// A nested direct-text container must actually occur below another wrapper;
// its state is not inferred from serialized tree size or a history's name.
function hasNestedLeaf(
  nodes: CompositionNode[],
  kind: `bare-quote` | `bare-list`,
  depth = 0
): boolean {
  return nodes.some((node) =>
    node.kind === `quote`
      ? hasNestedLeaf(node.children, kind, depth + 1)
      : node.kind === `list`
        ? node.items.some((item) => hasNestedLeaf(item, kind, depth + 1))
        : depth > 0 && node.kind === kind
  )
}
// A wide shallow tree is not deep. Count wrappers on its longest path; leaf
// text has depth zero, matching the constructed sixteen-wrapper ladder.
function treeDepth(nodes: readonly CompositionNode[]): number {
  return Math.max(
    0,
    ...nodes.map((node) =>
      node.kind === `quote`
        ? 1 + treeDepth(node.children)
        : node.kind === `list`
          ? 1 + Math.max(...node.items.map(treeDepth))
          : 0
    )
  )
}
// A list item whose first content is itself a list: the item's outside
// marker then aligns to a nested line, which the trimmed list start owns.
function hasListLedItem(nodes: readonly CompositionNode[]): boolean {
  return nodes.some((node) =>
    node.kind === `quote`
      ? hasListLedItem(node.children)
      : node.kind === `list`
        ? node.items.some(
            (item) =>
              item[0]?.kind === `list` ||
              item[0]?.kind === `bare-list` ||
              hasListLedItem(item)
          )
        : false
  )
}
// Whether a block's first text line is reached through a list item whose first
// content is a nested list. That nested list keeps its half-rhythm block-start
// margin (prose-styles: li > ul/ol), and the oracle's own control applies the
// same margin, so plain layout puts it before the block's first text line.
// A chain of such items collapses into one margin. Measured 2026-12-08 in
// standards mode at 16px/1.25 and one rhythm: +8px before the first baseline,
// one or two levels deep and inside a quote, in Chromium, Firefox 159 and
// WebKit alike; the library matches the control in each. Decision by Kyle
// Mathews (GitHub KyleAMathews), 2026-12-07: the reference follows each
// engine's native layout.
function leadsThroughNestedList(node: CompositionNode): boolean {
  if (node.kind === `quote`) return leadsThroughNestedList(node.children[0])
  if (node.kind !== `list`) return false
  const first = node.items[0][0]
  return first.kind === `list` || first.kind === `bare-list`
    ? true
    : leadsThroughNestedList(first)
}
function regression(h: CompositionHistory): CompositionHistory {
  return {
    ...h,
    size: 16,
    leading: 1.25,
    ratio: 2,
    spacing: 1,
    inset: 24,
    above: 2.4,
    below: 0.7,
    bleed: 2,
    font: `inter`,
    shape: `paragraphs`,
  }
}
// A leaf contributes its authored number of lines; wrappers only group leaves.
// This predicts how many baselines must be measured, independently of DOM
// selectors or agreement between two receivers that might share an omission.
function treeLineCount(nodes: readonly CompositionNode[]): number {
  return nodes.reduce((sum, node) => {
    switch (node.kind) {
      case `quote`:
        return sum + treeLineCount(node.children)
      case `list`:
        return sum + node.items.reduce((n, item) => n + treeLineCount(item), 0)
      default:
        return sum + node.lines
    }
  }, 0)
}
oracleProperty({
  id: `reference-composition`,
  owns: [
    `src/typography/reference-layout.ts`,
    `src/typography/typography.ts`,
    `src/typography/prose-styles.ts`,
    `oracles/composition-browser-driver.ts#read`,
  ],
  law: {
    statement: `Managed prose preserves authored Inter reference positions while retaining profile protection and accounting for nested boundaries once.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: general spacing rhythm is normalized body font size, independent of line height; list/quote insets use 1.5 rhythms and table padding uses 1 rhythm inline and .75 vertically. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: profiles consume surrounding authored space rather than enlarging it; keep size, line height and rhythm fixed. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the flow root is not a flex column; its start edge is contained with one-sided margins and its end edge is open as in typography.js (.type-flow stays flex).`,
    limits: `Finite loaded faces and explicit multiline paragraph/heading/nested-list/quote trees; Raw Inter baseline rounding .55px per block; local reference positions .12px; envelope .06px. Not arbitrary CSS or universal ink safety.`,
  },
  histories: {
    arbitrary,
    runs: 12,
    fixedSeeds: [20261121],
    bases: 1,
    states: [
      `paragraphs`,
      `heading`,
      `nested`,
      `zero`,
      `extended`,
      `tree`,
      `deep-tree`,
      `flow`,
      `nested-bare-quote`,
      `nested-bare-list`,
      `list-led-item`,
      ...fontIds.map((font) => `font:${font}`),
    ],
    constructed: [
      {
        name: `ordinary managed text flow`,
        enters: [`flow`],
        build: (h: CompositionHistory): CompositionHistory => ({
          ...regression(h),
          shape: `flow`,
        }),
      },
      {
        name: `depth16 alternating containers`,
        enters: [`tree`, `deep-tree`],
        build: (h: CompositionHistory): CompositionHistory => ({
          ...regression(h),
          shape: `tree`,
          tree: [ladder(16), { kind: `paragraph`, lines: 2 }],
        }),
      },
      ...([`bare-quote`, `bare-list`] as const).map((kind) => ({
        name: `nested ${kind}`,
        enters: [`tree`, `nested-${kind}`],
        build: (h: CompositionHistory): CompositionHistory => ({
          ...regression(h),
          shape: `tree`,
          tree: [
            { kind: `quote`, children: [{ kind, lines: 2 }] },
            { kind: `paragraph`, lines: 2 },
          ],
        }),
      })),
      ...(
        [
          [
            `item led by a nested list`,
            [
              {
                kind: `list`,
                items: [
                  [{ kind: `bare-list`, lines: 1 }],
                  [{ kind: `paragraph`, lines: 1 }],
                ],
              },
              { kind: `paragraph`, lines: 2 },
            ],
          ],
          [
            `item led by a two-deep list chain`,
            [
              {
                kind: `list`,
                items: [
                  [
                    {
                      kind: `list`,
                      items: [[{ kind: `bare-list`, lines: 2 }]],
                    },
                  ],
                ],
              },
              { kind: `paragraph`, lines: 2 },
            ],
          ],
          [
            `quoted item led by a nested list`,
            [
              {
                kind: `quote`,
                children: [
                  {
                    kind: `list`,
                    items: [[{ kind: `bare-list`, lines: 1 }]],
                  },
                ],
              },
              { kind: `paragraph`, lines: 2 },
            ],
          ],
        ] as [string, CompositionNode[]][]
      ).flatMap(([name, tree]) =>
        [0, 1].map((spacing) => ({
          name: `${name}, spacing ${spacing}`,
          enters: [`tree`, `list-led-item`, ...(spacing ? [] : [`zero`])],
          build: (h: CompositionHistory): CompositionHistory => ({
            ...regression(h),
            shape: `tree`,
            spacing,
            tree,
          }),
        }))
      ),
      ...fontIds.map((font) => ({
        name: `nested composition ${font}`,
        enters: [`font:${font}`, `nested`],
        build: (h: CompositionHistory): CompositionHistory => ({
          ...regression(h),
          font,
          shape: `nested`,
        }),
      })),
      {
        name: `Inter16/20 spacing regression`,
        enters: [`paragraphs`, `extended`],
        build: regression,
      },
      {
        name: `zero-gap mixed heading`,
        enters: [`heading`, `zero`],
        build: (h: CompositionHistory): CompositionHistory => ({
          ...regression(h),
          shape: `heading`,
          spacing: 0,
        }),
      },
      {
        name: `nested protection once`,
        enters: [`nested`],
        build: (h: CompositionHistory): CompositionHistory => ({
          ...regression(h),
          shape: `nested`,
        }),
      },
    ],
  },
  model: (h: CompositionHistory) => ({
    above: h.above,
    below: h.below,
    bleed: h.bleed,
    capRatio: 1490 / 2048,
    // Partition the global marker array by authored top-level block.
    blockLines:
      h.shape === `tree`
        ? h.tree!.map((node) => treeLineCount([node]))
        : h.shape === `nested`
          ? [2, 10, 4, 2]
          : [2, 2],
    // Half-rhythm margins before each block's first text line.
    leadMargins:
      h.shape === `tree`
        ? h.tree!.map((node) => (leadsThroughNestedList(node) ? 1 : 0))
        : h.shape === `nested`
          ? [0, 0, 0, 0]
          : [0, 0],
  }),
  reached: (h) => [
    h.shape,
    `font:${h.font}`,
    ...(h.shape === `tree` && hasNestedLeaf(h.tree!, `bare-quote`)
      ? [`nested-bare-quote`]
      : []),
    ...(h.shape === `tree` && hasNestedLeaf(h.tree!, `bare-list`)
      ? [`nested-bare-list`]
      : []),
    ...(h.shape === `tree` && hasListLedItem(h.tree!) ? [`list-led-item`] : []),
    ...(h.shape === `tree` && treeDepth(h.tree!) >= 16 ? [`deep-tree`] : []),
    ...(h.spacing === 0 ? [`zero`] : []),
    ...(h.above === 2.4 ? [`extended`] : []),
  ],
  driver: async (h, observe) => {
    try {
      const t = new Typography(
        {
          baseFontSize: `${h.size}px`,
          baseLineHeight: h.leading,
          headerLineHeight: 1.1,
          scaleRatio: h.ratio,
          blockMarginBottom: h.spacing,
          bodyFontFamily: [h.font],
          headerFontFamily: [h.font],
          headerWeight: 400,
          profile: { above: h.above, below: h.below, bleed: h.bleed },
        },
        { fonts: codeAnchors }
      )
      observe(`layout`, {
        ok: true,
        ...(await renderComposition(t.toString({ scope: `.managed-root` }), h)),
      })
    } catch (error) {
      observe(`layout`, { ok: false, error: String(error) })
    }
  },
  check: (h, trace, m) => {
    const o = trace.find((e) => e.checkpoint === `layout`)?.value as
      | LayoutObservation
      | undefined
    const fail = (s: string) => violation(`layout`, s, `reference composition`)
    if (!o?.ok) return fail(`valid composition failed: ${o?.error}`)
    // Segment endpoints and block endpoints read the same synchronous DOM
    // coordinates. Agreement between two receivers cannot replace this link.
    const complete = (a: LayoutObservation[`managed`] | undefined) => {
      if (
        !a ||
        !Number.isFinite(a.height) ||
        !Array.isArray(a.baselines) ||
        a.baselines.length !==
          m.blockLines.reduce((n, lines) => n + lines, 0) ||
        !a.baselines.every(Number.isFinite) ||
        !Array.isArray(a.blocks) ||
        a.blocks.length !== m.blockLines.length
      )
        return false
      let offset = 0
      for (const [i, b] of a.blocks.entries()) {
        if (
          !b ||
          ![b.first, b.last, b.above, b.below, b.trimUnit].every(
            Number.isFinite
          ) ||
          b.first !== a.baselines[offset] ||
          b.last !== a.baselines[offset + m.blockLines[i] - 1]
        )
          return false
        offset += m.blockLines[i]
      }
      return true
    }
    if (!complete(o.managed) || !complete(o.control))
      return fail(`incomplete or nonfinite composition measurements`)
    if (o.managed.baselines.length !== o.control.baselines.length)
      return fail(`baseline observation count differs`)
    for (let i = 0; i < o.managed.baselines.length; i++)
      if (
        Math.abs(o.managed.baselines[i] - o.control.baselines[i]) >
        0.55 * (o.managed.blocks.length + 1)
      )
        return fail(
          `baseline ${i}: ${o.managed.baselines[i]} vs reference ${o.control.baselines[i]}`
        )
    if (
      Math.abs(o.managed.height - o.control.height) >
      0.55 * (o.managed.blocks.length + 1)
    )
      return fail(
        `reference flow height ${o.managed.height} vs ${o.control.height}`
      )
    // Layout-agnostic flow (decision by Kyle Mathews, 2026-12-13): the same
    // prose as a flex column (no gap) and as a grid places every baseline
    // where block flow does, within one layout unit.
    for (const [name, baselines] of Object.entries(o.containers ?? {})) {
      if (baselines === null) continue
      if (baselines.length !== o.managed.baselines.length)
        return fail(`${name} container baseline count differs`)
      for (let i = 0; i < baselines.length; i++)
        if (Math.abs(baselines[i] - o.managed.baselines[i]) > 1 / 60 + 1e-6)
          return fail(
            `${name} container baseline ${i}: ${baselines[i]} vs block flow ${o.managed.baselines[i]}`
          )
    }
    const sizeAt = (i: number) =>
      h.shape === `heading` && i === 0 ? h.size * h.ratio : h.size
    const leadingAt = (i: number) =>
      sizeAt(i) * (h.shape === `heading` && i === 0 ? 1.1 : h.leading)
    // These local, analytic checks are tighter than the raw browser control:
    // hinting can shift its baseline, but cannot justify profile-dependent gaps.
    // A leading nested list's margin sits before the block's first line.
    const lead = (i: number) => (m.leadMargins[i] * h.size * h.spacing) / 2
    const first = o.managed.blocks[0]
    if (
      Math.abs(
        first.first -
          (h.inset + (leadingAt(0) + sizeAt(0) * m.capRatio) / 2 + lead(0))
      ) > 0.1
    )
      return fail(`first reference inset differs`)
    for (let i = 1; i < o.managed.blocks.length; i++) {
      const gap =
        lead(i) +
        h.size * h.spacing +
        (leadingAt(i - 1) - sizeAt(i - 1) * m.capRatio) / 2 +
        (leadingAt(i) + sizeAt(i) * m.capRatio) / 2
      if (
        Math.abs(
          o.managed.blocks[i].first - o.managed.blocks[i - 1].last - gap
        ) > 0.12
      )
        return fail(`adjacent reference spacing differs`)
    }
    // A flow block's box is its reference line box (amended 2026-12-16:
    // decision by Kyle Mathews, GitHub KyleAMathews, flow blocks are
    // reference line boxes with the offsets in their padding; standalone
    // text keeps its protected box, which the geometry laws own).
    for (const [i, b] of o.managed.blocks.entries()) {
      const size = sizeAt(i),
        line = leadingAt(i)
      // .type-flow is a stack: its text keeps the protected box.
      if (h.shape === `flow`) {
        if (
          Math.abs(
            b.above -
              Math.max(m.above * size * m.capRatio + m.bleed, b.trimUnit) -
              lead(i)
          ) > 0.06
        )
          return fail(`missing first-baseline protection`)
        if (Math.abs(b.below - (m.below * size * m.capRatio + m.bleed)) > 0.06)
          return fail(`missing last-baseline protection`)
        continue
      }
      if (
        Math.abs(
          b.above -
            Math.max((line + size * m.capRatio) / 2, b.trimUnit) -
            lead(i)
        ) > 0.06
      )
        return fail(`first-baseline line box differs`)
      if (
        Math.abs(b.below - Math.max(0, (line - size * m.capRatio) / 2)) > 0.06
      )
        return fail(`last-baseline line box differs`)
    }
    return pass
  },
  calibrations: [
    // Invalid geometry must be rejected as a composition violation. Numeric
    // comparisons alone silently accept NaN; equal empty receivers lose every
    // baseline while still agreeing with one another.
    ...(
      [
        `equal zero baselines`,
        `nonfinite height`,
        `nonfinite protection`,
        `missing baselines in both receivers`,
      ] as const
    ).map((fault) => ({
      name: fault,
      law: `reference composition`,
      history: { constructed: `Inter16/20 spacing regression` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((entry) => {
          const o = entry.value as LayoutObservation
          return {
            ...entry,
            value: {
              ...o,
              managed: {
                ...o.managed,
                ...(fault === `equal zero baselines`
                  ? { baselines: o.managed.baselines.map(() => 0) }
                  : fault === `nonfinite height`
                    ? { height: NaN }
                    : fault === `nonfinite protection`
                      ? {
                          blocks: o.managed.blocks.map((b) => ({
                            ...b,
                            below: NaN,
                          })),
                        }
                      : { baselines: [] }),
              },
              ...(fault === `equal zero baselines`
                ? {
                    control: {
                      ...o.control,
                      baselines: o.control.baselines.map(() => 0),
                    },
                  }
                : fault === `missing baselines in both receivers`
                  ? { control: { ...o.control, baselines: [] } }
                  : {}),
            },
          }
        }),
    })),
    {
      name: `baseline displaced by protection`,
      law: `reference composition`,
      history: { constructed: `Inter16/20 spacing regression` },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = e.value as LayoutObservation
          return {
            ...e,
            value: {
              ...o,
              managed: {
                ...o.managed,
                baselines: o.managed.baselines.map((n: number) => n + 8),
                blocks: o.managed.blocks.map((b) => ({
                  ...b,
                  first: b.first + 8,
                  last: b.last + 8,
                })),
              },
            },
          }
        }),
    },
    // Count the leading margin once per level instead of once per chain, in
    // both receivers alike, so the raw control comparison still agrees: only
    // the leading-margin model can reject it (8px at 16px and one rhythm).
    {
      name: `leading nested-list margin per level`,
      law: `reference composition`,
      history: { constructed: `item led by a two-deep list chain, spacing 1` },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = e.value as LayoutObservation
          const shift = (r: LayoutObservation[`managed`]) => ({
            ...r,
            baselines: r.baselines.map((n: number) => n + 8),
            blocks: r.blocks.map((b) => ({
              ...b,
              first: b.first + 8,
              last: b.last + 8,
            })),
          })
          return {
            ...e,
            value: {
              ...o,
              managed: shift(o.managed),
              control: shift(o.control),
            },
          }
        }),
    },
    {
      // A nested <main><article> pair under direct-child-only rules keeps its
      // protected padding without the pair offsets, so its later baselines
      // sit lower than the root's (decision 2026-12-13: flow at any depth).
      name: `nested pair gets direct-child-only rules`,
      law: `reference composition`,
      history: { constructed: `Inter16/20 spacing regression` },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = e.value as LayoutObservation
          if (!o?.containers?.nested) return e
          return {
            ...e,
            value: {
              ...o,
              containers: {
                ...o.containers,
                nested: o.containers.nested.map((y: number, i: number) =>
                  i >= 2 ? y + 2 : y
                ),
              },
            },
          }
        }),
    },
    {
      // One same-signed pair: block flow collapses it, flex adds it, so the
      // block-flow baselines after it sit higher than the flex column's.
      name: `same-signed pair collapses in block flow`,
      law: `reference composition`,
      history: { constructed: `Inter16/20 spacing regression` },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = e.value as LayoutObservation
          if (!o?.containers?.flex) return e
          return {
            ...e,
            value: {
              ...o,
              containers: {
                ...o.containers,
                flex: o.containers.flex.map((y: number, i: number) =>
                  i >= 2 ? y + 1.5 : y
                ),
              },
            },
          }
        }),
    },
    {
      name: `remove protection to fit frame`,
      law: `reference composition`,
      history: { constructed: `Inter16/20 spacing regression` },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = e.value as LayoutObservation
          return {
            ...e,
            value: {
              ...o,
              managed: {
                ...o.managed,
                blocks: o.managed.blocks.map((b: object) => ({
                  ...b,
                  below: 0,
                })),
              },
            },
          }
        }),
    },
  ],
})
