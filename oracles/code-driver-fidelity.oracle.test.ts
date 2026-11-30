/**
 * Code receiving keeps post-initialization acquisition failures separate from
 * product rendering errors. This owns renderCode's delivery boundary: browser
 * transport, screenshot and image decoding failures reject acquisition, while
 * renderer/page errors remain explicit product observations.
 *
 * renderCode(scenes) // → acquisition errors reject with their original cause
 * renderCode(scenes) // → product errors remain data for the typography law
 *
 * A screenshot can fail after several valid scene observations. Returning that
 * failure as a product error would let a broken instrument kill a CSS mutant.
 * The adopted failure-fidelity promise requires the original cause and already
 * collected product diagnostics to remain distinguishable at every failure.
 * The model predicts the delivery channel and completed-prefix identity from an
 * authored failure stage and scene index. The actual source function runs with
 * a controlled initialized page; geometry and browser initialization are not
 * claimed. Real font rendering remains the code-rendering oracle's receiver.
 */
import vm from "node:vm"
import ts from "typescript"
import { beforeAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"

let compiled: string
beforeAll(async () => {
  const query = `./code-browser-driver.ts?oracle-browser-source`
  const source = (await import(query)).default as string
  const tree = ts.createSourceFile(
    `code-driver.ts`,
    source,
    ts.ScriptTarget.Latest,
    true
  )
  const fn = tree.statements.find(
    (node) => ts.isFunctionDeclaration(node) && node.name?.text === `renderCode`
  )
  if (!fn) throw Error(`Missing renderCode source`)
  compiled = ts.transpileModule(
    `globalThis.runCode=(${fn
      .getText(tree)
      .replace(/^export\s+/, ``)
      .replaceAll(
        `import.meta.url`,
        JSON.stringify(`file:///controlled/code.ts`)
      )});`,
    {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.None,
      },
    }
  ).outputText
})
const stages = [
  `clean`,
  `reset`,
  `render`,
  `screenshot`,
  `decode`,
  `product`,
  `product-reset`,
  `product-empty-reset`,
  `pageerror`,
] as const
type Stage = (typeof stages)[number]
type H = { stage: Stage; phase: number; prior: boolean }
const cases: H[] = stages.flatMap((stage) =>
  [0, 1, 2].flatMap((phase) =>
    [false, true].map((prior) => ({ stage, phase, prior }))
  )
)
const messages = (error: unknown): string[] => {
  if (!error || typeof error !== `object`) return [String(error)]
  const e = error as {
    message?: string
    cause?: unknown
    errors?: unknown[]
    productErrors?: string[]
    receiverDetail?: string
  }
  return [
    e.message ?? String(error),
    ...(e.cause ? messages(e.cause) : []),
    ...(e.errors ?? []).flatMap(messages),
    ...(e.productErrors ?? []),
    ...(e.receiverDetail ? [e.receiverDetail] : []),
  ]
}
// Authored provider payloads are independent inputs, copied before each call.
// Complete-prefix fidelity includes glyph, line, overflow and paint records.
const samples = [0, 1, 2].map((phase) => ({
  ink: {
    [`scene-${phase}`]: {
      fontSize: 13 + phase,
      advance: 17 + phase,
      family: `controlled-${phase}`,
      weight: 400,
      style: `normal`,
      adjust: `none`,
    },
  },
  lines: { [`scene-${phase}`]: [3 + phase, 19 + phase] },
  overflow: {
    [`scene-${phase}`]: {
      width: 23 + phase,
      client: 23 + phase,
      scroll: 53 + phase,
      offset: 30,
      overflow: `auto`,
      fragments: 1,
      lines: [1, 2],
    },
  },
  sourceWeight: 400 + phase,
}))
const painted = (rows: typeof samples) =>
  rows.map((row) => ({ ...row, paint: { source: 1, target: 1, code: 1 } }))
oracleProperty({
  id: `code-driver-error-channels`,
  owns: [`oracles/code-browser-driver.ts#renderCode`],
  law: {
    statement: `For every controlled post-initialization acquisition fault, code receiving rejects with the original cause and retained product diagnostics; renderer and page errors remain product data, and successful prefixes and listener cleanup remain visible.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: preserve primary/cleanup diagnostics and isolate receiving failures; ORC-005/006/010 distinguish acquisition failures from product-law rejections.`,
    limits: `Actual projected renderCode with controlled initialized page and PNG provider, three scenes, nine failure stages, independent prior page errors. No browser/font/PNG correctness or initialize/close lifecycle claim.`,
  },
  histories: {
    enumerated: cases,
    states: [...stages, `prefix retained`, `prior page error`],
  },
  reached: (h) => [
    h.stage,
    ...(h.phase > 0 && !h.stage.includes(`reset`) ? [`prefix retained`] : []),
    ...(h.prior ? [`prior page error`] : []),
  ],
  model: (h) => ({
    thrown: [`reset`, `render`, `screenshot`, `decode`].includes(h.stage),
    product: h.stage.startsWith(`product`),
    diagnostic:
      h.stage === `product-empty-reset` ? `` : `FAULT:${h.stage}:${h.phase}`,
    pageErrors: [
      ...(h.prior ? [`Error: PRIOR`] : []),
      ...(h.stage === `pageerror`
        ? [`Error: FAULT:${h.stage}:${h.phase}`]
        : []),
    ],
    prefix: painted(
      samples.slice(
        0,
        h.stage.includes(`reset`)
          ? 0
          : [`clean`, `pageerror`].includes(h.stage)
            ? 3
            : h.phase
      )
    ),
  }),
  driver: async (h, observe) => {
    let phase = -1
    const listeners = new Map<string, Set<(error: Error) => void>>()
    const emit = (event: string, error: Error) => {
      for (const listener of listeners.get(event) ?? []) listener(error)
    }
    const marker = `FAULT:${h.stage}:${h.phase}`
    const fail = () => {
      throw Object.assign(Error(marker), { receiverDetail: `DETAIL:${marker}` })
    }
    const result = () => structuredClone(samples[phase])
    const page = {
      on(event: string, callback: (error: Error) => void) {
        const handlers = listeners.get(event) ?? new Set()
        handlers.add(callback)
        listeners.set(event, handlers)
        if (h.prior) emit(`pageerror`, Error(`PRIOR`))
      },
      off(event: string, callback: (error: Error) => void) {
        listeners.get(event)?.delete(callback)
      },
      async evaluate(callback: unknown) {
        if (String(callback).includes(`.reset(`)) {
          if (h.stage === `reset`) fail()
          if (h.stage === `product-reset`) return { productError: marker }
          if (h.stage === `product-empty-reset`) return { productError: `` }
          return
        }
        phase++
        if (phase === h.phase) {
          if (h.stage === `render`) fail()
          if (h.stage === `product`) return { productError: marker }
          if (h.stage === `pageerror`) emit(`pageerror`, Error(marker))
        }
        return result()
      },
      locator() {
        return {
          screenshot: async () => {
            if (phase === h.phase && h.stage === `screenshot`) fail()
            return new Uint8Array([0])
          },
        }
      },
    }
    const context = vm.createContext({
      histories: {
        run: async (
          _signal: unknown,
          callback: (p: typeof page) => Promise<unknown>
        ) => callback(page),
      },
      historySignal: () => undefined,
      createRequire: () => () => ({
        PNG: {
          sync: {
            read() {
              if (phase === h.phase && h.stage === `decode`) fail()
              return { width: 1, height: 1, data: [0, 0, 0, 255] }
            },
          },
        },
      }),
      Error,
      AggregateError,
      __oracleGaps: (
        globalThis as typeof globalThis & { __oracleGaps?: unknown }
      ).__oracleGaps,
    })
    vm.runInContext(compiled, context)
    let value:
      | { results?: unknown[]; errors?: string[]; error?: string }
      | undefined
    let error: unknown
    try {
      value = await context.runCode([0, 1, 2].map(() => ({ paint: true })))
    } catch (caught) {
      error = caught
    }
    const detail = error as
      | {
          partialResults?: { sourceWeight: number }[]
          productErrors?: string[]
        }
      | undefined
    observe(`delivery`, {
      thrown: !!error,
      primary: error
        ? messages(error).includes(marker) &&
          messages(error).includes(`DETAIL:${marker}`)
        : false,
      prefix: error ? detail?.partialResults : value?.results,
      product: !!value && Object.prototype.hasOwnProperty.call(value, `error`),
      diagnostic: value?.error ?? marker,
      pageErrors: error ? detail?.productErrors : value?.errors,
      attached: [...listeners.values()].some((handlers) => handlers.size > 0),
    })
  },
  check: (_h, trace, expected) => {
    const actual = trace[0]?.value as
      | {
          thrown: boolean
          primary: boolean
          prefix?: unknown[]
          product: boolean
          diagnostic: string
          pageErrors?: string[]
          attached: boolean
        }
      | undefined
    return actual &&
      actual.thrown === expected.thrown &&
      (!expected.thrown || actual.primary) &&
      JSON.stringify(actual.prefix) === JSON.stringify(expected.prefix) &&
      actual.product === expected.product &&
      (!expected.product || actual.diagnostic === expected.diagnostic) &&
      JSON.stringify(actual.pageErrors) ===
        JSON.stringify(expected.pageErrors) &&
      !actual.attached
      ? pass
      : violation(
          `delivery`,
          JSON.stringify({ actual, expected }),
          `error channel fidelity`
        )
  },
  calibrations: [
    {
      name: `capture failure counted as product`,
      law: `error channel fidelity`,
      history: {
        enumerated: cases.findIndex(
          (h) => h.stage === `screenshot` && h.phase === 1 && h.prior
        ),
      },
      corrupt: (trace) =>
        trace.map((entry) => ({
          ...entry,
          value: { ...(entry.value as object), thrown: false, product: true },
        })),
    },
    ...(
      [
        [`earlier page diagnostic lost`, `pageErrors`, []],
        [
          `completed prefix reordered`,
          `prefix`,
          painted([samples[1], samples[0]]),
        ],
      ] as const
    ).map(([name, field, wrong]) => ({
      name,
      law: `error channel fidelity`,
      history: {
        enumerated: cases.findIndex(
          (h) => h.stage === `render` && h.phase === 2 && h.prior
        ),
      },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((entry) => ({
          ...entry,
          value: { ...(entry.value as object), [field]: wrong },
        })),
    })),
  ],
})
