/**
 * This oracle owns prepareNativeInputSource's derived static font artifact at
 * its returned build result. Original source identity and shaping data survive;
 * only internal line gaps and required checksum bookkeeping can differ.
 *
 * ```ts
 * prepareNativeInputSource(exactAsset, [exactAnchor])
 * // → isolated input face with unchanged outlines, advances and source provenance
 * // → original CSS-only usage remains available when assets/evidence are missing
 * ```
 * Enlarging ascenders can fix input clipping while enlarging native widths and
 * carets. Internal leading provides reserve without changing those metrics.
 * For every supported supplied static face, the derived bytes preserve every
 * non-leading field, retain the original exact-face anchor, and identify their
 * own resource deterministically; for every missing, mismatched or unsupported
 * premise, the result visibly remains unverified without replacing CSS-only use.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: optional protected
 * input asset under source preservation, authored geometry, measured paint and
 * visible missing-evidence laws. The ordinary compiler keeps original bytes.
 *
 * A pure model reads independently decoded source tables and exact anchors.
 * Generated histories vary real faces, weights, source containers and invalid
 * evidence. The driver calls the public build entry, captures errors and source
 * mutation, and exposes plain byte arrays. Comparison admits any nondecreasing
 * representable line gaps that cover the measured glyph envelope; it does not
 * prescribe a fixed reserve or copy production's patch arithmetic. Every other
 * byte and table checksum is checked, including the global SFNT checksum.
 * Overlapping builds of different faces must match their serial artifacts;
 * a decoder's pooled memory may not become a cross-source dependency.
 *
 * This artifact boundary establishes neither browser paint nor runtime alias
 * binding. Static TrueType demo sources and finite fault cases are covered;
 * CFF receiving, variable/collection instances, all scripts and OSes are not
 * certified. A ready artifact is not verified native paint. Browser receiving
 * separately owns leading, frames, normalization, caret and editing behavior.
 */
import fc from "fast-check"
import { beforeAll } from "vitest"
import postcss from "postcss"
import { isDeepStrictEqual } from "node:util"
import { createHash } from "node:crypto"
import fs from "node:fs"
import { createRequire } from "node:module"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import * as entry from "../src/typography/font-source-build"
import type { FontSourceAsset } from "../src/typography/font-source-build"
import type { CodeFontAnchor } from "../src/typography/code-roles"
import { codeAnchors } from "./code-font-inputs"

