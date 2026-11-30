/**
 * This oracle owns the codec operation's returned buffer and shared-owner lease.
 * A result owns its bytes through later operations, and a failed provider call
 * releases the owner for its next request, including an existing global queue.
 *
 * ```ts
 * await Promise.all([ownedWoff2(owner, decode, a), ownedWoff2(owner, encode, b)])
 * // → private copies of each operation's own bytes
 * await ownedWoff2(owner, failingProvider, a)
 * // → original provider error; the owner's next request can complete
 * ```
 * A pooled provider can overwrite a returned view after its promise resolves.
 * The owner lease must cover both provider work and copying its view. For every
 * queued operation, its returned buffer preserves that operation's bytes after
 * neighbors finish; provider rejection preserves the error and permits progress.
 * The global owner is the decoder function, shared with the existing native
 * queue, so separate operation functions cannot each claim the same heap.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-29: existing concurrent
 * source isolation and owned-output/recovery boundary, without strategy changes.
 *
 * A controlled provider echoes valid font inputs through one shared pool and
 * holds the first operation on an explicit gate. The input model predicts hashes
 * and rejection directly; it contains no queue. Histories vary an existing
 * legacy lease and a provider failure. Real valid-font receiving separately
 * supplies the actual pooled codec. No malformed font or parser behavior is
 * exercised here; the controlled provider's failure is an availability error.
 */
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { ownedWoff2 } from "../src/typography/woff2-owned"
import { digest, sourceInputs } from "./static-font-asset-model"

type Operation = (bytes: Uint8Array) => Promise<Uint8Array>
const key: unique symbol = Symbol.for(
  `typography-next.owned-woff2-decoder-queues.v1`
)
const inputs = [0, 4].map((index) =>
  Buffer.from(sourceInputs[index].base64, `base64`)
)
const histories = [false, true].flatMap((legacy) =>
  [false, true].map((failure) => ({ legacy, failure }))
)
type Result = { status: string; hash?: string; reason?: string }
type Seen = { results: Result[]; legacyBlocked: boolean; maxActive: number }

oracleProperty({
  id: `woff2-owned-output-and-release`,
  owns: [`src/typography/woff2-owned.ts#ownedWoff2`],
  law: {
    statement: `Every shared-owner operation retains its own pooled bytes after neighbors finish; an existing legacy lease blocks it, and provider failure preserves the error while permitting the next operation.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-29: preserve the existing global owned-decoder queue's output ownership, serialization and failure release.`,
    limits: `Controlled pooled provider echoing two valid font resources; real codec and cross-module receiving are separate, no malformed binaries or worker realms.`,
  },
  histories: {
    enumerated: histories,
    states: [`fresh owner`, `legacy owner`, `success`, `failure release`],
  },
  reached: (h) => [
    h.legacy ? `legacy owner` : `fresh owner`,
    h.failure ? `failure release` : `success`,
  ],
  label: (h) =>
    `${h.legacy ? `legacy` : `fresh`}-${h.failure ? `failure` : `success`}`,
  model: (h) => ({ hashes: inputs.map(digest), failure: h.failure }),
  driver: async (h, observe) => {
    const owner: Operation = async (bytes) => bytes
    const scope = globalThis as typeof globalThis & {
      [key]?: WeakMap<Operation, Promise<unknown>>
    }
    const queues = (scope[key] ??= new WeakMap())
    const heap = Buffer.alloc(Math.max(...inputs.map((b) => b.length)))
    let releaseFirst!: () => void,
      startedFirst!: () => void,
      releaseLegacy!: () => void
    const firstGate = new Promise<void>((resolve) => {
      releaseFirst = resolve
    })
    const firstStarted = new Promise<void>((resolve) => {
      startedFirst = resolve
    })
    const legacyGate = new Promise<void>((resolve) => {
      releaseLegacy = resolve
    })
    let active = 0,
      maxActive = 0,
      starts = 0
    const operation =
      (first: boolean): Operation =>
      async (bytes) => {
        active++
        starts++
        maxActive = Math.max(maxActive, active)
        heap.fill(0)
        heap.set(bytes)
        try {
          if (first) {
            startedFirst()
            await firstGate
          }
          if (first && h.failure) throw Error(`provider unavailable`)
          return heap.subarray(0, bytes.length)
        } finally {
          active--
        }
      }
    if (h.legacy) queues.set(owner, legacyGate)
    const first = ownedWoff2(owner, operation(true), inputs[0])
    let second: Promise<Buffer>
    let legacyBlocked = true
    if (h.legacy) {
      second = ownedWoff2(owner, operation(false), inputs[1])
      await Promise.resolve()
      await Promise.resolve()
      legacyBlocked = starts === 0
      releaseLegacy()
      await firstStarted
    } else {
      await firstStarted
      second = ownedWoff2(owner, operation(false), inputs[1])
    }
    // Observe a poisoned final tail without allowing an unhandled rejection to
    // replace the law's verdict. This does not repair it or alter either result.
    const cleanupTail = queues.get(owner)?.catch(() => undefined)
    const settled = Promise.allSettled([first, second])
    await Promise.resolve()
    await Promise.resolve()
    releaseFirst()
    const results = (await settled).map(
      (r): Result =>
        r.status === `fulfilled`
          ? { status: r.status, hash: digest(r.value) }
          : { status: r.status, reason: String(r.reason) }
    )
    await cleanupTail
    queues.delete(owner)
    observe(`completed`, { results, legacyBlocked, maxActive })
  },
  check: (_h, trace, expected) => {
    const o = trace[0]?.value as Seen
    const fail = (message: string) =>
      violation(`completed`, message, `owned operation`)
    if (!o?.legacyBlocked || o.maxActive !== 1)
      return fail(`shared owner lease bypassed`)
    if (o.results?.length !== 2) return fail(`operation result omitted`)
    for (let i = 0; i < 2; i++) {
      const r = o.results[i]
      if (i === 0 && expected.failure) {
        if (
          r.status !== `rejected` ||
          !r.reason?.includes(`provider unavailable`)
        )
          return fail(`provider failure lost`)
      } else if (r.status !== `fulfilled` || r.hash !== expected.hashes[i])
        return fail(`pooled bytes borrowed or owner poisoned`)
    }
    return pass
  },
  calibrations: [
    {
      name: `borrowed pooled view`,
      law: `owned operation`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: {
            ...(t.value as Seen),
            results: [
              (t.value as Seen).results[1],
              (t.value as Seen).results[1],
            ],
          },
        })),
    },
    {
      name: `failure poisons neighbor`,
      law: `owned operation`,
      history: { enumerated: 1 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: {
            ...(t.value as Seen),
            results: [
              (t.value as Seen).results[0],
              { status: `rejected`, reason: `provider unavailable` },
            ],
          },
        })),
    },
  ],
})
