import { createHash } from "node:crypto"
import type { FontSourceAsset } from "./font-source-build"
import type { CodeFontAnchor } from "./code-roles"
import { measureFontSource } from "./font-source-measure"
import { fontScale } from "./font-normalization"
import { ownedWoff2 } from "./woff2-owned"
import { prepareNativeInputSource } from "./native-input-source"

export interface StaticFontPreparationOptions {
  /** Explicit experiment selection; never inferred from a theme or its profile. */
  strategy: `experimental-upm-v1` | `css-normalization-v1`
}
type RequestedFace = Pick<
  FontSourceAsset,
  `family` | `weight` | `style` | `resource` | `instance`
>
export type StaticFontPreparationResult =
  | { status: `unverified`; reason: string; requested: RequestedFace }
  | {
      status: `ready`
      strategy: StaticFontPreparationOptions[`strategy`]
      /** WOFF2 bytes with a private embedded identity; register without size-adjust. */
      asset: FontSourceAsset & { bytes: Uint8Array }
      measurement: CodeFontAnchor
      /** The existing engine applies this remaining correction, including rounding. */
      residualCorrection: number
      provenance: RequestedFace & {
        embeddedFamily: string
        postscriptName: string
      }
      byteCounts: { original: number; prepared: number }
      protection: { above: number; below: number; unitsPerEm: number }
    }
const hash = (bytes: string | Uint8Array) =>
  createHash(`sha256`).update(bytes).digest(`hex`)

function readTables(bytes: Buffer): Map<string, Buffer> {
  if (bytes.length < 12 || bytes.readUInt32BE(0) !== 0x00010000)
    throw Error(`Only standalone TrueType SFNT outlines are supported`)
  const count = bytes.readUInt16BE(4)
  if (!count || bytes.length < 12 + count * 16)
    throw Error(`Invalid SFNT directory`)
  const result = new Map<string, Buffer>()
  const spans: [number, number][] = []
  for (let i = 0; i < count; i++) {
    const at = 12 + i * 16
    const tag = bytes.toString(`ascii`, at, at + 4)
    const start = bytes.readUInt32BE(at + 8),
      length = bytes.readUInt32BE(at + 12)
    if (
      result.has(tag) ||
      start < 12 + count * 16 ||
      start + length > bytes.length ||
      spans.some(
        ([a, b]) => a < b && length > 0 && start < b && start + length > a
      )
    )
      throw Error(`Invalid SFNT table bounds`)
    spans.push([start, start + length])
    result.set(tag, Buffer.from(bytes.subarray(start, start + length)))
  }
  if (
    result.has(`fvar`) ||
    result.has(`gvar`) ||
    result.has(`CFF `) ||
    result.has(`CFF2`)
  )
    throw Error(`Variable and CFF outlines are unsupported`)
  for (const [tag, minimum] of [
    [`head`, 54],
    [`hhea`, 36],
    [`OS/2`, 78],
    [`name`, 6],
    [`glyf`, 0],
    [`loca`, 0],
    [`hmtx`, 0],
    [`maxp`, 32],
    [`cmap`, 4],
  ] as const)
    if (!result.has(tag) || result.get(tag)!.length < minimum)
      throw Error(`Required TrueType table missing or truncated`)
  const head = result.get(`head`)!
  if (
    head.readUInt32BE(12) !== 0x5f0f3cf5 ||
    head.readUInt16BE(18) < 16 ||
    head.readUInt16BE(18) > 16384
  )
    throw Error(`Invalid TrueType header`)
  // Mandatory static TrueType relationships are not established by the sizing
  // corpus parser: malformed counts can otherwise survive a WOFF2 round trip.
  const hhea = result.get(`hhea`)!,
    maxp = result.get(`maxp`)!,
    os2 = result.get(`OS/2`)!
  const glyphs = maxp.readUInt16BE(4),
    metrics = hhea.readUInt16BE(34)
  const locaFormat = head.readInt16BE(50)
  if (
    head.readUInt32BE(0) !== 0x00010000 ||
    head.readInt16BE(52) !== 0 ||
    hhea.readUInt32BE(0) !== 0x00010000 ||
    hhea.readInt16BE(32) !== 0 ||
    [24, 26, 28, 30].some((at) => hhea.readInt16BE(at) !== 0) ||
    maxp.readUInt32BE(0) !== 0x00010000 ||
    ![0, 1].includes(locaFormat)
  )
    throw Error(`Unsupported mandatory TrueType version or data format`)
  if (
    !glyphs ||
    !metrics ||
    metrics > glyphs ||
    result.get(`hmtx`)!.length < metrics * 4 + (glyphs - metrics) * 2
  )
    throw Error(
      `Inconsistent TrueType glyph and horizontal metric counts/lengths`
    )
  const loca = result.get(`loca`)!,
    glyf = result.get(`glyf`)!,
    width = locaFormat === 0 ? 2 : 4
  if (loca.length < (glyphs + 1) * width)
    throw Error(`Incomplete TrueType glyph locations`)
  let previous = 0
  for (let i = 0; i <= glyphs; i++) {
    const offset =
      locaFormat === 0 ? loca.readUInt16BE(i * 2) * 2 : loca.readUInt32BE(i * 4)
    if (offset < previous || offset > glyf.length)
      throw Error(`Invalid TrueType glyph location bounds/order`)
    previous = offset
  }
  const os2Version = os2.readUInt16BE(0),
    os2Lengths = [78, 86, 96, 96, 96, 100]
  if (os2Version >= os2Lengths.length || os2.length < os2Lengths[os2Version])
    throw Error(`Unsupported or truncated OS/2 version`)
  return result
}

