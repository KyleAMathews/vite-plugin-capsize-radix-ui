/**
 * Current sizing authority: Decision by Kyle Mathews (GitHub KyleAMathews),
 * 2026-11-23: the 5:3 x-height/visible-width score replaces x-height equality;
 * line height, profile reserves, provenance and spacing retain their laws.
 *
 * This oracle owns compileFontSource's static exact-face descriptor boundary.
 * It checks returned CSS, source bytes and provenance; loading and rendered
 * geometry use a separate real-browser receiver of the same build artifact.
 *
 * ```ts
 * compileFontSource(asset, [exactMeasurement])
 * // → original bytes under an internal family, with one source-scale correction
 * compileFontSource(sameAsset, [exactMeasurement]) // → identical family and CSS
 * compileFontSource(assetWithoutBytes, []) // → unverified; no guessed face CSS
 * ```
 * A normalized source must not inherit a second CSS font-size-adjust. Its
 * descriptor supplies the correction once; its usage packet disables further
 * adjustment. Neither emitted nominal sizes nor theme spacing belongs here.
 *
 * For every supported supplied static face, the descriptor preserves exact
 * bytes, requested face and supported source descriptors, and reaches the
 * provisional 5:3 lowercase/visible-width score against Inter once. For every repeated compilation, source,
 * face, factor and effective descriptors determine stable identity independently
 * of input object order. For every absent or mismatched source/instance/evidence,
 * the result is visibly unverified and emits no normalized font face.
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: optional build-time
 * source compiler; preserve exact identity, once-only scale and authored layout;
 * deterministic aliases; retain CSS-only usage and visible missing evidence.
 *
 * The model reads authored faults and independent source/outline inputs, never
 * compiler helpers. PostCSS parses emitted declarations and a byte decoder
 * compares embedded source bytes. Metamorphic calls reorder objects, alter one
 * exact source, alter outline scale and alter a source descriptor. Constructed
 * histories require each evidence fault and each supported descriptor.
 *
 * Controlled nonempty bytes test emission, not font validity or paint. The
 * initial compiler accepts static WOFF2, normal/italic, weights1..1000; variable,
 * collection, synthetic and pre-adjusted sources remain unverified. The real
 * receiver supplies valid fonts; aggregate family selection/theme wiring,
 * source fetching, runtime ownership and protective metric rewriting are separate.
 */
import { scale as appearanceScale } from "./apparent-size-model"
import fc from "fast-check"
import { createHash } from "node:crypto"
import { isDeepStrictEqual } from "node:util"
import postcss from "postcss"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import {
  compileFontSource,
  type FontSourceAsset,
  type FontSourceResult,
} from "../src/typography/font-source-build"
import type { CodeFontAnchor } from "../src/typography/code-roles"

