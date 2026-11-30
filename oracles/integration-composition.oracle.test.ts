/**
 * This oracle owns reference-frame text placement in real Radix Flex and MUI
 * Stack, including Radix Flex carrying the managed-flow class. Native gaps and container padding include protective text reserves;
 * they do not increase when profiles deepen. Protected text bounds remain.
 *
 * ```ts
 * createRadixThemeOptions(theme) // → Flex gap4/p4 consume one rhythm each
 * createMuiThemeOptions(theme) // → Stack spacing2/p2 consume one rhythm each
 * // → heading/body baselines follow Inter reference boxes in either host
 * ```
 * A dummy-box gap check cannot catch text padding being added to every gap.
 * This fixture keeps those native-box checks and adds real multiline text,
 * mixed heading/body fonts and native Radix margins/MUI gutterBottom.
 *
 * For every ready theme, authored native spacing determines the reference
 * baseline coordinates and container height, independently of profiles.
 * For every block role, protected bounds still match the selected profile.
 * For updates, the latest scale/spacing replaces the previous geometry.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: profiles consume
 * authored surrounding whitespace; preserve native spacing relationships.
 *
 * The model uses authored sizes, leading and the external Inter cap ratio.
 * Independent unscoped CSS cap inputs retain the actual minimum cap edge;
 * profile targets use reference sizes, not a font's cap-unit rounding.
 * The existing instrumented compiler passes full native config/CSS to real
 * host mounts. Histories vary profiles, density, native signed margins, fonts,
 * viewport and repeated updates. Signed margins may collapse the auto flex
 * content height to zero; the padding remains while children can overflow. A displaced-baseline calibration is bound
 * to the deep-profile witness. Checks allow .2px per block of DOM rounding.
 * Domain and limits match the shared integration oracle's finite loaded
 * faces and explicit lines. Arbitrary sx/CSS margin overrides, contour
 * collision and universal glyph paint are outside this boundary.
 * General spacing uses normalized body size independently of leading; list and
 * quote insets use 1.5 body sizes, tables 1 inline and .75 vertically.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23.
 */
