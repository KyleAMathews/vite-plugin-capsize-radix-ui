// Run the reference oracle suite as duration-balanced parallel shards.
//
//   node scripts/run-oracles.mjs [--shards 4] [--chunk 90] [--plan] [--list-files] [--quick] [files...]
//   node scripts/run-oracles.mjs --select selection.json [--measured-out run.json] [--no-record] [--shards 2]
//     (--select: file -> null, a test-name regex, or {properties, tests}; see below)
//   node scripts/run-oracles.mjs --hosts a.ssh,b.ssh --per-host 3 --remote-dir ~/work/repo
//     [--env CHROME_PATH=/usr/bin/google-chrome,...] [--no-record]
//   node scripts/run-oracles.mjs --pool 6 --runner <script> [--per-host 3]
//     [--runner-place <command> --runner-exclude <host regex> [--runner-wait 120]]
//     [--pool-cores 5] [--pool-mem 16] [--ref <sha>] [--env ...] [--no-record]
//
// --pool N runs the shards on a pool of remote Linux hosts through a runner
// script (--runner, or ORACLE_RUNNER): N jobs, one per slice of --per-host
// shards, so each job pays for its clone, install and build once. A slice job builds the package and fixtures, prepares
// the host (the repo's Playwright browsers, Firefox 159, fonts-lato), runs its
// shards side by side, and lists its files on the host; the runner waits for
// each job in bounded steps and copies its reports back. Without --ref the jobs
// run the working tree as it is now. Remote shards (--hosts, --pool) list their
// own files where they run, so "listed tests not run" compares with the tests
// that platform and environment register, not the laptop's.
//
// Scheduling units come from `vitest list`. A file with one property is one
// unit. A generated oracle property (its tests are independent fixed-seed,
// random-seed and determinism tests) is cut into chunks of about --chunk
// seconds of tests, so the slowest property no longer bounds the wall time.
// An enumerated property stays whole: its `reach` test reruns any history that
// did not run in the same process. CP-SAT (scripts/oracle-shards.py through
// uv; greedy fallback) balances the units by the per-test durations earlier
// runs recorded in oracles/.cache/oracle-test-durations.json. A shard is at
// most two Vitest processes: whole files, then the rest filtered by a name
// pattern (oracles/shard.vitest.config.ts). Without a cache, the committed
// oracles/windows-durations.json (Windows seconds) stands in for the legacy records.
// Shards write their results to --measured-out, so a CI run can keep its numbers.
import { spawn, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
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
const durationsFile = `oracles/.cache/oracle-test-durations.json`
// Older per-file and per-property records, used where a test has none.
const legacyFile = `oracles/.cache/oracle-durations.json`
// Committed per-file and per-property seconds for Windows (scripts/windows-durations.mjs).
// Used in place of the legacy records when there is no cache, as on a CI runner.
const summaryFile = `oracles/windows-durations.json`
const readJson = (file) => JSON.parse(fs.readFileSync(file, `utf8`))
const vitest = (extra, opts) =>
  spawn(process.execPath, [`node_modules/vitest/vitest.mjs`, ...extra], opts)
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, `\\$&`)
// A local shard is a process group of its own, with a TMPDIR of its own. Its
// vitest workers share the group; its Playwright browsers detach into groups of
// their own but keep their profile under that TMPDIR, so stopping a shard
// signals the group and then sweeps whatever still names the TMPDIR. Windows
// has neither groups nor `ps`: there a shard is stopped alone.
const posix = process.platform !== `win32`
const signalGroup = (pid, signal) => {
  try {
    process.kill(posix ? -pid : pid, signal)
  } catch {
    // Already gone.
  }
}
function sweepTmp(dir) {
  if (!posix) return
  const listing = spawnSync(`ps`, [`-axo`, `pid=,command=`], {
    encoding: `utf8`,
  }).stdout
  for (const line of (listing ?? ``).split(`\n`)) {
    const match = /^\s*(\d+)\s(.*)$/.exec(line)
    if (match && match[2].includes(dir) && Number(match[1]) !== process.pid)
      try {
        process.kill(Number(match[1]), `SIGKILL`)
      } catch {
        // Already gone.
      }
  }
}
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
// Local shards that are running: pid of the group leader and TMPDIR.
const live = new Map()
async function stopShard(shard) {
  signalGroup(shard.pid, `SIGTERM`)
  await sleep(5000)
  signalGroup(shard.pid, `SIGKILL`)
  sweepTmp(shard.tmp)
}