const require = createRequire(import.meta.url)
const { decompress } = require(`wawoff2`) as {
  decompress(b: Uint8Array): Promise<Uint8Array>
}
const fontkit = require(`fontkit`) as {
  create(b: Uint8Array): {
    unitsPerEm: number
    numGlyphs: number
    getGlyph(i: number): { bbox: { minY: number; maxY: number } }
  }
}
type CssValue = {
  type: string
  value?: string
  name?: string
  children?: CssValue[]
}
const cssTree = createRequire(require.resolve(`stylelint`))(`css-tree`) as {
  parse(value: string, options: { context: string }): unknown
  toPlainObject(ast: unknown): CssValue
  lexer: {
    matchAtruleDescriptor(
      rule: string,
      prop: string,
      value: string
    ): { matched: unknown }
  }
  ident: { decode(value: string): string }
}
// The CSS grammar parser decodes strings/URLs independently of the emitter.
// Quotes and Unicode-range hex spelling are serialization choices, not laws.
function descriptorValue(_prop: string, value: string): string {
  const token = (n: CssValue): unknown => {
    if (n.type === `String` || n.type === `Identifier`) {
      const v = n.type === `String` ? n.value! : cssTree.ident.decode(n.name!)
      return [`word`, v.toLowerCase()]
    }
    if (n.type === `Url`) return [`url`, n.value]
    if (n.type === `Number`) return [`number`, Number(n.value)]
    if (n.type === `UnicodeRange`) {
      const [start, end = start] = n.value!.slice(2).split(`-`)
      return [
        `range`,
        parseInt(start.replace(/\?/g, `0`), 16),
        parseInt(end.replace(/\?/g, `f`), 16),
      ]
    }
    return [n.type, n.name?.toLowerCase(), n.value, n.children?.map(token)]
  }
  return JSON.stringify(
    cssTree
      .toPlainObject(cssTree.parse(value, { context: `value` }))
      .children!.map(token)
  )
}
// Independent module instances must not each believe they own a shared decoder.
type CompilerCopy = {
  prepareNativeInputSource: (
    asset: FontSourceAsset,
    evidence: readonly CodeFontAnchor[]
  ) => Promise<Result>
}
const compilerCopies: Promise<CompilerCopy[]> = Promise.all([
  import(
    `../src/typography/native-input-source.ts?compiler-copy=one` as string
  ),
  import(
    `../src/typography/native-input-source.ts?compiler-copy=two` as string
  ),
])
const families = [`josefin-sans`, `epilogue`, `merriweather`, `inter`] as const
const faults = [
  `none`,
  `missing-bytes`,
  `wrong-hash`,
  `no-anchor`,
  `duplicate-anchor`,
  `wrong-weight`,
  `wrong-resource`,
  `synthesis`,
  `variable`,
  `collection`,
  `broken-container`,
  `broken-woff2`,
  `prior-leading`,
  `bad-anchor`,
  `overlap`,
] as const
const arbitrary = fc.record({
  family: fc.constantFrom(...families),
  weight: fc.constantFrom(400, 700),
  sfnt: fc.boolean(),
  fault: fc.constantFrom(...faults),
  italic: fc.boolean(),
  display: fc.constantFrom(
    `absent` as const,
    `auto` as const,
    `block` as const,
    `swap` as const,
    `fallback` as const,
    `optional` as const
  ),
  subset: fc.boolean(),
  rangeStart: fc.integer({ min: 0, max: 200 }),
  rangeWidth: fc.integer({ min: 0, max: 1000 }),
  overlap: fc.constantFrom(
    `hhea-ascent` as const,
    `hhea-win` as const,
    `shaping` as const
  ),
})
type H = {
  family: (typeof families)[number]
  weight: number
  sfnt: boolean
  fault: (typeof faults)[number]
  italic: boolean
  display: `absent` | `auto` | `block` | `swap` | `fallback` | `optional`
  subset: boolean
  rangeStart: number
  rangeWidth: number
  overlap: `hhea-ascent` | `hhea-win` | `shaping`
}
const hash = (b: Uint8Array) =>
  `sha256:${createHash(`sha256`).update(b).digest(`hex`)}`
function directory(bytes: Uint8Array) {
  const b = Buffer.from(bytes)
  return Array.from({ length: b.readUInt16BE(4) }, (_, i) => {
    const at = 12 + i * 16
    return {
      tag: b.toString(`ascii`, at, at + 4),
      directory: at,
      offset: b.readUInt32BE(at + 8),
      length: b.readUInt32BE(at + 12),
    }
  })
}
function checksum(bytes: Uint8Array) {
  let total = 0
  for (let i = 0; i < bytes.length; i++)
    total = (total + bytes[i] * 2 ** (24 - 8 * (i % 4))) >>> 0
  return total
}
const sources = new Map<
  string,
  {
    woff2: Buffer
    sfnt: Buffer
    anchor: CodeFontAnchor
    above: number
    below: number
  }
