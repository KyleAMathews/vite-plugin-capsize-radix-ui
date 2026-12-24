/**
 * A lane schedules only files whose receiving engines include that lane.
 * The command's --env overrides the inherited environment, as it does for the
 * remote shards. Explicit file requests obey the same constraint as discovery.
 * The file list is a dry run: it must not launch tests or browsers.
 *
 * The independent model knows these two Chromium CDP receivers and one ordinary
 * oracle, not the runner's declarations. Other engine-specific files are
 * checked by their own receiving premises.
 */
import { spawnSync } from "node:child_process"
import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { oracleProperty, pass, violation } from "@tanstack/oracles"

const restricted = [
  `oracles/partial-font-refresh.oracle.test.ts`,
  `oracles/prepared-input-refresh.oracle.test.ts`,
]
const ordinary = `oracles/browser-launch.oracle.test.ts`
type History = {
  ambient?: string
  lane?: string
  selection: `discovered` | `explicit` | `select` | `only-restricted`
}
const histories: History[] = [
  { selection: `discovered` },
  { ambient: `firefox`, selection: `discovered` },
  { lane: `firefox`, selection: `discovered` },
  { lane: `webkit`, selection: `discovered` },
  { ambient: `firefox`, lane: `chromium`, selection: `explicit` },
  { ambient: `chromium`, lane: `firefox`, selection: `explicit` },
  { lane: `webkit`, selection: `explicit` },
  { lane: `chromium`, selection: `explicit` },
  { lane: `firefox`, selection: `select` },
  { lane: `chromium`, selection: `select` },
  { lane: `firefox`, selection: `only-restricted` },
]

oracleProperty({
  id: `oracle-runner-browser-lanes`,
  owns: [`scripts/run-oracles.mjs`],
  law: {
    statement: `A lane schedules its ordinary files and schedules Chromium-only receivers exactly when its effective browser is Chromium, for both discovered and explicitly selected files.`,
    authority: `The receiving premises in the oracle files and the lane environment supplied to scripts/run-oracles.mjs.`,
    limits: `Dry-run file inventory, Chromium, Firefox and WebKit; inherited and --env browser selection; two CDP-only receivers and one ordinary oracle.`,
  },
  histories: {
    enumerated: histories,
    states: [`chromium`, `firefox`, `webkit`],
  },
  label: (h) =>
    `${h.ambient ?? `default`}/${h.lane ?? `inherited`}/${h.selection}`,
  model: (h) => ({ engine: h.lane ?? h.ambient ?? `chromium` }),
  reached: (h) => [h.lane ?? h.ambient ?? `chromium`],
  driver: (h, observe) => {
    const env = { ...process.env }
    if (h.ambient) env.ORACLE_BROWSER = h.ambient
    else delete env.ORACLE_BROWSER
    const file = `oracles/.cache/runner-selection-${process.pid}.json`
    try {
      if (h.selection === `select`) {
        mkdirSync(`oracles/.cache`, { recursive: true })
        writeFileSync(
          file,
          JSON.stringify(
            Object.fromEntries([...restricted, ordinary].map((f) => [f, null]))
          )
        )
      }
      const result = spawnSync(
        process.execPath,
        [
          `scripts/run-oracles.mjs`,
          `--list-files`,
          ...(h.lane ? [`--env`, `ORACLE_BROWSER=${h.lane}`] : []),
          ...(h.selection === `explicit` ? [...restricted, ordinary] : []),
          ...(h.selection === `only-restricted` ? restricted : []),
          ...(h.selection === `select` ? [`--select`, file] : []),
        ],
        { encoding: `utf8`, env }
      )
      observe(`files`, {
        status: result.status,
        files: result.stdout.trim().split(`\n`).filter(Boolean),
      })
    } finally {
      if (h.selection === `select`) rmSync(file, { force: true })
    }
  },
  check: (h, trace, model) => {
    const o = trace[0]?.value as
      | { status: number | null; files: string[] }
      | undefined
    if (
      !o ||
      o.status !== 0 ||
      o.files.includes(ordinary) !== (h.selection !== `only-restricted`) ||
      restricted.some(
        (file) => o.files.includes(file) !== (model.engine === `chromium`)
      )
    )
      return violation(
        `files`,
        `unexpected lane file inventory: ${JSON.stringify(o)}`,
        `browser lane`
      )
    return pass
  },
  calibrations: [
    {
      name: `Chromium receiver in a Firefox lane`,
      law: `browser lane`,
      history: { enumerated: 2 },
      corrupt: (trace) =>
        trace.map((entry) => ({
          ...entry,
          value: {
            ...(entry.value as { files: string[] }),
            files: [
              ...(entry.value as { files: string[] }).files,
              restricted[0],
            ],
          },
        })),
    },
  ],
})
