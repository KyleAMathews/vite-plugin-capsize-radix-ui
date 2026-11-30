import { decode } from "./static-font-asset-model"

export type StructureEdit = {
  table: string
  offset: number
  bytes: 2 | 4
  value: number
  signed?: boolean
}
export type StructurePlan = {
  family: string
  base64: string
  longLoca: boolean
  label: string
  edits: StructureEdit[]
  lengths: { table: string; length: number }[]
  emptyTable?: { tag: string; point: `start` | `interior` | `end` }
}
function directory(b: Buffer) {
  return Object.fromEntries(
    Array.from({ length: b.readUInt16BE(4) }, (_, i) => {
      const at = 12 + i * 16
      return [
        b.toString(`ascii`, at, at + 4),
        { at, start: b.readUInt32BE(at + 8), length: b.readUInt32BE(at + 12) },
      ]
    })
  )
}
function sum(b: Buffer) {
  let s = 0
  for (let at = 0; at < b.length; at += 4) {
    let word = 0
    for (let off = 0; off < 4; off++) word = word * 256 + (b[at + off] ?? 0)
    s = (s + word) >>> 0
  }
  return s
}
function checksums(b: Buffer) {
  const d = directory(b)
  b.fill(0, d.head.start + 8, d.head.start + 12)
  for (const { at, start, length } of Object.values(d))
    b.writeUInt32BE(sum(b.subarray(start, start + length)), at + 4)
  b.writeUInt32BE((0xb1b0afba - sum(b)) >>> 0, d.head.start + 8)
}
function replaceTable(b: Buffer, tag: string, value: Buffer) {
  const start = Math.ceil(b.length / 4) * 4,
    d = directory(b)[tag]
  const next = Buffer.alloc(start + Math.ceil(value.length / 4) * 4)
  b.copy(next)
  value.copy(next, start)
  next.writeUInt32BE(start, d.at + 8)
  next.writeUInt32BE(value.length, d.at + 12)
  return next
}
/** Add only an empty optional table; occupied payloads and their order stay intact. */
function withEmptyTable(
  b: Buffer,
  entry: NonNullable<StructurePlan[`emptyTable`]>
) {
  const count = b.readUInt16BE(4),
    boundary = 12 + 16 * count
  const next = Buffer.alloc(b.length + 16)
  b.copy(next, 0, 0, boundary)
  b.copy(next, boundary + 16, boundary)
  const old = directory(b),
    glyf = old.glyf
  const records = Object.entries(old).map(([tag, table]) => ({
    tag,
    start: table.start + 16,
    length: table.length,
  }))
  const distance =
    entry.point === `start`
      ? 0
      : entry.point === `end`
        ? Math.ceil(glyf.length / 4) * 4
        : Math.floor(glyf.length / 8) * 4
  records.push({ tag: entry.tag, start: glyf.start + 16 + distance, length: 0 })
  records.sort((a, z) => (a.tag < z.tag ? -1 : a.tag > z.tag ? 1 : 0))
  next.writeUInt16BE(records.length, 4)
  const power = Math.floor(Math.log2(records.length))
  next.writeUInt16BE(16 * 2 ** power, 6)
  next.writeUInt16BE(power, 8)
  next.writeUInt16BE(16 * records.length - 16 * 2 ** power, 10)
  records.forEach((table, index) => {
    const at = 12 + 16 * index
    next.write(table.tag, at, 4, `ascii`)
    next.writeUInt32BE(0, at + 4)
    next.writeUInt32BE(table.start, at + 8)
    next.writeUInt32BE(table.length, at + 12)
  })
  return next
}
/** Source constructor only: every fault has repaired table and global checksums. */
export async function structureSource(plan: StructurePlan) {
  let b = await decode(Buffer.from(plan.base64, `base64`))
  if (plan.longLoca) {
    const d = directory(b),
      count = b.readUInt16BE(d.maxp.start + 4),
      long = Buffer.alloc((count + 1) * 4)
    for (let i = 0; i <= count; i++)
      long.writeUInt32BE(b.readUInt16BE(d.loca.start + i * 2) * 2, i * 4)
    b = replaceTable(b, `loca`, long)
    b.writeInt16BE(1, directory(b).head.start + 50)
  }
  for (const { table, length } of plan.lengths) {
    const d = directory(b)[table],
      value = Buffer.alloc(length)
    b.copy(value, 0, d.start, d.start + Math.min(length, d.length))
    b = replaceTable(b, table, value)
  }
  for (const e of plan.edits) {
    const at = directory(b)[e.table].start + e.offset
    if (e.bytes === 4) b.writeUInt32BE(e.value, at)
    else if (e.signed) b.writeInt16BE(e.value, at)
    else b.writeUInt16BE(e.value, at)
  }
  if (plan.emptyTable) b = withEmptyTable(b, plan.emptyTable)
  checksums(b)
  return b
}
export function structuralFacts(b: Buffer) {
  const d = directory(b),
    head = d.head.start,
    hhea = d.hhea.start,
    maxp = d.maxp.start,
    os2 = d[`OS/2`].start
  const glyphs = b.readUInt16BE(maxp + 4),
    format = b.readInt16BE(head + 50),
    size = format === 0 ? 2 : 4
  const count = Math.min(glyphs + 1, Math.floor(d.loca.length / size))
  const loca = Array.from({ length: count }, (_, i) =>
    format === 0
      ? b.readUInt16BE(d.loca.start + i * 2) * 2
      : b.readUInt32BE(d.loca.start + i * 4)
  )
  const tableChecksums = Object.entries(d).every(([tag, t]) => {
    const payload = Buffer.from(b.subarray(t.start, t.start + t.length))
    if (tag === `head`) payload.fill(0, 8, 12)
    return sum(payload) === b.readUInt32BE(t.at + 4)
  })
  return {
    emptyTables: Object.entries(d)
      .filter(([, t]) => t.length === 0)
      .map(([tag, t]) => ({
        tag,
        beforeGlyphs:
          Object.keys(d).indexOf(tag) < Object.keys(d).indexOf(`glyf`),
        insideGlyphs:
          t.start > d.glyf.start && t.start < d.glyf.start + d.glyf.length,
      })),
    glyphs,
    metrics: b.readUInt16BE(hhea + 34),
    hmtx: d.hmtx.length,
    headVersion: b.readUInt32BE(head),
    headFormat: b.readInt16BE(head + 52),
    locaFormat: format,
    hheaVersion: b.readUInt32BE(hhea),
    metricFormat: b.readInt16BE(hhea + 32),
    reserved: [24, 26, 28, 30].map((n) => b.readInt16BE(hhea + n)),
    maxpVersion: b.readUInt32BE(maxp),
    maxpLength: d.maxp.length,
    os2Version: b.readUInt16BE(os2),
    os2Length: d[`OS/2`].length,
    loca,
    glyf: d.glyf.length,
    checksummed: tableChecksums && sum(b) === 0xb1b0afba,
  }
}
export type StructuralFacts = ReturnType<typeof structuralFacts>
/** Mandatory OpenType relations, evaluated on independently parsed source facts. */
export function structurallySupported(f: StructuralFacts) {
  const os2Lengths = [78, 86, 96, 96, 96, 100]
  return (
    f.headVersion === 0x10000 &&
    f.headFormat === 0 &&
    [0, 1].includes(f.locaFormat) &&
    f.hheaVersion === 0x10000 &&
    f.metricFormat === 0 &&
    f.reserved.every((n) => n === 0) &&
    f.maxpVersion === 0x10000 &&
    f.maxpLength >= 32 &&
    f.glyphs > 0 &&
    f.metrics > 0 &&
    f.metrics <= f.glyphs &&
    f.hmtx >= 4 * f.metrics + 2 * (f.glyphs - f.metrics) &&
    f.loca.length === f.glyphs + 1 &&
    f.loca.every((n, i) => i === 0 || n >= f.loca[i - 1]) &&
    f.loca[f.loca.length - 1]! <= f.glyf &&
    f.os2Version < os2Lengths.length &&
    f.os2Length >= os2Lengths[f.os2Version]
  )
}

