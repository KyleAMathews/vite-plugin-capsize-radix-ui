/**
 * The two native-input receivers obey the adopted receiving-browser-identity
 * law at their actual beforeAll callbacks. A setup-only Vite projection keeps
 * the callbacks and acquisition path while omitting unrelated property bodies.
 * Controlled fixture builds and Playwright launchers require no installed
 * browser. The model interprets requests independently of the shared helper.
 * Exact paths (POSIX and Windows), supported products, bundle omission,
 * unrelated paths and invalid/conflicting requests distinguish the routes.
 * Fixture code, assigned handle and cleanup establish a completed setup handoff;
 * real browser identity, availability, geometry and paint are received separately.
 */
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { vi } from "vitest"
type ReceivingSetup = {
  setup(): Promise<void>
  cleanup(): Promise<void>
  state(): { browser?: unknown; script?: string }
}
const inputFramePath = `./input-frame.oracle.test.ts?receiving-setup`
const decoratedInputPath = `./decorated-input.oracle.test.ts?receiving-setup`
const inputFrame = (await import(inputFramePath))
  .receivingSetup as ReceivingSetup
const decoratedInput = (await import(decoratedInputPath))
  .receivingSetup as ReceivingSetup

const controlled = vi.hoisted(() => ({
  launches: [] as { engine: string; options: Record<string, unknown> }[],
  builds: [] as unknown[],
  handles: [] as unknown[],
  closed: [] as unknown[],
}))
// The setup oracle controls the nested build. Source projection is a build
// collaborator here; actual source/runtime fidelity has real-browser receiving.
vi.mock(`./browser-input-source`, () => ({
  browserInputSource: () => ({ name: `controlled-native-input-source` }),
  inputSourceReceipt: { route: `controlled-source-collaborator` },
  writeInputEvidence: () => undefined,
}))
vi.mock(`vite`, () => ({
  build: async (options: unknown) => {
    controlled.builds.push(options)
    return {
      output: [
        { type: `asset`, fileName: `fixture.css`, source: `` },
        { type: `chunk`, code: `fixture-first` },
        { type: `chunk`, code: `fixture-second` },
      ],
    }
  },
}))
vi.mock(`playwright`, () =>
  Object.fromEntries(
    [`chromium`, `firefox`, `webkit`].map((engine) => [
      engine,
      {
        launch: async (options: Record<string, unknown>) => {
          controlled.launches.push({ engine, options })
          const handle = { close: async () => controlled.closed.push(handle) }
          controlled.handles.push(handle)
          return handle
        },
      },
    ])
  )
)

