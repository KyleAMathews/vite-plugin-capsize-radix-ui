/**
 * A real Base UI Select trigger and portalled popup receive the Base UI packet.
 * The trigger has the body/control face and protected label placement in the
 * app's frame. Both options have the body role, while listbox/option markup
 * keeps its unscoped layout; the popup's own frame stays app-authored.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: normalized
 * reference size governs control geometry; apps own their frames. Decision by
 * Kyle Mathews (GitHub KyleAMathews), 2026-12-14: widget lists take body text,
 * not prose list layout. Real Base UI 1.8 Select, default div and ul/li render
 * slots, three fonts/profiles, two weights and 15–20px; native select paint,
 * arbitrary app CSS and other component versions are outside this certificate.
 */
import fc from "fast-check"
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { physical } from "./apparent-size-model"
import { codeAnchors } from "./code-font-inputs"
import { closeSelect, renderSelect, type Plan } from "./base-ui-select-driver"

const arbitrary = fc.record({
  size: fc.constantFrom(15, 15.5, 16, 16.5, 17, 17.5, 18, 18.5, 19, 19.5, 20),
  leading: fc.constantFrom(1.2, 1.45, 1.6),
  family: fc.constantFrom(
    `inter` as const,
    `work-sans` as const,
    `source-serif-4` as const
  ),
  weight: fc.constantFrom(400 as const, 700 as const),
  profile: fc.constantFrom(
    `compact` as const,
    `regular` as const,
    `extended` as const
  ),
  semantic: fc.boolean(),
  nested: fc.boolean(),
})
const witness = (h: Plan): Plan => ({
  ...h,
  size: 17.5,
  leading: 1.45,
  family: `work-sans`,
  weight: 700,
  profile: `extended`,
  semantic: true,
  nested: true,
})
const law = `select follows the theme without taking prose layout`
afterAll(closeSelect)
oracleProperty<Plan, { size: number; line: number; baseline: number }>({
  id: `base-ui-select`,
  owns: [
    `src/typography/base-ui.ts`,
    `src/typography/base-ui-packet.ts`,
    `src/typography/prose-styles.ts`,
    `src/typography/control-layout.ts`,
  ],
  law: {
    statement: `A Base UI Select's control and label take the themed body face; its portalled popup owns the scope, both options take body text without prose-list layout, and trigger and popup retain the app's frames.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: reference size governs control placement and apps own frames. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-14: widget lists take body text but not prose list layout.`,
    limits: `Base UI 1.8, three faces and profiles, two weights, default div and ul/li slots, 15–20px and fixed frames. Native paint and arbitrary app CSS are not covered.`,
  },
  histories: {
    arbitrary,
    runs: 12,
    fixedSeeds: [20261224],
    bases: 1,
    states: [
      `div`,
      `list`,
      `fractional`,
      `bold`,
      `extended`,
      `nested`,
      `body-portal`,
    ],
    constructed: [
      {
        name: `semantic mixed face`,
        enters: [`list`, `fractional`, `bold`, `extended`, `nested`],
        build: witness,
      },
      {
        name: `default div`,
        enters: [`div`, `body-portal`],
        build: (h: Plan) => ({ ...witness(h), semantic: false, nested: false }),
      },
    ],
  },
  model: (h) => ({
    size: physical(
      h.size,
      codeAnchors.find(
        (a) =>
          a.family === h.family && a.weight === h.weight && a.style === `normal`
      )!
    ),
    line: h.size * h.leading,
    baseline: (44 + (h.size * 1490) / 2048) / 2,
  }),
  reached: (h) => [
    h.semantic ? `list` : `div`,
    h.nested ? `nested` : `body-portal`,
    ...(h.size % 1 ? [`fractional`] : []),
    ...(h.weight === 700 ? [`bold`] : []),
    ...(h.profile === `extended` ? [`extended`] : []),
  ],
  driver: async (h, observe) => observe(`mounted`, await renderSelect(h)),
  check: (h, trace, m) => {
    const o = trace[0]?.value as
      | { ok: boolean; errors: string[]; reading?: Reading }
      | undefined
    const fail = (message: string) => violation(`mounted`, message, law)
    if (!o?.ok || o.errors.length || !o.reading)
      return fail(`receiving failed: ${JSON.stringify(o)}`)
    const r = o.reading
    const near = (a: number, b: number) =>
      Number.isFinite(a) && Math.abs(a - b) < 0.15
    for (const [name, t] of [
      [`reference`, r.reference],
      [`trigger`, r.trigger],
      [`label`, r.label],
      ...r.options.map((t, i) => [`option ${i}`, t] as const),
      ...r.optionText.map((t, i) => [`option text ${i}`, t] as const),
    ] as const)
      if (
        !near(t.size, m.size) ||
        !near(t.line, m.line) ||
        t.family !== h.family ||
        t.weight !== h.weight ||
        t.color !== `rgb(31, 41, 55)` ||
        !near(t.referenceSize, h.size)
      )
        return fail(
          `${name} face differs: ${JSON.stringify(t)} expected ${JSON.stringify(m)}`
        )
    if (
      r.options.length !== 2 ||
      r.optionText.length !== 2 ||
      r.insideNeighbor !== h.nested ||
      r.listRole !== `listbox` ||
      !r.popupScope ||
      !r.popupClass.split(` `).includes(`select-type`) ||
      !r.portalled
    )
      return fail(`popup or options missing: ${JSON.stringify(r)}`)
    if (
      !near(r.baseline, m.baseline) ||
      !near(r.triggerFrame.width, 186) ||
      !near(r.triggerFrame.height, 44) ||
      r.triggerFrame.border !== `3px` ||
      r.triggerFrame.padding !== `5px` ||
      !near(r.popupFrame.width, 260) ||
      !near(r.popupFrame.height, 150) ||
      r.popupFrame.border !== `4px` ||
      r.popupFrame.padding !== `7px`
    )
      return fail(`frame or label placement differs: ${JSON.stringify(r)}`)
    if (JSON.stringify(r.layout.scoped) !== JSON.stringify(r.layout.control))
      return fail(`widget takes prose layout: ${JSON.stringify(r.layout)}`)
    return pass
  },
  timeout: 120000,
  calibrations: ([`portal`, `control`, `label`, `list`, `frame`] as const).map(
    (fault) => ({
      name: `detect lost ${fault}`,
      law,
      history: { constructed: `semantic mixed face` },
      driver: async (h, observe) =>
        observe(`mounted`, await renderSelect(h, fault)),
    })
  ),
})
interface Text {
  family: string
  size: number
  line: number
  weight: number
  color: string
  referenceSize: number
}
interface Reading {
  reference: Text
  trigger: Text
  label: Text
  baseline: number
  options: Text[]
  optionText: Text[]
  insideNeighbor: boolean
  listRole: string
  popupScope: boolean
  popupClass: string
  portalled: boolean
  triggerFrame: {
    width: number
    height: number
    border: string
    padding: string
  }
  popupFrame: { width: number; height: number; border: string; padding: string }
  layout: { scoped: unknown; control: unknown }
}
