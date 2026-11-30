/**
 * This oracle owns inline-source and block-self relationships at resolveCodeRole.
 * Inline code follows the normalized surrounding lowercase height; block code
 * uses its own apparent-size score. Both retain the requested reference size.
 *
 * ```ts
 * resolveCodeRole({fontSize:16,source,code},fonts) // → source-relative lowercase height
 * resolveCodeRole({fontSize:16,source,code,codeBlock:true},fonts) // → code's independent score
 * ```
 * For every complete source/code pair, inline code conserves the surrounding
 * actual lowercase height after apparent normalization; blocks independently
 * conserve the code face's blended apparent size. Decision by Kyle Mathews
 * (GitHub KyleAMathews), 2026-11-23: implement blended normalization while
 * retaining automatic inline lowercase relationships and separate block sizing.
 * A pure direct-power model uses generated exact anchors; the extreme witness
 * covers representable final answers despite an underflowing x/U or overflowing source em. No
 * browser face selection, role subordination or paint is claimed at this boundary.
 */
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { resolveCodeRole } from "../src/typography/code-roles"
import fc from "fast-check"
const inter = {
  family: `Inter`,
  weight: 400,
  style: `normal` as const,
  synthesis: `none` as const,
  resource: `inter`,
  capHeight: 1490,
  xHeight: 1118,
  unitsPerEm: 2048,
  appearance: {
    metric: `latin-prose-ui-v1` as const,
    meanGlyphWidth: 214949 / 238,
  },
}
const sources = [
  {
    ...inter,
    family: `Wide`,
    resource: `wide`,
    appearance: { ...inter.appearance, meanGlyphWidth: 1400 },
  },
  {
    ...inter,
    family: `Tiny`,
    resource: `tiny`,
    xHeight: 1e-200,
    unitsPerEm: 1e200,
    appearance: { ...inter.appearance, meanGlyphWidth: 1e200 },
  },
  {
    ...inter,
    family: `Large em`,
    resource: `large-em`,
    xHeight: 0.1,
    unitsPerEm: 1e307,
    appearance: { ...inter.appearance, meanGlyphWidth: 0.1 },
  },
]
const arbitrary = fc.record({
  sourceIndex: fc.integer({ min: 0, max: sources.length - 1 }),
  codeBlock: fc.boolean(),
  size: fc.double({ min: 9, max: 72, noNaN: true }),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
oracleProperty({
  id: `code-size-relationship`,
  owns: [`src/typography/code-roles.ts#resolveCodeRole`],
  law: {
    statement: `Inline code conserves the normalized surrounding lowercase height and block code its own apparent score, when final geometry is representable.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: provisional sizing with automatic inline matching and separate block reference size.`,
    limits: `Exact static records, three algebraic source families with generated9..72px sizes, positive representable final geometry; actual CSS application is a separate receiver.`,
  },
  histories: {
    arbitrary,
    runs: 100,
    fixedSeeds: [20261124],
    bases: 1,
    states: [`inline`, `block`, `extreme-ratio`, `source-em-overflow`],
    constructed: sources.flatMap((_source, sourceIndex) =>
      [false, true].map((codeBlock) => ({
        name: `source ${sourceIndex} ${codeBlock ? `block` : `inline`}`,
        enters: [
          codeBlock ? `block` : `inline`,
          ...(sourceIndex === 1 ? [`extreme-ratio`] : []),
          ...(sourceIndex === 2 ? [`source-em-overflow`] : []),
        ],
        build: (h: H): H => ({ ...h, sourceIndex, codeBlock }),
      }))
    ),
  },
  reached: (h) => [
    h.codeBlock ? `block` : `inline`,
    ...(h.sourceIndex === 1 ? [`extreme-ratio`] : []),
    ...(h.sourceIndex === 2 ? [`source-em-overflow`] : []),
  ],
  model: (h) => {
    const target = h.codeBlock ? inter : sources[h.sourceIndex]
    // Units cancel before arithmetic: lower = size * InterScore * (x/width)^(3/8).
    const reference =
      (inter.xHeight / inter.unitsPerEm) ** (5 / 8) *
      (inter.appearance.meanGlyphWidth / inter.unitsPerEm) ** (3 / 8)
    const lower =
      (h.size * reference * target.xHeight ** (3 / 8)) /
      target.appearance.meanGlyphWidth ** (3 / 8)
    return {
      x: lower,
      physical: h.codeBlock
        ? h.size
        : (lower * inter.unitsPerEm) / inter.xHeight,
    }
  },
  driver: (h, observe) => {
    try {
      observe(
        `code`,
        resolveCodeRole(
          {
            fontSize: h.size,
            source: sources[h.sourceIndex],
            code: inter,
            codeBlock: h.codeBlock,
          },
          [sources[h.sourceIndex], inter]
        )
      )
    } catch (error) {
      observe(`code`, { error: String(error) })
    }
  },
  check: (_h, trace, m) => {
    const o = trace[0]?.value as {
      status: string
      xHeight: number
      physicalFontSize: number
    }
    return o?.status === `ready` &&
      Math.abs(o.xHeight / m.x - 1) < 1e-10 &&
      Math.abs(o.physicalFontSize / m.physical - 1) < 1e-10
      ? pass
      : violation(
          `code`,
          `source-relative lowercase geometry differs`,
          `code relationship`
        )
  },
  calibrations: [
    {
      name: `fixed Inter lowercase`,
      law: `code relationship`,
      history: { constructed: `source 0 inline` },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: { ...(t.value as object), xHeight: 0 },
        })),
    },
  ],
})
