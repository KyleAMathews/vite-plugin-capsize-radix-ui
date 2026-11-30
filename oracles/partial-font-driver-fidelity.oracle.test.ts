/**
 * Controlled early failures exercise the canonical font-driver
 * bodies before browser-page acquisition. The existing first-failure promise
 * requires independent receipt/close diagnostics to retain the primary cause.
 * No font, browser, HTTP server or surrogate mutation runtime is run here.
 *
 * receivePartialFont(history, observe) // → original setup failure survives later evidence/teardown errors
 *
 * The driver has two independent evidence destinations; failing the first
 * must not prevent attempting the second. Provider controls fail build or page
 * acquisition, then independently fail browser/bridge close and each writer.
 * Single errors may propagate directly; multiple errors retain the cause and
 * complete structured inventory. Actual typography remains a separate receiver.
 *
 * Optional evidence also preserves each invocation's supplied history, full
 * test path/name, source fingerprints and provided runtime context. Identity
 * belongs to entry, before an await can expose a later active test. Opaque
 * invocation IDs distinguish repeated calls and pair independently written
 * font/bridge records, including when both destinations share a directory.
 * The pure provenance model reads entry requests; controlled primary/bridge
 * markers identify actual payloads independently of their logged identity.
 * This enforces the adopted reliable child/fault/source identity gate. It does
 * not promise receipts before startup acquisition succeeds or test real font
 * loading, browser transport or deterministic work.
 */
import vm from "node:vm"
import path from "node:path"
import ts from "typescript"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
const query = `./partial-font-refresh-driver.ts?oracle-browser-source`
const sources = { bridge: (await import(query)).default as string }
type Stage = `none` | `mkdir` | `write`
type H = {
  variant: `bridge`
  primary: `build` | `new-page`
  browserClose: boolean
  bridgeClose: boolean
  font: Stage
  bridge: Stage
}
const cases: H[] = []
for (const variant of [`bridge`] as const)
  for (const primary of [`build`, `new-page`] as const)
    for (const browserClose of [false, true])
      for (const bridgeClose of variant === `bridge` ? [false, true] : [false])
        for (const font of [`none`, `mkdir`, `write`] as const)
          for (const bridge of variant === `bridge`
            ? ([`none`, `mkdir`, `write`] as const)
            : ([`none`] as const))
            cases.push({
              variant,
              primary,
              browserClose,
              bridgeClose,
              font,
              bridge,
            })
