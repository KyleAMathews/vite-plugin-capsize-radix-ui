/**
 * Every output exposes namespaced spacing, and Base UI exposes the same nine
 * spacing steps as Radix, plus the selected
 * typography context's rhythm and prose gap. This oracle checks the CSS returned
 * by createBaseUIThemeOptions and owns its spacing handoff to Typography.toJSON.
 *
 * ```ts
 * createBaseUIThemeOptions(new Typography({baseLineHeight: 1.25}))
 * // → --space-4:16px; --space-5:24px; --type-rhythm:16px; --type-block-gap:16px
 * createBaseUIThemeOptions(new Typography({blockMarginBottom: .5}), {density: 2})
 * // → layout spacing doubles; prose gap stays half a body size
 * ```
 * Density changes layout gaps, not paragraph spacing. A deep profile reserves
 * more ink space without changing either authored reference spacing value.
 * For every ready theme, Base UI's nine steps preserve the Radix ratios and
 * anchor step four to normalized body size times density. For every selected context,
 * rhythm is its normalized body size and block gap is rhythm times blockMarginBottom;
 * reference size and body/heading line-height tokens describe that same context.
 * List-item gap is half a block gap; list indent and blockquote inset equal 1.5 rhythms.
 * Root/portal props retain scope markers, opt-in classes target emitted rules,
 * and unresolved normal returns its exact requested reference sizes.
 * An omitted reference uses bundled Inter normal for SSR; an explicit incomplete custom reference emits no stylesheet. Decision by Kyle Mathews (GitHub
 * KyleAMathews), 2026-11-23: expose Radix-equivalent Base UI spacing and context
 * rhythm values for app CSS; always emit a spacing scale and other owned tokens.
 * Existing profile-independent composition applies.
 *
 * A pure input model predicts numbers without reading production. Histories
 * compile before and after a size/leading/gap edit, with optional context selection,
 * numeric or controlled normal leading, and missing reference evidence. PostCSS
 * observes root declarations in the actual returned scope; all nine steps and
 * typography context values are checked. Radix is checked against that same
 * model, not used as the expected answer. Shadcn shares the Base UI emitter and
 * must forward density into the same inherited tokens. The grammar reconstructs 16/20 spacing,
 * zero density/gap, fractional scales, custom scopes and deep profiles. Negative
 * density and nonfinite settings are outside this finite nonnegative grammar.
 * This checks emitted CSS, not component layout, browser measurement accuracy,
 * arbitrary CSS overrides or DevTools rendering. Normal evidence is controlled.
 * General spacing uses normalized body size independently of leading; list and
 * quote insets use 1.5 body sizes, tables 1 inline and .75 vertically.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23.
 */
import fc from "fast-check"
import postcss from "postcss"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { Typography } from "../src/typography/typography"
import { createBaseUIThemeOptions } from "../src/typography/base-ui"
import { createRadixThemeOptions } from "../src/typography/radix"
import { createMuiThemeOptions } from "../src/typography/mui"
import { createShadcnThemeOptions } from "../src/typography/shadcn"
import { spacingModel } from "./integration-model"
import { literalSize } from "./font-size-grid-model"
import {
  referenceLineHeight,
  coreReferenceSizes,
} from "./reference-provider-model"

