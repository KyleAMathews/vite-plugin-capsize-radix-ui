/**
 * This oracle owns shared integration behavior at loaded, rendered component
 * checkpoints: reference typography, exterior reserves, native spacing,
 * composition, scope and updates. It owns the Radix CSS handoff and optional
 * MUI ThemeOptions adapter, using real components in both receiving drivers.
 *
 * ```ts
 * theme.toJSON({adapter:'radix'}) // → space4 = one body rhythm
 * createMuiThemeOptions(theme) // → spacing2 = one body rhythm
 * // → body1 / Text size3 and h1 / Heading size7 share reference geometry
 * // → nested and portalled components retain the active theme
 * // → repeated updates replace geometry without accumulating spacing
 * ```
 * Equal token numbers are not parity: Radix space5 is native24px whereas
 * MUI spacing5 is native40px. Parity compares matched native physical intent.
 * For every supported role, the active theme supplies font, reference size
 * and role line height; native control weights keep their host semantics. Inline code uses 92% of the surrounding actual
 * lowercase height when both exact faces are measured; missing source evidence
 * keeps known-code fallback sizing visibly unverified. Code blocks retain their independent size. For block
 * roles, first/last-line exterior room
 * follows the selected profile without altering size or line height. For
 * spacing requests, native pixels scale by body rhythm / 16 and density.
 * For rendered layouts, child edges and insets agree with requested spacing
 * without doubled margins. For nested, neighboring, responsive and portal
 * contexts, the active theme supplies the same promises without leakage.
 * For theme updates, ready content reflects the latest settings, repeated
 * application does not accumulate styles. Omission uses bundled Inter metrics; explicitly incomplete custom normal stays unverified.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: shared integration
 * laws and native step relationships, with native16px anchored to one rhythm.
 *
 * The independent model reads authored settings and raw Inter normal inputs,
 * never emitted tokens. Clean unscoped CSS ex and cap probes use authored role fonts,
 * weights and sizes; actual baseline bounds allow compensating padding and
 * retain the browser's minimum cap edge. Each history mounts both real host trees and keeps
 * dialogs open through updates, measuring their heading baselines and outside
 * edges as well as in-scope native roles. Geometry is compared with that model first;
 * matched hosts are then compared. The driver preserves receiving runtime errors separately from geometry violations.
 * All 39 font families, numeric/normal/missing evidence, zero/fractional scale,
 * native role identities independent of semantic heading rank in flow/prose,
 * signed margins, nonlinear steps, three viewport boundary points, profiles,
 * nesting, neighbors and repeated updates are reached by construction.
 *
 * Scope: the configured browser with native text-box and portable physical-em sizing, one-line native roles
 * and explicit two-line composition samples, base12..22, ratio1.2..2.5, body.8..1.9, heading.8..1.6, density.5..1.5.
 * Browser rounding tolerance .1px (lowercase heights: .1px or .2%, whichever
 * is larger); computed size/leading tolerance .01px.
 * This is a finite component/sample certificate, not arbitrary Unicode paint,
 * arbitrary CSS overrides, host-specific decoration or equal control heights.
 * Native control weights come from host facts: Radix input400, button500,
 * select authored body weight; MUI controls use authored body weight.
 * Exact control lowercase checks require the selected native weight
 * (for example Radix medium500); a supplied body400 face cannot certify it.
 * Unmeasured control faces retain null lowercase evidence while size, family,
 * authored line height, geometry and all loaded-face assertions remain active.
 * Standalone native controls and code are also mounted without semantic CSS,
 * so wrapper inheritance cannot hide a missing integration setting.
 * Preset override preservation is exercised by the demo harness, outside
 * this adapter's input boundary. Responsive thresholds are explicitly aligned.
 * General spacing uses normalized body size independently of leading; list and
 * quote insets use 1.5 body sizes, tables 1 inline and .75 vertically.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23.
 */
import {
  referenceLineHeight,
  coreReferenceSizes,
} from "./reference-provider-model"
import { anchor } from "./code-font-inputs"