/** Replace every embedded family/face identity while retaining legal metadata. */
function privateNames(
  source: Buffer,
  family: string,
  weight: number,
  style: string
): Buffer {
  if (source.readUInt16BE(0) !== 0)
    throw Error(`Only format0 name tables are supported`)
  const count = source.readUInt16BE(2),
    strings = source.readUInt16BE(4)
  if (strings < 6 + count * 12 || strings > source.length)
    throw Error(`Invalid name table directory`)
  const subfamily =
    `${weight === 400 ? `` : weight === 700 ? `Bold ` : `Weight ${weight} `}${style === `italic` ? `Italic` : weight === 400 ? `Regular` : ``}`.trim()
  const identity: Record<number, string> = {
    1: family,
    2: subfamily,
    3: `${family};experimental-upm-v1`,
    4: `${family} ${subfamily}`,
    6: `${family}-${weight}-${style}`,
    16: family,
    17: subfamily,
    18: `${family} ${subfamily}`,
    20: `${family}-${weight}-${style}`,
    21: family,
    22: subfamily,
    25: family,
  }
  const records: { header: Buffer; value: Buffer }[] = []
  const encoded = (value: string, platform: number) => {
    if (platform === 1) return Buffer.from(value, `ascii`)
    if (platform !== 0 && platform !== 3)
      throw Error(`Unsupported name identity encoding`)
    return Buffer.from(value, `utf16le`).swap16()
  }
  for (let i = 0; i < count; i++) {
    const header = Buffer.from(source.subarray(6 + i * 12, 18 + i * 12))
    const platform = header.readUInt16BE(0),
      id = header.readUInt16BE(6)
    const at = strings + header.readUInt16BE(10),
      length = header.readUInt16BE(8)
    if (at + length > source.length) throw Error(`Invalid name string bounds`)
    records.push({
      header,
      value:
        identity[id] === undefined
          ? Buffer.from(source.subarray(at, at + length))
          : encoded(identity[id], platform),
    })
  }
  for (const id of [1, 2, 3, 4, 6, 16, 17]) {
    if (
      records.some(
        (r) =>
          r.header.readUInt16BE(0) === 3 &&
          r.header.readUInt16BE(2) === 1 &&
          r.header.readUInt16BE(4) === 0x409 &&
          r.header.readUInt16BE(6) === id
      )
    )
      continue
    const header = Buffer.alloc(12)
    header.writeUInt16BE(3, 0)
    header.writeUInt16BE(1, 2)
    header.writeUInt16BE(0x409, 4)
    header.writeUInt16BE(id, 6)
    records.push({ header, value: encoded(identity[id], 3) })
  }
  // OpenType requires this numeric tuple ordering, including records appended
  // for missing Windows typographic-family/subfamily names.
  records.sort((a, b) =>
    Buffer.compare(a.header.subarray(0, 8), b.header.subarray(0, 8))
  )
  const offset = 6 + records.length * 12
  const length = records.reduce((n, r) => n + r.value.length, 0)
  if (offset > 65535 || length > 65535)
    throw Error(`Private name table exceeds SFNT limits`)
  const result = Buffer.alloc(offset + length)
  result.writeUInt16BE(records.length, 2)
  result.writeUInt16BE(offset, 4)
  let cursor = 0
  records.forEach((r, i) => {
    r.header.writeUInt16BE(r.value.length, 8)
    r.header.writeUInt16BE(cursor, 10)
    r.header.copy(result, 6 + i * 12)
    r.value.copy(result, offset + cursor)
    cursor += r.value.length
  })
  return result
}
function checksum(bytes: Buffer): number {
  let value = 0
  for (let i = 0; i < bytes.length; i += 4) {
    let word = 0
    for (let j = 0; j < 4; j++) word = (word * 256 + (bytes[i + j] ?? 0)) >>> 0
    value = (value + word) >>> 0
  }
  return value
}
function assemble(tables: Map<string, Buffer>): Buffer {
  const entries = [...tables].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
  const count = entries.length,
    headerSize = 12 + count * 16
  const result = Buffer.alloc(
    headerSize +
      entries.reduce((n, [, b]) => n + Math.ceil(b.length / 4) * 4, 0)
  )
  result.writeUInt32BE(0x00010000, 0)
  result.writeUInt16BE(count, 4)
  const power = 2 ** Math.floor(Math.log2(count))
  result.writeUInt16BE(power * 16, 6)
  result.writeUInt16BE(Math.log2(power), 8)
  result.writeUInt16BE(count * 16 - power * 16, 10)
  let cursor = headerSize,
    headOffset = 0
  entries.forEach(([tag, b], i) => {
    if (tag === `head`) {
      b.writeUInt32BE(0, 8)
      headOffset = cursor
    }
    const at = 12 + i * 16
    result.write(tag, at, 4, `ascii`)
    result.writeUInt32BE(checksum(b), at + 4)
    result.writeUInt32BE(cursor, at + 8)
    result.writeUInt32BE(b.length, at + 12)
    b.copy(result, cursor)
    cursor += Math.ceil(b.length / 4) * 4
  })
  result.writeUInt32BE((0xb1b0afba - checksum(result)) >>> 0, headOffset + 8)
  return result
}

