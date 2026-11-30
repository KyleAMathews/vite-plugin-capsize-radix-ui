const fs = module.require(`node:fs`)
const path = module.require(`node:path`)
const vm = module.require(`node:vm`)
const { createRequire, Module } = module.require(`node:module`)
const ts = module.require(`typescript`)

const repo = path.resolve(__dirname, `..`)
const output = path.resolve(
  process.env.PROTOTYPE_OUTPUT || path.join(repo, `prototype`, `dist`)
)
const appRequire = createRequire(path.join(repo, `example/package.json`))
const fontkit = createRequire(require.resolve(`@capsizecss/unpack`))(`fontkit`)
fs.mkdirSync(path.join(output, `assets`), { recursive: true })
fs.mkdirSync(path.join(output, `legacy`), { recursive: true })
fs.mkdirSync(path.join(output, `licenses`), { recursive: true })

function compile(source, filename, customRequire) {
  const js = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText
  if (customRequire) {
    const module = { exports: {} }
    vm.runInNewContext(
      js,
      {
        module,
        exports: module.exports,
        require: customRequire,
        __dirname: path.dirname(filename),
        console,
      },
      { filename }
    )
    return module.exports
  }
  const module = new Module(filename)
  module.filename = filename
  module.paths = Module._nodeModulePaths(path.dirname(filename))
  module._compile(js, filename)
  return module.exports
}

