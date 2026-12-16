/**
 * Responsive snapshots retain authored tie order, context defaults and exact
 * source evidence. This owns Typography.atWidth/context and responsive adapter
 * readiness at their returned measures and source metadata.
 *
 * ```ts
 * theme.context('reading').atWidth(600) // → selected context plus its eligible authored patches
 * new Typography({responsive:{breakpoints:[
 *   {minWidth:600,options:{baseFontSize:'18px'}},
 *   {minWidth:600,options:{baseFontSize:undefined,scaleRatio:1.5}}]}}).atWidth(600)
 * // → 18px body and27px heading, with exact selected source resources retained
 * createRadixThemeOptions(theme) // → unverified when a supplied reference lacks responsive sizes
 * new Typography({responsive:{container:'none',breakpoints:[]}}) // → RangeError
 * ```
 * Array order alone cannot determine the active patch: an earlier entry may
 * have a later minimum. At equal minima author order wins, undefined does not
 * erase a value, and an explicit context schedule replaces the shared one.
 * For every tested snapshot, the last eligible authored value of each field
 * determines measures and source identities without changing authored inputs.
 * For every tested reference table, absent responsive-only normal-leading
 * evidence remains unverified; reserved names and negative/nonfinite minima
 * fail before a theme returns.
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: cumulative
 * viewport/named-container recipes recompute relationships together, retaining
 * existing selected-context defaults and exact measurement/provenance identity.
 *
 * The model finds the maximal eligible(minimum,index) separately for each field,
 * rather than sorting/folding patches like production. Histories force reversed
 * arrays, ties, context base/schedule changes, undefined fields and font swaps;
 * each minimum is observed below/equal/above and on returning to zero width.
 * Four exact controlled faces per family supply source and prepared provenance.
 * Finite reference and ASCII-name properties own those separate input boundaries.
 * This is a pure API/metadata receiver: actual font bytes, browser glyph paint,
 * CSS query selection and native components are checked by neighboring oracles.
 */
import fc from "fast-check"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import {
  Typography,
  type TypographyConfig,
  type TypographyOptions,
  type CodeFontAnchor,
  type NativeInputFamily,
} from "../src/typography"
import type { ResponsiveRecipe } from "../src/typography/responsive"
import { createRadixThemeOptions } from "../src/typography/radix"
import { createBaseUIThemeOptions } from "../src/typography/base-ui"
import { createMuiThemeOptions } from "../src/typography/mui"
import { createShadcnThemeOptions } from "../src/typography/shadcn"
import { coreReferenceSizes } from "./reference-provider-model"

const authority = `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: cumulative viewport/named-container SSR recipes recompute roles, leading and spacing together. Existing selected-context defaults and exact source/provenance identity remain in force. ResponsiveRecipe documents stable author order at equal minima and context-local schedule replacement.`
const arbitrary = fc.record({
  base: fc.integer({ min: 48, max: 88 }),
  contextBase: fc.integer({ min: 52, max: 104 }),
  early: fc.integer({ min: 60, max: 112 }),
  late: fc.integer({ min: 64, max: 120 }),
  ratio: fc.integer({ min: 12, max: 24 }),
  contextRatio: fc.integer({ min: 13, max: 23 }),
  leading: fc.integer({ min: 10, max: 18 }),
  threshold: fc.integer({ min: 1200, max: 2800 }),
  distance: fc.integer({ min: 20, max: 600 }),
  reverse: fc.boolean(),
  equal: fc.boolean(),
  context: fc.constantFrom(
    `root` as const,
    `shared` as const,
    `replace` as const
  ),
  unset: fc.boolean(),
  fontSwap: fc.boolean(),
  container: fc.boolean(),
  nonce: fc.integer({ min: 0, max: 1000000 }),
})
type H = typeof arbitrary extends fc.Arbitrary<infer H> ? H : never
const families = [
  `Oracle A`,
  `Oracle B`,
  `Oracle C`,
  `Oracle D`,
  `Oracle Mono`,
] as const
const resource = (h: H, family: string, weight: number, style: string) =>
  `urn:oracle-source:${h.nonce}:${family}:${weight}:${style}`
