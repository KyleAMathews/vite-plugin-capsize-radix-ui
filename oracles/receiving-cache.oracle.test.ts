/**
 * This oracle owns synchronous receiving-cache acquisition and release. Repeated
 * gets share one acquired cache, including an undefined cache value; clear
 * unmounts, releases the acquired cache once and permits a fresh acquisition.
 *
 * ```ts
 * owner.get(); owner.get() // → one creation, the same cache
 * owner.clear(unmount) // → unmount then disposal, both failures preserved
 * owner.get() // → a new acquisition, including after a failed disposal
 * ```
 * Flushing Emotion's sheet but keeping its inserted cache prevents a later
 * identical theme from reinserting styles. Keeping a new cache per update
 * instead leaks earlier styles. For every get/clear history, one successful
 * acquisition is retained until the next clear, and borrowed unmount/disposal
 * callbacks run in order without losing either error. Decision by Kyle Mathews
 * (GitHub KyleAMathews),2026-11-22/23: histories release owned resources,
 * remain isolated and preserve primary/cleanup failures.
 *
 * The model partitions the input at clear actions, then finds the first
 * successful acquisition in each prefix. It predicts callback identities/order,
 * returned values and exact error membership from the authored fault schedule;
 * it does not execute a second cache owner. Histories vary empty/repeated clears,
 * failed acquisition, undefined/opaque values, updates and independent cleanup faults.
 * Fault kinds vary independently by callback and action, including Error/object
 * identities and falsy primitives, so mixed primary/cleanup failures remain visible.
 * The driver invokes the actual instrumented helper with controlled synchronous
 * collaborators. The separate real native-fixture resource oracle receives the
 * premise that Emotion disposal removes its owned sheets. Node mutation kills
 * establish this helper boundary, not Vite's separate browser module graph.
 */