// Shard mode: run one planned shard here and write its JSON reports.
const shardFile = option(`--shard`, undefined)
if (shardFile) {
  const { units, out, quick, list } = JSON.parse(
    fs.readFileSync(shardFile, `utf8`)
  )
  fs.mkdirSync(out, { recursive: true })
  const whole = [
    ...new Set(units.filter((u) => !u.property).map((u) => u.file)),
  ]
  const split = units.filter((u) => u.property)
  // Vitest matches the pattern against the test's names joined by spaces.
  const pattern = split
    .flatMap((u) =>
      u.tests
        ? u.tests.map((t) => `^${escape(t.split(` > `).join(` `))}$`)
        : [`^${escape(u.property)}( |$)`]
    )
    .join(`|`)
  if (split.length) fs.writeFileSync(path.join(out, `pattern.txt`), pattern)
  const runs = [
    ...(whole.length ? [{ name: `whole`, files: whole, env: {} }] : []),
    ...(split.length
      ? [
          {
            name: `split`,
            files: [...new Set(split.map((u) => u.file))],
            env: { ORACLE_SHARD_PATTERN: path.join(out, `pattern.txt`) },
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
          `oracles/shard.vitest.config.ts`,
          `--reporter=default`,
          `--reporter=json`,
          `--outputFile.json=${path.join(out, `${run.name}.json`)}`,
          ...run.files,
        ],
        {
          stdio: [`ignore`, log, log],
          env: {
            ...process.env,
            ...run.env,
            ...(quick ? { CSS_ORACLE_QUICK: `1` } : {}),
          },
        }
      ).on(`exit`, resolve)
    })
  // The tests this platform and environment register for the shard's files,
  // for the runner's "listed tests not run" check.
  if (list)
    spawnSync(
      process.execPath,
      [
        `node_modules/vitest/vitest.mjs`,
        `list`,
        `--config`,
        config,
        `--json=${path.join(out, `list.json`)}`,
        ...new Set(units.map((u) => u.file)),
      ],
      {
        stdio: `ignore`,
        env: { ...process.env, ...(quick ? { CSS_ORACLE_QUICK: `1` } : {}) },
      }
    )
  process.exit(0)
}

