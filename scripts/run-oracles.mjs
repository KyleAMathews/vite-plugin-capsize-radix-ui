// Run the reference oracle suite as duration-balanced parallel shards.
//
//   node scripts/run-oracles.mjs [--shards 4] [--plan] [--quick] [files...]
//   node scripts/run-oracles.mjs --hosts a.ssh,b.ssh --per-host 3 --remote-dir ~/work/repo
//
// The scheduling unit is one oracle property (file + property id, found with
// `vitest list`), so a large file's properties can run in different shards.
// CP-SAT (scripts/oracle-shards.py through uv; greedy fallback) balances the
// units by the durations earlier runs recorded in
// oracles/.cache/oracle-durations.json. A shard is one Vitest process over the
// reference-all config, filtered with `-t` to its properties.
import { spawn, spawnSync } from "node:child_process"
import fs from "node:fs"
import { createHash } from "node:crypto"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL(`../`, import.meta.url))
process.chdir(root)
const args = process.argv.slice(2)
const option = (name, fallback) => {
  const i = args.indexOf(name)
  return i < 0 ? fallback : args.splice(i, 2)[1]
}
const flag = (name) => {
  const i = args.indexOf(name)
  if (i >= 0) args.splice(i, 1)
  return i >= 0
}
const config = `oracles/reference-all.vitest.config.ts`
const durationsFile = `oracles/.cache/oracle-durations.json`
const vitest = (extra, opts) =>
  spawn(process.execPath, [`node_modules/vitest/vitest.mjs`, ...extra], opts)
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, `\\$&`)

// Shard mode: run one planned shard here and write its JSON reports.
const shardFile = option(`--shard`, undefined)
if (shardFile) {
  const { units, out, quick } = JSON.parse(fs.readFileSync(shardFile, `utf8`))
  fs.mkdirSync(out, { recursive: true })
  const whole = [
    ...new Set(units.filter((u) => !u.property).map((u) => u.file)),
  ]
  const split = units.filter((u) => u.property)
  const runs = [
    ...(whole.length ? [{ name: `whole`, files: whole, extra: [] }] : []),
    ...(split.length
      ? [
          {
            name: `split`,
            files: [...new Set(split.map((u) => u.file))],
            extra: [
              `-t`,
              `^(${[...new Set(split.map((u) => u.property))].map(escape).join(`|`)})( |$)`,
            ],
          },
        ]
      : []),
  ]
  for (const run of runs)
    await new Promise((resolve) => {
      const log = fs.openSync(path.join(out, `${run.name}.log`), `w`)
      vitest(
        [
          `run`,
          `--config`,
          config,
          `--reporter=default`,
          `--reporter=json`,
          `--outputFile.json=${path.join(out, `${run.name}.json`)}`,
          ...run.extra,
          ...run.files,
        ],
        {
          stdio: [`ignore`, log, log],
          env: { ...process.env, ...(quick ? { CSS_ORACLE_QUICK: `1` } : {}) },
        }
      ).on(`exit`, resolve)
    })
  process.exit(0)
}

const hosts = option(`--hosts`, ``).split(`,`).filter(Boolean)
const perHost = Number(option(`--per-host`, 3))
const remoteDir = option(`--remote-dir`, `~/work/typography-next`)
const shards = hosts.length
  ? hosts.length * perHost
  : Number(option(`--shards`, 4))
const planOnly = flag(`--plan`)
const quick = flag(`--quick`)

const included = (dir, pattern) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .filter((f) => pattern.test(f))
        .map((f) => `${dir}/${f}`)
    : []
const files = args.length
  ? args
  : [
      ...included(`oracles`, /\.oracle\.test\.(ts|tsx|mjs)$/),
      ...included(`tests`, /\.test\.ts$/),
    ].sort()

// Units: one per property id (the first name segment) of each file.
// Listing imports every file (about 90s), so it is cached by file contents.
const listHash = createHash(`sha256`)
for (const f of files) listHash.update(f).update(fs.readFileSync(f))
const listing = `oracles/.cache/oracle-list-${listHash.digest(`hex`).slice(0, 16)}.json`
if (!fs.existsSync(listing)) {
  fs.mkdirSync(path.dirname(listing), { recursive: true })
  spawnSync(
    process.execPath,
    [
      `node_modules/vitest/vitest.mjs`,
      `list`,
      `--config`,
      config,
      `--json=${listing}`,
      ...files,
    ],
    { stdio: `ignore` }
  )
}
const listed = fs.existsSync(listing)
  ? JSON.parse(fs.readFileSync(listing, `utf8`))
  : []
const properties = new Map(files.map((f) => [f, new Set()]))
for (const t of listed) {
  const file = path.relative(root, t.file)
  properties.get(file)?.add(t.name.split(` > `)[0])
}
const units = files.flatMap((file) =>
  properties.get(file).size > 1
    ? [...properties.get(file)].map((property) => ({ file, property }))
    : [{ file, property: null }]
)
const key = (u) => (u.property ? `${u.file}::${u.property}` : u.file)

const durations = fs.existsSync(durationsFile)
  ? JSON.parse(fs.readFileSync(durationsFile, `utf8`))
  : {}
