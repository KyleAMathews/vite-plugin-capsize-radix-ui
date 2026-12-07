/**
 * This oracle owns native input alignment in reference pixels after browser
 * synchronization. Real Radix/MUI size props and an ordinary unscoped input
 * exercise normalizeControlInputs and createControlInputStyle.
 *
 * ```tsx
 * <TextField.Root size="1" /> // → its own small reference size, centered in its frame
 * normalizeControlInputs(scope) // → repeat synchronization keeps the same baseline
 * normalizeControlInputs(document) // → unscoped inputs retain ordinary physical sizing
 * ```
 * A body21px Radix size1 field has reference size14.849px. Its inherited body
 * metadata still says21px, and Source Serif's physical em is16.476px. Neither
 * number is the small role's reference size. This oracle keeps all three apart.
 *
 * For every measured native role, the exact selected source determines physical
 * font size while the role's reference capital is centered in its unchanged
 * frame. For every unscoped matched input, physical CSS size is the reference
 * size. Repeated synchronization changes neither sizing nor placement. Decision
 * by Kyle Mathews (GitHub KyleAMathews),2026-11-22/23: native control reference
 * geometry is consistent across fonts/browsers; raw CSS remains physical.
 *
 * A pure model uses the requested host size step and independently measured
 * source outlines. Fresh native-input baseline lanes observe the browser's
 * baseline without using production's correction to predict the target.
 * Mounted, updated and repeated checkpoints vary body size, weight, family,
 * leading and profile. A physical-size target, inherited body target, dropped
 * correction and broken ordinary fallback all have distinguishing histories.
 *
 * Scope: three Radix sizes and two distinct MUI sizes, four families400/700, finite12..22px body sizes,
 * three profiles and numeric leading. Browser selected by ORACLE_BROWSER.
 * This is placement evidence; the separate paint oracle certifies samples.
 * Arbitrary raw overrides inside managed components owe no normalized geometry.
 */