// Every axis affects one promised output or distinguishes an unwanted dependency:
// base/leading/gap/context/edit change typography; density changes only host gaps;
// heading/profile distinguish incorrect anchors; normal/referenceMode exercise bundled SSR and custom readiness.
const arbitrary = fc.record({
  base: fc.double({ min: 12, max: 22, noNaN: true }),
  leading: fc.double({ min: 0.8, max: 1.9, noNaN: true }),
  heading: fc.double({ min: 0.8, max: 1.6, noNaN: true }),
  gap: fc.double({ min: 0, max: 2, noNaN: true }),
  density: fc.double({ min: 0, max: 2, noNaN: true }),
  defaultDensity: fc.boolean(),
  normal: fc.boolean(),
  referenceMode: fc.constantFrom(
    `default` as const,
    `custom-complete` as const,
    `custom-incomplete` as const
  ),
  context: fc.boolean(),
  deep: fc.boolean(),
  customScope: fc.boolean(),
})
type History = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
const witness = (h: History): History => ({
  ...h,
  base: 16,
  leading: 1.25,
  heading: 1.1,
  gap: 1,
  density: 1,
  defaultDensity: false,
  normal: false,
  referenceMode: `custom-complete`,
  context: false,
  deep: false,
  customScope: false,
})
const histories = {
  arbitrary,
  runs: 100,
  fixedSeeds: [20261123],
  bases: 1,
  states: [
    `numeric`,
    `default-normal`,
    `numeric-incomplete`,
    `normal`,
    `missing`,
    `zero density`,
    `default density`,
    `fractional`,
    `zero gap`,
    `context`,
    `deep`,
    `custom scope`,
  ],
  constructed: [
    { name: `numeric rhythm`, enters: [`numeric`], build: witness },
    {
      name: `bundled normal`,
      enters: [`normal`, `default-normal`],
      build: (h: History): History => ({
        ...witness(h),
        normal: true,
        referenceMode: `default`,
      }),
    },
    {
      name: `numeric incomplete`,
      enters: [`numeric`, `numeric-incomplete`],
      build: (h: History): History => ({
        ...witness(h),
        referenceMode: `custom-incomplete`,
      }),
    },
    {
      name: `normal rhythm`,
      enters: [`normal`],
      build: (h: History) => ({ ...witness(h), normal: true }),
    },
    {
      name: `missing normal`,
      enters: [`missing`],
      build: (h: History): History => ({
        ...witness(h),
        normal: true,
        referenceMode: `custom-incomplete`,
      }),
    },
    {
      name: `zero density`,
      enters: [`zero density`],
      build: (h: History) => ({ ...witness(h), density: 0 }),
    },
    {
      name: `default density`,
      enters: [`default density`],
      build: (h: History) => ({
        ...witness(h),
        density: 2,
        defaultDensity: true,
      }),
    },
    {
      name: `fractional context`,
      enters: [`fractional`, `context`],
      build: (h: History) => ({
        ...witness(h),
        base: 15.5,
        leading: 1.37,
        density: 0.65,
        gap: 0.8,
        context: true,
      }),
    },
    {
      name: `zero gap`,
      enters: [`zero gap`],
      build: (h: History) => ({ ...witness(h), gap: 0 }),
    },
    {
      name: `deep profile`,
      enters: [`deep`],
      build: (h: History) => ({ ...witness(h), deep: true }),
    },
    {
      name: `custom scope`,
      enters: [`custom scope`],
      build: (h: History) => ({ ...witness(h), customScope: true }),
    },
  ],
}
const reached = (h: History) => [
  h.normal
    ? h.referenceMode === `custom-incomplete`
      ? `missing`
      : `normal`
    : `numeric`,
  ...(h.normal && h.referenceMode === `default` ? [`default-normal`] : []),
  ...(!h.normal && h.referenceMode === `custom-incomplete`
    ? [`numeric-incomplete`]
    : []),
  ...(h.density === 0 && !h.defaultDensity ? [`zero density`] : []),
  ...(h.defaultDensity ? [`default density`] : []),
  ...(!Number.isInteger(h.base) ? [`fractional`] : []),
  ...(h.gap === 0 ? [`zero gap`] : []),
  ...(h.context ? [`context`] : []),
  ...(h.deep ? [`deep`] : []),
  ...(h.customScope ? [`custom scope`] : []),
]
// Context overrides are intentionally different from shared inputs. Each phase
// reconstructs the controlled app's theme, as on a DevTools settings update.
function settings(h: History, phase: number) {
  return {
    base: h.base + (phase === 2 ? 1 : 0) + (h.context ? 1 : 0),
    leading: h.leading + (phase ? 0.05 : 0) + (h.context ? 0.1 : 0),
    gap: h.gap + (phase === 2 ? 0.1 : 0) + (h.context ? 0.2 : 0),
  }
}
function model(h: History) {
  return [0, 1, 2].map((phase) => {
    const s = settings(h, phase),
      rhythm = s.base
    return {
      ready: !(h.normal && h.referenceMode === `custom-incomplete`),
      spacing: spacingModel(rhythm, h.defaultDensity ? 1 : h.density).radix,
      context: {
        "--type-rhythm": rhythm,
        "--type-block-gap": rhythm * s.gap,
        "--type-list-item-gap": (rhythm * s.gap) / 2,
        "--type-list-indent": 1.5 * rhythm,
        "--type-blockquote-inset": 1.5 * rhythm,
        "--type-size-3": literalSize(s.base),
        "--type-line-height-3": referenceLineHeight(
          { ...h, leading: s.leading },
          s.base,
          { [String(s.base)]: s.base * s.leading }
        ),
        "--type-heading-line-height-3": s.base * h.heading,
      },
    }
  })
}
interface Result {
  requestedSizes?: number[]
  ok: boolean
  base?: {
    status: string
    css?: string
    rootProps?: { className: string }
    portalProps?: { className: string }
  }
  radix?: { status: string; css?: string }
  shadcn?: { status: string; css?: string }
  mui?: { status: string; css?: string }
  css?: { status: string; css?: string }
  roots?: Record<string, Record<string, string>>
  scopes?: Record<string, string[]>
  muiRoots?: Record<string, Record<string, string>>
}
// The driver reads the public serialized result, not private JSON or helpers.
// Parse errors/throws become structured observations and cannot escape judgment.
function driver(
  h: History,
  observe: (checkpoint: string, value: unknown) => void
) {
  for (const phase of [0, 1, 2])
    try {
      const common = {
        baseFontSize: `${h.base + (phase === 2 ? 1 : 0)}px` as const,
        baseLineHeight: h.normal
          ? (`normal` as const)
          : h.leading + (phase ? 0.05 : 0),
        headerLineHeight: h.heading,
        blockMarginBottom: h.gap + (phase === 2 ? 0.1 : 0),
        profile: {
          above: h.deep ? 2.4 : 1.3,
          below: h.deep ? 0.7 : 0.3,
          bleed: 2,
        },
      }
      const selected = settings(h, phase)
      const config = {
        ...common,
        contexts: {
          prose: {
            baseFontSize: `${selected.base}px` as const,
            baseLineHeight: h.normal ? (`normal` as const) : selected.leading,
            blockMarginBottom: selected.gap,
          },
        },
      }
      const choose = (t: Typography) => (h.context ? t.context(`prose`) : t)
      const draft = choose(new Typography(config))
      const reference = {
        family: `Inter`,
        context: `controlled oracle`,
        lineHeights: Object.fromEntries(
          [
            ...draft.getReferenceSizes(),
            ...[
              0.75, 0.875, 1, 1.125, 1.25, 1.5, 1.875, 2.25, 3, 3.75, 4.5, 6, 8,
            ].map((ratio) => selected.base * ratio),
          ].map((s) => [s, s * selected.leading])
        ),
      }
      const theme = choose(
        new Typography(config, {
          reference:
            h.referenceMode === `default`
              ? undefined
              : h.referenceMode === `custom-incomplete`
                ? { ...reference, lineHeights: {} }
                : reference,
        })
      )
      const options = {
        ...(h.customScope ? { className: `custom-prose` } : {}),
        ...(h.defaultDensity ? {} : { density: h.density }),
      }
      const base = createBaseUIThemeOptions(theme, options)
      const radix = createRadixThemeOptions(theme, options)
      const shadcn = createShadcnThemeOptions(theme, options)
      const muiOutput = createMuiThemeOptions(theme, options)
      const mui = {
        status: muiOutput.status,
        ...(`css` in muiOutput ? { css: muiOutput.css } : {}),
      }
      const muiRoots =
        muiOutput.status === `ready`
          ? Object.fromEntries(
              [`MuiDialog`, `MuiMenu`].map((name) => [
                name,
                Object.fromEntries(
                  Object.entries(
                    muiOutput.options.components[
                      name as `MuiDialog` | `MuiMenu`
                    ].styleOverrides.root
                  ).filter(
                    ([key, value]) =>
                      key.startsWith(`--`) && typeof value === `string`
                  )
                ),
              ])
            )
          : {}
      const css = {
        status: theme.referenceStatus.status,
        css: theme.toString({
          ...options,
          scope: `.${options.className ?? `typography`}`,
        }),
      }
      const roots: Record<string, Record<string, string>> = {},
        scopes: Record<string, string[]> = {}
      for (const [name, result] of Object.entries({
        base,
        radix,
        shadcn,
        mui,
        css,
      })) {
        roots[name] = {}
        scopes[name] = []
        if (result.status === `ready`)
          postcss.parse(result.css ?? ``).walkAtRules(`scope`, (at) => {
            scopes[name].push(at.params)
            const className = h.customScope ? `custom-prose` : `typography`
            if (at.params !== `(.${className}) to ([data-typography-scope])`)
              return
            at.walkRules((rule) => {
              if (rule.selector === `:scope`)
                rule.walkDecls((d) => {
                  roots[name][d.prop] = d.value
                })
            })
          })
      }
      observe(`compiled-${phase}`, {
        ok: true,
        base,
        radix,
        shadcn,
        mui,
        css,
        muiRoots,
        roots,
        scopes,
        requestedSizes: draft.getReferenceSizes(),
      })
    } catch (error) {
      observe(`compiled-${phase}`, { ok: false, error })
    }
}
const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: omitted normal uses deterministic bundled Inter metrics without browser measurement; supplied custom snapshots use exact keys and incomplete custom normal stays unverified. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: general spacing rhythm is normalized body font size, independent of line height; list/quote insets use 1.5 rhythms and table padding uses 1 rhythm inline and .75 vertically. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: Base UI exposes Radix-equivalent --space-1..9 and typography context/rhythm values for prose spacing; always emit a spacing scale and other owned relationship tokens.`
const limits = `Emitted CSS only; base12..22 plus edits/context offsets, finite leading.8..1.9, density0..2, gap0..2, two updates, controlled Inter normal. No claim about browser measurement accuracy or component layout.`
for (const law of [`spacing scale`, `context rhythm`] as const)
  oracleProperty({
    id: `base-ui-${law.replace(` `, `-`)}`,
    owns: [
      `src/typography/base-ui.ts#createBaseUIThemeOptions`,
      `src/typography/typography.ts#Typography.toJSON`,
      `src/typography/shadcn.ts#createShadcnThemeOptions`,
      `src/typography/mui.ts#createMuiThemeOptions`,
    ],
    law: {
      statement:
        law === `spacing scale`
          ? `For every ready core or adapter output, namespaced spacing tokens preserve the nine-step ratios and step four equals normalized body size times density; Base UI and Radix also expose --space-N; unresolved normal emits no CSS.`
          : `For every ready selected context, rhythm equals normalized body size, block gap equals rhythm times blockMarginBottom, list-item gap is half a block gap, list indent and blockquote inset equal 1.5 rhythms, and size/leading tokens describe that context independently of density and profile.`,
      authority,
      limits,
    },
    histories,
    reached,
    model,
    driver,
    check: (h, trace, expected) => {
      for (const [phase, m] of expected.entries()) {
        const o = trace[phase]?.value as Result | undefined
        const fail = (why: string) => violation(`compiled-${phase}`, why, law)
        if (!o?.ok)
          return fail(`valid adapter call did not return: ${JSON.stringify(o)}`)
        for (const name of [`base`, `radix`, `shadcn`, `mui`, `css`] as const) {
          const result = o[name]
          if (!m.ready) {
            if (result?.status !== `unverified` || Boolean(result.css))
              return fail(`missing evidence emitted CSS`)
            continue
          }
          if (result?.status !== `ready`) return fail(`${name} not ready`)
          const values: Record<string, number> =
            law === `spacing scale`
              ? Object.fromEntries([
                  ...m.spacing.map((v, i) => [`--type-space-${i + 1}`, v]),
                  ...([`base`, `radix`, `shadcn`].includes(name)
                    ? m.spacing.map((v, i) => [`--space-${i + 1}`, v])
                    : []),
                ])
              : m.context
          const roots = [
            [name, o.roots?.[name]],
            ...(name === `mui` ? Object.entries(o.muiRoots ?? {}) : []),
          ] as const
          if (name === `mui` && Object.keys(o.muiRoots ?? {}).length !== 2)
            return fail(`MUI portal root tokens lost`)
          for (const [rootName, root] of roots)
            for (const [key, value] of Object.entries(values)) {
              const actual = root?.[key]
              if (
                !actual?.endsWith(`px`) ||
                !Number.isFinite(parseFloat(actual)) ||
                Math.abs(parseFloat(actual) - value) > 1e-7
              )
                return fail(
                  `${rootName} ${key}: expected ${value}px, got ${actual}`
                )
            }
          const className = h.customScope ? `custom-prose` : `typography`
          if (
            !o.scopes?.[name]?.includes(
              `(.${className}) to ([data-typography-scope])`
            )
          )
            return fail(`wrong token scope`)
          if (
            name === `base` &&
            (o.base?.rootProps?.className !== className ||
              o.base?.portalProps?.className !== className)
          )
            return fail(`root/portal props lost scope`)
        }
      }
      return pass
    },
    calibrations: [
      ...(law === `context rhythm`
        ? [
            ...[`bundled normal`, `numeric incomplete`].map((name) => ({
              name: `${name} waits for measurements`,
              law,
              history: { constructed: name },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => ({
                  ...item,
                  value: {
                    ...(item.value as Result),
                    base: { status: `unverified`, css: `` },
                  },
                })),
            })),
            {
              name: `incomplete custom fills from bundled`,
              law,
              history: { constructed: `missing normal` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => ({
                  ...item,
                  value: {
                    ...(item.value as Result),
                    base: { status: `ready`, css: `:root{--type-rhythm:16px}` },
                  },
                })),
            },
            {
              name: `complete custom ignored`,
              law,
              history: { constructed: `normal rhythm` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const o = item.value as Result
                  return {
                    ...item,
                    value: {
                      ...o,
                      roots: {
                        ...o.roots,
                        base: {
                          ...o.roots?.base,
                          "--type-line-height-3": `19.359375px`,
                        },
                      },
                    },
                  }
                }),
            },
          ]
        : []),
      {
        name:
          law === `spacing scale`
            ? `missing scale`
            : `density leaks into prose`,
        law,
        history: { constructed: `numeric rhythm` },
        corrupt: (trace: readonly Observation[]) =>
          trace.map((item) => {
            const o = item.value as Result
            return {
              ...item,
              value: {
                ...o,
                roots: {
                  ...o.roots,
                  base: {
                    ...o.roots?.base,
                    [law === `spacing scale`
                      ? `--space-4`
                      : `--type-block-gap`]: `999px`,
                  },
                },
              },
            }
          }),
      },
    ],
  })

