/**
 * This oracle owns reference placement in protected native control labels at
 * loaded rendered checkpoints of the Radix and MUI theme adapters. The shared
 * CSS helper, adapter label receivers and Radix minimum-height calculation
 * preserve the familiar reference size while fonts and profiles change.
 *
 * ```tsx
 * createRadixThemeOptions(theme) // → native size choices keep their text roles
 * createMuiThemeOptions(theme) // → protected labels use reference placement
 * <Button><span className="type-control-label">Ågypqj</span></Button>
 * // → profile padding protects the label without centering that padding
 * ```
 * Centering an asymmetric padded label moves its baseline. An extended profile
 * can also make a MUI outlined button grow from its native 32px to over 52px.
 * The reference line box determines placement; the profile envelope determines
 * protection; each host retains its native frame and size relationships.
 * For every supported control label, the baseline is reference-centered and
 * its margin box equals the role line height while its padded bounds retain
 * the selected profile. For every native control size, typography remains the
 * native role. For every native control with exact selected-face measurements,
 * its actual lowercase height matches the independent blended-score prediction
 * at that native size; missing
 * evidence stays visibly unverified. Radix's profile minimum uses reference dimensions rather
 * than the selected font's incidental cap unit. Decision by Kyle Mathews
 * (GitHub KyleAMathews), 2026-11-22: shared internal control geometry for
 * consistent controls across fonts, retaining native size choices.
 *
 * The model reconstructs native size mappings from their documented roles
 * and reference geometry from authored options. Frame height is a receiving
 * input to the reference-centering relation, not an expected token. Loaded
 * controls at all three sizes are observed in both hosts; standalone MUI
 * receivers prevent semantic root CSS from hiding missing adapter settings.
 * Constructed histories cover the demo families, zero bleed, asymmetric
 * profiles, fractional size, normal leading and updates. Each law has its
 * own corrupted-observation calibration. The browser loads the same exact
 * normal/italic resources that the independent evidence catalog names. Complete
 * source-shaped runs infer scale at original size with matching tracking and
 * kerning context; default and tracked source advances stay distinct. Native editor sidecars observe
 * styles, not anonymous native glyph paint. Physical CSS em is distinct from
 * the authored reference size used for line height and profile/control geometry.
 * The driver calls instrumented public
 * factories before handing plain configuration to actual native components.
 *
 * Scope: direct one-line protected label receivers, numeric, bundled SSR normal or measured custom Inter-normal
 * leading, Chrome, 39 demo families, base12..22, scale1.2..2.5 and .15px layout
 * rounding. Native input font/line-height and outer frames are observable,
 * but editable glyph baselines, anonymous text, multiline controls, exhaustive
 * glyph paint and a universal native minimum-height policy are not certified.
 */
import { referenceLineHeight } from "./reference-provider-model"

