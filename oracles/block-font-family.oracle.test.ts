/**
 * Prepared families provide a block-layout metrics view without changing their
 * ordinary face, authored labels or normalized sizing. This owns the optional
 * build handoff from original bytes through ordinary and block artifacts.
 *
 * prepareStaticFontFamily(assets, {strategy:'experimental-upm-v1'})
 * // → one physical family plus symmetric CSS metrics views of the same resources
 * new Typography(options, {fonts, preparedSources:[result.binding]})
 * // → ordinary font selection and sizes; independently validated block metadata
 *
 * A layout context must not become another copy of a font. For every supported
 * supplied static family, block views reuse the ordinary final bytes, glyphs,
 * advances, shaping, hints and normalized measurements. Symmetry is explicit
 * CSS descriptor context on that same resource; registration aliases may differ.
 * For every returned group, original → final resource plus view context is
 * exact, and emitted binding metadata keeps authored labels and
 * ordinary typography intact. These reuse Kyle Mathews (GitHub KyleAMathews)'s
 * November23/29 source identity, once-only normalization and native confinement
 * decisions and November29 one-physical-resource requirement.
 *
 * The pure model reads supplied source hashes/table payloads and face slots.
 * Checks compare preserved payloads to original bytes and compare ordinary/block
 * measurements relationally; no generated CSS or production normalizer predicts
 * the answer. Twelve histories cross three real fonts, one/two real weights and
 * reversed order. Independent SFNT/FontKit observations receive the build output.
 * Named context and responsive reconstruction exercise metadata transport.
 *
 * Limits: valid static Latin normal400/700 WOFF2 fixtures; preparation/binding,
 * not browser selection, CSS fallback, loading, pixel paint or OS support.
 */
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { prepareStaticFontFamily } from "../src/typography/font-source-build"
import { Typography } from "../src/typography/typography"
import type { CodeFontAnchor } from "../src/typography/code-roles"
const require = createRequire(import.meta.url)
const codec = require(`wawoff2`) as {
  decompress(b: Uint8Array): Promise<Uint8Array>
}
// The codec exposes pooled WASM storage. Own each test decode before allowing
// another operation; this receiver does not use production's queue.
let decodeTail: Promise<unknown> = Promise.resolve()
function decode(bytes: Uint8Array): Promise<Buffer> {
  const result = decodeTail.then(async () =>
    Buffer.from(await codec.decompress(bytes))
  )
  decodeTail = result.then(
    () => undefined,
    () => undefined
  )
  return result
}
const fontkit = require(`fontkit`) as {
  create(b: Uint8Array): {
    familyName: string
    unitsPerEm: number
    postscriptName: string
    layout(s: string): {
      glyphs: { id: number }[]
      positions: {
        xAdvance: number
        yAdvance: number
        xOffset: number
        yOffset: number
      }[]
    }
  }
}
const hash = (b: Uint8Array) =>
  `sha256:${createHash(`sha256`).update(b).digest(`hex`)}`
