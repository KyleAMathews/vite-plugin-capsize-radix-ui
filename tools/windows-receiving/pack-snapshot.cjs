/* Pack an already-reviewed exporter output. Never prepares fonts or installs packages. */
const fs = require('node:fs'),
  path = require('node:path')
const { sha, preflight, encode, portableName } = require('./snapshot-archive.cjs')
function pack(snapshot, output, expectedFonts = 102) {
  const root = fs.realpathSync(snapshot),
    manifestBytes = fs.readFileSync(path.join(root, 'receiving/snapshot.json')),
    manifest = JSON.parse(manifestBytes)
  const destination = path.join(fs.realpathSync(path.dirname(path.resolve(output))), path.basename(output))
  if (!path.relative(root, destination).startsWith('..' + path.sep))
    throw Error('Archive must be outside the source snapshot')
  const entries = new Map([['receiving/snapshot.json', manifestBytes]])
  for (const row of manifest.files) {
    portableName(row.file)
    const file = path.join(root, ...row.file.split('/')),
      canonical = fs.realpathSync(file),
      relative = path.relative(root, canonical)
    if (
      !relative ||
      relative.startsWith('..' + path.sep) ||
      path.isAbsolute(relative) ||
      !fs.lstatSync(file).isFile()
    )
      throw Error('Snapshot member is not an in-root regular file')
    entries.set(row.file, fs.readFileSync(file))
  }
  const bytes = encode(entries),
    identity = { archiveSha256: sha(bytes), manifestSha256: sha(manifestBytes), expectedFonts }
  preflight(bytes, identity)
  fs.writeFileSync(destination, bytes, { flag: 'wx' })
  return {
    schema: 1,
    format: 'typography-regular-ustar-v1',
    archive: destination,
    bytes: bytes.length,
    ...identity,
    files: manifest.files.length,
    sourceHead: manifest.sourceHead,
    dirty: manifest.dirty,
  }
}
module.exports = { pack }
if (require.main === module) {
  try {
    const [snapshot, output] = process.argv.slice(2)
    if (!snapshot || !output || process.argv.length !== 4)
      throw Error('Usage: node pack-snapshot.cjs EXISTING_EXPORT NEW_ARCHIVE.tar')
    console.log(JSON.stringify(pack(snapshot, output), null, 2))
  } catch (e) {
    console.error(String(e))
    process.exitCode = 1
  }
}
