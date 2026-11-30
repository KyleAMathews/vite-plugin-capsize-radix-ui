/* Windows outer receiver. CLI default services never simulate an OS/browser/install. */
const fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os'),
  crypto = require('node:crypto')
const { spawn, spawnSync } = require('node:child_process')
const { createRequire } = require('node:module')
const { sha, preflight, extract } = require('./snapshot-archive.cjs')
const active = new Set()
function atomicJson(file, value) {
  const temporary = file + '.next'
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2) + '\n')
  fs.renameSync(temporary, file)
}
function newPath(requested) {
  const full = path.resolve(requested),
    result = path.join(fs.realpathSync(path.dirname(full)), path.basename(full))
  try {
    fs.lstatSync(result)
    throw Error(`Destination already exists: ${result}`)
  } catch (e) {
    if (e.code !== 'ENOENT') throw e
  }
  return result
}
const inside = (a, b) => {
  const r = path.relative(a, b)
  return !r || (!r.startsWith('..' + path.sep) && r !== '..' && !path.isAbsolute(r))
}
function terminate(child) {
  if (!child.pid) return null
  if (process.platform === 'win32') {
    const taskkill = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'taskkill.exe')
    const r = spawnSync(taskkill, ['/PID', String(child.pid), '/T', '/F'], {
      windowsHide: true,
      encoding: 'utf8',
      timeout: 15000,
    })
    return r.status === 0 ? null : `Owned-process taskkill failed: ${r.error ?? r.stderr ?? r.status}`
  }
  try {
    process.kill(-child.pid, 'SIGKILL')
    return null
  } catch (e) {
    return e.code === 'ESRCH' ? null : String(e)
  }
}
async function runLogged(executable, args, options) {
  const log = fs.openSync(options.log, 'wx'),
    stdout = [],
    cleanupErrors = []
  let child,
    timer,
    graceTimer,
    timedOut = false,
    interruption = null
  try {
    return await new Promise((resolve) => {
      let done = false,
        stopping = false,
        captured = 0
      const publish = (phase) => {
        const progress = {
          phase,
          timedOut,
          interruption,
          cleanupErrors: [...cleanupErrors],
          childCloseConfirmed: false,
        }
        try {
          options.onProgress?.(progress)
        } catch (error) {
          cleanupErrors.push(`Progress checkpoint failed: ${String(error)}`)
        }
      }
      const finish = (result) => {
        if (done) return
        done = true
        clearTimeout(timer)
        clearTimeout(graceTimer)
        if (result.completion !== 'close-unconfirmed') active.delete(child)
        process.off('SIGINT', interrupt)
        process.off('SIGTERM', term)
        if (result.completion === 'close-unconfirmed') {
          child.stdout.removeListener('data', onOut)
          child.stderr.removeListener('data', onErrorOutput)
          child.stdout.destroy?.()
          child.stderr.destroy?.()
          child.stdout.unref?.()
          child.stderr.unref?.()
          child.unref?.()
        }
        resolve({
          ...result,
          timedOut,
          interruption,
          cleanupErrors: [...cleanupErrors],
          stdout: Buffer.concat(stdout).toString('utf8'),
        })
      }
      const stop = (signal) => {
        if (done) return
        if (stopping) {
          if (signal) {
            interruption ??= signal
            publish('interruption-during-cleanup')
          }
          return
        }
        stopping = true
        clearTimeout(timer)
        if (signal) interruption = signal
        else timedOut = true
        publish('termination-requested')
        const error = terminate(child)
        if (error) cleanupErrors.push(error)
        publish(error ? 'termination-failed' : 'awaiting-child-close')
        if (!done)
          graceTimer = setTimeout(() => {
            cleanupErrors.push('Child close was not confirmed; owned process-tree cleanup remains unverified')
            publish('close-unconfirmed')
            finish({ code: null, signal: null, completion: 'close-unconfirmed', childCloseConfirmed: false })
          }, options.terminationGraceMs ?? 2000)
      }
      const interrupt = () => stop('SIGINT'),
        term = () => stop('SIGTERM')
      const onOut = (bytes) => {
        fs.writeSync(log, bytes)
        if (captured < 1048576) {
          stdout.push(bytes.subarray(0, 1048576 - captured))
          captured += bytes.length
        }
      }
      const onErrorOutput = (bytes) => fs.writeSync(log, bytes)
      child = spawn(executable, args, {
        cwd: options.cwd,
        env: options.env,
        shell: false,
        detached: process.platform !== 'win32',
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
      })
      active.add(child)
      child.stdout.on('data', onOut)
      child.stderr.on('data', onErrorOutput)
      child.once('error', (error) =>
        finish({
          code: null,
          signal: null,
          error: String(error),
          completion: 'spawn-failed',
          childCloseConfirmed: false,
        }),
      )
      child.once('close', (code, signal) => {
        active.delete(child)
        finish({ code, signal, completion: 'close-confirmed', childCloseConfirmed: true })
      })
      process.on('SIGINT', interrupt)
      process.on('SIGTERM', term)
      timer = setTimeout(() => stop(null), options.timeoutMs ?? 600000)
    })
  } finally {
    clearTimeout(timer)
    clearTimeout(graceTimer)
    fs.closeSync(log)
  }
}
function assessPortable(packet, exit, expected) {
  if (
    exit.code !== 0 ||
    exit.signal ||
    exit.error ||
    exit.timedOut ||
    exit.interruption ||
    exit.cleanupErrors?.length
  )
    throw Error('Portable child did not complete cleanly')
  if (
    !packet ||
    Array.isArray(packet) ||
    packet.schema !== 1 ||
    packet.error ||
    packet.cleanupError ||
    packet.interruption
  )
    throw Error('Portable receipt is missing or incomplete')
  const status = expected.spacing ? 'passed-selected-spacing-law' : 'premises-recorded'
  if (packet.status !== status || (expected.spacing && packet.receiving?.status !== status))
    throw Error('Portable receipt does not establish the requested selected result')
  if (
    packet.browser?.engine !== 'chromium' ||
    packet.browser.executable !== expected.executable ||
    packet.browser.executableSha256 !== expected.executableSha256 ||
    typeof packet.browser.version !== 'string' ||
    !packet.browser.version
  )
    throw Error('Portable browser identity differs')
  if (packet.source?.head !== expected.receivingCommit) throw Error('Portable source commit differs')
  const inventory = packet.fontInventory
  if (
    inventory?.exactMatch !== true ||
    inventory.expectedFaces !== expected.fontCount ||
    inventory.actualFaces !== expected.fontCount
  )
    throw Error('Portable font inventory differs')
  if (
    packet.probe?.dpr !== 1 ||
    packet.probe.capabilities?.scope !== true ||
    packet.probe.capabilities?.textBox !== true
  )
    throw Error('Portable capability/DPR premise differs')
  if (expected.spacing) {
    // This validates the canonical reader's result metadata, not typography geometry.
    // Provisional/nondeterministic judgment stays with its recorded selected status.
    const selected = packet.receiving
    if (
      !selected ||
      Array.isArray(selected) ||
      !selected.exit ||
      selected.exit.code !== 0 ||
      selected.exit.signal !== null ||
      selected.resultError !== undefined ||
      selected.error !== undefined ||
      selected.cleanupError !== undefined ||
      selected.interruption !== undefined ||
      (selected.frameworkError !== undefined && typeof selected.frameworkError !== 'string')
    )
      throw Error('Selected receiving evidence is incomplete or contradictory')
    if (
      !Array.isArray(selected.baseline) ||
      !selected.baseline.length ||
      !selected.baseline.every(
        (row) =>
          row &&
          Number.isInteger(row.passed) &&
          row.passed >= 0 &&
          Number.isInteger(row.failed) &&
          row.failed === 0,
      ) ||
      !selected.baseline.some((row) => row.passed > 0)
    )
      throw Error('Selected receiving baseline is incomplete or not passing')
    if (
      !Array.isArray(selected.faults) ||
      selected.faults.length !== 1 ||
      !selected.faults.every(
        (fault) =>
          fault?.id === 'authored:portable-spacing-freeze' &&
          fault.source === 'src/typography/integration-spacing.ts' &&
          fault.outcome === 'killed',
      )
    )
      throw Error('Selected receiving fault/source evidence differs')
  }
  return status
}
function packageFingerprint(directory) {
  const root = fs.realpathSync(directory),
    files = []
  function walk(dir) {
    for (const item of fs
      .readdirSync(dir, { withFileTypes: true })
      .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
      if (['node_modules', '.git'].includes(item.name)) continue
      const full = path.join(dir, item.name)
      if (item.isDirectory()) walk(full)
      else if (item.isFile())
        files.push({
          file: path.relative(root, full).split(path.sep).join('/'),
          sha256: sha(fs.readFileSync(full)),
        })
      else throw Error('Unsupported oracle distribution link/special file')
      if (files.length > 20000) throw Error('Unexpectedly large oracle distribution')
    }
  }
  walk(root)
  return { sha256: sha(Buffer.from(JSON.stringify(files))), files: files.length }
}
async function edgeMetadata(options, exec) {
  const executable = path.join(
    process.env.SystemRoot || 'C:\\Windows',
    'System32',
    'WindowsPowerShell',
    'v1.0',
    'powershell.exe',
  )
  const args = [
    '-NoProfile',
    '-NonInteractive',
    '-File',
    path.join(__dirname, 'edge-metadata.ps1'),
    ...(options.edgePath ? ['-EdgePath', options.edgePath] : []),
  ]
  const r = await exec('edge-metadata', executable, args)
  const metadata = JSON.parse(r.stdout.trim()),
    bytes = fs.readFileSync(metadata.path)
  if (bytes.readUInt16LE(0) !== 0x5a4d) throw Error('Edge executable has no PE header')
  const pe = bytes.readUInt32LE(0x3c)
  if (bytes.subarray(pe, pe + 4).toString('binary') !== 'PE\0\0') throw Error('Invalid Edge PE header')
  const machine = bytes.readUInt16LE(pe + 4)
  return {
    ...metadata,
    versionDirectoryCandidate: metadata.versionDirectoryCandidate ?? null,
    versionDllCandidate: metadata.versionDllCandidate ?? null,
    loadedModuleAttestation: {
      status: 'unverified',
      reason: 'Launcher metadata and a candidate DLL do not identify loaded browser modules',
    },
    productVersionCorrespondence: 'not-attested',
    sha256: sha(bytes),
    binaryArchitecture: { 34404: 'x64', 43620: 'arm64', 332: 'x86' }[machine] ?? `PE-${machine}`,
    headless: true,
  }
}
function listedDrift(packet, root) {
  return packet.manifest.files.flatMap((row) => {
    try {
      return sha(fs.readFileSync(path.join(root, ...row.file.split('/')))) === row.sha256 ? [] : [row.file]
    } catch {
      return [row.file]
    }
  })
}
async function runReceiver(options, controlled = undefined) {
  const out = newPath(options.out),
    root = newPath(options.root)
  let archive = path.resolve(options.archive)
  if (inside(root, out) || inside(out, root) || inside(root, archive) || inside(out, archive))
    throw Error('Archive, new receiver and new evidence roots must be disjoint')
  fs.mkdirSync(out)
  const record = {
    schema: 1,
    status: 'recording',
    stage: 'created',
    started: new Date().toISOString(),
    execution: controlled ? 'controlled-local-collaborator; no Windows/browser/install claim' : 'native',
    requested: { mode: options.mode ?? 'probe', product: 'msedge' },
    transport: {
      repository: options.sourceRepository ?? null,
      producerRunId: options.sourceRunId ?? null,
      artifactId: options.sourceArtifactId ?? null,
    },
    commands: [],
    cleanupErrors: [],
    primaryError: null,
  }
  const checkpoint = (stage) => {
    record.stage = stage
    atomicJson(path.join(out, 'run.json'), record)
  }
  let packet,
    extracted = false,
    code = 1
  const env = {
    ...Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^git_/i.test(key))),
    CI: 'true',
    GIT_DEFAULT_HASH: 'sha1',
    GIT_ATTR_NOSYSTEM: '1',
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_GLOBAL: path.join(out, 'empty-gitconfig'),
  }
  for (const key of [
    'NODE_OPTIONS',
    'NODE_PATH',
    'ORACLE_BROWSER_CHANNEL',
    'FIREFOX_PATH',
    'WEBKIT_PATH',
    'CODE_BROWSER',
    'COMPOSITION_BROWSER',
  ])
    delete env[key]
  const exec = async (label, executable, args, cwd = root) => {
    const log = `${String(record.commands.length + 1).padStart(2, '0')}-${label}.log`
    const entry = { label, executable, arguments: args, log, status: 'running' }
    record.commands.push(entry)
    atomicJson(path.join(out, 'run.json'), record)
    const onProgress = (progress) => {
      Object.assign(entry, { status: progress.phase, ...progress })
      if (progress.interruption) record.interruption = progress.interruption
      atomicJson(path.join(out, 'run.json'), record)
    }
    const r = controlled?.execute
      ? await controlled.execute(label, executable, args, { cwd, env, log: path.join(out, log), onProgress })
      : await runLogged(executable, args, {
          cwd,
          env,
          log: path.join(out, log),
          timeoutMs: options.childTimeoutMs,
          onProgress,
        })
    Object.assign(entry, {
      status: r.completion === 'close-unconfirmed' ? 'cleanup-unverified' : 'completed',
      completion: r.completion ?? null,
      childCloseConfirmed: r.childCloseConfirmed ?? null,
      cleanupErrors: r.cleanupErrors ?? [],
      code: r.code,
      signal: r.signal,
      error: r.error ?? null,
      timedOut: !!r.timedOut,
      interruption: r.interruption ?? null,
    })
    record.cleanupErrors.push(...(r.cleanupErrors ?? []))
    atomicJson(path.join(out, 'run.json'), record)
    if (r.interruption) record.interruption = r.interruption
    if (r.code !== 0 || r.signal || r.error || r.timedOut || r.interruption)
      throw Error(`${label} failed; retain ${log}`)
    return r
  }
  try {
    checkpoint('transport')
    if (!['transport', 'probe', 'spacing'].includes(options.mode ?? 'probe'))
      throw Error('Mode must be transport, probe or spacing')
    for (const key of ['sourceRunId', 'sourceArtifactId'])
      if (options[key] && !/^[0-9]+$/.test(options[key]))
        throw Error('Source run/artifact identity must be numeric')
    if (options.sourceRepository && !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(options.sourceRepository))
      throw Error('Invalid source repository identity')
    const fontCount = options.expectedFonts ?? 102
    archive = fs.realpathSync(archive)
    if (inside(root, archive) || inside(out, archive)) throw Error('Canonical archive path is not disjoint')
    packet = preflight(fs.readFileSync(archive), {
      archiveSha256: options.archiveSha256,
      manifestSha256: options.manifestSha256,
      expectedFonts: fontCount,
    })
    record.transport = {
      ...record.transport,
      archiveSha256: packet.archiveSha256,
      manifestSha256: packet.manifestSha256,
      files: packet.manifest.files.length,
      fontCount,
    }
    extract(packet, root)
    extracted = true
    fs.copyFileSync(path.join(root, 'receiving/snapshot.json'), path.join(out, 'snapshot.json'))
    fs.copyFileSync(path.join(root, 'receiving/font-inventory.json'), path.join(out, 'font-inventory.json'))
    record.source = {
      sourceHead: packet.manifest.sourceHead,
      dirty: packet.manifest.dirty,
      workflowRevision: process.env.GITHUB_SHA ?? null,
    }
    record.platform = {
      platform: process.platform,
      architecture: process.arch,
      release: os.release(),
      version: os.version(),
      displayScaling: null,
      runner: Object.fromEntries(
        ['RUNNER_OS', 'RUNNER_ARCH', 'ImageOS', 'ImageVersion'].map((k) => [k, process.env[k] ?? null]),
      ),
    }
    record.runtime = { node: process.version }
    checkpoint('snapshot-verification')
    await exec('snapshot-verify', process.execPath, ['scripts/receiving-snapshot.cjs', '--verify'])
    checkpoint('synthetic-git')
    const emptyTemplate = path.join(out, 'empty-git-template')
    fs.mkdirSync(emptyTemplate)
    fs.writeFileSync(env.GIT_CONFIG_GLOBAL, '')
    env.GIT_TEMPLATE_DIR = emptyTemplate
    await exec('git-init', 'git', ['init', '--quiet', '--initial-branch=receiving', root])
    const metadataRoot = path.join(root, '.git')
    if (!fs.lstatSync(metadataRoot).isDirectory() || fs.lstatSync(metadataRoot).isSymbolicLink())
      throw Error('Requested Git metadata root is not an owned directory')
    const git = (label, args) =>
      exec(label, 'git', ['--git-dir=' + metadataRoot, '--work-tree=' + root, ...args])
    const identity = (
      await git('git-owned-root', ['rev-parse', '--show-toplevel', '--absolute-git-dir', '--git-common-dir'])
    ).stdout
      .trim()
      .split(/\r?\n/)
    const same = (a, b) => path.relative(fs.realpathSync(a), fs.realpathSync(b)) === ''
    if (
      identity.length !== 3 ||
      !same(identity[0], root) ||
      !same(identity[1], metadataRoot) ||
      !same(path.resolve(root, identity[2]), metadataRoot)
    )
      throw Error('Git repository/worktree metadata ownership differs before bootstrap writes')
    await git('git-no-crlf', ['config', 'core.autocrlf', 'false'])
    await git('git-no-attributes', ['config', 'core.attributesFile', env.GIT_CONFIG_GLOBAL])
    const names = [...packet.manifest.files.map((x) => x.file), 'receiving/snapshot.json']
    const pathspec = path.join(out, 'source-paths.nul')
    fs.writeFileSync(pathspec, names.join('\0') + '\0')
    await git('git-add-exact', [
      '--literal-pathspecs',
      'add',
      '--pathspec-from-file=' + pathspec,
      '--pathspec-file-nul',
    ])
    const staged = (await git('git-index-identity', ['ls-files', '--stage', '-z'])).stdout
      .split('\0')
      .filter(Boolean)
    if (staged.length !== packet.entries.size) throw Error('Synthetic Git index file count differs')
    for (const line of staged) {
      const m = /^100644 ([a-f0-9]{40}) 0\t(.+)$/.exec(line),
        bytes = m && packet.entries.get(m[2])
      if (
        !bytes ||
        m[1] !==
          crypto
            .createHash('sha1')
            .update(Buffer.from(`blob ${bytes.length}\0`))
            .update(bytes)
            .digest('hex')
      )
        throw Error('Synthetic Git index bytes differ')
    }
    await git('git-snapshot-commit', [
      '-c',
      'user.name=Receiving snapshot',
      '-c',
      'user.email=receiving@example.invalid',
      '-c',
      'commit.gpgsign=false',
      'commit',
      '--quiet',
      '-m',
      'Exact receiving snapshot (local setup only)',
    ])
    record.source.receivingCommit = (await git('git-identity', ['rev-parse', 'HEAD'])).stdout.trim()
    fs.mkdirSync(path.join(root, '.git/info'), { recursive: true })
    fs.writeFileSync(
      path.join(root, '.git/info/exclude'),
      '\nnode_modules/\n.receiver-pnpm-store/\nprototype/dist/demo/\n',
    )
    if (listedDrift(packet, root).length) throw Error('Git setup changed original snapshot bytes')
    if (options.mode === 'transport') {
      record.status = 'transport-verified'
      code = 0
      return record
    }
    checkpoint('windows-prerequisites')
    if (!controlled && process.platform !== 'win32')
      throw Error(
        'Actual Edge receiving requires a Windows process; use --mode transport for source-only validation',
      )
    if (process.versions.node !== '24.19.0') throw Error('This prepared lane pins Node24.19.0')
    if (!options.pnpmCli || !/^[a-f0-9]{64}$/.test(options.oracleTreeSha256 ?? ''))
      throw Error('Supply exact pnpm CLI path and accepted sender oracle-tree digest')
    const pnpmCli = fs.realpathSync(options.pnpmCli)
    record.runtime.pnpmCliSha256 = sha(fs.readFileSync(pnpmCli))
    const version = (await exec('pnpm-version', process.execPath, [pnpmCli, '--version'])).stdout.trim()
    if (version !== '11.1.0') throw Error('This prepared lane pins pnpm11.1.0')
    record.runtime.pnpm = version
    checkpoint('dependencies')
    await exec('frozen-install', process.execPath, [
      pnpmCli,
      'install',
      '--frozen-lockfile',
      '--store-dir',
      path.join(root, '.receiver-pnpm-store'),
      '--reporter',
      'append-only',
    ])
    const req = createRequire(path.join(root, 'package.json')),
      oracleFile = req.resolve('@tanstack/oracles/package.json'),
      oracleRoot = path.dirname(oracleFile)
    record.runtime.playwright = req('playwright/package.json').version
    record.runtime.oraclePin = JSON.parse(fs.readFileSync(path.join(root, 'package.json'))).devDependencies[
      '@tanstack/oracles'
    ]
    record.runtime.oracleDistribution = packageFingerprint(oracleRoot)
    if (record.runtime.oracleDistribution.sha256 !== options.oracleTreeSha256)
      throw Error('Installed oracle distribution differs from the accepted sender bytes')
    const tools = `const fs=require('node:fs'),p=require('node:path'),c=require('node:crypto');const hash=b=>c.createHash('sha256').update(b).digest('hex');require('esbuild').transformSync('const x=1',{minify:true});(async()=>{const r=require('rollup');const b=await r.rollup({input:'virtual',plugins:[{name:'receiving-control',resolveId:x=>x,load:()=> 'export const x=1'}]});await b.generate({format:'es'});await b.close();const names=['@esbuild/win32-'+process.arch,'@rollup/rollup-win32-'+process.arch+'-msvc'];console.log(JSON.stringify(names.map(n=>{const f=require.resolve(n+'/package.json');return {name:n,version:JSON.parse(fs.readFileSync(f)).version,packageSha256:hash(fs.readFileSync(f))}})))})().catch(e=>{console.error(e);process.exitCode=1})`
    record.runtime.nativeTools = JSON.parse(
      (await exec('native-tool-control', process.execPath, ['-e', tools])).stdout.trim(),
    )
    checkpoint('font-restore')
    await exec('exact-font-restore', process.execPath, ['scripts/receiving-snapshot.cjs', '--restore-fonts'])
    await exec('restored-snapshot-verify', process.execPath, ['scripts/receiving-snapshot.cjs', '--verify'])
    checkpoint('edge-acquisition')
    record.browser = controlled?.edgeMetadata
      ? await controlled.edgeMetadata(options, exec)
      : await edgeMetadata(options, exec)
    env.ORACLE_BROWSER = 'chromium'
    env.CHROME_PATH = record.browser.path
    const expected = {
      spacing: options.mode === 'spacing',
      executable: record.browser.path,
      executableSha256: record.browser.sha256,
      receivingCommit: record.source.receivingCommit,
      fontCount,
    }
    checkpoint(expected.spacing ? 'selected-spacing' : 'capabilities')
    const childOut = path.join(out, 'portable'),
      args = [
        'oracles/portable-platform.cjs',
        '--engine',
        'chromium',
        '--executable',
        expected.executable,
        '--expected-fonts',
        'receiving/font-inventory.json',
        '--out',
        childOut,
        ...(expected.spacing ? ['--run'] : []),
      ]
    const completed = await exec('portable-receiving', process.execPath, args)
    let result
    try {
      result = JSON.parse(fs.readFileSync(path.join(childOut, 'platform.json'), 'utf8'))
    } catch (e) {
      throw Error(`Portable receipt cannot be read: ${e}`)
    }
    record.portable = { packet: 'portable/platform.json', status: result.status }
    record.status = assessPortable(result, completed, expected)
    const after = controlled?.edgeMetadata
      ? await controlled.edgeMetadata(options, exec)
      : await edgeMetadata(options, exec)
    if (
      after.path !== record.browser.path ||
      after.sha256 !== record.browser.sha256 ||
      after.fileVersion !== record.browser.fileVersion ||
      JSON.stringify(after.versionDllCandidate) !== JSON.stringify(record.browser.versionDllCandidate)
    )
      throw Error('Selected Edge changed during receiving')
    code = 0
    return record
  } catch (error) {
    record.status = record.interruption ? 'interrupted' : 'failed-or-unverified'
    record.primaryError = String(error)
    return record
  } finally {
    for (const child of active) {
      const error = terminate(child)
      if (error) record.cleanupErrors.push(error)
    }
    if (extracted) {
      record.sourceDrift = listedDrift(packet, root)
      if (record.sourceDrift.length)
        record.cleanupErrors.push('Manifest-listed source/font/license files changed')
      try {
        if (sha(fs.readFileSync(path.join(root, 'receiving/snapshot.json'))) !== packet.manifestSha256)
          record.cleanupErrors.push('Original snapshot manifest changed')
      } catch (e) {
        record.cleanupErrors.push(String(e))
      }
    }
    if (record.cleanupErrors.length) {
      record.status = record.interruption ? 'interrupted' : 'failed-or-unverified'
      code = 1
    }
    record.finished = new Date().toISOString()
    record.exitCode = code
    checkpoint(record.stage)
    const artifacts = fs
      .readdirSync(out)
      .filter((n) => fs.lstatSync(path.join(out, n)).isFile())
      .sort()
      .map((file) => ({ file, sha256: sha(fs.readFileSync(path.join(out, file))) }))
    atomicJson(path.join(out, 'outer-artifacts.sha256.json'), artifacts)
  }
}
module.exports = { runReceiver, runLogged, assessPortable, packageFingerprint, listedDrift }
if (require.main === module) {
  ;(async () => {
    const keys = {
        '--archive': 'archive',
        '--root': 'root',
        '--out': 'out',
        '--mode': 'mode',
        '--edge-path': 'edgePath',
        '--pnpm-cli': 'pnpmCli',
        '--archive-sha256': 'archiveSha256',
        '--manifest-sha256': 'manifestSha256',
        '--oracle-tree-sha256': 'oracleTreeSha256',
      },
      options = { mode: 'probe' }
    const argv = process.argv.slice(2)
    for (let i = 0; i < argv.length; i++) {
      const key = keys[argv[i]],
        value = argv[++i]
      if (!key || !value || value.startsWith('--') || (options[key] && key !== 'mode'))
        throw Error('Invalid receiver arguments')
      options[key] = value
    }
    for (const key of ['archive', 'root', 'out', 'archiveSha256', 'manifestSha256'])
      if (!options[key]) throw Error(`Missing --${key.replace(/[A-Z]/g, (x) => '-' + x.toLowerCase())}`)
    for (const [key, env] of [
      ['sourceRepository', 'SOURCE_REPOSITORY'],
      ['sourceRunId', 'SOURCE_RUN_ID'],
      ['sourceArtifactId', 'SOURCE_ARTIFACT_ID'],
    ])
      options[key] = process.env[env]
    const result = await runReceiver(options)
    console.log(`${result.status}: ${path.join(options.out, 'run.json')}`)
    process.exitCode = result.exitCode
  })().catch((e) => {
    console.error(String(e))
    process.exitCode = 1
  })
}
