/**
 * This oracle owns shadcn's reference typography and native Tailwind relationships
 * at createShadcnThemeOptions's CSS/props receiving checkpoint. Semantic DOM and
 * the pinned new-york-v4 Button/Input/Dialog receive the same four properties,
 * as do shadcn-style Button/Input/popup built on React Aria Components, Headless
 * UI and Ark UI with the same classes and data-slot hooks
 * (oracles/utility-library-hosts.tsx). Decision by Kyle Mathews (GitHub
 * KyleAMathews), 2026-12-12: prove the unstyled libraries through the existing
 * adapters.
 *
 * ```ts
 * createShadcnThemeOptions(theme16px145) // → native text-sm14px; gap-4 one16px rhythm
 * // → body/header/control source roles follow the theme in root and portal
 * // → library-sized protected label stays centered in its requested frame
 * createShadcnThemeOptions(missingNormal) // → unverified; exact missing sizes
 * ```
 * Tailwind's --spacing drives heights and padding as well as gaps. Normalizing
 * only gap classes loses its native relationships. Input's border and editor
 * are one element: moving that element also moves the border. Frame dimensions
 * and editing are preserved; editable glyph baseline/paint remain unverified.
 *
 * For every native text role, reference size/family/weight/color and authored leading
 * survive updates; raw inline font-size overrides retain physical CSS sizing.
 * Raw component CSS overrides do not promise normalized alignment/protection.
 * For every native
 * spacing request, the body's rhythm and density scale its native coefficient,
 * independently of profile reserves and heading leading. For every protected
 * library-sized button label, reference placement follows the authored frame without changing
 * it. For every marked scope, nested roots and portals retain their own theme
 * in either stylesheet order, and valid factory calls return structured ready/missing evidence without throwing.
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21/22: shared integration
 * roles, native scale relationships, rhythm, profile/control placement and scopes.
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: raw CSS font-size
 * remains physical; library settings, component size props and helpers normalize.
 * Arbitrary component CSS overrides do not owe normalized alignment/protection.
 *
 * The model uses authored inputs and independently sourced Tailwind4.3.3 native
 * facts. A real utility compiler and registry components supply receiving CSS.
 * Isolated complete shaped source runs predict original-size DOM advances; native editor
 * sidecars observe computed styles only. Actual run identity is separate from
 * the owning control's CSS. Input reference leading is observed separately
 * from its native editor's normal line-height; numeric editor leading must
 * match that same reference intent. Frame height and editing remain separate.
 * An ordinary browser control checks raw sizing even
 * without an exact anchor; missing native weights stay unverified. Semantic h1, utility text-lg and native
 * dialog title are distinct roles. Calibrations corrupt each law's consequence.
 *
 * Chromium/macOS;14..20px half steps, four static families400/700, three profiles,
 * finite leading/ratio/density choices,767/768/1000/1535/1536/1600px viewports, four native button
 * sizes and two phases. Complete-normal rendering, more registry styles,
 * arbitrary class overrides, selects, cross-OS and native input paint are open.
 * General spacing uses normalized body size independently of leading; list and
 * quote insets use 1.5 body sizes, tables 1 inline and .75 vertically.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23.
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
import { libraryHosts } from "./headless-library-names"
import {
  renderUtilityIntegration,
  closeUtilityIntegration,
  type UtilityOutcome,
} from "./utility-integration-driver"
import { codeAnchors } from "./code-font-inputs"
import { literalSize } from "./font-size-grid-model"
import {
  faceFromAnchor,
  inkCoverInEveryEngine,
  models,
  normalInEveryEngine,
} from "./line-box-models"
import type { UtilityPlan } from "./utility-integration-plan"
import type { UtilityArea } from "./utility-integration-fixture"
import { coreReferenceSizes } from "./reference-provider-model"

// Tailwind theme.css4.3.3 default rem sizes, independently of adapter tokens.
/**
 * A raw CSS override's input line: the library writes no line box, so each
 * engine's native rule applies. Firefox never lets an input's line box go
 * below the face's normal and reports that (ReflowInput::CalcLineHeight, mozilla-firefox/firefox@9a2dc53c369c
 * layout/generic/ReflowInput.cpp#L2707-L2731; the
 * input-line-height premise); Chromium and WebKit report the authored value.
 */
function rawInputLine(
  physicalSize: number,
  authored: number,
  family: string,
  weight: number
) {
  if ((process.env.ORACLE_BROWSER ?? `chromium`) !== `firefox`) return authored
  const anchor = codeAnchors.find(
    (a) => a.family === family && a.weight === weight && a.style === `normal`
  )!
  const firefox = models[`${process.platform}/firefox`]
  return Math.max(
    authored,
    firefox(faceFromAnchor(anchor), physicalSize, null).height
  )
}