const faults = [
  `none`,
  `no-bytes`,
  `wrong-bytes`,
  `wrong-resource`,
  `no-evidence`,
  `missing-width`,
  `invalid-width`,
  `wrong-width-metric`,
  `duplicate`,
  `family`,
  `weight`,
  `style`,
  `measured-resource`,
  `synthesis`,
  `cap`,
  `x`,
  `units`,
  `nan`,
  `infinity`,
  `overflow`,
  `underflow`,
  `instance`,
  `collection`,
  `prior-adjustment`,
  `override`,
  `unicode`,
  `invalid-weight`,
  `blank-family`,
  `weight-high`,
  `weight-infinity`,
  `unicode-empty`,
  `unicode-negative`,
  `unicode-fraction-start`,
  `unicode-fraction-end`,
  `unicode-high`,
] as const
const arbitrary = fc.record({
  bytes: fc.uint8Array({ minLength: 1, maxLength: 32 }),
  family: fc.string({ unit: `binary`, maxLength: 12 }),
  weight: fc.double({ min: 1, max: 1000, noNaN: true }),
  italic: fc.boolean(),
  x: fc.double({ min: 100, max: 3000, noNaN: true }),
  width: fc.double({ min: 100, max: 3000, noNaN: true }),
  cap: fc.double({ min: 100, max: 3000, noNaN: true }),
  units: fc.double({ min: 100, max: 4096, noNaN: true }),
  display: fc.constantFrom(
    `auto` as const,
    `swap` as const,
    `block` as const,
    `fallback` as const,
    `optional` as const
  ),
  overrides: fc.boolean(),
  descriptors: fc.boolean(),
  ranges: fc.boolean(),
  showDisplay: fc.boolean(),
  override: fc.double({ min: 0, max: 300, noNaN: true }),
  rangeEnd: fc.integer({ min: 0, max: 0x10ffff }),
  rangeStart: fc.integer({ min: 0, max: 0x10ffff }),
  extraRanges: fc.array(
    fc.record({
      start: fc.integer({ min: 0, max: 0x10ffff }),
      span: fc.integer({ min: 0, max: 0x10ffff }),
    }),
    { maxLength: 2 }
  ),
  ascentPresent: fc.boolean(),
  descentPresent: fc.boolean(),
  gapPresent: fc.boolean(),
  descent: fc.double({ min: 0, max: 300, noNaN: true }),
  gap: fc.double({ min: 0, max: 300, noNaN: true }),
  unityAdjustment: fc.boolean(),
  fault: fc.constantFrom(...faults),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
const digest = (bytes: Uint8Array) =>
  `sha256:${createHash(`sha256`).update(bytes).digest(`hex`)}`
// These are authored input values, not output copied from the emitter.
function rangesFor(h: H) {
  return [
    { start: Math.min(h.rangeStart, h.rangeEnd), end: h.rangeEnd },
    ...h.extraRanges.map((r) => ({
      start: r.start,
      end: Math.min(0x10ffff, r.start + r.span),
    })),
  ]
}
function input(h: H) {
  const asset: FontSourceAsset = {
    family: `Face-${h.family}`,
    weight: h.weight,
    style: h.italic ? `italic` : `normal`,
    instance: `static`,
    resource: digest(h.bytes),
    bytes: new Uint8Array(h.bytes),
    descriptors: {
      ...(h.showDisplay ? { display: h.display } : {}),
      ...(h.ranges ? { unicodeRanges: rangesFor(h) } : {}),
      ...(h.overrides && h.ascentPresent ? { ascentOverride: h.override } : {}),
      ...(h.overrides && h.descentPresent
        ? { descentOverride: h.descent }
        : {}),
      ...(h.overrides && h.gapPresent ? { lineGapOverride: h.gap } : {}),
      ...(h.unityAdjustment ? { sizeAdjust: 1 } : {}),
    },
  }
  if (!h.descriptors) asset.descriptors = undefined
  const evidence: CodeFontAnchor[] = [
    {
      family: `FACE-${h.family}`,
      weight: asset.weight,
      style: asset.style,
      synthesis: `none`,
      resource: asset.resource,
      capHeight: h.cap,
      xHeight: h.x,
      appearance: { metric: `latin-prose-ui-v1`, meanGlyphWidth: h.width },
      unitsPerEm: h.units,
    },
  ]
  if (
    [
      `prior-adjustment`,
      `override`,
      `unicode`,
      `unicode-empty`,
      `unicode-negative`,
      `unicode-fraction-start`,
      `unicode-fraction-end`,
      `unicode-high`,
    ].includes(h.fault)
  )
    asset.descriptors ??= {}
  switch (h.fault) {
    case `none`:
      break
    case `no-bytes`:
      asset.bytes = undefined
      break
    case `wrong-bytes`:
      asset.bytes![0] ^= 255
      break
    case `wrong-resource`:
      asset.resource = `sha256:wrong`
      break
    case `missing-width`:
      evidence[0].appearance = undefined
      break
    case `invalid-width`:
      evidence[0].appearance!.meanGlyphWidth = 0
      break
    case `wrong-width-metric`:
      evidence[0].appearance!.metric = `other` as `latin-prose-ui-v1`
      break
    case `no-evidence`:
      evidence.length = 0
      break
    case `duplicate`:
      evidence.push({ ...evidence[0] })
      break
    case `family`:
      evidence[0].family += `other`
      break
    case `weight`:
      evidence[0].weight = h.weight === 1000 ? 999 : h.weight + 1
      break
    case `style`:
      evidence[0].style = h.italic ? `normal` : `italic`
      break
    case `measured-resource`:
      evidence[0].resource += `other`
      break
    case `synthesis`:
      evidence[0].synthesis = `oblique`
      break
    case `cap`:
      evidence[0].capHeight = 0
      break
    case `x`:
      evidence[0].xHeight = 0
      break
    case `units`:
      evidence[0].unitsPerEm = -1
      break
    case `nan`:
      evidence[0].xHeight = NaN
      break
    case `infinity`:
      evidence[0].unitsPerEm = Infinity
      break
    case `overflow`:
      evidence[0].unitsPerEm = Number.MAX_VALUE
      evidence[0].xHeight = Number.MIN_VALUE
      evidence[0].appearance!.meanGlyphWidth = Number.MIN_VALUE
      break
    case `underflow`:
      evidence[0].unitsPerEm = Number.MIN_VALUE
      evidence[0].xHeight = Number.MAX_VALUE
      evidence[0].appearance!.meanGlyphWidth = Number.MAX_VALUE
      break
    case `instance`:
      asset.instance = `variable`
      break
    case `collection`:
      asset.instance = `collection`
      break
    case `prior-adjustment`:
      asset.descriptors!.sizeAdjust = 1.1
      break
    case `override`:
      asset.descriptors!.ascentOverride = -1
      break
    case `unicode`:
      asset.descriptors!.unicodeRanges = [{ start: 1, end: 0 }]
      break
    case `invalid-weight`:
      asset.weight = 0
      evidence[0].weight = 0
      break
    case `blank-family`:
      asset.family = ` `
      evidence[0].family = ` `
      break
    case `weight-high`:
      asset.weight = 1001
      evidence[0].weight = 1001
      break
    case `weight-infinity`:
      asset.weight = Infinity
      evidence[0].weight = Infinity
      break
    case `unicode-empty`:
      asset.descriptors!.unicodeRanges = []
      break
    case `unicode-negative`:
      asset.descriptors!.unicodeRanges = [{ start: -1, end: 0 }]
      break
    case `unicode-fraction-start`:
      asset.descriptors!.unicodeRanges = [{ start: 0.5, end: 1 }]
      break
    case `unicode-fraction-end`:
      asset.descriptors!.unicodeRanges = [{ start: 0, end: 0.5 }]
      break
    case `unicode-high`:
      asset.descriptors!.unicodeRanges = [{ start: 0, end: 0x110000 }]
      break
  }
  return { asset, evidence }
}
const healthy = (h: H): H => ({
  ...h,
  fault: `none`,
  overrides: true,
  ascentPresent: true,
  descentPresent: true,
  gapPresent: true,
  descent: 47,
  gap: 17,
  rangeStart: 0,
  extraRanges: [],
  descriptors: true,
  ranges: true,
  showDisplay: true,
  weight: 400,
  x: 997,
  width: 500,
  units: 2048,
})
const histories = {
  arbitrary,
  runs: 100,
  fixedSeeds: [20261123],
  bases: 1,
  states: [
    ...faults,
    `descriptor-source`,
    `fractional-scale`,
    `weight-min`,
    `weight-max`,
    `no-descriptors`,
    `range-max`,
    `singleton-range`,
    `multiple-ranges`,
    `positive-range-start`,
    `single-override`,
    `positive-gap`,
    `unity-adjustment`,
    `fractional-face-values`,
    `zero-override`,
    `fractional-override`,
  ],
  constructed: [
    ...([`ascent`, `descent`, `gap`] as const).map((metric) => ({
      name: `zero ${metric} override`,
      enters: [`zero-override`],
      build: (h: H): H => ({
        ...healthy(h),
        override: 0,
        descent: 0,
        gap: 0,
        ascentPresent: metric === `ascent`,
        descentPresent: metric === `descent`,
        gapPresent: metric === `gap`,
      }),
    })),
    {
      name: `fractional source overrides`,
      enters: [`fractional-override`],
      build: (h: H): H => ({
        ...healthy(h),
        override: 91.5,
        descent: 21.25,
        gap: 17.5,
      }),
    },
    {
      name: `fractional face values`,
      enters: [`fractional-face-values`],
      build: (h: H): H => ({
        ...healthy(h),
        weight: 400.5,
        x: 997.25,
        cap: 1490.375,
      }),
    },
    {
      name: `unity source correction`,
      enters: [`descriptor-source`],
      build: (h: H): H => ({
        ...healthy(h),
        x: 1118,
        units: 2048,
        width: 214949 / 238,
      }),
    },
    {
      name: `multiple source ranges`,
      enters: [`multiple-ranges`, `positive-range-start`],
      build: (h: H): H => ({
        ...healthy(h),
        rangeStart: 0x40,
        rangeEnd: 0xff,
        extraRanges: [{ start: 0x100, span: 15 }],
      }),
    },
    {
      name: `ascent override only`,
      enters: [`single-override`],
      build: (h: H): H => ({
        ...healthy(h),
        descentPresent: false,
        gapPresent: false,
      }),
    },
    {
      name: `positive source line gap`,
      enters: [`positive-gap`],
      build: healthy,
    },
    {
      name: `unity prior adjustment`,
      enters: [`unity-adjustment`],
      build: (h: H): H => ({ ...healthy(h), unityAdjustment: true }),
    },
    {
      name: `minimum weight`,
      enters: [`weight-min`],
      build: (h: H): H => ({ ...healthy(h), weight: 1 }),
    },
    {
      name: `maximum weight`,
      enters: [`weight-max`],
      build: (h: H): H => ({ ...healthy(h), weight: 1000 }),
    },
    {
      name: `no source descriptors`,
      enters: [`no-descriptors`],
      build: (h: H): H => ({ ...healthy(h), descriptors: false }),
    },
    {
      name: `maximum Unicode endpoint`,
      enters: [`range-max`],
      build: (h: H): H => ({ ...healthy(h), rangeEnd: 0x10ffff }),
    },
    {
      name: `singleton Unicode range`,
      enters: [`singleton-range`],
      build: (h: H): H => ({ ...healthy(h), rangeEnd: 0 }),
    },
    ...faults.map((fault) => ({
      name: `evidence ${fault}`,
      enters: [fault],
      build: (h: H): H => ({ ...h, fault }),
    })),
    {
      name: `source descriptors`,
      enters: [`descriptor-source`, `fractional-scale`],
      build: healthy,
    },
  ],
}
const laws = [`exact source`, `stable identity`, `visible evidence`] as const
type Reading = {
  base: FontSourceResult
  repeated: FontSourceResult
  changedBytes: FontSourceResult
  changedScale: FontSourceResult
  changedDescriptor: FontSourceResult
  immutable: boolean
  identityChanges: FontSourceResult[]
  error?: string
}
for (const law of laws)
  oracleProperty({
    id: `font-source-build-${law.replace(/ /g, `-`)}`,
    owns: [`src/typography/font-source-build.ts`],
    law: {
      statement: {
        "exact source": `For every supported exact static source, emitted CSS preserves its bytes and face/source descriptors, with the provisional measured apparent-size correction applied exactly once and no CSS size/leading declarations.`,
        "stable identity": `For every source/instance/factor/descriptor identity, compilation is deterministic independent of object order; changed exact source, scale or effective descriptor cannot reuse incompatible identity.`,
        "visible evidence": `For every missing, ambiguous, mismatched or unsupported source/face/evidence premise, compilation returns visible unverified diagnostics and no normalized face CSS, without changing CSS-only usage.`,
      }[law],
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: approved optional build-time source compiler four-law proposal; 2026-11-23 adoption of provisional blended score.`,
      limits: `Static WOFF2 descriptor emission; controlled bytes and finite metric ranges plus malformed boundaries. Actual loading/geometry needs real receiving; no variable/collection/synthetic/pre-adjusted-source certification or aggregate theme selection.`,
    },
    histories,
    model: (h: H) => ({
      ready: h.fault === `none`,
      scale: appearanceScale({
        xHeight: h.x,
        unitsPerEm: h.units,
        appearance: { meanGlyphWidth: h.width },
      }),
      bytes: Array.from(h.bytes),
      weight: h.weight,
      style: h.italic ? `italic` : `normal`,
      ranges: h.descriptors && h.ranges ? rangesFor(h) : null,
      display: h.descriptors && h.showDisplay ? h.display : null,
      overrides: [
        h.descriptors && h.overrides && h.ascentPresent ? h.override : null,
        h.descriptors && h.overrides && h.descentPresent ? h.descent : null,
        h.descriptors && h.overrides && h.gapPresent ? h.gap : null,
      ],
    }),
    reached: (h) => [
      h.fault,
      ...(h.fault === `none` &&
      h.descriptors &&
      h.overrides &&
      ((h.ascentPresent && h.override === 0) ||
        (h.descentPresent && h.descent === 0) ||
        (h.gapPresent && h.gap === 0))
        ? [`zero-override`]
        : []),
      ...(h.fault === `none` &&
      h.descriptors &&
      h.overrides &&
      ((h.ascentPresent && !Number.isInteger(h.override)) ||
        (h.descentPresent && !Number.isInteger(h.descent)) ||
        (h.gapPresent && !Number.isInteger(h.gap)))
        ? [`fractional-override`]
        : []),
      ...(h.fault === `none` &&
      !Number.isInteger(h.weight) &&
      !Number.isInteger(h.x)
        ? [`fractional-face-values`]
        : []),
      ...(h.fault === `none` &&
      h.descriptors &&
      h.ranges &&
      h.extraRanges.length
        ? [`multiple-ranges`]
        : []),
      ...(h.fault === `none` &&
      h.descriptors &&
      h.ranges &&
      Math.min(h.rangeStart, h.rangeEnd) > 0
        ? [`positive-range-start`]
        : []),
      ...(h.fault === `none` &&
      h.descriptors &&
      h.overrides &&
      [h.ascentPresent, h.descentPresent, h.gapPresent].filter(Boolean)
        .length === 1
        ? [`single-override`]
        : []),
      ...(h.fault === `none` &&
      h.descriptors &&
      h.overrides &&
      h.gapPresent &&
      h.gap > 0
        ? [`positive-gap`]
        : []),
      ...(h.fault === `none` && h.descriptors && h.unityAdjustment
        ? [`unity-adjustment`]
        : []),
      ...(h.fault === `none` && h.weight === 1 ? [`weight-min`] : []),
      ...(h.fault === `none` && h.weight === 1000 ? [`weight-max`] : []),
      ...(h.fault === `none` && !h.descriptors ? [`no-descriptors`] : []),
      ...(h.fault === `none` &&
      h.descriptors &&
      h.ranges &&
      h.rangeEnd === 0x10ffff
        ? [`range-max`]
        : []),
      ...(h.fault === `none` && h.descriptors && h.ranges && h.rangeEnd === 0
        ? [`singleton-range`]
        : []),
      ...(h.fault === `none` &&
      h.descriptors &&
      h.overrides &&
      (h.ascentPresent || h.descentPresent || h.gapPresent)
        ? [`descriptor-source`]
        : []),
      ...(h.fault === `none` &&
      !Number.isInteger(
        appearanceScale({
          xHeight: h.x,
          unitsPerEm: h.units,
          appearance: { meanGlyphWidth: h.width },
        })
      )
        ? [`fractional-scale`]
        : []),
    ],
    driver: (h, observe) => {
      try {
        const { asset, evidence } = input(h)
        const before = structuredClone({ asset, evidence })
        const base = compileFontSource(asset, evidence)
        const reordered = Object.fromEntries(
          Object.entries(asset).reverse()
        ) as unknown as FontSourceAsset
        const repeated = compileFontSource(
          reordered,
          evidence.map(
            (e) =>
              Object.fromEntries(
                Object.entries(e).reverse()
              ) as unknown as CodeFontAnchor
          )
        )
        const change = input({ ...h, fault: `none` })
        const bytes = new Uint8Array(change.asset.bytes!)
        bytes[0] ^= 255
        const resource = digest(bytes)
        const changedBytes = compileFontSource(
          { ...change.asset, bytes, resource },
          change.evidence.map((e) => ({ ...e, resource }))
        )
        const changedScale = compileFontSource(
          change.asset,
          change.evidence.map((e) => ({ ...e, xHeight: e.xHeight + 1 }))
        )
        const changedDescriptor = compileFontSource(
          {
            ...change.asset,
            descriptors: {
              ...change.asset.descriptors,
              display:
                (change.asset.descriptors?.display ?? `auto`) === `auto`
                  ? `swap`
                  : `auto`,
            },
          },
          change.evidence
        )
        // Toggle scalar zero's membership, not the spelling/list of an
        // equivalent coverage union (duplicate ranges may share one identity).
        const currentRanges = change.asset.descriptors?.unicodeRanges
        let changedRanges = !currentRanges
          ? [{ start: 1, end: 0x10ffff }]
          : currentRanges.some((r) => r.start === 0)
            ? currentRanges
                .filter((r) => r.end > 0)
                .map((r) => ({ ...r, start: Math.max(1, r.start) }))
            : [...currentRanges, { start: 0, end: 0 }]
        if (!changedRanges.length) changedRanges = [{ start: 1, end: 1 }]
        const identityChanges = [
          ...(
            [`ascentOverride`, `descentOverride`, `lineGapOverride`] as const
          ).map((name) =>
            compileFontSource(
              {
                ...change.asset,
                descriptors: {
                  ...change.asset.descriptors,
                  [name]: (change.asset.descriptors?.[name] ?? 0) + 1,
                },
              },
              change.evidence
            )
          ),
          compileFontSource(
            {
              ...change.asset,
              descriptors: {
                ...change.asset.descriptors,
                unicodeRanges: changedRanges,
              },
            },
            change.evidence
          ),
          compileFontSource(
            {
              ...change.asset,
              weight:
                change.asset.weight > 999
                  ? change.asset.weight - 1
                  : change.asset.weight + 1,
            },
            change.evidence.map((e) => ({
              ...e,
              weight:
                change.asset.weight > 999
                  ? change.asset.weight - 1
                  : change.asset.weight + 1,
            }))
          ),
          compileFontSource(
            {
              ...change.asset,
              style: change.asset.style === `normal` ? `italic` : `normal`,
            },
            change.evidence.map((e) => ({
              ...e,
              style: change.asset.style === `normal` ? `italic` : `normal`,
            }))
          ),
        ]
        observe(`compiled`, {
          base,
          identityChanges,
          repeated,
          changedBytes,
          changedScale,
          changedDescriptor,
          immutable: isDeepStrictEqual(before, { asset, evidence }),
        })
      } catch (error) {
        observe(`compiled`, { error: String(error) })
      }
    },
    check: (h, trace, m) => {
      const o = trace[0]?.value as Reading | undefined
      const fail = (s: string) => violation(`compiled`, s, law)
      if (!o || o.error || !o.base || !o.immutable)
        return fail(`input changed or compilation missing`)
      const b = o.base
      if (!m.ready)
        return b.status === `unverified` &&
          b.css === `` &&
          typeof b.reason === `string` &&
          b.reason.length > 0 &&
          isDeepStrictEqual(
            b.requested,
            (({ family, weight, style, resource, instance }) => ({
              family,
              weight,
              style,
              resource,
              instance,
            }))(input(h).asset)
          )
          ? pass
          : fail(`missing exact evidence was hidden`)
      if (b.status !== `ready`) return fail(`valid static source not compiled`)
      if (law === `visible evidence`) return pass
      if (law === `stable identity`) {
        if (JSON.stringify(b) !== JSON.stringify(o.repeated))
          return fail(`repeat/order changed artifact`)
        for (const changed of [
          o.changedBytes,
          o.changedScale,
          o.changedDescriptor,
          ...o.identityChanges,
        ])
          if (
            !changed ||
            changed.status !== `ready` ||
            changed.family === b.family
          )
            return fail(`incompatible source reused alias`)
        return pass
      }
      try {
        const ast = postcss.parse(b.css)
        if (
          ast.nodes.length !== 1 ||
          ast.nodes[0].type !== `atrule` ||
          ast.nodes[0].name !== `font-face`
        )
          return fail(`not one font face`)
        const declarations = ast.nodes[0].nodes ?? []
        const d: Record<string, string> = {}
        for (const declaration of declarations) {
          if (declaration.type !== `decl` || declaration.prop in d)
            return fail(`invalid/duplicate descriptor`)
          d[declaration.prop] = declaration.value
        }
        const encoded =
          /^url\("data:font\/woff2;base64,([A-Za-z0-9+/=]+)"\) format\("woff2"\)$/.exec(
            d.src
          )
        if (
          !encoded ||
          JSON.stringify(Array.from(Buffer.from(encoded[1], `base64`))) !==
            JSON.stringify(m.bytes)
        )
          return fail(`source bytes changed`)
        const expectedKeys = [
          `font-family`,
          `src`,
          `font-weight`,
          `font-style`,
          ...(m.display !== null ? [`font-display`] : []),
          ...(m.ranges ? [`unicode-range`] : []),
          `size-adjust`,
          ...[
            `ascent-override`,
            `descent-override`,
            `line-gap-override`,
          ].filter((_, i) => m.overrides[i] !== null),
        ].sort()
        if (
          JSON.stringify(Object.keys(d).sort()) !== JSON.stringify(expectedKeys)
        )
          return fail(`lost or extra descriptors`)
        if (
          typeof b.family !== `string` ||
          !b.family.length ||
          d[`font-family`] !== JSON.stringify(b.family) ||
          d[`font-weight`] !== String(m.weight) ||
          d[`font-style`] !== m.style ||
          (m.display !== null && d[`font-display`] !== m.display) ||
          b.fontSizeAdjust !== `none`
        )
          return fail(`face identity or adjustment owner differs`)
        if (m.ranges) {
          const parsed = d[`unicode-range`].split(/,\s*/).map((range) => {
            const match = /^U\+([0-9a-f]+)(?:-([0-9a-f]+))?$/i.exec(range)
            return match
              ? {
                  start: parseInt(match[1], 16),
                  end: parseInt(match[2] ?? match[1], 16),
                }
              : null
          })
          if (!isDeepStrictEqual(parsed, m.ranges))
            return fail(`source coverage ranges changed`)
        }
        if (!/^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?%$/i.test(d[`size-adjust`]))
          return fail(`invalid source correction percentage`)
        const scale = parseFloat(d[`size-adjust`]) / 100
        if (
          !Number.isFinite(scale) ||
          !Number.isFinite(b.scale) ||
          Math.abs(scale - m.scale) > 1e-12 ||
          Math.abs(scale - b.scale) > 1e-12
        )
          return fail(`normalization not applied once`)
        for (const [i, name] of [
          `ascent-override`,
          `descent-override`,
          `line-gap-override`,
        ].entries())
          if (m.overrides[i] !== null && d[name] !== `${m.overrides[i]}%`)
            return fail(`source metric override lost`)
        if (
          !b.provenance ||
          b.provenance.instance !== `static` ||
          b.provenance.resource !== digest(h.bytes) ||
          b.provenance.family !== input(h).asset.family ||
          b.provenance.weight !== m.weight ||
          b.provenance.style !== m.style
        )
          return fail(`provenance differs`)
        return pass
      } catch (error) {
        return fail(`invalid font face CSS: ${String(error)}`)
      }
    },
    calibrations: [
      ...(law === `exact source`
        ? [
            {
              name: `invalid trailing decimal`,
              law,
              history: { constructed: `unity source correction` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((entry) => {
                  const o = entry.value as Reading
                  return {
                    ...entry,
                    value: {
                      ...o,
                      base: {
                        ...o.base,
                        css: o.base.css.replace(
                          /size-adjust:[^;]+;/,
                          `size-adjust:100.%;`
                        ),
                      },
                    },
                  }
                }),
            },
          ]
        : []),
      ...(law === `exact source`
        ? [``, `px`, `%junk`].map((unit) => ({
            name: `invalid correction unit ${unit || `absent`}`,
            law,
            history: { constructed: `source descriptors` },
            corrupt: (trace: readonly Observation[]) =>
              trace.map((entry) => {
                const o = entry.value as Reading
                return {
                  ...entry,
                  value: {
                    ...o,
                    base: {
                      ...o.base,
                      css: o.base.css.replace(
                        /(size-adjust:\s*[^;]+)%;/,
                        `$1${unit};`
                      ),
                    },
                  },
                }
              }),
          }))
        : []),
      {
        name: `corrupt ${law}`,
        law,
        history: {
          constructed:
            law === `visible evidence`
              ? `evidence no-bytes`
              : `source descriptors`,
        },
        corrupt: (trace: readonly Observation[]) =>
          trace.map((entry) => {
            const o = entry.value as Reading
            return {
              ...entry,
              value: {
                ...o,
                ...(law === `visible evidence`
                  ? { base: { ...o.base, css: `@font-face{}` } }
                  : law === `stable identity`
                    ? { repeated: { ...o.repeated, family: `different` } }
                    : { base: { ...o.base, fontSizeAdjust: `ex-height 1` } }),
              },
            }
          }),
      },
    ],
  })
