/**
 * Receiving acquisition keeps the requested browser identity across operating
 * systems. This owns receivingBrowserChoice and launchReceivingBrowser at the
 * options and controlled launch handoff: explicit path/product is retained,
 * otherwise the pinned bundle is selected. Invalid/conflicting requests fail.
 * Firefox's moz-firefox selector chooses BiDi and accepts an exact executable;
 * Chromium's chrome/msedge selectors choose products and conflict with a path.
 *
 * ```ts
 * receivingBrowserChoice('firefox', {FIREFOX_PATH:'/test/firefox'}) // → Firefox at that exact executable
 * receivingBrowserChoice('chromium', {ORACLE_BROWSER_CHANNEL:'msedge'}) // → Microsoft Edge
 * receivingBrowserChoice('webkit', {}) // → pinned Playwright WebKit
 * receivingBrowserChoice('firefox', {ORACLE_BROWSER_CHANNEL:'moz-firefox', FIREFOX_PATH:'/test/firefox'}) // → that Firefox through BiDi
 * ```
 * A missing Windows Chrome must not quietly select a different browser and
 * acquire a false product receipt. A stray Firefox path must not select it for
 * a Chromium history. These are acquisition identities, not rendering models.
 *
 * For every receiving request, the selected engine and explicit executable or
 * supported product match that request; invalid/conflicting requests fail.
 * docs/cross-os-testing.md: same laws, recorded premises; no silent substitution.
 * The receiving acquisition contract permits the stock Firefox BiDi selector
 * with an exact path (see docs/cross-os-testing.md). Omitting both selector and
 * executable means pinned acquisition.
 * The independent model interprets a small request language with disjoint
 * selected/foreign paths. Enumerated histories cross three engines, platform
 * path forms, omission/environment precedence, unrelated paths and product
 * requests. Controlled launchers observe one call, its options and returned
 * handle; they do not start browsers. Headless mode and a stationary Gecko caret
 * are sampling premises. Rejection payloads remain unspecified. Live probes
 * separately establish actual availability, versions and rendering.
 */
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { vi } from "vitest"
import {
  receivingBrowserChoice,
  launchReceivingBrowser,
} from "./browser-launch"

const launches = vi.hoisted(() => [] as { engine: string; options: unknown }[])
vi.mock(`playwright`, () =>
  Object.fromEntries(
    [`chromium`, `firefox`, `webkit`].map((engine) => [
      engine,
      {
        launch: async (options: unknown) => {
          launches.push({ engine, options })
          return { id: engine }
        },
      },
    ])
  )
)