function compile(h: H) {
  const source = sources[h.variant],
    tree = ts.createSourceFile(
      `font-driver.ts`,
      source,
      ts.ScriptTarget.Latest,
      true
    )
  const fn = tree.statements.find(
    (n) => ts.isFunctionDeclaration(n) && n.name?.text === `receivePartialFont`
  )
  if (!fn) throw Error(`Font driver unavailable`)
  return ts.transpileModule(
    `const runDriver=(${fn
      .getText(tree)
      .replace(/^export\s+/, ``)
      .replaceAll(
        `import.meta.url`,
        JSON.stringify(`file:///controlled/font.ts`)
      )});globalThis.runDriver=runDriver`,
    {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.None,
      },
    }
  ).outputText
}
oracleProperty({
  id: `partial-font-driver-evidence-fidelity`,
  owns: [`oracles/partial-font-refresh-driver.ts#receivePartialFont`],
  law: {
    statement: `For every controlled early font-receiver failure, independent receipt and teardown failures preserve the primary cause and complete error inventory; independent evidence destinations are independently attempted.`,
    authority: `Existing first-failure/cleanup receiving promise, ORC-010; this is enforcement over actual driver source, with no new Typography policy.`,
    limits: `Build/page acquisition failures and mkdir/write/close families only; actual numeric/font/browser receiving remains separate. The current canonical driver source is projected by Vite and executed with controlled providers.`,
  },
  histories: {
    enumerated: cases,
    states: [`bridge`, `two-writer-failures`, `close-plus-evidence`],
  },
  label: (h) =>
    `${h.variant}/${h.primary}/browser${h.browserClose}/bridge${h.bridgeClose}/font-${h.font}/bridge-${h.bridge}`,
  model: (h) => ({
    primary: `PRIMARY:${h.primary}`,
    markers: [
      `PRIMARY:${h.primary}`,
      ...(h.primary === `new-page` && h.browserClose ? [`BROWSER:CLOSE`] : []),
      ...(h.variant === `bridge` && h.bridgeClose ? [`BRIDGE:CLOSE`] : []),
      ...(h.variant === `bridge` && h.bridge !== `none`
        ? [`EVIDENCE:bridge:${h.bridge}`]
        : []),
      ...(h.font !== `none` ? [`EVIDENCE:font:${h.font}`] : []),
    ],
    teardown: [
      ...(h.primary === `new-page` ? [`browser`] : []),
      ...(h.variant === `bridge` ? [`bridge`] : []),
    ],
    writers: [...(h.variant === `bridge` ? [`bridge`] : []), `font`],
  }),
  reached: (h) => [
    h.variant,
    ...(h.variant === `bridge` && h.font !== `none` && h.bridge !== `none`
      ? [`two-writer-failures`]
      : []),
    ...(((h.primary === `new-page` && h.browserClose) || h.bridgeClose) &&
    (h.font !== `none` || h.bridge !== `none`)
      ? [`close-plus-evidence`]
      : []),
  ],
  driver: async (h, observe) => {
    const attempted: string[] = [],
      writers: string[] = []
    const directory = (file: string) =>
      file.includes(`/bridge`) ? `bridge` : `font`
    const stage = (which: `font` | `bridge`) =>
      which === `font` ? h.font : h.bridge
    const env = {
      PARTIAL_FONT_EVIDENCE: `/controlled/font`,
      ...(h.variant === `bridge`
        ? {
            BRIDGE_EVIDENCE: `/controlled/bridge`,
            ORACLE_GAPS_STATE: `/controlled/state`,
          }
        : {}),
    }
    const browser = {
      version: () => `controlled`,
      newPage: async () => {
        throw Error(`PRIMARY:new-page`)
      },
      close: async () => {
        attempted.push(`browser`)
        if (h.browserClose) throw Error(`BROWSER:CLOSE`)
      },
    }
    const bridge = {
      origin: `http://controlled.invalid`,
      stats: () => ({
        errors: [],
        calls: [],
        runtimeErrors: [],
        runtimePresent: false,
      }),
      close: async () => {
        attempted.push(`bridge`)
        if (h.bridgeClose) throw Error(`BRIDGE:CLOSE`)
      },
    }
    const context = vm.createContext({
      randomUUID: () => `controlled-invocation`,
      expect: {
        getState: () => ({
          testPath: `/controlled/driver.oracle.test.ts`,
          currentTestName: `controlled failure`,
        }),
      },
      inject: () => undefined,
      structuredClone,
      receivingBrowserChoice: () => ({ engine: `chromium` }),
      asset: (family: string) => ({
        bytes: Buffer.from(`font`),
        identity: {
          family,
          postscript: `controlled`,
          resource: `sha256:controlled`,
        },
      }),
      startBridge: async () => bridge,
      build: async () => {
        if (h.primary === `build`) throw Error(`PRIMARY:build`)
        return { outputFiles: [{ text: `controlled` }] }
      },
      production: `/controlled/production.ts`,
      receivedNativeInputs: `controlled source`,
      receivingSource: `controlled`,
      digest: () => `digest`,
      launchReceivingBrowser: async () => browser,
      readFileSync: (file: string) =>
        file === `/controlled/state` ? `{}` : Buffer.from(`controlled source`),
      mkdirSync: (file: string) => {
        const which = directory(file)
        writers.push(which)
        if (stage(which) === `mkdir`) throw Error(`EVIDENCE:${which}:mkdir`)
      },
      writeFileSync: (file: string) => {
        const which = directory(file)
        if (stage(which) === `write`) throw Error(`EVIDENCE:${which}:write`)
      },
      process: { env },
      path,
      AggregateError,
      Error,
      Buffer,
      URL,
      __oracleGaps: (
        globalThis as typeof globalThis & { __oracleGaps?: unknown }
      ).__oracleGaps,
    }) as vm.Context & {
      runDriver: (
        h: unknown,
        observe: (checkpoint: string, value: unknown) => void
      ) => Promise<void>
    }
    vm.runInContext(compile(h), context)
    let caught: unknown
    try {
      await context.runDriver(
        { font: `playfair-display`, order: `selected-first`, dispose: false },
        () => undefined
      )
    } catch (error) {
      caught = error
    }
    const e = caught as
      | (Error & { cause?: unknown; errors?: unknown[] })
      | undefined
    observe(`completion`, {
      attempted,
      writers,
      error: e
        ? {
            name: e.name,
            message: e.message,
            cause: e.cause === undefined ? undefined : String(e.cause),
            errors: Array.isArray(e.errors) ? e.errors.map(String) : undefined,
          }
        : undefined,
    })
  },
  check: (_h, trace, m) => {
    const a = trace.find((e) => e.checkpoint === `completion`)?.value as
      | {
          attempted: string[]
          writers: string[]
          error?: {
            name: string
            message: string
            cause?: string
            errors?: string[]
          }
        }
      | undefined
    const fail = (why: string) =>
      violation(`completion`, why, `failure fidelity`)
    if (
      !a ||
      JSON.stringify(a.attempted) !== JSON.stringify(m.teardown) ||
      JSON.stringify(a.writers) !== JSON.stringify(m.writers)
    )
      return fail(`Independent cleanup or writer attempt lost`)
    if (m.markers.length === 1 && a.error?.name !== `AggregateError`)
      return a.error?.message.includes(m.primary) ? pass : fail(`Primary lost`)
    return a.error?.name === `AggregateError` &&
      a.error.cause?.includes(m.primary) &&
      a.error.errors?.length === m.markers.length &&
      m.markers.every((marker) =>
        a.error!.errors!.some((error) => error.includes(marker))
      )
      ? pass
      : fail(`Original primary or independent failure inventory lost`)
  },
  calibrations: [
    {
      name: `lost primary`,
      history: { enumerated: 0 },
      law: `failure fidelity`,
      corrupt: (trace) =>
        trace.map((e) => ({
          ...e,
          value: {
            ...(e.value as object),
            error: { name: `Error`, message: `masked` },
          },
        })),
    },
  ],
})