// These are controlled provider inputs, not measurements acquired from output.
function evidence(h: H) {
  const fonts: CodeFontAnchor[] = families.flatMap((family) =>
    [400, 700].flatMap((weight) =>
      ([`normal`, `italic`] as const).map((style) => ({
        family,
        weight,
        style,
        synthesis: `none` as const,
        resource: resource(h, family, weight, style),
        capHeight: 1490,
        xHeight: 1118,
        unitsPerEm: 2048,
        appearance: {
          metric: `latin-prose-ui-v1` as const,
          meanGlyphWidth: 214949 / 238,
        },
      }))
    )
  )
  const inputSources: NativeInputFamily[] = families.map((sourceFamily, i) => {
    const family = `oracle-input-${h.nonce}-${i}`
    return {
      status: `ready`,
      sourceFamily,
      family,
      css: `@font-face {font-family:"${family}";src:url(data:font/ttf;base64,AA==)}`,
      faces: fonts
        .filter((f) => f.family === sourceFamily)
        .map((measurement) => ({
          resource: `prepared:${measurement.resource}`,
          provenance: {
            family: sourceFamily,
            weight: measurement.weight,
            style: measurement.style,
            resource: measurement.resource,
            instance: `static` as const,
          },
          measurement,
        })),
    }
  })
  return { fonts, inputSources }
}
// A plan carries authored patches, never their expected resolution.
function plan(h: H) {
  const a = h.threshold / 4,
    b = h.equal ? a : a + h.distance / 4
  const authored: ResponsiveRecipe[`breakpoints`][number][] = [
    {
      minWidth: a,
      options: {
        baseFontSize: `${h.early / 4}px`,
        bodyFontFamily: h.fontSwap ? [families[1]] : undefined,
      },
    },
    {
      minWidth: b,
      options: {
        baseFontSize: `${h.late / 4}px`,
        scaleRatio: h.ratio / 10,
        bodyFontFamily: h.fontSwap ? [families[2]] : undefined,
      },
    },
    {
      minWidth: a,
      options: {
        baseLineHeight: h.leading / 10,
        ...(h.unset
          ? { baseFontSize: undefined, bodyFontFamily: undefined }
          : {}),
      },
    },
  ]
  const responsive: ResponsiveRecipe = {
    ...(h.container ? { container: `article` } : {}),
    breakpoints: h.reverse ? [...authored].reverse() : authored,
  }
  const replacement: ResponsiveRecipe = {
    ...(h.container ? { container: `reading` } : {}),
    breakpoints: [
      {
        minWidth: a + h.distance / 8,
        options: {
          baseFontSize: `${h.late / 4}px`,
          scaleRatio: h.ratio / 10,
          bodyFontFamily: h.fontSwap ? [families[2]] : undefined,
        },
      },
      {
        minWidth: a + h.distance / 8,
        options: {
          baseLineHeight: h.leading / 10,
          ...(h.unset ? { baseFontSize: undefined } : {}),
        },
      },
    ],
  }
  const config: TypographyConfig = {
    baseFontSize: `${h.base / 4}px`,
    baseLineHeight: 1.45,
    scaleRatio: 2,
    bodyFontFamily: [families[0]],
    codeFontFamily: [families[4]],
    responsive,
    contexts: {
      reading: {
        baseFontSize: `${h.contextBase / 4}px`,
        scaleRatio: h.contextRatio / 10,
        bodyFontFamily: [families[3]],
        ...(h.context === `replace` ? { responsive: replacement } : {}),
      },
    },
  }
  const selected =
    h.context === `root` ? config : { ...config, ...config.contexts!.reading }
  return {
    config,
    base: selected as TypographyOptions,
    schedule: selected.responsive!,
    widths: [
      0,
      ...new Set(
        [a, b, a + h.distance / 8].flatMap((w) => [w - 0.125, w, w + 0.125])
      ),
      0,
    ],
  }
}
const histories = {
  arbitrary,
  runs: 100,
  fixedSeeds: [20261124],
  states: [
    `ordered`,
    `reversed`,
    `equal`,
    `distinct`,
    `root`,
    `shared-context`,
    `replaced-context`,
    `undefined`,
    `defined`,
    `viewport`,
    `container`,
    `font-swap`,
    `fixed-font`,
  ],
  constructed: [
    // Coupled histories guarantee conflicts rather than hoping independent
    // dimensions coincide in a random campaign.
    {
      name: `reversed-distinct-source-order`,
      enters: [`reversed`, `distinct`, `root`, `font-swap`],
      build: (h: H) => ({
        ...h,
        context: `root` as const,
        reverse: true,
        equal: false,
        fontSwap: true,
      }),
    },
    {
      name: `conflicting-equal-source-order`,
      enters: [`equal`, `root`, `font-swap`],
      build: (h: H) => ({
        ...h,
        context: `root` as const,
        equal: true,
        fontSwap: true,
        late: h.early + 4,
      }),
    },
    {
      name: `meaningful-context-schedule-replacement`,
      enters: [`replaced-context`, `font-swap`],
      build: (h: H) => ({
        ...h,
        context: `replace` as const,
        contextBase: h.base + 4,
        early: h.base + 12,
        fontSwap: true,
      }),
    },
    ...[false, true].map((reverse) => ({
      name: `array-order-${reverse}`,
      enters: [reverse ? `reversed` : `ordered`],
      build: (h: H) => ({ ...h, reverse }),
    })),
    ...[false, true].map((equal) => ({
      name: `threshold-tie-${equal}`,
      enters: [equal ? `equal` : `distinct`],
      build: (h: H) => ({ ...h, equal, late: h.early + 4 }),
    })),
    ...([`root`, `shared`, `replace`] as const).map((context) => ({
      name: `context-${context}`,
      enters: [
        context === `root`
          ? `root`
          : context === `shared`
            ? `shared-context`
            : `replaced-context`,
      ],
      build: (h: H) => ({ ...h, context, contextBase: h.base + 4 }),
    })),
    ...[false, true].map((unset) => ({
      name: `undefined-${unset}`,
      enters: [unset ? `undefined` : `defined`],
      build: (h: H) => ({ ...h, unset }),
    })),
    ...[false, true].map((container) => ({
      name: `environment-${container}`,
      enters: [container ? `container` : `viewport`],
      build: (h: H) => ({ ...h, container }),
    })),
    ...[false, true].map((fontSwap) => ({
      name: `source-${fontSwap}`,
      enters: [fontSwap ? `font-swap` : `fixed-font`],
      build: (h: H) => ({ ...h, fontSwap }),
    })),
  ],
}
const reached = (h: H) => [
  h.reverse ? `reversed` : `ordered`,
  h.equal ? `equal` : `distinct`,
  h.context === `root`
    ? `root`
    : h.context === `shared`
      ? `shared-context`
      : `replaced-context`,
  h.unset ? `undefined` : `defined`,
  h.container ? `container` : `viewport`,
  h.fontSwap ? `font-swap` : `fixed-font`,
]
// Fieldwise maxima predict semantics independently of production's object fold.
function model(h: H) {
  const p = plan(h)
  return p.widths.map((width) => {
    const selected = <K extends keyof TypographyOptions>(
      key: K
    ): TypographyOptions[K] => {
      let value = p.base[key],
        minimum = -Infinity,
        index = -1
      for (const [i, patch] of p.schedule.breakpoints.entries())
        if (
          patch.minWidth <= width &&
          patch.options[key] !== undefined &&
          (patch.minWidth > minimum ||
            (patch.minWidth === minimum && i > index))
        ) {
          value = patch.options[key]
          minimum = patch.minWidth
          index = i
        }
      return value
    }
    const body = parseFloat(selected(`baseFontSize`)!),
      ratio = selected(`scaleRatio`)!,
      leading = selected(`baseLineHeight`) as number,
      family = selected(`bodyFontFamily`)![0]
    return {
      body,
      heading: body * ratio,
      line: body * leading,
      rhythm: body,
      codeSize: body * 0.85,
      family,
      source: resource(h, family, 400, `normal`),
      code: resource(h, families[4], 400, `normal`),
      protectedFamily: `oracle-input-${h.nonce}-${families.indexOf(family as (typeof families)[number])}`,
      faces: [400, 700].flatMap((w) =>
        [`normal`, `italic`].map((s) => resource(h, family, w, s))
      ),
    }
  })
}
function observeTheme(theme: Typography) {
  const source = theme.normalizationStatus[0],
    code = theme.codeRole(),
    input = theme.inputSourceStatus[0]
  return {
    body: theme.tokens[2].fontSize,
    heading: theme.tokens[6].fontSize,
    line: theme.tokens[2].bodyLineHeight,
    rhythm: parseFloat(theme.rhythm()),
    codeSize: parseFloat(theme.options.codeBlockFontSize),
    family: source.family,
    sourceStatus: source.status,
    faces: source.faces.map((f) => f.resource),
    codeStatus: code.status,
    source: code.status === `ready` ? code.source.resource : null,
    code: code.status === `ready` ? code.code.resource : null,
    inputStatus: input.status,
    protectedFamily: input.status === `ready` ? input.family : null,
    inputFaces:
      input.status === `ready`
        ? input.faces.map((f) => f.provenance.resource)
        : [],
  }
}
type Actual = ReturnType<typeof observeTheme>
oracleProperty({
  id: `responsive-ordered-context-source-snapshots`,
  owns: [
    `src/typography/typography.ts#Typography.atWidth`,
    `src/typography/typography.ts#Typography.context`,
    `src/typography/responsive.ts#responsivePatches`,
  ],
  law: {
    statement: `For every tested authored schedule and selected context, each width snapshot resolves the last eligible field before dependent defaults and retains exact normal/code/prepared-source identity without mutating input.`,
    authority,
    limits: `Quarter-pixel positive sizes/minima, ordered/reversed three-patch shared or two-patch context replacement schedules, controlled exact400/700 normal/italic metadata. Browser glyphs, actual font bytes, invalid scalar options and deeper contexts are separate.`,
  },
  histories,
  reached,
  model,
  driver: (h, observe) => {
    try {
      const p = plan(h),
        inputs = evidence(h),
        before = JSON.stringify({ config: p.config, inputs }),
        t = new Typography(p.config, inputs),
        selected = h.context === `root` ? t : t.context(`reading`)
      for (const [i, width] of p.widths.entries())
        observe(`width-${i}`, observeTheme(selected.atWidth(width)))
      observe(`input`, {
        same: JSON.stringify({ config: p.config, inputs }) === before,
      })
    } catch (e) {
      observe(`error`, { error: String(e) })
    }
  },
  check: (_h, trace, m) => {
    const fail = (checkpoint: string, s: string) =>
        violation(checkpoint, s, `ordered snapshots`),
      error = trace.find((t) => t.checkpoint === `error`)
    if (error) return fail(`error`, JSON.stringify(error.value))
    for (const [i, expected] of m.entries()) {
      const at = `width-${i}`,
        actual = trace.find((t) => t.checkpoint === at)?.value as
          | Actual
          | undefined
      if (!actual) return fail(at, `missing width snapshot`)
      for (const key of [
        `body`,
        `heading`,
        `line`,
        `rhythm`,
        `codeSize`,
      ] as const)
        if (
          !Number.isFinite(actual[key]) ||
          Math.abs(actual[key]! - expected[key]) > 1e-9
        )
          return fail(at, `${key}:${actual[key]} != ${expected[key]}`)
      for (const key of [
        `family`,
        `source`,
        `code`,
        `protectedFamily`,
      ] as const)
        if (actual[key] !== expected[key])
          return fail(at, `${key}:${actual[key]} != ${expected[key]}`)
      if (
        actual.sourceStatus !== `ready` ||
        actual.codeStatus !== `ready` ||
        actual.inputStatus !== `ready` ||
        JSON.stringify(actual.faces) !== JSON.stringify(expected.faces) ||
        JSON.stringify(actual.inputFaces) !== JSON.stringify(expected.faces)
      )
        return fail(at, `source evidence:${JSON.stringify(actual)}`)
    }
    return (
      trace.find((t) => t.checkpoint === `input`)?.value as { same?: boolean }
    )?.same === true
      ? pass
      : fail(`input`, `authored input mutated`)
  },
  calibrations: [
    {
      name: `discard selected context`,
      law: `ordered snapshots`,
      history: { constructed: `context-shared` },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `width-0`
            ? { ...t, value: { ...(t.value as Actual), body: 999 } }
            : t
        ),
    },
    {
      name: `rebound exact source`,
      law: `ordered snapshots`,
      history: { constructed: `source-true` },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `width-0`
            ? {
                ...t,
                value: { ...(t.value as Actual), source: `another-resource` },
              }
            : t
        ),
    },
  ],
})

