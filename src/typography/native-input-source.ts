import { createHash } from "node:crypto"
import type { FontSourceAsset } from "./font-source-build"
import type { CodeFontAnchor, VerticalMetrics } from "./code-roles"
import { ownedWoff2 } from "./woff2-owned"

type SourceIdentity = Pick<
  FontSourceAsset,
  `family` | `weight` | `style` | `resource` | `instance`
>
export type NativeInputSourceResult =
  | {
      status: `ready`
      /** This face is unscaled: retain the original theme's physical font size. */
      family: string
      resource: string
      bytes: Uint8Array
      format: `truetype` | `opentype`
      css: string
      provenance: SourceIdentity
      /** Original source measurements, never relabelled as measurements of the alias. */
      measurement: CodeFontAnchor
      envelope: { above: number; below: number; unitsPerEm: number }
      /** The prepared bytes' vertical metrics, read back after writing the gaps. */
      vertical: VerticalMetrics
    }
  | {
      status: `unverified`
      css: ``
      reason: string
      requested: SourceIdentity
    }
const digest = (bytes: Uint8Array | string) =>
  `sha256:${createHash(`sha256`).update(bytes).digest(`hex`)}`

function tables(bytes: Buffer) {
  if (
    bytes.length < 12 ||
    ![0x00010000, 0x4f54544f].includes(bytes.readUInt32BE(0))
  )
    throw Error(`A static TrueType or OpenType face is required`)
  const count = bytes.readUInt16BE(4),
    end = 12 + 16 * count
  if (!count || end > bytes.length) throw Error(`Incomplete font directory`)
  const entries = new Map<
    string,
    { directory: number; offset: number; length: number }
  >()
  for (let i = 0; i < count; i++) {
    const at = 12 + 16 * i,
      tag = bytes.toString(`ascii`, at, at + 4)
    const offset = bytes.readUInt32BE(at + 8),
      length = bytes.readUInt32BE(at + 12)
    if (entries.has(tag) || offset < end || offset + length > bytes.length)
      throw Error(`Invalid font table ${tag}`)
    entries.set(tag, { directory: at, offset, length })
  }
  const occupied = [...entries.values()]
    .filter((t) => t.length > 0)
    .sort((a, b) => a.offset - b.offset)
  for (let i = 1; i < occupied.length; i++)
    if (occupied[i].offset < occupied[i - 1].offset + occupied[i - 1].length)
      throw Error(`Overlapping font tables cannot be prepared safely`)
  return entries
}
function checksum(bytes: Uint8Array) {
  let sum = 0
  for (let at = 0; at < bytes.length; at += 4)
    sum =
      (sum +
        (bytes[at] || 0) * 0x1000000 +
        (bytes[at + 1] || 0) * 0x10000 +
        (bytes[at + 2] || 0) * 0x100 +
        (bytes[at + 3] || 0)) >>>
      0
  return sum
}

/**
 * Prepare an unscaled, isolated face for native text inputs. Only internal line
 * gaps and checksum bookkeeping change. Ready describes an artifact, not tested
 * browser paint or runtime binding. Ordinary prose must keep the original face.
 * Supplied anchors remain trusted measurements. Parsing checks x/U consistency;
 * it does not authenticate cap height against potentially different table metrics.
 */
