/**
 * The receiving bridge preserves bounded primitive request strings and reports
 * overflow explicitly before runtime dispatch. This owns the HTTP request
 * admission boundary of startBridge; typography/CSS representation is absent.
 *
 * startBridge() // → default request budget remains 65536 bytes
 * startBridge({maxRequestBytes:1048576}) // → larger exact strings fit that budget
 * // → excess bytes produce a transport error, with no runtime call or truncation
 *
 * Runtime operands can be long generated strings. Destroying their socket
 * erases the transport cause and makes a valid instrumented program fail before
 * any typography observation. Accepted bytes are decoded once without cutting
 * a Unicode character between HTTP chunks; a payload at its budget fits.
 *
 * This reuses lossless exact-source receiving and failure-fidelity authority
 * (ORC-005/006/010); the parent authorized a bounded configurable request limit
 * for the existing large-CSS receiver. No typography law or runtime semantics
 * are introduced. The actual runtime is never replaced by an echo provider.
 *
 * The independent model counts the authored JSON packet's UTF-8 bytes. Real
 * loopback HTTP receives the current bridge. When the actual Node framework
 * runtime is present its v method returns the exact string; without it an
 * accepted packet must explicitly report unavailable runtime. That absence is
 * a controlled-boundary limit, not evidence for real runtime handoff.
 * Twenty-seven ASCII/Unicode/undefined admission histories and option checks
 * do not certify general ABI/coercion/concurrency, browser transport or paint.
 */
import http from "node:http"
import fs from "node:fs"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { startBridge } from "./browser-source-bridge.mjs"

type H = {
  budget: 65536 | 1048576 | 1024
  explicit: boolean
  kind: `ascii` | `unicode` | `undefined`
  delta: -1 | 0 | 1
}
const histories: H[] = (
  [
    { budget: 65536, explicit: false },
    { budget: 1048576, explicit: true },
    { budget: 1024, explicit: true },
  ] as const
).flatMap((option) =>
  ([`ascii`, `unicode`, `undefined`] as const).flatMap((kind) =>
    ([-1, 0, 1] as const).map((delta) => ({ ...option, kind, delta }))
  )
)
function packet(h: H) {
  if (h.kind === `undefined`) {
    const body = JSON.stringify([`v`, [[`undefined`]]])
    return {
      value: undefined,
      body: body + ` `.repeat(h.budget + h.delta - Buffer.byteLength(body)),
    }
  }
  const bytes = h.budget + h.delta,
    overhead = Buffer.byteLength(JSON.stringify([`v`, [[`string`, ``]]]))
  const available = bytes - overhead,
    unit = h.kind === `unicode` ? `🙂é` : `a`,
    count = Math.floor(available / Buffer.byteLength(unit))
  const value =
    unit.repeat(count) + `a`.repeat(available - count * Buffer.byteLength(unit))
  return { value, body: JSON.stringify([`v`, [[`string`, value]]]) }
}
interface Reading {
  bytes: number
  prefixSplitUtf8: boolean
  runtimeAvailable: boolean
  status: number | null
  response: unknown
  networkError?: string
  stats: Omit<
    ReturnType<Awaited<ReturnType<typeof startBridge>>[`stats`]>,
    `requests`
  > & {
    requests: {
      bytes: number
      overflow: boolean
      dispatched: boolean
      ended: boolean
      prefixBoundaryObserved: boolean
      multipleChunks: boolean
    }[]
  }
}
const runtimeAvailable = () =>
  typeof (globalThis as typeof globalThis & { __oracleGaps?: { v?: unknown } })
    .__oracleGaps?.v === `function`
const cleanupRecord = (error: unknown) =>
  error instanceof Error
    ? { name: error.name, message: error.message, stack: error.stack ?? null }
    : { name: typeof error, message: String(error), stack: null }
