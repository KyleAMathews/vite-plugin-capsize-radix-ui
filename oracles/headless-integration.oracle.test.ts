/**
 * This oracle carries the shared integration relationships into headless native
 * controls, at createBaseUIThemeOptions's CSS/props receiving checkpoint. It owns
 * the Base UI adapter; ordinary DOM and real Base UI use the same model/check.
 *
 * ```ts
 * createBaseUIThemeOptions(new Typography({baseFontSize:'18px'}))
 * // → native text and controls use the18px reference role
 * // → composed paragraphs/heading retain authored line heights and rhythm
 * // → root and portal share a scope; neighboring scopes retain their settings
 * createBaseUIThemeOptions(unmeasuredNormal) // → unverified, missing sizes visible
 * ```
 * Root inheritance alone leaves native inputs in the browser's UI font. Base UI
 * supplies behavior, but no default typography or spacing ladder. Its opt-in
 * control props carry font settings; label/frame props reuse reference geometry.
 * Apps retain their own decorated frames. A portal must receive the root scope.
 *
 * For every ready role, normalized size, family, weight and line height follow
 * the active theme in roots, portals and live updates. For every managed flow,
 * the reference line boxes and authored rhythm determine composition regardless
 * of exterior profile. For every labelled control, reference placement is
 * centered in its authored frame without changing that frame. For every scope,
 * neighbors and nested roots remain independent in either stylesheet order,
 * and missing normal evidence returns structured
 * unverified data. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21/22:
 * shared integration contracts and first-class Base UI support.
 *
 * Reference size governs placement; physical CSS em is independently predicted
 * from the exact selected face's lowercase outline. A pure arithmetic model
 * reads authored inputs and independent font-file geometry; no CSS/token output enters
 * it. Semantic HTML and Base UI Button/Input/Dialog are receiving drivers for
 * the same properties, as are three unstyled libraries through the same packet
 * (React Aria Components, Headless UI, Ark UI; oracles/headless-library-hosts.tsx):
 * their Button, field Input and Dialog, plus a select trigger, a tab, a checkbox
 * label and a menu item, each owing the body/control role, and a dialog title
 * the heading role. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12:
 * prove the unstyled libraries through the existing adapters. Constructed states require mixed fonts, profiles,
 * fractional sizes, live updates and missing evidence. Errors are observations.
 *
 * Chromium; sizes14..20 in half-pixel steps, ratio1.5..2.5, leading1.1..1.6,
 * three profiles, four loaded families400/700, fixed42px frames. The geometry
 * tolerance is.15px. Native-input paint certification, select popups,
 * custom render elements, responsive recipes and arbitrary CSS are unfinished.
 * General spacing uses normalized body size independently of leading; list and
 * quote insets use 1.5 body sizes, tables 1 inline and .75 vertically.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23.
 */
import {
  physical as appearancePhysical,
  lowercase as appearanceLowercase,
} from "./apparent-size-model"
import fc from "fast-check"
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import type { Observation } from "@tanstack/oracles"
import {
  renderHeadlessIntegration,
  closeHeadlessIntegration,
} from "./headless-integration-driver"
import type { HeadlessPlan } from "./headless-integration-plan"
import { codeAnchors } from "./code-font-inputs"
import {
  libraryHosts,
  isLibraryHost,
  libraryWidgets,
} from "./headless-library-names"
import { coreReferenceSizes } from "./reference-provider-model"

