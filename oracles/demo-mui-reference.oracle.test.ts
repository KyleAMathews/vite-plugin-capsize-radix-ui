/**
 * The demo's MUI, Base UI and shadcn bridges preserve normalized role sizes when translating its
 * Text/Heading size props. It owns both demo textStyle bridges at settled
 * real MUI and headless wrapper nodes, including a font/size update checkpoint.
 *
 * ```tsx
 * <Text size="3" /> // → body reference size, with a face-corrected physical em
 * <Heading size="7" /> // → twice the body reference size and explicit heading leading
 * ```
 * A raw --type-size-7 is a reference token. Assigning it to CSS font-size
 * discards the selected source correction. It looks correct for Inter and
 * changes apparent size for Work Sans/Source Serif. Inheriting the body or
 * native h1 reference metadata also loses the explicit size prop.
 *
 * For every library size prop, body and heading source faces retain the selected
 * reference size, family/weight and authored line height through updates.
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21/23: integrations share
 * normalized reference sizing; raw CSS is physical, and library props own
 * reference sizing and geometry. Inline code keeps its adopted92% lowercase
 * relationship while its hosting role retains authored line height after a size prop. These wrappers
 * are library-prop consumers.
 *
 * The pure model derives reference size from the authored modular step and
 * physical em from exact source outlines. The driver renders actual demo
 * wrappers and their component providers, not a hand-built CSS facsimile. Independent font-file
 * inputs identify both400/700faces; no production token enters the model.
 * Each mounted scene contains managed and standalone roles plus body Text inside
 * a different-family Heading. Constructed histories distinguish all three hosts,
 * Inter, mixed non-Inter sources, size steps and updates.
 * Scope: Chromium, five static400/700families, nine size steps,14..20px body
 * sizes and numeric leading; two default source roles. Explicit regular/bold props and normal/italic inline code are included;
 * control geometry, arbitrary CSS, frame paint and responsive props are separate.
 * HostLine reads the hosting wrapper node. Managed two-line baselines also detect
 * enlarged inline struts; the core code-leading oracle owns broader contexts.
 * Managed analytic tolerance is.15px. An independent ordinary Inter control
 * verifies occupied line-box height and line height, not its platform-dependent
 * first-baseline origin, which never chooses the normalized reference target.
 */
