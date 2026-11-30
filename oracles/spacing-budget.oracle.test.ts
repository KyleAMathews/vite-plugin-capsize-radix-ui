/**
 * This oracle owns assessTextSpacing's returned warning for protective
 * envelopes consuming authored whitespace. It checks inter-block gaps and
 * container start/end insets without altering size, line height or spacing.
 *
 * ```ts
 * assessTextSpacing({kind:"between",space:20,previous:text,next:text})
 * // → clearance from the previous protected bottom to the next protected top
 * assessTextSpacing({kind:"start",space:0,next:deepText})
 * // → potential-overlap when the envelope extends beyond the container inset
 * ```
 * A zero or negative remaining margin is legal layout. The warning compares
 * reference placement with conservative protection rectangles; it never
 * claims that actual glyph contours intersect. Equality fits exactly.
 *
 * For every finite valid pair, clearance is authored space plus the previous
 * reference bottom and next reference top minus their protective extents.
 * For every start/end boundary, only that edge participates. For every input,
 * negative clearance reports potential overlap; equality and positive values
 * report no envelope overlap. The returned minimum nonnegative space covers
 * the requested envelopes, and calling the diagnostic leaves inputs unchanged.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: insufficient
 * inter-block/boundary clearance is reported without changing layout.
 *
 * The pure model uses independently recorded Inter cap metrics and input
 * rectangles. Histories construct equality and both neighbors, asymmetric
 * profiles, mixed sizes, each boundary kind and a large empty-space budget.
 * The driver calls the public package export and records return/error plus
 * the input before/after. Corrupt status and clearance calibrations are bound
 * to histories where each law is observable. Numeric tolerance is 1e-9px;
 * classification uses the exact sign. This is not glyph measurement, paint
 * certification, arbitrary CSS inference or automatic remediation.
 */
import fc from "fast-check"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import * as core from "../src/typography/index"
const text = fc.record({
  fontSize: fc.double({ min: 9, max: 72, noNaN: true }),
  lineHeight: fc.double({ min: 0.5, max: 3, noNaN: true }),
  profile: fc.record({
    above: fc.double({ min: 1, max: 2.4, noNaN: true }),
    below: fc.double({ min: 0, max: 1, noNaN: true }),
    bleed: fc.double({ min: 0, max: 4, noNaN: true }),
  }),
})
const arbitrary = fc.record({
  kind: fc.constantFrom(`between` as const, `start` as const, `end` as const),
  space: fc.double({ min: 0, max: 100, noNaN: true }),
  previous: text,
  next: text,
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
const box = (t: H[`next`]) => {
  const cap = (t.fontSize * 1490) / 2048
  return {
    start: (t.fontSize * t.lineHeight + cap) / 2,
    end: (t.fontSize * t.lineHeight - cap) / 2,
    above: cap * t.profile.above + t.profile.bleed,
    below: cap * t.profile.below + t.profile.bleed,
  }
}
function model(h: H) {
  const a = box(h.previous),
    b = box(h.next),
    need =
      (h.kind !== `start` ? a.below - a.end : 0) +
      (h.kind !== `end` ? b.above - b.start : 0),
    clearance = h.space - need
  return {
    clearance,
    minimumSpace: Math.max(0, need),
    status: clearance < 0 ? `potential-overlap` : `no-envelope-overlap`,
  }
}
function touching(h: H): H {
  const t = {
    fontSize: 16,
    lineHeight: 1.25,
    profile: { above: 1.5, below: 0.5, bleed: 2 },
  }
  return { ...h, kind: `between`, previous: t, next: t, space: 7.28125 }
}
type BudgetObservation = {
  ok: boolean
  result: ReturnType<typeof model>
  unchanged: boolean
  error?: string
}
oracleProperty({
  id: `reference-spacing-budget`,
  owns: [`src/typography/reference-layout.ts`, `src/typography/index.ts`],
  law: {
    statement: `Authored spacing is diagnosed against conservative protected envelopes in the Inter reference frame; equality fits and inputs never change.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: report insufficient inter-block or boundary clearance without silently changing layout.`,
    limits: `Finite valid size9..72, leading.5..3, nonnegative space0..100 and profile rectangles. Conservative envelopes, not actual contour intersection or CSS inference.`,
  },
  histories: {
    arbitrary,
    runs: 70,
    fixedSeeds: [20261121],
    bases: 1,
    states: [`between`, `start`, `end`, `touch`, `overlap`, `fit`],
    constructed: [
      {
        name: `touching`,
        enters: [`between`, `touch`, `fit`],
        build: touching,
      },
      {
        name: `below touching`,
        enters: [`between`, `overlap`],
        build: (h: H): H => ({ ...touching(h), space: 7.28125 - 1e-6 }),
      },
      {
        name: `above touching`,
        enters: [`between`, `fit`],
        build: (h: H): H => ({ ...touching(h), space: 7.28125 + 1e-6 }),
      },
      {
        name: `start edge`,
        enters: [`start`, `overlap`],
        build: (h: H): H => ({ ...touching(h), kind: `start`, space: 0 }),
      },
      {
        name: `end edge`,
        enters: [`end`, `fit`],
        build: (h: H): H => ({ ...touching(h), kind: `end`, space: 40 }),
      },
    ],
  },
  model,
  reached: (h) => [
    h.kind,
    model(h).clearance < 0 ? `overlap` : `fit`,
    ...(model(h).clearance === 0 ? [`touch`] : []),
  ],
  driver: (h, observe) => {
    const input = structuredClone(h),
      before = JSON.stringify(input)
    try {
      const fn = (core as unknown as { assessTextSpacing: (h: H) => unknown })
        .assessTextSpacing
      observe(`budget`, {
        ok: true,
        result: fn(input),
        unchanged: before === JSON.stringify(input),
      })
    } catch (error) {
      observe(`budget`, { ok: false, error: String(error) })
    }
  },
  check: (h, trace, m) => {
    const o = trace.find((e) => e.checkpoint === `budget`)?.value as
      | { ok: boolean; result: typeof m; unchanged: boolean; error?: string }
      | undefined
    const fail = (s: string) => violation(`budget`, s, `spacing budget`)
    if (!o?.ok) return fail(`valid diagnostic failed: ${o?.error}`)
    if (!o.unchanged) return fail(`input changed`)
    if (o.result?.status !== m.status) return fail(`clearance status differs`)
    for (const k of [`clearance`, `minimumSpace`] as const)
      if (!Number.isFinite(o.result[k]) || Math.abs(o.result[k] - m[k]) > 1e-9)
        return fail(`${k} differs`)
    return pass
  },
  calibrations: [
    {
      name: `zero classified as overlap`,
      law: `spacing budget`,
      history: { constructed: `touching` },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = e.value as BudgetObservation
          return {
            ...e,
            value: {
              ...o,
              result: { ...o.result, status: `potential-overlap` },
            },
          }
        }),
    },
    {
      name: `clearance off by one`,
      law: `spacing budget`,
      history: { constructed: `start edge` },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = e.value as BudgetObservation
          return {
            ...e,
            value: { ...o, result: { ...o.result, clearance: 12345 } },
          }
        }),
    },
  ],
})
