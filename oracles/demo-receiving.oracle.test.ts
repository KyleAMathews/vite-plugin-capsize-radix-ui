/**
 * The demo's headless wrappers preserve source-face and inline-code sizing and native button
 * composition at the settled mounted checkpoint. Its real Tailwind build must
 * supply the semantic palette the pinned shadcn components request.
 *
 * ```ts
 * <Text weight="bold" size="3" /> // → 700 face, reference lowercase height
 * <Text weight="bold"><em><code>x</code></em></Text> // → exact700italic source at92%lowercase height
 * <Button><Icon/><span className="type-control-label">Go</span></Button> // → one protected label, native icon sibling and frame
 * tailwindPreview() // → semantic background/foreground/border and checked states in preview, outside untouched
 * ```
 * Changing font-weight without its face ratio changes apparent size. Wrapping
 * an icon plus already protected text again changes native flex composition.
 * Defining runtime colors without registering their names with Tailwind leaves
 * source utilities absent. Each handoff retains its source-size policy.
 *
 * For every explicit Text/Heading weight, the selected source face preserves
 * reference size and leading through updates. For every exactly measured source,
 * upright and emphasized inline code match92%of its actual lowercase height. For every supported button child
 * shape, text is protected once and native frame/icon placement is preserved.
 * For every supplied semantic palette, real source utilities consume its colors
 * and remain scoped to the preview. Decision by Kyle Mathews (KyleAMathews),
 * 2026-11-21/22: shared integration role, geometry and real-component semantics.
 *
 * The independent model uses authored sizes, native frame coefficients and an
 * Inter lowercase reference; observations combine selected-face outlines with
 * browser geometry. The driver imports actual wrappers, styles and compiler through client and server markup handoffs.
 * Chromium/macOS, finite static faces/weights and native default Button only.
 * Full component props, native editor paint, portals and cross-OS remain open.
 */
