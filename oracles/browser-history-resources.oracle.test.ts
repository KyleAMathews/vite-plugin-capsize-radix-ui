/**
 * This oracle owns createBrowserHistory's resource lifetime and failure fidelity.
 * It checks call outcomes, the next caller's value, and resource closure after
 * disposal, including resources whose creation completes after cancellation.
 *
 * ```ts
 * pool.run(signal, render) // → original cancellation/render failure remains visible
 * pool.run(undefined, render) // → independent value while another call is active
 * pool.close() // → resources closed, cleanup failures reported separately
 * ```
 * A cancellation can win before an initializer yields its resource. Disposal
 * therefore invalidates a session permanently; late registration closes the
 * resource. A clean idle session may be reused, but active sessions cannot be.
 *
 * For every cancelled or failed call, its original reason remains observable.
 * For every resource registered before or after cancellation, disposal attempts
 * closure, and any closure error remains observable alongside the primary error.
 * For every following or concurrent call, its value belongs to its own active
 * session. Only clean completed sessions may be reused.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: cancel/isolate timed
 * out browser histories, preserve failure diagnostics and release resources.
 *
 * The pure model predicts outcomes and resource counts from event order alone.
 * Controlled promises choose pre-abort, pending setup, pending render, explicit
 * close, concurrent render, clean reuse, setup failure and render failure.
 * Resource close errors vary independently; observations preserve error identity.
 * The fixture records every created resource and close attempt; no timer chooses
 * a verdict. Limits: finite yielding operations, controlled resources and a single
 * cleanup failure. Browser shutdown and Vitest signals need receiving evidence.
 */
import fc from "fast-check"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { createBrowserHistory } from "./browser-history"