import fc from "fast-check"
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
import type { IntegrationPlan } from "./integration-fixture"
type NativeComposition = {
  height: number
  lineCounts: number[]
  baselines: number[]
  bounds: { above: number; below: number }[]
}
type NativePhase = {
  caps: { body: number[]; heading: number[] }
  radix: {
    composition: NativeComposition
    flowComposition: NativeComposition
    defaultComposition: NativeComposition
  }
  mui: { composition: NativeComposition }
}
type NativeObservation = {
  ok: boolean
  errors: string[]
  results: NativePhase[]
}
afterAll(closeIntegrationBrowser)
const arbitrary = fc.record({
  bodyWeight: fc.constant(400 as const),
  headingWeight: fc.constant(400 as const),
  bodyColor: fc.constant(`rgb(31, 40, 60)`),
  headingColor: fc.constant(`rgb(30, 50, 70)`),
  base: fc.double({ min: 12, max: 22, noNaN: true }),
  ratio: fc.double({ min: 1.2, max: 2.5, noNaN: true }),
  leading: fc.double({ min: 0.8, max: 1.9, noNaN: true }),
  heading: fc.double({ min: 0.8, max: 1.6, noNaN: true }),
  normal: fc.constant(false),
  referenceMode: fc.constant(`custom-complete` as const),
  above: fc.double({ min: 1, max: 3.5, noNaN: true }),
  below: fc.double({ min: 0, max: 1.2, noNaN: true }),
  bleed: fc.double({ min: 0, max: 4, noNaN: true }),
  density: fc.double({ min: 0.5, max: 1.5, noNaN: true }),
  gap: fc.constant(4),
  margin: fc.integer({ min: -9, max: 9 }),
  font: fc.constantFrom(...fontIds),
  headingFont: fc.constantFrom(...fontIds),
  codeFont: fc.constant(`source-code-pro`),
  width: fc.constantFrom(519, 520, 521),
  responsive: fc.constant(false),
  portal: fc.constant(false),
  updates: fc.integer({ min: 0, max: 2 }),
})
const native = [0, 4, 8, 12, 16, 24, 32, 40, 48, 64]
function model(h: IntegrationPlan, trace: readonly Observation[]) {
  return Array.from({ length: h.updates + 1 }, (_, phase) => {
    const size = h.base + (phase ? 0.5 : 0),
      head = size * h.ratio,
      bodyLine = size * h.leading,
      headLine = head * h.heading,
      unit = (size * h.density) / 16,
      pad = 16 * unit
    const ref = (size: number, line: number) =>
      ((size * 1490) / 2048 + line) / 2
    return {
      caps: (
        trace.find((e) => e.checkpoint === `components`)?.value as
          | NativeObservation
          | undefined
      )?.results?.[phase]?.caps,
      size,
      head,
      bodyLine,
      headLine,
      pad,
      unit,
      first: pad + ref(head, headLine),
      bodyFirst: (margin: number) =>
        pad + 2 * headLine + pad + margin + ref(size, bodyLine),
      // CSS flex auto content height floors at zero even when signed
      // margins pull its children beyond the container. Padding is retained.
      height: (margin: number) =>
        Math.max(2 * pad, 2 * pad + 2 * headLine + pad + margin + 2 * bodyLine),
    }
  })
}
oracleProperty({
  id: `integration-reference-composition`,
  owns: [
    `src/typography/typography.ts`,
    `src/typography/mui.ts`,
    `src/typography/radix.ts`,
    `src/typography/reference-layout.ts`,
  ],
  law: {
    statement: `Real native text stacks use Inter reference geometry for spacing while retaining protected bounds.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: general spacing rhythm is normalized body font size, independent of line height; list/quote insets use 1.5 rhythms and table padding uses 1 rhythm inline and .75 vertically. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: profile protection consumes surrounding authored spacing; native spacing ratios remain intact.`,
    limits: `Explicit multiline roles in native flex stacks, finite loaded faces and valid numeric themes; .2px rounding per block. Not arbitrary CSS margins or universal paint.`,
  },
  histories: {
    arbitrary,
    runs: 8,
    fixedSeeds: [20261121],
    bases: 1,
    states: [`deep`, `signed`, `updated`, `zero-content`],
    constructed: [
      {
        name: `negative margins collapse flex content`,
        enters: [`signed`, `zero-content`],
        build: (h: IntegrationPlan): IntegrationPlan => ({
          ...h,
          base: 12,
          ratio: 1.2,
          leading: 0.8,
          heading: 0.8,
          density: 1.5,
          margin: -9,
          updates: 0,
        }),
      },
      ...fontIds.map((font) => ({
        name: `native composition ${font}`,
        enters: [],
        build: (h: IntegrationPlan): IntegrationPlan => ({
          ...h,
          base: 16,
          ratio: 2,
          leading: 1.25,
          heading: 1.1,
          above: 2.4,
          below: 0.7,
          bleed: 2,
          margin: 0,
          updates: 0,
          font,
          headingFont: font,
        }),
      })),
      {
        name: `deep profiles in native stacks`,
        enters: [`deep`, `signed`, `updated`],
        build: (h: IntegrationPlan) => ({
          ...h,
          base: 16,
          ratio: 2,
          leading: 1.25,
          heading: 1.1,
          above: 2.4,
          below: 0.7,
          bleed: 2,
          density: 1,
          margin: -2,
          updates: 2,
          font: `inter`,
          headingFont: `inter`,
        }),
      },
    ],
  },
  model,
  reached: (h) => [
    ...(h.above >= 2.4 ? [`deep`] : []),
    ...(h.margin < 0 ? [`signed`] : []),
    ...(h.updates > 0 ? [`updated`] : []),
    ...(2 * h.base * h.ratio * h.heading +
      h.base * h.density +
      (Math.sign(h.margin) * native[Math.abs(h.margin)] * h.base * h.density) /
        16 +
      2 * h.base * h.leading <=
    0
      ? [`zero-content`]
      : []),
  ],
  driver: async (h, observe) =>
    observe(`components`, await renderIntegration(h)),
  check: (h, trace, expected) => {
    const o = trace.find((e) => e.checkpoint === `components`)?.value as
      | NativeObservation
      | undefined
    const fail = (s: string) =>
      violation(`components`, s, `native reference composition`)
    if (!o?.ok || o.errors.length)
      return fail(`valid native rendering failed ${JSON.stringify(o)}`)
    if (o.results.length !== expected.length)
      return fail(`update count differs`)
    for (let i = 0; i < expected.length; i++) {
      const m = expected[i],
        phase = o.results[i]
      if (
        !m.caps ||
        [m.caps.body, m.caps.heading].some(
          (values) =>
            values?.length !== 9 ||
            values.some((n) => !Number.isFinite(n) || n <= 0)
        )
      )
        return fail(`independent cap inputs missing`)
      for (const host of [
        `radix`,
        `mui`,
        `radix-flow`,
        `radix-default`,
      ] as const) {
        const c =
          host === `radix-flow`
            ? phase.radix.flowComposition
            : host === `radix-default`
              ? phase.radix.defaultComposition
              : phase[host]?.composition
        if (!c) return fail(`missing composition`)
        if (c.lineCounts?.length !== 2 || c.lineCounts.some((n) => n !== 2))
          return fail(`explicit-line fixture wrapped`)
        const margin =
          host !== `mui`
            ? Math.sign(h.margin) * native[Math.abs(h.margin)] * m.unit
            : 0.35 * m.head
        const bases = [
          m.first,
          m.first + m.headLine,
          m.bodyFirst(margin),
          m.bodyFirst(margin) + m.bodyLine,
        ]
        for (let n = 0; n < 4; n++)
          if (Math.abs(c.baselines[n] - bases[n]) > 0.4)
            return fail(
              `${host} baseline ${n}: ${c.baselines[n]} vs ${bases[n]}`
            )
        if (Math.abs(c.height - m.height(margin)) > 0.4)
          return fail(
            `${host} reference height ${c.height} vs ${m.height(margin)}`
          )
        for (let j = 0; j < 2; j++) {
          const cap = ((j === 0 ? m.head : m.size) * 1490) / 2048
          if (
            Math.abs(
              c.bounds[j].above -
                Math.max(
                  m.caps?.[j === 0 ? `heading` : `body`]?.[j === 0 ? 6 : 2] ??
                    Number.NaN,
                  h.above * cap + h.bleed
                )
            ) > 0.1 ||
            Math.abs(c.bounds[j].below - (h.below * cap + h.bleed)) > 0.1
          )
            return fail(`${host} protection lost`)
        }
      }
    }
    return pass
  },
  calibrations: [
    {
      name: `omitted native size loses reference placement`,
      law: `native reference composition`,
      history: { constructed: `deep profiles in native stacks` },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = e.value as NativeObservation
          return {
            ...e,
            value: {
              ...o,
              results: o.results.map((p) => ({
                ...p,
                radix: {
                  ...p.radix,
                  defaultComposition: {
                    ...p.radix.defaultComposition,
                    baselines: p.radix.defaultComposition.baselines.map(
                      (n) => n + 5
                    ),
                  },
                },
              })),
            },
          }
        }),
    },
    {
      name: `text reserve added to native gap`,
      law: `native reference composition`,
      history: { constructed: `deep profiles in native stacks` },
      corrupt: (trace) =>
        trace.map((e) => {
          const o = e.value as NativeObservation
          return {
            ...e,
            value: {
              ...o,
              results: o.results.map((p: NativePhase) => ({
                ...p,
                radix: {
                  ...p.radix,
                  composition: {
                    ...p.radix.composition,
                    baselines: p.radix.composition.baselines.map(
                      (b: number) => b + 10
                    ),
                  },
                },
              })),
            },
          }
        }),
    },
  ],
})
