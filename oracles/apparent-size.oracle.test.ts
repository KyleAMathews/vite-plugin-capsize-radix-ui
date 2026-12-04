/**
 * This oracle owns provisional apparent-size normalization at physicalFontSize.
 * One uniform physical em equates the fixed Latin score to Inter's score while
 * preserving authored line height and profile geometry at createTextStyle.
 *
 * ```ts
 * physicalFontSize(16, inter) // → 16 physical pixels
 * physicalFontSize(16, widerFace) // → smaller em even with the same x-height
 * physicalFontSize(16, missingWidth) // → 16 physical pixels, no guessed width
 * ```
 * Matching lowercase height alone oversizes wide fonts. For every usable exact
 * record, actual x-height contributes 5/8 and frequency-weighted visible glyph
 * width contributes 3/8 to the geometric score. For every design-unit rescaling,
 * the physical result is unchanged; capital height does not participate. For
 * every missing or invalid appearance premise, ordinary physical sizing remains.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: adopt the frozen
 * in-progress resizing candidate pending the third experiment.
 *
 * The independent model uses an eighth root of normalized integer powers. The
 * driver observes CSS and physical size, including errors, without measuring its
 * own expected result. Power witnesses separate width and lowercase exponents;
 * missing/wrong-version/nonpositive/nonfinite width histories bound readiness.
 * This score is provisional Latin evidence, not perceptual equality for every
 * script, weight, style or observer; font-byte extraction has a separate receiver.
 */
