// The reference compiler for the CSS lowering oracle: the stylesheet emitters
// exactly as they were at a pinned commit, bundled from `git archive` into an
// ignored cache. Its output is the naive lowering every later optimization
// must reproduce in computed styles. It never imports the working tree's
// `src`, so a defect introduced after the pin cannot reach both sides.
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL, fileURLToPath } from "node:url"
import { build } from "esbuild"

/**
 * Commit whose emitters define the reference lowering. Approved semantic
 * changes after it live as patches in `css-lowering-baseline-patches/`,
 * applied in name order: the reference is the pinned emitters plus those
 * fixes, never the optimizer.
 */
export const baselineCommit = process.env.CSS_LOWERING_BASELINE ?? `67b8c93`

const root = execFileSync(`git`, [`rev-parse`, `--show-toplevel`], {
  cwd: fileURLToPath(new URL(`.`, import.meta.url)),
  encoding: `utf8`,
}).trim()
const entry = `export { Typography } from "./src/typography/typography.ts"
export { createRadixThemeOptions } from "./src/typography/radix.ts"
export { createBaseUIThemeOptions } from "./src/typography/base-ui.ts"
export { createShadcnThemeOptions } from "./src/typography/shadcn.ts"
export { createMuiThemeOptions } from "./src/typography/mui.ts"
`

export interface LoweringModule {
  Typography: new (options: object, context: object) => object
  createRadixThemeOptions: Adapter
  createBaseUIThemeOptions: Adapter
  createShadcnThemeOptions: Adapter
  createMuiThemeOptions: Adapter
}
type Adapter = (
  theme: object,
  options?: { className?: string; density?: number }
) => {
  status: string
  css?: string
  stylesheets?: { media?: string; css: string }[]
}

let loaded: Promise<LoweringModule> | undefined

/** Build once per commit, then import the frozen bundle. */
export function loadBaseline(): Promise<LoweringModule> {
  return (loaded ??= (async () => {
    const sha = execFileSync(
      `git`,
      [`rev-parse`, `${baselineCommit}^{commit}`],
      {
        cwd: root,
        encoding: `utf8`,
      }
    ).trim()
    const patchDirectory = path.join(
      root,
      `oracles/css-lowering-baseline-patches`
    )
    const patches = fs.existsSync(patchDirectory)
      ? fs
          .readdirSync(patchDirectory)
          .filter((f) => f.endsWith(`.patch`))
          .sort()
      : []
    const patchKey = createHash(`sha256`)
      .update(
        patches
          .map((f) => fs.readFileSync(path.join(patchDirectory, f), `utf8`))
          .join(`\u0000`)
      )
      .digest(`hex`)
      .slice(0, 12)
    const directory = path.join(
      root,
      `oracles/.cache/css-lowering-baseline`,
      `${sha}-${patchKey}`
    )
    const bundle = path.join(directory, `lowering.mjs`)
    if (!fs.existsSync(bundle)) {
      // Parallel shards on one host may build the same key at once: each
      // builds in its own directory and renames it into place; the first
      // complete build wins and later ones are discarded.
      const staging = `${directory}.build-${process.pid}-${Date.now()}`
      const tree = path.join(staging, `tree`)
      fs.mkdirSync(tree, { recursive: true })
      // Through a file: Windows' tar fails reading a large archive from stdin.
      const archive = path.join(staging, `src.tar`)
      execFileSync(`git`, [`archive`, `--output`, archive, sha, `src`], {
        cwd: root,
      })
      // Relative paths: GNU tar (Git for Windows) reads `D:` as a remote host.
      execFileSync(`tar`, [`-x`, `-f`, `src.tar`, `-C`, `tree`], {
        cwd: staging,
      })
      fs.rmSync(archive)
      // Plain patch(1): `git apply` inside this repository's cache directory
      // silently skips paths outside that directory.
      for (const patch of patches)
        execFileSync(`patch`, [
          `-p1`,
          `--forward`,
          `--silent`,
          `-d`,
          tree,
          `-i`,
          path.join(patchDirectory, patch),
        ])
      fs.writeFileSync(path.join(tree, `entry.ts`), entry)
      await build({
        absWorkingDir: tree,
        entryPoints: [path.join(tree, `entry.ts`)],
        outfile: path.join(staging, `lowering.mjs`),
        bundle: true,
        platform: `node`,
        format: `esm`,
        packages: `external`,
        logLevel: `silent`,
      })
      try {
        if (fs.existsSync(directory) && !fs.existsSync(bundle))
          fs.rmSync(directory, { recursive: true, force: true })
        fs.renameSync(staging, directory)
      } catch (error) {
        if (!fs.existsSync(bundle)) throw error
      } finally {
        fs.rmSync(staging, { recursive: true, force: true })
      }
    }
    return (await import(pathToFileURL(bundle).href)) as LoweringModule
  })())
}
