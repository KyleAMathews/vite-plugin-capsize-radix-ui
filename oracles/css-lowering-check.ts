// The model and check shared by the CSS lowering oracles. Both compare two
// stylesheets' computed values on one generated document.
import { pass, violation, type Observation } from "@tanstack/oracles"
import type { WidthObservation } from "./css-lowering-driver"
import type { FixturePlan } from "./css-lowering-fixture"

export const law = `computed equivalence`

// A model of what must be read: every element, its generated boxes, at every
// width. It never reads production or the reference stylesheet.
export function model(plan: FixturePlan) {
  const keys = plan.elements.flatMap((e) => [
    e.key,
    `${e.key}::before`,
    `${e.key}::after`,
    ...(e.tag === `li` ? [`${e.key}::marker`] : []),
    ...(e.tag === `input` || e.tag === `textarea`
      ? [`${e.key}::placeholder`]
      : []),
  ])
  return { widths: plan.widths, keys: keys.sort() }
}

export function check(
  _plan: FixturePlan,
  trace: ReadonlyArray<Observation>,
  expected: ReturnType<typeof model>
) {
  const refusal = trace.find((o) => o.checkpoint === `refusal`)
  if (refusal) {
    const r = refusal.value as { reference: string; production: string }
    return r.reference === r.production
      ? pass
      : violation(`refusal`, `compilers refuse differently`, law, {
          actual: r.production,
          expected: r.reference,
        })
  }
  const readings = trace
    .filter((o) => o.checkpoint === `width`)
    .map((o) => o.value as WidthObservation)
  for (const width of expected.widths) {
    const reading = readings.find((r) => r.width === width)
    if (!reading)
      return violation(`width ${width}`, `no reading at ${width}px`, law)
    for (const side of [reading.reference, reading.production]) {
      const keys = Object.keys(side.standard).sort()
      if (keys.join() !== expected.keys.join())
        return violation(
          `width ${width}`,
          `the reading does not cover the document's elements`,
          law,
          { actual: keys.length, expected: expected.keys.length }
        )
    }
    const tolerated = new Set(reading.tolerated)
    const differing = expected.keys.filter(
      (k) =>
        (reading.reference.standard[k] !== reading.production.standard[k] ||
          reading.reference.tokens[k] !== reading.production.tokens[k]) &&
        !tolerated.has(k)
    )
    if (differing.length)
      return violation(
        `width ${width}`,
        `${differing.length} computed values differ at ${width}px: ` +
          reading.detail
            .slice(0, Number(process.env.ORACLE_DETAIL ?? 6))
            .map(
              (d) => `${d.key} ${d.property}: ${d.reference} → ${d.production}`
            )
            .join(`; `),
        law,
        { actual: reading.detail, expected: differing.slice(0, 20) }
      )
  }
  return pass
}
