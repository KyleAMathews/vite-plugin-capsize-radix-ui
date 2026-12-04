/**
 * Current sizing authority: Decision by Kyle Mathews (GitHub KyleAMathews),
 * 2026-11-23: the 5:3 x-height/visible-width score replaces x-height equality;
 * line height, profile reserves, provenance and spacing retain their laws.
 *
 * This oracle owns the measurement premise at createTextStyle's normalization
 * handoff. Exact lowercase normalization needs usable design metrics; absent or
 * unusable metrics retain a finite positive normalization heuristic.
 *
 * ```ts
 * createTextStyle({...text, font:{capHeight:702,xHeight:414,unitsPerEm:1000}})
 * // → correction matching Inter's lowercase outline at the authored size
 * createTextStyle({...text, font:undefined})
 * // → finite normalization heuristic, with reference leading retained
 * ```
 * A present record is not sufficient evidence: one nonfinite metric makes its
 * exact correction unusable even when the other two remain valid. For every
 * present valid measurement within the bounded design-unit domain, the emitted correction equates the 5:3 lowercase/visible-width score to Inter. For every missing or invalid
 * measurement, the handoff remains a finite positive normalization
 * heuristic, without changing authored size, line height or profile reserves.
 * This enforces the exact-evidence and finite-output decisions by Kyle Mathews
 * (GitHub KyleAMathews), 2026-11-22; geometry and integration oracles establish
 * browser rendering under valid exact evidence.
 *
 * The model judges input metrics independently and compares the correction's
 * implied lowercase height. Physical CSS font-size may differ from the authored
 * reference size: only their normalized result is promised. Each
 * metric has constructed zero, negative, signed-zero, NaN and infinity cases;
 * positive inputs1..4096 and missing evidence are nearby passing cases.
 * Extreme ratios exercise both measurement-ratio and final physical-size overflow
 * and underflow. Inherited font-size-adjust is an input to the effective CSS
 * projection: an omitted reset must not silently acquire an ancestor correction.
 * This does not
 * identify font resources or certify browser fallback selection or glyph paint.
 * The pure projection resolves pixel font-size with no adjustment and cap-height
 * adjustment. Other exact mechanisms require a matching metric resolver; the
 * real-byte rendering oracle judges actual size independently of representation.
 */
