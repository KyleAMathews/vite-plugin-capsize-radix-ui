/**
 * The portable receiver preserves completed child evidence and certifies only
 * the selected source fault on a clean, complete framework result. This owns
 * readSelectedReceivingResult and portable-platform's result handoff at the written platform.json checkpoint.
 *
 * ```sh
 * node oracles/portable-platform.cjs --engine chromium --out /new/receipt --run
 * # → retained exit/signal and original diagnostics even when results.json is absent
 * # → selected-spacing success only for the exact selected fault/source and a passing baseline
 * ```
 * A worker can write error.log and exit before results.json exists. Reading JSON
 * first loses the original diagnostic behind a second file error. A different
 * killed fault cannot certify the requested source, even with a passing baseline.
 * For every completed child, preserve its exit/signal and diagnostic text;
 * certify the selected law exactly when its complete result has a nonempty
 * passing baseline, the selected source fault killed, no provisional or
 * nondeterministic evidence and a clean exit. Otherwise retain failed/unverified.
 * docs/cross-os-testing.md requires the same laws and recorded source premises;
 * the selected portable CLI contract identifies the spacing fault and source.
 *
 * The pure model interprets supplied child plans. A real controlled Node child
 * writes files and exits/signals. A labeled acquisition collaborator bypasses
 * browsers only for this result-boundary oracle; no typography or paint is
 * simulated. The actual CLI writes its normal receipt. Histories vary missing,
 * truncated and malformed files, exact fault/source identity, baseline, flags,
 * exit, signal and diagnostics. A separate typed reader-input witness supplies
 * code0 plus SIGTERM; this is an intentionally contradictory collaborator input,
 * never a claimed Node close event. Retained baseline/fault payloads and secondary
 * error presence are checked in both the reader and written receipt. Nearby
 * passing envelopes prevent unconditional rejection. Cleanup errors propagate. This does not certify browser acquisition,
 * external build mutation transport or arbitrary filesystem-permission failures.
 */