async function waitEnded(bridge: Awaited<ReturnType<typeof startBridge>>) {
  const started = Date.now()
  while (!bridge.stats().requests[0]?.ended && Date.now() - started < 2500)
    await new Promise((resolve) => setTimeout(resolve, 2))
}
async function post(
  url: string,
  body: string,
  prefixReceived: () => boolean
): Promise<{ status: number; response: unknown; networkError?: string }> {
  return new Promise((resolve) => {
    const request = http.request(
      url,
      {
        method: `POST`,
        headers: {
          "content-type": `application/json`,
          "content-length": Buffer.byteLength(body),
        },
      },
      (response) => {
        const chunks: Buffer[] = []
        response.on(`data`, (chunk: Buffer) => chunks.push(chunk))
        response.on(`end`, () => {
          const text = Buffer.concat(chunks).toString(`utf8`)
          try {
            resolve({
              status: response.statusCode ?? 0,
              response: JSON.parse(text) as unknown,
            })
          } catch {
            resolve({ status: response.statusCode ?? 0, response: text })
          }
        })
      }
    )
    request.on(`error`, (error) =>
      resolve({ status: 0, response: null, networkError: String(error) })
    )
    request.setTimeout(3000, () =>
      request.destroy(Error(`Controlled HTTP request timeout`))
    )
    // Do not send the tail until the server has actually observed the first
    // 31 bytes; two adjacent writes alone could coalesce into one data event.
    const bytes = Buffer.from(body)
    request.write(bytes.subarray(0, 31))
    const started = Date.now()
    const sendTail = () => {
      if (prefixReceived()) request.end(bytes.subarray(31))
      else if (Date.now() - started > 2500)
        request.destroy(Error(`Controlled prefix delivery barrier not reached`))
      else setTimeout(sendTail, 2)
    }
    sendTail()
  })
}
oracleProperty<H, { bytes: number; fits: boolean; value: string | undefined }>({
  id: `browser-bridge-bounded-request`,
  owns: [`oracles/browser-source-bridge.mjs`],
  law: {
    statement: `For every bounded authored primitive request, an exact UTF-8 body at or below the configured budget reaches runtime admission without truncation; an excess body gets an explicit overflow response and no runtime dispatch.`,
    authority: `Existing exact-source lossless primitive transport and receiving failure-fidelity requirements, ORC-005/006/010. Parent authorized a bounded maxRequestBytes option while preserving the 65536-byte default; no typography or runtime semantics change.`,
    limits: `Three finite budgets, ASCII/Unicode/undefined and adjacent byte edges through real local HTTP. Real Node v handoff only when actual framework runtime is supplied; its absence must remain explicit. Browser/native typography and general transport ABI remain separate.`,
  },
  histories: {
    enumerated: histories,
    states: [
      `default`,
      `configured`,
      `unicode`,
      `undefined`,
      `below`,
      `at`,
      `above`,
    ],
  },
  model: (h) => ({
    bytes: h.budget + h.delta,
    fits: h.delta <= 0,
    value: packet(h).value,
  }),
  reached: (h) => [
    h.explicit ? `configured` : `default`,
    ...(h.kind === `unicode` ? [`unicode`] : []),
    ...(h.kind === `undefined` ? [`undefined`] : []),
    h.delta < 0 ? `below` : h.delta ? `above` : `at`,
  ],
  driver: async (h, observe) => {
    const input = packet(h),
      available = runtimeAvailable()
    const bridge = await startBridge(
      h.explicit ? { maxRequestBytes: h.budget } : {}
    )
    let primary: { error: unknown } | undefined
    try {
      const received = await post(
        bridge.endpoint,
        input.body,
        () => bridge.stats().requests[0]?.bytes === 31
      )
      await waitEnded(bridge)
      const raw = {
        bytes: Buffer.byteLength(input.body),
        prefixSplitUtf8: (Buffer.from(input.body)[31] & 192) === 128,
        runtimeAvailable: available,
        ...received,
        stats: bridge.stats(),
      }
      if (process.env.BRIDGE_CAPACITY_RECEIPT)
        fs.appendFileSync(
          process.env.BRIDGE_CAPACITY_RECEIPT,
          JSON.stringify({ history: h, ...raw }) + `\n`
        )
      const result: Reading = {
        ...raw,
        stats: {
          ...raw.stats,
          requests: raw.stats.requests.map(
            ({ chunkBytes, chunkCount, ...request }) => {
              let prefix = 0
              return {
                ...request,
                prefixBoundaryObserved: chunkBytes.some(
                  (n) => (prefix += n) === 31
                ),
                multipleChunks: chunkCount >= 2,
              }
            }
          ),
        },
      }
      observe(`http`, result)
    } catch (error) {
      primary = { error }
    }
    let cleanup: ReturnType<typeof cleanupRecord> | null = null
    try {
      await bridge.close()
    } catch (error) {
      cleanup = cleanupRecord(error)
    }
    observe(`cleanup`, { error: cleanup })
    if (primary) throw primary.error
  },
  check: (h, trace, expected) => {
    const a = trace[0]?.value as Reading | undefined,
      fail = (s: string) => violation(`http`, s, `bounded primitive receiving`)
    if (
      !a ||
      a.bytes !== expected.bytes ||
      a.networkError ||
      a.prefixSplitUtf8 !== (h.kind === `unicode`)
    )
      return fail(`Explicit HTTP result lost`)
    const request = a.stats.requests[0]
    if (
      a.stats.maxRequestBytes !== h.budget ||
      a.stats.requests.length !== 1 ||
      !request ||
      request.bytes !== expected.bytes ||
      !request.ended ||
      !request.multipleChunks ||
      !request.prefixBoundaryObserved ||
      request.overflow !== !expected.fits ||
      request.dispatched !== (expected.fits && a.runtimeAvailable)
    )
      return fail(
        `Request budget, delivery barrier, drain or dispatch receipt changed`
      )
    const response = a.response as {
      value?: unknown[]
      error?: { origin?: string; name?: string; message?: string }
    } | null
    const accepted = !expected.fits
      ? a.status === 413 &&
        response?.error?.origin === `transport` &&
        response.error.name === `RangeError` &&
        a.stats.calls.length === 0 &&
        a.stats.errors.some((e) => e.includes(`maxRequestBytes`))
      : !a.runtimeAvailable
        ? a.status === 500 &&
          response?.error?.message?.includes(
            `Actual Node oracle runtime unavailable`
          ) &&
          a.stats.calls.length === 0
        : a.status === 200 &&
          (expected.value === undefined
            ? response?.value?.length === 1 && response.value[0] === `undefined`
            : response?.value?.[0] === `string` &&
              response.value[1] === expected.value) &&
          a.stats.calls.length === 1 &&
          a.stats.calls[0].method === `v` &&
          !a.stats.errors.length
    if (!accepted)
      return fail(`Overflow, admitted value or actual runtime handoff changed`)
    const cleanup = trace.find((o) => o.checkpoint === `cleanup`)?.value as
      | { error: unknown }
      | undefined
    if (cleanup?.error)
      throw new Error(`Bridge cleanup failed after HTTP observation`, {
        cause: cleanup.error,
      })
    return pass
  },
  calibrations: [
    {
      name: `overflow silently accepted`,
      law: `bounded primitive receiving`,
      history: { enumerated: 2 },
      corrupt: (trace) =>
        trace.map((o) => ({
          ...o,
          value: { ...(o.value as Reading), status: 200 },
        })),
    },
  ],
})

