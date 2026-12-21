/**
 * This oracle owns named-context inheritance and authored quantity resolution
 * at Typography.context(), Typography.resolve(), and the selected CSS scope.
 *
 * new Typography({ baseFontSize: "16px", contexts: {
 *   article: { baseFontSize: "18px", baseLineHeight: 1.5 },
 * }}).context("article").resolve(bodySize(1)) // → 18
 * article.resolve(rhythm(1)) // → 18
 * article.resolve(roleSize(1), 1) // → 36 with scaleRatio 2
 * article.resolve(px(12)) // → 12
 *
 * Shared body Inter, local body Lato and no authored heading must select Lato
 * for the local heading too; copying resolved root defaults is wrong.
 * Quantities retain their basis until a context and scale step exist.
 *
 * For every named context, explicit local values override shared authored
 * values, undefined inherits, and defaults apply afterwards; unknown names
 * reject. For every signed finite quantity in the bounded domain, resolution
 * uses its named body-size, selected-role-size, body-size rhythm or pixel
 * basis; quantities do not need normal evidence. For every context selection and
 * profile change, root/sibling settings and quantity results remain isolated.
 * For every ready selected context, scoped CSS carries its own size, leading
 * and families; missing normal evidence stays unverified. Decision by Kyle
 * Mathews (GitHub KyleAMathews), 2026-11-21: context/quantity implementation plan.
 *
 * The model chooses each field directly from authored inputs before applying
 * defaults. Histories require each basis, signed/fractional values, omission,
 * dependent heading defaults, own names matching Object.prototype, and
 * exact/missing normal evidence. The public-barrel driver records errors.
 *
 * Sizes 9..36px, ratios 1..2, leading .75..2, steps -1..1, multipliers -4..4.
 * Relative arithmetic tolerance 1e-10. Controlled normal tables are premises,
 * not browser evidence. CSS declarations, not paint; one-level contexts.
 * Paragraph separation defaults to gap mode under the November24 recipe contract.
 * Mutation after construction, invalid numbers, responsive recipes and
 * semantic gap priorities are separate boundaries.
 * General spacing uses normalized body size independently of leading; list and
 * quote insets use 1.5 body sizes, tables 1 inline and .75 vertically.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23.
 */
import fc from "fast-check"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import * as api from "../src/typography"
import { literalSize } from "./font-size-grid-model"

const optional = <T>(a: fc.Arbitrary<T>) => fc.option(a, { nil: undefined })
const number = (min: number, max: number) =>
  fc.double({ min, max, noNaN: true })
const raw = fc.record({
  size: optional(number(9, 36)),
  leading: optional(fc.oneof(number(0.75, 2), fc.constant(`normal` as const))),
  headingLeading: optional(
    fc.oneof(number(0.75, 2), fc.constant(`normal` as const))
  ),
  ratio: optional(number(1, 2)),
  body: optional(
    fc.array(
      fc.constantFrom(`Inter`, `Lato`, `Work Sans`, `sans-serif`, `system-ui`),
      { minLength: 1, maxLength: 3 }
    )
  ),
  heading: optional(
    fc.array(
      fc.constantFrom(`Fraunces`, `Newsreader`, `Inter`, `serif`, `ui-serif`),
      { minLength: 1, maxLength: 3 }
    )
  ),
  code: optional(
    fc.array(fc.constantFrom(`Source Code Pro`, `monospace`, `ui-monospace`), {
      minLength: 1,
      maxLength: 3,
    })
  ),
  title: optional(fc.constantFrom(`Shared`, `Article`, `Compact`)),
  weight: optional(fc.constantFrom(400, 500, 700)),
  headingWeight: optional(fc.constantFrom(400, 600, 700)),
  boldWeight: optional(fc.constantFrom(600, 700)),
  color: optional(fc.constantFrom(`inherit`, `#223344`)),
  headingColor: optional(fc.constantFrom(`inherit`, `#334422`)),
  block: optional(number(0, 2)),
  above: optional(number(1, 2.4)),
})
const arbitrary = fc.record({
  root: raw,
  local: raw,
  sibling: raw,
  name: fc.constantFrom(`article`, `__proto__`, `constructor`, `toString`),
  basis: fc.constantFrom(
    `body` as const,
    `role` as const,
    `rhythm` as const,
    `px` as const
  ),
  multiplier: number(-4, 4),
  step: number(-1, 1),
  defaultMultiplier: fc.boolean(),
  defaultStep: fc.boolean(),
  evidence: fc.constantFrom(
    `complete` as const,
    `missing` as const,
    `body-only` as const,
    `other-size-only` as const
  ),
  lookupTable: fc.constantFrom(
    `defined` as const,
    `empty` as const,
    `absent` as const
  ),
  lookupName: fc.constantFrom(
    `not-a-context`,
    `constructor`,
    `__proto__`,
    `toString`,
    `valueOf`,
    `sibling`
  ),
})
type History = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
type Raw = History[`root`]
type Quantity = { basis: History[`basis`]; value: number }
type Facade = api.Typography & {
  context(name: string): Facade
  resolve(quantity: Quantity, step?: number): number | null
}
const constructors = api as unknown as Record<
  `bodySize` | `roleSize` | `rhythm` | `px`,
  (n?: number) => Quantity