const histories = [
  undefined,
  `chromium`,
  `firefox`,
  `webkit`,
  `invalid`,
].flatMap((requested) =>
  [undefined, `chromium`, `firefox`, `webkit`, `invalid`].flatMap(
    (environment) =>
      [``, `/test/browser`, `C:\\Program Files\\Browser\\app.exe`].flatMap(
        (file) =>
          [
            ``,
            `chrome`,
            `msedge`,
            `unknown`,
            `moz-firefox`,
            `moz-firefox-beta`,
            `moz-firefox-nightly`,
          ].flatMap((channel) =>
            [false, true].map((foreign) => ({
              requested,
              environment,
              file,
              channel,
              foreign,
            }))
          )
      )
  )
)
type H = (typeof histories)[number]
// This request-language table says whether a selector permits a path. Product
// selectors and BiDi are distinct; it does not infer support from production.
const selections: Record<string, Record<string, boolean>> = {
  chromium: { "": true, chrome: false, msedge: false },
  firefox: { "": true, "moz-firefox": true },
  webkit: { "": true },
}
function expected(h: H) {
  const engine = h.requested ?? h.environment ?? `chromium`
  const permitsPath = selections[engine]?.[h.channel]
  const valid = permitsPath !== undefined && (!h.file || permitsPath)
  return valid ? { engine, file: h.file, channel: h.channel } : null
}
type Reading = {
  choice?: ReturnType<typeof receivingBrowserChoice>
  error?: string
  handoff?: {
    calls: { engine: string; options: unknown }[]
    result?: { id?: string }
    error?: string
  }
}
const stockPathHistory = histories.findIndex(
  (h) =>
    h.requested === `firefox` &&
    h.environment === undefined &&
    h.file === `/test/browser` &&
    h.channel === `moz-firefox` &&
    !h.foreign
)
oracleProperty({
  id: `receiving-browser-identity`,
  owns: [
    `oracles/browser-launch.ts#receivingBrowserChoice`,
    `oracles/browser-launch.ts#launchReceivingBrowser`,
  ],
  law: {
    statement: `For every receiving request, keep the exact engine and supplied executable/product, select the pinned bundle on omission, and reject invalid/conflicting selections.`,
    authority: `docs/cross-os-testing.md: Same laws, recorded premises; explicit browser acquisition for cross-OS receiving. DOCS-PROPOSAL.md: stock Firefox BiDi selection contract.`,
    limits: `Finite request/path vocabulary; options and controlled Playwright launch handoff only. File availability, actual browser version and paint are independently received; rejection payloads are unspecified.`,
  },
  histories: {
    enumerated: histories,
    states: [
      `bundled`,
      `path`,
      `channel`,
      `invalid`,
      `foreign-path`,
      `windows-path`,
      `firefox-bidi`,
      `firefox-bidi-path`,
    ],
  },
  reached: (h) => [
    ...(expected(h)
      ? [h.file ? `path` : h.channel ? `channel` : `bundled`]
      : [`invalid`]),
    ...(h.foreign ? [`foreign-path`] : []),
    ...(h.file.startsWith(`C:`) ? [`windows-path`] : []),
    ...(expected(h)?.channel === `moz-firefox` ? [`firefox-bidi`] : []),
    ...(expected(h)?.channel === `moz-firefox` && h.file
      ? [`firefox-bidi-path`]
      : []),
  ],
  model: expected,
  driver: async (h, observe) => {
    const names = {
      chromium: `CHROME_PATH`,
      firefox: `FIREFOX_PATH`,
      webkit: `WEBKIT_PATH`,
    }
    const engine = h.requested ?? h.environment ?? `chromium`
    const selected = names[engine as keyof typeof names] ?? `INVALID_PATH`
    const env: Record<string, string> = h.foreign
      ? {
          CHROME_PATH: `/foreign/chrome`,
          FIREFOX_PATH: `/foreign/firefox`,
          WEBKIT_PATH: `/foreign/webkit`,
        }
      : {}
    delete env[selected]
    if (h.file) env[selected] = h.file
    if (h.channel) env.ORACLE_BROWSER_CHANNEL = h.channel
    if (h.environment) env.ORACLE_BROWSER = h.environment
    const reading: Reading = {}
    try {
      reading.choice = receivingBrowserChoice(h.requested, env)
    } catch (error) {
      reading.error = String(error)
    }
    launches.length = 0
    const keys = [
      `ORACLE_BROWSER`,
      `ORACLE_BROWSER_CHANNEL`,
      `CHROME_PATH`,
      `FIREFOX_PATH`,
      `WEBKIT_PATH`,
    ]
    const original = Object.fromEntries(
      keys.map((key) => [key, process.env[key]])
    )
    try {
      for (const key of keys) {
        if (env[key] === undefined) delete process.env[key]
        else process.env[key] = env[key]
      }
      try {
        const result = (await launchReceivingBrowser(
          h.requested
        )) as unknown as { id?: string }
        reading.handoff = { calls: [...launches], result }
      } catch (error) {
        reading.handoff = { calls: [...launches], error: String(error) }
      }
    } finally {
      for (const key of keys) {
        if (original[key] === undefined) delete process.env[key]
        else process.env[key] = original[key]
      }
    }
    observe(`choice`, reading)
  },
  check: (_h, trace, model) => {
    const a = trace[0]?.value as Reading
    const fail = () =>
      violation(`choice`, JSON.stringify(a), `browser identity`)
    if (!model)
      return a.error &&
        !a.choice &&
        a.handoff?.error &&
        a.handoff.calls.length === 0
        ? pass
        : fail()
    return !a.error &&
      !a.handoff?.error &&
      a.handoff?.calls.length === 1 &&
      a.handoff.calls[0].engine === model.engine &&
      a.handoff.result?.id === model.engine &&
      JSON.stringify(a.handoff.calls[0].options) ===
        JSON.stringify(a.choice?.options) &&
      a.choice?.engine === model.engine &&
      a.choice.options?.headless === true &&
      (a.choice.options?.executablePath ?? ``) === model.file &&
      (a.choice.options?.channel ?? ``) === model.channel &&
      JSON.stringify(a.choice.options?.firefoxUserPrefs) ===
        JSON.stringify(
          model.engine === `firefox` ? { "ui.caretBlinkTime": 0 } : undefined
        )
      ? pass
      : fail()
  },
  calibrations: [
    // Corrupt both checkpoints coherently: a handoff/choice consistency check
    // alone must not hide a wrong identity, transport or exact executable.
    {
      name: `silently substitute engine`,
      law: `browser identity`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: { choice: { engine: `firefox`, options: { headless: true } } },
        })),
    },
    {
      name: `substitute stock Firefox engine`,
      law: `browser identity`,
      history: { enumerated: stockPathHistory },
      corrupt: (trace) =>
        trace.map((t) => {
          const a = t.value as Reading
          return {
            ...t,
            value: {
              choice: { ...a.choice, engine: `chromium` },
              handoff: {
                calls: [{ engine: `chromium`, options: a.choice?.options }],
                result: { id: `chromium` },
              },
            },
          }
        }),
    },
    ...([`channel`, `executablePath`] as const).map((key) => ({
      name: `drop stock Firefox ${key}`,
      law: `browser identity`,
      history: { enumerated: stockPathHistory },
      corrupt: (trace: ReadonlyArray<Observation>) =>
        trace.map((t) => {
          const a = t.value as Reading
          const options = { ...a.choice?.options }
          delete options[key]
          return {
            ...t,
            value: {
              choice: { ...a.choice, options },
              handoff: {
                calls: [{ engine: `firefox`, options }],
                result: { id: `firefox` },
              },
            },
          }
        }),
    })),
  ],
})
