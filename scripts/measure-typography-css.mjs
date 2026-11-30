// Current-source benchmark. Run from any directory with --out <directory>.
// MUI is measured from actual Emotion SSR CSS, never JSON.stringify(ThemeOptions).
import fs from "node:fs/promises"
import path from "node:path"
import os from "node:os"
import process from "node:process"
import { Buffer } from "node:buffer"
import crypto from "node:crypto"
import Module, { createRequire } from "node:module"
import { fileURLToPath } from "node:url"
import { gzipSync, brotliCompressSync } from "node:zlib"
import { build, transform, version as esbuildVersion } from "esbuild"

const root = fileURLToPath(new URL(`../`, import.meta.url))
process.chdir(root)
const index = process.argv.indexOf(`--out`)
if (index >= 0 && !process.argv[index + 1])
  throw Error(`--out needs a directory`)
const out =
  index < 0
    ? await fs.mkdtemp(path.join(os.tmpdir(), `typography-css-size-`))
    : path.resolve(process.argv[index + 1])
await fs.mkdir(out, { recursive: true })

const compiled = await build({
  absWorkingDir: root,
  stdin: {
    contents: `export {Typography} from './src/typography/typography.ts';
      export {createRadixThemeOptions} from './src/typography/radix.ts';
      export {createBaseUIThemeOptions} from './src/typography/base-ui.ts';
      export {createShadcnThemeOptions} from './src/typography/shadcn.ts';
      export {createMuiThemeOptions} from './src/typography/mui.ts';
      export {codeAnchors} from './oracles/code-font-inputs.ts';`,
    resolveDir: root,
    sourcefile: `css-size-benchmark.ts`,
  },
  bundle: true,
  write: false,
  platform: `node`,
  format: `cjs`,
  packages: `external`,
  metafile: true,
  define: {
    "import.meta.url": JSON.stringify(
      new URL(`../oracles/css-size-benchmark.ts`, import.meta.url).href
    ),
  },
})
const modulePath = path.join(root, `scripts/css-size-benchmark.cjs`)
const compiledModule = new Module(modulePath)
compiledModule.filename = modulePath
compiledModule.paths = Module._nodeModulePaths(path.dirname(modulePath))
compiledModule._compile(compiled.outputFiles[0].text, modulePath)
const { Typography, codeAnchors, ...adapters } = compiledModule.exports

const nativeRequire = createRequire(path.join(root, `example/package.json`))
const React = nativeRequire(`react`)
const { renderToStaticMarkup } = nativeRequire(`react-dom/server`)
const mui = nativeRequire(`@mui/material`)
const { CacheProvider } = nativeRequire(`@emotion/react`)
const emotionRequire = createRequire(
  nativeRequire.resolve(`@emotion/react/package.json`)
)
const cacheModule = emotionRequire(`@emotion/cache`)
const createCache = cacheModule.default ?? cacheModule
const element = React.createElement
const variants = [
  `h1`,
  `h2`,
  `h3`,
  `h4`,
  `h5`,
  `h6`,
  `body1`,
  `body2`,
  `subtitle1`,
  `subtitle2`,
  `caption`,
  `button`,
  `overline`,
]

function nativeTree(theme) {
  const children = variants.flatMap((variant) =>
    [false, true].map((gutterBottom) =>
      element(
        mui.Typography,
        { key: `${variant}-${gutterBottom}`, variant, gutterBottom },
        `A measured heading and paragraph `,
        element(`code`, null, `inline code`)
      )
    )
  )
  for (const size of [`small`, `medium`, `large`])
    children.push(
      element(
        mui.Button,
        { key: `button-${size}`, size, variant: `outlined` },
        element(`span`, { className: `type-control-label` }, `Create project`)
      )
    )
  for (const variant of [`outlined`, `filled`, `standard`])
    for (const size of [`small`, `medium`])
      children.push(
        element(mui.TextField, {
          key: `${variant}-${size}`,
          id: `${variant}-${size}`,
          variant,
          size,
          label: `Project name`,
          defaultValue: `Typography`,
        })
      )
  children.push(
    element(
      mui.Select,
      { key: `select`, id: `size-select`, native: true, defaultValue: `demo` },
      element(`option`, { value: `demo` }, `Demo project`)
    )
  )
  return element(
    CacheProvider,
    { value: createCache({ key: `sizeprobe` }) },
    element(
      mui.ThemeProvider,
      { theme },
      element(
        mui.Box,
        { className: `size-probe`, "data-typography-scope": `` },
        element(mui.Stack, { spacing: 2, sx: { p: 2 } }, children)
      )
    )
  )
}

function ssrCss(theme) {
  const html = renderToStaticMarkup(nativeTree(theme))
  const styles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map(
    (match) => match[1]
  )
  if (!styles.length || styles.some((style) => !style))
    throw Error(`SSR fixture emitted no usable CSS`)
  return { css: styles.join(`\n`), styleTags: styles.length }
}