import { physical as appearancePhysical } from "./apparent-size-model"
import fc from "fast-check"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { createTextStyle } from "../src/typography/text-style"
import { literalSize } from "./font-size-grid-model"
const invalids = [0, -0, -1, NaN, Infinity, -Infinity] as const
const fields = [`capHeight`, `xHeight`, `unitsPerEm`] as const
const arbitrary = fc.record({
  mode: fc.constantFrom(
    `valid` as const,
    `absent` as const,
    `invalid` as const,
    `overflow` as const,
    `underflow` as const,
    `physical-overflow` as const,
    `physical-zero` as const
  ),
  inheritedAdjustment: fc.constantFrom(
    `none`,
    `cap-height 0.8`,
    `ex-height 0.7`
  ),
  field: fc.constantFrom(...fields),
  bad: fc.constantFrom(...invalids),
  capHeight: fc.integer({ min: 1, max: 4096 }),
  xHeight: fc.integer({ min: 1, max: 4096 }),
  unitsPerEm: fc.integer({ min: 1, max: 4096 }),
  size: fc.double({ min: 9, max: 72, noNaN: true }),
  leading: fc.double({ min: 0.5, max: 3, noNaN: true }),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
const valid = (h: H): H => ({
  ...h,
  mode: `valid`,
  capHeight: 702,
  xHeight: 414,
  unitsPerEm: 1000,
})
const input = (h: H) =>
  h.mode === `absent`
    ? undefined
    : h.mode === `overflow`
      ? {
          capHeight: Number.MAX_VALUE,
          xHeight: Number.MIN_VALUE,
          appearance: {
            metric: `latin-prose-ui-v1` as const,
            meanGlyphWidth: Number.MIN_VALUE,
          },
          unitsPerEm: Number.MAX_VALUE,
        }
      : h.mode === `underflow`
        ? {
            capHeight: Number.MIN_VALUE,
            xHeight: Number.MAX_VALUE,
            appearance: {
              metric: `latin-prose-ui-v1` as const,
              meanGlyphWidth: Number.MAX_VALUE,
            },
            unitsPerEm: Number.MIN_VALUE,
          }
        : h.mode === `physical-overflow` || h.mode === `physical-zero`
          ? {
              capHeight: 1,
              xHeight: 1,
              appearance: {
                metric: `latin-prose-ui-v1` as const,
                meanGlyphWidth: 1,
              },
              unitsPerEm:
                h.mode === `physical-overflow`
                  ? Number.MAX_VALUE
                  : Number.MIN_VALUE,
            }
          : {
              capHeight: h.capHeight,
              xHeight: h.xHeight,
              appearance: {
                metric: `latin-prose-ui-v1` as const,
                meanGlyphWidth: 500,
              },
              unitsPerEm: h.unitsPerEm,
              ...(h.mode === `invalid` ? { [h.field]: h.bad } : {}),
            }
oracleProperty({
  id: `font-normalization-measurement-premise`,
  owns: [
    `src/typography/font-normalization.ts#physicalFontSize`,
    `src/typography/text-style.ts#createTextStyle`,
  ],
  law: {
    statement: `Usable exact measurement metrics determine an outline correction; absent, invalid or unusable arithmetic retains a finite positive normalization heuristic while preserving authored size and line height.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: exact matching measurements, visible missing or invalid evidence, provisional blended apparent sizing (2026-11-23) and finite results.`,
    limits: `Positive metrics1..4096 plus nonpositive/nonfinite fields and measurement-ratio and final-size arithmetic controls; inherited adjustment none/cap0.8/ex0.7. The text-style handoff only; resource identity/status, actual browser fallback selection and paint are separate receiving obligations. Exact projection resolves direct pixel size or cap adjustment; CSS ex/from-font/calc require an additional independent metric resolver.`,
  },
  histories: {
    arbitrary,
    runs: 100,
    fixedSeeds: [20261122],
    bases: 1,
    states: [
      `valid`,
      `absent`,
      `invalid`,
      `overflow`,
      `underflow`,
      `physical-overflow`,
      `physical-zero`,
      ...([`none`, `cap-height 0.8`, `ex-height 0.7`] as const).map(
        (parent) => `parent:${parent}`
      ),
      ...fields.flatMap((field) => invalids.map((_, i) => `${field}/${i}`)),
    ],
    constructed: [
      { name: `valid outlines`, enters: [`valid`], build: valid },
      {
        name: `absent outlines`,
        enters: [`absent`],
        build: (h: H): H => ({ ...valid(h), mode: `absent` }),
      },
      ...(
        [`overflow`, `underflow`, `physical-overflow`, `physical-zero`] as const
      ).map((mode) => ({
        name: mode,
        enters: [mode],
        build: (h: H): H => ({ ...valid(h), mode }),
      })),
      ...([`none`, `cap-height 0.8`, `ex-height 0.7`] as const).map(
        (inheritedAdjustment) => ({
          name: `inherited ${inheritedAdjustment}`,
          enters: [`parent:${inheritedAdjustment}`],
          build: (h: H): H => ({ ...valid(h), inheritedAdjustment }),
        })
      ),
      ...fields.flatMap((field) =>
        invalids.map((bad, i) => ({
          name: `invalid ${field}/${i}`,
          enters: [`invalid`, `${field}/${i}`],
          build: (h: H): H => ({ ...valid(h), mode: `invalid`, field, bad }),
        }))
      ),
    ],
  },
  model: (h) => ({
    exact: h.mode === `valid`,
    size: h.size,
    lineHeight: h.size * h.leading,
  }),
  reached: (h) => [
    h.mode,
    `parent:${h.inheritedAdjustment}`,
    ...(h.mode === `invalid`
      ? [`${h.field}/${invalids.findIndex((value) => Object.is(value, h.bad))}`]
      : []),
  ],
  driver: (h, observe) => {
    try {
      observe(`style`, {
        ok: true,
        style: createTextStyle({
          fontSize: h.size,
          lineHeight: h.leading,
          profile: { above: 1.2, below: 0.3, bleed: 1 },
          font: input(h),
        }),
      })
    } catch (error) {
      observe(`style`, { ok: false, error: String(error) })
    }
  },
  check: (h, trace, m) => {
    const o = trace[0]?.value as
      | { ok: boolean; style: Record<string, string> }
      | undefined
    const fail = (message: string) =>
      violation(`style`, message, `measurement premise`)
    if (!o?.ok || !o.style) return fail(`valid text-style call failed`)
    const cssNumber = `[+-]?(?:[0-9]+(?:\\.[0-9]+)?|\\.[0-9]+)(?:e[+-]?[0-9]+)?`
    const cssTrim = (s: string) => s.replace(/^[ \t\r\n\f]+|[ \t\r\n\f]+$/g, ``)
    const pixels = (value: unknown) => {
      if (typeof value !== `string`) return NaN
      const match = new RegExp(`^(${cssNumber})px$`, `i`).exec(cssTrim(value))
      return match ? Number(match[1]) : NaN
    }
    const physicalSize = pixels(o.style[`font-size`])
    if (
      !Number.isFinite(physicalSize) ||
      physicalSize <= 0 ||
      pixels(o.style[`line-height`]) !== m.lineHeight
    )
      return fail(`authored geometry changed`)
    const adjustment = o.style[`font-size-adjust`] ?? h.inheritedAdjustment
    if (typeof adjustment !== `string`) return fail(`normalization is unusable`)
    const direct = cssTrim(adjustment).toLowerCase() === `none`
    const matched = new RegExp(
      `^(cap-height|ex-height)[ \\t\\r\\n\\f]+(${cssNumber})$`,
      `i`
    ).exec(cssTrim(adjustment))
    const metric = matched?.[1].toLowerCase(),
      ratio = Number(matched?.[2])
    if (!direct && (!matched || !Number.isFinite(ratio) || ratio <= 0))
      return fail(`normalization is unusable`)
    if (!m.exact) return pass
    // Project either representation to the promised physical lowercase height.
    // A raw font-size equality would reject valid portable CSS normalization.
    const physical = direct
      ? physicalSize
      : metric === `cap-height`
        ? (physicalSize * ratio) / (h.capHeight / h.unitsPerEm)
        : NaN
    if (!direct && metric !== `cap-height`)
      return fail(
        `exact projection needs the reported metric premise; use the real-byte rendering oracle to resolve this representation`
      )
    return Math.abs(
      physical -
        literalSize(
          appearancePhysical(m.size, {
          xHeight: h.xHeight,
          unitsPerEm: h.unitsPerEm,
            appearance: { meanGlyphWidth: 500 },
          })
        )
    ) < 1e-9
      ? pass
      : fail(`exact correction misses the provisional apparent-size score`)
  },
  calibrations: [
    ...[
      `font-size suffix`,
      `line-height suffix`,
      `unitless font-size`,
      `wrong unit`,
      `trailing adjustment`,
      `numeric adjustment`,
      `font dangling dot`,
      `font dangling exponent`,
      `metric dangling dot`,
      `NBSP outer`,
      `NBSP separator`,
    ].map((fault) => ({
      name: fault,
      law: `measurement premise`,
      history: { constructed: `valid outlines` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => {
          const o = item.value as { style: Record<string, string> }
          const s = o.style
          const patch =
            fault === `font dangling dot`
              ? { "font-size": `16.px` }
              : fault === `font dangling exponent`
                ? { "font-size": `16.e0px` }
                : fault === `metric dangling dot`
                  ? { "font-size-adjust": `cap-height 1.` }
                  : fault === `NBSP outer`
                    ? { "font-size": `\u00a0${s[`font-size`]}\u00a0` }
                    : fault === `NBSP separator`
                      ? {
                          "font-size-adjust": `cap-height\u00a01`,
                        }
                      : fault === `font-size suffix`
                        ? {
                            "font-size": `${parseFloat(s[`font-size`])}bananas`,
                          }
                        : fault === `line-height suffix`
                          ? {
                              "line-height": `${parseFloat(s[`line-height`])}bananas`,
                            }
                          : fault === `unitless font-size`
                            ? {
                                "font-size": String(parseFloat(s[`font-size`])),
                              }
                            : fault === `wrong unit`
                              ? {
                                  "font-size": `${parseFloat(s[`font-size`])}em`,
                                }
                              : fault === `trailing adjustment`
                                ? {
                                    "font-size-adjust": `${s[`font-size-adjust`]} garbage`,
                                  }
                                : { "font-size-adjust": 42 }
          return { ...item, value: { ...o, style: { ...s, ...patch } } }
        }),
    })),
    {
      name: `unusable fallback`,
      law: `measurement premise`,
      history: { constructed: `absent outlines` },
      corrupt: (trace) =>
        trace.map((o) => ({
          ...o,
          value: {
            ...(o.value as object),
            style: {
              ...(o.value as { style: Record<string, string> }).style,
              "font-size-adjust": `cap-height Infinity`,
            },
          },
        })),
    },
  ],
})