// A unit without its own record shares its file's old whole-file time.
const estimate = Object.fromEntries(
  units.flatMap((u) => {
    const own = durations[key(u)]
    if (own !== undefined) return [[key(u), own]]
    const whole = durations[u.file]
    return whole === undefined
      ? []
      : [[key(u), whole / properties.get(u.file).size]]
  })
)

function greedy() {
  const known = Object.values(estimate).sort((a, b) => a - b)
  const median = known.length ? known[known.length >> 1] : 60
  const bins = Array.from({ length: shards }, () => ({ load: 0, units: [] }))
  for (const u of [...units].sort(
    (a, b) => (estimate[key(b)] ?? median) - (estimate[key(a)] ?? median)
  )) {
    const bin = bins.reduce((m, b) => (b.load < m.load ? b : m))
    bin.units.push(key(u))
    bin.load += estimate[key(u)] ?? median
  }
  return {
    shards: bins.map((b) => b.units),
    makespan: Math.max(...bins.map((b) => b.load)),
    optimal: false,
  }
}
const solved = spawnSync(
  `uv`,
  [`run`, `--quiet`, `--with`, `ortools`, `python`, `scripts/oracle-shards.py`],
  {
    input: JSON.stringify({
      files: units.map(key),
      durations: estimate,
      shards,
      seconds: 15,
    }),
    encoding: `utf8`,
  }
)
const plan =
  solved.status === 0
    ? { ...JSON.parse(solved.stdout), by: `CP-SAT` }
    : { ...greedy(), by: `greedy (uv/ortools unavailable)` }
const byKey = new Map(units.map((u) => [key(u), u]))
const known = units.filter((u) => key(u) in estimate).length
console.log(
  `${files.length} files, ${units.length} units (${known} with durations); ${plan.shards.length} shards by ${plan.by}; predicted wall ${Math.round(plan.makespan)}s${plan.optimal ? ` (optimal)` : ``}`
)
if (planOnly) process.exit(0)

const out = fs.mkdtempSync(`/tmp/oracle-run-`)
const started = Date.now()
await Promise.all(
  plan.shards.map(async (keys, i) => {
    const shard = {
      units: keys.map((k) => byKey.get(k)),
      quick,
      out: `/tmp/oracle-shard-${process.pid}-${i}`,
    }
    const spec = path.join(out, `shard-${i}.json`)
    fs.writeFileSync(spec, JSON.stringify(shard))
    const host = hosts[Math.floor(i / perHost)]
    const run = (cmd, argv) =>
      new Promise((resolve) =>
        spawn(cmd, argv, { stdio: `ignore` }).on(`exit`, resolve)
      )
    if (!host) {
      await new Promise((resolve) =>
        spawn(process.execPath, [`scripts/run-oracles.mjs`, `--shard`, spec], {
          stdio: `ignore`,
        }).on(`exit`, resolve)
      )
    } else {
      await run(`rsync`, [
        `-az`,
        spec,
        `${host}:/tmp/oracle-shard-${process.pid}-${i}.json`,
      ])
      await run(`ssh`, [
        host,
        `cd ${remoteDir} && PATH=$HOME/.local/bin:$PATH node scripts/run-oracles.mjs --shard /tmp/oracle-shard-${process.pid}-${i}.json`,
      ])
      await run(`rsync`, [`-az`, `${host}:${shard.out}/`, `${shard.out}/`])
    }
    console.log(
      `  shard ${i}${host ? ` on ${host}` : ``} done after ${Math.round((Date.now() - started) / 1000)}s`
    )
  })
)

// Merge reports: per-unit durations and per-file outcomes.
const outcomes = new Map()
const measured = {}
for (const i of plan.shards.keys())
  for (const name of [`whole`, `split`]) {
    const report = `/tmp/oracle-shard-${process.pid}-${i}/${name}.json`
    if (!fs.existsSync(report)) continue
    for (const t of JSON.parse(fs.readFileSync(report, `utf8`)).testResults) {
      const file = path.relative(
        root,
        t.name
          .replace(/^.*?\/oracles\//, `${root}oracles/`)
          .replace(/^.*?\/tests\//, `${root}tests/`)
      )
      for (const a of t.assertionResults) {
        if (a.status === `skipped` || a.status === `pending`) continue
        const property =
          properties.get(file)?.size > 1
            ? (a.ancestorTitles[0] ?? a.fullName.split(` > `)[0])
            : null
        const k = property ? `${file}::${property}` : file
        measured[k] = (measured[k] ?? 0) + (a.duration ?? 0) / 1000
        const o = outcomes.get(file) ?? { passed: 0, failed: 0 }
        o[a.status === `passed` ? `passed` : `failed`]++
        outcomes.set(file, o)
      }
    }
  }
if (!quick) {
  Object.assign(durations, measured)
  fs.mkdirSync(path.dirname(durationsFile), { recursive: true })
  fs.writeFileSync(durationsFile, JSON.stringify(durations, null, 2))
}
const failing = [...outcomes].filter(([, o]) => o.failed)
const missing = files.filter((f) => !outcomes.has(f))
console.log(
  `wall ${Math.round((Date.now() - started) / 1000)}s; ${outcomes.size - failing.length} files passed, ${failing.length} failed, ${missing.length} without results`
)
for (const [file, o] of failing)
  console.log(`  failed: ${file} (${o.failed} of ${o.passed + o.failed})`)
for (const file of missing) console.log(`  no results: ${file}`)
process.exit(failing.length || missing.length ? 1 : 0)