import fc from "fast-check"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { physicalFontSize } from "../src/typography/font-normalization"
import { createTextStyle } from "../src/typography/text-style"
import { physical } from "./apparent-size-model"
import { literalSize } from "./font-size-grid-model"
const modes = [
  `valid`,
  `missing-font`,
  `invalid-x`,
  `invalid-units`,
  `invalid-cap`,
  `tiny-score`,
  `huge-score`,
  `identity`,
  `x-power`,
  `width-power`,
  `missing`,
  `wrong-metric`,
  `zero`,
  `negative`,
  `nan`,
  `infinity`,
] as const
const arbitrary = fc.record({
  mode: fc.constantFrom(...modes),
  x: fc.integer({ min: 100, max: 2000 }),
  width: fc.integer({ min: 100, max: 2000 }),
  units: fc.integer({ min: 500, max: 4096 }),
  cap: fc.integer({ min: 1, max: 4096 }),
  size: fc.double({ min: 9, max: 72, noNaN: true }),
  leading: fc.double({ min: 0.7, max: 3, noNaN: true }),
  factor: fc.integer({ min: 2, max: 16 }),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
const input = (h: H) => {
  const f = {
    capHeight: h.cap,
    xHeight: h.x,
    unitsPerEm: h.units,
    appearance: {
      metric: `latin-prose-ui-v1` as const,
      meanGlyphWidth: h.width,
    },
  }
  if (h.mode === `invalid-x`) f.xHeight = NaN
  if (h.mode === `invalid-units`) f.unitsPerEm = 0
  if (h.mode === `invalid-cap`) f.capHeight = Infinity
  if (h.mode === `tiny-score` || h.mode === `huge-score`) {
    f.xHeight = 2 ** (h.mode === `tiny-score` ? -1000 : 1000)
    f.unitsPerEm = 1
    f.appearance.meanGlyphWidth = f.xHeight
  }
  if (h.mode === `identity`)
    Object.assign(f, {
      xHeight: 1118,
      unitsPerEm: 2048,
      appearance: {
        metric: `latin-prose-ui-v1` as const,
        meanGlyphWidth: 214949 / 238,
      },
    })
  if (h.mode === `x-power`) f.xHeight *= 256
  if (h.mode === `width-power`) f.appearance.meanGlyphWidth *= 256
  if (h.mode === `wrong-metric`)
    f.appearance.metric = `other` as `latin-prose-ui-v1`
  if (h.mode === `zero`) f.appearance.meanGlyphWidth = 0
  if (h.mode === `negative`) f.appearance.meanGlyphWidth = -1
  if (h.mode === `nan`) f.appearance.meanGlyphWidth = NaN
  if (h.mode === `infinity`) f.appearance.meanGlyphWidth = Infinity
  return h.mode === `missing` ? { ...f, appearance: undefined } : f
}
oracleProperty({
  id: `apparent-size`,
  owns: [
    `src/typography/font-normalization.ts#physicalFontSize`,
    `src/typography/text-style.ts#createTextStyle`,
  ],
  law: {
    statement: `Every usable versioned outline record equates its fixed 5:3 geometric appearance score to Inter with one uniform scale; missing or invalid appearance uses physical CSS sizing, and semantic geometry stays independent.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: implement provisional resizing law.`,
    limits: `Bounded Latin outline records and invalid appearance premises; no claim of universal perceptual equality or font-byte validity.`,
  },
  histories: {
    arbitrary,
    runs: 100,
    fixedSeeds: [20261123],
    bases: 1,
    states: [...modes],
    constructed: modes.map((mode) => ({
      name: mode,
      enters: [mode],
      build: (h: H): H => ({ ...h, mode }),
    })),
  },
  reached: (h) => [h.mode],
  model: (h) => ({
    size: [
      `valid`,
      `identity`,
      `x-power`,
      `width-power`,
      `tiny-score`,
      `huge-score`,
    ].includes(h.mode)
      ? physical(h.size, input(h))
      : h.size,
    line: h.size * h.leading,
  }),
  driver: (h, observe) => {
    try {
      const f = input(h)
      observe(`size`, {
        value: physicalFontSize(
          h.size,
          h.mode === `missing-font` ? undefined : f
        ),
        rescaled: physicalFontSize(
          h.size,
          h.mode === `missing-font`
            ? undefined
            : {
                ...f,
                xHeight: f.xHeight * h.factor,
                capHeight: f.capHeight * h.factor,
                unitsPerEm: f.unitsPerEm * h.factor,
                appearance: f.appearance
                  ? {
                      ...f.appearance,
                      meanGlyphWidth: f.appearance.meanGlyphWidth * h.factor,
                    }
                  : undefined,
              }
        ),
        capital: physicalFontSize(
          h.size,
          h.mode === `missing-font`
            ? undefined
            : { ...f, capHeight: f.capHeight + 1 }
        ),
        style: createTextStyle({
          fontSize: h.size,
          lineHeight: h.leading,
          profile: { above: 1.2, below: 0.3, bleed: 1 },
          font: h.mode === `missing-font` ? undefined : f,
        }),
      })
    } catch (error) {
      observe(`size`, { error: String(error) })
    }
  },
  check: (_h, trace, m) => {
    const o = trace[0]?.value as {
      value: number
      rescaled: number
      capital: number
      style: Record<string, string>
    }
    const near = (a: number, b: number) =>
      Number.isFinite(a) && a > 0 && Math.abs(a / b - 1) <= 1e-10
    return o &&
      near(o.value, m.size) &&
      near(o.rescaled, m.size) &&
      near(o.capital, m.size) &&
      near(parseFloat(o.style?.[`font-size`]), literalSize(m.size)) &&
      near(parseFloat(o.style?.[`line-height`]), m.line) &&
      o.style?.[`font-size-adjust`] === `none` &&
      o.style?.[`padding-block-start`] ===
        `calc(${1.2 * ((_h.size * 1490) / 2048) + 1}px - 1ex)` &&
      o.style?.[`padding-block-end`] ===
        `${0.3 * ((_h.size * 1490) / 2048) + 1}px`
      ? pass
      : violation(
          `size`,
          `appearance score or independent line geometry differs`,
          `apparent size`
        )
  },
  calibrations: [
    {
      name: `constant physical result`,
      law: `apparent size`,
      history: { constructed: `width-power` },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: { ...(t.value as object), value: 1 },
        })),
    },
  ],
})