import { physical as appearancePhysical } from "./apparent-size-model"
import fc from "fast-check"
import { afterAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { codeAnchors } from "./code-font-inputs"
import { renderMuiBridge, closeMuiBridge } from "./demo-mui-reference-driver"
import type { BridgePlan } from "./demo-mui-reference-fixture"
import { literalSize, computedProduct } from "./font-size-grid-model"
import { receivingBrowserChoice } from "./browser-launch"
const engine = receivingBrowserChoice().engine
afterAll(closeMuiBridge)
const arbitrary = fc.record({
  host: fc.constantFrom(`mui` as const, `base-ui` as const, `shadcn` as const),
  halfSize: fc.integer({ min: 28, max: 40 }),
  step: fc.integer({ min: 1, max: 9 }),
  nextStep: fc.integer({ min: 1, max: 9 }),
  profile: fc.constantFrom(
    `compact` as const,
    `regular` as const,
    `extended` as const
  ),
  body: fc.constantFrom(
    `inter`,
    `work-sans`,
    `source-serif-4`,
    `bodoni-moda`,
    `literata`
  ),
  heading: fc.constantFrom(
    `inter`,
    `work-sans`,
    `source-serif-4`,
    `bodoni-moda`,
    `literata`
  ),
  leading: fc.constantFrom(1.1, 1.45, 1.6),
  update: fc.boolean(),
  explicit: fc.boolean(),
})
function model(h: BridgePlan) {
  return Array.from({ length: h.update ? 2 : 1 }, (_, phase) => {
    const step = [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2][
      (phase ? h.nextStep : h.step) - 1
    ]
    const reference = (h.halfSize / 2 + phase / 2) * 2 ** step
    const roles = ([`body`, `heading`] as const).flatMap((role) => {
      const body = phase ? h.heading : h.body,
        heading = phase ? h.body : h.heading
      const family = role === `body` ? body : heading,
        weight =
          role === `body` ? (h.explicit ? 700 : 400) : h.explicit ? 400 : 700
      const face = codeAnchors.find(
        (f) =>
          f.family === family && f.weight === weight && f.style === `normal`
      )!
      // An explicit weight is emphasis: it keeps the font designer's sizing and
      // renders at the em of the role's upright base face (body 400, heading
      // 700). Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-08.
      const baseWeight = role === `body` ? 400 : 700
      const baseFace = codeAnchors.find(
        (f) =>
          f.family === family && f.weight === baseWeight && f.style === `normal`
      )!
      // A face's lowercase at the base face's em.
      const lowercaseAtBase = (f: (typeof codeAnchors)[number]) =>
        (appearancePhysical(reference, baseFace) * f.xHeight) / f.unitsPerEm
      const code = codeAnchors.find(
        (f) =>
          f.family === `source-code-pro` &&
          f.weight === weight &&
          f.style === `normal`
      )!
      const line = reference * (role === `body` ? h.leading : 1.1)
      // Every literal the library writes is snapped from the raw reference.
      const shown = literalSize(reference)
      return [
        {
          role,
          reference: shown,
          family,
          weight,
          // A text run is the snapped reference times its face's scale (a calc
          // product). Inter Regular is the 16px normalization anchor: scale 1.
          physical: computedProduct(
            literalSize(reference),
            family === `inter` && baseWeight === 400
              ? 1
              : appearancePhysical(1, baseFace),
            engine
          ),
          style: `normal`,
          hostLine: line,
        },
        {
          role: `${role}-code`,
          reference: shown,
          family: `source-code-pro`,
          weight,
          physical: literalSize(
            (0.92 * lowercaseAtBase(face) * code.unitsPerEm) / code.xHeight
          ),
          style: `normal`,
          hostLine: line,
        },
        ...([`italic`] as const).map((style) => {
          const source = codeAnchors.find(
            (f) =>
              f.family === family && f.weight === weight && f.style === style
          )!
          const codeFace = codeAnchors.find(
            (f) =>
              f.family === `source-code-pro` &&
              f.weight === weight &&
              f.style === style
          )!
          return {
            role: `${role}-italic-code`,
            reference: shown,
            family: `source-code-pro`,
            weight,
            style,
            physical: literalSize(
              (0.92 * lowercaseAtBase(source) * codeFace.unitsPerEm) /
                codeFace.xHeight
            ),
            hostLine: line,
          }
        }),
      ]
    })
    const bodyLine = reference * h.leading,
      headingLine = reference * 1.1,
      gap = h.halfSize / 2 + phase / 2
    const firstBody = (bodyLine + (reference * 1490) / 2048) / 2
    const firstHeading =
      2 * bodyLine + gap + (headingLine + (reference * 1490) / 2048) / 2
    return {
      roles: [
        ...roles,
        ...roles.map((r) => ({ ...r, role: `standalone-${r.role}` })),
        ...roles
          .filter((r) => r.role.startsWith(`body`))
          .map((r) => ({ ...r, role: `nested-${r.role}` })),
      ],
      height: 2 * bodyLine + gap + 2 * headingLine,
      baselines: [
        firstBody,
        firstBody + bodyLine,
        firstHeading,
        firstHeading + headingLine,
      ],
    }
  })
}
type Result = Awaited<ReturnType<typeof renderMuiBridge>>
for (const law of [
  `reference role`,
  `inline code`,
  `reference composition`,
] as const)
  oracleProperty({
    id: `demo-mui-${law === `reference role` ? `reference-sizing` : law === `inline code` ? `inline-code` : `reference-composition`}`,
    owns: [
      `demo/components.tsx#textStyle`,
      `demo/headless-components.tsx#textStyle`,
      `src/typography/code-styles.ts#resizedCodeSourceStyle`,
    ],
    law: {
      statement:
        law === `reference role`
          ? `For every demo Text/Heading size prop, the selected exact source preserves reference size, the role base face's corrected physical em (an explicit weight keeps the font designer's sizing at that em), family/weight and authored line height at mount and update.`
          : law === `inline code`
            ? `For every demo size prop, inline code keeps92% of its surrounding reference lowercase height and its hosting role retains authored line height at mount and update.`
            : `For every supported managed demo flow, reference baselines and height follow authored Inter line boxes and one body-size gap, independently of profile and through size-prop updates.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21/23: shared normalized sizing across integrations; raw CSS is physical while library size props own reference sizing and geometry. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21: inline code uses92% lowercase matching and retains surrounding line height. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-03 (final): literal font sizes the library writes are snapped to Firefox's storage grid; Firefox models store each computed size, Chrome and WebKit models stay exact. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-08: bold and italic emphasis keeps the font designer's sizing; emphasis inherits the surrounding size, and only each role's base face is normalized.`,
      limits: `Chromium; five static400/700families, nine scalar steps,14..20px body sizes and numeric leading. Default and explicit regular/bold roles; raw CSS, responsive props and control/paint geometry are separate.`,
    },
    histories: {
      arbitrary,
      runs: 25,
      fixedSeeds: [20261123],
      bases: 1,
      states: [
        `inter`,
        `mixed`,
        `updated`,
        `step-updated`,
        `extended`,
        `mui`,
        `base-ui`,
        `shadcn`,
        `standalone-role`,
        `nested-source`,
        `explicit-weight`,
        `real-italic`,
      ],
      constructed: [
        {
          name: `mui real italic explicit update`,
          enters: [`mui`, `real-italic`, `explicit-weight`, `updated`, `mixed`],
          build: (h: BridgePlan): BridgePlan => ({
            ...h,
            host: `mui`,
            body: `literata`,
            heading: `inter`,
            step: 3,
            nextStep: 7,
            explicit: true,
            update: true,
          }),
        },
        ...([`mui`, `base-ui`, `shadcn`] as const).map((host) => ({
          name: `${host} mixed step update`,
          enters: [
            host,
            `mixed`,
            `updated`,
            `step-updated`,
            `standalone-role`,
            `nested-source`,
            `explicit-weight`,
          ],
          build: (h: BridgePlan): BridgePlan => ({
            ...h,
            host,
            body: `work-sans`,
            heading: `source-serif-4`,
            step: 1,
            nextStep: 9,
            update: true,
            explicit: true,
          }),
        })),
        {
          name: `Inter native role`,
          enters: [`inter`],
          build: (h: BridgePlan): BridgePlan => ({
            ...h,
            body: `inter`,
            heading: `inter`,
            step: 7,
          }),
        },
        {
          name: `mixed source update`,
          enters: [`mixed`, `updated`, `step-updated`, `extended`],
          build: (h: BridgePlan): BridgePlan => ({
            ...h,
            body: `work-sans`,
            heading: `source-serif-4`,
            step: 3,
            nextStep: 7,
            profile: `extended`,
            update: true,
          }),
        },
      ],
    },
    model,
    reached: (h) => [
      h.host ?? `mui`,
      `standalone-role`,
      `nested-source`,
      ...(h.explicit ? [`explicit-weight`] : []),
      ...(h.body === `literata` || h.heading === `literata`
        ? [`real-italic`]
        : []),
      ...(h.body === `inter` && h.heading === `inter` ? [`inter`] : []),
      ...(h.body !== h.heading ? [`mixed`] : []),
      ...(h.update ? [`updated`] : []),
      ...(h.update && h.step !== h.nextStep ? [`step-updated`] : []),
      ...(h.profile === `extended` ? [`extended`] : []),
    ],
    driver: async (h, observe) => observe(`mounted`, await renderMuiBridge(h)),
    check: (_h, trace, expected) => {
      const result = trace[0]?.value as Result | undefined
      if (!result || result.errors.length)
        throw Error(
          `Demo bridge runtime/setup failure: ${result?.errors.join(`; `)}`
        )
      const fail = (s: string) => violation(`mounted`, s, law)
      const near = (a: number, b: number) =>
        Number.isFinite(a) && Math.abs(a - b) <= 0.02
      if (result.phases.length !== expected.length)
        return fail(`missing update`)
      for (let phase = 0; phase < expected.length; phase++) {
        const actual = result.phases[phase],
          model = expected[phase]
        if (actual.roles.length !== 15) return fail(`missing role`)
        if (law === `reference composition`) {
          const nearGeometry = (a: number, b: number, tolerance = 0.15) =>
            Number.isFinite(a) && Math.abs(a - b) <= tolerance
          // Ordinary font metrics choose their native first-line origin. This
          // control certifies authored line height/occupied line-box height;
          // it never chooses the normalized cap-center reference target.
          const control = actual.control
          if (
            control.baselines.length !== 4 ||
            !nearGeometry(control.height, model.height) ||
            !nearGeometry(
              control.baselines[1] - control.baselines[0],
              model.baselines[1] - model.baselines[0],
              0.03
            ) ||
            !nearGeometry(
              control.baselines[3] - control.baselines[2],
              model.baselines[3] - model.baselines[2],
              0.03
            )
          )
            return fail(`ordinary Inter line boxes ${JSON.stringify(control)}`)
          if (
            actual.flow.baselines.length !== 4 ||
            !nearGeometry(actual.flow.height, model.height) ||
            actual.flow.baselines.some(
              (value, i) => !nearGeometry(value, model.baselines[i])
            )
          )
            return fail(
              `managed composition ${JSON.stringify(actual.flow)} expected height ${model.height} baselines ${JSON.stringify(model.baselines)}`
            )
          continue
        }
        for (const m of model.roles.filter(
          (m) => m.role.endsWith(`-code`) === (law === `inline code`)
        )) {
          const a = actual.roles.find((a) => a.role === m.role)
          if (
            !a ||
            !a.native ||
            a.family !== m.family ||
            a.weight !== m.weight ||
            a.style !== m.style ||
            !near(a.reference, m.reference) ||
            !near(a.physical, m.physical) ||
            !near(a.hostLine, m.hostLine)
          )
            return fail(
              `${m.role} ${JSON.stringify(a)} expected ${JSON.stringify(m)}`
            )
        }
      }
      return pass
    },
    calibrations: [
      ...(law === `reference composition`
        ? [
            {
              name: `ordinary control line height corrupted`,
              law,
              history: { constructed: `mixed source update` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const result = structuredClone(item.value) as Result
                  for (const phase of result.phases)
                    phase.control.baselines[1] += 2
                  return { ...item, value: result }
                }),
            },
          ]
        : []),
      {
        name: `reference token substituted for physical em`,
        law,
        history: { constructed: `mixed source update` },
        corrupt: (trace: readonly Observation[]) =>
          trace.map((item) => {
            const result = structuredClone(item.value) as Result
            for (const phase of result.phases) {
              if (law === `reference composition`) {
                phase.flow.baselines[0] += 2
                continue
              }
              for (const role of phase.roles)
                if (role.role?.endsWith(`-code`) === (law === `inline code`))
                  role.physical += 2
            }
            return { ...item, value: result }
          }),
      },
    ],
  })