>

// Fieldwise inheritance does not borrow production's context merger or its
// already-resolved root options. Every raw field changes one authored setting.
// Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-03: a theme that
// names no font gets the system font stack, sized as Inter. Copied from
// src/typography/system-fonts.ts so the expectation stays the decided value.
const defaultBodyFamily = [
  `-apple-system`,
  `BlinkMacSystemFont`,
  `Segoe UI`,
  `Roboto`,
  `Noto Sans`,
  `Ubuntu`,
  `Cantarell`,
  `Helvetica Neue`,
  `Helvetica`,
  `Liberation Sans`,
  `Arial`,
  `sans-serif`,
  `Apple Color Emoji`,
  `Segoe UI Emoji`,
  `Noto Color Emoji`,
]
// The font-family a system role renders: the stack's exact faces after the
// Apple keywords, behind the inherited --type-system-family property.
const systemFamilyValue = `var(--type-system-family, -apple-system, BlinkMacSystemFont, "Typography system", "Segoe UI", "Roboto", "Noto Sans", "Ubuntu", "Cantarell", "Helvetica Neue", "Helvetica", "Liberation Sans", "Arial", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji")`
function settings(root: Raw, local?: Raw) {
  const pick = <K extends keyof Raw>(key: K) => local?.[key] ?? root[key]
  const body = pick(`body`) ?? defaultBodyFamily
  return {
    title: pick(`title`) ?? `Untitled`,
    baseFontSize: String(pick(`size`) ?? 16) + `px`,
    baseLineHeight: pick(`leading`) ?? 1.45,
    headerLineHeight: pick(`headingLeading`) ?? 1.1,
    scaleRatio: pick(`ratio`) ?? 2,
    bodyFontFamily: body,
    headerFontFamily: pick(`heading`) ?? body,
    codeFontFamily: pick(`code`) ?? [`monospace`],
    codeBlockFontSize: `${(pick(`size`) ?? 16) * 0.85}px`,
    codeBlockLineHeight: `body`,
    bodyWeight: pick(`weight`) ?? `normal`,
    headerWeight: pick(`headingWeight`) ?? `bold`,
    boldWeight: pick(`boldWeight`) ?? `bold`,
    bodyColor: pick(`color`) ?? `inherit`,
    headerColor: pick(`headingColor`) ?? `inherit`,
    blockMarginBottom: pick(`block`) ?? 1,
    paragraphSeparation: { mode: `gap` as const },
    profile:
      pick(`above`) === undefined
        ? { above: 1.5, below: 0.45, bleed: 2 }
        : { above: pick(`above`)!, below: 0.5, bleed: 1 },
    coverage: { sets: [`basic-latin`], samples: [] },
  }
}
// A theme requests its nine token sizes, then typography.js's h1–h6 sizes
// (5/5, 3/5, 2/5, 0, -1/5, -1.5/5), which the default headings use; complete
// evidence answers all of them. Decision by Kyle Mathews (GitHub
// KyleAMathews), 2026-12-12: the default scale is typography.js's.
const tokenSteps = [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2]
const themeSteps = [...tokenSteps, 5 / 5, 3 / 5, 2 / 5, 0 / 5, -1 / 5, -1.5 / 5]
function normal(size: number) {
  return Math.round((size * 1.23 + 0.17) * 64) / 64
}
// Supplied normal tables are input premises shared by driver and model.
function suppliedNormal(h: History) {
  const table: Record<string, number> = {}
  for (const local of [undefined, h.local, h.sibling]) {
    const o = settings(h.root, local),
      b = Number.parseFloat(o.baseFontSize)
    const steps = h.evidence === `body-only` ? [0] : themeSteps
    if (h.evidence !== `missing`)
      for (const step of steps)
        table[String(b * o.scaleRatio ** step)] = normal(
          b * o.scaleRatio ** step
        )
  }
  if (h.evidence === `other-size-only`)
    for (const local of [undefined, h.local, h.sibling])
      delete table[settings(h.root, local).baseFontSize.slice(0, -2)]
  return table
}
function prediction(h: History, local?: Raw) {
  const options = settings(h.root, local),
    size = Number.parseFloat(options.baseFontSize)
  const table = suppliedNormal(h)
  const role =
    size * Math.exp((h.defaultStep ? 0 : h.step) * Math.log(options.scaleRatio))
  const line =
    options.baseLineHeight === `normal`
      ? (table[String(size)] ?? null)
      : size * options.baseLineHeight
  const value = h.defaultMultiplier && h.basis !== `px` ? 1 : h.multiplier
  const basis = { body: size, role, rhythm: size, px: 1 }[h.basis]
  const needsNormal =
    options.baseLineHeight === `normal` || options.headerLineHeight === `normal`
  const missingSizes = needsNormal
    ? [
        ...new Set(themeSteps.map((step) => size * options.scaleRatio ** step)),
      ].filter((n) => table[String(n)] === undefined)
    : []
  return {
    options,
    quantity: { basis: h.basis, value },
    result: basis === null ? null : value * basis,
    ready: missingSizes.length === 0,
    missingSizes,
    size,
    line,
  }
}
function model(h: History) {
  return {
    root: prediction(h),
    local: prediction(h, h.local),
    sibling: prediction(h, h.sibling),
  }
}
type Model = ReturnType<typeof model>
function empty(): Raw {
  return {
    size: undefined,
    leading: undefined,
    headingLeading: undefined,
    ratio: undefined,
    body: undefined,
    heading: undefined,
    code: undefined,
    title: undefined,
    weight: undefined,
    headingWeight: undefined,
    boldWeight: undefined,
    color: undefined,
    headingColor: undefined,
    block: undefined,
    above: undefined,
  }
}
function witness(h: History): History {
  return {
    ...h,
    root: { ...empty(), size: 16, leading: 1.25, body: [`Inter`] },
    local: { ...empty(), size: 18, leading: 1.5, body: [`Lato`] },
    sibling: { ...empty(), size: 14, leading: 1.4, body: [`Work Sans`] },
    name: `article`,
    basis: `body`,
    multiplier: 0.75,
    step: 0.5,
    defaultMultiplier: false,
    defaultStep: false,
    evidence: `complete`,
    lookupTable: `defined`,
    lookupName: `not-a-context`,
  }
}
const constructed = [
  {
    name: `defaults`,
    enters: [`defaults`],
    build: (h: History): History => ({
      ...witness(h),
      root: empty(),
      local: empty(),
      sibling: empty(),
    }),
  },
  {
    name: `local settings`,
    enters: [`override`, `heading-fallback`],
    build: witness,
  },
  {
    name: `shared heading`,
    enters: [`shared-heading`],
    build: (h: History): History => ({
      ...witness(h),
      root: { ...witness(h).root, heading: [`Newsreader`] },
    }),
  },
  ...([`body`, `role`, `rhythm`, `px`] as const).map((basis) => ({
    name: `basis ` + basis,
    enters: [`basis-` + basis],
    build: (h: History): History => ({ ...witness(h), basis }),
  })),
  {
    name: `default helper arguments`,
    enters: [`default-arguments`],
    build: (h: History): History => ({
      ...witness(h),
      defaultMultiplier: true,
      defaultStep: true,
      basis: `role`,
    }),
  },
  {
    name: `signed fraction`,
    enters: [`negative`],
    build: (h: History): History => ({
      ...witness(h),
      multiplier: -0.375,
      step: -0.5,
      basis: `role`,
    }),
  },
  {
    name: `zero quantity`,
    enters: [`zero`],
    build: (h: History): History => ({
      ...witness(h),
      multiplier: 0,
      basis: `rhythm`,
    }),
  },
  {
    name: `measured normal`,
    enters: [`normal-complete`],
    build: (h: History): History => ({
      ...witness(h),
      root: { ...witness(h).root, leading: `normal` },
      local: {
        ...witness(h).local,
        leading: `normal`,
        headingLeading: `normal`,
      },
      basis: `rhythm`,
    }),
  },
  ...([`body`, `role`, `rhythm`, `px`] as const).map((basis) => ({
    name: `missing normal ` + basis,
    enters: [`normal-missing`, `missing-` + basis],
    build: (h: History): History => ({
      ...witness(h),
      local: { ...witness(h).local, leading: `normal` },
      evidence: `missing`,
      basis,
    }),
  })),
  ...([`__proto__`, `constructor`, `toString`] as const).map((name) => ({
    name: `own name ` + name,
    enters: [`own-` + name],
    build: (h: History): History => ({ ...witness(h), name }),
  })),
]
constructed.push(
  {
    name: `fallback stacks`,
    enters: [`fallback-stacks`],
    build: (h: History): History => ({
      ...witness(h),
      root: {
        ...witness(h).root,
        body: [`Inter`, `sans-serif`],
        heading: [`Fraunces`, `serif`],
        code: [`Source Code Pro`, `monospace`],
      },
      local: {
        ...witness(h).local,
        body: [`Lato`, `system-ui`],
        code: [`Source Code Pro`, `ui-monospace`],
      },
    }),
  },
  ...([`body-only`, `other-size-only`] as const).map((evidence) => ({
    name: `partial evidence ` + evidence,
    enters: [evidence],
    build: (h: History): History => ({
      ...witness(h),
      evidence,
      basis: `rhythm`,
      local: { ...witness(h).local, leading: `normal` },
    }),
  })),
  ...([`defined`, `empty`, `absent`] as const).flatMap((lookupTable) =>
    (
      [
        `not-a-context`,
        `constructor`,
        `__proto__`,
        `toString`,
        `valueOf`,
        `sibling`,
      ] as const
    ).map((lookupName) => ({
      name: `lookup ` + lookupTable + ` ` + lookupName,
      enters: [`lookup-` + lookupTable],
      build: (h: History): History => ({
        ...witness(h),
        lookupTable,
        lookupName,
      }),
    }))
  )
)