// Each axis has a distinct observable: size/ratio/leading affect role boxes;
// fonts affect family selection, profile affects only exterior reserves, scope
// affects root/portal ownership, updates affect intermediate checkpoints.
// All constructed inputs are inside this record. Ratio0 is a nearby invalid
// input, excluded by the primitive range; no after-generation filtering occurs.
const arbitrary = fc.record({
  halfSize: fc.integer({ min: 28, max: 40 }),
  ratio: fc.constantFrom(1.5, 2, 2.5),
  leading: fc.constantFrom(1.1, 1.45, 1.6),
  body: fc.constantFrom(`inter`, `work-sans`, `source-serif-4`, `bodoni-moda`),
  heading: fc.constantFrom(
    `inter`,
    `work-sans`,
    `source-serif-4`,
    `bodoni-moda`
  ),
  profile: fc.constantFrom(
    `compact` as const,
    `regular` as const,
    `extended` as const
  ),
  className: fc.constantFrom(`type-a`, `type-b`),
  missing: fc.boolean(),
  explicit: fc.boolean(),
  outerLast: fc.boolean(),
  portalInside: fc.boolean(),
  childUpdate: fc.boolean(),
  swapFonts: fc.boolean(),
  bodyWeight: fc.constantFrom(400 as const, 700 as const),
  headingWeight: fc.constantFrom(400 as const, 700 as const),
  bodyColor: fc.constantFrom(`rgb(31, 41, 55)`, `rgb(0, 80, 120)`),
  headingColor: fc.constantFrom(`rgb(62, 21, 41)`, `rgb(0, 80, 120)`),
  updates: fc.boolean(),
})
const witness = (h: HeadlessPlan): HeadlessPlan => ({
  ...h,
  halfSize: 33,
  ratio: 2,
  leading: 1.45,
  body: `work-sans`,
  heading: `source-serif-4`,
  profile: `regular`,
  missing: false,
  updates: true,
  portalInside: true,
  childUpdate: true,
  explicit: true,
  outerLast: true,
  swapFonts: true,
})
// Exact source geometry is a trusted font-file input, not production output.
function physicalSize(reference: number, family: string, weight: number) {
  const f = codeAnchors.find(
    (f) => f.family === family && f.weight === weight && f.style === `normal`
  )!
  return appearancePhysical(reference, f)
}
const histories = {
  arbitrary,
  runs: 25,
  fixedSeeds: [20261122],
  bases: 1,
  states: [
    `mixed`,
    `fractional`,
    `compact`,
    `extended`,
    `updated`,
    `missing`,
    `default`,
    `reordered`,
    `portal-nested`,
    `child-updated`,
    `serif-regular`,
    `serif-bold`,
    `inner-last`,
  ],
  constructed: [
    ...([400, 700] as const).map((weight) => ({
      name: `Source Serif ${weight}`,
      enters: [weight === 400 ? `serif-regular` : `serif-bold`],
      build: (h: HeadlessPlan): HeadlessPlan => ({
        ...witness(h),
        body: `source-serif-4`,
        heading: `source-serif-4`,
        bodyWeight: weight,
        headingWeight: weight,
        swapFonts: false,
      }),
    })),
    {
      name: `inner stylesheet last`,
      enters: [`inner-last`],
      build: (h: HeadlessPlan): HeadlessPlan => ({
        ...witness(h),
        outerLast: false,
      }),
    },
    {
      name: `portal inside neighboring prose`,
      enters: [`portal-nested`],
      build: witness,
    },
    { name: `child theme updates`, enters: [`child-updated`], build: witness },
    {
      name: `default scope`,
      enters: [`default`],
      build: (h: HeadlessPlan) => ({ ...witness(h), explicit: false }),
    },
    { name: `outer stylesheet last`, enters: [`reordered`], build: witness },
    {
      name: `mixed fractional update`,
      enters: [`mixed`, `fractional`, `updated`],
      build: witness,
    },
    {
      name: `compact profile`,
      enters: [`compact`],
      build: (h: HeadlessPlan) => ({
        ...witness(h),
        profile: `compact` as const,
      }),
    },
    {
      name: `extended profile`,
      enters: [`extended`],
      build: (h: HeadlessPlan) => ({
        ...witness(h),
        profile: `extended` as const,
      }),
    },
    {
      name: `missing normal`,
      enters: [`missing`],
      build: (h: HeadlessPlan) => ({ ...witness(h), missing: true }),
    },
  ],
}
// Headless UI's Dialog always portals to its own root under <body>, so a
// portal inside a neighboring scope cannot be constructed there (a limit).
const historiesFor = (host: string) =>
  host === `headless-ui`
    ? {
        ...histories,
        states: histories.states.filter((s) => s !== `portal-nested`),
        constructed: histories.constructed.filter(
          (c) => !c.enters.includes(`portal-nested`)
        ),
      }
    : histories
