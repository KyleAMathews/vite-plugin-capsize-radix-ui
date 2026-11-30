/**
 * Current sizing authority: Decision by Kyle Mathews (GitHub KyleAMathews),
 * 2026-11-23: the 5:3 x-height/visible-width score replaces x-height equality;
 * line height, profile reserves, provenance and spacing retain their laws.
 *
 * This oracle owns exact-face outline resolution at resolveCodeRole's returned
 * result. Ready results match the source's actual lowercase height; unusable
 * or ambiguous evidence stays unverified without inventing a percentage.
 *
 * resolveCodeRole({fontSize:16,source,code}, fonts)
 * // → ready: code x height equals source x height after Inter normalization
 * // → unverified: missing or duplicate matching face, with missing side visible
 * // → unverified: nonfinite/nonpositive size, without a CSS size
 *
 * Two records with the same family/weight/style do not identify a unique file.
 * The source and code anchors bind shaped x bounds to resource identities;
 * the shared Inter x-height target converts the familiar reference size to physical font geometry.
 * Family names are case-insensitive, while face weight and style match exactly.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: automatic actual
 * lowercase matching and strict measurement identity; missing evidence remains
 * structured and unverified, with diagnostics rather than automatic repairs.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: source roles use the provisional blended appearance score; inline code follows the resulting source lowercase height (2026-11-23).
 *
 * For every valid request with two unique positive finite anchors, the returned
 * reference/physical size conserves source x height and retains both anchors.
 * For every missing, ambiguous or invalid premise, resolution stays unverified
 * and identifies unavailable sides without throwing. The independent model
 * uses dimensional ratios of generated outline inputs, not production helpers.
 * Constructed histories reach every unavailable side, weight/style mismatch,
 * duplicate, invalid metric and invalid size; both unit systems vary separately.
 *
 * Generated metric range 100..3000 and size 1..200 plus IEEE nonfinite/zero
 * controls; arithmetic overflow remains unverified. The caller binds these
 * trusted premises to the active loaded font; the resolver does not parse font
 * files or infer which fallback a browser rendered. Resource identity is opaque.
 */
import {
  lowercase as appearanceLowercase,
  scale as appearanceScale,
} from "./apparent-size-model"
import fc from "fast-check"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import {
  resolveCodeRole,
  type CodeRole,
  type CodeFontAnchor,
} from "../src/typography"
// Anchor identity is field identity; neither object key order nor the order
// in which missing sides are reported is part of the contract.
const sameAnchor = (a: CodeFontAnchor | undefined, b: CodeFontAnchor) =>
  !!a &&
  a.appearance?.metric === b.appearance?.metric &&
  a.appearance?.meanGlyphWidth === b.appearance?.meanGlyphWidth &&
  (
    [
      `family`,
      `weight`,
      `style`,
      `synthesis`,
      `resource`,
      `capHeight`,
      `unitsPerEm`,
      `xHeight`,
    ] as const
  ).every((key) => a[key] === b[key])