import {
  physical as appearancePhysical,
  lowercase as appearanceLowercase,
} from "./apparent-size-model"
import fc from "fast-check"
import { afterAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { fontIds } from "./font-fixtures"
import { spacingModel, controlWeightModel } from "./integration-model"
import { literalSize, computedProduct } from "./font-size-grid-model"
import { receivingBrowserChoice } from "./browser-launch"
import {
  renderIntegration,
  closeIntegrationBrowser,
} from "./integration-browser-driver"
import type { IntegrationPlan } from "./integration-fixture"
// A text run is the snapped reference times its face's scale, a calc product:
// the raw physical size in Chromium, stored in Firefox. Inter Regular is the
// 16px normalization anchor, scale 1.
const engine = receivingBrowserChoice().engine
const expectedPhysical = (size: number, family: string, weight: number) => {
  const face = anchor(family, weight)
  const scale = !face
    ? 1
    : family === `inter` && weight === 400
      ? 1
      : appearancePhysical(1, face)
  return computedProduct(literalSize(size), scale, engine)
}
// Inline code's raw physical size; the CSS literal is its snapped value.
const expectedRawCodePhysical = (
  size: number,
  family: string,
  weight: number
) => {
  const face = anchor(family, weight)
  return face ? appearancePhysical(size, face) : size
}
const expectedLower = (size: number, family: string, weight: number) => {
  const face = anchor(family, weight)
  return face ? appearanceLowercase(size, face) : NaN
}
afterAll(closeIntegrationBrowser)
const arbitrary = fc.record({
  bodyWeight: fc.constantFrom(400 as const, 700 as const),
  headingWeight: fc.constantFrom(400 as const, 700 as const),
  bodyColor: fc.constantFrom(`rgb(31, 40, 60)`, `rgb(80, 20, 40)`),
  headingColor: fc.constantFrom(`rgb(30, 50, 70)`, `rgb(90, 30, 40)`),
  base: fc.double({ min: 12, max: 22, noNaN: true }),
  ratio: fc.double({ min: 1.2, max: 2.5, noNaN: true }),
  leading: fc.double({ min: 0.8, max: 1.9, noNaN: true }),
  heading: fc.double({ min: 0.8, max: 1.6, noNaN: true }),
  normal: fc.boolean(),
  referenceMode: fc.constantFrom(
    `default` as const,
    `custom-complete` as const,
    `custom-incomplete` as const
  ),
  above: fc.double({ min: 1, max: 3.5, noNaN: true }),
  below: fc.double({ min: 0, max: 1.2, noNaN: true }),
  bleed: fc.double({ min: 0, max: 4, noNaN: true }),
  density: fc.double({ min: 0.5, max: 1.5, noNaN: true }),
  gap: fc.integer({ min: 0, max: 9 }),
  margin: fc.integer({ min: -9, max: 9 }),
  font: fc.constantFrom(...fontIds),
  headingFont: fc.constantFrom(...fontIds),
  codeFont: fc.constant(`source-code-pro`),
  width: fc.constantFrom(519, 520, 521),
  responsive: fc.boolean(),
  portal: fc.boolean(),
  updates: fc.integer({ min: 0, max: 2 }),
})
function witness(h: IntegrationPlan): IntegrationPlan {
  return {
    ...h,
    bodyWeight: 400,
    headingWeight: 700,
    bodyColor: `rgb(31, 40, 60)`,
    headingColor: `rgb(30, 50, 70)`,
    base: 16,
    ratio: 2,
    leading: 1.25,
    heading: 1.1,
    normal: false,
    referenceMode: `custom-complete`,
    above: 1.5,
    below: 0.45,
    bleed: 2,
    density: 1,
    gap: 4,
    margin: -2,
    font: `inter`,
    headingFont: `inter`,
    width: 519,
    responsive: false,
    portal: true,
    updates: 2,
  }
}
const histories = {
  arbitrary,
  runs: 25,
  fixedSeeds: [20261121],
  bases: 1,
  states: [
    `numeric`,
    `mixed-families`,
    `mixed-weights`,
    `measured-native-control-face`,
    `missing-native-control-face`,
    `missing-code-source`,
    `cap-floor-label`,
    `normal`,
    `default-normal`,
    `missing`,
    `numeric-incomplete`,
    `zero`,
    `nonlinear`,
    `density`,
    `shallow`,
    `deep`,
    `oversized`,
    `negative-margin`,
    `updates`,
    `portal`,
    `breakpoint-519`,
    `breakpoint-520`,
    `breakpoint-521`,
    ...fontIds.map((id) => `font-${id}`),
  ],
  constructed: [
    {
      name: `numeric ready`,
      enters: [
        `numeric`,
        `updates`,
        `portal`,
        `negative-margin`,
        `measured-native-control-face`,
      ],
      build: witness,
    },
    {
      name: `distinct body and heading fonts`,
      enters: [`mixed-families`, `missing-native-control-face`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        font: `work-sans`,
        headingFont: `bodoni-moda`,
      }),
    },
    {
      name: `distinct authored weights`,
      enters: [`mixed-weights`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        bodyWeight: 700 as const,
        headingWeight: 400 as const,
      }),
    },
    {
      name: `missing inline source face`,
      enters: [`missing-code-source`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        font: `instrument-serif`,
        bodyWeight: 700 as const,
      }),
    },
    {
      name: `cap floor on control labels`,
      enters: [`cap-floor-label`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        font: `josefin-sans`,
        headingFont: `bodoni-moda`,
        bodyWeight: 400 as const,
        headingWeight: 400 as const,
        base: 16,
        ratio: 1.2,
        leading: 0.8,
        heading: 0.8,
        above: 1,
        below: 0,
        bleed: 0,
      }),
    },
    {
      name: `normal ready`,
      enters: [`normal`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        normal: true,
      }),
    },
    {
      name: `bundled default normal`,
      enters: [`normal`, `default-normal`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        normal: true,
        referenceMode: `default`,
      }),
    },
    {
      name: `numeric incomplete custom`,
      enters: [`numeric`, `numeric-incomplete`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        referenceMode: `custom-incomplete`,
      }),
    },
    {
      name: `normal missing`,
      enters: [`missing`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        normal: true,
        referenceMode: `custom-incomplete`,
      }),
    },
    {
      name: `zero spacing`,
      enters: [`zero`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        gap: 0,
      }),
    },
    {
      name: `nonlinear fifth step`,
      enters: [`nonlinear`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        gap: 5,
      }),
    },
    {
      name: `fractional density`,
      enters: [`density`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        density: 0.7,
        base: 15.5,
      }),
    },
    {
      name: `shallow profile`,
      enters: [`shallow`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        above: 1.3,
        below: 0.3,
      }),
    },
    {
      name: `deep profile`,
      enters: [`deep`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        above: 2.4,
        below: 0.7,
      }),
    },
    {
      name: `custom oversized profile`,
      enters: [`oversized`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        above: 3.5,
        below: 1.2,
        base: 22,
      }),
    },
    ...[519, 520, 521].map((width) => ({
      name: `breakpoint ${width}`,
      enters: [`breakpoint-${width}`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        width,
        responsive: true,
      }),
    })),
    ...fontIds.map((font) => ({
      name: `font ${font}`,
      enters: [`font-${font}`],
      build: (h: IntegrationPlan): IntegrationPlan => ({
        ...witness(h),
        font,
        headingFont: font,
      }),
    })),
  ],
}
interface TextGeometry {
  above: number | null
  below: number | null
  family: string
  size: number
  weight: string
  lineHeight: number
  referenceLineHeight: number
  adjust: string
  lowercase: number | null
  height: number
  color: string
  paddingTop: number
  paddingBottom: number
}
interface Layout {
  gap: number
  distance: number
  inset: number
  padding: number
}
interface Host {
  isolated: Record<
    | `body`
    | `heading`
    | `button`
    | `input`
    | `select`
    | `label`
    | `controlBox`
    | `code`,
    TextGeometry
  >
  nativeRoles: Record<string, TextGeometry>
  portalLabel: TextGeometry | null
  menuLabel: TextGeometry | null
  menuRole: TextGeometry | null
  body: TextGeometry
  heading: TextGeometry
  code: TextGeometry
  button: TextGeometry
  input: TextGeometry
  controlBox: TextGeometry
  select: TextGeometry
  stack: Layout
  grid: Layout
  margin: number
  spaces: number[]
  portal: null | { heading: TextGeometry; layout: Layout }
}
interface Phase {
  caps: { body: number[]; heading: number[]; labels: number[] }
  phase: number
  reference: Record<string, number>
  codeEvidence: {
    status: `ready` | `unverified`
    fontSize: number | null
    physicalFontSize: number | null
    source?: { resource: string }
    code?: { resource: string }
    missing?: readonly string[]
    reason?: string
  }
  provider: {
    mode: IntegrationPlan[`referenceMode`]
    requests: number[]
    requiredSizes: number[]
    measurement: `none` | `raw-inter`
  }
  referenceEvidence: {
    status: string
    missingSizes: number[]
    cssBytes: number
  }
  status: string
  compiled: {
    radix: { status: string; missingSizes?: number[]; cssBytes: number }
    mui: { status: string; missingSizes?: number[]; cssBytes: number }
  }
  radix: Host
  mui: Host
  neighbor: { radix: Host; mui: Host }
  nested: { radix: Host; mui: Host }
  styles: number
}
interface Outcome {
  ok: boolean
  results: Phase[]
  error?: string
  errors: string[]
}
async function driver(
  h: IntegrationPlan,
  observe: (checkpoint: string, value: unknown) => void
) {
  const result = await renderIntegration(h)
  // A failed browser/fixture handoff is runtime evidence, not a spacing (or
  // another geometry) rejection. Record the checkpoint only after receiving.
  if (!result.ok || result.errors.length)
    throw new Error(`Integration receiving failed`, { cause: result })
  observe(`rendered`, result)
}
function outcome(trace: readonly Observation[]) {
  return trace[0]?.value as Outcome | undefined
}
// Exp/log reconstructs the independent scale; raw normal inputs are separately
// observed ordinary Inter line boxes. No adapter result enters expectations.
function model(h: IntegrationPlan, trace: readonly Observation[]) {
  return Array.from({ length: h.updates + 1 }, (_, phase) => {
    const base = h.base + (phase ? 0.5 : 0),
      size = base * Math.exp(Math.log(h.ratio)),
      ref = outcome(trace)?.results?.[phase]?.reference ?? {},
      caps = outcome(trace)?.results?.[phase]?.caps,
      bodyLineHeight = referenceLineHeight(h, base, ref)
    const spacing = spacingModel(base, h.density),
      cap = 1490 / 2048
    const native = [0, ...spacing.radix]
    return {
      base,
      controlWeights: controlWeightModel(h.bodyWeight),
      missingSizes: coreReferenceSizes(base, h.ratio),
      size,
      bodyLineHeight,
      spacing,
      gap: h.responsive && h.width >= 520 ? spacing.radix[4] : native[h.gap],
      margin: Math.sign(h.margin) * native[Math.abs(h.margin)],
      bodyHeight:
        Math.max(caps?.body[2] ?? 0, h.above * base * cap + h.bleed) +
        h.below * base * cap +
        h.bleed +
        bodyLineHeight,
      headingHeight:
        Math.max(caps?.heading[6] ?? 0, h.above * size * cap + h.bleed) +
        h.below * size * cap +
        h.bleed +
        size * h.heading,
      labelHeight:
        Math.max(caps?.labels?.[2] ?? 0, h.above * base * cap + h.bleed) +
        h.below * base * cap +
        h.bleed,
    }
  })
}
function reached(h: IntegrationPlan) {
  const face = anchor(h.font, h.bodyWeight)
  const size = h.base + (h.updates ? 0.5 : 0)
  const labelCap = face
    ? (appearancePhysical(size, face) * face.capHeight) / face.unitsPerEm
    : 0
  return [
    ...(labelCap > (h.above * size * 1490) / 2048 + h.bleed
      ? [`cap-floor-label`]
      : []),
    ...(h.font !== h.headingFont ? [`mixed-families`] : []),
    ...(h.bodyWeight === 700 && h.headingWeight === 400
      ? [`mixed-weights`]
      : []),
    h.normal
      ? h.referenceMode === `custom-incomplete`
        ? `missing`
        : `normal`
      : `numeric`,
    ...(h.normal && h.referenceMode === `default` ? [`default-normal`] : []),
    ...(!h.normal && h.referenceMode === `custom-incomplete`
      ? [`numeric-incomplete`]
      : []),
    anchor(h.font, 500)
      ? `measured-native-control-face`
      : `missing-native-control-face`,
    ...(!anchor(h.font, h.bodyWeight) ? [`missing-code-source`] : []),
    ...(h.gap === 0 ? [`zero`] : []),
    ...(h.gap === 5 ? [`nonlinear`] : []),
    ...(h.density !== 1 ? [`density`] : []),
    ...(h.above === 1.3 ? [`shallow`] : []),
    ...(h.above === 2.4 ? [`deep`] : []),
    ...(h.above === 3.5 ? [`oversized`] : []),
    ...(h.margin < 0 ? [`negative-margin`] : []),
    ...(h.updates === 2 ? [`updates`] : []),
    ...(h.portal ? [`portal`] : []),
    ...(h.responsive ? [`breakpoint-${h.width}`] : []),
    `font-${h.font}`,
  ]
}
const laws = [
  `role fidelity`,
  `exterior profiles`,
  `native spacing`,
  `rendered composition`,
  `context`,
  `updates and readiness`,
] as const
for (const law of laws)
  oracleProperty({
    id: `integration-${law.replaceAll(` `, `-`)}`,
    // The full native-role matrix needs a larger harness budget; retain all
    // histories/runs and stay below oracle-gaps' outer 60s limit.
    timeout: 180_000,
    owns: [
      `src/typography/mui.ts`,
      `src/typography/radix.ts`,
      `src/typography/integration-spacing.ts`,
      `src/typography/typography.ts#Typography.toJSON`,
    ],
    law: {
      statement: {
        "role fidelity": `For every supported role, the active theme supplies font, normalized size and role line height while native control weights retain their host semantics; exact lowercase checks require selected-face evidence.`,
        "exterior profiles": `For every block role, first/last-line exterior room follows its profile without changing scale or line height.`,
        "native spacing": `For every host spacing request, native coefficients scale by body rhythm / 16 and density while retaining their ratios.`,
        "rendered composition": `For every rendered layout, actual child separations and insets match requested spacing without doubled margins.`,
        context: `For every nested, neighboring, responsive or portalled fixture, the active theme supplies typography and spacing without leakage.`,
        "updates and readiness": `For every sequence, ready mounted and open portal content reflects the latest settings without accumulating styles; omitted normal uses bundled Inter metrics and explicitly incomplete custom normal stays unverified.`,
      }[law],
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: omitted normal uses deterministic bundled Inter metrics without browser measurement; supplied custom snapshots use exact keys and incomplete custom normal stays unverified. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: general spacing rhythm is normalized body font size, independent of line height; list/quote insets use 1.5 rhythms and table padding uses 1 rhythm inline and .75 vertically. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: shared integration laws, native spacing relationships and 16px anchor. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: ordinary physical-em CSS normalization and the provisional blended appearance score. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-03 (final): literal font sizes the library writes are snapped to Firefox's storage grid; Firefox models store each computed size, Chrome and WebKit models stay exact.`,
      limits: `Configured real browser; only archived platform runs established, 39 demo families, explicit samples and supported block/control roles, aligned520px breakpoint, .1px rounding tolerance (lowercase .1px or .2%, whichever is larger). Finite measured evidence; arbitrary CSS and equal host control chrome excluded.`,
    },
    histories,
    model,
    reached,
    driver,
    check: (h, trace, expected) => {
      const o = outcome(trace),
        fail = (why: string) => {
          if (process.env.ORACLE_DEBUG)
            console.error(JSON.stringify({ law, why, h }))
          return violation(`rendered`, why, law)
        },
        near = (a: number, b: number, eps = 0.1) =>
          Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= eps,
        // Lowercase heights: 0.1px, or 0.2% of the expected height when that is
        // larger. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-01:
        // relative tolerance at large sizes (0.14% at 156px failed 0.1px).
        nearLower = (a: number, b: number) =>
          near(a, b, Math.max(0.1, 0.002 * Math.abs(b)))
      if (!o?.ok || o.errors.length)
        return fail(
          `receiving driver failed: ${o?.error ?? o?.errors?.join(`;`)}`
        )
      if (!Array.isArray(o.results) || o.results.length !== expected.length)
        return fail(`latest checkpoints missing`)
      for (let i = 0; i < expected.length; i++) {
        const p = o.results[i],
          m = expected[i]
        const needsCustomMeasurement =
          h.normal && h.referenceMode === `custom-complete`
        if (
          !p ||
          !p.reference ||
          !p.referenceEvidence ||
          !Array.isArray(p.referenceEvidence.missingSizes) ||
          !p.compiled?.radix ||
          !p.compiled?.mui ||
          !Array.isArray(p.provider?.requiredSizes) ||
          !Array.isArray(p.provider?.requests)
        )
          return fail(`incomplete reference metadata`)
        const required = h.normal ? m.missingSizes : []
        if (
          p.provider.requiredSizes.length !== required.length ||
          p.provider.requiredSizes.some(
            (size, j) => !near(size, required[j], 1e-7)
          )
        )
          return fail(`reference request scale differs`)
        if (
          !p.provider ||
          p.provider.mode !== h.referenceMode ||
          (needsCustomMeasurement
            ? p.provider.measurement !== `raw-inter` ||
              p.provider.requests.length !== m.missingSizes.length ||
              p.provider.requiredSizes.some(
                (size, j) =>
                  String(p.provider.requests[j]) !== String(size) ||
                  !Number.isFinite(p.reference[String(size)])
              )
            : p.provider.measurement !== `none` ||
              p.provider.requests.length !== 0 ||
              Object.keys(p.reference).length !== 0)
        )
          return fail(`reference provider input/measurement mismatch`)
        if (h.normal && h.referenceMode === `custom-incomplete`) {
          if (
            p.status !== `unverified` ||
            p.referenceEvidence?.status !== `unverified` ||
            p.referenceEvidence.cssBytes !== 0 ||
            p.referenceEvidence.missingSizes.length !== m.missingSizes.length ||
            p.referenceEvidence.missingSizes.some(
              (v, j) =>
                !Number.isFinite(v) ||
                String(v) !== String(p.provider.requiredSizes[j])
            ) ||
            p.compiled.radix.cssBytes !== 0 ||
            p.compiled.mui.cssBytes !== 0 ||
            p.compiled.radix.status !== `unverified` ||
            p.compiled.mui.status !== `unverified` ||
            !Array.isArray(p.compiled.radix.missingSizes) ||
            !Array.isArray(p.compiled.mui.missingSizes) ||
            p.compiled.radix.missingSizes.length !== m.missingSizes.length ||
            p.compiled.mui.missingSizes?.length !== m.missingSizes.length ||
            p.compiled.radix.missingSizes?.some(
              (v, j) =>
                !Number.isFinite(v) ||
                String(v) !== String(p.provider.requiredSizes[j])
            ) ||
            p.compiled.mui.missingSizes?.some(
              (v, j) =>
                !Number.isFinite(v) ||
                String(v) !== String(p.provider.requiredSizes[j])
            )
          )
            return fail(`missing normal was certified`)
          continue
        }
        if (
          p.status !== `ready` ||
          !p.radix ||
          !p.mui ||
          p.referenceEvidence?.status !== `ready` ||
          p.referenceEvidence.cssBytes <= 0 ||
          p.referenceEvidence.missingSizes.length !== 0 ||
          [p.compiled.radix, p.compiled.mui].some(
            (a) =>
              a.status !== `ready` ||
              a.cssBytes <= 0 ||
              !Array.isArray(a.missingSizes) ||
              a.missingSizes.length !== 0
          )
        )
          return fail(`ready components absent`)
        if (
          law === `exterior profiles` &&
          (!p.caps ||
            [p.caps.body, p.caps.heading, p.caps.labels].some(
              (values) =>
                values?.length !== 9 ||
                values.some((n) => !Number.isFinite(n) || n <= 0)
            ))
        )
          return fail(`independent cap inputs missing`)
        for (const host of [`radix`, `mui`] as const) {
          const actual = p[host]
          if (law === `role fidelity` || law === `exterior profiles`) {
            const map: Record<string, [number, boolean]> =
              host === `radix`
                ? Object.fromEntries(
                    Array.from({ length: 9 }, (_, j) => [
                      [`body-${j}`, [j, false]],
                      [`heading-${j}`, [j, true]],
                    ]).flat()
                  )
                : {
                    body1: [2, false],
                    body2: [1, false],
                    subtitle1: [3, false],
                    subtitle2: [2, false],
                    caption: [0, false],
                    button: [2, false],
                    overline: [0, false],
                    h1: [6, true],
                    h2: [5, true],
                    h3: [4, true],
                    h4: [3, true],
                    h5: [2, true],
                    h6: [1, true],
                  }
            // The native variant remains the role when its HTML tag or managed
            // wrapper changes. Enumerate the cross-product in each history.
            const nativeMap = Object.entries(map)
            for (const context of [`flow`, `prose`])
              for (const [name, role] of nativeMap) {
                if (role[1])
                  for (let rank = 1; rank <= 6; rank++)
                    map[`${context}-h${rank}-${name}`] = role
                else map[`${context}-${name}`] = role
              }
            if (host === `radix`)
              for (const prefix of [``, `flow-`, `prose-`])
                Object.assign(map, {
                  [`${prefix}default-body`]: [2, false],
                  [`${prefix}default-div`]: [2, false],
                  [`${prefix}default-heading`]: [5, true],
                  [`${prefix}inherited-body`]: [6, false],
                })
            if (host === `radix`)
              for (const trim of [
                `normal`,
                `start`,
                `end`,
                `both`,
                `responsive`,
              ])
                Object.assign(map, {
                  [`trim-${trim}-body`]: [2, false],
                  [`trim-${trim}-heading`]: [6, true],
                })
            for (const [name, [index, heading]] of Object.entries(map)) {
              const a = actual.nativeRoles[name],
                step = [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2][
                  Number(index)
                ],
                size = m.base * Math.exp(step * Math.log(h.ratio))
              const leading = heading
                ? size * h.heading
                : h.normal
                  ? referenceLineHeight(
                      h,
                      m.base * h.ratio ** step,
                      p.reference
                    )
                  : size * h.leading
              if (law === `exterior profiles`) {
                // These three standalone MUI variants render inline spans;
                // their managed counterparts explicitly render block p tags.
                if (
                  host === `mui` &&
                  [`caption`, `button`, `overline`].includes(name)
                )
                  continue
                // A role in ordinary block flow is a reference line box; in a
                // stack it keeps the protected box (amended 2026-12-16:
                // decision by Kyle Mathews, GitHub KyleAMathews, flow blocks
                // are reference line boxes, standalone text keeps its box).
                const cap = (size * 1490) / 2048,
                  rawCap = p.caps?.[heading ? `heading` : `body`]?.[index],
                  flow = (a as { flow?: boolean } | undefined)?.flow,
                  above = Math.max(
                    rawCap,
                    flow ? (leading + cap) / 2 : h.above * cap + h.bleed
                  ),
                  below = flow
                    ? Math.max(0, (leading - cap) / 2)
                    : h.below * cap + h.bleed
                if (
                  !a ||
                  !near(a.above ?? Number.NaN, above) ||
                  !near(a.below ?? Number.NaN, below) ||
                  !near(a.height, above + below)
                )
                  return fail(
                    `${host} native protection ${name} differs: ${JSON.stringify(a)}`
                  )
                continue
              }
              const expectedSize = expectedPhysical(
                size,
                heading ? h.headingFont : h.font,
                heading ? h.headingWeight : h.bodyWeight
              )
              const lowerApplies = !!anchor(
                heading ? h.headingFont : h.font,
                heading ? h.headingWeight : h.bodyWeight
              )
              const expectedLowercase = expectedLower(
                size,
                heading ? h.headingFont : h.font,
                heading ? h.headingWeight : h.bodyWeight
              )
              const mismatches = a
                ? [
                    !near(a.size, expectedSize, 0.01) &&
                      `size ${a.size} != ${expectedSize}`,
                    lowerApplies &&
                      !nearLower(a.lowercase ?? NaN, expectedLowercase) &&
                      `lowercase ${a.lowercase} != ${expectedLowercase}`,
                    !near(a.lineHeight, leading, 0.01) &&
                      `lineHeight ${a.lineHeight} != ${leading}`,
                    a.weight !==
                      String(heading ? h.headingWeight : h.bodyWeight) &&
                      `weight ${a.weight} != ${heading ? h.headingWeight : h.bodyWeight}`,
                    a.color !== (heading ? h.headingColor : h.bodyColor) &&
                      `color ${a.color} != ${heading ? h.headingColor : h.bodyColor}`,
                    a.adjust !== `none` && `adjust ${a.adjust} != none`,
                    !a.family
                      .toLowerCase()
                      .includes(
                        (heading ? h.headingFont : h.font).toLowerCase()
                      ) &&
                      `family ${a.family} lacks ${heading ? h.headingFont : h.font}`,
                  ].filter((mismatch): mismatch is string => !!mismatch)
                : [`missing native role`]
              if (mismatches.length)
                return fail(
                  `${host} native role ${name} differs: ${mismatches.join(`; `)}`
                )
            }
          }
          if (law === `role fidelity`) {
            for (const [role, size, leading, font, weight] of [
              [`body`, m.base, m.bodyLineHeight, h.font, String(h.bodyWeight)],
              [
                `heading`,
                m.size,
                m.size * h.heading,
                h.headingFont,
                String(h.headingWeight),
              ],
            ] as const) {
              const a = actual[role]
              if (
                !a ||
                !near(
                  a.size,
                  expectedPhysical(size, font, Number(weight)),
                  0.01
                ) ||
                (!!anchor(font, Number(weight)) &&
                  !nearLower(
                    a.lowercase ?? NaN,
                    expectedLower(size, font, Number(weight))
                  )) ||
                !near(a.lineHeight, leading, 0.01) ||
                !a.family.toLowerCase().includes(font.toLowerCase()) ||
                a.weight !== weight ||
                a.adjust !== `none` ||
                a.color !== (role === `heading` ? h.headingColor : h.bodyColor)
              )
                return fail(
                  `${host} ${role}: ${JSON.stringify(a)} expected size${size}/leading${leading}/font${font}`
                )
            }
            if (host === `mui`)
              for (const [name, font, size, leading] of [
                [`body`, h.font, m.base, m.bodyLineHeight],
                [`heading`, h.headingFont, m.size, m.size * h.heading],
              ] as const) {
                const a = actual.isolated[name]
                if (
                  !a ||
                  a.adjust !== `none` ||
                  !near(
                    a.size,
                    expectedPhysical(
                      size,
                      font,
                      name === `heading` ? h.headingWeight : h.bodyWeight
                    ),
                    0.01
                  ) ||
                  (!!anchor(
                    font,
                    name === `heading` ? h.headingWeight : h.bodyWeight
                  ) &&
                    !nearLower(
                      a.lowercase ?? NaN,
                      expectedLower(
                        size,
                        font,
                        name === `heading` ? h.headingWeight : h.bodyWeight
                      )
                    )) ||
                  !near(a.lineHeight, leading, 0.01) ||
                  !a.family.toLowerCase().includes(font.toLowerCase())
                )
                  return fail(`MUI standalone ${name} lost typography`)
              }
            for (const role of [`input`, `button`, `select`] as const) {
              const expectedWeight = m.controlWeights[host][role]
              if (
                !actual[role] ||
                actual[role].adjust !== `none` ||
                !near(
                  actual[role].size,
                  expectedPhysical(m.base, h.font, expectedWeight),
                  0.01
                ) ||
                actual[role].weight !== String(expectedWeight) ||
                (anchor(h.font, expectedWeight)
                  ? !nearLower(
                      actual[role].lowercase ?? NaN,
                      expectedLower(m.base, h.font, expectedWeight)
                    )
                  : actual[role].lowercase !== null) ||
                !near(
                  role === `input`
                    ? actual[role].referenceLineHeight
                    : actual[role].lineHeight,
                  m.bodyLineHeight,
                  0.01
                ) ||
                !actual[role].family
                  .toLowerCase()
                  .includes(h.font.toLowerCase())
              )
                return fail(
                  `${host} control ${role} differs: ${JSON.stringify(actual[role])}`
                )
            }
            if (host === `mui`) {
              for (const role of [`button`, `input`, `select`] as const) {
                const a = actual.isolated[role]
                const expectedWeight = m.controlWeights.mui[role]
                if (
                  !a ||
                  a.adjust !== `none` ||
                  !near(
                    a.size,
                    expectedPhysical(m.base, h.font, expectedWeight),
                    0.01
                  ) ||
                  a.weight !== String(expectedWeight) ||
                  (anchor(h.font, expectedWeight)
                    ? !nearLower(
                        a.lowercase ?? NaN,
                        expectedLower(m.base, h.font, expectedWeight)
                      )
                    : a.lowercase !== null) ||
                  !near(
                    role === `input` ? a.referenceLineHeight : a.lineHeight,
                    m.bodyLineHeight,
                    0.01
                  ) ||
                  !a.family.toLowerCase().includes(h.font.toLowerCase())
                )
                  return fail(
                    `standalone MUI ${role} lost reference typography`
                  )
              }
              const code = anchor(h.codeFont, h.bodyWeight)
              const source = anchor(h.font, h.bodyWeight)
              // The code-rendering contract keeps a known code face normalized
              // when its source has no exact evidence; that is not x matching.
              // The code role's evidence is raw; the CSS literal and the
              // measured code size are its snapped value.
              const rawPhysical = source
                ? (0.92 *
                    expectedLower(m.base, h.font, h.bodyWeight) *
                    code.unitsPerEm) /
                  code.xHeight
                : expectedRawCodePhysical(
                    0.92 * m.base,
                    h.codeFont,
                    h.bodyWeight
                  )
              const physical = literalSize(rawPhysical)
              const evidence = p.codeEvidence
              if (
                !evidence ||
                evidence.status !== (source ? `ready` : `unverified`) ||
                !near(evidence.fontSize ?? NaN, 0.92 * m.base, 0.01) ||
                !near(evidence.physicalFontSize ?? NaN, rawPhysical, 0.01) ||
                (source
                  ? evidence.source?.resource !== source.resource ||
                    evidence.code?.resource !== code.resource
                  : evidence.missing?.length !== 1 ||
                    evidence.missing[0] !== `source` ||
                    !evidence.reason)
              )
                return fail(
                  `inline code evidence lost source identity/readiness`
                )
              for (const a of [actual.code, actual.isolated.code])
                if (
                  !a ||
                  a.adjust !== `none` ||
                  !near(a.size, physical, 0.01) ||
                  !a.family.toLowerCase().includes(h.codeFont)
                )
                  return fail(`MUI code lost automatic lowercase balance`)
            }
            if (
              h.portal &&
              host === `mui` &&
              (!actual.menuRole ||
                !near(
                  actual.menuRole.size,
                  expectedPhysical(m.base, h.font, h.bodyWeight),
                  0.01
                ) ||
                !near(actual.menuRole.lineHeight, m.bodyLineHeight, 0.01))
            )
              return fail(`MUI menu role differs`)
            if (!actual.code.family.toLowerCase().includes(h.codeFont))
              return fail(`${host} code family differs`)
          } else if (law === `exterior profiles`) {
            if (h.portal) {
              // A portal heading in block flow is a reference line box
              // (amended 2026-12-16), else it keeps the protected box.
              const a = actual.portal?.heading,
                cap = (m.size * 1490) / 2048,
                line = m.size * h.heading,
                flow = (a as { flow?: boolean } | undefined)?.flow,
                above = Math.max(
                  p.caps.heading[6],
                  flow ? (line + cap) / 2 : h.above * cap + h.bleed
                ),
                below = flow
                  ? Math.max(0, (line - cap) / 2)
                  : h.below * cap + h.bleed
              if (
                !a ||
                !near(a.above ?? Number.NaN, above) ||
                !near(a.below ?? Number.NaN, below) ||
                !near(a.height, above + below)
              )
                return fail(
                  `${host} portal protection differs: ${JSON.stringify(a)} expected ${above}/${below}`
                )
            }
            // A flow block's box is its reference line box (amended
            // 2026-12-16): two lines of it, the halves clamped at the trimmed
            // cap and at 0.
            const flowHeight = (size: number, line: number, floor: number) =>
              Math.max(floor, (line + (size * 1490) / 2048) / 2) +
              Math.max(0, (line - (size * 1490) / 2048) / 2) +
              line
            const bodyWant = (actual.body as { flow?: boolean }).flow
                ? flowHeight(m.base, m.bodyLineHeight, p.caps?.body[2] ?? 0)
                : m.bodyHeight,
              headingWant = (actual.heading as { flow?: boolean }).flow
                ? flowHeight(
                    m.size,
                    m.size * h.heading,
                    p.caps?.heading[6] ?? 0
                  )
                : m.headingHeight
            if (
              !near(actual.body.height, bodyWant) ||
              !near(actual.heading.height, headingWant)
            )
              return fail(
                `${host} exterior height ${actual.body.height}/${actual.heading.height}; expected ${bodyWant}/${headingWant}`
              )
            if (
              host === `mui` &&
              h.portal &&
              (!actual.menuLabel ||
                !actual.portalLabel ||
                !near(actual.menuLabel.height, m.labelHeight) ||
                !near(actual.portalLabel.height, m.labelHeight))
            )
              return fail(`MUI portal label reserves differ`)
            if (
              host === `mui` &&
              (!actual.isolated.label ||
                !near(actual.isolated.label.height, m.labelHeight) ||
                !actual.isolated.controlBox ||
                actual.isolated.controlBox.height + 0.1 <
                  m.bodyHeight - m.bodyLineHeight)
            )
              return fail(`standalone MUI controls lost their exterior reserve`)
            if (
              actual.controlBox.height + 0.1 <
              m.bodyHeight - m.bodyLineHeight
            )
              return fail(`${host} input exterior reserve was lost`)
          } else if (law === `native spacing`) {
            if (
              actual.spaces.length !== 9 ||
              actual.spaces.some((v, j) => !near(v, m.spacing.radix[j]))
            )
              return fail(`${host} native ladder differs: ${actual.spaces}`)
            if (
              !near(actual.margin, m.margin) ||
              !near(actual.stack.gap, m.gap)
            )
              return fail(
                `${host} margin/gap differs: ${actual.margin}/${actual.stack.gap} expected ${m.margin}/${m.gap}`
              )
          } else if (law === `rendered composition`) {
            if (
              !near(actual.stack.distance, m.gap) ||
              !near(actual.stack.inset, m.spacing.radix[3]) ||
              !near(actual.grid.inset, m.spacing.radix[1]) ||
              !near(actual.grid.gap, m.spacing.radix[3]) ||
              !near(actual.grid.distance, m.spacing.radix[3])
            )
              return fail(
                `${host} actual edges differ: ${JSON.stringify({ stack: actual.stack, grid: actual.grid })}`
              )
          } else if (law === `context`) {
            for (const context of [`neighbor`, `nested`] as const) {
              const a = p[context][host]
              if (
                !a ||
                !near(a.body.size, 14, 0.01) ||
                !near(a.body.lineHeight, 21, 0.01)
              )
                return fail(`${host} ${context} leaked typography`)
            }
            if (
              h.portal &&
              (!actual.portal ||
                !near(
                  actual.portal.heading.size,
                  expectedPhysical(m.size, h.headingFont, h.headingWeight),
                  0.01
                ) ||
                !near(actual.portal.layout.gap, m.spacing.radix[3]))
            )
              return fail(
                `${host} portal lost active theme: ${JSON.stringify(actual.portal)}`
              )
          } else if (
            p.styles !== 6 ||
            !near(
              actual.body.size,
              expectedPhysical(m.base, h.font, h.bodyWeight),
              0.01
            ) ||
            (h.portal &&
              (!actual.portal ||
                !near(
                  actual.portal.heading.size,
                  expectedPhysical(m.size, h.headingFont, h.headingWeight),
                  0.01
                )))
          )
            return fail(`${host} stale or repeated styles: ${p.styles}`)
        }
        // Both hosts must independently fit the model; equality then checks handoff.
        if (
          law === `rendered composition` &&
          !near(p.radix.stack.distance, p.mui.stack.distance)
        )
          return fail(`matched physical requests disagree`)
      }
      return pass
    },
    calibrations: [
      ...(law === `updates and readiness`
        ? [
            ...[`missing`, `nearby`, `css`, `strings`].map((kind) => ({
              name: `incomplete custom ${kind} metadata`,
              law,
              history: { constructed: `normal missing` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const o = item.value as Outcome
                  return {
                    ...item,
                    value: {
                      ...o,
                      results: o.results.map((p) => ({
                        ...p,
                        referenceEvidence: {
                          ...p.referenceEvidence,
                          missingSizes:
                            kind === `missing`
                              ? undefined
                              : p.referenceEvidence.missingSizes.map(
                                  (size, i) =>
                                    kind === `strings`
                                      ? String(size)
                                      : kind === `nearby` && !i
                                        ? size + 1e-8
                                        : size
                                ),
                        },
                        compiled: {
                          ...p.compiled,
                          radix: {
                            ...p.compiled.radix,
                            cssBytes:
                              kind === `css` ? 31 : p.compiled.radix.cssBytes,
                          },
                        },
                      })),
                    },
                  }
                }),
            })),
            ...[`bundled default normal`, `numeric incomplete custom`].map(
              (name) => ({
                name: `${name} waits for measurements`,
                law,
                history: { constructed: name },
                corrupt: (trace: readonly Observation[]) =>
                  trace.map((item) => {
                    const o = item.value as Outcome
                    return {
                      ...item,
                      value: {
                        ...o,
                        results: o.results.map((p) => ({
                          ...p,
                          status: `unverified`,
                        })),
                      },
                    }
                  }),
              })
            ),
            {
              name: `incomplete custom fills from bundled`,
              law,
              history: { constructed: `normal missing` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const o = item.value as Outcome
                  return {
                    ...item,
                    value: {
                      ...o,
                      results: o.results.map((p) => ({
                        ...p,
                        status: `ready`,
                      })),
                    },
                  }
                }),
            },
          ]
        : []),
      ...(law === `role fidelity`
        ? [
            ...[`status`, `missing`, `size`].map((field) => ({
              name: `missing code source ${field} guard`,
              law,
              history: { constructed: `missing inline source face` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const o = item.value as Outcome
                  return {
                    ...item,
                    value: {
                      ...o,
                      results: o.results.map((p) => ({
                        ...p,
                        codeEvidence: {
                          ...p.codeEvidence,
                          ...(field === `status`
                            ? { status: `ready` }
                            : field === `missing`
                              ? { missing: [] }
                              : { physicalFontSize: 1 }),
                        },
                      })),
                    },
                  }
                }),
            })),
            {
              name: `native control evidence guard`,
              law,
              history: { constructed: `numeric ready` },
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
                          button: {
                            ...p.radix.button,
                            weight: `600`,
                            lowercase: 99,
                          },
                        },
                      })),
                    },
                  }
                }),
            },
          ]
        : []),
      ...(law === `exterior profiles`
        ? [`label`, `portalLabel`, `menuLabel`].map((name) => ({
            name: `control ${name} loses capital floor`,
            law,
            history: { constructed: `cap floor on control labels` },
            corrupt: (trace: readonly Observation[]) =>
              trace.map((item) => {
                const o = item.value as Outcome
                return {
                  ...item,
                  value: {
                    ...o,
                    results: o.results.map((p) => {
                      // Restore the old ex-block reserve on just this cap
                      // label. Other text geometry remains untouched.
                      const height = p.mui.body.height - p.mui.body.lineHeight
                      return name === `label`
                        ? {
                            ...p,
                            mui: {
                              ...p.mui,
                              isolated: {
                                ...p.mui.isolated,
                                label: { ...p.mui.isolated.label, height },
                              },
                            },
                          }
                        : {
                            ...p,
                            mui: {
                              ...p.mui,
                              [name]: {
                                ...p.mui[name as `portalLabel` | `menuLabel`]!,
                                height,
                              },
                            },
                          }
                    }),
                  },
                }
              }),
          }))
        : []),
      ...(law === `exterior profiles`
        ? [`above`, `below`, `height`].map((field) => ({
            name: `portal ${field} differs`,
            law,
            history: { constructed: `numeric ready` },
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
                        portal: p.radix.portal && {
                          ...p.radix.portal,
                          heading: { ...p.radix.portal.heading, [field]: 1 },
                        },
                      },
                    })),
                  },
                }
              }),
          }))
        : []),
      ...(law === `role fidelity` || law === `exterior profiles`
        ? (law === `role fidelity`
            ? [`weight`, `color`, `adjust`]
            : [`above`, `below`, `height`]
          ).map((field) => ({
            name: `managed native ${field} differs`,
            law,
            history: { constructed: `numeric ready` },
            corrupt: (trace: readonly Observation[]) =>
              trace.map((item) => {
                const o = item.value as Outcome
                return {
                  ...item,
                  value: {
                    ...o,
                    results: o.results.map((p) => {
                      const roles = { ...p.radix.nativeRoles },
                        role = { ...roles[`prose-h6-heading-8`] }
                      Object.assign(role, {
                        [field]:
                          typeof role[field as keyof TextGeometry] === `number`
                            ? Number(role[field as keyof TextGeometry]) + 5
                            : `invalid`,
                      })
                      roles[`prose-h6-heading-8`] = role
                      return { ...p, radix: { ...p.radix, nativeRoles: roles } }
                    }),
                  },
                }
              }),
          }))
        : []),
      {
        name: `corrupt ${law} receiving observation`,
        law,
        history: { constructed: `numeric ready` },
        corrupt: (trace) =>
          trace.map((item) => {
            const o = item.value as Outcome
            return {
              ...item,
              value: {
                ...o,
                results: o.results.map((p) => ({
                  ...p,
                  ...(law === `updates and readiness`
                    ? { styles: 100 }
                    : {
                        radix: {
                          ...p.radix,
                          ...(law === `role fidelity`
                            ? { body: { ...p.radix.body, size: 1 } }
                            : law === `exterior profiles`
                              ? { body: { ...p.radix.body, height: 1 } }
                              : law === `native spacing`
                                ? { spaces: [1] }
                                : law === `rendered composition`
                                  ? { stack: { ...p.radix.stack, distance: 1 } }
                                  : { portal: null }),
                        },
                      }),
                })),
              },
            }
          }),
      },
    ],
  })
