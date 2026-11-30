/* Narrow local receiving format: regular-file USTAR only. Not a general tar API. */
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const MAX_BYTES = 64 * 1024 * 1024,
  MAX_FILES = 2048
const verifiedPackets = new WeakSet()
const sha = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex')
const digest = (value) => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value)
function portableName(name) {
  if (
    typeof name !== 'string' ||
    !name ||
    Buffer.byteLength(name) > 100 ||
    !/^[A-Za-z0-9_./@+()-]+$/.test(name)
  )
    throw Error(`Unsupported portable path: ${name}`)
  const parts = name.split('/')
  if (
    parts.some(
      (p) =>
        !p ||
        p === '.' ||
        p === '..' ||
        /[. ]$/.test(p) ||
        /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(p) ||
        p.toLowerCase() === '.git',
    )
  )
    throw Error(`Unsafe portable path: ${name}`)
  if (parts.some((p) => p.startsWith('.')) && name !== '.npmrc')
    throw Error(`Unsupported hidden path: ${name}`)
  return name
}
function preflight(bytes, expected) {
  if (
    !Buffer.isBuffer(bytes) ||
    bytes.length > MAX_BYTES ||
    !digest(expected.archiveSha256) ||
    !digest(expected.manifestSha256)
  )
    throw Error('Invalid archive size or expected digest')
  if (sha(bytes) !== expected.archiveSha256) throw Error('Archive digest differs')
  if (bytes.length % 512 || bytes.length < 1536) throw Error('Truncated USTAR archive')
  const entries = new Map(),
    folded = new Set()
  const text = (header, start, length) => {
    const field = header.subarray(start, start + length),
      end = field.indexOf(0)
    if (end >= 0 && field.subarray(end).some((b) => b !== 0)) throw Error('Nonzero USTAR string padding')
    const value = field.subarray(0, end < 0 ? field.length : end)
    if (value.some((b) => b > 127)) throw Error('Only ASCII USTAR metadata is supported')
    return value.toString('ascii')
  }
  const octal = (header, start, length) => {
    const value = header
      .subarray(start, start + length)
      .toString('ascii')
      .replace(/[\0 ]+$/g, '')
      .trim()
    if (!/^[0-7]+$/.test(value)) throw Error('Unsupported USTAR numeric field')
    const result = Number.parseInt(value, 8)
    if (!Number.isSafeInteger(result)) throw Error('USTAR numeric overflow')
    return result
  }
  let offset = 0,
    terminated = false
  while (offset + 512 <= bytes.length) {
    const header = bytes.subarray(offset, offset + 512)
    if (header.every((b) => b === 0)) {
      if (bytes.length - offset < 1024 || bytes.subarray(offset).some((b) => b !== 0))
        throw Error('Invalid USTAR terminator')
      terminated = true
      break
    }
    const sum = [...header].reduce((n, b, i) => n + (i >= 148 && i < 156 ? 32 : b), 0)
    if (sum !== octal(header, 148, 8)) throw Error('USTAR checksum differs')
    if (
      header.subarray(257, 263).toString('ascii') !== 'ustar\0' ||
      header.subarray(263, 265).toString('ascii') !== '00'
    )
      throw Error('Only POSIX USTAR is supported')
    if (![0, 48].includes(header[156]) || text(header, 157, 100) || text(header, 345, 155))
      throw Error('Only regular-file USTAR entries without prefix/link records are supported')
    const name = portableName(text(header, 0, 100)),
      key = name.toLowerCase()
    if (name.split('/').some((p) => p.toLowerCase() === 'node_modules'))
      throw Error('Dependency trees cannot be transported')
    if (
      folded.has(key) ||
      [...folded].some((other) => key.startsWith(other + '/') || other.startsWith(key + '/'))
    )
      throw Error('Duplicate/colliding archive path')
    const size = octal(header, 124, 12),
      end = offset + 512 + size,
      next = offset + 512 + Math.ceil(size / 512) * 512
    if (size > MAX_BYTES || next > bytes.length || bytes.subarray(end, next).some((b) => b !== 0))
      throw Error('Truncated or noncanonical USTAR data')
    entries.set(name, Buffer.from(bytes.subarray(offset + 512, end)))
    folded.add(key)
    if (entries.size > MAX_FILES) throw Error('Too many archive entries')
    offset = next
  }
  if (!terminated) throw Error('Missing USTAR terminator')
  const manifestBytes = entries.get('receiving/snapshot.json')
  if (!manifestBytes || sha(manifestBytes) !== expected.manifestSha256)
    throw Error('Snapshot manifest digest differs')
  const manifest = JSON.parse(manifestBytes)
  if (
    manifest.schema !== 1 ||
    !/^[a-f0-9]{40}$/.test(manifest.sourceHead) ||
    typeof manifest.dirty !== 'boolean' ||
    !Array.isArray(manifest.files) ||
    !manifest.files.length ||
    !Array.isArray(manifest.fonts) ||
    manifest.fonts.length !== expected.expectedFonts ||
    !Number.isInteger(expected.expectedFonts) ||
    expected.expectedFonts < 1
  )
    throw Error('Invalid source/font manifest')
  const listed = new Set()
  for (const row of manifest.files) {
    const name = portableName(row.file)
    if (
      listed.has(name) ||
      name === 'receiving/snapshot.json' ||
      !digest(row.sha256) ||
      !entries.has(name) ||
      sha(entries.get(name)) !== row.sha256
    )
      throw Error(`Listed snapshot file differs: ${name}`)
    listed.add(name)
  }
  if (
    entries.size !== listed.size + 1 ||
    [...entries.keys()].some((n) => n !== 'receiving/snapshot.json' && !listed.has(n))
  )
    throw Error('Archive contains unlisted files')
  for (const name of [
    'LICENSE',
    '.npmrc',
    'package.json',
    'pnpm-lock.yaml',
    'scripts/receiving-snapshot.cjs',
    'oracles/portable-platform.cjs',
    'receiving/font-inventory.json',
  ])
    if (!listed.has(name)) throw Error(`Required receiving file absent: ${name}`)
  const identities = []
  for (const face of manifest.fonts) {
    if (
      typeof face.family !== 'string' ||
      !Number.isInteger(face.weight) ||
      typeof face.style !== 'string' ||
      !/^sha256:[a-f0-9]{64}$/.test(face.resource) ||
      !face.package ||
      typeof face.package.name !== 'string' ||
      typeof face.package.version !== 'string'
    )
      throw Error('Incomplete font provenance')
    const payload = portableName(face.payload),
      license = portableName(face.license?.file)
    if (
      !listed.has(payload) ||
      `sha256:${sha(entries.get(payload))}` !== face.resource ||
      !listed.has(license) ||
      !digest(face.license.sha256) ||
      sha(entries.get(license)) !== face.license.sha256
    )
      throw Error('Font resource/license differs')
    if (
      !/^(prototype\/dist\/assets\/[^/]+\.woff2|example\/node_modules\/@fontsource\/[^/]+\/files\/[^/]+\.woff2)$/.test(
        face.destination,
      )
    )
      throw Error('Unsupported font restore destination')
    identities.push({ family: face.family, weight: face.weight, style: face.style, resource: face.resource })
  }
  const ordered = (values) =>
    values
      .map((v) =>
        JSON.stringify({ family: v.family, weight: v.weight, style: v.style, resource: v.resource }),
      )
      .sort()
  const actual = ordered(identities),
    inventory = JSON.parse(entries.get('receiving/font-inventory.json'))
  if (
    new Set(actual).size !== actual.length ||
    !Array.isArray(inventory) ||
    JSON.stringify(ordered(inventory)) !== JSON.stringify(actual)
  )
    throw Error('Exact font inventory differs')
  const packet = {
    entries,
    manifest,
    manifestSha256: expected.manifestSha256,
    archiveSha256: expected.archiveSha256,
  }
  verifiedPackets.add(packet)
  return packet
}
function extract(packet, requestedRoot) {
  if (!verifiedPackets.has(packet)) throw Error('Archive must pass preflight before extraction')
  const root = path.resolve(requestedRoot),
    parent = fs.realpathSync(path.dirname(root)),
    canonical = path.join(parent, path.basename(root))
  fs.mkdirSync(canonical) // no recursive root creation or reuse
  for (const [name, bytes] of packet.entries) {
    const destination = path.join(canonical, ...name.split('/'))
    fs.mkdirSync(path.dirname(destination), { recursive: true })
    fs.writeFileSync(destination, bytes, { flag: 'wx', mode: 0o644 })
  }
  return canonical
}
function encode(entries) {
  const chunks = []
  for (const [name, bytes] of [...entries].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    portableName(name)
    const h = Buffer.alloc(512),
      number = (value, start, length) =>
        h.write(value.toString(8).padStart(length - 1, '0') + '\0', start, length, 'ascii')
    h.write(name, 0, 100, 'ascii')
    number(0o644, 100, 8)
    number(0, 108, 8)
    number(0, 116, 8)
    number(bytes.length, 124, 12)
    number(0, 136, 12)
    h.fill(32, 148, 156)
    h[156] = 48
    h.write('ustar\0', 257, 6, 'ascii')
    h.write('00', 263, 2, 'ascii')
    const checksum = [...h].reduce((a, b) => a + b, 0)
    h.write(checksum.toString(8).padStart(6, '0') + '\0 ', 148, 8, 'ascii')
    chunks.push(h, bytes, Buffer.alloc((512 - (bytes.length % 512)) % 512))
  }
  chunks.push(Buffer.alloc(1024))
  return Buffer.concat(chunks)
}
module.exports = { sha, preflight, extract, encode, portableName }