const laws = [
  `role fidelity`,
  `reference composition`,
  `control placement`,
  `scope readiness`,
] as const
// Reference frames use ordinary Inter capital geometry, independently of any
// chosen face. A two-line role advances by its authored line height twice;
// profile padding is consumed by managed composition, never added to rhythm.
function model(h: HeadlessPlan) {
  return Array.from({ length: h.updates ? 2 : 1 }, (_, phase) => {
    const size = h.halfSize / 2 + phase / 2
    return {
      size,
      body: size * h.leading,
      headingSize: size * h.ratio,
      heading: size * h.ratio * 1.1,
      gap: size,
      flow: 2 * size * h.leading + size + 2 * size * h.ratio * 1.1,
      baseline: (42 + (size * 1490) / 2048) / 2,
      nestedSize: 14 + (h.childUpdate ? phase / 2 : 0),
      bodyFamily: phase && h.swapFonts ? h.heading : h.body,
      headingFamily: phase && h.swapFonts ? h.body : h.heading,
      // The nine token sizes, then typography.js's h1–h6 sizes. Decision by
      // Kyle Mathews (GitHub KyleAMathews), 2026-12-12.
      missingSizes: coreReferenceSizes(size, h.ratio),
    }
  })
}
afterAll(closeHeadlessIntegration)
for (const host of [`semantic`, `base-ui`, ...libraryHosts] as const)
  for (const law of laws)
    oracleProperty<HeadlessPlan, ReturnType<typeof model>>({
      id: `${host}-headless-${law.replaceAll(` `, `-`)}`,
      owns: [
        `src/typography/base-ui.ts`,
        `src/typography/font-normalization.ts#physicalFontSize`,
        `src/typography/font-normalization.ts#selectFontAnchor`,
        `src/typography/native-inputs.ts#normalizeControlInputs`,
        `src/typography/control-layout.ts#createControlInputStyle`,
      ],
      law: {
        statement: {
          "role fidelity": `For every ready root and portal, the active theme supplies native body/heading/control size, family, weight and authored reference-frame line height at every update.`,
          "reference composition": `For every managed flow, authored reference line boxes and one body rhythm determine occupied height independently of profile reserves.`,
          "control placement": `For every protected labelled control, the reference capital is centered in its authored42px frame without changing the frame's size.`,
          "scope readiness": `For every receiving scope, root/portal ownership matches the requested class, neighbors and nested scopes stay independent in either stylesheet order, and missing normal evidence returns visible structured unverified results.`,
        }[law],
        authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: raw CSS font-size is physical; normalized reference size governs library leading, spacing, profile and control geometry. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: general spacing rhythm is normalized body font size, independent of line height; list/quote insets use 1.5 rhythms and table padding uses 1 rhythm inline and .75 vertically. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21/22: shared integration role, rhythm, profile, scope/control contracts and Base UI support.`,
        limits: `Chromium, finite14..20px/four-family/three-profile domain and42px frames. Native-input paint, select popups, custom render props and responsive recipes unfinished. Library hosts: React Aria Components 1.23, Headless UI 2.2, Ark UI 5.40; Headless UI cannot portal into a chosen container, so it has no portal-inside-a-neighboring-scope history.`,
      },
      histories: historiesFor(host),
      model,
      reached: (h: HeadlessPlan) => [
        ...(h.body !== h.heading && !h.missing ? [`mixed`] : []),
        ...(h.halfSize % 2 && !h.missing ? [`fractional`] : []),
        ...(!h.missing && h.profile !== `regular` ? [h.profile] : []),
        ...(h.updates && !h.missing ? [`updated`] : []),
        ...(h.missing ? [`missing`] : []),
        ...(!h.explicit && !h.missing ? [`default`] : []),
        ...(h.outerLast && !h.missing ? [`reordered`] : []),
        ...(h.portalInside && !h.missing && host !== `headless-ui`
          ? [`portal-nested`]
          : []),
        ...(h.childUpdate && h.updates && !h.missing ? [`child-updated`] : []),
        ...(!h.missing && h.body === `source-serif-4`
          ? [h.bodyWeight === 400 ? `serif-regular` : `serif-bold`]
          : []),
        ...(!h.missing && !h.outerLast ? [`inner-last`] : []),
      ],
      driver: async (h, observe) =>
        observe(`mounted`, await renderHeadlessIntegration(host, h)),
      check: (h, trace, m) => {
        const o = trace[0]?.value as HeadlessOutcome | undefined
        const fail = (s: string) => violation(`mounted`, s, law)
        const near = (a: number, b: number) =>
          Number.isFinite(a) && Math.abs(a - b) < 0.15
        if (!o?.ok || o.errors.length)
          return fail(`receiving error: ${JSON.stringify(o)}`)
        if (h.missing)
          return o.phases.every(
            (p, i) =>
              p.status === `unverified` &&
              p.missingSizes?.length === m[i].missingSizes.length &&
              p.missingSizes.every(
                (v, j) => Math.abs(v - m[i].missingSizes[j]) < 1e-7
              )
          ) && o.phases.length === m.length
            ? pass
            : fail(`missing evidence was hidden`)
        if (o.phases.length !== m.length)
          return fail(`update checkpoint missing`)
        for (let i = 0; i < m.length; i++) {
          const p = o.phases[i],
            e = m[i]
          if (
            p.status !== `ready` ||
            !p.root ||
            !p.portal ||
            !p.neighbor ||
            !p.nested
          )
            return fail(`ready scope missing`)
          if (law === `role fidelity`) {
            const bodyRole = [
              e.size,
              e.body,
              e.bodyFamily,
              h.bodyWeight,
              h.bodyColor,
            ] as const
            const headingRole = [
              e.headingSize,
              e.heading,
              e.headingFamily,
              h.headingWeight,
              h.headingColor,
            ] as const
            for (const [name, area] of [
              [`root`, p.root],
              [`portal`, p.portal],
            ] as const) {
              const roles: [string, Text | undefined, typeof bodyRole][] = [
                [`body`, area.body, bodyRole],
                [`heading`, area.heading, headingRole],
                [`button`, area.button, bodyRole],
                [`input`, area.input, bodyRole],
              ]
              // Every library widget the host renders owes its role: native
              // button triggers (controlProps) and inherited text the body's,
              // a dialog title (h1) the heading's. Dialog widgets are portal-only.
              if (isLibraryHost(host))
                for (const widget of libraryWidgets)
                  if (name === `portal` || !widget.startsWith(`dialog-`))
                    roles.push([
                      `${name} ${widget}`,
                      area.widgets?.[widget],
                      widget === `dialog-title` ? headingRole : bodyRole,
                    ])
              for (const [key, t, [size, line, font, weight, color]] of roles) {
                if (
                  !t ||
                  !near(t.size, physicalSize(size, font, weight)) ||
                  !near(t.referenceSize, size) ||
                  t.resource !==
                    codeAnchors.find(
                      (f) =>
                        f.family === font &&
                        f.weight === weight &&
                        f.style === `normal`
                    )?.resource ||
                  !near(t.line, line) ||
                  t.family !== font ||
                  t.weight !== weight ||
                  t.color !== color ||
                  !near(
                    t.lowercase,
                    appearanceLowercase(
                      size,
                      codeAnchors.find(
                        (f) =>
                          f.family === font &&
                          f.weight === weight &&
                          f.style === `normal`
                      )!
                    )
                  )
                )
                  return fail(`${key} role differs: ${JSON.stringify(t)}`)
              }
            }
          } else if (law === `reference composition`) {
            for (const a of [p.root, p.portal])
              if (!near(a.gap, e.gap) || !near(a.flow, e.flow))
                return fail(
                  `profile changed reference flow: ${JSON.stringify(a)}`
                )
          } else if (law === `control placement`) {
            for (const a of [p.root, p.portal])
              if (
                !near(a.frameHeight, 42) ||
                !near(a.frameWidth, 180) ||
                !near(a.baseline, e.baseline) ||
                !near(a.inputBaseline, e.baseline) ||
                !near(a.inputFrameHeight, 42)
              )
                return fail(
                  `control frame/reference placement differs: ${JSON.stringify(a)}`
                )
          } else if (
            ![p.root, p.portal, p.neighbor, p.nested].every(
              (a) => a.scopeMarker
            ) ||
            !p.root.className
              .split(` `)
              .includes(h.explicit ? h.className : `typography`) ||
            !p.portal.className
              .split(` `)
              .includes(h.explicit ? h.className : `typography`) ||
            !near(p.neighbor.body.size, physicalSize(14, `inter`, 400)) ||
            !near(p.neighbor.body.line, 21) ||
            p.neighbor.body.family !== `inter` ||
            !near(
              p.nested.body.size,
              physicalSize(e.nestedSize, `inter`, 400)
            ) ||
            !near(p.nested.body.line, e.nestedSize * 1.5) ||
            !near(
              p.nested.heading.size,
              physicalSize(e.nestedSize * 2, `inter`, 700)
            ) ||
            !near(p.nested.heading.line, e.nestedSize * 2.2) ||
            p.nested.body.family !== `inter` ||
            !p.nested.unmanaged ||
            !near(
              p.nested.unmanaged.size,
              physicalSize(e.nestedSize, `inter`, 400)
            ) ||
            !near(p.nested.unmanaged.line, e.nestedSize * 1.5) ||
            !p.portal.unmanaged ||
            !near(
              p.portal.unmanaged.size,
              physicalSize(e.size, e.bodyFamily, h.bodyWeight)
            ) ||
            !near(p.portal.unmanaged.line, e.body) ||
            p.portal.unmanaged.family !== e.bodyFamily
          )
            return fail(`scope or neighboring theme differs`)
        }
        return pass
      },
      calibrations: [
        {
          name: `corrupt ${law}`,
          law,
          history: { constructed: `mixed fractional update` },
          corrupt: (trace) =>
            trace.map((item) => {
              const o = item.value as HeadlessOutcome
              return {
                ...item,
                value: {
                  ...o,
                  phases: o.phases.map((p) => ({
                    ...p,
                    portal: p.portal && {
                      ...p.portal,
                      ...(law === `role fidelity`
                        ? { body: { ...p.portal.body, size: 1 } }
                        : law === `reference composition`
                          ? { flow: 1 }
                          : law === `control placement`
                            ? { baseline: 1 }
                            : { className: `lost` }),
                    },
                  })),
                },
              }
            }),
        },
        // A library widget that loses its role, or is not observed at all, fails.
        ...(isLibraryHost(host) && law === `role fidelity`
          ? ([`wrong`, `missing`] as const).map((kind) => ({
              name: `${kind} library widget role`,
              law,
              history: { constructed: `mixed fractional update` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const o = item.value as HeadlessOutcome
                  return {
                    ...item,
                    value: {
                      ...o,
                      phases: o.phases.map((p) => {
                        const widgets = { ...p.root?.widgets }
                        if (kind === `missing`) delete widgets[`menu-item`]
                        else
                          widgets[`select-trigger`] = {
                            ...widgets[`select-trigger`]!,
                            size: 13.333,
                          }
                        return p.root
                          ? { ...p, root: { ...p.root, widgets } }
                          : p
                      }),
                    },
                  }
                }),
            }))
          : []),
      ],
    })

interface Text {
  size: number
  referenceSize: number
  resource?: string
  line: number
  family: string
  weight: number
  lowercase: number
  color: string
}
interface Area {
  scopeMarker: boolean
  className: string
  body: Text
  heading: Text
  unmanaged: Text | null
  button: Text
  input: Text
  widgets?: Record<string, Text>
  flow: number
  gap: number
  frameHeight: number
  frameWidth: number
  inputFrameHeight: number
  inputBaseline: number
  baseline: number
}
export interface HeadlessOutcome {
  ok: boolean
  errors: string[]
  phases: Array<{
    status: string
    missingSizes?: number[]
    root?: Area
    portal?: Area
    nested?: Area
    neighbor?: Area
  }>
}
