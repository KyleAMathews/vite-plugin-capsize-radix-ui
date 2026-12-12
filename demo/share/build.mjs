// Builds the shareable demo as one self-contained HTML file:
//   node demo/share/build.mjs [out.html]   (default prototype/dist/share/index.html)
// 1. measures the Fontsource faces the page downloads from the CDN,
// 2. server-renders the landing and the recommended <head> for the default
//    pairing, so the page reads without JavaScript,
// 3. builds the client and inlines its script and stylesheet.
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { createRequire } from "node:module"
import { build as esbuild } from "esbuild"
import { build } from "vite"

const here = path.dirname(fileURLToPath(import.meta.url))
const repo = path.resolve(here, `../..`)
const configFile = path.join(here, `vite.config.ts`)
const generated = path.join(here, `.generated`)
const out = path.resolve(
  process.argv[2] ?? path.join(repo, `prototype/dist/share/index.html`)
)
if (path.resolve(process.cwd()) !== repo)
  throw new Error(`Run from the repository root: ${repo}`)

fs.mkdirSync(generated, { recursive: true })
// Node-side work (measurement and the server render) as one esbuild bundle,
// resolving packages exactly as the demo's Vite config does.
const require = createRequire(path.join(repo, `example/package.json`))
const packageRoot = (name) => {
  let dir = path.dirname(require.resolve(name))
  while (
    !fs.existsSync(path.join(dir, `package.json`)) ||
    JSON.parse(fs.readFileSync(path.join(dir, `package.json`), `utf8`)).name !==
      name
  )
    dir = path.dirname(dir)
  return dir
}
const node = path.join(generated, `node.mjs`)
await esbuild({
  entryPoints: [path.join(here, `node-entry.ts`)],
  outfile: node,
  bundle: true,
  platform: `node`,
  format: `esm`,
  jsx: `automatic`,
  logLevel: `error`,
  alias: {
    "radix-ui/internal": require.resolve(`radix-ui/internal`),
    ...Object.fromEntries(
      [`react`, `react-dom`, `@radix-ui/themes`].map((n) => [n, packageRoot(n)])
    ),
  },
  nodePaths: [
    path.join(repo, `example/node_modules`),
    path.join(repo, `node_modules`),
  ],
  banner: {
    js: `import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);`,
  },
})
const { measureShareFonts, prerender } = await import(node)
const fonts = await measureShareFonts()
fs.writeFileSync(path.join(generated, `fonts.json`), JSON.stringify(fonts))
const rendered = prerender(fonts)

await build({ configFile, logLevel: `error` })
const dist = path.join(generated, `dist`)
let html = fs.readFileSync(path.join(dist, `index.html`), `utf8`)
const read = (ref) =>
  fs.readFileSync(path.join(dist, ref.replace(/^\.\//, ``)), `utf8`)
// Inline JS must not close its own element early.
const inlineScript = (code) => code.replace(/<\/script/gi, `<\\/script`)
// A classic script at the end of <body>, not a module: Gist Host
// document.write()s the page and never closes the document, so a module
// script, which waits for parsing to finish, would never run. The bundle is
// one chunk with no imports or exports; the function keeps its names local.
let bundle = ``
html = html.replace(
  /<script type="module" crossorigin src="([^"]+)"><\/script>\s*/g,
  (_, src) => {
    bundle += read(src)
    return ``
  }
)
if (!bundle) throw new Error(`No client bundle found`)
// Function replacers throughout: the bundle contains `$` sequences.
html = html.replace(
  `</body>`,
  () =>
    `<script>(function(){"use strict";${inlineScript(bundle)}\n})()</script>\n</body>`
)
html = html.replace(
  /<link rel="stylesheet" crossorigin href="([^"]+)">/g,
  (_, href) => `<style>${read(href).replace(/<\/style/gi, `<\\/style`)}</style>`
)
if (/(src|href)="\.\/assets\//.test(html))
  throw new Error(`A built asset was not inlined`)
// The library's head first, then the app stylesheet, as in a real app.
html = html
  .replace(`<!--share-head-->`, () => rendered.head)
  .replace(`<!--share-landing-->`, () => rendered.landing)
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, html)
console.log(`${out}: ${(Buffer.byteLength(html) / 1024).toFixed(0)} KiB`)
