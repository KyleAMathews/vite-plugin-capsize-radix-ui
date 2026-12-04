// Plan the Windows oracle jobs: which browsers, which files, and how each
// browser's selection splits into jobs. Used by .github/workflows/oracles-windows.yml.
//
//   EVENT_NAME=push COMMIT_MESSAGE='... [windows-oracles browser=chrome tests=...]' \
//     node scripts/windows-matrix.mjs
//   EVENT_NAME=workflow_dispatch INPUT_FILES=integration.oracle node scripts/windows-matrix.mjs
//
// Writes `run`, `matrix` (a JSON object with `include`) and `summary` to
// $GITHUB_OUTPUT when set, and a job table to $GITHUB_STEP_SUMMARY. Otherwise it
// prints the plan as JSON. Exits 1 on a bad option.
//
// Options, from a `[windows-oracles ...]` tag in the head commit message (a
// dispatch takes the same names as inputs):
//   browser=chrome,msedge,firefox   default all three
//   files=a,b                       substrings of oracle paths; `all` for every file;
//                                   default font-loading,geometry.oracle,
//                                   integration.oracle,css-lowering.oracle
//   tests=REGEX                     JavaScript regex over full test names (vitest -t
//                                   semantics); ends at the first `]` in the tag
//   shards=N                        jobs per browser (default 6)
// A plain [windows-oracles] is the default selection, balanced by duration.
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL(`../`, import.meta.url))

export const BROWSERS = [`chrome`, `msedge`, `firefox`]
export const DEFAULT_FILES = [
  `font-loading`,
  `geometry.oracle`,
  `integration.oracle`,
  `css-lowering.oracle`,
]
export const DEFAULT_SHARDS = 6
const TAG = `[windows-oracles`
const KEYS = [`browser`, `files`, `tests`, `shards`]
// Chromium-only suites: run in the Chrome lane alone (as before).
const CHROME_ONLY = /partial-font-refresh|prepared-input-refresh/
const sum = (xs) => xs.reduce((a, b) => a + b, 0)

// The options of the first tag in a commit message, or undefined without one.
export function parseTag(message) {
  const start = message.indexOf(TAG)
  if (start < 0) return undefined
  const rest = message.slice(start + TAG.length)
  const close = rest.indexOf(`]`)
  if (close < 0) throw new Error(`${TAG} has no closing ]`)
  const body = rest.slice(0, close)
  if (body && !/^\s/.test(body))
    throw new Error(`${TAG} must be followed by a space or ]`)
  if (/[\r\n]/.test(body)) throw new Error(`${TAG} options must be on one line`)
  const found = [
    ...body.matchAll(new RegExp(`(?:^|\\s)(${KEYS.join(`|`)})=`, `g`)),
  ]
  const leftover = body.slice(0, found[0]?.index ?? body.length).trim()
  if (leftover) throw new Error(`unknown text in ${TAG}: ${leftover}`)
  const options = {}
  found.forEach((m, i) => {
    const end = i + 1 < found.length ? found[i + 1].index : body.length
    options[m[1]] = body.slice(m.index + m[0].length, end).trim()
  })
  return options
}

// Oracle files for a browser, as the workflow has always listed them.
export function listFiles(browser) {
  const dir = (d, pattern) =>
    fs.existsSync(path.join(root, d))
      ? fs
          .readdirSync(path.join(root, d))
          .filter((f) => pattern.test(f))
          .map((f) => `${d}/${f}`)
      : []
  return [
    ...dir(`oracles`, /\.oracle\.test\.(ts|tsx|mjs)$/),
    ...dir(`tests`, /\.test\.ts$/),
  ]
    .filter((f) => !CHROME_ONLY.test(f) || browser === `chrome`)
    .sort()
}