>()
beforeAll(async () => {
  for (const family of families)
    for (const weight of [400, 700]) {
      const woff2 = fs.readFileSync(
        `prototype/dist/assets/${family}-${weight}-normal.woff2`
      )
      const sfnt = Buffer.from(await decompress(woff2))
      const anchor = codeAnchors.find(
        (a) =>
          a.family === family && a.weight === weight && a.style === `normal`
      )!
      const font = fontkit.create(woff2)
      let above = 0,
        below = 0
      for (let i = 0; i < font.numGlyphs; i++) {
        const b = font.getGlyph(i).bbox
        if (Number.isFinite(b.maxY)) above = Math.max(above, b.maxY)
        if (Number.isFinite(b.minY)) below = Math.max(below, -b.minY)
      }
      sources.set(`${family}-${weight}`, { woff2, sfnt, anchor, above, below })
    }
})
function input(h: H) {
  const s = sources.get(`${h.family}-${h.weight}`)!
  const bytes =
    h.fault === `broken-container`
      ? Buffer.from(`invalid font`)
      : h.fault === `broken-woff2`
        ? Buffer.from(`wOF2bad`)
        : Buffer.from(h.sfnt || h.fault === `overlap` ? s.sfnt : s.woff2)
  if (h.fault === `overlap`) {
    const entries = directory(bytes),
      os2 = entries.find((t) => t.tag === `OS/2`)!
    const target = entries.find(
      (t) => t.tag === (h.overlap === `shaping` ? `GDEF` : `hhea`)
    )!
    bytes.writeUInt32BE(
      os2.offset +
        (h.overlap === `shaping` ? 72 : h.overlap === `hhea-win` ? 66 : 60),
      target.directory + 8
    )
    if (h.overlap === `shaping`) bytes.writeUInt32BE(2, target.directory + 12)
    const head = entries.find((t) => t.tag === `head`)!
    bytes.writeUInt32BE(0, head.offset + 8)
    for (const t of directory(bytes))
      bytes.writeUInt32BE(
        checksum(bytes.subarray(t.offset, t.offset + t.length)),
        t.directory + 4
      )
    bytes.writeUInt32BE((0xb1b0afba - checksum(bytes)) >>> 0, head.offset + 8)
  }
  const resource = hash(bytes)
  const asset: FontSourceAsset = {
    family: h.family,
    weight: h.weight,
    style: h.italic ? `italic` : `normal`,
    descriptors: {
      ...(h.display === `absent` ? {} : { display: h.display }),
      ...(h.subset
        ? {
            unicodeRanges: [
              { start: h.rangeStart, end: h.rangeStart + h.rangeWidth },
            ],
          }
        : {}),
    },
    resource,
    bytes,
    instance: `static`,
  }
  const anchors = [{ ...s.anchor, style: asset.style, resource }]
  switch (h.fault) {
    case `missing-bytes`:
      delete asset.bytes
      break
    case `wrong-hash`:
      asset.resource = `sha256:wrong`
      break
    case `no-anchor`:
      anchors.length = 0
      break
    case `duplicate-anchor`:
      anchors.push({ ...anchors[0] })
      break
    case `wrong-weight`:
      anchors[0].weight = h.weight === 400 ? 700 : 400
      break
    case `wrong-resource`:
      anchors[0].resource = `sha256:other`
      break
    case `synthesis`:
      anchors[0].synthesis = `oblique`
      break
    case `variable`:
      asset.instance = `variable`
      break
    case `collection`:
      asset.instance = `collection`
      break
    case `prior-leading`:
      asset.descriptors = { lineGapOverride: 0 }
      break
    case `bad-anchor`:
      anchors[0].xHeight = Number.NaN
      break
  }
  return { asset, anchors }
}
type Result = {
  status: string
  format?: string
  reason?: string
  requested?: unknown
  family?: string
  resource?: string
  bytes?: Uint8Array
  css?: string
  provenance?: unknown
  measurement?: CodeFontAnchor
  envelope?: { above: number; below: number; unitsPerEm: number }
}
type Reading = {
  independent?: boolean
  concurrent?: Reading[`first`]
  otherSerial?: Reading[`first`]
  otherConcurrent?: Reading[`first`]
  first?: Omit<Result, `bytes`> & { bytes?: number[] }
  repeated?: Omit<Result, `bytes`> & { bytes?: number[] }
  immutable: boolean
  error?: string
  available: boolean
}
const constructed = faults.map((fault) => ({
  name: `source ${fault}`,
  enters: [fault],
  build: (h: H): H => ({ ...h, fault }),
}))
const histories = {
  arbitrary,
  runs: 25,
  fixedSeeds: [20261123],
  bases: 1,
  states: [
    ...faults,
    `woff2`,
    `sfnt`,
    `italic`,
    `descriptors`,
    ...families.map((f) => `family-${f}`),
  ],
  constructed: [
    ...constructed,
    ...families.flatMap((family) =>
      [400, 700].flatMap((weight) =>
        [false, true].map((sfnt) => ({
          name: `${family}-${weight}-${sfnt ? `sfnt` : `woff2`}`,
          enters: [`none`, `family-${family}`, sfnt ? `sfnt` : `woff2`],
          build: (h: H): H => ({ ...h, family, weight, sfnt, fault: `none` }),
        }))
      )
    ),
    {
      name: `declared italic face`,
      enters: [`none`, `italic`],
      build: (h: H): H => ({ ...h, fault: `none`, italic: true }),
    },
    {
      name: `source descriptors`,
      enters: [`none`, `descriptors`],
      build: (h: H): H => ({
        ...h,
        fault: `none`,
        display: `swap`,
        subset: true,
      }),
    },
    ...([`hhea-ascent`, `hhea-win`, `shaping`] as const).map((overlap) => ({
      name: `overlap ${overlap}`,
      enters: [`overlap`],
      build: (h: H): H => ({
        ...h,
        fault: `overlap`,
        overlap,
        family: overlap === `shaping` ? `josefin-sans` : `epilogue`,
        sfnt: true,
        weight: 400,
      }),
    })),
    {
      name: `compressed source`,
      enters: [`none`, `woff2`],
      build: (h: H): H => ({ ...h, fault: `none`, sfnt: false }),
    },
    {
      name: `decoded source`,
      enters: [`none`, `sfnt`],
      build: (h: H): H => ({ ...h, fault: `none`, sfnt: true }),
    },
  ],
}
for (const law of [`source preservation`, `visible evidence`] as const)
  oracleProperty({
    id: `native-input-source-${law.replace(/ /g, `-`)}`,
    owns: [`src/typography/native-input-source.ts`],
    law: {
      statement:
        law === `source preservation`
          ? `For every supplied supported exact static face, the input asset preserves non-leading font data, source identity and measurements, supplies deterministic derived identity and nondecreasing glyph-envelope reserve, without modifying the source.`
          : `For every missing, mismatched or unsupported asset premise, compilation returns a structured unverified result without face CSS or automatic theme changes.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: approved four protected-input asset laws.`,
      limits: `Four normal-outline static TrueType sources at400/700 with declared normal/italic face metadata, display/subset descriptors, WOFF2/SFNT input and finite structural/evidence faults. True italic outline receiving is not certified. Artifact identity/byte integrity only; browser paint and runtime family selection remain separate.`,
    },
    histories,
    model: (h: H) => {
      const s = sources.get(`${h.family}-${h.weight}`)!
      return {
        ready: h.fault === `none`,
        original: Array.from(s.sfnt),
        above: s.above,
        below: s.below,
        anchor: {
          ...s.anchor,
          style: h.italic ? `italic` : `normal`,
          resource: hash(h.sfnt ? s.sfnt : s.woff2),
        },
        requested: (({ family, weight, style, resource, instance }) => ({
          family,
          weight,
          style,
          resource,
          instance,
        }))(input(h).asset),
        format: s.sfnt.readUInt32BE(0) === 0x4f54544f ? `opentype` : `truetype`,
      }
    },
    reached: (h) => [
      h.fault,
      ...(h.fault === `none`
        ? [
            h.sfnt ? `sfnt` : `woff2`,
            `family-${h.family}`,
            ...(h.italic ? [`italic`] : []),
            ...(h.display !== `absent` && h.subset ? [`descriptors`] : []),
          ]
        : []),
    ],
    driver: async (h, observe) => {
      const { asset, anchors } = input(h)
      const snapshot = () =>
        structuredClone({
          asset: {
            ...asset,
            bytes: asset.bytes ? Array.from(asset.bytes) : undefined,
          },
          anchors,
        })
      const before = snapshot()
      const prepare = Reflect.get(entry, `prepareNativeInputSource`) as
        | undefined
        | ((
            a: FontSourceAsset,
            b: readonly CodeFontAnchor[]
          ) => Promise<Result>)
      const o: Reading = {
        available: typeof prepare === `function`,
        immutable: true,
      }
      try {
        if (prepare) {
          const serialize = (v: Result) =>
            ({
              ...v,
              ...(v.bytes ? { bytes: Array.from(v.bytes) } : {}),
            }) as Reading[`first`]
          o.first = serialize(await prepare(asset, anchors))
          o.repeated = serialize(await prepare(asset, anchors))
          const other = input({
            ...h,
            family:
              families[(families.indexOf(h.family) + 1) % families.length],
            weight: h.weight === 400 ? 700 : 400,
            sfnt: false,
            fault: `none`,
          })
          o.otherSerial = serialize(await prepare(other.asset, other.anchors))
          const [copyA, copyB] = await compilerCopies
          o.independent =
            copyA.prepareNativeInputSource !== copyB.prepareNativeInputSource
          const [same, different] = await Promise.all([
            copyA.prepareNativeInputSource(asset, anchors),
            copyB.prepareNativeInputSource(other.asset, other.anchors),
          ])
          o.concurrent = serialize(same)
          o.otherConcurrent = serialize(different)
          o.immutable = isDeepStrictEqual(before, snapshot())
        }
      } catch (error) {
        o.error = String(error)
      }
      observe(`artifact`, o)
    },
    check: (h, trace, m) => {
      const o = trace[0].value as Reading,
        r = o.first
      const fail = (s: string) => violation(`artifact`, s, law)
      if (o.error) return fail(`runtime: ${o.error}`)
      if (!o.available || !r)
        return fail(`protected-input build entry unavailable`)
      if (!o.immutable) return fail(`source input mutated`)
      if (
        law === `source preservation` &&
        (o.independent !== true ||
          !isDeepStrictEqual(o.first, o.concurrent) ||
          !isDeepStrictEqual(o.otherSerial, o.otherConcurrent) ||
          o.otherSerial?.status !== `ready`)
      )
        return fail(`concurrent compilation changed source artifacts`)
      if (!m.ready) {
        if (law === `source preservation`) return pass
        return r.status === `unverified` &&
          !r.css &&
          typeof r.reason === `string` &&
          r.reason.length > 0 &&
          isDeepStrictEqual(r.requested, m.requested)
          ? pass
          : fail(`missing or misleading unsupported-source evidence`)
      }
      if (r.status !== `ready`)
        return fail(`supported source was not prepared: ${r.reason}`)
      if (law === `visible evidence`) return pass
      if (!o.immutable) return fail(`source bytes mutated`)
      if (JSON.stringify(r) !== JSON.stringify(o.repeated))
        return fail(`artifact identity depends on invocation`)
      if (!r.bytes || !r.family || !r.css) return fail(`artifact is incomplete`)
      const b = Buffer.from(r.bytes),
        original = Buffer.from(m.original),
        entries = directory(original)
      const allowed = new Set<number>(),
        permit = (at: number, n: number) => {
          for (let i = 0; i < n; i++) allowed.add(at + i)
        }
      for (const t of entries) {
        if ([`head`, `hhea`, `OS/2`].includes(t.tag)) permit(t.directory + 4, 4)
        if (t.tag === `head`) permit(t.offset + 8, 4)
        if (t.tag === `hhea`) permit(t.offset + 8, 2)
        if (t.tag === `OS/2`) permit(t.offset + 72, 2)
      }
      if (b.length !== original.length)
        return fail(`source table layout changed`)
      for (let i = 0; i < b.length; i++)
        if (!allowed.has(i) && b[i] !== original[i])
          return fail(`non-leading byte changed at ${i}`)
      for (const [tag, a, d, g] of [
        [`hhea`, 4, 6, 8],
        [`OS/2`, 68, 70, 72],
      ] as const) {
        const t = entries.find((t) => t.tag === tag)!,
          above = b.readInt16BE(t.offset + a),
          below = -b.readInt16BE(t.offset + d),
          gap = b.readInt16BE(t.offset + g)
        if (
          gap < original.readInt16BE(t.offset + g) ||
          above + gap / 2 < m.above ||
          below + gap / 2 < m.below
        )
          return fail(`${tag} reserve does not contain measured glyphs`)
      }
      if (checksum(b) !== 0xb1b0afba) return fail(`global checksum invalid`)
      for (const t of directory(b)) {
        const bytes = Buffer.from(b.subarray(t.offset, t.offset + t.length))
        if (t.tag === `head`) bytes.fill(0, 8, 12)
        if (checksum(bytes) !== b.readUInt32BE(t.directory + 4))
          return fail(`${t.tag} checksum invalid`)
      }
      if (r.resource !== hash(b))
        return fail(`derived resource does not identify returned bytes`)
      if (JSON.stringify(r.measurement) !== JSON.stringify(m.anchor))
        return fail(`original exact anchor lost`)
      const expected = {
        family: h.family,
        weight: h.weight,
        style: h.italic ? `italic` : `normal`,
        resource: m.anchor.resource,
        instance: `static`,
      }
      if (JSON.stringify(r.provenance) !== JSON.stringify(expected))
        return fail(`source provenance lost`)
      if (
        r.envelope?.above !== m.above ||
        r.envelope?.below !== m.below ||
        r.envelope?.unitsPerEm !== m.anchor.unitsPerEm
      )
        return fail(`measured envelope differs`)
      if (
        /size-adjust\s*:|ascent-override\s*:|descent-override\s*:|line-gap-override\s*:|font-size\s*:|line-height\s*:/.test(
          r.css
        )
      )
        return fail(`input asset changes authored sizing or overrides reserve`)
      const css = postcss.parse(r.css)
      if (
        css.nodes.length !== 1 ||
        css.nodes[0].type !== `atrule` ||
        css.nodes[0].name.toLowerCase() !== `font-face` ||
        css.nodes[0].params.trim() !== ``
      )
        return fail(`unexpected stylesheet content`)
      const fields = new Map<string, string>()
      for (const node of css.nodes[0].nodes ?? []) {
        if (node.type !== `decl` || node.important)
          return fail(`invalid face descriptor`)
        const prop = node.prop.toLowerCase()
        if (
          !cssTree.lexer.matchAtruleDescriptor(`font-face`, prop, node.value)
            .matched
        )
          return fail(`invalid face descriptor value`)
        fields.set(prop, descriptorValue(prop, node.value))
      }
      const expectedFields = new Map([
        [`font-family`, JSON.stringify(r.family)],
        [
          `src`,
          `url("data:font/${m.format === `opentype` ? `otf` : `ttf`};base64,${b.toString(`base64`)}") format("${m.format}")`,
        ],
        [`font-weight`, String(h.weight)],
        [`font-style`, h.italic ? `italic` : `normal`],
      ])
      if (h.display !== `absent`) expectedFields.set(`font-display`, h.display)
      if (h.subset)
        expectedFields.set(
          `unicode-range`,
          `U+${h.rangeStart.toString(16)}-${(h.rangeStart + h.rangeWidth).toString(16)}`
        )
      const canonicalExpected = new Map(
        [...expectedFields].map(([prop, value]) => [
          prop,
          descriptorValue(prop, value),
        ])
      )
      if (
        r.format !== m.format ||
        !isDeepStrictEqual(fields, canonicalExpected)
      )
        return fail(`emitted face descriptors differ from source`)
      return pass
    },
    calibrations: [
      ...(law === `source preservation`
        ? [
            {
              name: `mixed concurrent source`,
              law,
              history: { constructed: `compressed source` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((e) => {
                  const o = e.value as Reading
                  return {
                    ...e,
                    value: {
                      ...o,
                      concurrent: { ...o.concurrent, resource: `sha256:other` },
                    },
                  }
                }),
            },
          ]
        : []),

      ...(law === `source preservation`
        ? [`prelude`, `important`].map((kind) => ({
            name: `invalid CSS ${kind}`,
            law,
            history: { constructed: `source descriptors` },
            corrupt: (trace: readonly Observation[]) =>
              trace.map((e) => {
                const o = e.value as Reading
                return {
                  ...e,
                  value: {
                    ...o,
                    first: {
                      ...o.first,
                      css:
                        kind === `prelude`
                          ? o.first!.css!.replace(
                              `@font-face {`,
                              `@font-face invalid {`
                            )
                          : o.first!.css!.replace(
                              /(font-weight:[^;]+);/,
                              `$1 !important;`
                            ),
                    },
                  },
                }
              }),
          }))
        : []),

      ...(law === `source preservation`
        ? [
            `weight`,
            `style`,
            `format`,
            `display`,
            `range`,
            `reported-format`,
          ].map((kind) => ({
            name: `wrong ${kind}`,
            law,
            history: { constructed: `source descriptors` },
            corrupt: (trace: readonly Observation[]) =>
              trace.map((e) => {
                const o = e.value as Reading
                return {
                  ...e,
                  value: {
                    ...o,
                    first: {
                      ...o.first,
                      ...(kind === `reported-format`
                        ? { format: `wrong` }
                        : {
                            css: o.first!.css!.replace(
                              kind === `weight`
                                ? /font-weight:[^;]+;/
                                : kind === `style`
                                  ? /font-style:[^;]+;/
                                  : kind === `format`
                                    ? /format\("[^"]+"\)/
                                    : kind === `display`
                                      ? /font-display:[^;]+;/
                                      : /unicode-range:[^;]+;/,
                              kind === `weight`
                                ? `font-weight:0;`
                                : kind === `style`
                                  ? `font-style:oblique;`
                                  : kind === `format`
                                    ? `format("woff2")`
                                    : kind === `display`
                                      ? `font-display:optional;`
                                      : `unicode-range:U+10FFFF;`
                            ),
                          }),
                    },
                  },
                }
              }),
          }))
        : [
            {
              name: `lost requested identity`,
              law,
              history: { constructed: `source missing-bytes` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((e) => ({
                  ...e,
                  value: {
                    ...(e.value as Reading),
                    first: { ...(e.value as Reading).first, requested: {} },
                  },
                })),
            },
            {
              name: `mutated rejected input`,
              law,
              history: { constructed: `source missing-bytes` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((e) => ({
                  ...e,
                  value: { ...(e.value as Reading), immutable: false },
                })),
            },
          ]),

      {
        name: `corrupt ${law}`,
        law,
        history: {
          constructed:
            law === `source preservation`
              ? `decoded source`
              : `source missing-bytes`,
        },
        corrupt: (trace: readonly Observation[]) =>
          trace.map((e) => ({
            ...e,
            value: {
              ...(e.value as Reading),
              first: {
                ...(e.value as Reading).first,
                ...(law === `source preservation`
                  ? { resource: `sha256:wrong` }
                  : { css: `@font-face{}` }),
              },
            },
          })),
      },
    ],
  })