import {
  physical as appearancePhysical,
  lowercase as appearanceLowercase,
} from "./apparent-size-model"
import fc from "fast-check"
import { appendFileSync } from "node:fs"
import { afterAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import {
  renderIntegration,
  closeIntegrationBrowser,
} from "./integration-browser-driver"
import { fontIds } from "./font-fixtures"
import { literalSize, computedProduct } from "./font-size-grid-model"
import { receivingBrowserChoice } from "./browser-launch"
import { anchor } from "./code-font-inputs"
import { advancePolicyFor } from "./source-text-observation"
import type { IntegrationPlan } from "./integration-fixture"
afterAll(closeIntegrationBrowser)
function debug(value: unknown) {
  if (!process.env.ORACLE_DEBUG) return
  const line = JSON.stringify(value)
  console.error(line)
  if (process.env.ORACLE_DEBUG_FILE)
    appendFileSync(process.env.ORACLE_DEBUG_FILE, `${line}\n`)
}
const arbitrary = fc.record({
  controls: fc.constant(true),
  controlStyleOrder: fc.boolean(),
  bodyWeight: fc.constantFrom(400 as const, 700 as const),
  headingWeight: fc.constant(400 as const),
  bodyColor: fc.constant(`rgb(31, 40, 60)`),
  headingColor: fc.constant(`rgb(30, 50, 70)`),
  base: fc.double({ min: 12, max: 22, noNaN: true }),
  ratio: fc.double({ min: 1.2, max: 2.5, noNaN: true }),
  leading: fc.double({ min: 0.8, max: 1.9, noNaN: true }),
  heading: fc.constant(1.1),
  normal: fc.boolean(),
  referenceMode: fc.constantFrom(
    `default` as const,
    `custom-complete` as const
  ),
  above: fc.double({ min: 1, max: 3.5, noNaN: true }),
  below: fc.double({ min: 0, max: 1.2, noNaN: true }),
  bleed: fc.double({ min: 0, max: 4, noNaN: true }),
  density: fc.double({ min: 0.5, max: 1.5, noNaN: true }),
  gap: fc.constant(4),
  margin: fc.constant(0),
  font: fc.constantFrom(...fontIds),
  headingFont: fc.constant(`inter`),
  codeFont: fc.constant(`source-code-pro`),
  width: fc.constant(1000),
  responsive: fc.constant(false),
  portal: fc.constant(false),
  updates: fc.integer({ min: 0, max: 2 }),
})
const witness = (h: IntegrationPlan): IntegrationPlan => ({
  ...h,
  controls: true,
  base: 16,
  ratio: 2,
  leading: 1.25,
  normal: false,
  referenceMode: `custom-complete`,
  above: 2.4,
  below: 0.7,
  bleed: 2,
  density: 1,
  font: `inter`,
  bodyWeight: 400,
  updates: 0,
})
type Geometry = {
  key: string
  height: number
  size: number
  line: number
  referenceLine: number
  weight: string
  ordinary: {
    display: string
    overflow: string
    textOverflow: string
    whiteSpace: string
  } | null
  family: string
  adjust: string
  lowercase: number | null
  measurement: {
    status: `ready` | `unverified` | `failed`
    resource: string | null
    text?: string
    advance?: number
    advancePolicy?: string
    context?: {
      tracking: number
      kerning: string
      features: string
      ligatures: string
      variations: string
      stretch: string
      wordSpacing: string
      textRendering: string
    }
  }
  baseline: number | null
  above: number | null
  below: number | null
  marginStart: number
  marginEnd: number
  labelHeight: number
}
type Phase = {
  nested: { radix: { controls: Geometry[] }; mui: { controls: Geometry[] } }
  reference: Record<string, number>
  radix: { controls: Geometry[] }
  mui: { controls: Geometry[]; isolatedControls: Geometry[] }
}
type Outcome = {
  ok: boolean
  error?: string
  errors: string[]
  results: Phase[]
}
const fixedControl: IntegrationPlan = {
  controls: true,
  controlStyleOrder: false,
  bodyWeight: 400,
  headingWeight: 400,
  bodyColor: `rgb(31, 40, 60)`,
  headingColor: `rgb(30, 50, 70)`,
  base: 16,
  ratio: 2,
  leading: 1.25,
  heading: 1.1,
  normal: false,
  referenceMode: `custom-complete`,
  above: 2.4,
  below: 0.7,
  bleed: 2,
  density: 1,
  gap: 4,
  margin: 0,
  font: `inter`,
  headingFont: `inter`,
  codeFont: `source-code-pro`,
  width: 1000,
  responsive: false,
  portal: false,
  updates: 0,
}
const histories = {
  fixed: [
    { name: `MUI trim-unit reconstruction`, history: fixedControl },
    {
      name: `native control weight`,
      history: {
        ...fixedControl,
        font: `josefin-sans`,
        bodyWeight: 700 as const,
      },
    },
  ],
  arbitrary,
  runs: 25,
  fixedSeeds: [20261122],
  bases: 1,
  states: [
    `outer-styles-last`,
    `icon-taller-than-line`,
    `deep`,
    `zero-bleed`,
    `fractional`,
    `normal`,
    `default-normal`,
    `custom-normal`,
    `updates`,
    `native-weight-differs`,
    `tracked-shaping`,
    ...fontIds.map((f) => `font-${f}`),
  ],
  constructed: [
    {
      name: `tracked exact source controls`,
      enters: [`tracked-shaping`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        font: `work-sans`,
        base: 12,
        ratio: 1.2,
        leading: 0.8,
        above: 1,
        below: 0,
        bleed: 0,
      }),
    },
    {
      name: `outer stylesheet follows nested theme`,
      enters: [`outer-styles-last`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        controlStyleOrder: true,
      }),
    },
    {
      name: `icon taller than line`,
      enters: [`icon-taller-than-line`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        base: 12,
        leading: 0.8,
        above: 1,
        below: 0,
        bleed: 0,
      }),
    },
    { name: `extended reference controls`, enters: [`deep`], build: witness },
    {
      name: `zero bleed and minimal ascent`,
      enters: [`zero-bleed`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        above: 1,
        below: 0,
        bleed: 0,
      }),
    },
    {
      name: `fractional reference controls`,
      enters: [`fractional`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        base: 15.5,
        density: 0.7,
      }),
    },
    {
      name: `normal leading controls`,
      enters: [`normal`, `custom-normal`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        normal: true,
      }),
    },
    {
      name: `bundled normal controls`,
      enters: [`normal`, `default-normal`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        normal: true,
        referenceMode: `default`,
      }),
    },
    {
      name: `updated reference controls`,
      enters: [`updates`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        updates: 2,
      }),
    },
    ...[`josefin-sans`, `literata`].map((font) => ({
      name: `native weight differs ${font}`,
      enters: [`native-weight-differs`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        font,
        bodyWeight: 700 as const,
      }),
    })),
    ...fontIds.map((font) => ({
      name: `control font ${font}`,
      enters: [`font-${font}`],
      build: (h: IntegrationPlan): IntegrationPlan => ({ ...witness(h), font }),
    })),
  ],
}
const engine = receivingBrowserChoice().engine
function outcome(trace: readonly Observation[]) {
  return trace[0]?.value as Outcome | undefined
}
// Host-native role coefficients are independent inputs to this placement model.
// Omitted normal uses pinned Inter metrics; complete custom normal uses the
// separately measured, unmodified Inter table supplied to the provider.
function model(h: IntegrationPlan, trace: readonly Observation[]) {
  const measures = (
    settings: IntegrationPlan,
    base: number,
    reference: Record<string, number>
  ) => ({
    base,
    density: settings.density,
    font: settings.font,
    weight: settings.bodyWeight,
    bodyLine: referenceLineHeight(settings, base, reference),
    role: (host: string, size: number, kind: string) => {
      const S =
        host === `radix`
          ? base *
            Math.exp([-0.5, -0.25, 0][size - 1] * Math.log(settings.ratio))
          : base *
            (kind === `button` || kind === `icon`
              ? [13 / 14, 1, 15 / 14][size - 1]
              : 1)
      const line =
        host === `radix` && kind !== `input`
          ? settings.normal
            ? referenceLineHeight(
                settings,
                base * settings.ratio ** [-0.5, -0.25, 0][size - 1],
                reference
              )
            : S * settings.leading
          : settings.normal
            ? referenceLineHeight(settings, base, reference)
            : base * settings.leading
      const weight =
        host === `radix`
          ? kind === `input`
            ? 400
            : kind === `button` || kind === `icon`
              ? 500
              : settings.bodyWeight
          : settings.bodyWeight
      const exact = anchor(settings.font, weight)
      // A control's font size is its snapped reference literal times the
      // face's font-scale: a calc product, raw in Chrome and stored in Firefox.
      const literal = literalSize(S)
      return {
        weight,
        measuredResource: exact?.resource ?? null,
        lowercase: exact ? appearanceLowercase(S, exact) : null,
        size: S,
        physicalSize: exact
          ? computedProduct(literal, appearancePhysical(1, exact), engine)
          : literal,
        line,
        cap: (S * 1490) / 2048,
        above: ((S * 1490) / 2048) * settings.above + settings.bleed,
        below: ((S * 1490) / 2048) * settings.below + settings.bleed,
      }
    },
  })
  return Array.from({ length: h.updates + 1 }, (_, phase) => ({
    ...measures(
      h,
      h.base + (phase ? 0.5 : 0),
      outcome(trace)?.results?.[phase]?.reference ?? {}
    ),
    nested: measures(
      {
        ...h,
        normal: false,
        density: 1,
        font: `inter`,
        bodyWeight: 400,
        ratio: 2,
        leading: 1.5,
        above: 1.5,
        below: 0.45,
        bleed: 2,
      },
      14,
      {}
    ),
  }))
}
for (const law of [
  `reference placement`,
  `native roles`,
  `lowercase scale`,
] as const)
  oracleProperty({
    id: `integration-control-${law.replaceAll(` `, `-`)}`,
    timeout: 180_000,
    owns: [
      `src/typography/typography.ts#Typography.toJSON`,
      `src/typography/mui.ts#createMuiThemeOptions`,
      `src/typography/radix.ts#createRadixThemeOptions`,
    ],
    law: {
      statement:
        law === `reference placement`
          ? `For every protected native label, reference centering and a role-sized margin box coexist with profile padding.`
          : law === `native roles`
            ? `For every native size, the host text role and reference-based frame dimensions survive font and profile changes.`
            : `For every native control with usable exact selected-face appearance evidence, actual lowercase height agrees with the independent blended-score prediction for that native role; missing exact evidence stays visibly unverified.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: provisional apparent-size normalization uses a geometric blend of 5/8 actual lowercase height and 3/8 visible width; lowercase heights may vary across fonts. Omitted normal uses bundled Inter metrics for synchronous SSR; complete supplied custom snapshots use exact requested keys. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: shared internal control geometry for consistent controls across fonts, retaining native size choices.`,
      limits: `Direct one-line span labels at three native sizes, 39 loaded demo families, .15px layout rounding and .05px source-run scale tolerance, numeric, bundled SSR normal or measured custom normal leading; missing exact face measurements remain visible and unverified. Input glyph baselines and universal clipping are unverified.`,
    },
    histories,
    model,
    reached: (h, trace) => [
      ...(anchor(h.font, h.bodyWeight)?.advances[`Ågypqj`] !==
        anchor(h.font, h.bodyWeight)?.trackedAdvances[`Ågypqj`] &&
      outcome(trace)?.results?.some((p) =>
        p.radix?.controls?.some(
          (row) =>
            row.measurement?.resource ===
              anchor(h.font, h.bodyWeight)?.resource &&
            Number.isFinite(row.measurement?.context?.tracking) &&
            row.measurement.context!.tracking !== 0 &&
            // Work Sans's tracked tables differ from its ordinary advances in
            // Blink and from Blink's tracked table in Gecko and WebKit, so a
            // wrong policy is visible in every engine (advancePolicyFor).
            [
              `trackedAdvances`,
              `trackedUnkernedAdvances`,
              `trackedKeepCaltAdvances`,
              `trackedKeepCaltUnkernedAdvances`,
            ].includes(row.measurement.advancePolicy ?? ``)
        )
      )
        ? [`tracked-shaping`]
        : []),
      ...(h.controlStyleOrder ? [`outer-styles-last`] : []),
      ...(h.base * h.leading < 16 && !h.normal
        ? [`icon-taller-than-line`]
        : []),
      ...(h.above >= 2.4 ? [`deep`] : []),
      ...(h.bleed === 0 ? [`zero-bleed`] : []),
      ...(h.base % 1 !== 0 ? [`fractional`] : []),
      ...(h.normal ? [`normal`] : []),
      ...(h.normal && h.referenceMode === `default` ? [`default-normal`] : []),
      ...(h.normal && h.referenceMode === `custom-complete`
        ? [`custom-normal`]
        : []),
      ...(h.updates > 0 ? [`updates`] : []),
      ...(h.bodyWeight === 700 && [`josefin-sans`, `literata`].includes(h.font)
        ? [`native-weight-differs`]
        : []),
      `font-${h.font}`,
    ],
    driver: async (h, observe) => {
      debug({ stage: `start`, law, history: h })
      const result = await renderIntegration(h)
      debug({ stage: `end`, law, history: h })
      observe(`controls`, result)
    },
    check: (_h, trace, expected) => {
      const o = outcome(trace),
        fail = (s: string) => {
          debug({ history: _h, law, message: s })
          return violation(`controls`, s, law)
        },
        near = (a: number, b: number, eps = 0.15) =>
          Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= eps
      if (!o?.ok || o.errors.length)
        return fail(`control driver failed: ${o?.error ?? o?.errors.join(`;`)}`)
      if (o.results.length !== expected.length)
        return fail(`control update checkpoints missing`)
      for (let i = 0; i < expected.length; i++) {
        const p = o.results[i],
          m = expected[i]
        for (const [host, rows] of [
          [`radix`, p.radix.controls],
          [`mui`, p.mui.controls],
          [`mui-isolated`, p.mui.isolatedControls],
          [`radix-nested`, p.nested.radix.controls],
          [`mui-nested`, p.nested.mui.controls],
        ] as const) {
          const requiredKeys = [1, 2, 3].flatMap((size) =>
            [`button`, `icon`, `select`, `input`].map(
              (kind) => `${size}-${kind}`
            )
          )
          if (
            rows?.length !== requiredKeys.length ||
            new Set(rows.map((a) => a.key)).size !== requiredKeys.length ||
            rows.some((a) => !requiredKeys.includes(a.key))
          )
            return fail(`${host} native control receivers missing`)
          for (const a of rows) {
            const [size, kind] = a.key.split(`-`),
              local = host.endsWith(`nested`) ? m.nested : m,
              isRadix = host.startsWith(`radix`),
              r = local.role(isRadix ? `radix` : `mui`, Number(size), kind)
            if (law === `lowercase scale`) {
              if (r.measuredResource) {
                const face = anchor(local.font, r.weight),
                  context = a.measurement.context,
                  // The engine's own tracked-shaping policy: Blink drops
                  // calt under tracking, Gecko and WebKit keep it.
                  policy = advancePolicyFor(
                    context?.tracking ?? 0,
                    context?.kerning ?? ``,
                    engine
                  )
                if (
                  !context ||
                  !Number.isFinite(context.tracking) ||
                  ![`auto`, `normal`, `none`].includes(context.kerning) ||
                  context.features !== `normal` ||
                  ![`normal`, `common-ligatures contextual`].includes(
                    context.ligatures
                  ) ||
                  ![
                    `auto`,
                    `optimizelegibility`,
                    `geometricprecision`,
                  ].includes(context.textRendering?.toLowerCase()) ||
                  context.variations !== `normal` ||
                  ![`normal`, `100%`].includes(context.stretch) ||
                  ![`normal`, `0px`].includes(context.wordSpacing) ||
                  a.measurement.advancePolicy !== policy ||
                  !a.measurement.text ||
                  !Number.isFinite(a.measurement.advance) ||
                  a.measurement.advance !== face[policy][a.measurement.text]
                )
                  return fail(`${host} ${a.key} source shaping premise differs`)
              }
              if (
                a.measurement?.status !==
                  (r.measuredResource ? `ready` : `unverified`) ||
                a.measurement?.resource !== r.measuredResource
              )
                return fail(
                  `${host} ${a.key} exact measurement premise differs: ${JSON.stringify({ actual: a.measurement, expected: r.measuredResource })}`
                )
              if (
                r.measuredResource &&
                (a.lowercase === null ||
                  r.lowercase === null ||
                  !near(a.lowercase, r.lowercase, 0.05))
              )
                return fail(
                  `${host} ${a.key} lowercase ${a.lowercase} vs ${r.lowercase}`
                )
              if (!r.measuredResource && a.lowercase !== null)
                return fail(`${host} ${a.key} missing exact face was certified`)
            } else if (law === `native roles`) {
              if (
                !near(a.size, r.physicalSize, 0.01) ||
                !near(
                  kind === `input` ? a.referenceLine : a.line,
                  r.line,
                  0.01
                ) ||
                !a.family.toLowerCase().includes(local.font) ||
                a.weight !==
                  String(
                    isRadix && kind === `input`
                      ? 400
                      : isRadix && (kind === `button` || kind === `icon`)
                        ? 500
                        : local.weight
                  )
              )
                return fail(
                  `${host} ${a.key} lost its native text role: ${JSON.stringify(a)}`
                )
              if (isRadix) {
                const nativeHeight =
                    (([24, 32, 40][Number(size) - 1] * local.base) / 16) *
                    local.density,
                  min = r.above + r.below + 8
                if (!near(a.height, Math.max(nativeHeight, min)))
                  return fail(
                    `${host} ${a.key} reference frame ${a.height} vs ${Math.max(nativeHeight, min)}`
                  )
              } else if (kind === `button` || kind === `icon`) {
                const H =
                  Math.max(r.line, kind === `icon` ? 16 : 0) +
                  [8, 12, 16][Number(size) - 1]
                if (!near(a.height, H))
                  return fail(
                    `${host} ${a.key} native frame ${a.height} vs ${H}`
                  )
              } else {
                const inset = Number(size) === 1 ? 17 : 33
                const content =
                  kind === `input`
                    ? 1.4375 * local.base
                    : Math.max(r.line, 1.4375 * local.base)
                const H = Math.max(content + inset, r.above + r.below)
                if (!near(a.height, H))
                  return fail(
                    `${host} ${a.key} input frame ${a.height} vs ${H}`
                  )
              }
              if (
                !isRadix &&
                (!a.ordinary ||
                  a.ordinary.display !== `block` ||
                  a.ordinary.overflow !== `hidden` ||
                  a.ordinary.textOverflow !== `ellipsis` ||
                  a.ordinary.whiteSpace !== `nowrap`)
              )
                return fail(
                  `${host} ordinary select lost native truncation layout`
                )
            } else if (kind !== `input`) {
              if (
                a.baseline === null ||
                !near(a.baseline, (a.height + r.cap) / 2)
              )
                return fail(
                  `${host} ${a.key} baseline ${a.baseline} vs ${(a.height + r.cap) / 2}`
                )
              if (!near(a.labelHeight + a.marginStart + a.marginEnd, r.line))
                return fail(`${host} ${a.key} reference margin box differs`)
              if (
                a.above === null ||
                a.below === null ||
                a.above + 0.15 < r.above ||
                !near(a.below, r.below)
              )
                return fail(`${host} ${a.key} profile protection lost`)
            }
          }
        }
      }
      return pass
    },
    calibrations: [
      ...[`duplicate`, `missing`, `unknown`].map((kind) => ({
        name: `native control key ${kind}`,
        law,
        history: { constructed: `extended reference controls` },
        corrupt: (trace: readonly Observation[]) =>
          trace.map((item) => {
            const o = item.value as Outcome
            return {
              ...item,
              value: {
                ...o,
                results: o.results.map((p) => ({
                  ...p,
                  radix: {
                    ...p.radix,
                    controls:
                      kind === `duplicate`
                        ? p.radix.controls.map(() => p.radix.controls[0])
                        : kind === `missing`
                          ? p.radix.controls.slice(1)
                          : p.radix.controls.map((a, i) =>
                              i ? a : { ...a, key: `unknown` }
                            ),
                  },
                })),
              },
            }
          }),
      })),
      ...(law === `lowercase scale`
        ? [`policy`, `advance`].map((kind) => ({
            name: `source shaping ${kind} differs`,
            law,
            history: { constructed: `tracked exact source controls` },
            corrupt: (trace: readonly Observation[]) =>
              trace.map((item) => {
                const o = item.value as Outcome
                return {
                  ...item,
                  value: {
                    ...o,
                    results: o.results.map((p) => ({
                      ...p,
                      radix: {
                        ...p.radix,
                        controls: p.radix.controls.map((a) =>
                          a.key !== `1-select`
                            ? a
                            : {
                                ...a,
                                measurement: {
                                  ...a.measurement,
                                  ...(kind === `policy`
                                    ? { advancePolicy: `advances` }
                                    : { advance: 1 }),
                                },
                              }
                        ),
                      },
                    })),
                  },
                }
              }),
          }))
        : []),
      ...(law === `native roles`
        ? [`weight`].map((field) => ({
            name: `incorrect control ${field}`,
            law,
            history: { constructed: `extended reference controls` },
            corrupt: (trace: readonly Observation[]) =>
              trace.map((item) => {
                const o = item.value as Outcome
                return {
                  ...item,
                  value: {
                    ...o,
                    results: o.results.map((p) => ({
                      ...p,
                      radix: {
                        ...p.radix,
                        controls: p.radix.controls.map((a) => ({
                          ...a,
                          [field]: `900`,
                        })),
                      },
                    })),
                  },
                }
              }),
          }))
        : []),
      {
        name: `corrupt native control ${law}`,
        law,
        history: { constructed: `extended reference controls` },
        corrupt: (trace) =>
          trace.map((item) => {
            const o = item.value as Outcome
            return {
              ...item,
              value: {
                ...o,
                results: o.results.map((p) => ({
                  ...p,
                  radix: {
                    ...p.radix,
                    controls: p.radix.controls.map((a) => ({
                      ...a,
                      [law === `reference placement`
                        ? `baseline`
                        : law === `lowercase scale`
                          ? `lowercase`
                          : `size`]: 1,
                    })),
                  },
                })),
              },
            }
          }),
      },
    ],
  })
