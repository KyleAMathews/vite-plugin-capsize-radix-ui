// Controlled collaborator faults exercise the real harness source, without
// starting Chrome or registering the typography oracle files as ordinary tests.
const fs = require(`node:fs`)
const path = require(`node:path`)
const Module = require(`node:module`)
const { createRequire } = require(`node:module`)
const repository = process.env.TYPOGRAPHY_REPO || process.cwd()
const sourceDirectory =
  process.env.TYPOGRAPHY_ORACLE_SOURCE || path.join(repository, `oracles`)
const repositoryRequire = createRequire(path.join(repository, `package.json`))
const ts = repositoryRequire(`typescript`)
const { PNG } = repositoryRequire(`pngjs`)

function load(source, filename, imports) {
  const javascript = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText
  const mod = new Module(filename)
  mod.filename = filename
  mod.paths = Module._nodeModulePaths(repository)
  mod.require = (name) =>
    name in imports ? imports[name] : repositoryRequire(name)
  mod._compile(javascript, filename)
  return mod.exports
}

function browserHarness(faults) {
  const counts = { pageClose: 0, browserClose: 0, launch: 0 }
  const errors = Object.fromEntries(
    [
      `primary`,
      `cleanup`,
      `launch`,
      `content`,
      `fonts`,
      `screenshot`,
      `pageClose`,
    ].map((stage) => [stage, new Error(stage)])
  )
  const remaining = { ...faults }
  function fault(stage) {
    if (remaining[stage] > 0) {
      remaining[stage]--
      throw errors[stage]
    }
  }
  const png = new PNG({ width: 1, height: 1 })
  png.data.fill(0)
  const page = {
    async setContent() {
      fault(`content`)
    },
    async close() {
      counts.pageClose++
      fault(`pageClose`)
    },
    async evaluate(fn) {
      const body = String(fn)
      if (body.includes(`document.fonts`)) {
        fault(`fonts`)
        return
      }
      if (body.includes(`createElement`)) {
        fault(`primary`)
        return {
          cap: 10,
          leading: 20,
          advance: 20,
          above: 10,
          below: 5,
          height: 35,
          clip: { x: 1, y: 1, width: 1, height: 1 },
        }
      }
      if (body.includes(`.remove()`)) fault(`cleanup`)
    },
    async screenshot() {
      fault(`screenshot`)
      return PNG.sync.write(png)
    },
  }
  const host = {
    async newPage() {
      return page
    },
    async close() {
      counts.browserClose++
    },
  }
  let source = fs.readFileSync(
    path.join(sourceDirectory, `browser-driver.ts`),
    `utf8`
  )
  source = source.replace(
    `const require = createRequire(import.meta.url)`,
    `const localRequire = createRequire(${JSON.stringify(path.join(repository, `oracles/browser-driver.ts`))})`
  )
  source = source.replace(
    `const { PNG } = require(`,
    `const { PNG } = localRequire(`
  )
  const api = load(source, path.join(repository, `oracles/browser-driver.ts`), {
    "./browser-history": load(
      fs.readFileSync(path.join(sourceDirectory, `browser-history.ts`), `utf8`),
      path.join(repository, `oracles/browser-history.ts`),
      {}
    ),
    "./browser-test-scope": { historySignal: () => undefined },
    playwright: {
      chromium: {
        async launch() {
          counts.launch++
          fault(`launch`)
          return host
        },
      },
    },
    "./font-fixtures": {
      fontSources: () => [],
      faceStyle: () => ({ weight: 400, style: `normal` }),
      outlineAnchor: () => ({
        unitsPerEm: 2048,
        capHeight: 1490,
        xHeight: 1118,
      }),
    },
  })
  return { api, counts, errors }
}
const plan = {
  fontId: `inter`,
  variant: `regular`,
  text: `Agypqj\nAgypqj`,
  dpr: 1,
  clipping: `self`,
}
const results = []

async function checkRender(faults, raster = false) {
  const { api, counts, errors } = browserHarness(faults)
  let caught
  try {
    await api.renderStyle(plan, {}, raster)
  } catch (error) {
    caught = error
  }
  await api.closeBrowser()
  const primary = faults.primary
    ? errors.primary
    : faults.screenshot
      ? errors.screenshot
      : undefined
  const cleanup = faults.cleanup ? errors.cleanup : undefined
  const passed =
    primary && cleanup
      ? caught?.cause === primary &&
        caught.errors?.[0] === primary &&
        caught.errors?.[1] === cleanup
      : caught === (primary || cleanup)
  results.push({
    schedule: faults,
    passed,
    message: caught?.message,
    cause: caught?.cause?.message,
    errors: caught?.errors?.map((error) => error.message),
    ...counts,
  })
}

