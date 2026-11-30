/**
 * This oracle owns the reusable ink envelope returned by measureFontEnvelope.
 * It preserves the font/rendering identity and measured sample scope so a
 * rectangle cannot silently become a certificate for unmeasured text. It owns
 * src/typography/font-envelope.ts#measureFontEnvelope.
 *
 * ```ts
 * measureFontEnvelope({ identity: 'sha256:face/style/renderer', capHeight: 100,
 *   samples: ['A', 'g'] }, read) // → union of measured ink, in cap heights
 * measureFontEnvelope({ identity, capHeight: 100, samples: ['A', 'missing'] }, read)
 * // → known false; missing contains 'missing'; measured A still contributes
 * measureFontEnvelope({ identity, capHeight: 100, samples: [] }, read)
 * // → known false; zero measured envelope, empty coverage
 * ```
 * A tall accent and a deep descender can belong to different samples. Their
 * union must keep both. A missing sample must neither erase measured ink nor
 * be counted as successful. Signed provider extents allow a space or an ink
 * shape wholly on one side of the baseline; the envelope includes the baseline.
 *
 * For every finite provider measurement, the envelope is the smallest
 * baseline-containing interval enclosing every successful requested sample,
 * normalized by the supplied positive capital height. For every request,
 * identity and ordered sample scope survive, missing samples stay visible,
 * and known is true exactly for a nonempty request with no missing samples.
 * For every valid request, the function returns structured data without throwing.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: build reusable
 * measured envelopes with font identity and coverage; missing evidence stays
 * unverified, and measuring samples does not certify arbitrary sequences.
 *
 * The model treats each sample as a baseline interval and selects its outer
 * endpoints independently of production's reduction. Histories vary signed
 * extents, capital units, repeated text, empty requests, and missing evidence.
 * The driver supplies a controlled reader and observes the real return/error.
 * Calibrations corrupt each promise at that checkpoint.
 *
 * This boundary trusts a provider's finite extents and identity. It establishes
 * neither shaping accuracy nor identity matching for a later request. Provider
 * errors are represented as missing evidence by the provider; host exceptions
 * are not swallowed here. No all-text claim follows from scalar coverage.
 */