const options = [
  0,
  -1,
  1.5,
  NaN,
  Infinity,
  16777217,
  1,
  65536,
  1048576,
  16777216,
]
oracleProperty({
  id: `browser-bridge-budget-option`,
  owns: [`oracles/browser-source-bridge.mjs`],
  law: {
    statement: `For every supplied request budget, only positive safe integers at most 16777216 bytes construct a bridge; invalid budgets throw RangeError before acquiring an endpoint.`,
    authority: `Parent-authorized validated bounded internal receiving option; existing valid-call/failure-fidelity boundary. The 16MiB ceiling bounds this harness resource setting and changes no typography behavior.`,
    limits: `Finite option edges and constructor/close receiving only; no browser/runtime/resource work-bound promise.`,
  },
  histories: { enumerated: options, states: [`invalid`, `valid`] },
  label: (h) => String(h),
  model: (h) => Number.isSafeInteger(h) && h > 0 && h <= 16777216,
  reached: (h) => [
    Number.isSafeInteger(h) && h > 0 && h <= 16777216 ? `valid` : `invalid`,
  ],
  driver: async (h, observe) => {
    let bridge: Awaited<ReturnType<typeof startBridge>> | undefined
    let constructed = false,
      error: string | null = null
    try {
      bridge = await startBridge({ maxRequestBytes: h })
      constructed = true
    } catch (caught) {
      error = caught instanceof Error ? caught.name : String(caught)
    }
    observe(`constructor`, { constructed, error })
    let cleanup: ReturnType<typeof cleanupRecord> | null = null
    if (bridge)
      try {
        await bridge.close()
      } catch (caught) {
        cleanup = cleanupRecord(caught)
      }
    observe(`cleanup`, { error: cleanup })
  },
  check: (_h, trace, expected) => {
    const a = trace[0]?.value as { constructed: boolean; error: string | null }
    const matches =
      a &&
      a.constructed === expected &&
      a.error === (expected ? null : `RangeError`)
    if (!matches)
      return violation(
        `constructor`,
        `Invalid budget accepted or valid endpoint refused`,
        `budget validation`
      )
    const cleanup = trace.find((o) => o.checkpoint === `cleanup`)?.value as
      | { error: unknown }
      | undefined
    if (cleanup?.error)
      throw new Error(`Bridge cleanup failed after constructor observation`, {
        cause: cleanup.error,
      })
    return pass
  },
  calibrations: [
    {
      name: `invalid budget constructed`,
      law: `budget validation`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((o) => ({ ...o, value: { constructed: true, error: null } })),
    },
  ],
})