import fc from "fast-check"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { createReceivingCache } from "./receiving-cache"
const failureKinds = [
  `error`,
  `object`,
  `undefined`,
  `null`,
  `false`,
  `zero`,
  `empty`,
] as const
const action = fc.record({
  kind: fc.constantFrom(`get` as const, `clear` as const),
  createThrows: fc.boolean(),
  unmountThrows: fc.boolean(),
  disposeThrows: fc.boolean(),
  createFailureKind: fc.constantFrom(...failureKinds),
  unmountFailureKind: fc.constantFrom(...failureKinds),
  disposeFailureKind: fc.constantFrom(...failureKinds),
})
const arbitrary = fc.record({
  undefinedValue: fc.boolean(),
  objectValue: fc.boolean(),
  base: fc.integer({ min: -100, max: 100 }),
  actions: fc.array(action, { minLength: 0, maxLength: 24 }),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
const get = {
  kind: `get` as const,
  createFailureKind: `error` as const,
  unmountFailureKind: `error` as const,
  disposeFailureKind: `error` as const,
  createThrows: false,
  unmountThrows: false,
  disposeThrows: false,
}
const clear = { ...get, kind: `clear` as const }
const shapes = [
  { name: `empty clear`, actions: [clear] },
  { name: `repeated gets`, actions: [get, get] },
  { name: `fresh acquisition`, actions: [get, get, clear, get, clear, clear] },
  {
    name: `failed acquisition`,
    actions: [{ ...get, createThrows: true }, get, clear],
  },
  ...[false, true].flatMap((unmountThrows) =>
    [false, true].map((disposeThrows) => ({
      name: `faults-${unmountThrows}-${disposeThrows}`,
      actions: [get, { ...clear, unmountThrows, disposeThrows }, get, clear],
    }))
  ),
]
type Result = {
  value: string | undefined
  errors: string[]
  cause: string | null
  events: string[]
  disposed: string[]
}
// Fault identities come from the authored collaborator schedule, not the owner.
// Primitive faults share an identity; object faults retain each supplied reference.
function faultLabel(
  h: H,
  kind: `create` | `unmount` | `dispose`,
  index: number
) {
  const failureKind = h.actions[index][`${kind}FailureKind`]
  return failureKind === `error` || failureKind === `object`
    ? `${kind}:${index}`
    : `thrown:${failureKind}`
}
function model(h: H): Result[] {
  const events: string[] = []
  const disposed: string[] = []
  return h.actions.map((a, i) => {
    const start =
      h.actions.slice(0, i).findLastIndex((a) => a.kind === `clear`) + 1
    const first = h.actions
      .slice(start, i + (a.kind === `get` ? 1 : 0))
      .findIndex((a) => a.kind === `get` && !a.createThrows)
    const acquired = first < 0 ? -1 : start + first
    let value: string | undefined,
      errors: string[] = []
    if (a.kind === `get`) {
      const already = h.actions
        .slice(start, i)
        .some((a) => a.kind === `get` && !a.createThrows)
      if (!already) events.push(`create:${i}`)
      if (acquired < 0) errors = [faultLabel(h, `create`, i)]
      else value = `cache:${acquired}`
    } else {
      events.push(`unmount:${i}`)
      if (a.unmountThrows) errors.push(faultLabel(h, `unmount`, i))
      if (acquired >= 0) {
        events.push(`dispose:${acquired}`)
        disposed.push(`cache:${acquired}`)
        if (a.disposeThrows) errors.push(faultLabel(h, `dispose`, i))
      }
    }
    return {
      value,
      errors,
      cause: errors.length > 1 ? errors[0] : null,
      events: [...events],
      disposed: [...disposed],
    }
  })
}
oracleProperty({
  id: `receiving-cache-ownership`,
  owns: [`oracles/receiving-cache.ts#createReceivingCache`],
  law: {
    statement: `One acquired cache belongs to a receiving history until clear; clear unmounts then disposes it once, preserves independent faults and permits a fresh acquisition.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-22/23: release owned browser-history resources, isolate later histories and preserve primary/cleanup failures.`,
    limits: `Synchronous get/clear and throwing collaborators, up to24actions, number/undefined and opaque object cache values. Callback reentry, browser shutdown and native paint are unverified.`,
  },
  histories: {
    arbitrary,
    runs: 100,
    fixedSeeds: [20261123],
    bases: 1,
    states: [
      ...shapes.map((s) => s.name),
      `undefined cache`,
      `opaque object cache`,
      `mixed cleanup faults`,
      ...failureKinds.map((k) => `failure-${k}`),
    ],
    constructed: [
      {
        name: `mixed cleanup faults`,
        enters: [`mixed cleanup faults`],
        build: (h: H): H => ({
          ...h,
          actions: [
            get,
            {
              ...clear,
              unmountThrows: true,
              disposeThrows: true,
              unmountFailureKind: `undefined`,
              disposeFailureKind: `error`,
            },
            get,
            {
              ...clear,
              unmountThrows: true,
              disposeThrows: true,
              unmountFailureKind: `object`,
              disposeFailureKind: `null`,
            },
            get,
            clear,
          ],
        }),
      },
      ...failureKinds.map((failureKind) => ({
        name: `throw ${failureKind}`,
        enters: [`failure-${failureKind}`],
        build: (h: H): H => ({
          ...h,
          actions: [
            { ...get, createThrows: true },
            get,
            { ...clear, unmountThrows: true, disposeThrows: true },
            clear,
            { ...clear, unmountThrows: true },
            get,
            { ...clear, disposeThrows: true },
          ].map((a) => ({
            ...a,
            createFailureKind: failureKind,
            unmountFailureKind: failureKind,
            disposeFailureKind: failureKind,
          })),
        }),
      })),
      ...shapes.map((s) => ({
        name: s.name,
        enters: [s.name],
        build: (h: H): H => ({ ...h, actions: s.actions }),
      })),
      {
        name: `undefined acquired value`,
        enters: [`undefined cache`],
        build: (h: H): H => ({
          ...h,
          undefinedValue: true,
          actions: [get, get, clear, get, clear],
        }),
      },
      {
        name: `opaque acquired value`,
        enters: [`opaque object cache`],
        build: (h: H): H => ({
          ...h,
          objectValue: true,
          undefinedValue: false,
          actions: [get, get, clear, get, clear],
        }),
      },
    ],
  },
  model,
  reached: (h) => [
    ...failureKinds
      .filter((k) =>
        h.actions.some(
          (a) =>
            a.kind === `clear` && a.unmountThrows && a.unmountFailureKind === k
        )
      )
      .map((k) => `failure-${k}`),
    ...(model(h).some(
      (result, i) =>
        result.errors.length === 2 &&
        h.actions[i].unmountFailureKind !== h.actions[i].disposeFailureKind
    )
      ? [`mixed cleanup faults`]
      : []),
    ...(h.objectValue &&
    !h.undefinedValue &&
    h.actions.some((a) => a.kind === `get` && !a.createThrows)
      ? [`opaque object cache`]
      : []),
    ...shapes
      .filter((s) => JSON.stringify(h.actions) === JSON.stringify(s.actions))
      .map((s) => s.name),
    ...(h.undefinedValue &&
    h.actions.some((a) => a.kind === `get` && !a.createThrows)
      ? [`undefined cache`]
      : []),
  ],
  driver: (h, observe) => {
    let index = 0,
      created = -1
    const disposed: string[] = []
    // Encode identities before JSON comparison: undefined is a valid cache,
    // while null or a cloned object has never been supplied.
    const supplied = new Map<unknown, string>()
    const events: string[] = [],
      known = new Map<unknown, string>()
    const errors = h.actions.map((_, i) =>
      Object.fromEntries(
        ([`create`, `unmount`, `dispose`] as const).map((kind) => {
          const failureKind = h.actions[i][`${kind}FailureKind`]
          const primitives = {
            undefined: undefined,
            null: null,
            false: false,
            zero: 0,
            empty: ``,
          }
          const e =
            failureKind === `error`
              ? new Error(`${kind}:${i}`)
              : failureKind === `object`
                ? { kind, index: i }
                : primitives[failureKind]
          known.set(e, faultLabel(h, kind, i))
          return [kind, e]
        })
      )
    )
    const owner = createReceivingCache(
      () => {
        events.push(`create:${index}`)
        if (h.actions[index].createThrows) throw errors[index].create
        created = index
        const value = h.undefinedValue
          ? undefined
          : h.objectValue
            ? { base: h.base, index }
            : h.base + index
        supplied.set(value, `cache:${index}`)
        return value
      },
      (value) => {
        disposed.push(supplied.get(value) ?? `foreign cache value`)
        events.push(`dispose:${created}`)
        if (h.actions[index].disposeThrows) throw errors[index].dispose
      }
    )
    for (index = 0; index < h.actions.length; index++) {
      let value: string | undefined,
        raised: string[] = [],
        cause: string | null = null
      try {
        if (h.actions[index].kind === `get`)
          value = supplied.get(owner.get()) ?? `foreign cache value`
        else
          owner.clear(() => {
            events.push(`unmount:${index}`)
            if (h.actions[index].unmountThrows) throw errors[index].unmount
          })
      } catch (error) {
        if (known.has(error)) raised = [known.get(error)!]
        else if (error instanceof AggregateError) {
          raised = error.errors.map((e) => known.get(e) || `unknown`)
          cause = known.get(error.cause) || `unknown`
        } else raised = [`unknown`]
      }
      observe(`step`, {
        value,
        errors: raised,
        cause,
        events: [...events],
        disposed: [...disposed],
      })
    }
  },
  check: (_h, trace, expected) => {
    if (trace.length !== expected.length)
      return violation(`step`, `missing cache checkpoints`, `cache ownership`)
    for (let i = 0; i < expected.length; i++)
      if (JSON.stringify(trace[i].value) !== JSON.stringify(expected[i]))
        return violation(
          `step`,
          `cache acquisition,release or diagnostics differ`,
          `cache ownership`
        )
    return pass
  },
  calibrations: [
    {
      name: `lost disposal`,
      law: `cache ownership`,
      history: { constructed: `fresh acquisition` },
      corrupt: (trace) =>
        trace.map((e) => ({
          ...e,
          value: {
            ...(e.value as Result),
            events: (e.value as Result).events.filter(
              (x) => !x.startsWith(`dispose:`)
            ),
          },
        })),
    },
  ],
})