import { readSelectedReceivingResult } from "./receiving-result"
import fc from "fast-check"
import { mkdtemp, readFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { spawn } from "node:child_process"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"

const shapes = [
  `complete`,
  `empty-baseline`,
  `empty-results`,
  `null-baseline`,
  `missing-baseline`,
  `null-baseline-row`,
  `string-passed`,
  `fractional-passed`,
  `negative-passed`,
  `missing-passed`,
  `string-failed`,
  `fractional-failed`,
  `negative-failed`,
  `missing-failed`,
  `null-fault`,
  `missing-id`,
  `missing-outcome`,
  `missing-nondeterministic`,
  `missing-provisional`,
  `string-provisional`,
] as const
const arbitrary = fc.record({
  shape: fc.constantFrom(...shapes),
  packet: fc.constantFrom(`valid`, `missing`, `truncated`, `internal`, `null`),
  baseline: fc.constantFrom(`passed`, `empty`, `failed`),
  fault: fc.constantFrom(
    `selected`,
    `wrong-id`,
    `wrong-source`,
    `missing-source`,
    `duplicate`,
    `survived`
  ),
  log: fc.boolean(),
  marker: fc.integer({ min: 0, max: 1000000 }),
  provisional: fc.boolean(),
  nondeterministic: fc.boolean(),
  exit: fc.constantFrom(0, 3),
  signal: fc.boolean(),
  readerConflict: fc.boolean(),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
const witness = (h: H): H => ({
  ...h,
  packet: `valid`,
  shape: `complete`,
  baseline: `passed`,
  fault: `selected`,
  log: true,
  provisional: false,
  nondeterministic: false,
  exit: 0,
  signal: false,
  readerConflict: false,
})
const cases: { name: string; patch: Partial<H> }[] = [
  ...shapes
    .filter((shape) => shape !== `complete`)
    .map((shape) => ({ name: `shape ${shape}`, patch: { shape } })),
  { name: `valid selected evidence`, patch: {} },
  { name: `missing result`, patch: { packet: `missing`, exit: 3 } },
  { name: `truncated result`, patch: { packet: `truncated`, exit: 3 } },
  { name: `internal error packet`, patch: { packet: `internal`, exit: 3 } },
  { name: `null packet`, patch: { packet: `null` } },
  ...(
    [
      `wrong-id`,
      `wrong-source`,
      `missing-source`,
      `duplicate`,
      `survived`,
    ] as const
  ).map((fault) => ({ name: fault, patch: { fault } })),
  ...([`empty`, `failed`] as const).map((baseline) => ({
    name: `${baseline} baseline`,
    patch: { baseline },
  })),
  { name: `provisional`, patch: { provisional: true } },
  { name: `nondeterministic`, patch: { nondeterministic: true } },
  { name: `nonzero exit`, patch: { exit: 3 } },
  { name: `signalled child`, patch: { signal: true } },
  { name: `no diagnostic file`, patch: { log: false } },
  { name: `contradictory reader signal`, patch: { readerConflict: true } },
]
const repo = fileURLToPath(new URL(`..`, import.meta.url))
async function driver(
  h: H,
  observe: (checkpoint: string, value: unknown) => void
) {
  const directory = await mkdtemp(path.join(tmpdir(), `typography-result-`))
  try {
    const out = path.join(directory, `receipt`)
    const exit = await new Promise<{
      code: number | null
      signal: string | null
    }>((resolve, reject) => {
      const child = spawn(
        process.execPath,
        [
          `--require`,
          path.join(repo, `oracles/fixtures/receiving-result/preload.cjs`),
          path.join(repo, `oracles/portable-platform.cjs`),
          `--engine`,
          `chromium`,
          `--executable`,
          process.execPath,
          `--out`,
          out,
          `--run`,
        ],
        {
          cwd: repo,
          env: {
            ...process.env,
            ORACLE_BROWSER_CHANNEL: ``,
            RECEIVING_RESULT_PLAN: JSON.stringify(h),
          },
          stdio: [`ignore`, `pipe`, `pipe`],
        }
      )
      let diagnostic = ``
      child.stdout.on(`data`, (chunk) => {
        diagnostic += chunk
      })
      child.stderr.on(`data`, (chunk) => {
        diagnostic += chunk
      })
      child.once(`error`, reject)
      child.once(`close`, (code, signal) =>
        diagnostic.includes(`platform.json`)
          ? resolve({ code, signal })
          : reject(Error(`Receiving CLI failed before receipt: ${diagnostic}`))
      )
    })
    let direct: unknown
    try {
      direct = readSelectedReceivingResult(
        path.join(out, `oracle`),
        {
          id: `authored:portable-spacing-freeze`,
          source: `src/typography/integration-spacing.ts`,
        },
        h.readerConflict
          ? { code: 0, signal: `SIGTERM` }
          : {
              code: h.signal ? null : h.exit,
              signal: h.signal ? `SIGTERM` : null,
            }
      )
    } catch (error) {
      direct = { error: String(error) }
    }
    const record = JSON.parse(
      await readFile(path.join(out, `platform.json`), `utf8`)
    )
    // The result law leaves receipt timestamps, scratch paths and acquisition
    // metadata free. Observe its actual status, envelope and diagnostics only.
    const summary = (value: unknown) => {
      if (!value || typeof value !== `object`) return value
      const r = value as Record<string, unknown>
      return {
        status: r.status,
        exit: r.exit,
        frameworkError: r.frameworkError,
        baseline: r.baseline,
        faults: r.faults,
        resultErrorPresent: typeof r.resultError === `string`,
        error: r.error,
      }
    }
    observe(`completed child`, {
      direct: summary(direct),
      exit,
      record: { status: record.status, receiving: summary(record.receiving) },
    })
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}
interface O {
  direct: ReturnType<typeof readSelectedReceivingResult> & {
    resultErrorPresent: boolean
  }
  exit: { code: number | null; signal: string | null }
  record: {
    status: string
    receiving?: ReturnType<typeof readSelectedReceivingResult> & {
      resultErrorPresent: boolean
    }
  }
}
oracleProperty({
  id: `portable-completed-child-evidence`,
  owns: [`oracles/receiving-result.ts#readSelectedReceivingResult`],
  law: {
    statement: `For every completed receiving child, retain exit/signal and original diagnostic text; certify only complete clean evidence with a nonempty passing baseline and the exact selected source fault killed.`,
    authority: `docs/cross-os-testing.md: same laws, recorded premises and exact source identity; portable-platform selected-spacing contract. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-24: repair failure/build foundations before portability and CSS reduction.`,
    limits: `Controlled actual Node child envelopes and real receipt files; browser acquisition is a labeled collaborator. No typography/paint verdict or arbitrary filesystem-permission/process-tree certificate.`,
  },
  histories: {
    arbitrary,
    runs: 10,
    fixedSeeds: [20261124],
    bases: 1,
    states: cases.map((c) => c.name),
    constructed: cases.map(({ name, patch }) => ({
      name,
      enters: [name],
      build: (h: H): H => ({ ...witness(h), ...patch }),
    })),
  },
  reached: (h: H) =>
    cases
      .filter((c) =>
        Object.entries({ ...witness(h), ...c.patch }).every(
          ([key, value]) => h[key as keyof H] === value
        )
      )
      .map((c) => c.name),
  model: (h: H) => {
    const complete =
      h.packet === `valid` &&
      [`complete`, `empty-baseline`, `empty-results`].includes(h.shape) &&
      (h.shape === `empty-results` || h.fault !== `missing-source`)
    const passes =
      complete &&
      h.shape === `complete` &&
      h.baseline === `passed` &&
      h.fault === `selected` &&
      !h.provisional &&
      !h.nondeterministic &&
      h.exit === 0 &&
      !h.signal
    const fault = {
      id:
        h.fault === `wrong-id`
          ? `authored:other`
          : `authored:portable-spacing-freeze`,
      source:
        h.fault === `wrong-source`
          ? `src/other.ts`
          : `src/typography/integration-spacing.ts`,
      outcome: h.fault === `survived` ? `survived` : `killed`,
    }
    return {
      passes,
      readerPasses: passes && !h.readerConflict,
      diagnostic: h.log ? `original worker failure\n${h.marker}\n` : undefined,
      child: {
        code: h.signal ? null : h.exit,
        signal: h.signal ? `SIGTERM` : null,
      },
      readerChild: h.readerConflict
        ? { code: 0, signal: `SIGTERM` }
        : {
            code: h.signal ? null : h.exit,
            signal: h.signal ? `SIGTERM` : null,
          },
      baseline: complete
        ? h.shape === `empty-baseline`
          ? []
          : [
              {
                file: `oracles/integration.oracle.test.ts`,
                passed: h.baseline === `empty` ? 0 : 3,
                failed: h.baseline === `failed` ? 1 : 0,
              },
            ]
        : undefined,
      faults: complete
        ? h.shape === `empty-results`
          ? []
          : h.fault === `duplicate`
            ? [fault, { ...fault }]
            : [fault]
        : undefined,
      resultErrorPresent: !complete,
    }
  },
  driver,
  check: (_h, trace, m) => {
    const o = trace[0]?.value as O | undefined
    const fail = (why: string) =>
      violation(`completed child`, why, `completed child evidence`)
    if (!o?.record?.receiving) return fail(`completed child receipt missing`)
    if (
      !o.direct ||
      o.direct.status !==
        (m.readerPasses
          ? `passed-selected-spacing-law`
          : `failed-or-unverified`) ||
      o.direct.frameworkError !== m.diagnostic ||
      JSON.stringify(o.direct.exit) !== JSON.stringify(m.readerChild)
    )
      return fail(`direct result-reader evidence differs`)
    if (
      o.record.receiving.status !==
      (m.passes ? `passed-selected-spacing-law` : `failed-or-unverified`)
    )
      return fail(`nested receiving status contradicts verdict`)
    for (const observed of [o.direct, o.record.receiving]) {
      if (
        JSON.stringify(observed.baseline) !== JSON.stringify(m.baseline) ||
        JSON.stringify(observed.faults) !== JSON.stringify(m.faults)
      )
        return fail(`completed evidence payload changed`)
      if (observed.resultErrorPresent !== m.resultErrorPresent)
        return fail(`incomplete-result diagnostic lost`)
    }
    if (o.record.receiving.frameworkError !== m.diagnostic)
      return fail(`original child diagnostic lost`)
    if (JSON.stringify(o.record.receiving.exit) !== JSON.stringify(m.child))
      return fail(`child exit/signal lost`)
    if (
      o.record.status !==
      (m.passes ? `passed-selected-spacing-law` : `failed-or-unverified`)
    )
      return fail(`wrong selected receiving verdict`)
    if (o.exit.signal || o.exit.code !== (m.passes ? 0 : 1))
      return fail(`CLI exit contradicts receiving verdict`)
    return pass
  },
  calibrations: [
    ...[`baseline`, `faults`].map((field) => ({
      name: `retained ${field} lost`,
      law: `completed child evidence`,
      history: { constructed: `valid selected evidence` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => {
          const o = item.value as O
          return {
            ...item,
            value: { ...o, direct: { ...o.direct, [field]: [] } },
          }
        }),
    })),
    {
      name: `malformed-result diagnostic lost`,
      law: `completed child evidence`,
      history: { constructed: `truncated result` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => {
          const o = item.value as O
          return {
            ...item,
            value: { ...o, direct: { ...o.direct, resultErrorPresent: false } },
          }
        }),
    },
    {
      name: `lost diagnostic`,
      law: `completed child evidence`,
      history: { constructed: `valid selected evidence` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => {
          const o = item.value as O
          return {
            ...item,
            value: {
              ...o,
              record: {
                ...o.record,
                receiving: { ...o.record.receiving, frameworkError: undefined },
              },
            },
          }
        }),
    },
    {
      name: `different killed fault accepted`,
      law: `completed child evidence`,
      history: { constructed: `wrong-id` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => {
          const o = item.value as O
          return {
            ...item,
            value: {
              ...o,
              exit: { code: 0, signal: null },
              record: { ...o.record, status: `passed-selected-spacing-law` },
            },
          }
        }),
    },
  ],
})
