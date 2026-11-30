/**
 * Native input alignment spends existing vertical padding without changing its
 * total. This oracle owns fitInputPadding's numeric decision before DOM writes.
 *
 * ```ts
 * fitInputPadding({top:4,bottom:4,offset:1.25}) // → top5.25/bottom2.75, same total
 * fitInputPadding({top:0,bottom:0,offset:1}) // → unverified, insufficient padding
 * fitInputPadding({top:NaN,bottom:4,offset:1}) // → unverified, invalid measurement
 * ```
 * A desired baseline correction is not permission to move a decorated border,
 * add space, or shrink the font. A correction at the budget boundary fits;
 * crossing it does not. For every valid finite padding budget, an affordable
 * correction preserves its sum and shifts the top edge by that correction,
 * within IEEE rounding. Unaffordable or invalid measurements remain unverified.
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: redistribute shadcn
 * vertical padding while preserving total padding, frame and font; insufficient
 * padding stays unverified. Invalid numeric input never becomes painted success.
 *
 * The independent budget model tests -top <= offset <= bottom, then predicts
 * the top from total minus remaining bottom. Whole-number type coverage includes
 * nonfinite values, negative padding, signed zero, subnormals and overflowed sums.
 * CSS application, actual native baseline and lifecycle have separate receivers.
 */
import fc from "fast-check"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { fitInputPadding } from "../src/typography/input-padding"
type H = { top: number; bottom: number; offset: number }
const examples: H[] = [
  { top: 4, bottom: 4, offset: 1.25 },
  { top: 4, bottom: 4, offset: 4 },
  { top: 4, bottom: 4, offset: -4 },
  { top: 0, bottom: 0, offset: 0 },
  { top: 0, bottom: 0, offset: 1 },
  { top: 0, bottom: 0, offset: -1 },
  { top: NaN, bottom: 4, offset: 1 },
  { top: 4, bottom: Infinity, offset: 0 },
  { top: 4, bottom: 4, offset: -Infinity },
  { top: -1, bottom: 4, offset: 0 },
  { top: -0, bottom: 4, offset: 0 },
  { top: Number.MIN_VALUE, bottom: 0, offset: -Number.MIN_VALUE },
  { top: Number.MAX_VALUE, bottom: Number.MAX_VALUE, offset: 0 },
  { top: Number.MAX_VALUE, bottom: 0, offset: -Number.MAX_VALUE },
]
oracleProperty({
  id: `native-input-existing-padding-budget`,
  owns: [`src/typography/input-padding.ts#fitInputPadding`],
  law: {
    statement: `For every numeric padding plan, only finite nonnegative affordable budgets align, preserving total padding and the requested correction within IEEE rounding; invalid or insufficient budgets stay unverified.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: approved shadcn padding redistribution with unchanged total/frame/font and explicit unverified insufficient budget.`,
    limits: `Numeric budget decision; CSS used values, actual glyph paint and observer cleanup are checked at receiving boundaries.`,
  },
  histories: {
    arbitrary: fc.record({
      top: fc.double(),
      bottom: fc.double(),
      offset: fc.double(),
    }),
    runs: 100,
    fixedSeeds: [20261124],
    states: [
      `ready`,
      `insufficient`,
      `invalid`,
      `zero`,
      `edge`,
      `fractional`,
      `negative-zero`,
      `subnormal`,
      `overflow`,
    ],
    constructed: examples.map((e, i) => ({
      name: `padding boundary ${i}`,
      enters: [
        ...(i in { 0: 1, 1: 1, 2: 1, 3: 1, 10: 1, 11: 1, 13: 1 }
          ? [`ready`]
          : []),
        ...([4, 5].includes(i) ? [`insufficient`] : []),
        ...([6, 7, 8, 9, 12].includes(i) ? [`invalid`] : []),
        ...(i === 3 ? [`zero`] : []),
        ...([1, 2, 3, 10, 11, 13].includes(i) ? [`edge`] : []),
        ...(i === 0 ? [`fractional`] : []),
        ...(i === 10 ? [`negative-zero`] : []),
        ...(i === 11 ? [`subnormal`] : []),
        ...(i === 12 ? [`overflow`] : []),
      ],
      build: () => e,
    })),
  },
  reached: (h) => {
    const valid =
      [h.top, h.bottom, h.offset, h.top + h.bottom].every(Number.isFinite) &&
      h.top >= 0 &&
      h.bottom >= 0
    return [
      !valid
        ? `invalid`
        : h.offset >= -h.top && h.offset <= h.bottom
          ? `ready`
          : `insufficient`,
      ...(h.top === 0 && h.bottom === 0 && h.offset === 0 ? [`zero`] : []),
      ...(valid && (h.offset === h.bottom || h.offset === -h.top)
        ? [`edge`]
        : []),
      ...(h.top === 4 && h.offset === 1.25 ? [`fractional`] : []),
      ...(Object.is(h.top, -0) ? [`negative-zero`] : []),
      ...(h.top === Number.MIN_VALUE ? [`subnormal`] : []),
      ...(Number.isFinite(h.top) &&
      Number.isFinite(h.bottom) &&
      !Number.isFinite(h.top + h.bottom)
        ? [`overflow`]
        : []),
    ]
  },
  model: (h) => {
    const total = h.top + h.bottom,
      valid =
        [h.top, h.bottom, h.offset, total].every(Number.isFinite) &&
        h.top >= 0 &&
        h.bottom >= 0
    return {
      valid,
      total,
      affordable: valid && h.offset >= -h.top && h.offset <= h.bottom,
      top: total - (h.bottom - h.offset),
    }
  },
  driver: (h, observe) => {
    try {
      observe(`padding`, { kind: `returned`, value: fitInputPadding(h) })
    } catch (e) {
      observe(`padding`, { kind: `threw`, error: String(e) })
    }
  },
  check: (_h, trace, m) => {
    const r = trace[0]?.value as {
        kind: string
        value?: ReturnType<typeof fitInputPadding>
      },
      a = r?.value,
      fail = (s: string) => violation(`padding`, s, `padding budget`)
    if (r?.kind !== `returned` || !a)
      return fail(`acquisition:${JSON.stringify(r)}`)
    if (!m.affordable)
      return a.status === `unverified` &&
        a.reason === (m.valid ? `insufficient-padding` : `invalid-measurement`)
        ? pass
        : fail(`expected unverified:${JSON.stringify(a)}`)
    if (a.status !== `ready`)
      return fail(`expected aligned:${JSON.stringify(a)}`)
    const tolerance = Math.max(
      Number.MIN_VALUE * 8,
      Math.abs(m.total) * Number.EPSILON * 8
    )
    return [a.top, a.bottom].every(Number.isFinite) &&
      a.top >= 0 &&
      a.bottom >= 0 &&
      Math.abs(a.top + a.bottom - m.total) <= tolerance &&
      Math.abs(a.top - m.top) <= tolerance
      ? pass
      : fail(`changed budget/shift:${JSON.stringify(a)}`)
  },
  calibrations: [
    {
      name: `grow instead of redistribute`,
      law: `padding budget`,
      history: { constructed: `padding boundary 0` },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: {
            kind: `returned`,
            value: { status: `ready`, top: 5.25, bottom: 4 },
          },
        })),
    },
  ],
})