async function sizes(css) {
  const minified = await transform(css, {
    loader: `css`,
    minify: true,
    logLevel: `silent`,
  })
  return {
    rawBytes: Buffer.byteLength(css),
    minifiedBytes: Buffer.byteLength(minified.code),
    gzipBytes: gzipSync(css).length,
    brotliBytes: brotliCompressSync(css).length,
    sha256: crypto.createHash(`sha256`).update(css).digest(`hex`),
  }
}
const fixture = {
  body: `inter`,
  heading: `work-sans`,
  code: `source-code-pro`,
  sizes: [16, 18, 20],
  breakpoints: [640, 960],
  lastScaleRatio: 2.25,
  bodyLeading: 1.45,
  headingLeading: 1.1,
  className: `size-probe`,
  preparedInputSources: false,
  embeddedFontBytes: 0,
}
const scalar = {
  bodyFontFamily: [fixture.body],
  headerFontFamily: [fixture.heading],
  codeFontFamily: [fixture.code],
  baseFontSize: `16px`,
  baseLineHeight: 1.45,
  headerLineHeight: 1.1,
}
const responsive = {
  breakpoints: [
    { minWidth: 640, options: { baseFontSize: `18px` } },
    { minWidth: 960, options: { baseFontSize: `20px`, scaleRatio: 2.25 } },
  ],
}
const stock = ssrCss(mui.createTheme())
if (stock.css !== ssrCss(mui.createTheme()).css)
  throw Error(`Native SSR CSS is not repeatable`)
await fs.writeFile(path.join(out, `mui-native.css`), stock.css)
const report = {
  kind: `current-source-css-size-benchmark-not-rendering-certification`,
  fixture,
  nativeFixture: {
    typographyVariants: variants,
    gutterBottom: [false, true],
    buttonSizes: [`small`, `medium`, `large`],
    textFieldVariants: [`outlined`, `filled`, `standard`],
    textFieldSizes: [`small`, `medium`],
    nativeSelect: true,
  },
  versions: {
    node: process.version,
    esbuild: esbuildVersion,
    zlib: process.versions.zlib,
    brotli: process.versions.brotli ?? null,
    mui: nativeRequire(`@mui/material/package.json`).version,
    react: React.version,
    emotion: nativeRequire(`@emotion/react/package.json`).version,
  },
  environment: { nodeEnv: process.env.NODE_ENV ?? null },
  nativeMui: { ...(await sizes(stock.css)), styleTags: stock.styleTags },
  reductionBaseline: {
    recorded: `2026-11-24`,
    rawBytes: {
      radix: 925412,
      "base-ui": 479056,
      shadcn: 1081268,
      mui: 5560204,
    },
    muiNativeRawBytes: 73683,
    note: `Fixed original three-snapshot fixture; current measurements do not reset the 50x goal`,
  },
  outputs: [],
}
const methods = {
  radix: `createRadixThemeOptions`,
  "base-ui": `createBaseUIThemeOptions`,
  shadcn: `createShadcnThemeOptions`,
  mui: `createMuiThemeOptions`,
}
for (const snapshots of [1, 3]) {
  const theme = new Typography(
    { ...scalar, ...(snapshots === 3 ? { responsive } : {}) },
    { fonts: codeAnchors }
  )
  for (const [adapter, method] of Object.entries(methods)) {
    const packet = adapters[method](theme, { className: fixture.className })
    if (packet.status !== `ready`) throw Error(`${adapter} did not compile`)
    const filename = `${adapter}-${snapshots}.css`
    let css = packet.css
    const row = { adapter, snapshots, core: await sizes(css) }
    if (adapter === `mui`) {
      const actual = ssrCss(mui.createTheme(packet.options))
      const repeated = ssrCss(mui.createTheme(packet.options))
      if (actual.css !== repeated.css)
        throw Error(`Adapted MUI SSR CSS is not repeatable`)
      await fs.writeFile(
        path.join(out, `mui-${snapshots}-native-roles.css`),
        actual.css
      )
      row.nativeRoles = {
        ...(await sizes(actual.css)),
        styleTags: actual.styleTags,
      }
      css += `\n` + actual.css
      row.nativeBaselineRawBytes = report.nativeMui.rawBytes
      // Net addition includes rewritten native styles. It is NOT a byte-level
      // decomposition; preserve full adapted/native totals for every comparison.
      row.incrementalTypographyRawBytes =
        Buffer.byteLength(css) - report.nativeMui.rawBytes
      if (snapshots === 3)
        row.incrementalRawTargetFor50x = Math.floor(
          (report.reductionBaseline.rawBytes.mui -
            report.reductionBaseline.muiNativeRawBytes) /
            50
        )
    }
    Object.assign(row, await sizes(css), { file: filename })
    if (snapshots === 3) {
      row.originalRawBytes = report.reductionBaseline.rawBytes[adapter]
      row.rawTargetFor50x = Math.floor(row.originalRawBytes / 50)
      row.rawReductionFactor = row.originalRawBytes / row.rawBytes
    }
    await fs.writeFile(path.join(out, filename), css)
    report.outputs.push(row)
  }
}
const files = [
  ...Object.keys(compiled.metafile.inputs).filter(
    (name) => name !== `css-size-benchmark.ts`
  ),
  `package.json`,
  `pnpm-lock.yaml`,
  `scripts/measure-typography-css.mjs`,
]
report.sourceSha256 = Object.fromEntries(
  await Promise.all(
    [...new Set(files)].sort().map(async (file) => [
      file,
      crypto
        .createHash(`sha256`)
        .update(await fs.readFile(path.resolve(root, file)))
        .digest(`hex`),
    ])
  )
)
report.fontResources = codeAnchors.map(
  ({ family, weight, style, resource }) => ({ family, weight, style, resource })
)
await fs.writeFile(
  path.join(out, `results.json`),
  JSON.stringify(report, null, 2) + `\n`
)
console.log(
  JSON.stringify(
    {
      out,
      outputs: report.outputs.map(
        ({ adapter, snapshots, rawBytes, incrementalTypographyRawBytes }) => ({
          adapter,
          snapshots,
          rawBytes,
          ...(incrementalTypographyRawBytes === undefined
            ? {}
            : { incrementalTypographyRawBytes }),
        })
      ),
    },
    null,
    2
  )
)