// The existing Base UI scope/readiness contract also promises usable opt-in props.
// Test only their public wiring here: class names may change as long as the CSS
// targets them. Native geometry remains in the separate receiving oracle.
oracleProperty({
  id: `base-ui-return-wiring`,
  owns: [`src/typography/base-ui.ts#createBaseUIThemeOptions`],
  law: {
    statement: `For every ready Base UI output, root and portal props mark the requested scope, opt-in control props name exact classes targeted by its CSS, and unresolved normal returns requested sizes in order: the nine token sizes, then typography.js's h1–h6 sizes.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: omitted normal uses deterministic bundled Inter metrics without browser measurement; supplied custom snapshots use exact keys and incomplete custom normal stays unverified. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: general spacing rhythm is normalized body font size, independent of line height; list/quote insets use 1.5 rhythms and table padding uses 1 rhythm inline and .75 vertically. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21/22: scoped Base UI support, reusable opt-in control props and visible structured missing evidence. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the default scale is typography.js's (headings and scale() as typography.js computes them); Radix's token steps apply only with the Radix adapter; each adapter follows its host's scale.`,
    limits: `Return-value and emitted-selector wiring only. Does not certify native input paint, arbitrary extra scale requests, browser geometry or control layout.`,
  },
  histories,
  reached,
  model: (h: History) => ({
    ready: !(h.normal && h.referenceMode === `custom-incomplete`),
    className: h.customScope ? `custom-prose` : `typography`,
    missingSizes: [0, 1, 2].map((phase) =>
      coreReferenceSizes(settings(h, phase).base, 2)
    ),
  }),
  driver,
  check: (_h, trace, m) => {
    for (const [phase, item] of trace.entries()) {
      const o = item.value as Result & {
        base?: {
          missingSizes?: number[]
          rootProps?: Record<string, string>
          portalProps?: Record<string, string>
          controlProps?: { className?: string }
          frameProps?: { className?: string }
          inputProps?: { className?: string }
          labelProps?: { className?: string }
        }
      }
      const fail = (why: string) =>
        violation(`compiled-${phase}`, why, `return wiring`)
      if (!o?.ok || !o.base) return fail(`adapter did not return`)
      if (!m.ready) {
        if (
          o.base.status !== `unverified` ||
          !Array.isArray(o.requestedSizes) ||
          o.requestedSizes.length !== m.missingSizes[phase].length ||
          o.requestedSizes.some(
            (size, index) =>
              !Number.isFinite(size) ||
              Math.abs(size - m.missingSizes[phase][index]) >= 1e-7
          ) ||
          !Array.isArray(o.base.missingSizes) ||
          !o.base.missingSizes.length ||
          o.base.missingSizes.length !== m.missingSizes[phase].length ||
          !o.base.missingSizes.every(
            (size, index) =>
              Number.isFinite(size) &&
              String(size) === String(o.requestedSizes![index])
          )
        )
          return fail(`missing size metadata lost`)
        continue
      }
      for (const props of [o.base.rootProps, o.base.portalProps]) {
        if (
          props?.className !== m.className ||
          props?.[`data-typography-scope`] !== ``
        )
          return fail(`scope marker or class lost`)
      }
      const classes = new Set<string>()
      postcss.parse(o.base.css ?? ``).walkRules((rule) => {
        for (const match of rule.selector.matchAll(
          /\.([_a-zA-Z][_a-zA-Z0-9-]*)/g
        ))
          classes.add(match[1])
      })
      for (const key of [
        `controlProps`,
        `frameProps`,
        `inputProps`,
        `labelProps`,
      ] as const) {
        const className = o.base[key]?.className
        if (
          !className?.trim() ||
          !className.split(/\s+/).every((name) => classes.has(name))
        )
          return fail(`${key} no longer targets emitted CSS`)
      }
    }
    return trace.length === 3
      ? pass
      : violation(`compiled`, `missing update`, `return wiring`)
  },
  calibrations: [
    {
      name: `missing evidence omits the heading sizes`,
      law: `return wiring`,
      history: { constructed: `missing normal` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => {
          const o = item.value as Result & { base: { missingSizes: number[] } }
          return {
            ...item,
            value: {
              ...o,
              requestedSizes: o.requestedSizes?.slice(0, 9),
              base: {
                ...o.base,
                missingSizes: o.base.missingSizes.slice(0, 9),
              },
            },
          }
        }),
    },
    {
      name: `missing key loses exact identity`,
      law: `return wiring`,
      history: { constructed: `missing normal` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => {
          const o = item.value as Result & { base: { missingSizes: number[] } }
          return {
            ...item,
            value: {
              ...o,
              base: {
                ...o.base,
                missingSizes: o.base.missingSizes.map((size, i) =>
                  i ? size : size + 1e-8
                ),
              },
            },
          }
        }),
    },
    {
      name: `lost scope marker`,
      law: `return wiring`,
      history: { constructed: `numeric rhythm` },
      corrupt: (trace) =>
        trace.map((item) => {
          const o = item.value as Result
          return {
            ...item,
            value: {
              ...o,
              base: { ...o.base, rootProps: { className: `typography` } },
            },
          }
        }),
    },
  ],
})