async function checkSetup(stage, cleanupFails = false) {
  const { api, counts, errors } = browserHarness({
    [stage]: 1,
    ...(cleanupFails ? { pageClose: 1 } : {}),
  })
  let first
  try {
    await api.renderStyle(plan, {}, false)
  } catch (error) {
    first = error
  }
  let retried = false
  try {
    await api.renderStyle(plan, {}, false)
    retried = true
  } catch {
    /* recorded below */
  }
  let closeFailure
  try {
    await api.closeBrowser()
  } catch (error) {
    closeFailure = error
  }
  const preserved = cleanupFails
    ? first?.cause === errors[stage] && first?.errors?.[1] === errors.pageClose
    : first === errors[stage]
  results.push({
    schedule: `setup-${stage}${cleanupFails ? "-cleanup-fails" : ""}`,
    passed:
      preserved &&
      retried &&
      !closeFailure &&
      (stage === `launch`
        ? counts.launch === 2 && counts.pageClose === 1
        : counts.pageClose === 2),
    preserved,
    retried,
    closeFailure: closeFailure?.message,
    ...counts,
  })
}

async function checkDriver(name, entry, productFails) {
  const error = new Error(productFails ? `PRODUCT_FAILURE` : `HOST_FAILURE`)
  const observed = []
  let renderCalls = 0
  // Recompile the extracted real function with only its collaborators supplied.
  const source = fs.readFileSync(path.join(sourceDirectory, name), `utf8`)
  const ast = ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true)
  const node = ast.statements.find(
    (node) => ts.isFunctionDeclaration(node) && node.name?.text === `driver`
  )
  const body = `const hasExactFace = () => true; const outlineAnchor = () => ({}); const ${entry} = deps.generate; const renderStyle = deps.render; const model = () => ({ certified: false });\n${node.getText(ast)}\nmodule.exports = driver;`
  const javascript = ts.transpileModule(body, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
    },
  }).outputText
  const mod = { exports: {} }
  new Function(`deps`, `module`, javascript)(
    {
      generate() {
        if (productFails === true) throw error
        return productFails === `malformed` ? undefined : {}
      },
      async render() {
        renderCalls++
        throw error
      },
    },
    mod
  )
  const run = name.startsWith(`geometry`) ? mod.exports(false) : mod.exports
  let caught
  try {
    await run(
      {
        ...plan,
        size: 16,
        leading: 1.45,
        profile: { above: 1.5, below: 0.5, bleed: 2 },
        configuration: `defaults`,
        role: `body`,
      },
      (checkpoint, value) => observed.push({ checkpoint, value })
    )
  } catch (failure) {
    caught = failure
  }
  results.push({
    schedule: `${name}-${productFails ? "product" : "host"}`,
    passed: productFails
      ? observed.length === 1 &&
        observed[0].value.ok === false &&
        !caught &&
        renderCalls === 0
      : caught === error && observed.length === 0,
    caught: caught?.message,
    observed: observed.map((item) => ({
      checkpoint: item.checkpoint,
      ok: item.value.ok,
    })),
  })
}

async function main() {
  for (const primary of [0, 1])
    for (const cleanup of [0, 1]) await checkRender({ primary, cleanup })
  await checkRender({ screenshot: 1, cleanup: 1 }, true)
  for (const stage of [`launch`, `content`, `fonts`]) await checkSetup(stage)
  await checkSetup(`fonts`, true)
  for (const [file, entry] of [
    [`geometry.oracle.test.ts`, `createTextStyle`],
    [`theme-style.oracle.test.ts`, `createThemeTextStyle`],
  ]) {
    await checkDriver(file, entry, false)
    await checkDriver(file, entry, true)
    await checkDriver(file, entry, `malformed`)
  }
  console.log(
    JSON.stringify(
      { passed: results.every((result) => result.passed), results },
      null,
      2
    )
  )
  if (results.some((result) => !result.passed)) process.exitCode = 1
}
main().catch((error) => {
  console.error(error)
  process.exitCode = 2
})
