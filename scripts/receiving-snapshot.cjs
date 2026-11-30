/* Local test transport only. Never prepares fonts or includes credentials,
 * browser profiles, Git metadata, study sessions or the local feedback log. */
const fs = require(`node:fs`)
const path = require(`node:path`)
const crypto = require(`node:crypto`)
const { execFileSync } = require(`node:child_process`)
const repo = path.resolve(__dirname, `..`)
const hash = (bytes) => crypto.createHash(`sha256`).update(bytes).digest(`hex`)
const read = (file) => fs.readFileSync(file)
const portable = (file) => file.split(path.sep).join(`/`)
const safe = (root, file) => {
  const result = path.resolve(root, file)
  const canonicalRoot = fs.realpathSync(root)
  const inside = (candidate) => {
    const relative = path.relative(canonicalRoot, candidate)
    return (
      relative &&
      relative !== `..` &&
      !relative.startsWith(`..${path.sep}`) &&
      !path.isAbsolute(relative)
    )
  }
  if (!inside(result)) throw Error(`Snapshot path escapes its root: ${file}`)
  const missing = []
  let ancestor = result
  while (true) {
    try {
      fs.lstatSync(ancestor)
      break
    } catch (error) {
      if (error.code !== `ENOENT`) throw error
      const next = path.dirname(ancestor)
      if (next === ancestor) throw error
      missing.unshift(path.basename(ancestor))
      ancestor = next
    }
  }
  const canonical = path.join(fs.realpathSync(ancestor), ...missing)
  if (!inside(canonical))
    throw Error(`Snapshot symlink escapes its root: ${file}`)
  return canonical
}

function receive(mode) {
  const record = JSON.parse(read(path.join(repo, `receiving/snapshot.json`)))
  if (mode === `--verify`) {
    for (const file of record.files)
      if (hash(read(safe(repo, file.file))) !== file.sha256)
        throw Error(`Snapshot file changed: ${file.file}`)
  } else {
    const prepared = record.fonts.map((face) => {
      if (
        !/^(prototype\/dist\/assets\/[^/]+\.woff2|example\/node_modules\/@fontsource\/[^/]+\/files\/[^/]+\.woff2)$/.test(
          face.destination
        )
      )
        throw Error(
          `Unexpected receiving font destination: ${face.destination}`
        )
      const bytes = read(safe(repo, face.payload))
      if (`sha256:${hash(bytes)}` !== face.resource)
        throw Error(
          `Transported font changed: ${face.family}/${face.weight}/${face.style}`
        )
      const license = read(safe(repo, face.license.file))
      if (hash(license) !== face.license.sha256)
        throw Error(`Font license changed`)
      const destination = safe(repo, face.destination)
      return { destination, bytes }
    })
    for (const { destination, bytes } of prepared) {
      fs.mkdirSync(path.dirname(destination), { recursive: true })
      if (!fs.existsSync(destination) || !read(destination).equals(bytes))
        fs.writeFileSync(destination, bytes)
    }
  }
  console.log(
    JSON.stringify({
      status:
        mode === `--verify` ? `snapshot-verified` : `exact-fonts-restored`,
      files: record.files.length,
      fonts: record.fonts.length,
    })
  )
}