// Independent optional provider inputs include native utility sizes too, so a
// base-only table isolates missing responsive evidence rather than base gaps.
// A theme requests its nine token sizes, then typography.js's h1–h6 sizes.
const requested = (size: number) => coreReferenceSizes(size, 2)
const nativeRatios = [
  0.75, 0.875, 1, 1.125, 1.25, 1.5, 1.875, 2.25, 3, 3.75, 4.5, 6, 8,
]
const readinessCases = ([`normal`, `numeric`] as const).flatMap((leading) =>
  ([`none`, `base`, `full`] as const).map((evidence) => ({ leading, evidence }))
)
const providerSizes = (kind: `base` | `full`) => [
  ...new Set(
    (kind === `base` ? [16] : [16, 18]).flatMap((size) => [
      ...requested(size),
      ...nativeRatios.map((r) => r * size),
    ])
  ),
]
type Readiness = (typeof readinessCases)[number]
oracleProperty({
  id: `responsive-exact-normal-reference-readiness`,
  owns: [
    `src/typography/typography.ts#Typography.getReferenceSizes`,
    `src/typography/typography.ts#Typography.referenceStatus`,
    `src/typography/radix.ts#createRadixThemeOptions`,
    `src/typography/base-ui.ts#createBaseUIThemeOptions`,
  ],
  law: {
    statement: `For every tested optional reference table, missing exact normal-leading sizes from any responsive snapshot keep the theme and adapters unverified with missing evidence visible (the nine token sizes, then typography.js's h1–h6 sizes); deterministic or complete evidence remains ready.`,
    authority: `${authority} Existing exact-reference law: missing supplied Inter-normal evidence is unverified. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the default scale is typography.js's (headings and scale() as typography.js computes them); Radix's token steps apply only with the Radix adapter; each adapter follows its host's scale.`,
    limits: `Base16/wide18px, ratio2, body normal/numeric1.5, no supplied reference or controlled base/full table; this verifies the reference handoff rather than browser paint.`,
  },
  histories: {
    enumerated: readinessCases,
    states: [
      `normal`,
      `numeric`,
      `none`,
      `base`,
      `full`,
      `ready`,
      `unverified`,
    ],
  },
  reached: (h) => [
    h.leading,
    h.evidence,
    h.leading === `normal` && h.evidence === `base` ? `unverified` : `ready`,
  ],
  model: (h: Readiness) => {
    const needed =
        h.leading === `normal` ? [...new Set([16, 18].flatMap(requested))] : [],
      supplied = h.evidence === `none` ? null : providerSizes(h.evidence),
      missing =
        supplied === null
          ? []
          : needed.filter((size) => !supplied.includes(size))
    return { missing, ready: missing.length === 0 }
  },
  driver: (h, observe) => {
    try {
      const reference =
          h.evidence === `none`
            ? undefined
            : {
                family: `Inter`,
                context: `controlled independent provider`,
                lineHeights: Object.fromEntries(
                  providerSizes(h.evidence).map((size) => [
                    String(size),
                    size * 1.21,
                  ])
                ),
              },
        t = new Typography(
          {
            baseFontSize: `16px`,
            baseLineHeight: h.leading === `normal` ? `normal` : 1.5,
            responsive: {
              breakpoints: [
                { minWidth: 600, options: { baseFontSize: `18px` } },
              ],
            },
          },
          { reference }
        ),
        packets = [
          createRadixThemeOptions(t),
          createBaseUIThemeOptions(t),
          createMuiThemeOptions(t),
          createShadcnThemeOptions(t),
        ]
      observe(`reference`, {
        status: t.referenceStatus,
        packets: packets.map((p) => ({
          status: p.status,
          missing: `missingSizes` in p ? p.missingSizes : [],
        })),
      })
    } catch (e) {
      observe(`reference`, { error: String(e) })
    }
  },
  check: (_h, trace, m) => {
    const a = trace[0]?.value as {
        error?: string
        status: { status: string; missingSizes: number[] }
        packets: { status: string; missing: number[] }[]
      },
      fail = (s: string) => violation(`reference`, s, `reference readiness`)
    if (!a || a.error) return fail(`acquisition:${a?.error}`)
    if (
      a.status.status !== (m.ready ? `ready` : `unverified`) ||
      JSON.stringify(a.status.missingSizes) !== JSON.stringify(m.missing)
    )
      return fail(`theme:${JSON.stringify(a.status)}`)
    return a.packets.length !== 4 ||
      a.packets.some(
        (p) =>
          p.status !== (m.ready ? `ready` : `unverified`) ||
          (!m.ready && !p.missing.length)
      )
      ? fail(`factories:${JSON.stringify(a.packets)}`)
      : pass
  },
  calibrations: [
    {
      name: `missing evidence omits the heading sizes`,
      law: `reference readiness`,
      history: { enumerated: 1 },
      corrupt: (trace) =>
        trace.map((t) => {
          const v = t.value as {
            status: { status: string; missingSizes: number[] }
          }
          const tokens = new Set(
            [16, 18].flatMap((size) =>
              [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2].map(
                (step) => size * 2 ** step
              )
            )
          )
          return {
            ...t,
            value: {
              ...v,
              status: {
                ...v.status,
                missingSizes: v.status.missingSizes.filter((n) =>
                  tokens.has(n)
                ),
              },
            },
          }
        }),
    },
    {
      name: `hide responsive-only reference gap`,
      law: `reference readiness`,
      history: { enumerated: 1 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: {
            ...(t.value as object),
            status: { status: `ready`, missingSizes: [] },
          },
        })),
    },
  ],
})