const manifest = JSON.parse(
  readFileSync(path.resolve(`prototype/dist/manifest.json`), `utf8`)
) as {
  fonts: {
    id: string
    family: string
    faces: {
      weight: number
      file: string
      resource: string
      capHeight: number
      xHeight: number
      unitsPerEm: number
      appearance: CodeFontAnchor[`appearance`]
    }[]
  }[]
}
const supplied = await Promise.all(
  [`inter`, `josefin-sans`, `source-serif-4`].map(async (id) => {
    const f = manifest.fonts.find((f) => f.id === id)!
    const faces = []
    for (const face of f.faces.filter((f) => [400, 700].includes(f.weight))) {
      const bytes = readFileSync(path.resolve(`prototype/dist`, face.file)),
        decoded = await decode(bytes)
      faces.push({
        weight: face.weight,
        resource: face.resource,
        capHeight: face.capHeight,
        xHeight: face.xHeight,
        unitsPerEm: face.unitsPerEm,
        appearance: face.appearance,
        bytes: bytes.toString(`base64`),
        tables: tables(decoded),
        glyphs: shaping(decoded),
      })
    }
    return { ...f, faces }
  })
)
function tables(bytes: Buffer) {
  const r: Record<string, string> = {}
  for (let i = 0; i < bytes.readUInt16BE(4); i++) {
    const at = 12 + i * 16,
      tag = bytes.toString(`ascii`, at, at + 4),
      start = bytes.readUInt32BE(at + 8),
      length = bytes.readUInt32BE(at + 12)
    r[tag] = hash(bytes.subarray(start, start + length))
  }
  return r
}
function shaping(bytes: Buffer) {
  const f = fontkit.create(bytes),
    r = f.layout(`Agypqj office 0123`)
  return r.glyphs.map((g, i) => [
    g.id,
    r.positions[i].xAdvance,
    r.positions[i].yAdvance,
    r.positions[i].xOffset,
    r.positions[i].yOffset,
  ])
}
function sfnt(bytes: Buffer) {
  const result: Record<string, Buffer> = {}
  for (let i = 0; i < bytes.readUInt16BE(4); i++) {
    const d = 12 + 16 * i,
      o = bytes.readUInt32BE(d + 8),
      l = bytes.readUInt32BE(d + 12)
    result[bytes.toString(`ascii`, d, d + 4)] = bytes.subarray(o, o + l)
  }
  return result
}
const histories = supplied.flatMap((f) =>
  [false, true].flatMap((bold) =>
    [false, true].map((reverse) => ({
      family: f.family,
      faces: f.faces.filter((f) => bold || f.weight === 400),
      reverse,
    }))
  )
)
type FaceView = {
  resource: string
  actualResource: string
  sourceResource: string
  weight: number
  style: string
  family: string
  measurement: CodeFontAnchor
  tables: Record<string, string>
  glyphs: number[][]
  upm: number
  hhea: number[]
  typo: number[]
  win: number[]
  name: string
  postscript: string
  provenanceFamily: string
  provenancePostscript: string
  protectedFields: Record<string, string>
  retainedNames: string[]
  descriptors?: {
    ascentOverride?: number
    descentOverride?: number
    lineGapOverride?: number
    sizeAdjust?: number
  }
}
type BlockView = {
  status: string
  sourceFamily: string
  family?: string
  geometry?: string
  faces?: {
    source: {
      family: string
      resource: string
      weight: number
      style: string
      instance: string
    }
    resource: string
    measurement: CodeFontAnchor
    metrics?: { ascent: number; descent: number; lineGap: number }
  }[]
}
type Reading = {
  ready: boolean
  binding?: Record<string, unknown>
  blockReady: boolean
  ordinary?: FaceView[]
  blocks?: FaceView[]
  ordinaryKept?: boolean
  authoredKept?: boolean
  statusTransport?: (BlockView[] | undefined)[]
  blockBinding?: BlockView
  inputUnchanged?: boolean
  error?: string
}
function protectedFields(t: Record<string, Buffer>) {
  return Object.fromEntries(
    (
      [
        [`head`, 8, 12],
        [`hhea`, 4, 10],
        [`OS/2`, 68, 78],
      ] as const
    ).map(([tag, start, end]) => {
      const b = Buffer.from(t[tag])
      b.fill(0, start, end)
      return [tag, hash(b)]
    })
  )
}
function retainedNames(b: Buffer) {
  const result: string[] = [],
    count = b.readUInt16BE(2),
    storage = b.readUInt16BE(4),
    identity = new Set([1, 2, 3, 4, 6, 16, 17, 18, 20, 21, 22, 25])
  for (let i = 0; i < count; i++) {
    const r = 6 + 12 * i,
      id = b.readUInt16BE(r + 6),
      length = b.readUInt16BE(r + 8),
      offset = b.readUInt16BE(r + 10)
    if (!identity.has(id))
      result.push(
        b.subarray(r, r + 8).toString(`hex`) +
          `:` +
          b
            .subarray(storage + offset, storage + offset + length)
            .toString(`hex`)
      )
  }
  return result.sort()
}
async function view(face: unknown): Promise<FaceView> {
  const f = face as {
      asset: {
        bytes: Uint8Array
        resource: string
        family: string
        weight: number
        style: string
        descriptors?: FaceView[`descriptors`]
      }
      measurement: CodeFontAnchor
      provenance: {
        resource: string
        embeddedFamily: string
        postscriptName: string
      }
    },
    bytes = Buffer.from(f.asset.bytes),
    decoded = await decode(bytes),
    t = sfnt(decoded),
    font = fontkit.create(decoded)
  return {
    resource: f.asset.resource,
    actualResource: hash(bytes),
    sourceResource: f.provenance.resource,
    weight: f.asset.weight,
    style: f.asset.style,
    family: f.asset.family,
    measurement: f.measurement,
    tables: tables(decoded),
    glyphs: shaping(decoded),
    upm: font.unitsPerEm,
    hhea: [t.hhea.readInt16BE(4), t.hhea.readInt16BE(6), t.hhea.readInt16BE(8)],
    typo: [
      t[`OS/2`].readInt16BE(68),
      t[`OS/2`].readInt16BE(70),
      t[`OS/2`].readInt16BE(72),
    ],
    win: [t[`OS/2`].readUInt16BE(74), t[`OS/2`].readUInt16BE(76)],
    protectedFields: protectedFields(t),
    retainedNames: retainedNames(t.name),
    name: font.familyName,
    postscript: font.postscriptName,
    provenanceFamily: f.provenance.embeddedFamily,
    provenancePostscript: f.provenance.postscriptName,
    descriptors: f.asset.descriptors,
  }
}
const preserved = (tag: string) =>
  ![`head`, `hhea`, `OS/2`, `name`, `DSIG`].includes(tag)
