/**
 * This oracle owns browser-host teardown/retry and the cleanup combinator's
 * failure fidelity. A rejected launch remains retryable, and closing a pending
 * launch drains and closes its eventual host. Primary and cleanup failures stay
 * distinguishable even when either rejection reason is undefined or a primitive.
 *
 * ```ts
 * host.get() // → ready host, or original launch error; a later get may retry
 * host.close() // → eventual pending host closed before teardown settles
 * withHistoryCleanup(run, cleanup) // → original result or separately preserved errors
 * ```
 * For every finite launch/close schedule, acquired hosts receive one close and a
 * later acquisition succeeds. For every run/cleanup outcome pair, success returns
 * its authored value, a sole failure keeps its reason, and two failures retain
 * primary cause and both ordered reasons. Decision by Kyle Mathews (GitHub
 * KyleAMathews), 2026-11-22: release resources and preserve failure provenance.
 *
 * The model reads authored faults and schedules. A controlled gate chooses
 * pending launch completion; counters record actual close calls, not elapsed
 * time. Faults vary independently across Error, undefined, null and primitive
 * values. Limits: yielding launch and close promises, controlled native handles.
 */
import fc from "fast-check"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { createBrowserHost, withHistoryCleanup } from "./browser-history"
const reason = (kind: string, label: string): unknown =>
  kind === `undefined`
    ? undefined
    : kind === `null`
      ? null
      : kind === `number`
        ? 42
        : kind === `string`
          ? label
          : new Error(label)