import { physical as appearancePhysical } from "./apparent-size-model"
import fc from "fast-check"
import { codeAnchors } from "./code-font-inputs"
import { afterAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { renderDemo, closeDemo } from "./demo-receiving-driver"
import type { DemoPlan, DemoObservation } from "./demo-receiving-fixture"
const arbitrary = fc.record({
  host: fc.constantFrom(`base-ui` as const, `shadcn` as const),
  halfSize: fc.integer({ min: 28, max: 40 }),
  body: fc.constantFrom(`inter`, `josefin-sans`, `source-serif-4`, `work-sans`),
  heading: fc.constantFrom(
    `inter`,
    `josefin-sans`,
    `source-serif-4`,
    `work-sans`
  ),
  leading: fc.constantFrom(1.1, 1.45, 1.6),
  shape: fc.constantFrom(`plain` as const, `marked` as const, `icon` as const),
  updates: fc.boolean(),
  alternate: fc.boolean(),
})
const witness = (h: DemoPlan): DemoPlan => ({
  ...h,
  host: `base-ui`,
  halfSize: 32,
  body: `josefin-sans`,
  heading: `inter`,
  leading: 1.45,
  shape: `icon`,
  updates: true,
  alternate: false,
})
const histories = {
  arbitrary,
  runs: 25,
  fixedSeeds: [20261123],
  bases: 1,
  states: [
    `base-ui`,
    `shadcn`,
    `plain`,
    `marked`,
    `icon`,
    `updated`,
    `changed-palette`,
    `different-faces`,
    `fractional`,
  ],
  constructed: [
    {
      name: `base icon different faces update`,
      enters: [`base-ui`, `icon`, `updated`, `different-faces`],
      build: witness,
    },
    {
      name: `shadcn native palette`,
      enters: [`shadcn`],
      build: (h: DemoPlan) => ({ ...witness(h), host: `shadcn` as const }),
    },
    {
      name: `changed palette`,
      enters: [`changed-palette`],
      build: (h: DemoPlan) => ({
        ...witness(h),
        host: `shadcn` as const,
        alternate: true,
      }),
    },
    {
      name: `plain text`,
      enters: [`plain`],
      build: (h: DemoPlan) => ({ ...witness(h), shape: `plain` as const }),
    },
    {
      name: `marked text`,
      enters: [`marked`],
      build: (h: DemoPlan) => ({ ...witness(h), shape: `marked` as const }),
    },
    {
      name: `fractional size`,
      enters: [`fractional`],
      build: (h: DemoPlan) => ({ ...witness(h), halfSize: 33 }),
    },
  ],
}
// Authored role/reference arithmetic and source-native frame relationships.
const model = (h: DemoPlan) =>
  Array.from({ length: h.updates ? 2 : 1 }, (_, phase) => ({
    size: h.halfSize / 2 + phase / 2,
    body: phase ? h.heading : h.body,
    heading: phase ? h.body : h.heading,
    height: h.host === `base-ui` ? 42 : ((h.halfSize / 2 + phase / 2) * 9) / 4,
    primary: h.alternate ? `rgb(23, 76, 117)` : `rgb(168, 77, 52)`,
  }))
afterAll(closeDemo)
for (const law of [
  `source roles`,
  `inline code`,
  `native button`,
  `palette handoff`,
] as const)
  oracleProperty({
    id: `demo-headless-${law.replaceAll(` `, `-`)}`,
    timeout: 90000,
    owns: [
      `demo/headless-components.tsx#textStyle`,
      `demo/headless-components.tsx#Button`,
      `demo/tailwind-preview.ts#tailwindPreview`,
    ],
    law: {
      statement: {
        "source roles": `For every explicit Text/Heading weight, selected-face reference size, the role base face's em (an explicit weight keeps the font designer's sizing) and authored leading survive font updates.`,
        "inline code": `For every exactly measured explicit-weight Text/Heading source, upright and emphasized inline code retain92%of its actual lowercase height through client/SSR rendering and updates.`,
        "native button": `For every supported child shape, the native Button keeps one protective text layer, native frame and icon sibling placement.`,
        "palette handoff": `For every supplied palette, compiled source semantic utilities supply native colors and remain scoped to the preview.`,
      }[law],
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21/22: integration role fidelity, native control geometry and real component semantics; inline code matches92%of its surrounding actual lowercase height. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-08: bold and italic emphasis keeps the font designer's sizing; emphasis inherits the surrounding size, and only each role's base face is normalized.`,
      limits: `Chromium/macOS, finite static-face grammar, default Button; native input paint, arbitrary props and cross-OS unverified.`,
    },
    histories,
    model,
    reached: (h) => [
      h.host,
      h.shape,
      ...(h.updates ? [`updated`] : []),
      ...(h.host === `shadcn` && h.alternate ? [`changed-palette`] : []),
      ...(h.body === `josefin-sans` && h.heading !== h.body
        ? [`different-faces`]
        : []),
      ...(h.halfSize % 2 ? [`fractional`] : []),
    ],
    driver: async (h, observe) => observe(`mounted`, await renderDemo(h)),
    check: (h, trace, expected) => {
      const actual = trace[0]?.value as
          | {
              phases: DemoObservation
              serverPhases: DemoObservation
              errors: string[]
            }
          | undefined,
        fail = (s: string) => violation(`mounted`, s, law),
        near = (a: number | null, b: number) =>
          a !== null && Number.isFinite(a) && Math.abs(a - b) < 0.15
      if (!actual || actual.errors.length)
        throw Error(`Demo receiving failure: ${JSON.stringify(actual)}`)
      if (actual.phases.length !== expected.length) return fail(`phase missing`)
      if (actual.serverPhases.length !== expected.length)
        return fail(`server phase missing`)
      for (const received of [actual.phases, actual.serverPhases])
        for (let i = 0; i < expected.length; i++) {
          const a = received[i],
            e = expected[i]
          if (law === `source roles` || law === `inline code`) {
            if (a.roles.length !== 8) return fail(`roles missing`)
            for (const r of a.roles) {
              const face = codeAnchors.find(
                (f) =>
                  f.family === (r.role === `heading` ? e.heading : e.body) &&
                  f.weight ===
                    (
                      {
                        regular: 400,
                        bold: 700,
                        light: 300,
                        medium: 500,
                      } as Record<string, number>
                    )[r.weight!] &&
                  f.style === `normal`
              )
              // An explicit weight is emphasis: it keeps the font designer's
              // sizing at the em of the role's upright base face (body 400,
              // heading 700). Decision by Kyle Mathews (GitHub KyleAMathews),
              // 2026-12-08.
              const baseFace = codeAnchors.find(
                (f) =>
                  f.family === (r.role === `heading` ? e.heading : e.body) &&
                  f.weight === (r.role === `heading` ? 700 : 400) &&
                  f.style === `normal`
              )
              const em = baseFace
                ? appearancePhysical(e.size, baseFace)
                : e.size
              const lowercaseAtBase = (f: (typeof codeAnchors)[number]) =>
                (em * f.xHeight) / f.unitsPerEm
              if (law === `inline code`) {
                const weight = {
                  regular: 400,
                  bold: 700,
                  light: 300,
                  medium: 500,
                }[r.weight as `regular` | `bold` | `light` | `medium`]
                if (!weight) return fail(`unknown source weight`)
                for (const style of [`normal`, `italic`] as const) {
                  const source = codeAnchors.find(
                    (f) =>
                      f.family ===
                        (r.role === `heading` ? e.heading : e.body) &&
                      f.weight === weight &&
                      f.style === style
                  )
                  const codeFace = codeAnchors.find(
                    (f) =>
                      f.family === `source-code-pro` &&
                      f.weight === weight &&
                      f.style === style
                  )
                  const code = style === `normal` ? r.code : r.emCode
                  if (
                    source &&
                    codeFace &&
                    baseFace &&
                    (!code ||
                      code.family !== `source-code-pro` ||
                      code.weight !== weight ||
                      code.style !== style ||
                      !near(
                        code.physical,
                        (0.92 * lowercaseAtBase(source) * codeFace.unitsPerEm) /
                          codeFace.xHeight
                      ))
                  )
                    return fail(
                      `explicit-weight ${style} code differs: ${JSON.stringify({ r, e })}`
                    )
                }
                continue
              }
              if (
                r.style !== `normal` ||
                r.resource !== (face?.resource ?? null) ||
                (r.lower === null) !== !face ||
                r.family !== (r.role === `heading` ? e.heading : e.body) ||
                r.actualWeight !==
                  (
                    {
                      regular: 400,
                      bold: 700,
                      light: 300,
                      medium: 500,
                    } as Record<string, number>
                  )[r.weight!] ||
                !near(r.size, em) ||
                !near(
                  r.line,
                  e.size * (r.role === `heading` ? 1.1 : h.leading)
                ) ||
                (r.lower !== null && !near(r.lower, lowercaseAtBase(face!)))
              )
                return fail(`source role differs: ${JSON.stringify({ r, e })}`)
            }
          }
          if (law === `native button`) {
            const b = a.button
            if (
              b.labels !== 1 ||
              !near(b.height, e.height) ||
              (h.shape === `icon` &&
                (!b.icon ||
                  b.icon.right > b.label.left + 0.15 ||
                  Math.min(b.icon.bottom, b.label.bottom) <=
                    Math.max(b.icon.top, b.label.top)))
            )
              return fail(
                `button composition differs: ${JSON.stringify({ b, e })}`
              )
          }
          if (law === `palette handoff`) {
            if (a.outside.bg !== `rgba(0, 0, 0, 0)`)
              return fail(`palette leaked outside`)
            if (
              h.host === `shadcn` &&
              (!a.palette ||
                a.palette.button.bg !== e.primary ||
                a.palette.button.color !== `rgb(255, 255, 255)` ||
                a.palette.checked.bg !== e.primary ||
                a.palette.unchecked.bg !== `rgb(123, 132, 114)` ||
                a.palette.badge.bg !== `rgb(241, 241, 235)` ||
                a.palette.input.border !== `rgb(123, 132, 114)`)
            )
              return fail(`palette differs: ${JSON.stringify(a.palette)}`)
          }
        }
      return pass
    },
    calibrations: [
      ...(law === `source roles`
        ? [`missing-known`, `wrong-style`].map((kind) => ({
            name: kind,
            law,
            history: { constructed: `base icon different faces update` },
            corrupt: (trace: readonly Observation[]) =>
              trace.map((item) => {
                const o = structuredClone(item.value) as {
                  phases: DemoObservation
                }
                if (kind === `missing-known`) o.phases[0].roles[0].lower = null
                else o.phases[0].roles[0].style = `italic`
                return { ...item, value: o }
              }),
          }))
        : []),
      {
        name: `corrupt ${law}`,
        law,
        history: {
          constructed:
            law === `palette handoff`
              ? `shadcn native palette`
              : `base icon different faces update`,
        },
        corrupt: (trace: readonly Observation[]) =>
          trace.map((item) => {
            const o = structuredClone(item.value) as { phases: DemoObservation }
            const p = o.phases[0]
            if (law === `source roles`) p.roles[0].lower = 99
            if (law === `inline code`) p.roles[0].code!.physical += 2
            if (law === `native button`) p.button.labels = 2
            if (law === `palette handoff`) p.palette!.button.bg = `transparent`
            return { ...item, value: o }
          }),
      },
    ],
  })