import fc from "fast-check"
import {
  oracleProperty,
  differs,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { measureFontEnvelope } from "../src/typography/font-envelope"

// Integer design units make normalization exact enough to compare directly.
// Signed bounds cover whitespace and ink entirely above/below the baseline.
// NaN, zero/negative cap height and infinite bounds are excluded provider data.
const arbitrary = fc.record({
  identity: fc.string(),
  capHeight: fc.integer({ min: 1, max: 4096 }),
  entries: fc.array(
    fc.record({
      text: fc.string({ unit: `binary`, maxLength: 12 }),
      above: fc.integer({ min: -8192, max: 8192 }),
      below: fc.integer({ min: -8192, max: 8192 }),
      present: fc.boolean(),
    }),
    { maxLength: 12 }
  ),
})
type History = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
type Result = ReturnType<typeof measureFontEnvelope>
type Outcome = { ok: true; result: Result } | { ok: false; error: string }
const cross: History = {
  identity: `sha256:fixture/0/wght=700/italic/chrome`,
  capHeight: 100,
  entries: [
    { text: `A`, above: 150, below: -5, present: true },
    { text: `g`, above: 75, below: 40, present: true },
  ],
}
const empty: History = { identity: ``, capHeight: 1, entries: [] }
const missing: History = {
  ...cross,
  entries: [
    ...cross.entries,
    { text: `a\u0301`, above: 200, below: 0, present: false },
  ],
}
// Repeated text is intentional. The reader is indexed by call order, so each
// requested observation contributes, including repeated sequences.
const histories = {
  arbitrary,
  runs: 100,
  fixedSeeds: [20261121],
  bases: 1,
  fixed: [{ name: `separate accent and descender`, history: cross }],
  states: [
    `cross-extrema`,
    `empty`,
    `partial`,
    `all-missing`,
    `zero-ink`,
    `repeated`,
    `astral`,
  ],
  constructed: [
    { name: `separate extrema`, enters: [`cross-extrema`], build: () => cross },
    { name: `no samples`, enters: [`empty`], build: () => empty },
    {
      name: `missing combining sequence`,
      enters: [`partial`],
      build: () => missing,
    },
    {
      name: `all missing`,
      enters: [`all-missing`],
      build: () => ({
        ...cross,
        entries: cross.entries.map((e) => ({ ...e, present: false })),
      }),
    },
    {
      name: `baseline only`,
      enters: [`zero-ink`],
      build: () => ({
        ...cross,
        entries: [{ text: ` `, above: -1, below: 0, present: true }],
      }),
    },
    {
      name: `repeated sequence`,
      enters: [`repeated`],
      build: () => ({
        ...cross,
        entries: [cross.entries[0], { ...cross.entries[1], text: `A` }],
      }),
    },
    {
      name: `astral scalar`,
      enters: [`astral`],
      build: () => ({
        ...cross,
        entries: [{ text: `𝔄`, above: 140, below: 20, present: true }],
      }),
    },
  ],
}
function reached(h: History) {
  const names: string[] = []
  if (!h.entries.length) names.push(`empty`)
  if (h.entries.some((e) => !e.present) && h.entries.some((e) => e.present))
    names.push(`partial`)
  if (h.entries.length && h.entries.every((e) => !e.present))
    names.push(`all-missing`)
  if (
    h.entries.length &&
    h.entries.every((e) => e.present && e.above <= 0 && e.below <= 0)
  )
    names.push(`zero-ink`)
  if (new Set(h.entries.map((e) => e.text)).size < h.entries.length)
    names.push(`repeated`)
  if (h.entries.some((e) => [...e.text].some((c) => c.length === 2)))
    names.push(`astral`)
  if (
    h.entries.length === 2 &&
    h.entries.every((e) => e.present) &&
    h.entries[0].above > h.entries[1].above &&
    h.entries[0].below < h.entries[1].below
  )
    names.push(`cross-extrema`)
  return names
}
function model(h: History) {
  const present = h.entries.filter((e) => e.present)
  const upper = [0, ...present.map((e) => e.above)].sort((a, b) => b - a)[0]
  const lower = [0, ...present.map((e) => -e.below)].sort((a, b) => a - b)[0]
  return {
    above: upper / h.capHeight,
    below: Math.abs(lower) / h.capHeight,
    identity: h.identity,
    samples: h.entries.map((e) => e.text),
    missing: h.entries.filter((e) => !e.present).map((e) => e.text),
    known: h.entries.length > 0 && present.length === h.entries.length,
  }
}
function driver(
  h: History,
  observe: (checkpoint: string, value: unknown) => void
) {
  let index = 0
  try {
    const result = measureFontEnvelope(
      {
        identity: h.identity,
        capHeight: h.capHeight,
        samples: h.entries.map((e) => e.text),
      },
      (text) => {
        const entry = h.entries[index++]
        // A wrong sample or call count is a provider failure, visible to the
        // missing-evidence law instead of hiding an incorrect production read.
        return entry?.present && entry.text === text
          ? { above: entry.above, below: entry.below }
          : null
      }
    )
    observe(`envelope`, { ok: true, result })
  } catch (error) {
    observe(`envelope`, { ok: false, error: String(error) })
  }
}
function outcome(trace: readonly Observation[]) {
  return trace.find((e) => e.checkpoint === `envelope`)?.value as
    | Outcome
    | undefined
}
const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: reusable measured envelopes retain font identity and coverage; missing evidence stays unverified; sample measurements do not certify arbitrary text.`
const limits = `Finite provider extents and positive finite cap height; extraction, provider exceptions, identity reuse matching and universal sequence coverage are separate boundaries.`

oracleProperty({
  id: `font-envelope-ink`,
  owns: [`src/typography/font-envelope.ts#measureFontEnvelope`],
  law: {
    statement: `For every valid request, normalized bounds are the smallest baseline-containing interval enclosing every successful requested measurement.`,
    authority,
    limits,
  },
  histories,
  model,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const actual = outcome(trace)
    if (!actual?.ok) return pass
    return (
      differs(
        `envelope`,
        `measured ink`,
        { above: actual.result.above, below: actual.result.below },
        { above: expected.above, below: expected.below }
      ) ?? pass
    )
  },
  calibrations: [
    {
      name: `drops deepest sample`,
      law: `measured ink`,
      history: { constructed: `separate extrema` },
      corrupt: (trace) =>
        trace.map((e) => ({
          ...e,
          value: { ok: true, result: { ...model(cross), below: 0 } },
        })),
    },
  ],
})
oracleProperty({
  id: `font-envelope-scope`,
  owns: [`src/typography/font-envelope.ts#measureFontEnvelope`],
  law: {
    statement: `For every request, identity and ordered sample scope survive, every missing sample remains visible, and known holds exactly for nonempty complete evidence.`,
    authority,
    limits,
  },
  histories,
  model,
  reached,
  driver,
  check: (_h, trace, expected) => {
    const actual = outcome(trace)
    if (!actual?.ok) return pass
    return (
      differs(
        `envelope`,
        `measurement scope`,
        {
          identity: actual.result.identity,
          samples: actual.result.samples,
          missing: actual.result.missing,
          known: actual.result.known,
        },
        {
          identity: expected.identity,
          samples: expected.samples,
          missing: expected.missing,
          known: expected.known,
        }
      ) ?? pass
    )
  },
  calibrations: [
    {
      name: `certifies missing sequence`,
      law: `measurement scope`,
      history: { constructed: `missing combining sequence` },
      corrupt: (trace) =>
        trace.map((e) => ({
          ...e,
          value: { ok: true, result: { ...model(missing), known: true } },
        })),
    },
  ],
})
oracleProperty({
  id: `font-envelope-return`,
  owns: [`src/typography/font-envelope.ts#measureFontEnvelope`],
  law: {
    statement: `For every valid request, envelope measurement returns structured finite data without throwing.`,
    authority,
    limits,
  },
  histories,
  model,
  reached,
  driver,
  check: (_h, trace) => {
    const actual = outcome(trace)
    return actual?.ok &&
      Number.isFinite(actual.result?.above) &&
      Number.isFinite(actual.result?.below) &&
      typeof actual.result?.known === `boolean`
      ? pass
      : violation(
          `envelope`,
          `valid request did not return finite data`,
          `valid return`
        )
  },
  calibrations: [
    {
      name: `throws on empty evidence`,
      law: `valid return`,
      history: { constructed: `no samples` },
      corrupt: (trace) =>
        trace.map((e) => ({ ...e, value: { ok: false, error: `missing` } })),
    },
  ],
})