const names = [
  `article`,
  `_article`,
  `Article2`,
  `reading-room`,
  `none`,
  `NONE`,
  `inherit`,
  `initial`,
  `unset`,
  `revert`,
  `revert-layer`,
  `default`,
  `and`,
  `or`,
  `not`,
  ``,
  `2article`,
  `article room`,
  `article:room`,
]
// Recognize the documented subset character-by-character, without production's
// regexp or helper. CSS-wide and conditional-query words cannot name a host.
function validName(name: string) {
  const alpha = (c: string) =>
      (c >= `a` && c <= `z`) || (c >= `A` && c <= `Z`) || c === `_`,
    digit = (c: string) => c >= `0` && c <= `9`
  return (
    name.length > 0 &&
    alpha(name[0]) &&
    [...name.slice(1)].every((c) => alpha(c) || digit(c) || c === `-`) &&
    !new Set([
      `none`,
      `initial`,
      `inherit`,
      `unset`,
      `revert`,
      `revert-layer`,
      `default`,
      `and`,
      `or`,
      `not`,
    ]).has(name.toLowerCase())
  )
}
oracleProperty({
  id: `responsive-container-name-boundary`,
  owns: [`src/typography/responsive.ts#responsivePatches`],
  law: {
    statement: `For every tested restricted ASCII container name, usable identifiers compile to a named query and reserved or malformed identifiers fail before returning a theme.`,
    authority: `${authority} ResponsiveRecipe.container documents a CSS container name; CSS Conditional Rules excludes CSS-wide/reserved query identifiers.`,
    limits: `Finite restricted ASCII identifier cases; CSS escapes/non-ASCII identifiers and arbitrary malformed JavaScript objects are separate.`,
  },
  histories: { enumerated: names, states: [`valid`, `reserved`, `malformed`] },
  reached: (name) => [
    validName(name)
      ? `valid`
      : [...name].every((c) => /[a-z-]/i.test(c)) && name.length
        ? `reserved`
        : `malformed`,
  ],
  model: (name) => ({
    valid: validName(name),
    query: `@container ${name} (min-width: 600px)`,
  }),
  driver: (name, observe) => {
    let checkpoint = `construction`
    try {
      const t = new Typography({
        responsive: {
          container: name,
          breakpoints: [{ minWidth: 600, options: { baseFontSize: `18px` } }],
        },
      })
      observe(`construction`, { kind: `returned` })
      checkpoint = `name`
      observe(`name`, {
        kind: `returned`,
        query: t.responsiveVariants[0].query,
      })
    } catch (e) {
      observe(checkpoint, {
        kind: `threw`,
        name: e instanceof Error ? e.name : typeof e,
      })
    }
  },
  check: (_name, trace, m) => {
    type Receipt = { kind?: string; query?: string; name?: string }
    const construction = trace.find((t) => t.checkpoint === `construction`)
      ?.value as Receipt | undefined
    if (!m.valid)
      return construction?.kind === `threw` &&
        construction.name === `RangeError`
        ? pass
        : violation(
            `construction`,
            JSON.stringify(construction),
            `container name`
          )
    const a = trace.find((t) => t.checkpoint === `name`)?.value as
      | Receipt
      | undefined
    return construction?.kind === `returned` &&
      a?.kind === `returned` &&
      a.query === m.query
      ? pass
      : violation(
          `name`,
          JSON.stringify({ construction, result: a }),
          `container name`
        )
  },
  calibrations: [
    {
      name: `accept reserved none`,
      law: `container name`,
      history: { enumerated: 4 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: {
            kind: `returned`,
            query: `@container none (min-width: 600px)`,
          },
        })),
    },
  ],
})

