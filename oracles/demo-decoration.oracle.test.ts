/**
 * The demo's headless Text/Heading wrappers reset browser block margins while
 * preserving explicit spacing and managed prose; Badge keeps its status dot
 * centered with the label and one rhythm-scaled gap. Both client and actual
 * server wrapper markup are observed after each settled font/settings update.
 *
 * ```tsx
 * <Text as="p"/> // → flow spacing in a scope; no browser margins outside any
 * <Text as="p" mt="3" style={{marginBottom:11}}/> // → authored top and bottom margins
 * <Badge><Dot/><Label/></Badge> // → centered4pxdot with one spacing-step gap
 * ```
 * Browser p/h2 defaults can look like extra component padding. A blanket inline
 * margin:0 would hide the symptom but override managed prose correction. The
 * ordinary wrapper reset must yield to explicit props and contextual composition.
 *
 * For every supported ordinary Text/Heading inside a scope, the implicit
 * block margins are the flow spacing the same element gets without the
 * wrapper's own reset; outside any scope they are zero. Explicit margins
 * retain their authored values and managed prose matches raw semantic prose
 * at the same settings. Decision by Kyle Mathews (GitHub KyleAMathews),
 * 2026-12-15: ordinary component text inside `.typography` takes flow
 * spacing, as Radix Text paragraphs do (2026-12-13: flow at any depth). For every status Badge, the dot and label
 * centers match its frame and their horizontal separation is.25bodyrhythm,
 * unless explicit styles override those defaults.
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: repair the BaseUI
 * status badge and unintended spacing; existing margin/spacing override laws.
 *
 * The model derives explicit spacing and badge separation from authored size,
 * leading and demo spacing steps. An independently rendered raw prose block
 * supplies the contextual relation. Actual wrappers and the real stylesheet
 * run through both client and server markup paths, with all phases checked.
 * Four supplied fonts,14..20.5half-pixel sizes,three profiles/leading choices and
 * spacing0..4. Geometry tolerance.15px; CSS margin values.02px. This is bounded
 * demo decoration receiving, not a full CSS mutation audit or native-input paint.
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
import { renderDemo, closeDemo } from "./demo-receiving-driver"
import type { DemoObservation } from "./demo-receiving-fixture"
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
  shape: fc.constant(`plain` as const),
  updates: fc.boolean(),
  alternate: fc.constant(false),
  marginKind: fc.constantFrom(`mt` as const, `my` as const),
  badgeMode: fc.constantFrom(
    `default` as const,
    `align` as const,
    `gap` as const,
    `both` as const
  ),
  marginBottomOverride: fc.boolean(),
  marginStep: fc.constantFrom(
    `0` as const,
    `1` as const,
    `2` as const,
    `3` as const,
    `4` as const
  ),
  profile: fc.constantFrom(
    `compact` as const,
    `regular` as const,
    `extended` as const
  ),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
const witness = (h: H): H => ({
  ...h,
  host: `base-ui`,
  halfSize: 33,
  updates: true,
  badgeMode: `default`,
})
afterAll(closeDemo)
for (const law of [`component margins`, `badge composition`] as const)
  oracleProperty({
    id: `demo-decoration-${law.replaceAll(` `, `-`)}`,
    owns: [
      `demo/headless-components.tsx#Text`,
      `demo/headless-components.tsx#Heading`,
      `demo/headless-components.tsx#Badge`,
    ],
    law: {
      statement:
        law === `component margins`
          ? `For every ordinary wrapper, implicit margins are the flow spacing inside a scope and zero outside any, explicit spacing wins and managed prose preserves semantic reference spacing.`
          : `For every status Badge without authored alignment/gap, dot and label are centered with one quarter rhythm separation; explicit style overrides those defaults.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: general spacing rhythm is normalized body font size, independent of line height; list/quote insets use 1.5 rhythms and table padding uses 1 rhythm inline and .75 vertically. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: repair screenshot status badge and unintended demo spacing; existing authored margin/prose laws. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-15: ordinary component text inside .typography takes flow spacing, as Radix Text paragraphs do; outside any scope the wrappers keep no browser margins.`,
      limits: `Actual demo client/SSR wrappers;4fonts,finite sizes/leading/profiles. No full CSS/native-input paint claim.`,
    },
    histories: {
      arbitrary,
      runs: 25,
      fixedSeeds: [20261123],
      bases: 1,
      states: [
        `base-ui`,
        `shadcn`,
        `zero`,
        `explicit`,
        `updated`,
        `compact`,
        `regular`,
        `extended`,
        `mt`,
        `my`,
        `badge-default`,
        `badge-align`,
        `badge-gap`,
        `badge-both`,
        `unmasked-my`,
        `authored-bottom`,
      ],
      constructed: [
        ...([`mt`, `my`] as const).map((marginKind) => ({
          name: `${marginKind} overrides`,
          enters: [marginKind],
          build: (h: H): H => ({ ...witness(h), marginKind }),
        })),
        ...([`default`, `align`, `gap`, `both`] as const).map((badgeMode) => ({
          name: `badge ${badgeMode}`,
          enters: [`badge-${badgeMode}`],
          build: (h: H): H => ({ ...witness(h), badgeMode }),
        })),
        {
          name: `unmasked my`,
          enters: [`unmasked-my`],
          build: (h: H): H => ({
            ...witness(h),
            marginKind: `my`,
            marginStep: `2`,
            marginBottomOverride: false,
          }),
        },
        {
          name: `authored bottom`,
          enters: [`authored-bottom`],
          build: (h: H): H => ({ ...witness(h), marginBottomOverride: true }),
        },
        ...([`base-ui`, `shadcn`] as const).map((host) => ({
          name: `${host} defaults`,
          enters: [host, `updated`],
          build: (h: H): H => ({ ...witness(h), host }),
        })),
        ...([`compact`, `regular`, `extended`] as const).map((profile) => ({
          name: `${profile} prose`,
          enters: [profile],
          build: (h: H): H => ({ ...witness(h), profile }),
        })),
        {
          name: `explicit zero`,
          enters: [`zero`],
          build: (h: H): H => ({ ...witness(h), marginStep: `0` }),
        },
        {
          name: `explicit margin`,
          enters: [`explicit`],
          build: (h: H): H => ({ ...witness(h), marginStep: `3` }),
        },
      ],
    },
    model: (h: H) =>
      Array.from({ length: h.updates ? 2 : 1 }, (_, i) => {
        const rhythm = h.halfSize / 2 + i / 2
        const top = (rhythm * Number(h.marginStep)) / 4
        return {
          top,
          // Unauthored bottom: the flow spacing (decision 2026-12-15).
          bottom: h.marginBottomOverride
            ? 11
            : h.marginKind === `my`
              ? top
              : null,
          gap: h.badgeMode === `gap` || h.badgeMode === `both` ? 9 : rhythm / 4,
          align:
            h.badgeMode === `align` || h.badgeMode === `both`
              ? `flex-end`
              : `center`,
        }
      }),
    reached: (h) => [
      h.host,
      h.profile,
      h.marginKind,
      `badge-${h.badgeMode}`,
      ...(h.marginKind === `my` && !h.marginBottomOverride
        ? [`unmasked-my`]
        : []),
      ...(h.marginBottomOverride ? [`authored-bottom`] : []),
      h.marginStep === `0` ? `zero` : `explicit`,
      ...(h.updates ? [`updated`] : []),
    ],
    driver: async (h, observe) => observe(`mounted`, await renderDemo(h)),
    check: (_h, trace, m) => {
      const o = trace[0]?.value as
          | {
              phases: DemoObservation
              serverPhases: DemoObservation
              errors: string[]
            }
          | undefined,
        fail = (s: string) => violation(`mounted`, s, law),
        near = (a: number, b: number, t = 0.15) =>
          Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < t
      if (
        !o ||
        !Array.isArray(o.errors) ||
        o.errors.length ||
        !Array.isArray(o.phases) ||
        !Array.isArray(o.serverPhases) ||
        o.phases.length !== m.length ||
        o.serverPhases.length !== m.length
      )
        return fail(`incomplete receiving`)
      const marginRows = (a: unknown, count: number): a is number[][] =>
        Array.isArray(a) &&
        a.length === count &&
        a.every(
          (row) =>
            Array.isArray(row) &&
            row.length === 4 &&
            row.every((v) => typeof v === `number` && Number.isFinite(v))
        )
      const rectangle = (r: DemoObservation[number][`decoration`][`dot`]) =>
        r &&
        [r.top, r.bottom, r.left, r.right, r.width, r.height].every(
          (v) => typeof v === `number` && Number.isFinite(v)
        ) &&
        r.width > 0 &&
        r.height > 0 &&
        near(r.right - r.left, r.width, 0.02) &&
        near(r.bottom - r.top, r.height, 0.02)
      for (const [receiving, phases] of [
        [`client`, o.phases],
        [`server`, o.serverPhases],
      ] as const)
        for (const [i, p] of phases.entries()) {
          const d = p?.decoration
          if (!d || typeof d !== `object`)
            return fail(`missing ${receiving} decoration`)
          if (law === `component margins`) {
            if (
              !marginRows(d.defaultMargins, 4) ||
              !marginRows(d.flowMargins, 4) ||
              d.defaultMargins.some((a, j) =>
                a.some((v, k) => !near(v, d.flowMargins[j][k], 0.02))
              )
            )
              return fail(
                `implicit ${receiving} component margins: ${JSON.stringify(d.defaultMargins)} vs flow ${JSON.stringify(d.flowMargins)}`
              )
            if (
              !marginRows(d.outsideMargins, 2) ||
              d.outsideMargins.some((a) => a.some((v) => !near(v, 0, 0.02)))
            )
              return fail(
                `${receiving} component margins outside any scope: ${JSON.stringify(d.outsideMargins)}`
              )
            if (
              !marginRows(d.explicitMargins, 2) ||
              !marginRows(d.explicitFlowMargins, 2) ||
              d.explicitMargins.some(
                (a, j) =>
                  !near(a[0], m[i].top, 0.02) ||
                  !near(a[2], m[i].bottom ?? d.explicitFlowMargins[j][2], 0.02)
              )
            )
              return fail(`authored margin lost`)
            if (
              !d.wrapperProse ||
              !d.rawProse ||
              !marginRows(d.wrapperProse.margins, 5) ||
              !marginRows(d.rawProse.margins, 5) ||
              !(d.wrapperProse.height > 0) ||
              !(d.rawProse.height > 0) ||
              !near(d.wrapperProse.height, d.rawProse.height) ||
              d.wrapperProse.margins.some((a, j) =>
                a.some((v, k) => !near(v, d.rawProse.margins[j][k], 0.02))
              )
            )
              return fail(`managed prose spacing changed`)
          } else {
            const center = (r: typeof d.dot) => (r.top + r.bottom) / 2
            if (
              !rectangle(d.dot) ||
              !rectangle(d.badge) ||
              !rectangle(d.label) ||
              !d.badgeStyle ||
              !near(d.badgeStyle.gap, m[i].gap) ||
              !near(d.dot.width, 4) ||
              !near(d.dot.height, 4) ||
              // Chromium serializes authored flex-end as flow-end in a normal
              // row flex container. Both must still satisfy the end geometry.
              !(
                m[i].align === `flex-end`
                  ? [`flex-end`, `flow-end`]
                  : [m[i].align]
              ).includes(d.badgeStyle.align) ||
              (m[i].align === `center`
                ? !near(center(d.dot), center(d.badge)) ||
                  !near(center(d.label), center(d.badge))
                : !near(d.dot.bottom, d.label.bottom)) ||
              !near(d.label.left - d.dot.right, m[i].gap)
            )
              return fail(`status dot alignment/gap: ${JSON.stringify(d)}`)
          }
        }
      return pass
    },
    calibrations: [
      ...[
        `missing errors`,
        `missing phase`,
        `missing decoration`,
        ...(law === `component margins`
          ? [
              `empty prose margins`,
              `short prose margins`,
              `zero prose height`,
              `negative prose height`,
              `browser paragraph margins`,
              `wrapper reset inside the scope`,
              `browser margins outside any scope`,
            ]
          : [
              `zero badge height`,
              `zero label width`,
              `dot pressed against label`,
            ]),
      ].map((name) => ({
        name,
        law,
        history: { constructed: `base-ui defaults` },
        corrupt: (trace: readonly Observation[]) =>
          trace.map((e) => {
            const o = structuredClone(e.value) as {
              phases: DemoObservation
              serverPhases: DemoObservation
              errors?: string[]
            }
            const d = o.phases[0].decoration
            switch (name) {
              case `missing errors`:
                delete o.errors
                break
              case `missing phase`:
                o.serverPhases[0] = null as never
                break
              case `missing decoration`:
                delete (o.phases[0] as Partial<DemoObservation[number]>)
                  .decoration
                break
              case `empty prose margins`:
                d.wrapperProse.margins = []
                break
              case `short prose margins`:
                d.wrapperProse.margins = [[1]]
                break
              case `zero prose height`:
                d.wrapperProse.height = d.rawProse.height = 0
                break
              case `negative prose height`:
                d.wrapperProse.height = d.rawProse.height = -1
                break
              case `zero badge height`:
                d.badge.height = 0
                d.badge.top = d.badge.bottom = (d.dot.top + d.dot.bottom) / 2
                break
              case `zero label width`:
                d.label.width = 0
                break
              case `browser paragraph margins`:
                d.defaultMargins[0][0] = 16
                break
              // The old reset: no flow spacing for component text in a scope.
              case `wrapper reset inside the scope`:
                d.defaultMargins = d.defaultMargins.map((row) =>
                  row.map(() => 0)
                )
                break
              case `browser margins outside any scope`:
                d.outsideMargins[0][0] = 16
                break
              case `dot pressed against label`:
                d.label.right += d.dot.right - d.label.left
                d.label.left = d.dot.right
                break
            }
            return { ...e, value: o }
          }),
      })),
    ],
  })