const histories = {
  arbitrary,
  runs: 100,
  fixedSeeds: [20261121],
  bases: 1,
  constructed,
  states: [
    `fallback-stacks`,
    `body-only`,
    `other-size-only`,
    `lookup-defined`,
    `lookup-empty`,
    `lookup-absent`,
    `defaults`,
    `override`,
    `heading-fallback`,
    `shared-heading`,
    `basis-body`,
    `basis-role`,
    `basis-rhythm`,
    `basis-px`,
    `default-arguments`,
    `negative`,
    `zero`,
    `normal-complete`,
    `normal-missing`,
    `missing-body`,
    `missing-role`,
    `missing-rhythm`,
    `missing-px`,
    `own-__proto__`,
    `own-constructor`,
    `own-toString`,
  ],
}
function reached(h: History) {
  return [
    `lookup-` + h.lookupTable,
    ...(h.local.body && h.local.body.length > 1 ? [`fallback-stacks`] : []),
    ...(h.evidence === `body-only` || h.evidence === `other-size-only`
      ? [h.evidence]
      : []),
    `basis-` + h.basis,
    ...(h.root.size === undefined && h.local.size === undefined
      ? [`defaults`]
      : []),
    ...(h.root.size !== undefined &&
    h.local.size !== undefined &&
    h.root.size !== h.local.size
      ? [`override`]
      : []),
    ...(h.local.body !== undefined &&
    h.local.heading === undefined &&
    h.root.heading === undefined
      ? [`heading-fallback`]
      : []),
    ...(h.local.body !== undefined &&
    h.local.heading === undefined &&
    h.root.heading !== undefined
      ? [`shared-heading`]
      : []),
    ...(h.defaultMultiplier && h.defaultStep ? [`default-arguments`] : []),
    ...(h.multiplier < 0 && !h.defaultMultiplier ? [`negative`] : []),
    ...(h.multiplier === 0 && !h.defaultMultiplier ? [`zero`] : []),
    ...(h.local.leading === `normal`
      ? h.evidence === `complete`
        ? [`normal-complete`]
        : [`normal-missing`, `missing-` + h.basis]
      : []),
    ...(h.name !== `article` ? [`own-` + h.name] : []),
  ]
}
function authored(r: Raw): api.TypographyOptions {
  return {
    title: r.title,
    baseFontSize:
      r.size === undefined
        ? undefined
        : ((String(r.size) + `px`) as api.TypographyOptions[`baseFontSize`]),
    baseLineHeight: r.leading,
    headerLineHeight: r.headingLeading,
    scaleRatio: r.ratio,
    bodyFontFamily: r.body === undefined ? undefined : [...r.body],
    headerFontFamily: r.heading === undefined ? undefined : [...r.heading],
    codeFontFamily: r.code === undefined ? undefined : [...r.code],
    bodyWeight: r.weight,
    headerWeight: r.headingWeight,
    boldWeight: r.boldWeight,
    bodyColor: r.color,
    headerColor: r.headingColor,
    blockMarginBottom: r.block,
    profile:
      r.above === undefined
        ? undefined
        : { above: r.above, below: 0.5, bleed: 1 },
  }
}
interface Snapshot {
  options: api.TypographyOptions
  result: number | null
  rhythm: string | null
  status: { status: string; missingSizes: number[] }
  rootStyle: Record<string, string> | undefined
  rules: string[]
  registrations: Record<string, Record<string, string>>
  /** The @font-face rules toJSON carries, as descriptor maps. */
  faces: Record<string, string>[]
  /** Engine-conditional at-rule keys (`@supports …`) with their nested rules. */
  conditional: Record<string, unknown>
}
/** Document-wide at-rules in a toJSON map: not selectors. */
const registration = (key: string) => key.startsWith(`@property `)
const face = (key: string) => key.startsWith(`@font-face `)
// Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-09: toJSON() carries
// engine-conditional rules as nested at-rule keys. They are page-wide, like faces.
const conditional = (key: string) =>
  key.startsWith(`@`) && !registration(key) && !face(key)