type ReceiptRequest = {
  history: {
    font: `playfair-display` | `work-sans`
    order: `selected-first`
    dispose: false
    lateAdd?: boolean
    attachDuring?: boolean
  }
  copy: string
  test: string
  context: { mutant: number | null; marker: string } | null
  marker: string
  source: string
  sourceHash: string
  received: string
  receivedHash: string
}
type ReceiptHistory = {
  binding: `none` | `direct` | `unit`
  sharedDirectory: boolean
  requests: ReceiptRequest[]
}
const request = (
  index: number,
  history: ReceiptRequest[`history`],
  context: ReceiptRequest[`context`]
): ReceiptRequest => ({
  history,
  copy: `/controlled/worker-${index % 2}/same-copy.oracle.test.ts`,
  test: `font receipt ${index}`,
  context,
  marker: `call-${index}`,
  source: `source bytes ${index}`,
  sourceHash: `source-hash-${index}`,
  received: `received bytes ${index}`,
  receivedHash: `received-hash-${index}`,
})
const plain: ReceiptRequest[`history`] = {
  font: `playfair-display`,
  order: `selected-first`,
  dispose: false,
}
const receiptCases: ReceiptHistory[] = [
  {
    binding: `none`,
    sharedDirectory: false,
    requests: [request(0, plain, null), request(1, plain, null)],
  },
  ...([`direct`, `unit`] as const).map((binding) => ({
    binding,
    sharedDirectory: false,
    requests: [
      request(0, plain, { mutant: 214, marker: `runtime-A` }),
      request(
        1,
        { ...plain, lateAdd: true },
        { mutant: 218, marker: `runtime-B` }
      ),
      request(
        2,
        { ...plain, attachDuring: true },
        { mutant: 214, marker: `runtime-A` }
      ),
    ],
  })),
  {
    binding: `unit`,
    sharedDirectory: true,
    requests: [
      request(0, plain, { mutant: 214, marker: `runtime-A` }),
      request(1, plain, { mutant: 218, marker: `runtime-B` }),
      request(2, plain, { mutant: 214, marker: `runtime-A` }),
    ],
  },
]
type ReceiptReading = {
  files: { file: string; payload: unknown; parseError?: string }[]
  completions: {
    marker: string
    error?: { name: string; message: string; cause?: string; errors?: string[] }
  }[]
}