function create(output) {
  if (!output)
    throw Error(`Supply a new output directory or --verify/--restore-fonts`)
  const requested = path.resolve(output)
  const out = path.join(
    fs.realpathSync(path.dirname(requested)),
    path.basename(requested)
  )
  const relative = path.relative(fs.realpathSync(repo), out)
  if (
    !relative ||
    (!relative.startsWith(`..${path.sep}`) &&
      relative !== `..` &&
      !path.isAbsolute(relative))
  )
    throw Error(`Keep receiving snapshots outside the working repository`)
  fs.mkdirSync(out)
  const copy = (from, to) => {
    fs.mkdirSync(path.dirname(to), { recursive: true })
    fs.copyFileSync(from, to, fs.constants.COPYFILE_EXCL)
  }
  const walk = (directory, destination) => {
    for (const item of fs.readdirSync(directory, { withFileTypes: true })) {
      if ([`node_modules`, `dist`, `.git`].includes(item.name)) continue
      if (item.name.startsWith(`.`) || /\.(log|tgz|zip)$/.test(item.name))
        continue
      const from = path.join(directory, item.name),
        to = path.join(destination, item.name)
      if (item.isSymbolicLink())
        throw Error(`Unexpected source symlink: ${from}`)
      if (item.isDirectory()) walk(from, to)
      else if (item.isFile()) copy(from, to)
    }
  }
  for (const name of [`src`, `oracles`, `demo`, `scripts`, `packages`, `mcp`])
    walk(path.join(repo, name), path.join(out, name))
  for (const name of [
    `LICENSE`,
    `package.json`,
    `pnpm-lock.yaml`,
    `pnpm-workspace.yaml`,
    `tsconfig.json`,
    `vitest.config.ts`,
    `browser-support.mjs`,
    `stylelint.config.mjs`,
    `example/package.json`,
  ])
    copy(path.join(repo, name), path.join(out, name))
  fs.writeFileSync(
    path.join(out, `.npmrc`),
    `shamefully-hoist=true\nstrict-peer-dependencies=false\nauto-install-peers=true\n`
  )
  for (const name of [`manifest.json`, `fonts.css`, `envelopes.json`])
    copy(
      path.join(repo, `prototype/dist`, name),
      path.join(out, `prototype/dist`, name)
    )
  for (const name of [`assets`, `licenses`])
    walk(
      path.join(repo, `prototype/dist`, name),
      path.join(out, `prototype/dist`, name)
    )
  process.chdir(repo)
  const { codeFontSources } = require(`../oracles/code-font-inputs.ts`)
  const manifest = JSON.parse(
    read(path.join(repo, `prototype/dist/manifest.json`))
  )
  const fonts = codeFontSources().map((face) => {
    const bytes = Buffer.from(face.base64, `base64`)
    const original = manifest.fonts
      .find((font) => font.id === face.family)
      ?.faces.find(
        (source) => source.weight === face.weight && source.style === face.style
      )
    const destination = original
      ? `prototype/dist/${original.file}`
      : `example/node_modules/@fontsource/${face.family}/files/${face.family}-latin-${face.weight}-${face.style}.woff2`
    if (!read(path.join(repo, destination)).equals(bytes))
      throw Error(`Font origin differs`)
    const licenseFile = `prototype/dist/licenses/${face.family}.txt`
    const license = read(path.join(out, licenseFile))
    const payload = `receiving/fonts/${face.family}-${face.weight}-${face.style}.woff2`
    const payloadPath = path.join(out, payload)
    fs.mkdirSync(path.dirname(payloadPath), { recursive: true })
    fs.writeFileSync(payloadPath, bytes, { flag: `wx` })
    return {
      family: face.family,
      weight: face.weight,
      style: face.style,
      resource: `sha256:${hash(bytes)}`,
      destination,
      payload,
      package: {
        name: `@fontsource/${face.family}`,
        version: JSON.parse(
          read(
            path.join(
              repo,
              `example/node_modules/@fontsource/${face.family}/package.json`
            )
          )
        ).version,
      },
      license: { file: licenseFile, sha256: hash(license) },
    }
  })
  fs.writeFileSync(
    path.join(out, `receiving/font-inventory.json`),
    JSON.stringify(
      fonts.map(({ family, weight, style, resource }) => ({
        family,
        weight,
        style,
        resource,
      })),
      null,
      2
    )
  )
  const files = []
  const inventory = (directory) => {
    for (const item of fs.readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, item.name)
      if (item.isDirectory()) inventory(file)
      else
        files.push({
          file: portable(path.relative(out, file)),
          sha256: hash(read(file)),
        })
    }
  }
  inventory(out)
  files.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0))
  const record = {
    schema: 1,
    sourceHead: execFileSync(`git`, [`rev-parse`, `HEAD`], {
      cwd: repo,
      encoding: `utf8`,
    }).trim(),
    dirty: true,
    files,
    fonts,
  }
  fs.writeFileSync(
    path.join(out, `receiving/snapshot.json`),
    JSON.stringify(record, null, 2)
  )
  console.log(
    JSON.stringify({
      status: `snapshot-created`,
      out,
      files: files.length,
      fonts: fonts.length,
      manifestSha256: hash(read(path.join(out, `receiving/snapshot.json`))),
    })
  )
}

try {
  const [mode, ...extra] = process.argv.slice(2)
  if (extra.length) throw Error(`Expected one argument`)
  if ([`--verify`, `--restore-fonts`].includes(mode)) receive(mode)
  else create(mode)
} catch (error) {
  console.error(String(error))
  process.exitCode = 1
}