const hosts = option(`--hosts`, ``).split(`,`).filter(Boolean)
const perHost = Number(option(`--per-host`, 3))
const remoteDir = option(`--remote-dir`, `~/work/typography-next`)
// Receiving premises for the shards (for example the browser executable).
const env = option(`--env`, ``).split(`,`).filter(Boolean)
const shellQuote = (s) => `'${s.replace(/'/g, `'\\''`)}'`
const envPairs = env.map((e) => e.split(/=(.*)/s).slice(0, 2))
// The lane's inherited browser is a receiving premise too, including on a
// remote host whose environment is otherwise independent of this process.
if (
  !envPairs.some(([key]) => key === `ORACLE_BROWSER`) &&
  process.env.ORACLE_BROWSER
)
  envPairs.push([`ORACLE_BROWSER`, process.env.ORACLE_BROWSER])
const browser = Object.fromEntries(envPairs).ORACLE_BROWSER ?? `chromium`
// --pool: slices of --per-host shards, one pool job each.
const pool = Number(option(`--pool`, 0))
const poolCores = Number(option(`--pool-cores`, 5))
// Measured 2026-12-12: a two-shard slice peaked at 3.5 cores and 4.7 GiB; a
// protected-input worker with its browsers peaks near 3.4 GiB. Five cores keep
// one slice per 8-vCPU host, which its slowest units need.
const poolMem = Number(option(`--pool-mem`, 16))
const poolRef = option(`--ref`, ``)
// The pool's runner script. It must implement:
//   run --cores N --mem GiB --repo <dir> [--ref <sha>] <name> <script>
//     start <script> in a fresh clone of <dir> (at <ref>) on a host with room,
//     under ~/work/jobs/<name>/checkout, logging to ~/work/logs/<name>.log,
//     and print `started <name> on <host>`;
//   wait <name> <seconds>   exit with the job's status, or 124 on timeout;
//   status <name>, stop <name>;
//   -J <name> get <path> <local-dir>   copy <path> (under ~/work) back.
const runnerScript = option(`--runner`, process.env.ORACLE_RUNNER ?? ``)
// Hosts a lane must not use (a regex over the runner's host names), for a pool
// whose fallback host is not representative (an older OS, no system package
// installs, shared load). It needs --runner-place: a command that, given
// `--cores N --mem GiB`, prints one host with room for that, or exits nonzero
// when none has; the runner must accept `-H <host> run ...`. A slice then
// starts only on a host the pattern does not match, and otherwise waits.
const runnerExclude = option(`--runner-exclude`, ``)
const runnerPlace = option(`--runner-place`, ``)
const runnerWaitMin = Number(option(`--runner-wait`, 120))
if (runnerExclude && !runnerPlace) {
  console.error(`--runner-exclude needs --runner-place <command>`)
  process.exit(2)
}
const runnerContract = `--pool needs a runner script (--runner <script> or ORACLE_RUNNER) that implements: run --cores N --mem GiB --repo <dir> [--ref <sha>] <name> <script> (prints "started <name> on <host>"); wait <name> <seconds> (124 on timeout); status <name>; stop <name>; -J <name> get <path> <local-dir>.`
if (pool && !runnerScript) {
  console.error(runnerContract)
  process.exit(2)
}
if (pool && !fs.existsSync(runnerScript)) {
  console.error(`--pool: runner script not found: ${runnerScript}`)
  process.exit(2)
}
const remote = pool > 0 || hosts.length > 0
const shards = pool
  ? pool * perHost
  : hosts.length
    ? hosts.length * perHost
    : Number(option(`--shards`, 4))
const chunk = Number(option(`--chunk`, 90))
// Seconds a local shard may run; by default three times its predicted time plus
// ten minutes. A shard past its budget is stopped, with its browsers.
const shardTimeout = Number(option(`--shard-timeout`, 0))
const timedOut = []
const planOnly = flag(`--plan`)
const listFiles = flag(`--list-files`)
const quick = flag(`--quick`)
// Other engines or premises: plan from the recorded durations, record none.
const noRecord = flag(`--no-record`)
// Writes this run's measured per-test seconds, whether or not the cache is kept.
const measuredOut = option(`--measured-out`, ``)
// --select: JSON object of file -> selection. null is the whole file; a string is
// a test-name regex; { properties, tests } keeps the listed properties (first name
// segments) and, optionally, the tests matching a regex. Names are matched as
// vitest -t matches them: describe titles joined by spaces.
const select = option(`--select`, ``)

const included = (dir, pattern) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .filter((f) => pattern.test(f))
        .map((f) => `${dir}/${f}`)
    : []
const selection = select ? readJson(select) : undefined
const filters = new Map(
  Object.entries(selection ?? {}).flatMap(([file, source]) => {
    if (source === null) return []
    if (typeof source === `string`)
      return [[file, { tests: new RegExp(source) }]]
    return [
      [
        file,
        {
          properties: source.properties
            ? new Set(source.properties)
            : undefined,
          tests: source.tests ? new RegExp(source.tests) : undefined,
        },
      ],
    ]
  })
)
let files = selection
  ? Object.keys(selection)
  : args.length
    ? args
    : [
        ...included(`oracles`, /\.oracle\.test\.(ts|tsx|mjs)$/),
        ...included(`tests`, /\.test\.ts$/),
      ].sort()
// Whole-file receiving restrictions belong to the oracles, not to the
// scheduler. Files without a declaration remain eligible in every lane.
// --env is also what the shard receives and takes precedence over the parent.
files = files.filter((file) => {
  const text = fs.readFileSync(file, `utf8`)
  const declaration = /^\/\/ oracle-browsers: ([\w, -]+)\s*$/m.exec(text)
  return !declaration || declaration[1].split(/[,\s]+/).includes(browser)
})
if (listFiles) {
  if (files.length) console.log(files.join(`\n`))
  process.exit(0)
}
if (!files.length) {
  console.log(`0 files selected for ${browser}`)
  if (measuredOut) fs.writeFileSync(measuredOut, `{}`)
  process.exit(0)
}

// Units: one per property id (the first name segment) of each file.
// Listing imports every file (about 90s), so it is cached by file contents.
// The listing sees the lane's environment (which engine a file registers tests
// for). For remote shards, executable paths name the remote host's files, so
// *_PATH variables are left out here; the shards list on their host as well.
const listEnv = Object.fromEntries(
  envPairs.filter(([k]) => !(remote && k.endsWith(`_PATH`)))
)
const listHash = createHash(`sha256`)
for (const f of files) listHash.update(f).update(fs.readFileSync(f))
listHash.update(JSON.stringify(Object.entries(listEnv).sort()))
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
    { stdio: `ignore`, env: { ...process.env, ...listEnv } }
  )
}
const listed = fs.existsSync(listing) ? readJson(listing) : []
if (!listed.length && filters.size) {
  console.log(`could not list the tests of the selected files`)
  process.exit(1)
}
if (!listed.length)
  console.log(`warning: no tests listed; planning whole files`)
// Tests by file and property; a test's id is `file::name` with the listing's
// ` > ` separators. Keys are forward-slashed, as the file list is (Windows).
const tests = new Map(files.map((f) => [f, new Map()]))
for (const t of listed) {
  const file = path.relative(root, t.file).split(path.sep).join(`/`)
  const property = t.name.split(` > `)[0]
  const byProperty = tests.get(file)
  if (!byProperty) continue
  if (!byProperty.has(property)) byProperty.set(property, [])
  byProperty.get(property).push(t.name)
}
const durations = fs.existsSync(durationsFile) ? readJson(durationsFile) : {}
const legacy = fs.existsSync(legacyFile)
  ? readJson(legacyFile)
  : fs.existsSync(summaryFile)
    ? readJson(summaryFile)
    : {}
// A test without its own record shares its property's (or file's) old time.
function testEstimate(file, property, name) {
  const own = durations[`${file}::${name}`]
  if (own !== undefined) return own
  const byProperty = tests.get(file)
  const count = byProperty.get(property).length
  const prop = legacy[`${file}::${property}`]
  if (prop !== undefined) return prop / count
  const whole = legacy[file]
  return whole === undefined ? undefined : whole / byProperty.size / count
}
// Independent tests: a generated oracle property, which has no `reach` test.
const independent = (names) =>
  names.some((n) => /^[^>]+ > (fixed seed \d+|random seed):/.test(n)) &&
  !names.some((n) => n.endsWith(` > reach`))

const units = []
const estimate = {}
const known = (xs) => xs.every((x) => x !== undefined)
const sum = (xs) => xs.reduce((a, b) => a + b, 0)
// A selected file is planned by its matching tests only, as explicit names.
const kept = (file, name) => {
  const filter = filters.get(file)
  if (!filter) return true
  const [property] = name.split(` > `)
  return (
    (!filter.properties || filter.properties.has(property)) &&
    (!filter.tests || filter.tests.test(name.split(` > `).join(` `)))
  )
}
for (const file of files) {
  const byProperty = tests.get(file)
  const add = (unit, costs) => {
    units.push(unit)
    if (costs.length && known(costs)) estimate[key(unit)] = sum(costs)
  }
  if (
    !filters.has(file) &&
    byProperty.size <= 1 &&
    !independent([...byProperty.values()].flat())
  ) {
    add(
      { file, property: null },
      [...byProperty].flatMap(([p, names]) =>
        names.map((n) => testEstimate(file, p, n))
      )
    )
    continue
  }
  for (const [property, all] of byProperty) {
    const names = all.filter((n) => kept(file, n))
    if (!names.length) continue
    const costs = names.map((n) => testEstimate(file, property, n))
    if (!independent(all) || !known(costs) || sum(costs) <= chunk) {
      add(
        { file, property, ...(filters.has(file) ? { tests: names } : {}) },
        costs
      )
      continue
    }
    // Longest-first into the fewest chunks of about `chunk` seconds.
    const bins = Array.from({ length: Math.ceil(sum(costs) / chunk) }, () => ({
      load: 0,
      tests: [],
    }))
    for (const i of [...names.keys()].sort((a, b) => costs[b] - costs[a])) {
      const bin = bins.reduce((m, b) => (b.load < m.load ? b : m))
      bin.tests.push(names[i])
      bin.load += costs[i]
    }
    bins.forEach((b, n) =>
      add({ file, property, part: n, tests: b.tests }, [b.load])
    )
  }
}
// A selected file whose tests match nothing drops out; with nothing left, stop.
const emptied = files.filter(
  (f) => filters.has(f) && !units.some((u) => u.file === f)
)
if (emptied.length) console.log(`no tests match in: ${emptied.join(`, `)}`)
files = files.filter((f) => !emptied.includes(f))
if (!units.length) {
  console.log(`0 tests selected`)
  if (measuredOut) fs.writeFileSync(measuredOut, `{}`)
  process.exit(0)
}
function key(u) {
  return u.property
    ? `${u.file}::${u.property}${u.part === undefined ? `` : `#${u.part}`}`
    : u.file
}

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
const estimated = units.filter((u) => key(u) in estimate).length
console.log(
  `${files.length} files, ${units.length} units (${estimated} with durations); ${plan.shards.length} shards by ${plan.by}; predicted wall ${Math.round(plan.makespan)}s${plan.optimal ? ` (optimal)` : ``}`
)
if (planOnly) process.exit(0)

// Remote hosts are Linux (/tmp). Locally /tmp too, except on Windows.
const tmp = process.platform === `win32` ? os.tmpdir() : `/tmp`
const out = fs.mkdtempSync(path.join(tmp, `oracle-run-`))
const started = Date.now()
// Stopping the runner stops its shards: a shard left running would keep its
// browsers busy after the run is gone.
for (const signal of [`SIGINT`, `SIGTERM`, `SIGHUP`])
  process.on(signal, () => {
    void Promise.all([...live.values()].map(stopShard)).then(() =>
      process.exit(128 + os.constants.signals[signal])
    )
  })
process.on(`exit`, () => {
  for (const shard of live.values()) {
    signalGroup(shard.pid, `SIGKILL`)
    sweepTmp(shard.tmp)
  }
})
const host0 = (i) => hosts[Math.floor(i / perHost)]
// Where shard i's reports end up on this machine.
const reportDir = (i) =>
  pool
    ? path.join(
        out,
        `slice-${Math.floor(i / perHost)}`,
        `oracle-pool-out`,
        `shard-${i}`
      )
    : path.join(host0(i) ? `/tmp` : tmp, `oracle-shard-${process.pid}-${i}`)
const predictedOf = (keys) =>
  keys.reduce((sum, k) => sum + (estimate[k] ?? 60), 0)
// One pool job per slice of --per-host shards.
async function runSlice(s, indexes) {
  const name = `oracles-${process.pid}-${s}`
  const lines = [
    `#!/usr/bin/env bash`,
    `# run-oracles.mjs pool slice ${s}: build, prepare the host, run shards ${indexes.join(` `)}.`,
    `set -uo pipefail`,
    `export PATH="$HOME/.local/bin:$PATH"`,
    ...envPairs.map(([k, v]) => `export ${k}=${shellQuote(v)}`),
    `mkdir -p oracle-pool-out`,
    `log=oracle-pool-out/setup.log`,
    `step() { echo "== $1 $(date -u +%T)"; }`,
    `step build`,
    `{ rm -rf dist && node_modules/.bin/tsup --external @capsizecss/core --external mustache --external @capsizecss/metrics && node scripts/build-devtools.mjs && node prototype/prepare.cjs && node demo/build.cjs; } >> "$log" 2>&1`,
    `rc=$?; echo "build exit $rc"; [ "$rc" = 0 ] || exit 1`,
    `step browsers`,
    `timeout 1200 node node_modules/playwright/cli.js install chromium firefox webkit >> "$log" 2>&1; echo "browsers exit $?"`,
    // Firefox 159 (Playwright build 1572), the Firefox the lanes measure.
    `ff="$HOME/.cache/ms-playwright/firefox-1572/firefox/firefox"`,
    `if [ ! -x "$ff" ]; then (mkdir -p /tmp/pw-core && cd /tmp/pw-core && timeout 300 npm i --silent --no-save playwright-core@1.65.2 && timeout 900 node node_modules/playwright-core/cli.js install firefox) >> "$log" 2>&1; fi`,
    `echo "firefox 159 $([ -x "$ff" ] && "$ff" --version 2>/dev/null || echo missing)"`,
    `step system`,
    `if sudo -n true 2>/dev/null; then`,
    `  timeout 900 sudo -n env DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a NEEDRESTART_SUSPEND=1 PATH="$PATH" node node_modules/playwright/cli.js install-deps chromium firefox webkit < /dev/null >> "$log" 2>&1; echo "deps exit $?"`,
    // Linux users install fonts; installed-family needs one (docs/cross-os-testing.md).
    `  timeout 600 sudo -n env DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a NEEDRESTART_SUSPEND=1 apt-get install -y -q fonts-lato < /dev/null >> "$log" 2>&1; echo "fonts-lato exit $?"`,
    `else echo "system: no sudo"; fi`,
    `step shards`,
  ]
  for (const i of indexes) {
    const spec = {
      units: plan.shards[i].map((k) => byKey.get(k)),
      quick,
      list: true,
      out: `oracle-pool-out/shard-${i}`,
    }
    lines.push(
      `echo ${Buffer.from(JSON.stringify(spec)).toString(`base64`)} | base64 -d > oracle-pool-out/shard-${i}.json`
    )
  }
  lines.push(
    ...indexes.map(
      (i) =>
        `node scripts/run-oracles.mjs --shard oracle-pool-out/shard-${i}.json > oracle-pool-out/shard-${i}.log 2>&1 &`
    ),
    `wait`,
    `step done`
  )
  const script = path.join(out, `slice-${s}.sh`)
  fs.writeFileSync(script, `${lines.join(`\n`)}\n`, { mode: 0o755 })
  const runner = (argv, capture) =>
    new Promise((resolve) => {
      const child = spawn(`bash`, [runnerScript, ...argv], {
        stdio: [`ignore`, capture ? `pipe` : `ignore`, `pipe`],
      })
      let text = ``
      child.stdout?.on(`data`, (d) => (text += d))
      child.stderr.on(`data`, (d) => (text += d))
      child.on(`exit`, (code) => resolve({ code, text }))
    })
  const runArgs = [
    `run`,
    `--cores`,
    String(poolCores),
    `--mem`,
    String(poolMem),
    `--repo`,
    root,
    ...(poolRef ? [`--ref`, poolRef] : []),
    name,
    script,
  ]
  let start
  if (runnerExclude) {
    // Pin the slice to a placed host the pattern allows; wait for one otherwise.
    const banned = new RegExp(runnerExclude)
    const until = Date.now() + runnerWaitMin * 60_000
    for (;;) {
      const placed = await new Promise((resolve) => {
        const child = spawn(
          `bash`,
          [`-c`, `${runnerPlace} --cores ${poolCores} --mem ${poolMem}`],
          { stdio: [`ignore`, `pipe`, `ignore`] }
        )
        let text = ``
        child.stdout.on(`data`, (d) => (text += d))
        child.on(`exit`, (code) => resolve(code === 0 ? text.trim() : ``))
      })
      if (placed && !banned.test(placed)) {
        start = await runner([`-H`, placed, ...runArgs], true)
        if (start.code === 0) {
          // A pinned run may print `started <name>` without its host.
          if (!/started \S+ on \S+/.test(start.text))
            start.text = `started ${name} on ${placed}\n${start.text}`
          break
        }
      }
      if (Date.now() > until) {
        start = {
          code: 3,
          text: `no allowed host with room within ${runnerWaitMin} minutes`,
        }
        break
      }
      await new Promise((r) => setTimeout(r, 60_000))
    }
  } else start = await runner(runArgs, true)
  const host = /started \S+ on (\S+)/.exec(start.text)?.[1]
  if (start.code !== 0 || !host) {
    console.log(`  slice ${s} (${name}) did not start: ${start.text.trim()}`)
    return
  }
  console.log(`  slice ${s} started as ${name} on ${host}`)
  // Setup (build, browsers) plus three times the predicted shard time.
  const predicted = Math.max(...indexes.map((i) => predictedOf(plan.shards[i])))
  const budget = shardTimeout || 3 * predicted + 2400
  const begun = Date.now()
  for (;;) {
    const left = budget - (Date.now() - begun) / 1000
    if (left <= 0) {
      timedOut.push(s)
      console.log(
        `  slice ${s} stopped: past its ${Math.round(budget)}s budget`
      )
      await runner([`stop`, name])
      break
    }
    const waited = await runner(
      [`wait`, name, String(Math.ceil(Math.min(600, left)))],
      true
    )
    if (waited.code !== 124) break
  }
  const dir = path.join(out, `slice-${s}`)
  fs.mkdirSync(dir, { recursive: true })
  await runner(
    [`-J`, name, `get`, `jobs/${name}/checkout/oracle-pool-out`, dir],
    true
  )
  await runner([`-J`, name, `get`, `logs/${name}.log`, dir], true)
  console.log(
    `  slice ${s} (${name}) done after ${Math.round((Date.now() - started) / 1000)}s`
  )
}
if (pool) {
  const slices = new Map()
  for (const i of plan.shards.keys()) {
    const s = Math.floor(i / perHost)
    slices.set(s, [...(slices.get(s) ?? []), i])
  }
  // Staggered: each `run` call clones and ships the code before it returns.
  await Promise.all(
    [...slices].map(async ([s, indexes], n) => {
      await sleep(n * 3000)
      await runSlice(s, indexes)
    })
  )
}
await Promise.all(
  plan.shards.map(async (keys, i) => {
    if (pool) return
    const shard = {
      units: keys.map((k) => byKey.get(k)),
      quick,
      ...(host0(i) ? { list: true } : {}),
      out: host0(i)
        ? `/tmp/oracle-shard-${process.pid}-${i}`
        : path.join(tmp, `oracle-shard-${process.pid}-${i}`),
    }
    const spec = path.join(out, `shard-${i}.json`)
    fs.writeFileSync(spec, JSON.stringify(shard))
    const host = hosts[Math.floor(i / perHost)]
    const run = (cmd, argv) =>
      new Promise((resolve) =>
        spawn(cmd, argv, { stdio: `ignore` }).on(`exit`, resolve)
      )
    if (!host) {
      const tmpDir = path.join(shard.out, `tmp`)
      fs.mkdirSync(tmpDir, { recursive: true })
      const predicted = keys.reduce((sum, k) => sum + (estimate[k] ?? 60), 0)
      const budget = (shardTimeout || 3 * predicted + 600) * 1000
      await new Promise((resolve) => {
        const child = spawn(
          process.execPath,
          [`scripts/run-oracles.mjs`, `--shard`, spec],
          {
            stdio: `ignore`,
            detached: posix,
            env: {
              ...process.env,
              ...Object.fromEntries(
                env.map((e) => e.split(/=(.*)/s).slice(0, 2))
              ),
              TMPDIR: tmpDir,
            },
          }
        )
        const entry = { pid: child.pid, tmp: tmpDir }
        live.set(i, entry)
        const timer = setTimeout(() => {
          timedOut.push(i)
          console.log(
            `  shard ${i} stopped: past its ${Math.round(budget / 1000)}s budget`
          )
          void stopShard(entry)
        }, budget)
        child.on(`exit`, () => {
          clearTimeout(timer)
          live.delete(i)
          // Whatever the shard left behind: its group, then its browsers.
          signalGroup(child.pid, `SIGKILL`)
          sweepTmp(tmpDir)
          resolve()
        })
      })
    } else {
      await run(`rsync`, [
        `-az`,
        spec,
        `${host}:/tmp/oracle-shard-${process.pid}-${i}.json`,
      ])
      await run(`ssh`, [
        host,
        `cd ${remoteDir} && ${envPairs.map(([k, v]) => `${k}=${shellQuote(v)}`).join(` `)} PATH=$HOME/.local/bin:$PATH node scripts/run-oracles.mjs --shard /tmp/oracle-shard-${process.pid}-${i}.json`,
      ])
      await run(`rsync`, [`-az`, `${host}:${shard.out}/`, `${shard.out}/`])
    }
    console.log(
      `  shard ${i}${host ? ` on ${host}` : ``} done after ${Math.round((Date.now() - started) / 1000)}s`
    )
  })
)