const arbitrary = fc.record({
  size: fc.oneof(
    fc.double({ min: 1, max: 200, noNaN: true }),
    fc.constantFrom(0, -0, -1, NaN, Infinity, -Infinity)
  ),
  sourceX: fc.double({ min: 100, max: 3000, noNaN: true }),
  sourceCap: fc.double({ min: 100, max: 3000, noNaN: true }),
  sourceUnits: fc.double({ min: 100, max: 3000, noNaN: true }),
  codeX: fc.double({ min: 100, max: 3000, noNaN: true }),
  codeCap: fc.double({ min: 100, max: 3000, noNaN: true }),
  codeUnits: fc.oneof(
    fc.double({ min: 100, max: 3000, noNaN: true }),
    fc.constantFrom(Number.MAX_VALUE, Number.MIN_VALUE)
  ),
  fault: fc.constantFrom(
    `none`,
    `source-missing`,
    `code-missing`,
    `both-missing`,
    `duplicate`,
    `weight`,
    `style`,
    `resource`,
    `zero-x`,
    `missing-width`,
    `invalid-width`,
    `nan-cap`,
    `infinite-units`
  ),
  italic: fc.boolean(),
  caseFold: fc.boolean(),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
function input(h: H) {
  const style = h.italic ? (`italic` as const) : (`normal` as const)
  const source: CodeFontAnchor = {
    family: `Source`,
    weight: 400,
    style,
    synthesis: h.italic ? `oblique` : `none`,
    resource: `sha256:source`,
    capHeight: h.sourceCap,
    unitsPerEm: h.sourceUnits,
    xHeight: h.sourceX,
    appearance: { metric: `latin-prose-ui-v1`, meanGlyphWidth: 500 },
  }
  const code: CodeFontAnchor = {
    family: `Code`,
    weight: 400,
    style,
    synthesis: h.italic ? `oblique` : `none`,
    resource: `sha256:code`,
    capHeight: h.codeCap,
    unitsPerEm: h.codeUnits,
    xHeight: h.codeX,
    appearance: { metric: `latin-prose-ui-v1`, meanGlyphWidth: 500 },
  }
  const fonts = [source, code]
  switch (h.fault) {
    case `source-missing`:
      fonts.splice(0, 1)
      break
    case `code-missing`:
      fonts.pop()
      break
    case `both-missing`:
      fonts.length = 0
      break
    case `duplicate`:
      fonts.push({ ...source, resource: `sha256:rival` })
      break
    case `weight`:
      source.weight = 700
      break
    case `style`:
      source.style = style === `normal` ? `italic` : `normal`
      break
    case `resource`:
      source.resource = ` `
      break
    case `missing-width`:
      source.appearance = undefined
      break
    case `invalid-width`:
      source.appearance!.meanGlyphWidth = 0
      break
    case `zero-x`:
      source.xHeight = 0
      break
    case `nan-cap`:
      code.capHeight = NaN
      break
    case `infinite-units`:
      code.unitsPerEm = Infinity
      break
  }
  return {
    request: {
      fontSize: h.size,
      source: { family: h.caseFold ? `SOURCE` : `Source`, weight: 400, style },
      code: { family: `Code`, weight: 400, style },
    },
    fonts,
  }
}
function witness(h: H): H {
  return {
    ...h,
    size: 16,
    sourceX: 414,
    sourceCap: 720,
    sourceUnits: 1000,
    codeX: 486,
    codeCap: 660,
    codeUnits: 1000,
    fault: `none`,
    italic: false,
    caseFold: false,
  }
}
const faults = [
  `none`,
  `source-missing`,
  `code-missing`,
  `both-missing`,
  `duplicate`,
  `weight`,
  `style`,
  `resource`,
  `zero-x`,
  `missing-width`,
  `invalid-width`,
  `nan-cap`,
  `infinite-units`,
] as const
const constructed = [
  {
    name: `overflow fallback`,
    enters: [`source-missing`],
    build: (h: H): H => ({
      ...witness(h),
      fault: `source-missing`,
      codeUnits: Number.MAX_VALUE,
      codeCap: 100,
    }),
  },
  {
    name: `overflow ready`,
    enters: [`none`],
    build: (h: H): H => ({ ...witness(h), codeUnits: Number.MAX_VALUE }),
  },
  {
    name: `underflow ready`,
    enters: [`none`],
    build: (h: H): H => ({ ...witness(h), codeUnits: Number.MIN_VALUE }),
  },
  ...faults.map((fault) => ({
    name: `premise ` + fault,
    enters: [fault],
    build: (h: H): H => ({ ...witness(h), fault }),
  })),
  {
    name: `invalid size`,
    enters: [`invalid-size`],
    build: (h: H): H => ({ ...witness(h), size: NaN }),
  },
  {
    name: `case and synthetic italic`,
    enters: [`italic`, `case-fold`],
    build: (h: H): H => ({ ...witness(h), italic: true, caseFold: true }),
  },
]
oracleProperty({
  id: `code-anchor-resolution`,
  owns: [`src/typography/code-roles.ts#resolveCodeRole`],
  law: {
    statement: `For every request, unique valid exact-face anchors conserve actual lowercase height and provenance; missing, ambiguous or invalid evidence returns structured unverified status without fabricated matching.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: actual lowercase matching, strict identity and structured missing evidence.`,
    limits: `Trusted outline premises for exact active resources; bounded positive geometry plus invalid/nonfinite controls, not browser resource discovery or variation interpolation.`,
  },
  histories: {
    arbitrary,
    runs: 100,
    fixedSeeds: [20261121],
    bases: 1,
    constructed,
    states: [...faults, `invalid-size`, `italic`, `case-fold`],
  },
  reached: (h) => [
    h.fault,
    ...(!Number.isFinite(h.size) || h.size <= 0 ? [`invalid-size`] : []),
    ...(h.italic ? [`italic`] : []),
    ...(h.caseFold ? [`case-fold`] : []),
  ],
  model: (h) => {
    const sizeValid = Number.isFinite(h.size) && h.size > 0
    const sourceMissing = [
      `source-missing`,
      `both-missing`,
      `duplicate`,
      `weight`,
      `style`,
      `resource`,
      `zero-x`,
      `missing-width`,
      `invalid-width`,
    ].includes(h.fault)
    const codeScale = appearanceScale({
      xHeight: h.codeX,
      unitsPerEm: h.codeUnits,
      appearance: { meanGlyphWidth: 500 },
    })
    const codeMissing =
      !Number.isFinite(codeScale) ||
      codeScale <= 0 ||
      [`code-missing`, `both-missing`, `nan-cap`, `infinite-units`].includes(
        h.fault
      )
    const x = appearanceLowercase(h.size, {
      xHeight: h.sourceX,
      unitsPerEm: h.sourceUnits,
      appearance: { meanGlyphWidth: 500 },
    })
    return {
      ready:
        sizeValid &&
        !sourceMissing &&
        !codeMissing &&
        Number.isFinite((x / h.codeX) * h.codeUnits) &&
        (x / h.codeX) * h.codeUnits > 0,
      sizeValid,
      sourceMissing,
      codeMissing,
      x,
      physical: (x / h.codeX) * h.codeUnits,
      reference: h.size,
    }
  },
  driver: (h, observe) => {
    try {
      const i = input(h)
      observe(`resolved`, {
        ok: true,
        result: resolveCodeRole(i.request, i.fonts),
      })
    } catch (error) {
      observe(`resolved`, { ok: false, error: String(error) })
    }
  },
  check: (_h, trace, m) => {
    const o = trace.find((i) => i.checkpoint === `resolved`)?.value as
      | { ok: boolean; result: CodeRole }
      | undefined
    const fail = (message: string) =>
      violation(`resolved`, message, `anchor resolution`)
    if (!o?.ok || !o.result) return fail(`resolution threw`)
    const r = o.result
    if (m.ready) {
      if (r.status !== `ready`) return fail(`valid outline evidence unverified`)
      const near = (a: number, b: number) =>
        Number.isFinite(a) &&
        Math.abs(a - b) <= Math.max(1, Math.abs(b)) * 1e-12
      if (
        !near(r.xHeight, m.x) ||
        !near(r.physicalFontSize, m.physical) ||
        !near(r.fontSize, m.reference) ||
        !sameAnchor(r.source, input(_h).fonts[0]) ||
        !sameAnchor(r.code, input(_h).fonts[1])
      )
        return fail(`lowercase conservation or provenance differs`)
    } else {
      if (r.status !== `unverified`)
        return fail(`unusable premise claimed ready`)
      if (
        r.physicalFontSize !== null &&
        (!Number.isFinite(r.physicalFontSize) || r.physicalFontSize <= 0)
      )
        return fail(`nonfinite unverified geometry`)
      if (!m.sizeValid && r.physicalFontSize !== null)
        return fail(`invalid size exposed physical geometry`)
      if (
        !Array.isArray(r.missing) ||
        r.fontSize !== (m.sizeValid ? _h.size : null) ||
        !r.reason ||
        JSON.stringify([...r.missing].sort()) !==
          JSON.stringify(
            m.sizeValid
              ? [
                  ...(m.sourceMissing ? [`source`] : []),
                  ...(m.codeMissing ? [`code`] : []),
                ].sort()
              : []
          )
      )
        return fail(`unverified result hides the missing premise`)
    }
    return pass
  },
  calibrations: [
    ...([`source`, `code`] as const).map((side) => ({
      name: `missing ${side} provenance`,
      law: `anchor resolution`,
      history: { constructed: `premise none` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((o) => ({
          ...o,
          value: {
            ...(o.value as object),
            result: {
              ...(o.value as { result: CodeRole }).result,
              [side]: undefined,
            },
          },
        })),
    })),
    {
      name: `missing side evidence absent`,
      law: `anchor resolution`,
      history: { constructed: `premise source-missing` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((o) => ({
          ...o,
          value: {
            ...(o.value as object),
            result: {
              ...(o.value as { result: CodeRole }).result,
              missing: undefined,
            },
          },
        })),
    },
    {
      name: `corrupt returned metric provenance`,
      law: `anchor resolution`,
      history: { constructed: `premise none` },
      corrupt: (trace) =>
        trace.map((o) => {
          const v = o.value as { ok: boolean; result: CodeRole }
          return {
            ...o,
            value: {
              ...v,
              result:
                v.result.status === `ready`
                  ? {
                      ...v.result,
                      source: {
                        ...v.result.source,
                        capHeight: v.result.source.capHeight + 1,
                      },
                    }
                  : v.result,
            },
          }
        }),
    },
    {
      name: `wrong scaling`,
      law: `anchor resolution`,
      history: { constructed: `premise none` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((o) => ({
          ...o,
          value: {
            ok: true,
            result: {
              ...(o.value as { result: CodeRole }).result,
              fontSize: 1,
            },
          },
        })),
    },
    {
      name: `missing face called ready`,
      law: `anchor resolution`,
      history: { constructed: `premise source-missing` },
      corrupt: (trace) =>
        trace.map((o) => ({
          ...o,
          value: { ok: true, result: { status: `ready`, fontSize: 16 } },
        })),
    },
  ],
})
