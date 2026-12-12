/**
 * This oracle owns native text-input reference placement, measured sample paint
 * and editing under the Radix and MUI adapters at loaded browser checkpoints.
 * It observes real inputs after geometry synchronization, without equating
 * requested CSS leading with the browser's internal minimum input line height.
 *
 * ```tsx
 * createRadixThemeOptions(theme) // → native input size steps with reference placement
 * createMuiThemeOptions(theme) // → native frames retain size and explicit font overrides
 * // A synchronized native input retains accents, descenders, placeholder and editing.
 * ```
 * At the fractional 12.492187023162842px boundary, Firefox can increase the
 * internal input line height. Shrinking the font's metrics to the cap box can
 * hide the discrepancy while clipping real accents and descenders in Chrome.
 * The reference baseline is frame center plus half the reference cap height;
 * the protective envelope is independent from that placement. A browser
 * baseline measurement may inform production but never chooses the target.
 *
 * For every supported input, font changes preserve its authored reference size
 * and baseline; for every measured supported sample, paint is retained relative
 * to an unclipped DOM reference; for every native size or explicit size override,
 * the frame relationships and real editing remain intact. Literal raw CSS
 * overrides stay physical and owe no normalized reference placement. Decision by Kyle
 * Mathews (GitHub KyleAMathews), 2026-11-22: normalize visible native-control
 * geometry across browsers while preserving protection, native size relations,
 * overrides, caret, selection and placeholder behavior.
 *
 * The pure model reconstructs native roles and frame dimensions from authored
 * settings. A DOM text reference predicts ordinary physical font size from
 * the exact source outline, with font-size-adjust:none. It compares ink at the
 * editor's observed baseline; the placement law separately judges that target. Both correction passes,
 * font-size updates, values and placeholders are observed. Fixed-root responsive
 * raw-CSS changes and real late loads compare automatic correction against fresh
 * synchronization. Body-root quiescence and cleanup are exercised. Paint permits one
 * device-pixel raster rounding, not missing rows of ascenders or descenders.
 * Ideal selected-face lowercase scale is measured from1cap at64x font size and independent
 * source outlines; missing faces stay unverified. Equivalent CSS adjustment
 * representations are allowed. Original-size cap estimates remain visible; browser
 * hinting may quantize small glyphs. Literal raster ink remains the paint law. The paint reference sizes itself from the raw
 * selected-face outlines rather than copying the generated control style.
 * Calibrations corrupt placement, lowercase size, paint, frame and selection independently.
 *
 * Scope: loaded horizontal text inputs, 39 demo families, regular/synthetic bold,
 * three native sizes, finite generated 12..22px base sizes (+.5px on update) and .8..1.9 leading,
 * compact/regular/extended profiles, numeric leading, Chromium/Firefox/WebKit.
 * Responsive/late raw-CSS branches retain physical sizing/family and fresh-sync
 * checks; exact-face lowercase/provenance checks cover loaded role phases only.
 * Native scroll observations distinguish positive finite movement from none;
 * the browser may choose any positive pixel offset after editing.
 * Paint checks H/Ågypqj only; arbitrary fallback, multiline/date/number/password,
 * mobile keyboards, IME/autofill and caret rasterization need separate evidence.
 * General spacing uses normalized body size independently of leading; list and
 * quote insets use 1.5 body sizes, tables 1 inline and .75 vertically.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23.
 */