const kinds = [`error`, `undefined`, `null`, `number`, `string`] as const
const faults = fc.record({
  primary: fc.boolean(),
  cleanup: fc.boolean(),
  kind: fc.constantFrom(...kinds),
  value: fc.integer(),
})
type F = typeof faults extends fc.Arbitrary<infer T> ? T : never
oracleProperty({
  id: `browser-history-combined-cleanup`,
  owns: [`oracles/browser-history.ts#withHistoryCleanup`],
  law: {
    statement: `Cleanup runs once, success returns its result, sole failures retain identity and combined failures keep primary cause plus both ordered reasons.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: preserve primary/cleanup diagnostics and release resources.`,
    limits: `Controlled yielding promises with Error/undefined/null/string/number rejection reasons.`,
  },
  histories: {
    arbitrary: faults,
    runs: 40,
    fixedSeeds: [20261122],
    bases: 1,
    states: [`primary`, `cleanup`, `both`, `success`],
    constructed: [
      {
        name: `primary`,
        enters: [`primary`],
        build: (h: F): F => ({ ...h, primary: true, cleanup: false }),
      },
      {
        name: `cleanup`,
        enters: [`cleanup`],
        build: (h: F): F => ({ ...h, primary: false, cleanup: true }),
      },
      {
        name: `both`,
        enters: [`both`, `primary`, `cleanup`],
        build: (h: F): F => ({ ...h, primary: true, cleanup: true }),
      },
      {
        name: `success`,
        enters: [`success`],
        build: (h: F): F => ({ ...h, primary: false, cleanup: false }),
      },
    ],
  },
  model: (h) => ({ success: !h.primary && !h.cleanup, value: h.value }),
  reached: (h) => [
    ...(h.primary ? [`primary`] : []),
    ...(h.cleanup ? [`cleanup`] : []),
    ...(h.primary && h.cleanup ? [`both`] : []),
    ...(!h.primary && !h.cleanup ? [`success`] : []),
  ],
  driver: async (h, observe) => {
    const primary = reason(h.kind, `primary`),
      cleanup = reason(h.kind, `cleanup`)
    let calls = 0
    try {
      const value = await withHistoryCleanup(
        async () => {
          if (h.primary) throw primary
          return h.value
        },
        async () => {
          calls++
          if (h.cleanup) throw cleanup
        }
      )
      observe(`outcome`, { success: true, value, calls, fidelity: true })
    } catch (error) {
      observe(`outcome`, {
        success: false,
        calls,
        fidelity:
          h.primary && h.cleanup
            ? error instanceof AggregateError &&
              error.cause === primary &&
              error.errors.length === 2 &&
              Object.is(error.errors[0], primary) &&
              Object.is(error.errors[1], cleanup)
            : Object.is(error, h.primary ? primary : cleanup),
      })
    }
  },
  check: (_h, trace, expected) => {
    const o = trace.find((entry) => entry.checkpoint === `outcome`)?.value as
      | { success: boolean; value?: number; calls: number; fidelity: boolean }
      | undefined
    return o &&
      o.success === expected.success &&
      o.calls === 1 &&
      o.fidelity &&
      (!o.success || o.value === expected.value)
      ? pass
      : violation(`outcome`, JSON.stringify(o), `cleanup fidelity`)
  },
  calibrations: [
    {
      name: `primary cause erased`,
      law: `cleanup fidelity`,
      history: { constructed: `both` },
      corrupt: (trace) =>
        trace.map((entry) => ({
          ...entry,
          value: { ...(entry.value as object), fidelity: false },
        })),
    },
  ],
})
const schedule = fc.record({
  phase: fc.constantFrom(`cached`, `retry`, `pending-close`),
  cleanup: fc.boolean(),
  kind: fc.constantFrom(...kinds),
})
type S = typeof schedule extends fc.Arbitrary<infer T> ? T : never
oracleProperty({
  id: `browser-history-host-lifecycle`,
  owns: [`oracles/browser-history.ts#createBrowserHost`],
  law: {
    statement: `Host acquisitions remain retryable across launch failure or teardown, and teardown drains and closes each acquired host.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: resource release and failure fidelity in isolated browser histories.`,
    limits: `Finite controlled launch/close and cached/retry/pending-close schedules, no OS process behavior.`,
  },
  histories: {
    arbitrary: schedule,
    runs: 30,
    fixedSeeds: [20261122],
    bases: 1,
    states: [`cached`, `retry`, `pending-close`],
    constructed: ([`cached`, `retry`, `pending-close`] as const).map(
      (phase) => ({
        name: phase,
        enters: [phase],
        build: (h: S): S => ({ ...h, phase }),
      })
    ),
  },
  model: (h) => ({
    launchFailure: h.phase === `retry`,
    cleanupFailure: h.cleanup,
  }),
  reached: (h) => [h.phase],
  driver: async (h, observe) => {
    let enter!: () => void, release!: () => void
    const entered = new Promise<void>((done) => {
        enter = done
      }),
      held = new Promise<void>((done) => {
        release = done
      })
    const primary = reason(h.kind, `launch`),
      cleanup = reason(h.kind, `cleanup`),
      errors: Array<{ kind: `launch` | `cleanup`; error: unknown }> = []
    const handles: Array<{
      id: number
      attempts: number
      close(): Promise<void>
    }> = []
    let launches = 0,
      successful = true
    const host = createBrowserHost(async () => {
      const attempt = launches++
      if (attempt === 0 && h.phase === `pending-close`) {
        enter()
        await held
      }
      if (attempt === 0 && h.phase === `retry`) throw primary
      const handle = {
        id: handles.length,
        attempts: 0,
        async close() {
          handle.attempts++
          if (h.cleanup && handle.id === 0) throw cleanup
        },
      }
      handles.push(handle)
      return handle
    })
    const capture = async (
      operation: () => Promise<unknown>,
      kind: `launch` | `cleanup` = `launch`
    ) => {
      try {
        return await operation()
      } catch (error) {
        errors.push({ kind, error })
        return undefined
      }
    }
    try {
      const first = capture(() => host.get())
      if (h.phase === `pending-close`) {
        await entered
        const closing = capture(() => host.close(), `cleanup`)
        release()
        await first
        await closing
      } else await first
      const next = await capture(() => host.get())
      successful = next !== undefined
      await capture(() => host.close(), `cleanup`)
      const reopened = await capture(() => host.get())
      successful = successful && reopened !== undefined
      await capture(() => host.close(), `cleanup`)
      observe(`closed`, {
        successful,
        launchFailure: errors.some(
          (item) => item.kind === `launch` && Object.is(item.error, primary)
        ),
        cleanupFailure: errors.some(
          (item) => item.kind === `cleanup` && Object.is(item.error, cleanup)
        ),
        attempts: handles.map((handle) => handle.attempts),
      })
    } catch (error) {
      observe(`closed`, { error: String(error) })
    } finally {
      release()
      await capture(() => host.close(), `cleanup`)
    }
  },
  check: (_h, trace, expected) => {
    const o = trace.find((entry) => entry.checkpoint === `closed`)?.value as
      | {
          successful: boolean
          launchFailure: boolean
          cleanupFailure: boolean
          attempts: number[]
          error?: string
        }
      | undefined
    return o &&
      !o.error &&
      o.successful &&
      o.launchFailure === expected.launchFailure &&
      o.cleanupFailure === expected.cleanupFailure &&
      o.attempts.length > 0 &&
      o.attempts.every((n) => n === 1)
      ? pass
      : violation(`closed`, JSON.stringify(o), `host lifecycle`)
  },
  calibrations: [
    {
      name: `host remains open`,
      law: `host lifecycle`,
      history: { constructed: `pending-close` },
      corrupt: (trace) =>
        trace.map((entry) => ({
          ...entry,
          value: { ...(entry.value as object), attempts: [0] },
        })),
    },
  ],
})