const requests: Record<string, string>[] = [
  {},
  ...[`chromium`, `firefox`, `webkit`].flatMap((engine) => {
    const key =
      engine === `chromium` ? `CHROME_PATH` : `${engine.toUpperCase()}_PATH`
    return [
      { ORACLE_BROWSER: engine },
      { ORACLE_BROWSER: engine, [key]: `/requested/${engine}` },
      { ORACLE_BROWSER: engine, [key]: `C:\\Requested Browser\\${engine}.exe` },
    ]
  }),
  ...[`chrome`, `msedge`, `unknown`].map((channel) => ({
    ORACLE_BROWSER: `chromium`,
    ORACLE_BROWSER_CHANNEL: channel,
  })),
  {
    ORACLE_BROWSER: `chromium`,
    CHROME_PATH: `/requested/chrome`,
    ORACLE_BROWSER_CHANNEL: `chrome`,
  },
  { ORACLE_BROWSER: `firefox`, ORACLE_BROWSER_CHANNEL: `chrome` },
  { ORACLE_BROWSER: `webkit`, ORACLE_BROWSER_CHANNEL: `msedge` },
  { ORACLE_BROWSER: `invalid` },
  { ORACLE_BROWSER: `chromium`, FIREFOX_PATH: `/foreign/firefox` },
  { ORACLE_BROWSER: `firefox`, WEBKIT_PATH: `/foreign/webkit` },
  { ORACLE_BROWSER: `webkit`, CHROME_PATH: `/foreign/chrome` },
]
const histories = [`input-frame`, `decorated-input`].flatMap((caller) =>
  requests.map((env) => ({ caller, env }))
)
type History = (typeof histories)[number]
function expected({ env }: History) {
  const engine = env.ORACLE_BROWSER ?? `chromium`
  const file =
    env[
      engine === `chromium` ? `CHROME_PATH` : `${engine.toUpperCase()}_PATH`
    ] ?? ``
  const channel = env.ORACLE_BROWSER_CHANNEL ?? ``
  return [`chromium`, `firefox`, `webkit`].includes(engine) &&
    (!channel ||
      (engine === `chromium` && [`chrome`, `msedge`].includes(channel))) &&
    !(file && channel)
    ? { engine, file, channel }
    : null
}
type Reading = {
  error?: string
  cleanupError?: string
  calls: typeof controlled.launches
  builds: number
  script?: string
  assigned: boolean
  closed: boolean
}
oracleProperty({
  id: `input-receiving-browser-identity`,
  owns: [
    `oracles/input-frame.oracle.test.ts#acquireBrowser`,
    `oracles/decorated-input.oracle.test.ts#acquireBrowser`,
  ],
  law: {
    statement: `For every receiving request, keep the exact engine and supplied executable/product, select the pinned bundle on omission, and reject invalid/conflicting selections.`,
    authority: `docs/cross-os-testing.md: Same laws, recorded premises; adopted receiving-browser-identity law.`,
    limits: `Two native-input beforeAll callbacks; finite request/path vocabulary at controlled Playwright handoff. Actual browser version, availability, geometry and paint are independently received. Rejection payloads are unspecified.`,
  },
  histories: {
    enumerated: histories,
    states: [
      `input-frame`,
      `decorated-input`,
      `bundle`,
      `path`,
      `windows-path`,
      `channel`,
      `invalid`,
      `foreign-path`,
    ],
  },
  reached: (h) => [
    h.caller,
    expected(h)
      ? expected(h)?.file
        ? `path`
        : expected(h)?.channel
          ? `channel`
          : `bundle`
      : `invalid`,
    ...(Object.values(h.env).some((value) => value.startsWith(`C:`))
      ? [`windows-path`]
      : []),
    ...(Object.values(h.env).some((value) => value.startsWith(`/foreign/`))
      ? [`foreign-path`]
      : []),
  ],
  model: expected,
  driver: async (h, observe) => {
    const receiver = h.caller === `input-frame` ? inputFrame : decoratedInput
    const keys = [
      `ORACLE_BROWSER`,
      `ORACLE_BROWSER_CHANNEL`,
      `CHROME_PATH`,
      `FIREFOX_PATH`,
      `WEBKIT_PATH`,
    ]
    const saved = Object.fromEntries(keys.map((key) => [key, process.env[key]]))
    for (const values of Object.values(controlled)) values.length = 0
    const reading: Reading = {
      calls: [],
      builds: 0,
      assigned: false,
      closed: false,
    }
    try {
      for (const key of keys) {
        if (h.env[key] === undefined) delete process.env[key]
        else process.env[key] = h.env[key]
      }
      try {
        await receiver.setup()
      } catch (error) {
        reading.error = String(error)
      }
      const state = receiver.state()
      reading.script = state.script
      reading.calls = [...controlled.launches]
      reading.builds = controlled.builds.length
      reading.assigned =
        state.browser === controlled.handles[0] &&
        controlled.handles.length === 1
      try {
        await receiver.cleanup()
      } catch (error) {
        reading.cleanupError = String(error)
      }
      reading.closed =
        controlled.closed.length === 1 && controlled.closed[0] === state.browser
    } finally {
      for (const key of keys) {
        if (saved[key] === undefined) delete process.env[key]
        else process.env[key] = saved[key]
      }
    }
    observe(`handoff`, reading)
  },
  check: (_h, trace, model) => {
    const reading = trace[0]?.value as Reading
    const fail = () =>
      violation(`handoff`, JSON.stringify(reading), `browser identity`)
    if (
      reading.builds !== 1 ||
      reading.script !== `fixture-first\nfixture-second` ||
      reading.cleanupError
    )
      return fail()
    if (!model)
      return reading.error &&
        reading.calls.length === 0 &&
        !reading.assigned &&
        !reading.closed
        ? pass
        : fail()
    const call = reading.calls[0]
    return !reading.error &&
      reading.calls.length === 1 &&
      call.engine === model.engine &&
      call.options.headless === true &&
      (call.options.executablePath ?? ``) === model.file &&
      (call.options.channel ?? ``) === model.channel &&
      JSON.stringify(call.options.firefoxUserPrefs) ===
        JSON.stringify(
          model.engine === `firefox` ? { "ui.caretBlinkTime": 0 } : undefined
        ) &&
      reading.assigned &&
      reading.closed
      ? pass
      : fail()
  },
  calibrations: [
    {
      name: `substitute explicit executable`,
      law: `browser identity`,
      history: { enumerated: 2 },
      corrupt: (trace) =>
        trace.map((entry) => ({
          ...entry,
          value: {
            ...(entry.value as Reading),
            calls: [
              {
                engine: `chromium`,
                options: { headless: true, executablePath: `/other/chrome` },
              },
            ],
          },
        })),
    },
    {
      name: `accept conflicting product`,
      law: `browser identity`,
      history: { enumerated: 13 },
      corrupt: (trace) =>
        trace.map((entry) => ({
          ...entry,
          value: {
            ...(entry.value as Reading),
            error: undefined,
            calls: [{ engine: `chromium`, options: { headless: true } }],
            assigned: true,
            closed: true,
          },
        })),
    },
  ],
})
