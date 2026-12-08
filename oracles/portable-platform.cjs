/* Records receiving premises, then optionally runs the existing spacing oracle.
 * A successful environment probe is not a typography test result. */
const fs = require(`node:fs`)
const path = require(`node:path`)
const os = require(`node:os`)
const crypto = require(`node:crypto`)
const { spawn, execFileSync } = require(`node:child_process`)

async function main() {
  const argv = process.argv.slice(2),
    args = { engine: `chromium`, run: false }
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i]
    if (key === `--run`) args.run = true
    else if (
      [`--engine`, `--executable`, `--out`, `--expected-fonts`].includes(key)
    ) {
      const value = argv[++i]
      if (!value || value.startsWith(`--`))
        throw Error(`Missing value for ${key}`)
      args[key.slice(2)] = value
    } else throw Error(`Unknown argument ${key}`)
  }
  if (![`chromium`, `firefox`, `webkit`].includes(args.engine))
    throw Error(
      `Unsupported engine ${args.engine}; actual Safari requires another receiving driver`
    )
  if (!args.out) throw Error(`Supply --out for a new evidence directory`)
  const repo = path.resolve(__dirname, `..`),
    out = path.resolve(args.out)
  const invocationDirectory = process.cwd()
  if (args.executable) args.executable = path.resolve(args.executable)
  const fixtures = path.join(repo, `prototype/dist`)
  // Resolve links in existing ancestors before creating a new destination.
  const canonical = (candidate) => {
    const missing = []
    let parent = candidate
    while (true) {
      try {
        fs.lstatSync(parent)
        return path.join(fs.realpathSync(parent), ...missing)
      } catch (error) {
        if (error.code !== `ENOENT`) throw error
        const next = path.dirname(parent)
        if (next === parent) throw error
        missing.unshift(path.basename(parent))
        parent = next
      }
    }
  }
  const relative = path.relative(canonical(fixtures), canonical(out))
  if (
    !relative ||
    (!relative.startsWith(`..${path.sep}`) &&
      relative !== `..` &&
      !path.isAbsolute(relative))
  )
    throw Error(`Evidence must stay outside the frozen prototype fixtures`)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.mkdirSync(out)
  const sha = (bytes) => crypto.createHash(`sha256`).update(bytes).digest(`hex`)
  const read = (file) => fs.readFileSync(file)
  const git = (...command) =>
    execFileSync(`git`, command, { cwd: repo, encoding: `utf8` }).trim()
  const record = {
    schema: 1,
    status: `recording`,
    started: new Date().toISOString(),
    requested: args,
    invocationDirectory,
  }
  let browser, child, interruption, rejectInterrupted
  const interrupted = new Promise((_, reject) => {
    rejectInterrupted = reject
  })
  interrupted.catch(() => {})
  const onSignal = (signal) => {
    interruption = signal
    record.interruption = signal
    rejectInterrupted(Error(`Interrupted by ${signal}`))
    if (child) child.kill(signal)
  }
  const interrupt = () => onSignal(`SIGINT`)
  const terminate = () => onSignal(`SIGTERM`)
  process.on(`SIGINT`, interrupt)
  process.on(`SIGTERM`, terminate)
  const checkpoint = () => {
    if (interruption) throw Error(`Interrupted by ${interruption}`)
  }
  const cancellable = (operation) => Promise.race([operation, interrupted])
  try {
    const manifestBytes = read(path.join(fixtures, `manifest.json`))
    const manifest = JSON.parse(manifestBytes)
    record.fixtureManifest = { sha256: sha(manifestBytes) }
    record.fonts = manifest.fonts.flatMap((font) =>
      font.faces.map((face) => {
        const file = path.resolve(fixtures, face.file)
        if (!file.startsWith(fixtures + path.sep))
          throw Error(`Font path escapes fixture directory`)
        const hash = sha(read(file))
        if (face.resource !== `sha256:${hash}`)
          throw Error(
            `Font resource mismatch: ${font.id}/${face.weight}/${face.style}`
          )
        return {
          family: font.id,
          weight: face.weight,
          style: face.style,
          file: face.file,
          sha256: hash,
          repertoire: face.points.length,
          variations: null,
        }
      })
    )
    // Use the very same immutable input catalog as the receiving fixture.
    // Explicit TS extensions keep this catalog native-Node24 loadable through
    // transitive imports; no assets are generated.
    process.chdir(repo)
    const inputs = require(`./code-font-inputs.ts`)
    record.receivingFonts = inputs.codeFontSources().map((face) => {
      const hash = sha(Buffer.from(face.base64, `base64`))
      const evidence = inputs.codeAnchors.filter(
        (anchor) =>
          anchor.family === face.family &&
          anchor.weight === face.weight &&
          anchor.style === face.style &&
          anchor.resource === `sha256:${hash}`
      )
      if (evidence.length !== 1)
        throw Error(
          `Receiving font provenance mismatch: ${face.family}/${face.weight}/${face.style}`
        )
      return {
        family: face.family,
        weight: face.weight,
        style: face.style,
        sha256: hash,
        anchor: evidence[0],
        variations: null,
      }
    })
    if (args[`expected-fonts`]) {
      const file = path.resolve(invocationDirectory, args[`expected-fonts`])
      const bytes = read(file)
      const identity = (face) => ({
        family: face.family,
        weight: face.weight,
        style: face.style,
        resource: face.resource ?? `sha256:${face.sha256}`,
      })
      const ordered = (faces) =>
        faces.map(identity).sort((a, b) => {
          const left = JSON.stringify(a),
            right = JSON.stringify(b)
          return left < right ? -1 : left > right ? 1 : 0
        })
      const expected = ordered(JSON.parse(bytes))
      const actual = ordered(record.receivingFonts)
      record.fontInventory = {
        file,
        sha256: sha(bytes),
        expectedFaces: expected.length,
        actualFaces: actual.length,
        exactMatch: JSON.stringify(expected) === JSON.stringify(actual),
      }
      if (!record.fontInventory.exactMatch)
        throw Error(
          `Receiving font inventory differs from transported source snapshot`
        )
    }
    const sourceFiles = git(
      `ls-files`,
      `--cached`,
      `--others`,
      `--exclude-standard`,
      `-z`,
      `--`,
      `src`,
      `oracles`,
      `package.json`,
      `pnpm-lock.yaml`,
      `example/package.json`
    )
      .split(`\0`)
      .filter(Boolean)
      .sort()
    record.source = {
      head: git(`rev-parse`, `HEAD`),
      dirty: git(`status`, `--porcelain`),
      files: sourceFiles.map((file) => {
        try {
          return {
            file,
            status: `present`,
            sha256: sha(read(path.join(repo, file))),
          }
        } catch (error) {
          if (error.code !== `ENOENT`) throw error
          return { file, status: `deleted`, sha256: null }
        }
      }),
    }
    record.os = {
      platform: process.platform,
      architecture: process.arch,
      release: os.release(),
      version: os.version(),
      node: process.version,
      runner: Object.fromEntries(
        [`RUNNER_OS`, `RUNNER_ARCH`, `ImageOS`, `ImageVersion`].map((key) => [
          key,
          process.env[key] ?? null,
        ])
      ),
      displayScaling: null,
    }
    const playwright = require(`playwright`)
    const { receivingBrowserChoice } = require(`./browser-launch.ts`)
    const choice = receivingBrowserChoice(args.engine, {
      ...process.env,
      ...(args.executable
        ? {
            [args.engine === `chromium`
              ? `CHROME_PATH`
              : `${args.engine.toUpperCase()}_PATH`]: args.executable,
          }
        : {}),
    })
    const engine = playwright[choice.engine]
    // A channel is resolved by Playwright; the actual process path must be
    // supplied explicitly to this identity-recording CLI.
    if (choice.options.channel)
      throw Error(`Use --executable for a recorded branded-browser path`)
    const executable = choice.options.executablePath
      ? path.resolve(choice.options.executablePath)
      : engine.executablePath()
    record.browser = {
      engine: args.engine,
      executable,
      executableSha256: sha(read(executable)),
      playwright: require(`playwright/package.json`).version,
      oraclePin: JSON.parse(read(path.join(repo, `package.json`)))
        .devDependencies[`@tanstack/oracles`],
    }
    browser = await engine.launch({
      ...choice.options,
      executablePath: executable,
    })
    checkpoint()
    record.browser.version = browser.version()
    const page = await cancellable(
      browser.newPage({
        viewport: { width: 1000, height: 1200 },
        deviceScaleFactor: 1,
      })
    )
    // A standards-mode document, as every oracle fixture page.
    await cancellable(page.setContent(`<!doctype html><html lang="en">`))
    record.probe = await cancellable(
      page.evaluate(() => {
        const style = document.createElement(`style`),
          element = document.createElement(`div`)
        element.className = `platform-scope-probe`
        style.textContent = `@scope (.platform-scope-probe) { :scope { --platform-scope-active: yes; } }`
        document.head.append(style)
        document.body.append(element)
        const scope =
          getComputedStyle(element)
            .getPropertyValue(`--platform-scope-active`)
            .trim() === `yes`
        element.remove()
        style.remove()
        return {
          userAgent: navigator.userAgent,
          viewport: { width: innerWidth, height: innerHeight },
          dpr: devicePixelRatio,
          visualViewportScale: visualViewport?.scale ?? null,
          capabilities: {
            scope,
            capAdjustment: CSS.supports(`font-size-adjust`, `cap-height 0.7`),
            textBox: CSS.supports(`text-box`, `trim-both ex alphabetic`),
          },
          fontLoading: {
            context: `empty capability probe; receiving fixture loads supplied faces separately`,
            status: document.fonts.status,
          },
        }
      })
    )
    await browser.close()
    browser = undefined
    checkpoint()
    record.requiredCapabilities = [`scope`, `textBox`]
    record.status = record.requiredCapabilities.every(
      (name) => record.probe.capabilities[name]
    )
      ? `premises-recorded`
      : `unverified-capabilities`
    if (record.status !== `premises-recorded`) {
      process.exitCode = 2
      return
    }
    if (!args.run) return
    // Resolve the installed binary directly: no shell or platform-specific pnpm.cmd quoting.
    const packageRoot = path.dirname(
      require.resolve(`@tanstack/oracles/package.json`)
    )
    const oraclePackage = JSON.parse(
      read(path.join(packageRoot, `package.json`))
    )
    record.browser.installedOracle = {
      version: oraclePackage.version,
      packageSha256: sha(read(path.join(packageRoot, `package.json`))),
    }
    const command = [
      path.resolve(packageRoot, oraclePackage.bin[`oracle-gaps`]),
      `--package`,
      repo,
      `--source`,
      `src/typography/integration-spacing.ts`,
      `--config`,
      `oracles/integration.vitest.config.ts`,
      `--mutants`,
      `oracles/mutants/portable`,
      `--only`,
      `authored:portable-spacing-freeze`,
      `--contexts`,
      `2`,
      `--seed`,
      `20261123`,
      `--out`,
      path.join(out, `oracle`),
    ]
    const env = {
      ...process.env,
      ORACLE_BROWSER: args.engine,
      ORACLE_CASE: `^integration-native-spacing(?: | > )`,
      [args.engine === `chromium`
        ? `CHROME_PATH`
        : `${args.engine.toUpperCase()}_PATH`]: executable,
    }
    record.receiving = {
      executable: process.execPath,
      arguments: command,
      selection: env.ORACLE_CASE,
      status: `running`,
    }
    const fd = fs.openSync(path.join(out, `oracle.log`), `wx`)
    let exit
    try {
      exit = await new Promise((resolve, reject) => {
        child = spawn(process.execPath, command, {
          cwd: repo,
          env,
          stdio: [`ignore`, fd, fd],
        })
        child.once(`error`, (error) => {
          reject(error)
        })
        child.once(`close`, (code, signal) => {
          resolve({ code, signal })
        })
      })
    } finally {
      fs.closeSync(fd)
    }
    child = undefined
    record.receiving.exit = exit
    record.receiving.status = `exited`
    checkpoint()
    const { readSelectedReceivingResult } = require(`./receiving-result.ts`)
    record.receiving = {
      ...record.receiving,
      ...readSelectedReceivingResult(
        path.join(out, `oracle`),
        {
          id: `authored:portable-spacing-freeze`,
          source: `src/typography/integration-spacing.ts`,
        },
        exit
      ),
    }
    record.status = record.receiving.status
    if (record.status !== `passed-selected-spacing-law`) process.exitCode = 1
  } catch (error) {
    record.status = `failed-or-unverified`
    record.error = String(error)
    process.exitCode = 1
  } finally {
    if (browser)
      try {
        await browser.close()
      } catch (error) {
        record.cleanupError = String(error)
        record.status = `failed-or-unverified`
        process.exitCode = 1
      }
    if (interruption) {
      record.status = `interrupted`
      process.exitCode = interruption === `SIGINT` ? 130 : 143
    }
    process.off(`SIGINT`, interrupt)
    process.off(`SIGTERM`, terminate)
    record.finished = new Date().toISOString()
    fs.writeFileSync(
      path.join(out, `platform.json`),
      JSON.stringify(record, null, 2) + `\n`,
      { flag: `wx` }
    )
    process.stdout.write(
      `${record.status}: ${path.join(out, `platform.json`)}\n`
    )
  }
}
main().catch((error) => {
  process.stderr.write(`${error}\n`)
  process.exitCode = 1
})