/**
 * Faces are page-wide: the same family, weight, style and source is one face.
 * (A fallback family has one face per local font, the browser using the ones
 * installed, so the source is part of the identity.)
 */
const faceKey = (f: Record<string, string>) =>
  [
    f[`font-family`],
    f[`font-weight`] ?? `400`,
    f[`font-style`] ?? `normal`,
    f[`src`],
  ]
    .map((v) => (v ?? ``).replace(/^["']|["']$/g, ``))
    .join(` / `)
interface Outcome {
  ok: boolean
  error?: string
  quantity?: Quantity
  unknown?: string
  root?: Snapshot
  rootAfter?: Snapshot
  local?: Snapshot
  sibling?: Snapshot
  protected?: Snapshot
}
function driver(
  h: History,
  observe: (checkpoint: string, value: unknown) => void
) {
  try {
    const key = {
      body: `bodySize`,
      role: `roleSize`,
      rhythm: `rhythm`,
      px: `px`,
    } as const
    const constructor = constructors[key[h.basis]]
    const quantity =
      h.defaultMultiplier && h.basis !== `px`
        ? constructor()
        : constructor(h.multiplier)
    // Supply controlled normal inputs from authored numeric sizes, never
    // production's requested sizes or resolved outputs.
    const lineHeights = suppliedNormal(h)
    const config = {
      ...authored(h.root),
      contexts: Object.fromEntries([
        [h.name, authored(h.local)],
        [`sibling`, authored(h.sibling)],
      ]),
    }
    const reference = {
      family: `Inter`,
      context: `controlled-normal-table`,
      lineHeights,
    }
    const theme = new api.Typography(config, { reference }) as Facade
    const snapshot = (t: Facade): Snapshot => {
      const css = t.toJSON({ scope: `#selected` })
      return structuredClone({
        options: t.options,
        rhythm: t.rhythm(),
        result: h.defaultStep
          ? t.resolve(quantity)
          : t.resolve(quantity, h.step),
        status: t.referenceStatus,
        rootStyle: css[`#selected`],
        // @property registers a type and @font-face a face, not a selector.
        // Retain these declarations separately so context-independent
        // registrations remain observable, and faces can be compared.
        rules: Object.keys(css).filter(
          (key) => !registration(key) && !face(key) && !conditional(key)
        ),
        registrations: Object.fromEntries(
          Object.entries(css).filter(([key]) => registration(key))
        ),
        faces: Object.entries(css)
          .filter(([key]) => face(key))
          .map(([, value]) => value) as Record<string, string>[],
        conditional: Object.fromEntries(
          Object.entries(css).filter(([key]) => conditional(key))
        ),
      })
    }
    const root = snapshot(theme),
      local = snapshot(theme.context(h.name))
    const sibling = snapshot(theme.context(`sibling`))
    const protectedTheme = new api.Typography(
      {
        ...config,
        contexts: {
          ...config.contexts,
          [h.name]: {
            ...authored(h.local),
            profile: { above: 2.4, below: 0.7, bleed: 4 },
          },
        },
      },
      { reference }
    ) as Facade
    const protectedSnapshot = snapshot(protectedTheme.context(h.name))
    let unknown = `returned`
    try {
      ;(h.lookupTable === `defined`
        ? theme
        : new api.Typography({
            ...authored(h.root),
            ...(h.lookupTable === `empty` ? { contexts: {} } : {}),
          })
      ).context(h.lookupName)
    } catch (error) {
      unknown = (error as Error).name
    }
    observe(`resolved`, {
      ok: true,
      quantity,
      root,
      rootAfter: snapshot(theme),
      local,
      sibling,
      protected: protectedSnapshot,
      unknown,
    })
  } catch (error) {
    observe(`resolved`, { ok: false, error: String(error) })
  }
}
function outcome(trace: readonly Observation[]) {
  return trace.find((x) => x.checkpoint === `resolved`)?.value as
    | Outcome
    | undefined
}
function near(a: unknown, b: number | null) {
  return b === null
    ? a === null
    : typeof a === `number` &&
        Number.isFinite(a) &&
        Math.abs(a - b) <= 1e-10 * Math.max(1, Math.abs(b))
}
const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: general spacing rhythm is normalized body font size, independent of line height; list/quote insets use 1.5 rhythms and table padding uses 1 rhythm inline and .75 vertically. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: approved context/quantity slice, explicit spacing dependencies, inherited context overrides and profile-independent placement. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the default scale is typography.js's (headings and scale() as typography.js computes them); Radix's token steps apply only with the Radix adapter; each adapter follows its host's scale.`
const limits = `Finite bounded settings described above; controlled exact normal evidence; one-level contexts; no responsive, semantic composition, invalid-number or browser-paint claim.`
const keys = [`root`, `local`, `sibling`] as const
const properties = [
  {
    id: `context-inheritance`,
    law: `context inheritance`,
    statement: `For every named context, explicit local settings override shared authored settings, undefined inherits and defaults apply afterwards; unknown names reject.`,
    check: (h: History, o: Outcome, m: Model) => {
      for (const key of keys)
        if (JSON.stringify(o[key]?.options) !== JSON.stringify(m[key].options))
          return `authored inheritance/defaults differ`
      return o.unknown ===
        (h.lookupTable === `defined` &&
        [h.name, `sibling`].includes(h.lookupName)
          ? `returned`
          : `RangeError`)
        ? undefined
        : `unknown context must reject`
    },
    corrupt: (o: Outcome): Outcome => ({
      ...o,
      local: {
        ...o.local!,
        options: { ...o.local!.options, baseFontSize: `16px` },
      },
    }),
    calibration: `local settings`,
  },
  {
    id: `quantity-basis`,
    law: `quantity basis`,
    statement: `For every finite signed authored quantity, resolution uses exactly its named body-size, selected-role-size, body-size rhythm or pixel basis, independent of normal evidence; rhythm() returns one body size even before normal line-height evidence exists.`,
    check: (_h: History, o: Outcome, m: Model) => {
      if (
        o.quantity?.basis !== m.root.quantity.basis ||
        !near(o.quantity?.value, m.root.quantity.value)
      )
        return `quantity lost its authored expression`
      for (const key of keys)
        if (
          !near(o[key]?.result, m[key].result) ||
          !near(Number.parseFloat(o[key]?.rhythm ?? ``), m[key].size)
        )
          return `quantity or rhythm helper used the wrong basis`
    },
    corrupt: (o: Outcome): Outcome => ({
      ...o,
      local: { ...o.local!, result: o.local!.result! + 1 },
    }),
    calibration: `basis body`,
  },
  {
    id: `context-profile-isolation`,
    law: `context isolation`,
    statement: `For every context selection and profile change, the root and sibling settings remain isolated and protection does not change quantity resolution.`,
    check: (_h: History, o: Outcome, m: Model) => {
      if (JSON.stringify(o.root) !== JSON.stringify(o.rootAfter))
        return `context selection mutated the root`
      if (!near(o.protected?.result, m.local.result))
        return `profile changed the authored quantity`
      if (!near(o.sibling?.result, m.sibling.result))
        return `local override leaked into sibling`
    },
    corrupt: (o: Outcome): Outcome => ({
      ...o,
      protected: { ...o.protected!, result: o.protected!.result! + 1 },
    }),
    calibration: `local settings`,
  },
  {
    id: `context-css-handoff`,
    law: `context CSS handoff`,
    statement: `For every selected context, scoped CSS carries its resolved body size, line height (as a unitless ratio over the root's rendered size, decisions 2026-12-16 and 2026-12-17) and font families when normal evidence is ready, and incomplete evidence remains visible, listing the missing token sizes and then typography.js's h1–h6 sizes; every @font-face rule a context emits agrees with every other context's rule for the same family, weight, style and source.`,
    check: (_h: History, o: Outcome, m: Model) => {
      const registrations = keys
        .map((key) => o[key])
        .find((s) => s?.status.status === `ready`)?.registrations
      // Decision by Kyle Mathews, 2026-12-05: contexts may need different
      // faces, but one family, weight, style and source must not be sized two ways.
      const faces = new Map<string, string>()
      for (const key of keys)
        for (const f of o[key]?.faces ?? []) {
          const id = faceKey(f),
            descriptors = JSON.stringify(f),
            seen = faces.get(id)
          if (seen !== undefined && seen !== descriptors)
            return `conflicting @font-face emitted for ${id}: ${seen} vs ${descriptors}`
          faces.set(id, descriptors)
        }
      // A page-wide engine-conditional rule is one rule in every context.
      const rules = new Map<string, string>()
      for (const key of keys)
        for (const [at, value] of Object.entries(o[key]?.conditional ?? {})) {
          const seen = rules.get(at),
            body = JSON.stringify(value)
          if (seen !== undefined && seen !== body)
            return `conflicting ${at} rule emitted: ${seen} vs ${body}`
          rules.set(at, body)
        }
      for (const key of keys) {
        const snapshot = o[key],
          e = m[key]
        if (
          JSON.stringify(snapshot?.status.missingSizes) !==
          JSON.stringify(e.missingSizes)
        )
          return `missing reference sizes differ`
        if (snapshot?.status.status !== (e.ready ? `ready` : `unverified`))
          return `readiness differs`
        if (!e.ready) {
          if (
            snapshot?.rootStyle ||
            snapshot?.rules.length ||
            !snapshot?.status.missingSizes.length
          )
            return `missing normal evidence disappeared`
          continue
        }
        // The root's line height is the unitless ratio of the body line to
        // the root's rendered size (amended: decisions by Kyle Mathews, GitHub
        // KyleAMathews, 2026-12-16 and 2026-12-17), so it carries the line as
        // that ratio times the root's font size.
        const css = snapshot?.rootStyle
        if (
          !css ||
          !near(Number.parseFloat(css[`font-size`]), literalSize(e.size)) ||
          !/^-?[\d.]+(e-?\d+)?$/.test(css[`line-height`] ?? ``) ||
          !near(
            Number(css[`line-height`]) * Number.parseFloat(css[`font-size`]),
            e.line
          )
        )
          return `selected size/leading did not reach scoped CSS`
        if (
          css[`font-family`] !==
          (JSON.stringify(e.options.bodyFontFamily) ===
          JSON.stringify(defaultBodyFamily)
            ? systemFamilyValue
            : e.options.bodyFontFamily
                .map((name) =>
                  [
                    `serif`,
                    `sans-serif`,
                    `monospace`,
                    `system-ui`,
                    `ui-serif`,
                    `ui-monospace`,
                  ].includes(name)
                    ? name
                    : JSON.stringify(name)
                )
                .join(`, `))
        )
          return `selected font did not reach scoped CSS`
        if (
          JSON.stringify(snapshot?.registrations) !==
          JSON.stringify(registrations)
        )
          return `context-dependent global registration emitted`
        if (snapshot?.rules.some((selector) => !selector.includes(`#selected`)))
          return `unscoped selector emitted`
      }
    },
    corrupt: (o: Outcome): Outcome => ({
      ...o,
      local: {
        ...o.local!,
        rootStyle: { ...o.local!.rootStyle, "font-size": `99px` },
      },
    }),
    calibration: `local settings`,
  },
]
for (const p of properties)
  oracleProperty({
    id: p.id,
    owns: [
      `src/typography/theme-context.ts`,
      `src/typography/quantities.ts`,
      `src/typography/typography.ts#Typography.context`,
      `src/typography/typography.ts#Typography.resolve`,
      `src/typography/typography.ts#Typography.rhythm`,
    ],
    law: { statement: p.statement, authority, limits },
    histories,
    model,
    reached,
    driver,
    check: (h, trace, m) => {
      const o = outcome(trace)
      const error = !o?.ok
        ? `public context/quantity call unavailable: ` + o?.error
        : p.check(h, o, m)
      return error ? violation(`resolved`, error, p.law) : pass
    },
    calibrations: [
      ...(p.id === `context-css-handoff`
        ? [
            {
              name: `missing evidence omits the heading sizes`,
              law: p.law,
              history: { constructed: `missing normal body` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const o = item.value as Outcome
                  if (!o?.ok) return item
                  const copy = { ...o } as Record<string, unknown>
                  for (const key of keys) {
                    const snapshot = o[key]
                    if (snapshot)
                      copy[key] = {
                        ...snapshot,
                        status: {
                          ...snapshot.status,
                          missingSizes: snapshot.status.missingSizes.slice(
                            0,
                            tokenSteps.length
                          ),
                        },
                      }
                  }
                  return { ...item, value: copy }
                }),
            },
            {
              name: `conflicting face`,
              law: p.law,
              // Every context on the system stack emits the system faces.
              history: { constructed: `defaults` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const o = item.value as Outcome
                  const [first] = o.root!.faces
                  return {
                    ...item,
                    value: {
                      ...o,
                      local: {
                        ...o.local!,
                        faces: [
                          ...o.local!.faces,
                          { ...first, "size-adjust": `150%` },
                        ],
                      },
                    },
                  }
                }),
            },
            {
              name: `conflicting engine-conditional rule`,
              law: p.law,
              // Every context on the system stack emits the Firefox override.
              history: { constructed: `defaults` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const o = item.value as Outcome
                  const at = `@supports (-moz-appearance: none)`
                  return {
                    ...item,
                    value: {
                      ...o,
                      local: {
                        ...o.local!,
                        conditional: {
                          ...o.local!.conditional,
                          [at]: {
                            ":root": { "--type-system-family": `serif` },
                          },
                        },
                      },
                    },
                  }
                }),
            },
            {
              name: `unscoped text selector`,
              law: p.law,
              history: { constructed: p.calibration },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const o = item.value as Outcome
                  return {
                    ...item,
                    value: {
                      ...o,
                      local: {
                        ...o.local!,
                        rules: [...o.local!.rules, `body`],
                      },
                    },
                  }
                }),
            },
          ]
        : []),
      {
        name: `reject ` + p.law + ` corruption`,
        law: p.law,
        history: { constructed: p.calibration },
        corrupt: (trace) =>
          trace.map((item) => ({
            ...item,
            value: p.corrupt(item.value as Outcome),
          })),
      },
    ],
  })
