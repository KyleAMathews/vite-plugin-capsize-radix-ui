import { createRequire } from "node:module"
import { createHash } from "node:crypto"
import fs from "node:fs"
import { corpus } from "./apparent-size-model"
const require = createRequire(import.meta.url)
const codec = require(`wawoff2`) as {
  decompress(bytes: Uint8Array): Promise<Uint8Array>
}
const parser = require(`fontkit`) as {
  create(bytes: Uint8Array): {
    unitsPerEm: number
    numGlyphs: number
    hhea: { numberOfMetrics: number }
    capHeight: number
    postscriptName: string
    familyName: string
    getGlyph(id: number): { bbox: { minY: number; maxY: number } }
    layout(text: string): {
      glyphs: {
        bbox: { minX: number; maxX: number; minY: number; maxY: number }
      }[]
    }
  }
}
export const digest = (bytes: Uint8Array) =>
  `sha256:${createHash(`sha256`).update(bytes).digest(`hex`)}`
export function tables(bytes: Uint8Array) {
  const b = Buffer.from(bytes)
  const result: Record<string, Buffer> = {}
  for (let n = 0; n < b.readUInt16BE(4); n++) {
    const at = 12 + 16 * n
    const start = b.readUInt32BE(at + 8)
    result[b.toString(`ascii`, at, at + 4)] = b.subarray(
      start,
      start + b.readUInt32BE(at + 12)
    )
  }
  return result
}
export async function decode(bytes: Uint8Array) {
  return Buffer.from(
    Buffer.from(bytes).toString(`ascii`, 0, 4) === `wOF2`
      ? await codec.decompress(bytes)
      : bytes
  )
}
export function names(b: Buffer) {
  const strings = b.readUInt16BE(4)
  return Array.from({ length: b.readUInt16BE(2) }, (_, i) => {
    const at = 6 + i * 12
    const start = strings + b.readUInt16BE(at + 10)
    return {
      key: [0, 2, 4, 6].map((off) => b.readUInt16BE(at + off)).join(`:`),
      id: b.readUInt16BE(at + 6),
      bytes: b.subarray(start, start + b.readUInt16BE(at + 8)).toString(`hex`),
    }
  })
}
export function outlines(bytes: Uint8Array) {
  const font = parser.create(Buffer.from(bytes))
  const x = font.layout(`x`).glyphs[0].bbox
  const widths = [...corpus]
    .filter((c) => /[A-Za-z0-9]/.test(c))
    .map((c) => {
      const b = font.layout(c).glyphs[0].bbox
      return b.maxX - b.minX
    })
  const width = widths.reduce((a, b) => a + b, 0) / widths.length
  const xHeight = x.maxY - x.minY
  let above = 0,
    below = 0
  for (let id = 0; id < font.numGlyphs; id++) {
    const b = font.getGlyph(id).bbox
    if (Number.isFinite(b.maxY)) above = Math.max(above, b.maxY)
    if (Number.isFinite(b.minY)) below = Math.max(below, -b.minY)
  }
  // Same adopted weighted geometric mean, expressed as direct ratios.
  const correction =
    ((1118 * font.unitsPerEm) / (2048 * xHeight)) ** (5 / 8) *
    ((214949 * font.unitsPerEm) / (238 * 2048 * width)) ** (3 / 8)
  return {
    unitsPerEm: font.unitsPerEm,
    capHeight: font.capHeight,
    xHeight,
    /** Top of the `x` outline, font units: the x-height a font's `ex` should report. */
    xTop: x.maxY,
    width,
    correction,
    postscriptName: font.postscriptName,
    familyName: font.familyName,
    above,
    below,
  }
}
// Real face axes are generated as a finite product; each original file remains read-only.
export const sourceInputs = [`inter`, `josefin-sans`, `source-serif-4`].flatMap(
  (family) =>
    [400, 700].flatMap((weight) =>
      ([`normal`, `italic`] as const).map((style) => {
        const bytes = fs.readFileSync(
          `example/node_modules/@fontsource/${family}/files/${family}-latin-${weight}-${style}.woff2`
        )
        return {
          family,
          weight,
          style,
          resource: digest(bytes),
          instance: `static` as const,
          base64: bytes.toString(`base64`),
        }
      })
    )
)

export function sourceMetricCounts(bytes: Uint8Array) {
  const font = parser.create(Buffer.from(bytes))
  return { glyphs: font.numGlyphs, metrics: font.hhea.numberOfMetrics }
}