// Validates the selection. Returns { browsers, files: filter-or-null, tests, shards }.
export function normalize(
  { browser, files, tests, shards },
  listAll = listFiles
) {
  const browsers = browser
    ? browser
        .split(`,`)
        .map((s) => s.trim())
        .filter(Boolean)
    : BROWSERS
  for (const b of browsers)
    if (!BROWSERS.includes(b))
      throw new Error(`browser ${b} is not one of ${BROWSERS.join(`, `)}`)
  const wanted = files
    ? files
        .split(`,`)
        .map((s) => s.trim())
        .filter(Boolean)
    : DEFAULT_FILES
  if (tests !== undefined && tests.trim()) {
    try {
      new RegExp(tests)
    } catch (error) {
      throw new Error(`tests is not a valid regex: ${error.message}`)
    }
  }
  if (tests && /[\r\n]/.test(tests)) throw new Error(`tests must be one line`)
  const count =
    shards === undefined || shards === `` ? DEFAULT_SHARDS : Number(shards)
  if (!Number.isInteger(count) || count < 1 || count > 32)
    throw new Error(`shards must be an integer from 1 to 32`)
  // Chrome's list is the superset of every browser's.
  const every = listAll(`chrome`)
  for (const w of wanted)
    if (w !== `all` && !every.some((f) => f.includes(w)))
      throw new Error(`files ${w} matches no oracle file`)
  return {
    browsers: [...new Set(browsers)],
    wanted: wanted.includes(`all`) ? undefined : wanted,
    tests: tests && tests.trim() ? tests.trim() : undefined,
    shards: count,
  }
}

// Seconds per file and per property, from the committed Windows summary.
export function readDurations(file = `oracles/windows-durations.json`) {
  const raw = fs.existsSync(path.join(root, file))
    ? JSON.parse(fs.readFileSync(path.join(root, file), `utf8`))
    : {}
  const totals = new Map()
  const properties = new Map()
  for (const [key, seconds] of Object.entries(raw)) {
    const i = key.indexOf(`::`)
    if (i < 0) totals.set(key, seconds)
    else {
      const file = key.slice(0, i)
      if (!properties.has(file)) properties.set(file, new Map())
      properties.get(file).set(key.slice(i + 2), seconds)
    }
  }
  return { totals, properties }
}

// Scheduling units for a browser's files. A file bigger than an even share of
// the browser's work splits into its properties, so no one job holds it all.
// A test filter applies inside each job, so it does not stop the split.
export function units(files, durations, shards) {
  const estimate = (file) => {
    if (durations.totals.has(file)) return durations.totals.get(file)
    const props = durations.properties.get(file)
    return props ? sum([...props.values()]) : undefined
  }
  const known = files.map(estimate).filter((x) => x !== undefined)
  const median = known.length
    ? known.sort((a, b) => a - b)[known.length >> 1]
    : 60
  const sizes = new Map(files.map((f) => [f, estimate(f) ?? median]))
  const share = sum([...sizes.values()]) / shards
  const out = []
  for (const file of files) {
    const props = durations.properties.get(file)
    if (props && props.size > 1 && sizes.get(file) > share) {
      for (const [prop, seconds] of props)
        out.push({ file, prop, est: seconds })
    } else out.push({ file, prop: null, est: sizes.get(file) })
  }
  return out
}

// Greedy longest-first into at most `shards` bins, least-loaded bin first.
export function pack(list, shards) {
  const sorted = [...list].sort(
    (a, b) =>
      b.est - a.est || `${a.file}${a.prop}`.localeCompare(`${b.file}${b.prop}`)
  )
  const bins = Array.from({ length: Math.min(shards, sorted.length) }, () => ({
    work: 0,
    units: [],
  }))
  for (const u of sorted) {
    const bin = bins.reduce((m, b) => (b.work < m.work ? b : m))
    bin.units.push(u)
    bin.work += u.est
  }
  return bins
}