export async function prepareNativeInputSource(
  asset: FontSourceAsset,
  evidence: readonly CodeFontAnchor[]
): Promise<NativeInputSourceResult> {
  const requested: SourceIdentity = {
    family: asset.family,
    weight: asset.weight,
    style: asset.style,
    resource: asset.resource,
    instance: asset.instance,
  }
  const unverified = (reason: string): NativeInputSourceResult => ({
    status: `unverified`,
    css: ``,
    reason,
    requested,
  })
  if (asset.instance !== `static`)
    return unverified(`One exact static face is required`)
  if (
    !asset.family.trim() ||
    !Number.isFinite(asset.weight) ||
    asset.weight < 1 ||
    asset.weight > 1000
  )
    return unverified(
      `A named face and finite weight from 1 to 1000 are required`
    )
  if (!asset.bytes?.length) return unverified(`Source bytes are missing`)
  if (digest(asset.bytes) !== asset.resource)
    return unverified(`Source bytes do not match the requested resource`)
  const matches = evidence.filter(
    (f) =>
      f.family.toLowerCase() === asset.family.toLowerCase() &&
      f.weight === asset.weight &&
      f.style === asset.style &&
      f.resource === asset.resource
  )
  if (matches.length !== 1)
    return unverified(`One exact source/face measurement is required`)
  const face = matches[0]
  if (
    face.synthesis !== `none` ||
    ![face.capHeight, face.xHeight, face.unitsPerEm].every(
      (n) => Number.isFinite(n) && n > 0
    )
  )
    return unverified(
      `Positive finite static outline measurements without synthesis are required`
    )
  const descriptors = asset.descriptors ?? {}
  if (descriptors.sizeAdjust !== undefined && descriptors.sizeAdjust !== 1)
    return unverified(
      `A pre-adjusted source needs explicit measurement composition`
    )
  if (
    [
      descriptors.ascentOverride,
      descriptors.descentOverride,
      descriptors.lineGapOverride,
    ].some((v) => v !== undefined)
  )
    return unverified(
      `Source metric overrides need separate protective-envelope composition`
    )
  const ranges = descriptors.unicodeRanges
  if (
    ranges &&
    (!ranges.length ||
      !ranges.every(
        (r) =>
          Number.isInteger(r.start) &&
          Number.isInteger(r.end) &&
          r.start >= 0 &&
          r.end <= 0x10ffff &&
          r.start <= r.end
      ))
  )
    return unverified(
      `Source Unicode ranges must be nonempty ordered scalar ranges`
    )
  try {
    // Keep parsers in the optional Node build path. Dynamic imports work in
    // both ESM and CommonJS output without bundling a relative WASM loader.
    const decoderName: string = `wawoff2`
    const parserName: string = `fontkit`
    const { decompress } = (await import(decoderName)) as {
      decompress(bytes: Uint8Array): Promise<Uint8Array>
    }
    const { create } = (await import(parserName)) as {
      create(bytes: Uint8Array): {
        unitsPerEm: number
        numGlyphs: number
        getGlyph(id: number): { bbox: { minY: number; maxY: number } }
        layout(text: string): {
          glyphs: { bbox: { minY: number; maxY: number } }[]
        }
      }
    }
    const source = Buffer.from(asset.bytes)
    const bytes =
      source.length >= 4 && source.toString(`ascii`, 0, 4) === `wOF2`
        ? await ownedWoff2(decompress, decompress, source)
        : Buffer.from(source)
    const entries = tables(bytes)
    if (entries.has(`fvar`))
      return unverified(`Variable instances need separate outline evidence`)
    const head = entries.get(`head`),
      hhea = entries.get(`hhea`),
      os2 = entries.get(`OS/2`)
    if (
      !head ||
      head.length < 54 ||
      !hhea ||
      hhea.length < 10 ||
      !os2 ||
      os2.length < 78
    )
      return unverified(`Required vertical metric tables are incomplete`)
    const font = create(bytes)
    const x = font.layout(`x`).glyphs
    if (
      x.length !== 1 ||
      font.unitsPerEm !== face.unitsPerEm ||
      x[0].bbox.maxY - x[0].bbox.minY !== face.xHeight
    )
      return unverified(`Outline measurements do not match the supplied font`)
    let above = 0,
      below = 0
    for (let i = 0; i < font.numGlyphs; i++) {
      const b = font.getGlyph(i).bbox
      if (b.minY === Infinity && b.maxY === -Infinity) continue
      if (!Number.isFinite(b.minY) || !Number.isFinite(b.maxY))
        return unverified(`A finite glyph envelope could not be measured`)
      above = Math.max(above, b.maxY)
      below = Math.max(below, -b.minY)
    }
    // Each half of internal leading must cover its side's measured overhang.
    // Existing reserve is never reduced. Ascenders/descenders stay untouched.
    for (const [table, ascentAt, descentAt, gapAt] of [
      [hhea, 4, 6, 8],
      [os2, 68, 70, 72],
    ] as const) {
      const ascent = bytes.readInt16BE(table.offset + ascentAt)
      const descent = -bytes.readInt16BE(table.offset + descentAt)
      const gap = Math.max(
        bytes.readInt16BE(table.offset + gapAt),
        // Native editors need raster reserve beyond exact outline bounds.
        // Keep a conservative two-em internal box as a browser safety floor;
        // measured overhang can require more. This does not set CSS leading.
        2 * font.unitsPerEm - ascent - descent,
        0,
        Math.ceil(2 * (above - ascent)),
        Math.ceil(2 * (below - descent))
      )
      if (gap > 32767)
        return unverified(`The measured line reserve cannot be represented`)
      bytes.writeInt16BE(gap, table.offset + gapAt)
    }
    const int16 = (at: number) => bytes.readInt16BE(at)
    const vertical: VerticalMetrics = {
      hhea: {
        ascent: int16(hhea.offset + 4),
        descent: -int16(hhea.offset + 6),
        lineGap: int16(hhea.offset + 8),
      },
      typo: {
        ascent: int16(os2.offset + 68),
        descent: -int16(os2.offset + 70),
        lineGap: int16(os2.offset + 72),
      },
      useTypoMetrics: (bytes.readUInt16BE(os2.offset + 62) & 0x80) !== 0,
      win: {
        ascent: bytes.readUInt16BE(os2.offset + 74),
        descent: bytes.readUInt16BE(os2.offset + 76),
      },
    }
    bytes.writeUInt32BE(0, head.offset + 8)
    for (const entry of entries.values())
      bytes.writeUInt32BE(
        checksum(bytes.subarray(entry.offset, entry.offset + entry.length)),
        entry.directory + 4
      )
    bytes.writeUInt32BE((0xb1b0afba - checksum(bytes)) >>> 0, head.offset + 8)
    const resource = digest(bytes)
    const family = `type-input-${digest(JSON.stringify([requested, resource, descriptors])).slice(7)}`
    const format =
      bytes.readUInt32BE(0) === 0x4f54544f ? `opentype` : `truetype`
    const declarations = [
      `font-family: ${JSON.stringify(family)}`,
      `src: url("data:font/${format === `opentype` ? `otf` : `ttf`};base64,${bytes.toString(`base64`)}") format("${format}")`,
      `font-weight: ${asset.weight}`,
      `font-style: ${asset.style}`,
    ]
    if (descriptors.display)
      declarations.push(`font-display: ${descriptors.display}`)
    if (ranges)
      declarations.push(
        `unicode-range: ${ranges.map((r) => `U+${r.start.toString(16)}-${r.end.toString(16)}`).join(`, `)}`
      )
    return {
      status: `ready`,
      family,
      resource,
      bytes,
      format,
      css: `@font-face {\n${declarations.map((d) => `  ${d};`).join(`\n`)}\n}`,
      provenance: requested,
      measurement: { ...face },
      envelope: { above, below, unitsPerEm: font.unitsPerEm },
      vertical,
    }
  } catch (error) {
    return unverified(`Source font could not be prepared: ${String(error)}`)
  }
}
