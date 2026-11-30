/**
 * This oracle checks the paint instrument's one-device-pixel ink correspondence.
 * Ink is finite integer grayscale coverage, never a binary darkness threshold.
 *
 * ```ts
 * matchInk([{x:0,y:0,alpha:3}], [{x:1,y:0,alpha:3}]) // → 3 matched units
 * matchInk([{x:0,y:0,alpha:3}], [{x:2,y:0,alpha:3}]) // → 0 matched units
 * ```
 * One actual pixel cannot account for several reference pixels: each pixel's
 * coverage limits the amount it supplies or receives. For every finite pair of
 * pixel grids, matched coverage is maximal subject to each pixel's capacity and
 * Chebyshev distance at most one device pixel. This is the measurement chosen
 * for the adopted protected-input ink-retention/device-pixel-rounding law.
 * The pure model enumerates all cuts in the small bipartite graph and uses the
 * max-flow/min-cut theorem; it does not share the instrument's augmenting paths.
 * Histories vary coverage, missing rows, horizontal/vertical separation, and
 * overlapping neighborhoods. These small integer grids certify the instrument's
 * arithmetic, not browser glyphs or all antialiasing behavior.
 */
import fc from "fast-check"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import * as entry from "./ink-transport"
const pixels = fc.tuple(
  ...Array.from({ length: 4 }, () => fc.integer({ min: 0, max: 765 }))
)
const arbitrary = fc.record({
  a: pixels,
  b: pixels,
  dx: fc.integer({ min: 0, max: 3 }),
  dy: fc.integer({ min: 0, max: 3 }),
})
type H = { a: number[]; b: number[]; dx: number; dy: number }
const points = (values: number[], dx = 0, dy = 0) =>
  values.map((alpha, i) => ({
    x: (i % 2) + dx,
    y: Math.floor(i / 2) + dy,
    alpha,
  }))
oracleProperty({
  id: `paint-ink-capacity`,
  owns: [`oracles/ink-transport.ts`],
  law: {
    statement: `For every finite coverage grid, matched ink is the maximum capacity-respecting correspondence within one device pixel.`,
    authority: `Mathematical max-flow/min-cut definition of the instrument for the adopted protected-input paint law.`,
    limits: `Small integer grids; browser coverage and transport at larger sizes are separate receiving evidence.`,
  },
  histories: {
    arbitrary,
    runs: 100,
    fixedSeeds: [20261123],
    bases: 1,
    states: [`overlap`, `outside`, `zero`, `competition`],
    constructed: [
      {
        name: `competition`,
        enters: [`competition`],
        build: (h: H): H => ({
          ...h,
          a: [0, 1, 1, 0],
          b: [0, 0, 1, 1],
          dx: 1,
          dy: 0,
        }),
      },
      {
        name: `overlap`,
        enters: [`overlap`],
        build: (h: H): H => ({ ...h, dx: 1, dy: 1 }),
      },
      {
        name: `outside`,
        enters: [`outside`],
        build: (h: H): H => ({ ...h, dx: 3, dy: 3 }),
      },
      {
        name: `zero`,
        enters: [`zero`],
        build: (h: H): H => ({ ...h, a: [0, 0, 0, 0] }),
      },
    ],
  },
  model: (h: H) => {
    const a = points(h.a),
      b = points(h.b, h.dx, h.dy)
    let minimum = Infinity
    for (let mask = 0; mask < 256; mask++) {
      const left = a.map((_, i) => !!(mask & (1 << i))),
        right = b.map((_, i) => !!(mask & (1 << (i + 4))))
      if (
        a.some(
          (p, i) =>
            left[i] &&
            b.some(
              (q, j) =>
                !right[j] &&
                Math.max(Math.abs(p.x - q.x), Math.abs(p.y - q.y)) <= 1
            )
        )
      )
        continue
      const cut =
        a.reduce((sum, p, i) => sum + (left[i] ? 0 : p.alpha), 0) +
        b.reduce((sum, p, i) => sum + (right[i] ? p.alpha : 0), 0)
      minimum = Math.min(minimum, cut)
    }
    return minimum
  },
  reached: (h: H) => [
    ...(h.dx === 1 &&
    h.dy === 0 &&
    h.a.join() === `0,1,1,0` &&
    h.b.join() === `0,0,1,1`
      ? [`competition`]
      : []),
    ...(h.dx <= 1 && h.dy <= 1 ? [`overlap`] : []),
    ...(h.dx === 3 && h.dy === 3 ? [`outside`] : []),
    ...(h.a.every((n) => n === 0) ? [`zero`] : []),
  ],
  driver: (h: H, observe) => {
    const match = Reflect.get(entry, `matchInk`)
    observe(`coverage`, {
      matched:
        typeof match === `function`
          ? match(points(h.a), points(h.b, h.dx, h.dy))
          : null,
    })
  },
  check: (_h, t, m) =>
    Number.isFinite((t[0].value as { matched: number }).matched) &&
    (t[0].value as { matched: number }).matched === m
      ? pass
      : violation(
          `coverage`,
          `capacity-limited ink correspondence differs`,
          `coverage`
        ),
  calibrations: [
    {
      name: `duplicate coverage`,
      law: `coverage`,
      history: { constructed: `overlap` },
      corrupt: (t: readonly Observation[]) =>
        structuredClone(t).map((e) => {
          ;(e.value as { matched: number }).matched += 1
          return e
        }),
    },
  ],
})
