const fs = require(`node:fs`)
const path = require(`node:path`)
async function build({ outDir, pluginsForStage = () => [] } = {}) {
  const repo = path.resolve(__dirname, `..`),
    fixtures = path.join(repo, `prototype/dist`),
    out = outDir ? path.resolve(outDir) : path.join(fixtures, `demo`)
  // Existing config plugins consume fixtures relative to the repository cwd.
  // Do not silently build a different scene in an in-process oracle worker.
  if (path.resolve(process.cwd()) !== repo)
    throw new Error(`Demo build requires repository cwd: ${repo}`)
  if (!fs.existsSync(path.join(fixtures, `manifest.json`)))
    throw new Error(
      `Run pnpm prototype:prepare to create local font fixtures first`
    )
  const { build } = await import(`vite`)
  await build({
    configFile: path.join(__dirname, `vite.config.ts`),
    logLevel: `error`,
    build: { outDir: out },
    plugins: pluginsForStage(`app`),
  })
  await build({
    configFile: false,
    logLevel: `error`,
    plugins: pluginsForStage(`modules`),
    build: {
      outDir: out,
      emptyOutDir: false,
      minify: false,
      lib: {
        entry: {
          engine: path.join(repo, `src/typography/index.ts`),
          browser: path.join(repo, `src/typography/browser.ts`),
        },
        formats: [`es`],
        fileName: (_format, name) => `${name}.js`,
      },
    },
  })
  for (const file of [`manifest.json`, `envelopes.json`])
    fs.copyFileSync(path.join(fixtures, file), path.join(out, file))
  for (const dir of [`licenses`])
    fs.cpSync(path.join(fixtures, dir), path.join(out, dir), {
      recursive: true,
    })
  console.log(
    `Built Radix demo, public engine/browser modules, and local font fixtures: ${out}`
  )
}
module.exports = { build }
if (require.main === module)
  build().catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