oracleProperty({
  id: `partial-font-receipt-identity`,
  owns: [`oracles/partial-font-refresh-driver.ts#receivePartialFont`],
  law: {
    statement: `For every controlled invocation with available optional evidence destinations, retain a distinct bridge/font pair bound to its entry history, test path/name, source identities and provided runtime context.`,
    authority: `docs/implementation-queue-20261124.md gate1: reliable child/fault/source identity; ORC-012/014: evidence is tied to the actual source and provider. This enforces internal receiving evidence, not a new Typography policy.`,
    limits: `Controlled build failure with available source/provider metadata and initially empty writable destinations; source-caused write failures remain observations; repeated/neighboring histories, direct/unit/absent provided state and separate/shared directories. Startup acquisition failures and real font/browser/transport behavior remain separate.`,
  },
  histories: {
    enumerated: receiptCases,
    states: [
      `repeated history`,
      `neighbor histories`,
      `unit context`,
      `direct context`,
      `no context`,
      `shared directory`,
    ],
  },
  label: (h) => `${h.binding}/${h.sharedDirectory ? `shared` : `separate`}`,
  // Expectations come from the entry requests, never from file names or the
  // driver receipt. Provider hashes are opaque identity fixtures here.
  model: (h) => h.requests,
  reached: (h) => [
    h.binding === `none` || h.sharedDirectory
      ? `repeated history`
      : `neighbor histories`,
    h.binding === `none`
      ? `no context`
      : h.binding === `unit`
        ? `unit context`
        : `direct context`,
    ...(h.sharedDirectory ? [`shared directory`] : []),
  ],
  driver: async (h, observe) => {
    const files = new Map<string, string>()
    const completions: ReceiptReading[`completions`] = []
    let builtMarker: string | undefined
    const hashes = new Map(
      h.requests.flatMap(
        (r) =>
          [
            [r.source, r.sourceHash],
            [r.received, r.receivedHash],
          ] as [string, string][]
      )
    )
    let current: ReceiptRequest,
      supplied: unknown,
      source: string,
      argument: ReceiptRequest[`history`]
    let testState: { testPath: string; currentTestName: string },
      sequence = 0
    const context = vm.createContext({
      receivingBrowserChoice: () => ({ engine: `chromium` }),
      asset: () => ({ bytes: Buffer.from(`font`), identity: {} }),
      startBridge: async () => {
        const marker = current.marker
        return {
          stats: () => ({ marker, errors: [], calls: [], runtimeErrors: [] }),
          close: async () => undefined,
        }
      },
      build: async () => {
        const marker = current.marker
        builtMarker = marker
        await Promise.resolve()
        // These changes simulate a later active test/source. Identity must
        // already have been captured; do not mutate the oracle's input plan.
        testState = {
          testPath: `/after/other.oracle.test.ts`,
          currentTestName: `after`,
        }
        if (supplied && typeof supplied === `object`) {
          const p = supplied as {
            marker?: string
            units?: Record<string, { marker: string }>
          }
          if (p.units)
            Object.values(p.units).forEach((unit) => {
              unit.marker = `after`
            })
          else p.marker = `after`
        }
        source = `after source`
        argument.font = `work-sans`
        context.receivedNativeInputs = `after received source`
        context.__vitest_worker__ = { filepath: `/after/other.oracle.test.ts` }
        throw Error(`PRIMARY:${marker}`)
      },
      production: `/controlled/production.ts`,
      receivingSource: `controlled-source-route`,
      readFileSync: (file: string) =>
        file === `/controlled/state`
          ? JSON.stringify({
              mutant: 999,
              units: { "/after/other.oracle.test.ts": { mutant: 999 } },
            })
          : Buffer.from(source),
      digest: (value: unknown) => hashes.get(String(value)) ?? `unknown-source`,
      randomUUID: () => `invocation-${++sequence}`,
      expect: { getState: () => testState },
      inject: () => supplied,
      structuredClone,
      mkdirSync: () => undefined,
      writeFileSync: (
        file: string,
        data: string,
        options?: { flag?: string }
      ) => {
        if (options?.flag === `wx` && files.has(file))
          throw Error(`Existing evidence file`)
        files.set(file, data)
      },
      process: {
        env: {
          BRIDGE_EVIDENCE: `/controlled/bridge`,
          PARTIAL_FONT_EVIDENCE: h.sharedDirectory
            ? `/controlled/bridge`
            : `/controlled/font`,
          ORACLE_GAPS_STATE: `/controlled/state`,
        },
      },
      path,
      AggregateError,
      Error,
      Buffer,
      URL,
      __oracleGaps: (
        globalThis as typeof globalThis & { __oracleGaps?: unknown }
      ).__oracleGaps,
    }) as vm.Context & {
      runDriver: (
        h: unknown,
        observe: (checkpoint: string, value: unknown) => void
      ) => Promise<void>
    }
    vm.runInContext(compile(cases[0]), context)
    for (const r of h.requests) {
      current = r
      builtMarker = undefined
      source = r.source
      argument = structuredClone(r.history)
      testState = { testPath: r.copy, currentTestName: r.test }
      const unit = structuredClone(r.context)
      supplied = h.binding === `unit` ? { units: { [r.copy]: unit } } : unit
      context.receivedNativeInputs = r.received
      context.__vitest_worker__ = { filepath: r.copy }
      let caught: unknown
      try {
        await context.runDriver(argument, () => undefined)
      } catch (error) {
        caught = error
      }
      const e = caught as Error & { cause?: unknown; errors?: unknown[] }
      // Only an unreached controlled provider is a premise failure. A writer
      // error caused by the owned source must reach the files comparison.
      if (builtMarker !== r.marker)
        throw Error(`Controlled primary provider was not reached`)
      completions.push({
        marker: r.marker,
        error: e
          ? {
              name: e.name,
              message: e.message,
              cause: e.cause === undefined ? undefined : String(e.cause),
              errors: Array.isArray(e.errors)
                ? e.errors.map(String)
                : undefined,
            }
          : undefined,
      })
    }
    observe(`files`, {
      completions,
      files: [...files].map(([file, data]) => {
        try {
          return { file, payload: JSON.parse(data) as unknown }
        } catch (error) {
          return { file, payload: undefined, parseError: String(error) }
        }
      }),
    })
  },
  check: (_h, trace, expected) => {
    const reading = trace.find((t) => t.checkpoint === `files`)?.value as
      | ReceiptReading
      | undefined
    const fail = (why: string) => violation(`files`, why, `receipt identity`)
    if (
      !reading ||
      reading.files.length !== expected.length * 2 ||
      new Set(reading.files.map((f) => f.file)).size !== reading.files.length
    )
      return fail(`Per-invocation evidence was overwritten or omitted`)
    if (
      reading.files.some(
        (f) =>
          typeof f.file !== `string` ||
          f.parseError ||
          !f.payload ||
          typeof f.payload !== `object` ||
          Array.isArray(f.payload)
      )
    )
      return fail(`Evidence output is not a valid receipt record`)
    const payloads = reading.files.map((f) => f.payload) as {
      schema: number
      kind: string
      invocation: string
      copy: string
      test: string
      history: unknown
      selection: number | null
      context: unknown
      sourceSHA256: string
      receivedSHA256: string
      receivingSource: string
      marker?: string
      trace?: { checkpoint: string; value: unknown }[]
    }[]
    const seen = new Set<string>()
    for (const r of expected) {
      const bridge = payloads.find(
        (p) => p.kind === `bridge` && p.marker === r.marker
      )
      const font = payloads.find(
        (p) =>
          p.kind === `font` &&
          Array.isArray(p.trace) &&
          p.trace.some(
            (t) =>
              t &&
              typeof t === `object` &&
              t.checkpoint === `driver error` &&
              typeof t.value === `string` &&
              t.value.includes(`PRIMARY:${r.marker}`)
          )
      )
      if (
        !bridge ||
        !font ||
        !bridge.invocation ||
        bridge.invocation !== font.invocation ||
        seen.has(bridge.invocation)
      )
        return fail(`Receipt payload pairing or invocation identity lost`)
      seen.add(bridge.invocation)
      for (const p of [bridge, font])
        if (
          p.schema !== 1 ||
          p.copy !== r.copy ||
          p.test !== r.test ||
          JSON.stringify(p.history) !== JSON.stringify(r.history) ||
          JSON.stringify(p.context) !== JSON.stringify(r.context) ||
          p.selection !== (r.context?.mutant ?? null) ||
          p.sourceSHA256 !== r.sourceHash ||
          p.receivedSHA256 !== r.receivedHash ||
          p.receivingSource !== `controlled-source-route`
        )
          return fail(
            `Receipt bound to later/shared history, source or runtime context`
          )
    }
    return pass
  },
  calibrations: [
    {
      name: `malformed trace error value`,
      law: `receipt identity`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => {
          const value = structuredClone(t.value) as ReceiptReading
          const font = value.files.find(
            (f) => (f.payload as { kind?: string }).kind === `font`
          )!
          ;(font.payload as { trace: unknown }).trace = [
            { checkpoint: `driver error`, value: { toString: 0 } },
          ]
          return { ...t, value }
        }),
    },
    {
      name: `malformed receipt output`,
      law: `receipt identity`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => {
          const value = structuredClone(t.value) as ReceiptReading
          value.files[0].payload = undefined
          value.files[0].parseError = `Controlled invalid JSON`
          return { ...t, value }
        }),
    },
    {
      name: `receipt overwritten`,
      law: `receipt identity`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: {
            ...(t.value as ReceiptReading),
            files: (t.value as ReceiptReading).files.slice(1),
          },
        })),
    },
    {
      name: `shared-state mutation mislabeled`,
      law: `receipt identity`,
      history: { enumerated: 1 },
      corrupt: (trace) =>
        trace.map((t) => {
          const value = structuredClone(t.value) as ReceiptReading
          ;(
            value.files.find(
              (f) => (f.payload as { kind?: string }).kind === `bridge`
            )!.payload as { selection: number }
          ).selection = 999
          return { ...t, value }
        }),
    },
  ],
})
