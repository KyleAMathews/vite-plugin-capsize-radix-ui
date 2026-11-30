import { build, transform } from "esbuild"
import postcss from "postcss"
import selectorParser from "postcss-selector-parser"
import { readFile, writeFile, mkdir, copyFile, readdir } from "node:fs/promises"
import { existsSync } from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { createRequire } from "node:module"

const root = fileURLToPath(new URL(`..`, import.meta.url))
const require = createRequire(import.meta.url)
const reactPeers = [`react`, `react/*`, `react-dom`, `react-dom/*`]

/** Build one dependency-closed panel for standalone and compatibility exports. */
export async function buildDevtools({
  outdir = path.join(root, `packages/devtools/dist`),
  compatibilityDir = path.join(root, `dist/devtools`),
  declarations = true,
} = {}) {
  await mkdir(outdir, { recursive: true })
  const results = await Promise.all(
    [`esm`, `cjs`].map((format) =>
      build({
        absWorkingDir: root,
        entryPoints: [path.join(root, `src/devtools/index.ts`)],
        outfile: path.join(outdir, format === `esm` ? `index.mjs` : `index.js`),
        bundle: true,
        minify: true,
        format,
        platform: `browser`,
        target: `es2020`,
        external: reactPeers,
        define: { "process.env.NODE_ENV": JSON.stringify(`production`) },
        legalComments: `eof`,
        metafile: true,
        logLevel: `silent`,
      })
    )
  )
  const vendorCSS = await readFile(
    require.resolve(`@radix-ui/themes/styles.css`),
    `utf8`
  )
  const ownCSS = await readFile(
    path.join(root, `src/devtools/styles.css`),
    `utf8`
  )
  const scopedCSS = postcss.parse(`${vendorCSS}\n${ownCSS}`)
  // @scope normally implies a descendant selector. Explicit scope matches keep
  // Theme/Popper roots and ancestor chains working, with unchanged specificity.
  // Parse class atoms so escaped responsive names and pseudo-elements survive.
  scopedCSS.walkRules((rule) => {
    let parent = rule.parent
    while (parent) {
      if (parent.type === `atrule` && parent.name.endsWith(`keyframes`)) return
      parent = parent.parent
    }
    rule.selector = selectorParser((selectors) => {
      selectors.walkPseudos((node) => {
        if (node.value === `:root`) node.value = `:scope`
      })
      const atoms = []
      selectors.walkClasses((node) => atoms.push(node))
      selectors.walkAttributes((node) => atoms.push(node))
      for (const node of atoms) {
        const replacement = selectorParser().astSync(
          `:is(:where(:scope)${node.toString()},${node.toString()})`
        ).first.first
        node.replaceWith(replacement)
      }
    }).processSync(rule.selector)
  })
  // Font aliases also escape @scope. Rename family references, leaving the
  // native font names in local() sources unchanged.
  const aliases = new Map()
  scopedCSS.walkAtRules(`font-face`, (rule) => {
    rule.walkDecls(`font-family`, (decl) => {
      const name = decl.value.replace(/^["']|["']$/g, ``)
      aliases.set(decl.value, JSON.stringify(`Typography Devtools ${name}`))
    })
  })
  scopedCSS.walkDecls((decl) => {
    for (const [name, replacement] of aliases)
      decl.value = decl.value.split(name).join(replacement)
  })
  // Keyframes are global even inside @scope; keep host animation names intact.
  const animations = new Map()
  scopedCSS.walkAtRules((rule) => {
    if (rule.name.endsWith(`keyframes`)) {
      const name = rule.params.trim()
      animations.set(name, `typography-devtools-${name}`)
      rule.params = animations.get(name)
    }
  })
  scopedCSS.walkDecls((decl) => {
    for (const [name, replacement] of animations)
      decl.value = decl.value.replace(
        new RegExp(`(?<![\\w-])${name}(?![\\w-])`, `g`),
        replacement
      )
  })
  const css = await transform(
    `@scope (.typography-devtools-theme) {\n${scopedCSS.toString()}\n}`,
    { loader: `css`, minify: true, legalComments: `eof` }
  )
  await writeFile(path.join(outdir, `styles.css`), css.code)

  // Preserve the licenses of the code/fonts embedded in the optional bundle.
  const packages = new Map()
  async function includePackage(input) {
    let dir = path.dirname(input)
    while (dir !== path.dirname(dir)) {
      const manifest = path.join(dir, `package.json`)
      if (existsSync(manifest)) {
        const pkg = JSON.parse(await readFile(manifest, `utf8`))
        // Module-format folders may contain a package.json with no identity.
        if (pkg.name) {
          packages.set(pkg.name, { dir, version: pkg.version })
          return
        }
      }
      dir = path.dirname(dir)
    }
  }
  for (const result of results)
    for (const input of Object.keys(result.metafile.inputs))
      await includePackage(path.resolve(root, input))
  // Vendor CSS embeds the palette package without importing its JS.
  await includePackage(require.resolve(`@radix-ui/themes/styles.css`))
  const themesRequire = createRequire(
    require.resolve(`@radix-ui/themes/package.json`)
  )
  await includePackage(themesRequire.resolve(`@radix-ui/colors/package.json`))
  const notices = []
  for (const [name, pkg] of [...packages].sort(([a], [b]) =>
    a.localeCompare(b)
  )) {
    const files = (await readdir(pkg.dir)).filter((name) =>
      /^(licen[cs]e|copying)(\.|$)/i.test(name)
    )
    for (const file of files)
      notices.push(
        `${name}@${pkg.version}\n${await readFile(path.join(pkg.dir, file), `utf8`)}`
      )
  }
  await writeFile(
    path.join(outdir, `THIRD_PARTY_NOTICES.txt`),
    notices.join(`\n\n---\n\n`)
  )
  if (declarations) {
    const { build: types } = await import(`tsup`)
    await types({
      config: false,
      entry: { index: path.join(root, `src/devtools/index.ts`) },
      outDir: outdir,
      format: [`esm`, `cjs`],
      dts: { only: true },
      tsconfig: path.join(root, `tsconfig.json`),
      splitting: false,
      clean: false,
      silent: true,
    })
  }
  if (compatibilityDir) {
    await mkdir(compatibilityDir, { recursive: true })
    for (const name of await readdir(outdir))
      await copyFile(path.join(outdir, name), path.join(compatibilityDir, name))
    await copyFile(
      path.join(outdir, `styles.css`),
      path.join(compatibilityDir, `../devtools.css`)
    )
  }
  return {
    outdir,
    compatibilityDir,
    manifest: path.join(root, `packages/devtools/package.json`),
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  await buildDevtools()
  console.log(`Built standalone DevTools with bundled Radix and scoped styles`)
}
