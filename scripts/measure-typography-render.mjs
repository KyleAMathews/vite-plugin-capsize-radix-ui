// Render-cost benchmark for the Radix adapter's CSS, single versus split by
// media. Needs the preview server (node prototype/serve.cjs, port 4175).
// Times are medians on this machine's Chromium; CPU throttling approximates
// slower phones and is not a device measurement.
import path from "node:path"
import process from "node:process"
import Module from "node:module"
import fs from "node:fs"
import { fileURLToPath, pathToFileURL } from "node:url"
import { build } from "esbuild"
import { chromium } from "playwright"

const root = fileURLToPath(new URL(`../`, import.meta.url))
process.chdir(root)
const compiled = await build({
  absWorkingDir: root,
  stdin: {
    contents: `export {Typography} from './src/typography/typography.ts';
      export {createRadixThemeOptions} from './src/typography/radix.ts';
      export {codeAnchors} from './oracles/code-font-inputs.ts';`,
    resolveDir: root,
    sourcefile: `render-benchmark.ts`,
  },
  bundle: true,
  write: false,
  platform: `node`,
  format: `cjs`,
  packages: `external`,
  define: {
    "import.meta.url": JSON.stringify(
      new URL(`../oracles/render-benchmark.ts`, import.meta.url).href
    ),
  },
})
const modulePath = path.join(root, `scripts/render-benchmark.cjs`)
const compiledModule = new Module(modulePath)
compiledModule.filename = modulePath
compiledModule.paths = Module._nodeModulePaths(path.dirname(modulePath))
compiledModule._compile(compiled.outputFiles[0].text, modulePath)
const { Typography, createRadixThemeOptions, codeAnchors } =
  compiledModule.exports

// The CSS size benchmark's fixture, scoped to the demo's root class.
const scalar = {
  bodyFontFamily: [`inter`],
  headerFontFamily: [`work-sans`],
  codeFontFamily: [`source-code-pro`],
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
const fixtures = {}
for (const [name, options] of [
  [`1 snapshot`, scalar],
  [`3 snapshots`, { ...scalar, responsive }],
]) {
  const packet = createRadixThemeOptions(
    new Typography(options, { fonts: codeAnchors })
  )
  if (packet.status !== `ready`) throw Error(`${name} did not compile`)
  fixtures[name] = packet
}

// The pinned reference compiler (oracles/css-lowering-baseline.ts builds it),
// when present, gives a same-run comparison without the optimizer.
const cache = path.join(root, `oracles/.cache/css-lowering-baseline`)
if (fs.existsSync(cache))
  for (const sha of fs.readdirSync(cache)) {
    const bundle = path.join(cache, sha, `lowering.mjs`)
    if (!fs.existsSync(bundle)) continue
    const reference = await import(pathToFileURL(bundle).href)
    for (const [name, options] of [
      [`1 snapshot`, scalar],
      [`3 snapshots`, { ...scalar, responsive }],
    ]) {
      const packet = reference.createRadixThemeOptions(
        new reference.Typography(options, { fonts: codeAnchors })
      )
      fixtures[`${name} @${sha.slice(0, 7)}`] = packet
    }
  }

// Runs in the page: median parse and parse+style+layout of the given parts.
const measure = (parts) => {
  const median = (a) => a.sort((x, y) => x - y)[a.length >> 1]
  const active = parts.filter((p) => !p.media || matchMedia(p.media).matches)
  const own = [...document.querySelectorAll(`style`)].find((s) =>
    s.textContent.includes(`@scope (.typography)`)
  )
  const parse = [],
    apply = []
  for (let i = 0; i < 7; i++) {
    // A unique comment defeats the engine's parsed-sheet cache.
    const salt = `/*${Math.random()}*/`
    let t0 = performance.now()
    for (const p of active) new CSSStyleSheet().replaceSync(salt + p.css)
    parse.push(performance.now() - t0)
    if (own) own.disabled = true
    document.body.offsetHeight
    // Non-matching <link media> parts load and parse off the
    // critical path, so only matching parts are timed here.
    const nodes = active.map((p) => {
      const el = document.createElement(`style`)
      if (p.media) el.media = p.media
      el.textContent = salt + p.css
      return el
    })
    t0 = performance.now()
    document.head.append(...nodes)
    document.body.offsetHeight
    apply.push(performance.now() - t0)
    for (const n of nodes) n.remove()
    if (own) own.disabled = false
    document.body.offsetHeight
  }
  return {
    blockingBytes: active.reduce((n, p) => n + p.css.length, 0),
    totalBytes: parts.reduce((n, p) => n + p.css.length, 0),
    parts: parts.length,
    parse: median(parse),
    apply: median(apply),
  }
}

const browser = await chromium.launch()
const rows = []
for (const width of [390, 1280]) {
  const page = await browser.newPage({ viewport: { width, height: 844 } })
  await page.goto(`http://127.0.0.1:4175/demo/`)
  await page.waitForSelector(`[data-ready="true"]`, { timeout: 60000 })
  const cdp = await page.context().newCDPSession(page)
  // Fixtures interleave over rounds, so machine drift spreads evenly; each
  // row reports the median across rounds of per-round medians.
  const rounds = Number(process.env.ROUNDS ?? 5)
  for (const rate of (process.env.RATES ?? `4`).split(`,`).map(Number)) {
    await cdp.send(`Emulation.setCPUThrottlingRate`, { rate })
    const samples = new Map()
    for (let round = 0; round < rounds; round++)
      for (const [name, packet] of Object.entries(fixtures))
        for (const split of [false, true]) {
          if (split && !packet.stylesheets) continue
          const parts = split
            ? packet.stylesheets
            : [{ css: packet.css, media: undefined }]
          const result = await page.evaluate(measure, parts)
          const key = `${name}\u0000${split ? `split` : `single`}`
          samples.set(key, [...(samples.get(key) ?? []), result])
        }
    const median = (a) => [...a].sort((x, y) => x - y)[a.length >> 1]
    for (const [key, results] of samples) {
      const [fixture, form] = key.split(`\u0000`)
      rows.push({
        width,
        rate,
        fixture,
        form,
        ...results[0],
        parse: median(results.map((r) => r.parse)),
        apply: median(results.map((r) => r.apply)),
      })
    }
  }
  await page.close()
}
await browser.close()
console.log(
  `width rate fixture                form    parts  blocking B   total B  parse ms  parse+style+layout ms`
)
for (const r of rows)
  console.log(
    `${String(r.width).padStart(5)} ${`${r.rate}x`.padStart(4)} ${r.fixture.padEnd(22)} ${r.form.padEnd(7)} ${String(r.parts).padStart(5)} ${String(r.blockingBytes).padStart(11)} ${String(r.totalBytes).padStart(9)} ${r.parse.toFixed(1).padStart(9)} ${r.apply.toFixed(1).padStart(22)}`
  )