/**
 * The input line box model: max(theme, the face's normal in every engine),
 * then the smallest box whose ink stays inside ascent and descent in every
 * clipping engine (Chromium with its 0.5px of room). Decisions by Kyle Mathews
 * (GitHub KyleAMathews), 2026-12-07 and 2026-12-12.
 */
function inputLineBox(
  size: number,
  leading: number,
  family: string,
  weight: number
) {
  const anchor = codeAnchors.find(
    (a) => a.family === family && a.weight === weight && a.style === `normal`
  )!
  const f = faceFromAnchor(anchor)
  const physical = appearancePhysical(literalSize(size), anchor)
  return inkCoverInEveryEngine(
    f,
    physical,
    Math.max(size * leading, normalInEveryEngine(f, physical))
  )
}
const nativeText: Record<string, number> = {
  "text-xs": 12,
  "text-sm": 14,
  "text-base": 16,
  "text-lg": 18,
  "text-xl": 20,
  "text-2xl": 24,
  "text-3xl": 30,
  "text-4xl": 36,
  "text-5xl": 48,
  "text-6xl": 60,
  "text-7xl": 72,
  "text-8xl": 96,
  "text-9xl": 128,
}
const arbitrary = fc.record({
  halfSize: fc.integer({ min: 28, max: 40 }),
  ratio: fc.constantFrom(1.5, 2, 2.5),
  leading: fc.constantFrom(1.1, 1.45, 1.6),
  density: fc.constantFrom(0, 0.75, 1, 1.25),
  body: fc.constantFrom(`inter`, `work-sans`, `source-serif-4`, `bodoni-moda`),
  heading: fc.constantFrom(
    `inter`,
    `work-sans`,
    `source-serif-4`,
    `bodoni-moda`
  ),
  bodyColor: fc.constantFrom(`rgb(21, 54, 90)`, `rgb(48, 35, 42)`),
  headingColor: fc.constantFrom(`rgb(162, 49, 71)`, `rgb(11, 92, 80)`),
  bodyWeight: fc.constantFrom(400 as const, 700 as const),
  headingWeight: fc.constantFrom(400 as const, 700 as const),
  profile: fc.constantFrom(
    `compact` as const,
    `regular` as const,
    `extended` as const
  ),
  width: fc.constantFrom(767, 768, 1000, 1535, 1536, 1600),
  nativeSize: fc.constantFrom(
    `default` as const,
    `xs` as const,
    `sm` as const,
    `lg` as const
  ),
  explicit: fc.boolean(),
  outerLast: fc.boolean(),
  portalInside: fc.boolean(),
  overrides: fc.boolean(),
  updates: fc.boolean(),
  reference: fc.constantFrom(
    `numeric` as const,
    `missing` as const,
    `native` as const,
    `header` as const
  ),
})
const witness = (h: UtilityPlan): UtilityPlan => ({
  ...h,
  halfSize: 33,
  ratio: 2,
  leading: 1.45,
  density: 1,
  body: `work-sans`,
  heading: `source-serif-4`,
  bodyColor: `rgb(21, 54, 90)`,
  headingColor: `rgb(162, 49, 71)`,
  bodyWeight: 400,
  headingWeight: 700,
  profile: `regular`,
  width: 768,
  nativeSize: `default`,
  explicit: true,
  outerLast: true,
  portalInside: true,
  overrides: false,
  updates: true,
  reference: `numeric`,
})
const histories = {
  arbitrary,
  runs: 25,
  fixedSeeds: [20261123],
  bases: 1,
  states: [
    `native-sized-emphasis`,
    `before-2xl`,
    `at-2xl`,
    `above-2xl`,
    `bold-input-face`,
    `mixed`,
    `mixed-host-scope`,
    `fractional`,
    `zero`,
    `compact`,
    `extended`,
    `mobile`,
    `desktop`,
    `overrides`,
    `default`,
    `native-missing`,
    `all-missing`,
    `header-missing`,
    `updated`,
    `xs`,
    `sm`,
    `lg`,
    `order-first`,
    `order-last`,
    `portal-prose`,
    `portal-body`,
    `measured-medium`,
    `missing-medium`,
    `bold-body`,
    `light-heading`,
    `ink-cover-input`,
  ],
  constructed: [
    {
      name: `immediately before 2xl utility threshold`,
      enters: [`before-2xl`],
      build: (h: UtilityPlan) => ({ ...witness(h), width: 1535 }),
    },
    {
      name: `at 2xl utility threshold`,
      enters: [`at-2xl`],
      build: (h: UtilityPlan) => ({ ...witness(h), width: 1536 }),
    },
    {
      name: `above 2xl utility threshold`,
      enters: [`above-2xl`],
      build: (h: UtilityPlan) => ({ ...witness(h), width: 1600 }),
    },
    {
      name: `bold inherited input face`,
      enters: [`bold-input-face`],
      build: (h: UtilityPlan) => ({
        ...witness(h),
        body: `source-serif-4`,
        bodyWeight: 700 as const,
        updates: false,
      }),
    },
    {
      name: `native-sized emphasis`,
      enters: [`native-sized-emphasis`],
      build: witness,
    },
    {
      name: `mixed-host marked scope`,
      enters: [`mixed-host-scope`],
      build: witness,
    },
    {
      name: `outer stylesheet first`,
      enters: [`order-first`],
      build: (h: UtilityPlan) => ({ ...witness(h), outerLast: false }),
    },
    { name: `outer stylesheet last`, enters: [`order-last`], build: witness },
    {
      name: `portal in descendant prose`,
      enters: [`portal-prose`],
      build: witness,
    },
    {
      name: `portal at unstyled body`,
      enters: [`portal-body`],
      build: (h: UtilityPlan) => ({ ...witness(h), portalInside: false }),
    },
    {
      name: `measured native medium face`,
      enters: [`measured-medium`],
      build: (h: UtilityPlan) => ({ ...witness(h), body: `inter` }),
    },
    {
      name: `unmeasured native medium face`,
      enters: [`missing-medium`],
      build: witness,
    },
    {
      name: `bold body keeps native input weight`,
      enters: [`bold-body`],
      build: (h: UtilityPlan) => ({ ...witness(h), bodyWeight: 700 as const }),
    },
    {
      name: `input line covers its ink`,
      enters: [`ink-cover-input`],
      build: (h: UtilityPlan) => ({
        ...witness(h),
        halfSize: 32,
        body: `inter`,
        bodyWeight: 400 as const,
        leading: 1.1,
        reference: `numeric` as const,
      }),
    },
    {
      name: `light heading role`,
      enters: [`light-heading`],
      build: (h: UtilityPlan) => ({
        ...witness(h),
        headingWeight: 400 as const,
      }),
    },
    {
      name: `mixed fractional portal update`,
      enters: [`mixed`, `fractional`, `updated`],
      build: witness,
    },
    {
      name: `zero native spacing`,
      enters: [`zero`],
      build: (h: UtilityPlan) => ({ ...witness(h), density: 0 }),
    },
    ...([`compact`, `extended`] as const).map((profile) => ({
      name: `${profile} profile`,
      enters: [profile],
      build: (h: UtilityPlan) => ({ ...witness(h), profile }),
    })),
    {
      name: `mobile input boundary`,
      enters: [`mobile`],
      build: (h: UtilityPlan) => ({ ...witness(h), width: 767 }),
    },
    {
      name: `desktop input boundary`,
      enters: [`desktop`],
      build: (h: UtilityPlan) => ({ ...witness(h), width: 768 }),
    },
    {
      name: `explicit control overrides`,
      enters: [`overrides`],
      build: (h: UtilityPlan) => ({ ...witness(h), overrides: true }),
    },
    {
      name: `default factory options`,
      enters: [`default`],
      build: (h: UtilityPlan) => ({ ...witness(h), explicit: false }),
    },
    {
      name: `native reference missing`,
      enters: [`native-missing`],
      build: (h: UtilityPlan) => ({
        ...witness(h),
        reference: `native` as const,
      }),
    },
    {
      name: `all reference missing`,
      enters: [`all-missing`],
      build: (h: UtilityPlan) => ({
        ...witness(h),
        reference: `missing` as const,
      }),
    },
    {
      name: `header reference missing`,
      enters: [`header-missing`],
      build: (h: UtilityPlan) => ({
        ...witness(h),
        reference: `header` as const,
      }),
    },
    ...([`xs`, `sm`, `lg`] as const).map((nativeSize) => ({
      name: `native ${nativeSize} button`,
      enters: [nativeSize],
      build: (h: UtilityPlan) => ({ ...witness(h), nativeSize }),
    })),
  ],
}
// Each part has a public consequence: utility ratios preserve native hierarchy,
// spacing preserves native coefficients, and missing requests gate only evidence.
function model(h: UtilityPlan) {
  return (h.updates ? [0, 1] : [0]).map((phase) => {
    const size = h.halfSize / 2 + phase / 2,
      body = size * h.leading,
      unit = (size * (h.explicit ? h.density : 1)) / 4
    // The nine token sizes, then typography.js's h1–h6 sizes. Decision by
    // Kyle Mathews (GitHub KyleAMathews), 2026-12-12.
    const core = coreReferenceSizes(size, h.ratio)
    const measured =
      h.reference === `native` ? new Set(core) : new Set<number>()
    const requests =
      h.reference === `numeric`
        ? []
        : h.reference === `header`
          ? [...core, (size * 18) / 16]
          : [...core, ...Object.values(nativeText).map((n) => (size * n) / 16)]
    const missingSizes = [...new Set(requests)]
      .filter((s) => !measured.has(s))
      .sort((a, b) => a - b)
    return {
      size,
      body,
      // Tailwind4.3.3 activates2xl at96rem (1536px in this receiver).
      // Inactive prefixed text inherits the body reference size.
      utilities: Object.fromEntries(
        Object.entries(nativeText).flatMap(([name, pixels]) => [
          [name, (size * pixels) / 16],
          [`2xl:${name}`, (size * (h.width < 1536 ? 16 : pixels)) / 16],
        ])
      ) as Record<string, number>,
      headingSize: size * h.ratio,
      headingLine: size * h.ratio * 1.1,
      bodyFamily: phase ? h.heading : h.body,
      headingFamily: phase ? h.body : h.heading,
      unit,
      gap: unit * 4,
      flow: 2 * body + 2 * size * h.ratio * 1.1 + unit * 4,
      buttonSize: h.overrides
        ? 18.5
        : (size * (h.nativeSize === `xs` ? 12 : 14)) / 16,
      inputSize: h.overrides ? 18.5 : (size * (h.width < 768 ? 16 : 14)) / 16,
      height: h.overrides
        ? 42
        : unit * { xs: 6, sm: 8, default: 9, lg: 10 }[h.nativeSize],
      inputHeight: h.overrides ? 42 : Math.max(2, unit * 9),
      missingSizes,
    }
  })
}
afterAll(closeUtilityIntegration)
const laws = [
  `role fidelity`,
  `native rhythm`,
  `control placement`,
  `scope readiness`,
] as const
for (const host of [`semantic`, `shadcn`, ...libraryHosts] as const)
  for (const law of laws)
    oracleProperty({
      id: `${host}-utility-${law.replaceAll(` `, `-`)}`,
      timeout: 90000,
      owns: [
        `src/typography/shadcn.ts`,
        `src/typography/stylesheet.ts#renderScalarStylesheet`,
        `src/typography/stylesheet-groups.ts`,
      ],
      law: {
        statement: {
          "role fidelity": `For every native/semantic role, reference sizes and native ratios, selected source role/color and explicit line heights survive font updates; raw inline font-size overrides retain physical CSS sizing.`,
          "native rhythm": `For every utility spacing request, one body rhythm and density scale its native coefficient independently of profiles.`,
          "control placement": `For every library-sized protected button label, the reference cap stays centered in its frame; raw CSS overrides retain their physical sizing and frame/editing behavior without a normalized-placement guarantee.`,
          "scope readiness": `For every marked scope, nested roots/portals retain their own theme in either stylesheet order; missing evidence and unresolved editable-input geometry remain visible.`,
        }[law],
        authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: general spacing rhythm is normalized body font size, independent of line height; list/quote insets use 1.5 rhythms and table padding uses 1 rhythm inline and .75 vertically. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21/22: shared integration roles, native scale relationships, rhythm, profile/control placement and scope laws, including shadcn. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-07 and 2026-12-12: a native input's line box is max(theme, the face's normal in every engine), then covers its ink in every clipping engine (Chromium with 0.5px of room). Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: raw CSS font-size remains physical; normalized sizing comes from the library; arbitrary component CSS overrides do not owe normalized placement.`,
        limits: `Chromium/macOS, pinned new-york-v4/Tailwind4.3.3 and finite grammar. Complete-normal rendering, other registry styles, arbitrary utility overrides, native input baseline/paint and cross-OS unverified. Library hosts: React Aria Components 1.23, Headless UI 2.2, Ark UI 5.40, each with a non-modal popup (React Aria: a plain element in a non-modal Popover; Headless UI: a PopoverPanel).`,
      },
      histories,
      model,
      reached: (h) => [
        ...(h.reference === `numeric` && h.width === 1535
          ? [`before-2xl`]
          : []),
        ...(h.reference === `numeric` && h.width === 1536 ? [`at-2xl`] : []),
        ...(h.reference === `numeric` && h.width === 1600 ? [`above-2xl`] : []),
        ...(h.reference === `numeric`
          ? [`mixed-host-scope`, `native-sized-emphasis`]
          : []),
        ...(h.reference === `numeric`
          ? [
              h.outerLast ? `order-last` : `order-first`,
              h.portalInside ? `portal-prose` : `portal-body`,
              h.body === `inter` ? `measured-medium` : `missing-medium`,
            ]
          : []),
        ...(h.body === `source-serif-4` &&
        h.bodyWeight === 700 &&
        h.reference === `numeric`
          ? [`bold-input-face`]
          : []),
        ...(h.bodyWeight === 700 && h.reference === `numeric`
          ? [`bold-body`]
          : []),
        ...(h.headingWeight === 400 && h.reference === `numeric`
          ? [`light-heading`]
          : []),
        ...(h.halfSize === 32 &&
        h.leading === 1.1 &&
        h.body === `inter` &&
        h.bodyWeight === 400 &&
        h.reference === `numeric`
          ? [`ink-cover-input`]
          : []),
        ...(h.reference === `numeric` && h.body !== h.heading ? [`mixed`] : []),
        ...(h.halfSize % 2 && h.reference === `numeric` ? [`fractional`] : []),
        ...(h.explicit && h.density === 0 && h.reference === `numeric`
          ? [`zero`]
          : []),
        ...(h.profile !== `regular` && h.reference === `numeric`
          ? [h.profile]
          : []),
        ...(h.width === 767 && h.reference === `numeric` ? [`mobile`] : []),
        ...(h.width === 768 && h.reference === `numeric` ? [`desktop`] : []),
        ...(h.overrides && h.reference === `numeric` ? [`overrides`] : []),
        ...(!h.explicit && h.reference === `numeric` ? [`default`] : []),
        ...(h.reference !== `numeric`
          ? [
              (
                {
                  native: `native-missing`,
                  missing: `all-missing`,
                  header: `header-missing`,
                } as const
              )[h.reference],
            ]
          : []),
        ...(h.updates && h.reference === `numeric` ? [`updated`] : []),
        ...(h.nativeSize !== `default` && h.reference === `numeric`
          ? [h.nativeSize]
          : []),
      ],
      driver: async (h, observe) =>
        observe(`mounted`, await renderUtilityIntegration(host, h)),
      check: (h, trace, expected) => {
        const o = trace[0]?.value as UtilityOutcome | undefined,
          fail = (s: string) => violation(`mounted`, s, law),
          near = (a: number, b: number) =>
            Number.isFinite(a) && Math.abs(a - b) < 0.15
        if (!o?.ok || o.errors.length)
          throw Error(
            `Utility receiving runtime/setup failure: ${JSON.stringify(o)}`
          )
        if (o.phases.length !== expected.length) return fail(`phase missing`)
        for (let phase = 0; phase < expected.length; phase++) {
          const { factories, result: p } = o.phases[phase],
            e = expected[phase]
          if (law === `scope readiness`) {
            const scopes = e.missingSizes.length
              ? [`main`]
              : [`main`, `neighbor`, `nested`, `foreign`]
            if (factories.length !== scopes.length)
              return fail(`factory receipt missing`)
            for (let i = 0; i < scopes.length; i++) {
              const f = factories[i]
              if (f.scope !== scopes[i] || f.kind !== `returned`)
                return fail(`valid factory call failed: ${JSON.stringify(f)}`)
              if (i === 0 && e.missingSizes.length) {
                if (
                  f.status !== `unverified` ||
                  !Array.isArray(f.missingSizes) ||
                  f.missingSizes.length !== e.missingSizes.length ||
                  f.missingSizes.some((s, i) => s !== e.missingSizes[i])
                )
                  return fail(
                    `missing factory evidence differs: ${JSON.stringify(f)}`
                  )
              } else {
                const props = (v: unknown) =>
                  v as
                    | {
                        className?: unknown
                        [`data-typography-scope`]?: unknown
                      }
                    | null
                    | undefined
                const className =
                  i === 0
                    ? h.explicit
                      ? `type-main`
                      : `typography`
                    : `type-${scopes[i]}`
                if (
                  f.status !== `ready` ||
                  f.cssType !== `string` ||
                  !(
                    typeof props(f.rootProps)?.className === `string` &&
                    (props(f.rootProps)!.className as string)
                      .split(/\s+/)
                      .includes(className)
                  ) ||
                  !(
                    typeof props(f.portalProps)?.className === `string` &&
                    (props(f.portalProps)!.className as string)
                      .split(/\s+/)
                      .includes(className)
                  ) ||
                  props(f.rootProps)?.[`data-typography-scope`] !== `` ||
                  props(f.portalProps)?.[`data-typography-scope`] !== `` ||
                  !f.labelProps ||
                  typeof f.labelProps !== `object` ||
                  Array.isArray(f.labelProps)
                )
                  return fail(
                    `ready factory packet differs: ${JSON.stringify(f)}`
                  )
              }
            }
          }
          // An unusable public packet is judged above, never sent into React.
          if (!p) continue
          if (e.missingSizes.length) {
            if (
              p.status !== `unverified` ||
              !Array.isArray(p.missingSizes) ||
              p.missingSizes.length !== e.missingSizes.length ||
              p.missingSizes.some((s, i) => s !== e.missingSizes[i])
            )
              return fail(`missing evidence differs: ${JSON.stringify(p)}`)
            continue
          }
          if (p.status !== `ready`) return fail(`unexpected missing evidence`)
          const role = (
            actual: UtilityArea[`body`],
            size: number,
            line: number,
            family: string,
            weight: number,
            sizing: `reference` | `physical` = `reference`,
            lineEvidence = actual.line,
            // Emphasis keeps the font designer's sizing: a bold run renders at
            // the em of its role's upright base face (decision by Kyle Mathews,
            // GitHub KyleAMathews, 2026-12-08: bold and italic emphasis keeps
            // the font designer's sizing; emphasis inherits the surrounding
            // size, and only each role's base face is normalized).
            baseWeight = weight
          ) => {
            const find = (w: number) =>
              codeAnchors.find(
                (a) =>
                  a.family === family && a.weight === w && a.style === `normal`
              )
            const face = find(weight),
              base = find(baseWeight)
            const em =
              sizing === `physical` || !face || !base
                ? size
                : appearancePhysical(size, base)
            return (
              near(actual.size, em) &&
              near(lineEvidence, line) &&
              actual.family === family &&
              actual.weight === weight &&
              actual.measurement.family === family &&
              actual.measurement.weight === weight &&
              actual.measurement.style === `normal` &&
              (sizing !== `physical` ||
                near(
                  actual.measurement.width,
                  actual.measurement.ordinaryWidth
                )) &&
              actual.measurement.status === (face ? `ready` : `unverified`) &&
              actual.measurement.resource === (face?.resource ?? null) &&
              (face
                ? near(
                    actual.measurement.lowercase ?? NaN,
                    (em * face.xHeight) / face.unitsPerEm
                  )
                : actual.measurement.lowercase === null)
            )
          }
          if (law === `role fidelity`)
            for (const area of [p.root, p.portal]) {
              const roles = [
                {
                  name: `body`,
                  actual: area.body,
                  size: e.size,
                  line: e.body,
                  family: e.bodyFamily,
                  weight: h.bodyWeight,
                },
                {
                  name: `heading`,
                  actual: area.heading,
                  size: e.headingSize,
                  line: e.headingLine,
                  family: e.headingFamily,
                  weight: h.headingWeight,
                },
                {
                  name: `button`,
                  actual: area.button,
                  size: e.buttonSize,
                  line: e.buttonSize * (h.overrides ? 1.2 : h.leading),
                  family: e.bodyFamily,
                  weight: 500,
                },
                {
                  name: `input`,
                  actual: area.input,
                  size: e.inputSize,
                  // A native input's line box is the larger of the theme's
                  // line height and the face's normal in every engine
                  // (decision by Kyle Mathews, 2026-12-07: input line box is
                  // max(theme line height, the face's full ink height),
                  // consistent across engines), then its ink cover
                  // (decision by Kyle Mathews, 2026-12-12). Raw overrides keep 1.2.
                  line: h.overrides
                    ? rawInputLine(
                        e.inputSize,
                        e.inputSize * 1.2,
                        e.bodyFamily,
                        h.bodyWeight
                      )
                    : inputLineBox(
                        e.inputSize,
                        h.leading,
                        e.bodyFamily,
                        h.bodyWeight
                      ),
                  family: e.bodyFamily,
                  weight: h.bodyWeight,
                },
              ]
              for (const r of roles)
                if (
                  (r.name === `input` &&
                    !h.overrides &&
                    area.input.rawLineHeight !== `normal` &&
                    !near(area.input.line, r.line)) ||
                  !role(
                    r.actual,
                    r.size,
                    // The input's reference line (for code inside it) stays
                    // the theme's; its own line box is checked above.
                    r.name === `input` && !h.overrides
                      ? e.inputSize * h.leading
                      : r.line,
                    r.family,
                    r.weight,
                    h.overrides && (r.name === `button` || r.name === `input`)
                      ? `physical`
                      : `reference`,
                    r.name === `input` && !h.overrides
                      ? area.input.referenceLineHeight
                      : r.actual.line
                  )
                )
                  return fail(`role differs: ${JSON.stringify(r)}`)
              if (
                area.body.color !== h.bodyColor ||
                area.heading.color !== h.headingColor ||
                !near(
                  area.explicitLeading.line,
                  ((e.size * 18) / 16) *
                    (h.overrides
                      ? 1.23 *
                        appearancePhysical(
                          1,
                          codeAnchors.find(
                            (a) =>
                              a.family === e.bodyFamily &&
                              a.weight === h.bodyWeight &&
                              a.style === `normal`
                          )!
                        )
                      : 2)
                )
              )
                return fail(
                  `authored color/explicit leading differs: ${JSON.stringify({ body: area.body.color, heading: area.heading.color, explicit: area.explicitLeading.line, bodyExpected: h.bodyColor, headingExpected: h.headingColor })}`
                )
              const utilityCount = Object.keys(e.utilities).length
              if (
                area.utilities.length !== utilityCount ||
                new Set(area.utilities.map((t) => t.name)).size !==
                  utilityCount ||
                area.utilities.some(
                  (t) =>
                    e.utilities[t.name] === undefined ||
                    !role(
                      t,
                      e.utilities[t.name],
                      e.utilities[t.name] * h.leading,
                      e.bodyFamily,
                      h.bodyWeight
                    ) ||
                    !role(
                      t.strong,
                      e.utilities[t.name],
                      e.utilities[t.name] * h.leading,
                      e.bodyFamily,
                      700,
                      `reference`,
                      undefined,
                      h.bodyWeight
                    )
                )
              )
                return fail(
                  `native utility scale differs: ${JSON.stringify({ utilities: area.utilities, e, weight: h.bodyWeight })}`
                )
            }
          if (
            law === `role fidelity` &&
            (!p.portal.title ||
              p.portal.title.color !== h.headingColor ||
              !role(
                p.portal.title,
                (e.size * 18) / 16,
                ((e.size * 18) / 16) * 1.1,
                e.headingFamily,
                h.headingWeight
              ) ||
              !p.portal.description ||
              !role(
                p.portal.description,
                (e.size * 14) / 16,
                ((e.size * 14) / 16) * h.leading,
                e.bodyFamily,
                h.bodyWeight
              ))
          )
            return fail(`native title/description differs`)
          if (law === `native rhythm`)
            for (const area of [p.root, p.portal])
              if (
                !near(area.gap, e.gap) ||
                !near(area.flow, e.flow) ||
                !near(area.spacingGap, e.unit * 3) ||
                !near(area.spacingPadding, e.unit * 2)
              )
                return fail(
                  `native spacing differs: ${JSON.stringify({ gap: area.gap, flow: area.flow, spacingGap: area.spacingGap, padding: area.spacingPadding, expected: e })}`
                )
          if (law === `control placement`)
            for (const area of [p.root, p.portal])
              if (
                !near(area.height, e.height) ||
                !near(area.inputHeight, e.inputHeight) ||
                (!h.overrides &&
                  !near(
                    area.baseline,
                    (e.height + (e.buttonSize * 1490) / 2048) / 2
                  )) ||
                area.editing.tag !== `INPUT` ||
                !area.editing.active ||
                area.editing.value !== `native editing` ||
                area.editing.start !== 1 ||
                area.editing.end !== 2 ||
                area.offset !== ``
              )
                return fail(
                  `native control geometry/editing differs: ${JSON.stringify({ height: area.height, inputHeight: area.inputHeight, baseline: area.baseline, editing: area.editing, offset: area.offset, expected: e })}`
                )
          if (
            law === `scope readiness` &&
            (!p.root.className
              .split(` `)
              .includes(h.explicit ? `type-main` : `typography`) ||
              !p.portal.className
                .split(` `)
                .includes(h.explicit ? `type-main` : `typography`) ||
              !role(p.foreign, 14, 21, `inter`, 400) ||
              !role(p.neighbor.body, 14, 21, `inter`, 400) ||
              !role(p.nested.body, 14, 21, `inter`, 400) ||
              !role(p.neighbor.heading, 28, 30.8, `inter`, 700) ||
              !role(p.nested.heading, 28, 30.8, `inter`, 700) ||
              !near(p.foreign.size, 14) ||
              !near(p.foreign.line, 21) ||
              p.foreign.family !== `inter` ||
              p.foreign.weight !== 400 ||
              !near(p.neighbor.body.size, 14) ||
              !near(p.neighbor.body.line, 21) ||
              !near(p.nested.body.size, 14) ||
              !near(p.nested.body.line, 21) ||
              !p.nested.unmanaged ||
              !role(p.nested.unmanaged, 14, 21, `inter`, 400) ||
              !near(p.nested.unmanaged.size, 14) ||
              !p.portal.unmanaged ||
              !near(
                p.portal.unmanaged.size,
                appearancePhysical(
                  e.size,
                  codeAnchors.find(
                    (a) =>
                      a.family === e.bodyFamily &&
                      a.weight === h.bodyWeight &&
                      a.style === `normal`
                  )!
                )
              ) ||
              !role(
                p.portal.unmanaged,
                e.size,
                e.body,
                e.bodyFamily,
                h.bodyWeight
              ) ||
              !near(p.portal.unmanaged.line, e.body) ||
              p.inputGeometry?.status !== `unverified` ||
              p.inputGeometry?.reason !== `decorated-editor`)
          )
            return fail(`scope/readiness differs: ${JSON.stringify(p)}`)
        }
        return pass
      },
      calibrations: [
        ...(law === `role fidelity`
          ? [
              {
                // Without the ink cover the input is max(theme, normal):
                // Inter 14px at leading 1.1 is 18px, one px short of the 19px
                // Chromium needs to keep its ink inside the line box.
                name: `input line drops its ink cover`,
                law,
                history: { constructed: `input line covers its ink` },
                corrupt: (trace: readonly Observation[]) =>
                  trace.map((item) => {
                    const o = structuredClone(item.value) as UtilityOutcome
                    const phase = o.phases[0].result
                    if (phase?.status === `ready`) phase.root.input.line = 18
                    return { ...item, value: o }
                  }),
              },
              {
                name: `supported prose shaping stays measured`,
                law,
                history: { constructed: `portal in descendant prose` },
                corrupt: (trace: readonly Observation[]) =>
                  trace.map((item) => {
                    const o = structuredClone(item.value) as UtilityOutcome
                    if (o.phases[0].result?.status === `ready`)
                      o.phases[0].result.portal.body.measurement.status = `failed`
                    return { ...item, value: o }
                  }),
              },
              ...[`reference`, `editor`, `physical override`].map((field) => ({
                name: `input ${field} leading differs`,
                law,
                history: {
                  constructed:
                    field === `physical override`
                      ? `explicit control overrides`
                      : `measured native medium face`,
                },
                corrupt: (trace: readonly Observation[]) =>
                  trace.map((item) => {
                    const o = structuredClone(item.value) as UtilityOutcome
                    const phase = o.phases[0].result
                    if (phase?.status === `ready`) {
                      if (field === `reference`)
                        phase.root.input.referenceLineHeight += 4
                      else {
                        phase.root.input.rawLineHeight = `99px`
                        phase.root.input.line = 99
                      }
                    }
                    return { ...item, value: o }
                  }),
              })),
              {
                name: `actual run face differs from control`,
                law,
                history: { constructed: `mixed fractional portal update` },
                corrupt: (trace: readonly Observation[]) =>
                  trace.map((item) => {
                    const o = structuredClone(item.value) as UtilityOutcome
                    if (o.phases[0].result?.status === `ready`)
                      o.phases[0].result.root.body.measurement.weight = 700
                    return { ...item, value: o }
                  }),
              },
              {
                name: `raw missing-face still scales text`,
                law,
                history: { constructed: `explicit control overrides` },
                corrupt: (trace: readonly Observation[]) =>
                  trace.map((item) => {
                    const o = structuredClone(item.value) as UtilityOutcome
                    if (o.phases[0].result?.status === `ready`)
                      o.phases[0].result.root.button.measurement.width += 4
                    return { ...item, value: o }
                  }),
              },
            ]
          : []),
        ...(law === `scope readiness`
          ? [
              {
                name: `nested unmanaged font leaks`,
                law,
                history: { constructed: `mixed fractional portal update` },
                corrupt: (trace: readonly Observation[]) =>
                  trace.map((item) => {
                    const o = structuredClone(item.value) as UtilityOutcome
                    if (
                      o.phases[0].result?.status === `ready` &&
                      o.phases[0].result.nested.unmanaged
                    )
                      o.phases[0].result.nested.unmanaged.family = `work-sans`
                    return { ...item, value: o }
                  }),
              },
            ]
          : []),
        ...(law === `scope readiness`
          ? [`thrown`, `malformed`].map((kind) => ({
              name: `capture ${kind} factory result`,
              law,
              history: { constructed: `mixed fractional portal update` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const o = structuredClone(item.value) as UtilityOutcome
                  o.phases[0].factories[0] =
                    kind === `thrown`
                      ? {
                          scope: `main`,
                          kind: `threw`,
                          error: `intentional factory failure`,
                        }
                      : {
                          scope: `main`,
                          kind: `returned`,
                          status: `ready`,
                          cssType: `undefined`,
                          rootProps: undefined,
                          portalProps: undefined,
                          labelProps: undefined,
                          inputGeometry: undefined,
                          missingSizes: undefined,
                        }
                  return { ...item, value: o }
                }),
            }))
          : []),
        {
          name: `corrupt ${law}`,
          law,
          history: { constructed: `mixed fractional portal update` },
          corrupt: (trace: readonly Observation[]) =>
            trace.map((item) => {
              const o = structuredClone(item.value) as UtilityOutcome
              for (const p of o.phases)
                if (p.result?.status === `ready`) {
                  const rendered = p.result
                  if (law === `role fidelity`)
                    rendered.root.body.measurement.lowercase = 99
                  if (law === `native rhythm`) rendered.root.spacingGap += 4
                  if (law === `control placement`) rendered.root.baseline += 4
                  if (law === `scope readiness`) rendered.nested.body.size += 4
                }
              return { ...item, value: o }
            }),
        },
      ],
    })