const source = fs.readFileSync(path.join(repo, `src/index.ts`), `utf8`)
const plugin = compile(
  source,
  path.join(repo, `prototype/current-plugin.cjs`)
).capsizeRadixPlugin
const configSource = fs.readFileSync(
  path.join(repo, `example/vite.config.ts`),
  `utf8`
)
const config = compile(
  configSource,
  path.join(repo, `example/vite.config.ts`),
  (name) => {
    if (name === `vite`) return { defineConfig: (x) => x }
    if (name === `@vitejs/plugin-react-swc`)
      return { __esModule: true, default: () => null }
    if (name === `../src/index`)
      return { capsizeRadixPlugin: (options) => options }
    return appRequire(name)
  }
).default
const appSource = fs.readFileSync(
  path.join(repo, `example/src/App.tsx`),
  `utf8`
)
const activeFiles = [
  ...appSource.matchAll(/file:\s*[`"]\/([^`"]+\.css)[`"]/g),
].map((m) => m[1])
const mainSource = fs.readFileSync(
  path.join(repo, `example/src/main.tsx`),
  `utf8`
)
const imports = [
  ...mainSource.matchAll(/import\s+"(@fontsource\/[^/]+)\/latin\.css"/g),
].map((m) => m[1])
const fonts = []
let fontCSS = ``
for (const pkg of [...new Set(imports)]) {
  const cssPath = appRequire.resolve(`${pkg}/latin.css`)
  const css = fs.readFileSync(cssPath, `utf8`)
  const id = pkg.split(`/`)[1]
  fs.copyFileSync(
    path.join(path.dirname(cssPath), `LICENSE`),
    path.join(output, `licenses`, `${id}.txt`)
  )
  const faces = []
  let family
  for (const match of css.matchAll(/@font-face\s*\{([^}]+)\}/g)) {
    const body = match[1]
    const weight = Number(body.match(/font-weight:\s*(\d+)/)?.[1])
    const style = body.match(/font-style:\s*([^;]+)/)?.[1].trim() || `normal`
    if (![400, 700].includes(weight)) continue
    family = body.match(/font-family:\s*['"]([^'"]+)/)[1]
    const relative = body.match(/url\(([^)]+\.woff2)\)/)[1].replace(/['"]/g, ``)
    const sourcePath = path.resolve(path.dirname(cssPath), relative)
    const filename = `${id}-${weight}-${style}.woff2`
    fs.copyFileSync(sourcePath, path.join(output, `assets`, filename))
    const font = fontkit.openSync(sourcePath)
    const points = font.characterSet.filter(
      (c) =>
        c >= 32 &&
        !(c >= 127 && c <= 159) &&
        c !== 173 &&
        (c & 0xfffe) !== 0xfffe &&
        !(c >= 0xfdd0 && c <= 0xfdef)
    )
    faces.push({
      weight,
      style,
      file: `assets/${filename}`,
      points,
      capRatio: font.capHeight / font.unitsPerEm,
    })
    fontCSS += `@font-face { font-family: '${family}'; font-style:${style}; font-weight:${weight}; font-display:block; src:url('assets/${filename}') format('woff2'); }\n`
  }
  fonts.push({ id, family, faces })
}
const apple = appRequire(`@capsizecss/metrics/appleSystem`)
const defaultsStart = source.indexOf(`textStyles = [`)
const arrayStart = source.indexOf(`[`, defaultsStart)
const arrayEnd = source.indexOf(`],`, arrayStart)
const textStyles = vm.runInNewContext(source.slice(arrayStart, arrayEnd + 1))
const themes = []
for (const options of config.plugins.filter(Boolean)) {
  const file = path.basename(options.outputPath)
  const generated = path.join(output, `legacy`, file)
  plugin({ ...options, outputPath: generated }).buildStart.call({})
  const body = (options.defaultFontStack || [apple])[0]
  const heading = (options.headingFontStack || [body])[0]
  const code = (options.codingFontStack || [apple])[0]
  themes.push({
    id: file.replace(/\.css$/, ``),
    file,
    active: activeFiles.includes(file),
    roles: {
      body: body.familyName,
      heading: heading.familyName,
      code: code.familyName,
    },
    textStyles: options.textStyles || textStyles,
  })
}
const used = new Set(
  themes.filter((t) => t.active).flatMap((t) => Object.values(t.roles))
)
for (const font of fonts.filter((f) => !used.has(f.family))) {
  const words = font.family.split(/[^A-Za-z0-9]+/)
  const key = words
    .map((s, i) =>
      i ? s[0].toUpperCase() + s.slice(1) : s[0].toLowerCase() + s.slice(1)
    )
    .join(``)
  const metrics = appRequire(`@capsizecss/metrics/${key}`)
  const file = `extra-${font.id}.css`
  plugin({
    outputPath: path.join(output, `legacy`, file),
    defaultFontStack: [metrics],
  }).buildStart.call({})
  themes.push({
    id: `extra-${font.id}`,
    file,
    active: true,
    extra: true,
    roles: { body: font.family },
    textStyles,
  })
}
fs.writeFileSync(path.join(output, `fonts.css`), fontCSS)
fs.copyFileSync(
  appRequire.resolve(`@radix-ui/themes/styles.css`),
  path.join(output, `radix.css`)
)
fs.copyFileSync(
  appRequire.resolve(`@radix-ui/themes/LICENSE`),
  path.join(output, `licenses`, `radix-themes.txt`)
)
fs.copyFileSync(path.join(repo, `LICENSE`), path.join(output, `LICENSE`))
module.require(`./measure-fonts.cjs`)(fonts, output)
const manifest = {
  generatedAt: new Date().toISOString(),
  sourceCommit: module
    .require(`node:child_process`)
    .execFileSync(`git`, [`rev-parse`, `HEAD`], { cwd: repo, encoding: `utf8` })
    .trim(),
  fonts,
  themes,
  notes: [
    `Original CSS is generated by the unmodified src/index.ts, not reimplemented.`,
    `The demo imports normal 400/700 faces; italic styles use the same browser synthesis as the demo.`,
    `Caveat Brush is configured in Vite but absent from the app's font imports and selector. It is reported separately as inactive.`,
    `Imported families absent from active theme stacks are included as extra font cases.`,
    `System cases use the current OS's actual system font stack; rerun on each target OS.`,
  ],
}
fs.writeFileSync(path.join(output, `manifest.json`), JSON.stringify(manifest))
for (const file of [
  `index.html`,
  `app.css`,
  `app.js`,
  `engine.js`,
  `candidate.css`,
  `profiles.html`,
  `profiles.css`,
  `profiles.js`,
])
  fs.copyFileSync(path.join(__dirname, file), path.join(output, file))
console.log(
  JSON.stringify(
    {
      output,
      themes: themes.filter((t) => t.active).length,
      importedFamilies: fonts.length,
      faceFiles: fonts.reduce((n, f) => n + f.faces.length, 0),
    },
    null,
    2
  )
)

import(`vite`)
  .then(({ build }) =>
    build({
      configFile: false,
      logLevel: `warn`,
      build: {
        emptyOutDir: false,
        outDir: output,
        minify: false,
        lib: {
          entry: path.join(__dirname, `profile-engine.ts`),
          formats: [`es`],
          fileName: () => `profile-engine.js`,
        },
      },
    })
  )
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