// Merge reports: per-test durations and per-file outcomes.
const outcomes = new Map()
const measured = {}
// A path from any host's checkout, as this checkout's forward-slash file name.
const localFile = (name) =>
  path
    .relative(
      root,
      name
        .replace(/\\/g, `/`)
        .replace(/^.*?\/oracles\//, `${root}oracles/`)
        .replace(/^.*?\/tests\//, `${root}tests/`)
    )
    .replace(/\\/g, `/`) // Windows: match the forward-slash file list
// Tests that remote shards' own hosts list, by file.
const hostListed = new Map()
for (const i of plan.shards.keys()) {
  const list = path.join(reportDir(i), `list.json`)
  if (fs.existsSync(list))
    for (const t of readJson(list)) {
      const file = localFile(t.file)
      if (!hostListed.has(file)) hostListed.set(file, new Set())
      hostListed.get(file).add(t.name)
    }
  for (const name of [`whole`, `split`]) {
    const report = path.join(reportDir(i), `${name}.json`)
    if (!fs.existsSync(report)) continue
    for (const t of JSON.parse(fs.readFileSync(report, `utf8`)).testResults) {
      const file = localFile(t.name)
      for (const a of t.assertionResults) {
        if (a.status === `skipped` || a.status === `pending`) continue
        const name = [...a.ancestorTitles, a.title].join(` > `)
        measured[`${file}::${name}`] = (a.duration ?? 0) / 1000
        const o = outcomes.get(file) ?? { passed: 0, failed: 0 }
        o[a.status === `passed` ? `passed` : `failed`]++
        outcomes.set(file, o)
      }
    }
  }
}
if (measuredOut)
  fs.writeFileSync(measuredOut, JSON.stringify(measured, null, 2))
if (!quick && !noRecord) {
  Object.assign(durations, measured)
  fs.mkdirSync(path.dirname(durationsFile), { recursive: true })
  fs.writeFileSync(durationsFile, JSON.stringify(durations, null, 2))
}
const failing = [...outcomes].filter(([, o]) => o.failed)
const missing = files.filter((f) => !outcomes.has(f))
// A listed test of a file with results that no shard ran or failed: a planning
// or filter fault (or a test the file skips itself). Remote shards' own
// listings stand in for this machine's, which can register other tests
// (another platform, or *_PATH premises left out of the local listing).
const unrun = [...tests].flatMap(([file, byProperty]) =>
  outcomes.has(file)
    ? [...(hostListed.get(file) ?? [...byProperty.values()].flat())].filter(
        (n) => kept(file, n) && !(`${file}::${n}` in measured)
      )
    : []
)
console.log(
  `wall ${Math.round((Date.now() - started) / 1000)}s; ${outcomes.size - failing.length} files passed, ${failing.length} failed, ${missing.length} without results; ${unrun.length} listed tests not run`
)
for (const [file, o] of failing)
  console.log(`  failed: ${file} (${o.failed} of ${o.passed + o.failed})`)
for (const file of missing) console.log(`  no results: ${file}`)
process.exit(failing.length || missing.length ? 1 : 0)