/**
 * Optional Node build-only prototype. This strategy changes integer UPM and
 * vertical metrics, never glyph/advance/shaping/hint payloads. `ready` describes
 * the artifact and its exact measurements, not browser paint or license rights.
 * The caller owns registration; feed the final measurement to ordinary Typography.
 */
export async function prepareStaticFontAsset(
  input: FontSourceAsset,
  options: StaticFontPreparationOptions
): Promise<StaticFontPreparationResult> {
  // Capture caller-owned storage before the first await. Resource verification,
  // decoding, measurement and returned provenance must identify one call input.
  const asset: FontSourceAsset = {
    ...input,
    bytes: input.bytes ? Buffer.from(input.bytes) : undefined,
    descriptors: input.descriptors
      ? {
          ...input.descriptors,
          unicodeRanges: input.descriptors.unicodeRanges?.map((range) => ({
            ...range,
          })),
        }
      : undefined,
  }
  options = { ...options }
  const requested: RequestedFace = {
    family: asset.family,
    weight: asset.weight,
    style: asset.style,
    resource: asset.resource,
    instance: asset.instance,
  }
  const unverified = (reason: string): StaticFontPreparationResult => ({
    status: `unverified`,
    reason,
    requested,
  })
  if (
    ![`experimental-upm-v1`, `css-normalization-v1`].includes(options?.strategy)
  )
    return unverified(
      `Explicit experimental-upm-v1 strategy selection is required`
    )
  if (asset.instance !== `static` || !asset.bytes?.length)
    return unverified(`A supplied standalone static face is required`)
  if (asset.resource !== `sha256:${hash(asset.bytes)}`)
    return unverified(`Source bytes do not match the requested resource`)
  if (
    !asset.family.trim() ||
    !Number.isFinite(asset.weight) ||
    asset.weight < 1 ||
    asset.weight > 1000 ||
    ![`normal`, `italic`].includes(asset.style)
  )
    return unverified(`A named static face with valid weight/style is required`)
  const d = asset.descriptors
  if (
    (d?.sizeAdjust !== undefined && d.sizeAdjust !== 1) ||
    [d?.ascentOverride, d?.descentOverride, d?.lineGapOverride].some(
      (v) => v !== undefined
    )
  )
    return unverified(
      `Pre-adjusted source metrics require explicit composition`
    )
  try {
    const codecName: string = `wawoff2`,
      parserName: string = `fontkit`
    const codec = (await import(codecName)) as {
      decompress(bytes: Uint8Array): Promise<Uint8Array>
      compress(bytes: Uint8Array): Promise<Uint8Array>
    }
    const parser = (await import(parserName)) as {
      create(bytes: Uint8Array): {
        familyName: string
        postscriptName: string
        fonts?: unknown[]
        variationAxes?: Record<string, unknown>
        glyphForCodePoint(codePoint: number): {
          id: number
          bbox: { maxY: number }
        }
      }
    }
    const bytes = Buffer.from(asset.bytes)
    const decoded =
      bytes.toString(`ascii`, 0, 4) === `wOF2`
        ? await ownedWoff2(codec.decompress, codec.decompress, bytes)
        : bytes
    const tables = readTables(decoded),
      os2 = tables.get(`OS/2`)!,
      head = tables.get(`head`)!
    const parsed = parser.create(Buffer.from(decoded))
    if (parsed.fonts || Object.keys(parsed.variationAxes ?? {}).length)
      return unverified(`Variable fonts and collections are unsupported`)
    const italic = !!(os2.readUInt16BE(62) & 1)
    if (
      os2.readUInt16BE(4) !== asset.weight ||
      (italic ? `italic` : `normal`) !== asset.style
    )
      return unverified(
        `Requested weight/style does not identify the supplied static face`
      )
    const measured = await measureFontSource(asset)
    if (measured.status !== `ready`) return unverified(measured.reason)
    const correction = fontScale(measured.measurement)!
    const upm =
      options.strategy === `css-normalization-v1`
        ? head.readUInt16BE(18)
        : Math.round(head.readUInt16BE(18) / correction)
    if (!Number.isInteger(upm) || upm < 16 || upm > 16384)
      return unverified(`Prepared integer UPM is outside TrueType limits`)
    const metricCorrection =
      options.strategy === `css-normalization-v1` ? correction : 1
    const ascent = Math.round((1984 * upm) / (2048 * metricCorrection)),
      descent = Math.round((-494 * upm) / (2048 * metricCorrection))
    if (ascent > 32767 || descent < -32768 || ascent <= 0 || descent > 0)
      return unverified(`Prepared vertical metrics exceed TrueType limits`)
    const family = `TypeAsset-${hash(JSON.stringify([asset.resource, asset.weight, asset.style, upm, ascent, descent, `shared-protection-v1`])).slice(0, 24)}`
    tables.set(
      `name`,
      privateNames(tables.get(`name`)!, family, asset.weight, asset.style)
    )
    // An original signature cannot authenticate a modified asset.
    tables.delete(`DSIG`)
    head.writeUInt16BE(upm, 18)
    const hhea = tables.get(`hhea`)!
    hhea.writeInt16BE(ascent, 4)
    hhea.writeInt16BE(descent, 6)
    hhea.writeInt16BE(0, 8)
    os2.writeInt16BE(ascent, 68)
    os2.writeInt16BE(descent, 70)
    os2.writeInt16BE(0, 72)
    os2.writeUInt16BE(
      Math.max(os2.readUInt16BE(74), Math.ceil((2269 * upm) / 2048)),
      74
    )
    os2.writeUInt16BE(
      Math.max(os2.readUInt16BE(76), Math.ceil((660 * upm) / 2048)),
      76
    )
    // OS/2 sxHeight is how Firefox (macOS and Linux) and Linux Chrome read
    // `ex`; macOS Chrome measures the `x` outline. Where the field disagrees
    // with the outline, engines trim x-height blocks at different heights and
    // no single local fallback face can match them all (Josefin Sans: 0.378
    // em in the field, 0.414 em outlined; measured 2026-12-02). Repair the
    // field to the outline's top; glyph coordinates are not rescaled.
    if (os2.length >= 90 && os2.readUInt16BE(0) >= 2) {
      const x = parsed.glyphForCodePoint(0x78)
      if (x.id !== 0 && Number.isFinite(x.bbox.maxY) && x.bbox.maxY > 0)
        os2.writeInt16BE(Math.round(x.bbox.maxY), 86)
    }
    const provisionalBytes = assemble(tables)
    const provisional = {
      ...asset,
      family,
      resource: `sha256:${hash(provisionalBytes)}`,
      bytes: provisionalBytes,
    }
    const provisionalMeasurement = await measureFontSource(provisional)
    if (provisionalMeasurement.status !== `ready`)
      return unverified(provisionalMeasurement.reason)
    // Native protection belongs to the sole final file, not a companion asset.
    const protectedFace = await prepareNativeInputSource(provisional, [
      provisionalMeasurement.measurement,
    ])
    if (protectedFace.status !== `ready`)
      return unverified(protectedFace.reason)
    const finalBytes = await ownedWoff2(
      codec.decompress,
      codec.compress,
      protectedFace.bytes
    )
    // WOFF2 may canonicalize a noncanonical SFNT input. Do not certify the
    // unchanged-payload strategy unless the bytes survive that round trip.
    const received = readTables(
      await ownedWoff2(codec.decompress, codec.decompress, finalBytes)
    )
    for (const [tag, payload] of tables) {
      if ([`head`, `hhea`, `OS/2`, `name`].includes(tag)) continue
      if (!received.get(tag)?.equals(payload))
        return unverified(`WOFF2 round trip changed preserved table ${tag}`)
    }
    const finalAsset = {
      ...asset,
      family,
      resource: `sha256:${hash(finalBytes)}`,
      bytes: finalBytes,
    }
    const finalMeasurement = await measureFontSource(finalAsset)
    if (finalMeasurement.status !== `ready`)
      return unverified(
        `Prepared bytes failed final measurement: ${finalMeasurement.reason}`
      )
    return {
      status: `ready`,
      strategy: options.strategy,
      asset: finalAsset,
      measurement: finalMeasurement.measurement,
      residualCorrection: fontScale(finalMeasurement.measurement)!,
      provenance: {
        ...requested,
        embeddedFamily: parsed.familyName,
        postscriptName: parsed.postscriptName,
      },
      byteCounts: { original: bytes.length, prepared: finalBytes.length },
      protection: protectedFace.envelope,
    }
  } catch (error) {
    return unverified(
      `Static preparation failed: ${error instanceof Error ? error.message : String(error)}`
    )
  }
}

// Package-private helpers shared by the second, block-only artifact stage.
// They are not exported by the public build entry.
export {
  readTables as readStaticTables,
  privateNames as privateStaticNames,
  assemble as assembleStaticFont,
}