/** Valid extra Unicode/Japanese locale records for the same source unique ID. */
export async function sourceWithLocaleNames(bytes: Uint8Array) {
  let b = await decode(bytes)
  const d = directory(b).name,
    table = b.subarray(d.start, d.start + d.length),
    strings = table.readUInt16BE(4)
  const records = Array.from({ length: table.readUInt16BE(2) }, (_, i) => {
    const header = Buffer.from(table.subarray(6 + i * 12, 18 + i * 12)),
      start = strings + header.readUInt16BE(10)
    return {
      header,
      value: Buffer.from(table.subarray(start, start + header.readUInt16BE(8))),
    }
  })
  const unique = records.find(
    (r) => r.header.readUInt16BE(0) === 3 && r.header.readUInt16BE(6) === 3
  )!
  for (const [platform, encoding, language] of [
    [0, 4, 0],
    [3, 1, 1041],
  ]) {
    const header = Buffer.alloc(12)
    header.writeUInt16BE(platform, 0)
    header.writeUInt16BE(encoding, 2)
    header.writeUInt16BE(language, 4)
    header.writeUInt16BE(3, 6)
    records.push({ header, value: Buffer.from(unique.value) })
  }
  records.sort((a, b) =>
    Buffer.compare(a.header.subarray(0, 8), b.header.subarray(0, 8))
  )
  const offset = 6 + records.length * 12,
    output = Buffer.alloc(
      offset + records.reduce((n, r) => n + r.value.length, 0)
    )
  output.writeUInt16BE(records.length, 2)
  output.writeUInt16BE(offset, 4)
  let cursor = 0
  records.forEach((r, i) => {
    r.header.writeUInt16BE(r.value.length, 8)
    r.header.writeUInt16BE(cursor, 10)
    r.header.copy(output, 6 + i * 12)
    r.value.copy(output, offset + cursor)
    cursor += r.value.length
  })
  b = replaceTable(b, `name`, output)
  checksums(b)
  return b
}
export function uniqueNames(name: Buffer) {
  const strings = name.readUInt16BE(4)
  return Array.from({ length: name.readUInt16BE(2) }, (_, i) => {
    const at = 6 + i * 12,
      platform = name.readUInt16BE(at),
      encoding = name.readUInt16BE(at + 2),
      language = name.readUInt16BE(at + 4),
      id = name.readUInt16BE(at + 6)
    if (id !== 3) return null
    const start = strings + name.readUInt16BE(at + 10),
      bytes = name.subarray(start, start + name.readUInt16BE(at + 8))
    const decoder =
      platform === 0 || platform === 3
        ? new TextDecoder(`utf-16be`)
        : new TextDecoder(`macintosh`)
    return {
      locale: [platform, encoding, language].join(`:`),
      text: decoder.decode(bytes),
    }
  })
    .filter((r): r is { locale: string; text: string } => r !== null)
    .sort((a, b) => (a.locale < b.locale ? -1 : a.locale > b.locale ? 1 : 0))
}