import {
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
import { renderInputReference, closeNativeInputs } from "./native-input-driver"
import { codeAnchors } from "./code-font-inputs"
import { controlPhysical } from "./control-size-model"
import type { InputPlan } from "./native-input-fixture"

afterAll(closeNativeInputs)
const arbitrary = fc.record({
  font: fc.constantFrom(`inter`, `source-serif-4`, `work-sans`, `bodoni-moda`),
  base: fc.double({ min: 12, max: 22, noNaN: true }),
  leading: fc.constantFrom(0.8, 1.25, 1.9),
  weight: fc.constantFrom(400 as const, 700 as const),
  profile: fc.constantFrom(
    `compact` as const,
    `regular` as const,
    `extended` as const
  ),
  override: fc.constant(0),
  update: fc.boolean(),
})
const histories = {
  arbitrary,
  runs: 25,
  fixedSeeds: [20261123],
  bases: 1,
  states: [`serif-regular`, `serif-bold`, `fractional`, `updated`, `ordinary`],
  constructed: [
    ...([400, 700] as const).map((weight) => ({
      name: `Source Serif ${weight}`,
      enters: [weight === 400 ? `serif-regular` : `serif-bold`, `ordinary`],
      build: (h: InputPlan): InputPlan => ({
        ...h,
        font: `source-serif-4`,
        base: 21,
        weight,
      }),
    })),
    {
      name: `fractional live role`,
      enters: [`fractional`, `updated`],
      build: (h: InputPlan): InputPlan => ({
        ...h,
        font: `inter`,
        base: 12.492187023162842,
        update: true,
      }),
    },
  ],
}
function model(h: InputPlan) {
  return (h.update ? [h.base, h.base + 0.5] : [h.base]).map((base) => [
    ...([`radix`, `mui`] as const).flatMap((host) =>
      [1, 2, 3].map((size) => {
        const reference =
          host === `radix` ? base * 2 ** [-0.5, -0.25, 0][size - 1] : base
        const weight = host === `radix` ? 400 : h.weight
        const face = codeAnchors.find(
          (f) =>
            f.family === h.font && f.weight === weight && f.style === `normal`
        )!
        return {
          key: `${host}-${size}`,
          reference,
          physical: controlPhysical(reference, face),
          resource: face.resource,
          lowercase: appearanceLowercase(reference, face),
          weight: String(weight),
        }
      })
    ),
    {
      key: `unscoped`,
      reference: base + 3.25,
      physical: base + 3.25,
      resource: codeAnchors.find(
        (f) =>
          f.family === h.font && f.weight === h.weight && f.style === `normal`
      )!.resource,
      lowercase:
        ((base + 3.25) *
          codeAnchors.find(
            (f) =>
              f.family === h.font &&
              f.weight === h.weight &&
              f.style === `normal`
          )!.xHeight) /
        codeAnchors.find(
          (f) =>
            f.family === h.font && f.weight === h.weight && f.style === `normal`
        )!.unitsPerEm,
      weight: String(h.weight),
    },
  ])
}
type Result = Awaited<ReturnType<typeof renderInputReference>>
oracleProperty({
  id: `native-input-reference-placement`,
  owns: [
    `src/typography/native-inputs.ts#normalizeControlInputs`,
    `src/typography/control-layout.ts#createControlInputStyle`,
    `src/typography/font-normalization.ts#physicalFontSize`,
    `src/typography/font-normalization.ts#selectFontAnchor`,
  ],
  law: {
    statement: `For every native size, the selected face has the requested reference lowercase scale and its reference capital is centered in its unchanged frame after synchronization and repetition; unscoped matched inputs use ordinary physical size.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-22/23: normalize native control reference geometry across fonts and browsers, preserve native sizes/frames; raw CSS is physical and arbitrary overrides owe no normalized geometry.`,
    limits: `Three Radix sizes and two distinct MUI sizes; four families400/700; finite12..22px body sizes (+.5 updates), three profiles and numeric leading. Does not certify paint or arbitrary overrides.`,
  },
  histories,
  model,
  reached: (h) => [
    ...(h.font === `source-serif-4`
      ? [h.weight === 400 ? `serif-regular` : `serif-bold`]
      : []),
    ...(h.base % 1 ? [`fractional`] : []),
    ...(h.update ? [`updated`] : []),
    `ordinary`,
  ],
  driver: async (h, observe) =>
    observe(`synchronized`, await renderInputReference(h)),
  check: (h, trace, expected) => {
    const result = trace[0]?.value as Result | undefined
    // Infrastructure/evaluation errors are explicit observations and do not
    // count as registered semantic mutant rejections.
    if (!result?.ok || result.errors.length)
      throw new Error(
        `Native-input reference runtime/setup failure (not a law rejection): ${result?.errors.join(`; `)}`
      )
    const phases = result.phases
    const fail = (s: string) =>
      violation(`synchronized`, s, `reference placement`)
    const near = (a: number, b: number, tolerance = 0.15) =>
      Number.isFinite(a) && Math.abs(a - b) <= tolerance
    if (!phases || phases.length !== expected.length)
      return fail(`missing phase`)
    for (let i = 0; i < phases.length; i++) {
      const phase = phases[i]
      if (
        [phase.before, phase.first, phase.repeat].some(
          (rows) => rows.length !== 7
        )
      )
        return fail(`missing native role`)
      for (const e of expected[i]) {
        const before = phase.before.find((row) => row.key === e.key)!
        const first = phase.first.find((row) => row.key === e.key)!
        const repeat = phase.repeat.find((row) => row.key === e.key)!
        if (
          !near(first.baseline, repeat.baseline, 0.01) ||
          !near(first.size, repeat.size, 0.01) ||
          !near(first.offset, repeat.offset, 0.01)
        )
          return fail(`${e.key} repeated synchronization drift`)
        for (const rows of [phase.first, phase.repeat]) {
          const a = rows.find((row) => row.key === e.key)!
          if (
            !near(a.size, e.physical, 0.02) ||
            !near(a.measurement.lowercase ?? NaN, e.lowercase, 0.1) ||
            a.measurement.resource !== e.resource ||
            a.weight !== e.weight ||
            !a.family.includes(h.font)
          )
            return fail(`${e.key} source size ${JSON.stringify(a)}`)
          if (
            !near(a.height, before.height, 0.01) ||
            !near(a.width, before.width, 0.01)
          )
            return fail(`${e.key} changed frame`)
          const target = (a.height + (e.reference * 1490) / 2048) / 2
          if (!near(a.baseline, target))
            return fail(
              `${e.key} baseline ${a.baseline}; expected ${target}; reference ${e.reference}, physical ${e.physical}`
            )
        }
      }
    }
    return pass
  },
  calibrations: [
    {
      name: `repeat drift inside placement tolerance`,
      law: `reference placement`,
      history: { constructed: `Source Serif 400` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => {
          const result = structuredClone(item.value) as Result
          const phases = result.phases
          for (const phase of phases) {
            phase.first[0].baseline += 0.12
            phase.repeat[0].baseline -= 0.12
          }
          return { ...item, value: result }
        }),
    },
    {
      name: `body size used for small native role`,
      law: `reference placement`,
      history: { constructed: `Source Serif 400` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => {
          const result = structuredClone(item.value) as Result
          const phases = result.phases
          for (const phase of phases)
            for (const rows of [phase.first, phase.repeat])
              rows[0].baseline += 3
          return { ...item, value: result }
        }),
    },
    {
      name: `ordinary fallback loses physical size`,
      law: `reference placement`,
      history: { constructed: `Source Serif 400` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => {
          const result = structuredClone(item.value) as Result
          const phases = result.phases
          for (const phase of phases)
            for (const rows of [phase.first, phase.repeat])
              rows.find((row) => row.key === `unscoped`)!.baseline += 3
          return { ...item, value: result }
        }),
    },
  ],
})