const modes = [
  `preabort`,
  `setup`,
  `render`,
  `close`,
  `concurrent`,
  `reuse`,
  `setup-failure`,
  `render-failure`,
] as const
const arbitrary = fc.record({
  mode: fc.constantFrom(...modes),
  cleanupFails: fc.boolean(),
  reason: fc.constantFrom(`error`, `undefined`, `null`, `string`, `number`),
  teardownEarly: fc.boolean(),
  fresh: fc.boolean(),
  value: fc.integer({ min: -10000, max: 10000 }),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
interface Observation {
  firstSucceeded: boolean
  primaryVisible: boolean
  cleanupVisible: boolean
  following: number | null
  created: number
  closeAttempts: number[]
  wrongActiveReuse: boolean
  cancellationSettled: boolean
  misleadingCause: boolean
  retainedAfterClose: number
  lateTeardownDiagnosed: boolean
  error?: string
}
const gate = () => {
  let resolve!: () => void
  const promise = new Promise<void>((done) => {
    resolve = done
  })
  return { promise, resolve }
}
function contains(error: unknown, target: unknown): boolean {
  return (
    error === target ||
    (error instanceof AggregateError &&
      error.errors.some((e) => contains(e, target))) ||
    (error instanceof Error &&
      error.cause !== undefined &&
      contains(error.cause, target))
  )
}
async function exercise(
  h: H,
  observe: (checkpoint: string, value: Observation) => void
) {
  const entered = gate(),
    release = gate(),
    initialized = gate()
  const primary = new Error(`primary`),
    cleanup =
      h.reason === `undefined`
        ? undefined
        : h.reason === `null`
          ? null
          : h.reason === `string`
            ? `cleanup`
            : h.reason === `number`
              ? 42
              : new Error(`cleanup`)
  const controller = new AbortController()
  const resources: Array<{
    id: number
    attempts: number
    close(): Promise<void>
  }> = []
  const errors: unknown[] = []
  const pool = createBrowserHistory(
    async (owner) => {
      const resource = {
        id: resources.length,
        attempts: 0,
        async close() {
          resource.attempts++
          if (h.cleanupFails && resource.id === 0) throw cleanup
        },
      }
      resources.push(resource)
      try {
        if (resource.id === 0 && h.mode === `setup`) {
          entered.resolve()
          await release.promise
        }
        await owner.own(resource)
        if (resource.id === 0 && h.mode === `setup-failure`) throw primary
        return resource
      } finally {
        initialized.resolve()
      }
    },
    { reuse: !h.fresh }
  )
  if (h.mode === `preabort`) controller.abort(primary)
  let firstSucceeded = false,
    firstSettled = false
  const first = pool
    .run(controller.signal, async (resource) => {
      if (
        resource.id === 0 &&
        [`render`, `close`, `concurrent`].includes(h.mode)
      ) {
        entered.resolve()
        await release.promise
      }
      if (h.mode === `render-failure`) throw primary
      return h.value
    })
    .then(
      () => {
        firstSettled = true
        firstSucceeded = true
      },
      (error) => {
        firstSettled = true
        errors.push(error)
      }
    )
  let following: number | null = null,
    wrongActiveReuse = false,
    cancellationSettled = true,
    lateTeardownDiagnosed = false
  let closing: Promise<void> | undefined
  try {
    if ([`setup`, `render`, `close`, `concurrent`].includes(h.mode)) {
      await entered.promise
      if (h.mode === `setup` || h.mode === `render`) controller.abort(primary)
      if (h.mode === `close`) {
        try {
          await pool.close()
        } catch (error) {
          errors.push(error)
        }
      }
      if (h.mode === `setup` && h.teardownEarly) {
        closing = pool.close().catch((error) => {
          lateTeardownDiagnosed = contains(error, cleanup)
          errors.push(error)
        })
      }
      following = await pool.run(undefined, async (resource) => {
        wrongActiveReuse = resource.id === 0
        return h.value + 1
      })
      if (h.mode === `setup` || h.mode === `render`) {
        // One event-loop turn drains all ready promise continuations. Neither
        // creation nor rendering is released: cancellation must settle without it.
        await new Promise<void>((done) => setImmediate(done))
        cancellationSettled = firstSettled
      }
      release.resolve()
      await initialized.promise
      await first
    } else {
      await first
      following = await pool.run(undefined, async () => h.value + 1)
    }
  } catch (error) {
    errors.push(error)
  } finally {
    release.resolve()
    await first
    await closing
    try {
      await pool.close()
    } catch (error) {
      errors.push(error)
    }
  }
  observe(`disposed`, {
    firstSucceeded,
    primaryVisible: errors.some((error) => contains(error, primary)),
    cleanupVisible: errors.some((error) => contains(error, cleanup)),
    following,
    created: resources.length,
    closeAttempts: resources.map((resource) => resource.attempts),
    wrongActiveReuse,
    cancellationSettled,
    retainedAfterClose: pool.retainedSessions,
    lateTeardownDiagnosed,
    misleadingCause: errors.some(
      (error) =>
        error instanceof Error &&
        Object.hasOwn(error, `cause`) &&
        !contains(error.cause, primary)
    ),
  })
}
async function driver(
  h: H,
  observe: (checkpoint: string, value: Observation) => void
) {
  try {
    await exercise(h, observe)
  } catch (error) {
    observe(`disposed`, {
      firstSucceeded: false,
      primaryVisible: false,
      cleanupVisible: false,
      following: null,
      created: 0,
      closeAttempts: [],
      wrongActiveReuse: false,
      cancellationSettled: false,
      misleadingCause: false,
      retainedAfterClose: -1,
      lateTeardownDiagnosed: false,
      error: String(error),
    })
  }
}
// The expected resource count comes from overlap/invalidation, never from the
// pool's idle/session bookkeeping. Sequential clean calls can share one resource.
function model(h: H) {
  const activeOverlap = [`setup`, `render`, `close`, `concurrent`].includes(
    h.mode
  )
  const failed = [`setup-failure`, `render-failure`].includes(h.mode)
  return {
    firstSucceeded: !(
      [
        `preabort`,
        `setup`,
        `render`,
        `close`,
        `setup-failure`,
        `render-failure`,
      ].includes(h.mode) ||
      ([`concurrent`, `reuse`].includes(h.mode) &&
        h.cleanupFails &&
        (h.fresh || h.mode === `concurrent`))
    ),
    primaryVisible: [
      `preabort`,
      `setup`,
      `render`,
      `setup-failure`,
      `render-failure`,
    ].includes(h.mode),
    cleanupVisible: h.cleanupFails,
    following:
      h.mode === `preabort` && h.fresh && h.cleanupFails ? null : h.value + 1,
    minimumCreated:
      activeOverlap || failed || (h.fresh && h.mode !== `preabort`) ? 2 : 1,
    maximumCreated: h.mode === `preabort` ? 1 : 2,
    lateTeardownDiagnosed:
      h.mode === `setup` && h.teardownEarly && h.cleanupFails,
  }
}
for (const law of [`session independence`, `failure fidelity`] as const)
  oracleProperty({
    id: `browser-history-${law.replaceAll(` `, `-`)}`,
    owns: [`oracles/browser-history.ts#createBrowserHistory`],
    law: {
      statement:
        law === `session independence`
          ? `Active/cancelled/failed sessions cannot be reused by another call; all registered resources close exactly once on disposal.`
          : `Primary cancellation/setup/render errors and cleanup errors remain separately observable.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: cancel/isolate timed-out browser histories while preserving primary and cleanup diagnostics.`,
      limits: `Controlled yielding resources with one close failure; explicit close, cancellation, failure and concurrent use. Does not certify actual Playwright close or Vitest timeout propagation.`,
    },
    histories: {
      arbitrary,
      runs: 40,
      fixedSeeds: [20261122],
      bases: 1,
      states: [
        ...modes,
        `late teardown`,
        `undefined rejection`,
        `null rejection`,
        `primitive rejection`,
      ],
      constructed: [
        ...modes.map((mode) => ({
          name: mode,
          enters: [mode],
          build: (h: H): H => ({ ...h, mode }),
        })),
        {
          name: `teardown before registration`,
          enters: [`setup`, `late teardown`],
          build: (h: H): H => ({
            ...h,
            mode: `setup`,
            teardownEarly: true,
            cleanupFails: true,
            reason: `error`,
          }),
        },
        ...([`undefined`, `null`, `string`] as const).map((reason) => ({
          name: `${reason} cleanup`,
          enters: [
            reason === `string` ? `primitive rejection` : `${reason} rejection`,
          ],
          build: (h: H): H => ({
            ...h,
            mode: `reuse`,
            fresh: true,
            cleanupFails: true,
            reason,
          }),
        })),
      ],
    },
    model,
    reached: (h) => [
      h.mode,
      ...(h.mode === `setup` && h.teardownEarly ? [`late teardown`] : []),
      ...(h.cleanupFails
        ? [
            h.reason === `undefined`
              ? `undefined rejection`
              : h.reason === `null`
                ? `null rejection`
                : `primitive rejection`,
          ]
        : []),
    ],
    driver,
    check: (_h, trace, expected) => {
      const o = trace.find((entry) => entry.checkpoint === `disposed`)
        ?.value as Observation | undefined
      const fail = (message: string) => violation(`disposed`, message, law)
      if (!o || o.error) return fail(`missing observation: ${o?.error}`)
      if (law === `session independence`) {
        if (
          o.following !== expected.following ||
          o.created < expected.minimumCreated ||
          o.created > expected.maximumCreated ||
          o.retainedAfterClose !== 0 ||
          o.wrongActiveReuse ||
          !o.cancellationSettled ||
          o.closeAttempts.some((count) => count !== 1)
        )
          return fail(
            `session value/resources: ${JSON.stringify(o)} expected ${JSON.stringify(expected)}`
          )
      } else if (
        (expected.lateTeardownDiagnosed && !o.lateTeardownDiagnosed) ||
        o.misleadingCause ||
        o.firstSucceeded !== expected.firstSucceeded ||
        o.primaryVisible !== expected.primaryVisible ||
        o.cleanupVisible !== expected.cleanupVisible
      ) {
        return fail(
          `failure provenance: ${JSON.stringify(o)} expected ${JSON.stringify(expected)}`
        )
      }
      return pass
    },
    calibrations: [
      {
        name:
          law === `session independence`
            ? `resource left open`
            : `primary failure erased`,
        law,
        history: { constructed: `render` },
        corrupt: (trace) =>
          trace.map((entry) => ({
            ...entry,
            value: {
              ...(entry.value as Observation),
              ...(law === `session independence`
                ? { closeAttempts: [0] }
                : { primaryVisible: false }),
            },
          })),
      },
    ],
  })