// The run-oracles selection for one job (see --select there): a whole file is
// null, or its test regex when filtered; split properties are { properties, tests }.
export function selectionOf(bin, tests) {
  const byFile = new Map()
  for (const u of bin.units)
    byFile.set(u.file, [...(byFile.get(u.file) ?? []), u])
  return Object.fromEntries(
    [...byFile].map(([file, list]) => [
      file,
      list.some((u) => u.prop === null)
        ? (tests ?? null)
        : {
            properties: list.map((u) => u.prop),
            ...(tests ? { tests } : {}),
          },
    ])
  )
}

// The job list for a normalized selection.
export function plan(selection, durations = readDurations(), list = listFiles) {
  const jobs = []
  for (const browser of selection.browsers) {
    const files = list(browser).filter(
      (f) => !selection.wanted || selection.wanted.some((w) => f.includes(w))
    )
    if (!files.length) continue
    const bins = pack(
      units(files, durations, selection.shards),
      selection.shards
    )
    bins.forEach((bin, index) =>
      jobs.push({
        name: `${browser}-${index}`,
        browser,
        work: Math.round(bin.work),
        selection: selectionOf(bin, selection.tests),
      })
    )
  }
  return jobs
}

const sameSet = (a, b) =>
  !!a && a.length === b.length && b.every((x) => a.includes(x))

function fromEnv(env) {
  if (env.EVENT_NAME === `workflow_dispatch`)
    return {
      source: `dispatch inputs`,
      options: {
        browser: env.INPUT_BROWSERS,
        files: env.INPUT_FILES,
        tests: env.INPUT_TESTS,
        shards: env.INPUT_SHARDS,
      },
    }
  const options = parseTag(env.COMMIT_MESSAGE ?? ``)
  if (options === undefined) return undefined
  return { source: `commit tag`, options }
}

function main() {
  const request = fromEnv(process.env)
  if (!request) {
    emit({
      run: false,
      matrix: { include: [] },
      summary: `no [windows-oracles] tag`,
    })
    return
  }
  const selection = normalize({
    browser: request.options.browser,
    files: request.options.files,
    tests: request.options.tests,
    shards: request.options.shards,
  })
  const jobs = plan(selection)
  if (!jobs.length) throw new Error(`the selection has no oracle files`)
  const defaultFiles =
    !request.options.files ||
    selection.wanted === undefined ||
    sameSet(selection.wanted, DEFAULT_FILES)
  const mode =
    selection.tests !== undefined
      ? `targeted by test name`
      : defaultFiles
        ? `full`
        : `targeted by file`
  const summary = `${request.source}: ${mode}; ${jobs.length} jobs (${selection.browsers.join(`, `)}, ${selection.shards} per browser)`
  const matrix = {
    include: jobs.map((j) => ({
      name: j.name,
      browser: j.browser,
      work: j.work,
      selection: JSON.stringify(j.selection),
    })),
  }
  emit({ run: true, matrix, summary, jobs })
}

function emit({ run, matrix, summary, jobs }) {
  const lines = [
    `run=${run}`,
    `matrix=${JSON.stringify(matrix)}`,
    `summary=${summary}`,
  ]
  if (process.env.GITHUB_OUTPUT)
    fs.appendFileSync(process.env.GITHUB_OUTPUT, lines.join(`\n`) + `\n`)
  if (process.env.GITHUB_STEP_SUMMARY && jobs) {
    const rows = jobs.map(
      (j) =>
        `| ${j.name} | ${Object.keys(j.selection).join(`<br>`)} | ${j.work}s | ~${Math.round(j.work / 2 / 60)} min |`
    )
    fs.appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      [
        `## Windows oracle jobs`,
        ``,
        summary,
        ``,
        `| job | files | work (est., s) | est. wall (2 shards) |`,
        `| --- | --- | --- | --- |`,
        ...rows,
        ``,
      ].join(`\n`)
    )
  }
  if (!process.env.GITHUB_OUTPUT)
    console.log(JSON.stringify({ run, summary, ...matrix }, null, 2))
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    main()
  } catch (error) {
    console.error(`windows-matrix: ${error.message}`)
    process.exit(1)
  }
}
