// Build oracles/windows-durations.json, the committed per-file and per-property
// duration summary the Windows oracle jobs plan from.
//
//   node scripts/windows-durations.mjs [--measured <run-durations.json>]...
//
// Input: oracles/.cache/oracle-test-durations.json (per-test seconds recorded on
// macOS and Linux). Each test's seconds are scaled to Windows by its file's
// factor, unless a Windows run measured that test: a --measured file (written by
// run-oracles --measured-out, and uploaded by the Windows workflow) replaces it.
//
// Scale factors (Windows seconds / macOS seconds, measured on the Windows lane):
//   integration.oracle.test.ts   10185 / 6165 = 1.65
//   css-lowering.oracle.test.ts   1670 / 1716 = 0.97
//   any other file               1.65 (the integration ratio; unmeasured)
//
// Output keys are `file` (total seconds) and `file::property` (the first name
// segment), the same shape run-oracles reads as its legacy records. Only files
// that still exist are kept. Stale per-test records are not pruned.
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL(`../`, import.meta.url))
process.chdir(root)

export const DEFAULT_FACTOR = 1.65
export const FACTORS = {
  "oracles/integration.oracle.test.ts": 10185 / 6165,
  "oracles/css-lowering.oracle.test.ts": 1670 / 1716,
}
const cacheFile = `oracles/.cache/oracle-test-durations.json`
const outFile = `oracles/windows-durations.json`

const args = process.argv.slice(2)
const measuredFiles = []
for (let i = 0; i < args.length; i++) {
  if (args[i] !== `--measured` || i + 1 >= args.length)
    throw new Error(`usage: windows-durations.mjs [--measured <file>]...`)
  measuredFiles.push(args[++i])
}

const cache = JSON.parse(fs.readFileSync(cacheFile, `utf8`))
const measured = Object.assign(
  {},
  ...measuredFiles.map((f) => JSON.parse(fs.readFileSync(f, `utf8`)))
)
const fileOf = (key) => key.slice(0, key.indexOf(`::`))

const perTest = {}
for (const [key, seconds] of Object.entries(cache)) {
  const file = fileOf(key)
  if (!fs.existsSync(file)) continue
  perTest[key] =
    key in measured
      ? measured[key]
      : seconds * (FACTORS[file] ?? DEFAULT_FACTOR)
}
// Tests a Windows run measured that the cache does not hold.
for (const [key, seconds] of Object.entries(measured))
  if (!(key in perTest) && fs.existsSync(fileOf(key))) perTest[key] = seconds

const summary = {}
const add = (key, seconds) => (summary[key] = (summary[key] ?? 0) + seconds)
for (const [key, seconds] of Object.entries(perTest)) {
  const file = fileOf(key)
  const property = key.slice(file.length + 2).split(` > `)[0]
  add(file, seconds)
  add(`${file}::${property}`, seconds)
}
const out = Object.fromEntries(
  Object.keys(summary)
    .sort()
    .map((k) => [k, Math.round(summary[k] * 10) / 10])
)
fs.writeFileSync(outFile, JSON.stringify(out, null, 1) + `\n`)
const files = Object.keys(out).filter((k) => !k.includes(`::`))
console.log(
  `${outFile}: ${files.length} files, ${Object.keys(out).length - files.length} properties; ` +
    `${Math.round(files.reduce((a, f) => a + out[f], 0))}s total; ` +
    `${Object.keys(measured).length} measured tests used`
)