import { lowercase as appearanceLowercase } from "./apparent-size-model"
import fc from "fast-check"
import { afterAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { renderNativeInputs, closeNativeInputs } from "./native-input-driver"
import type { InputOutcome } from "./native-input-driver"
import { fontIds } from "./font-fixtures"
import { codeAnchors } from "./code-font-inputs"
import { controlPhysical } from "./control-size-model"
import type { InputPlan } from "./native-input-fixture"
import { paintComplete } from "./raster-alignment"
afterAll(closeNativeInputs)
const arbitrary = fc.record({
  font: fc.constantFrom(...fontIds),
  base: fc.double({ min: 12, max: 22, noNaN: true }),
  leading: fc.double({ min: 0.8, max: 1.9, noNaN: true }),
  weight: fc.constantFrom(400 as const, 700 as const),
  profile: fc.constantFrom(
    `compact` as const,
    `regular` as const,
    `extended` as const
  ),
  override: fc.constantFrom(0, 18.5),
  update: fc.boolean(),
})
const witness = (h: InputPlan): InputPlan => ({
  ...h,
  font: `playfair-display`,
  base: 16,
  leading: 1.25,
  weight: 400,
  profile: `regular`,
  override: 0,
  update: false,
})
const histories = {
  arbitrary,
  runs: 25,
  fixedSeeds: [20261122],
  bases: 1,
  states: [
    `fractional`,
    `explicit`,
    `updates`,
    `exact-face`,
    `missing-face`,
    ...fontIds.map((f) => `font-${f}`),
  ],
  constructed: [
    {
      name: `exact input face`,
      enters: [`exact-face`],
      build: (h: InputPlan) => ({ ...witness(h), font: `inter` }),
    },
    {
      name: `missing input face`,
      enters: [`missing-face`],
      build: (h: InputPlan) => ({
        ...witness(h),
        font: `instrument-serif`,
        weight: 700 as const,
      }),
    },
    {
      name: `fractional native floor`,
      enters: [`fractional`],
      build: (h: InputPlan) => ({ ...witness(h), base: 12.492187023162842 }),
    },
    {
      name: `explicit input size`,
      enters: [`explicit`],
      build: (h: InputPlan) => ({ ...witness(h), override: 18.5 }),
    },
    {
      name: `live input update`,
      enters: [`updates`],
      build: (h: InputPlan) => ({ ...witness(h), update: true }),
    },
    ...fontIds.map((font) => ({
      name: `input font ${font}`,
      enters: [`font-${font}`],
      build: (h: InputPlan) => ({ ...witness(h), font }),
    })),
  ],
}
const outcome = (trace: readonly Observation[]) =>
  trace[0]?.value as InputOutcome | undefined
function model(h: InputPlan) {
  return (h.update ? [h.base, h.base + 0.5] : [h.base]).map((base) =>
    [...([`radix`, `mui`] as const)].flatMap((host) =>
      [1, 2, 3].map((size) => {
        const nativeSize =
          host === `radix`
            ? base * Math.exp([-0.5, -0.25, 0][size - 1] * Math.log(2))
            : base
        const S = nativeSize,
          profile = {
            compact: [1.3, 0.3, 2],
            regular: [1.5, 0.45, 2],
            extended: [2.4, 0.7, 2],
          }[h.profile]
        const H =
          host === `radix`
            ? Math.max(
                ([24, 32, 40][size - 1] * base) / 16,
                (((profile[0] + profile[1]) * 1490) / 2048) * S +
                  2 * profile[2] +
                  8
              )
            : Math.max(
                1.4375 * S + (size === 1 ? 17 : 33),
                (((profile[0] + profile[1]) * 1490) / 2048) * base +
                  2 * profile[2]
              )
        const selectedWeight = host === `radix` ? 400 : h.weight
        const face = codeAnchors.find(
          (f) =>
            f.family === h.font &&
            f.weight === selectedWeight &&
            f.style === `normal`
        )
        return {
          measurement: face
            ? {
                status: `ready`,
                resource: face.resource,
                lowercase: h.override
                  ? (h.override * face.xHeight) / face.unitsPerEm
                  : appearanceLowercase(S, face),
              }
            : { status: `unverified`, resource: null, lowercase: null },
          key: `${host}-${size}`,
          reference: S,
          size: h.override || (face ? controlPhysical(S, face) : S),
          height: H,
          weight: host === `radix` ? `400` : String(h.weight),
          font: h.font,
          indent: host === `radix` ? ([6, 8, 12][size - 1] * base) / 16 - 1 : 0,
          horizontalPadding: host === `radix` ? 0 : 14,
        }
      })
    )
  )
}
for (const law of [`placement`, `paint`, `native behavior`] as const)
  oracleProperty({
    id: `native-input-${law.replaceAll(` `, `-`)}`,
    timeout: 300000,
    owns: [
      `src/typography/control-layout.ts#createControlInputStyle`,
      `src/typography/native-inputs.ts#normalizeControlInputs`,
      `src/typography/native-inputs.ts#observeControlInputs`,
      `src/typography/font-normalization.ts#physicalFontSize`,
      `src/typography/font-normalization.ts#selectFontAnchor`,
    ],
    law: {
      statement:
        law === `placement`
          ? `For every library-sized loaded native input, reference lowercase size and reference baseline placement survive font swaps and repeated synchronization; literal raw CSS stays physical, and automatic lifecycle correction matches fresh synchronization.`
          : law === `paint`
            ? `For every tested supported text sample and placeholder, the input retains the unclipped reference ink within device-pixel raster rounding; for an unmodified hosted font, ink beyond the font's ascent and descent lines is the browser editor's clip and is not owed (prepared, self-hosted fonts owe all of it). A WebKit placeholder may paint one device row above the same text as a value; it then owes the reference exactly at that one-row offset.`
            : `For every native input size and explicit font size, native frame relationships, horizontal insets and text editing survive normalization.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: Chromium's ink cover adds 0.5 CSS px above and below the ink band, because Chromium clips input text at the line-box edge rounded to whole CSS px; WebKit's placeholder painting one device row above the same text as a value is a recorded engine limit, and the paint check allows that one row for WebKit placeholders only. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: raw CSS sizes are physical and arbitrary component overrides owe no normalized reference geometry. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: general spacing rhythm is normalized body font size, independent of line height; list/quote insets use 1.5 rhythms and table padding uses 1 rhythm inline and .75 vertically. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: consistent visible control geometry across fonts/browsers, protection, native sizes, explicit overrides and editing.`,
      limits: `Horizontal native text inputs; 39 loaded demo families, three host sizes, 12..22px base (+.5px on update), numeric .8..1.9 leading, three profiles. DPR 1 by default; ORACLE_DPR selects another, and the Windows DPR lane covers 1.25 and 1.5. Paint lanes are aligned by up to one device row before counts and mass are compared (columns by the ink matcher's one-pixel neighbourhood), and ink tops and bottoms must be within one device row unaligned (decision by Kyle Mathews, 2026-12-08). WebKit placeholders only: a sample also passes when, read one device row lower with no further shift, its tops and bottoms equal the reference's (a recorded engine limit: on a plain page WebKit painted a placeholder one row above the same text as a value at 24 of 64 sub-pixel positions, DPR 1, Raleway 700 18.5px; decision by Kyle Mathews, 2026-12-12); two rows fail. Engine by ORACLE_BROWSER. No all-glyph/fallback, mobile/IME/autofill or caret-paint guarantee. Exact-face lowercase/provenance covers loaded role phases; responsive/late raw-CSS branches compare automatic versus fresh synchronization (responsive also checks physical size/family).`,
    },
    histories,
    model,
    reached: (h) => [
      ...(h.base % 1 !== 0 ? [`fractional`] : []),
      ...(h.override ? [`explicit`] : []),
      ...(h.update ? [`updates`] : []),
      `font-${h.font}`,
      ...(codeAnchors.some(
        (f) =>
          f.family === h.font && f.weight === h.weight && f.style === `normal`
      )
        ? [`exact-face`]
        : [`missing-face`]),
    ],
    driver: async (h, observe) =>
      observe(`inputs`, await renderNativeInputs(h)),
    check: (_h, trace, expected) => {
      const o = outcome(trace),
        fail = (s: string) => violation(`inputs`, s, law),
        near = (a: number, b: number, e = 0.2) =>
          Number.isFinite(a) && Math.abs(a - b) <= e
      if (!o?.ok || o.errors.length)
        throw new Error(
          `Native-input runtime/setup failure (not a law rejection): ${o?.error || o?.errors?.join(`;`)}`
        )
      if (o.phases.length !== expected.length)
        return fail(`missing input update`)
      for (let phase = 0; phase < expected.length; phase++) {
        const p = o.phases[phase]
        if (law === `placement`) {
          for (const [first, repeat] of [
            [p.passes[0], p.passes[1]],
            [p.runtime, p.runtimeRepeat],
          ]) {
            if (first.length !== repeat.length)
              return fail(`missing repeated input`)
            for (const a of first) {
              const b = repeat.find((g) => g.key === a.key)
              if (
                !b ||
                !near(a.baseline, b.baseline, 0.01) ||
                !near(a.size, b.size, 0.01) ||
                !near(a.offset, b.offset, 0.01)
              )
                return fail(`repeated synchronization drift ${a.key}`)
            }
          }
        }
        for (const rows of [
          ...p.passes,
          p.runtime,
          p.runtimeRepeat,
          p.caps,
          p.placeholder,
        ]) {
          if (rows.length !== 6) return fail(`missing native input`)
          for (const m of expected[phase]) {
            const a = rows.find((g) => g.key === m.key),
              before = p.before.find((g) => g.key === m.key)
            if (!a || !before) return fail(`missing ${m.key}`)
            if (
              law === `placement` &&
              (!near(a.size, m.size, 0.02) ||
                !a.family.includes(m.font) ||
                a.weight !== m.weight ||
                a.measurement.status !== m.measurement.status ||
                a.measurement.resource !== m.measurement.resource ||
                (m.measurement.lowercase === null
                  ? a.measurement.lowercase !== null
                  : !near(
                      a.measurement.lowercase ?? NaN,
                      m.measurement.lowercase,
                      0.1
                    )) ||
                (!_h.override &&
                  !near(
                    a.baseline,
                    (a.height + (m.reference * 1490) / 2048) / 2
                  )))
            )
              return fail(`${m.key} reference placement ${JSON.stringify(a)}`)
            if (law === `paint`) {
              const k = a.paint,
                dpr = Number(process.env.ORACLE_DPR || 1)
              // A WebKit placeholder may sit one device row above the value's
              // text: compared one row lower, it owes the reference exactly.
              const raised =
                a.raised?.engine === `webkit` &&
                paintComplete(a.raised.paint, dpr, 0)
              if (!paintComplete(k, dpr) && !raised)
                return fail(
                  `${m.key} incomplete reference paint ${JSON.stringify(k)}`
                )
            }
            if (
              law === `native behavior` &&
              (!near(a.height, _h.override ? before.height : m.height) ||
                !near(a.width, before.width) ||
                !near(parseFloat(a.paddingLeft), m.horizontalPadding, 0.01) ||
                !near(parseFloat(a.paddingRight), m.horizontalPadding, 0.01) ||
                !near(parseFloat(a.indent), m.indent, 0.01) ||
                a.paddingLeft !== before.paddingLeft ||
                a.paddingRight !== before.paddingRight ||
                a.indent !== before.indent ||
                a.type !== `text`)
            )
              return fail(
                `${m.key} native frame/insets ${a.height} expected ${m.height}`
              )
          }
        }
        if (law === `placement`) {
          // These lifecycle branches deliberately use raw physical CSS. They
          // owe fresh synchronization, not a normalized reference-size target.
          for (const [observed, fresh] of [
            [p.responsive, p.responsiveFresh],
            [p.loaded, p.loadedFresh],
          ]) {
            if (observed.length !== fresh.length)
              return fail(`missing lifecycle receiver`)
            for (const a of observed) {
              const b = fresh.find((g) => g.key === a.key)
              if (
                !b ||
                !near(a.baseline, b.baseline, 0.01) ||
                !near(a.offset, b.offset, 0.01)
              )
                return fail(`stale lifecycle correction ${JSON.stringify(a)}`)
            }
          }
          if (
            p.lateFace.family !== `oracle-late` ||
            p.lateFace.status !== `loaded` ||
            [...p.loaded, ...p.loadedFresh].some((a) => {
              const m = expected[phase].find((m) => m.key === a.key)
              return (
                !m ||
                !a.family.includes(`oracle-late`) ||
                !near(a.size, m.size, 0.02)
              )
            }) ||
            p.responsive.length !== 6 ||
            p.loaded.length !== 6 ||
            p.responsive.some(
              (a) =>
                !near(a.size, 22, 0.02) || !a.family.includes(`source-code-pro`)
            )
          )
            return fail(`missing responsive/load receiver`)
        }
        if (law === `native behavior`) {
          if (
            p.lifecycle.runaway ||
            p.stopped.length !== 6 ||
            p.stopped.some((s) => s !== ``) ||
            p.auxiliary.nonInputOffsets.some((s: string) => s !== ``) ||
            !near(parseFloat(p.auxiliary.selectLine), p.base * _h.leading) ||
            !near(parseFloat(p.auxiliary.textareaLine), p.base * _h.leading)
          )
            return fail(
              `non-input/lifecycle ${JSON.stringify({ auxiliary: p.auxiliary, lifecycle: p.lifecycle })}`
            )
          if (p.editing.length !== 6) return fail(`missing editing receiver`)
          for (const e of p.editing)
            if (
              !e.active ||
              e.tag !== `INPUT` ||
              e.type !== `text` ||
              e.value !== `native editing` ||
              e.start !== 1 ||
              e.end !== 2 ||
              e.long.value !== `0123456789`.repeat(10).slice(0, 98) + `9` ||
              e.long.position !== 98 ||
              !e.long.scrolled
            )
              return fail(`native editing ${JSON.stringify(e)}`)
        }
      }
      return pass
    },
    calibrations: [
      ...(law === `placement`
        ? [
            {
              name: `stale lifecycle correction only`,
              law,
              history: { constructed: `input font inter` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const o = structuredClone(item.value) as InputOutcome
                  for (const p of o.phases) p.responsive[0].offset += 3
                  return { ...item, value: o }
                }),
            },
            {
              name: `late family never selected`,
              law,
              history: { constructed: `input font inter` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const o = structuredClone(item.value) as InputOutcome
                  for (const p of o.phases)
                    for (const rows of [p.loaded, p.loadedFresh])
                      for (const a of rows) a.family = `monospace`
                  return { ...item, value: o }
                }),
            },
            ...([`runtime`, `manual`] as const).map((mode) => ({
              name: `${mode} repeat drift inside placement tolerance`,
              law,
              history: { constructed: `input font inter` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const o = structuredClone(item.value) as InputOutcome
                  for (const p of o.phases) {
                    const [a, b] =
                      mode === `runtime`
                        ? [p.runtime, p.runtimeRepeat]
                        : p.passes
                    a[0].baseline += 0.1
                    b[0].baseline -= 0.1
                  }
                  return { ...item, value: o }
                }),
            })),
          ]
        : []),
      ...(law === `native behavior`
        ? [
            {
              name: `lost native horizontal scrolling`,
              law,
              history: { constructed: `input font inter` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const o = structuredClone(item.value) as InputOutcome
                  for (const p of o.phases) p.editing[0].long.scrolled = false
                  return { ...item, value: o }
                }),
            },
          ]
        : []),
      ...(law === `placement`
        ? [
            {
              name: `corrupt native lowercase geometry`,
              law,
              history: { constructed: `input font inter` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const o = structuredClone(item.value) as InputOutcome
                  for (const p of o.phases)
                    for (const a of p.runtime) a.measurement.lowercase = 99
                  return { ...item, value: o }
                }),
            },
          ]
        : []),
      ...(law === `native behavior`
        ? [
            {
              name: `corrupt native selection`,
              law,
              history: { constructed: `input font inter` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const o = structuredClone(item.value) as InputOutcome
                  for (const p of o.phases) p.editing[0].end = 1
                  return { ...item, value: o }
                }),
            },
          ]
        : []),
      ...(law === `paint`
        ? [
            {
              name: `a WebKit placeholder two device rows above the reference`,
              law,
              history: { constructed: `input font inter` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const o = structuredClone(item.value) as InputOutcome
                  const dpr = Number(process.env.ORACLE_DPR || 1)
                  for (const p of o.phases)
                    for (const a of p.placeholder) {
                      // Two rows up: one row off even after the allowance.
                      const up = (k: typeof a.paint, rows: number) => ({
                        ...k,
                        actualTop: k.referenceTop - rows / dpr,
                        actualBottom: k.referenceBottom - rows / dpr,
                      })
                      a.raised = { engine: `webkit`, paint: up(a.paint, 1) }
                      a.paint = up(a.paint, 2)
                    }
                  return { ...item, value: o }
                }),
            },
          ]
        : []),
      {
        name: `corrupt ${law}`,
        law,
        history: { constructed: `input font inter` },
        corrupt: (trace: readonly Observation[]) =>
          trace.map((item) => {
            const o = structuredClone(item.value) as InputOutcome
            for (const p of o.phases) {
              for (const rows of [
                ...p.passes,
                p.runtime,
                p.runtimeRepeat,
                p.caps,
                p.placeholder,
              ])
                for (const a of rows) {
                  if (law === `placement`) a.baseline += 4
                  if (law === `paint`) a.paint.actualCount = 0
                  if (law === `native behavior`) a.height += 10
                }
            }
            return { ...item, value: o }
          }),
      },
    ],
  })