// Minimum widths are CSS lengths: zero is valid, and no negative/nonfinite
// length can become a usable size-query boundary. Independent classification
// uses an absolute finite bound rather than production's Number.isFinite guard.
const minima = [
  0,
  -0,
  0.25,
  600,
  Number.MIN_VALUE,
  Number.MAX_VALUE,
  -0.25,
  -1,
  NaN,
  Infinity,
  -Infinity,
].map((minimum) => ({
  minimum,
  spelling: Object.is(minimum, -0) ? `-0` : String(minimum),
}))
oracleProperty({
  id: `responsive-minimum-width-boundary`,
  owns: [
    `src/typography/responsive.ts#responsivePatches`,
    `src/typography/typography.ts#Typography.atWidth`,
  ],
  law: {
    statement: `For every tested minimum, finite nonnegative values compile to a matching inclusive boundary without clamping; negative or nonfinite values fail before returning a theme.`,
    authority: `${authority} ResponsiveRecipe.breakpoints documents nonnegative finite CSS-pixel minimum widths; CSS min-width size-query lengths cannot be negative or nonfinite.`,
    limits: `Finite zero/signed-zero/fractional/subnormal/max-finite and invalid minimum cases. Numeric API selection is checked, not browser rendering precision for extreme CSS lengths or arbitrary malformed objects.`,
  },
  histories: {
    enumerated: minima,
    states: [
      `zero`,
      `negative-zero`,
      `positive`,
      `fractional`,
      `subnormal`,
      `max-finite`,
      `negative`,
      `nan`,
      `infinite`,
    ],
  },
  reached: ({ minimum }) => [
    ...(minimum === 0 ? [`zero`] : []),
    ...(Object.is(minimum, -0) ? [`negative-zero`] : []),
    ...(Number.isFinite(minimum) && minimum > 0 ? [`positive`] : []),
    ...(minimum === 0.25 ? [`fractional`] : []),
    ...(minimum === Number.MIN_VALUE ? [`subnormal`] : []),
    ...(minimum === Number.MAX_VALUE ? [`max-finite`] : []),
    ...(Number.isFinite(minimum) && minimum < 0 ? [`negative`] : []),
    ...(Number.isNaN(minimum) ? [`nan`] : []),
    ...(Math.abs(minimum) === Infinity ? [`infinite`] : []),
  ],
  model: ({ minimum }) => ({
    valid: Math.abs(minimum) < Infinity && !(minimum < 0),
    minimum,
    at: 18,
    below: minimum === 0 ? 18 : 16,
  }),
  driver: ({ minimum }, observe) => {
    let checkpoint = `construction`
    try {
      const t = new Typography({
        baseFontSize: `16px`,
        responsive: {
          breakpoints: [
            { minWidth: minimum, options: { baseFontSize: `18px` } },
          ],
        },
      })
      observe(`construction`, { kind: `returned` })
      checkpoint = `minimum`
      const below = Math.max(
        0,
        minimum - Math.max(Number.MIN_VALUE, Math.abs(minimum) * Number.EPSILON)
      )
      observe(`minimum`, {
        kind: `returned`,
        query: t.responsiveVariants[0].query,
        at: t.atWidth(minimum).tokens[2].fontSize,
        below: t.atWidth(below).tokens[2].fontSize,
      })
    } catch (e) {
      observe(checkpoint, {
        kind: `threw`,
        name: e instanceof Error ? e.name : typeof e,
      })
    }
  },
  check: (_h, trace, m) => {
    type Receipt = {
      kind?: string
      query?: string
      at?: number
      below?: number
      name?: string
    }
    const construction = trace.find((t) => t.checkpoint === `construction`)
        ?.value as Receipt | undefined,
      fail = (checkpoint: string, s: string) =>
        violation(checkpoint, s, `minimum width`)
    if (!m.valid)
      return construction?.kind === `threw` &&
        construction.name === `RangeError`
        ? pass
        : fail(`construction`, JSON.stringify(construction))
    if (construction?.kind !== `returned`)
      return fail(`construction`, JSON.stringify(construction))
    const a = trace.find((t) => t.checkpoint === `minimum`)?.value as
      | Receipt
      | undefined
    if (a?.kind !== `returned` || a.at !== m.at || a.below !== m.below)
      return fail(`minimum`, JSON.stringify(a))
    const length = a.query?.match(/min-width\s*:\s*([^)]*)px/)?.[1]
    return length !== undefined && Number(length) === m.minimum
      ? pass
      : fail(`minimum`, `query:${a.query}`)
  },
  calibrations: [
    {
      name: `admit negative minimum`,
      law: `minimum width`,
      history: { enumerated: 7 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: {
            kind: `returned`,
            query: `@media (min-width: -1px)`,
            at: 18,
            below: 18,
          },
        })),
    },
  ],
})