const sizing = (m: CodeFontAnchor) => [
  m.capHeight,
  m.xHeight,
  m.unitsPerEm,
  m.appearance?.metric,
  m.appearance?.meanGlyphWidth,
]
oracleProperty({
  id: `prepared-block-family`,
  owns: [`src/typography/static-font-family.ts#prepareStaticFontFamily`],
  law: {
    statement: `For every supported supplied static family, block metrics views reuse the ordinary physical resource and normalized glyph data with explicit symmetric descriptor context, retain exact source identity and authored metadata, and leave ordinary font selection intact.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23/29: exact source, once-only normalization, native confinement and transparent binding; November29 no multiple copies of fonts.`,
    limits: `Valid three-family static normal400/700 fixture groups, both orders; binary/SSR handoff only, not browser/CSS/loading/paint certification.`,
  },
  histories: {
    enumerated: histories,
    states: [
      `single face`,
      `multiple faces`,
      `reverse order`,
      `context reconstruction`,
    ],
  },
  label: (h) =>
    `${h.family}/${h.faces.length}/${h.reverse ? `reverse` : `forward`}`,
  model: (h) => ({
    family: h.family,
    faces: h.faces
      .map((f) => ({
        weight: f.weight,
        resource: f.resource,
        tables: f.tables,
        glyphs: f.glyphs,
      }))
      .sort((a, b) => a.weight - b.weight),
  }),
  reached: (h, trace) => {
    const r = trace[0]?.value as Reading | undefined
    return [
      h.faces.length === 1 ? `single face` : `multiple faces`,
      ...(h.reverse ? [`reverse order`] : []),
      ...(r?.statusTransport?.length === 3 ? [`context reconstruction`] : []),
    ]
  },
  driver: async (h, observe) => {
    try {
      const assets = h.faces.map((f) => ({
        family: h.family,
        weight: f.weight,
        style: `normal` as const,
        instance: `static` as const,
        resource: f.resource,
        bytes: Buffer.from(f.bytes, `base64`),
      }))
      if (h.reverse) assets.reverse()
      const fingerprint = assets.map((a) => hash(a.bytes)).join(`,`),
        result = await prepareStaticFontFamily(assets, {
          strategy: `experimental-upm-v1`,
        })
      if (result.status !== `ready`) {
        observe(`prepared`, {
          ready: false,
          blockReady: false,
          error: result.reason,
        })
        return
      }
      const block = (
        result as unknown as {
          block?: { status: string; faces: unknown[]; binding: unknown }
        }
      ).block
      const fonts = h.faces.map((f) => ({
        family: h.family,
        weight: f.weight,
        style: `normal` as const,
        synthesis: `none` as const,
        resource: f.resource,
        capHeight: f.capHeight,
        xHeight: f.xHeight,
        unitsPerEm: f.unitsPerEm,
        appearance: f.appearance,
      }))
      const options = {
        bodyFontFamily: [h.family],
        headerFontFamily: [h.family],
        codeFontFamily: [h.family],
        baseFontSize: `18.5px` as const,
        contexts: { article: { baseFontSize: `20px` as const } },
        responsive: {
          breakpoints: [
            { minWidth: 640, options: { baseFontSize: `22px` as const } },
          ],
        },
      }
      const t = new Typography(options, {
          fonts,
          preparedSources: [result.binding],
        }),
        without = new Typography(options, {
          fonts,
          preparedSources: [
            { ...result.binding, block: undefined } as typeof result.binding,
          ],
        })
      const statuses = [t, t.context(`article`), t.atWidth(640)].map(
        (t) =>
          (t as unknown as { blockSourceStatus?: unknown }).blockSourceStatus
      )
      observe(`prepared`, {
        ready: true,
        blockReady: block?.status === `ready`,
        binding: result.binding,
        ordinary: await Promise.all(result.faces.map(view)),
        blocks:
          block?.status === `ready`
            ? await Promise.all(block.faces.map(view))
            : [],
        ordinaryKept: [t, t.context(`article`), t.atWidth(640)].every(
          (v, i) =>
            v.fontFamily() ===
              [without, without.context(`article`), without.atWidth(640)][
                i
              ].fontFamily() &&
            JSON.stringify(v.fontFace()) ===
              JSON.stringify(
                [without, without.context(`article`), without.atWidth(640)][
                  i
                ].fontFace()
              )
        ),
        authoredKept: t.options.bodyFontFamily[0] === h.family,
        statusTransport: statuses,
        blockBinding: block?.binding,
        inputUnchanged:
          fingerprint === assets.map((a) => hash(a.bytes)).join(`,`),
      })
    } catch (e) {
      observe(`prepared`, { ready: false, blockReady: false, error: String(e) })
    }
  },
  check: (_h, trace, expected) => {
    const r = trace[0]?.value as Reading | undefined,
      fail = (m: string) => violation(`prepared`, m, `block artifact handoff`)
    if (!r?.ready || r.error)
      return fail(`Ordinary preparation failed: ${r?.error}`)
    if (!r.blockReady || r.blocks?.length !== expected.faces.length)
      return fail(`Separate block artifacts are missing`)
    if (
      !r.ordinaryKept ||
      !r.authoredKept ||
      r.statusTransport?.length !== 3 ||
      !r.inputUnchanged
    )
      return fail(
        `Ordinary selection, authored names, context transport or caller bytes changed`
      )
    const groups = [
      r.blockBinding,
      r.binding?.block as BlockView | undefined,
      ...r.statusTransport!.map((view) =>
        view?.find((group) => group.sourceFamily === expected.family)
      ),
    ]
    for (const group of groups) {
      if (
        group?.status !== `ready` ||
        group.geometry !== `symmetric-block-v1` ||
        group.sourceFamily !== expected.family ||
        group.family !== r.blocks[0].family ||
        group.faces?.length !== r.blocks.length
      )
        return fail(
          `Portable block binding or reconstructed registration differs`
        )
      for (const face of group.faces) {
        const actual = r.blocks.find(
          (b) =>
            b.weight === face.source.weight && b.style === face.source.style
        )
        if (
          !actual ||
          face.resource !== actual.actualResource ||
          face.source.resource !== actual.sourceResource ||
          face.source.family !== expected.family ||
          face.source.instance !== `static` ||
          face.measurement.resource !== actual.actualResource ||
          face.measurement.family !== actual.family ||
          face.measurement.weight !== actual.weight ||
          face.measurement.style !== actual.style ||
          face.measurement.synthesis !== `none` ||
          JSON.stringify(sizing(face.measurement)) !==
            JSON.stringify(sizing(actual.measurement)) ||
          face.metrics!.ascent * 100 !== actual.descriptors?.ascentOverride ||
          face.metrics!.descent * 100 !== actual.descriptors?.descentOverride ||
          face.metrics?.lineGap !== actual.descriptors?.lineGapOverride
        )
          return fail(
            `Portable binding does not identify its final block bytes`
          )
      }
    }
    for (const source of expected.faces) {
      const n = r.ordinary!.find((f) => f.weight === source.weight)!,
        b = r.blocks.find((f) => f.weight === source.weight)
      if (!b || !n) return fail(`Missing real face`)
      if (
        n.sourceResource !== source.resource ||
        b.sourceResource !== n.resource ||
        b.resource !== b.actualResource ||
        n.resource !== n.actualResource ||
        b.family === n.family ||
        b.name !== n.name ||
        b.resource !== n.resource ||
        b.provenanceFamily !== n.name ||
        b.provenancePostscript !== n.postscript
      )
        return fail(`Resource lineage or private registration identity differs`)
      if (
        JSON.stringify(b.protectedFields) !==
          JSON.stringify(n.protectedFields) ||
        JSON.stringify(b.retainedNames) !== JSON.stringify(n.retainedNames)
      )
        return fail(`Protected source fields or license/name records changed`)
      if (
        b.upm !== n.upm ||
        JSON.stringify(sizing(b.measurement)) !==
          JSON.stringify(sizing(n.measurement)) ||
        b.measurement.resource !== b.resource
      )
        return fail(`Block face rescaled normalized glyphs`)
      const d = b.descriptors
      if (
        !d ||
        !Number.isFinite(d.ascentOverride) ||
        d.ascentOverride! <= 0 ||
        d.ascentOverride !== d.descentOverride ||
        d.lineGapOverride !== 0 ||
        (d.sizeAdjust !== undefined && d.sizeAdjust !== 1)
      )
        return fail(
          `Explicit symmetric metrics view is absent or rescales glyphs`
        )
      if (
        Object.entries(source.tables)
          .filter(([tag]) => preserved(tag))
          .some(
            ([tag, digest]) =>
              b.tables[tag] !== digest || n.tables[tag] !== digest
          ) ||
        JSON.stringify(b.glyphs) !== JSON.stringify(source.glyphs) ||
        JSON.stringify(n.glyphs) !== JSON.stringify(source.glyphs)
      )
        return fail(`Glyph/advance/shaping/hint payload changed`)
    }
    return pass
  },
  calibrations: [
    {
      name: `missing private block face`,
      law: `block artifact handoff`,
      history: { enumerated: 0 },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((e) => ({
          ...e,
          value: { ...(e.value as Reading), blockReady: false },
        })),
    },
  ],
})
