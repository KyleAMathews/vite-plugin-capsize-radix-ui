// oracle-browsers: chromium

/**
 * The facade's adopted CSS-handoff law owes an updated selected style node and
 * its scoped typography after each injectStyles call. This receiving extension
 * invokes the actual public implementation in one live document across A→B→A.
 * The original facade grammar, models, helpers and prior receiver remain
 * registered; this scratch work retires no canonical representation gate.
 *
 * new Typography(A).injectStyles(options, id) // → one selected live style
 * new Typography(B).injectStyles(options, id) // → the selected slot renders B
 * new Typography(A).injectStyles(options, id) // → the selected slot renders A again
 *
 * A different serialization or same-slot replacement can deliver the same typography.
 * This audit applies Kyle Mathews' instruction to enforce behavioral guarantees
 * while leaving production free within them; source spelling and operation
 * counters are not additional laws.
 * Selected id/cardinality and unaffected stylesheet slots are actual DOM observations;
 * selected object identity, creation/append counts and insertion position are not verdicts.
 * Object handles and stylesheet text stay in raw diagnostics outside determinism.
 * The same original independent input model predicts size and leading; a clean
 * frame receives only those original-size input requests. Each live phase is
 * compared at surface before a later receiving error or missing summary can hide its result.
 * Initial facts arrive before calls; constructor/inject exceptions are product outcomes.
 * Clean named-font selection is verified independently before judging live typography.
 * Genuine Node document absence receives the existing server-inert promise.
 * This adds lifecycle receiving under the unchanged law, not a new guarantee
 * for arbitrary CSS spelling, paint, layout composition or all browser/OS pairs.
 */
import { missingTailPhase } from "./source-controls"
import { behaviorLaw } from "./behavior-law"
import { checkLifecycle } from "./lifecycle-check"

import { afterAll } from "vitest"
import {
  initialObservation,
  surfaceObservation,
  type PublicFrame,
} from "./lifecycle-observations"
import { oracleProperty, type Observation } from "@tanstack/oracles"
import { reached as originalReached, type History } from "./surface-input-model"
import { liveHistories, lifecycleCases, expected } from "./lifecycle-plan"
import {
  receiveLifecycle,
  closeLifecycle,
  LifecycleReceivingError,
} from "./lifecycle-receiver"
afterAll(closeLifecycle)
oracleProperty({
  id: `surface-live-injection-handoff`,
  owns: [`src/typography/typography.ts`],
  law: behaviorLaw,
  histories: liveHistories,
  model: expected,
  reached: (h: History, trace: readonly Observation[]) => [
    ...originalReached(h),
    ...lifecycleCases
      .filter(
        (c) =>
          JSON.stringify(c.build(h)) === JSON.stringify(h) &&
          trace.filter((o) => o.checkpoint === `surface`).length === 3
      )
      .map((c) => c.enter),
  ],
  driver: async (h: History, observe) => {
    const result = await receiveLifecycle(
      h,
      (frame) => observe(`surface`, surfaceObservation(frame)),
      (initial) => observe(`initial`, initialObservation(initial))
    )
    if (missingTailPhase(process.env.LIFECYCLE_CONTROL ?? ``))
      throw new LifecycleReceivingError(`final-publication-control`, {
        control: process.env.LIFECYCLE_CONTROL,
      })
    observe(`receiving`, {
      ok: result.ok,
      errors: result.errors,
      pageErrors: result.pageErrors,
    })
  },
  check: checkLifecycle,
  calibrations: [
    {
      name: `live plain CSS omitted color incorrectly inherits`,
      history: { constructed: `semantic default body color` },
      law: `CSS handoff`,
      corrupt: (trace: readonly Observation[]) =>
        trace.map((o) => {
          if (o.checkpoint !== `surface`) return o
          const frame = o.value as PublicFrame
          if (!(`actual` in frame) || !frame.actual || frame.phase !== `A`)
            return o
          return {
            ...o,
            value: {
              ...frame,
              actual: {
                ...frame.actual,
                targets: frame.actual.targets.map((target) =>
                  target.id === `plain`
                    ? { ...target, color: `rgb(9, 83, 137)` }
                    : target
                ),
              },
            },
          }
        }),
    },
    {
      name: `duplicate live selected node`,
      history: { constructed: `generic stacks` },
      law: `CSS handoff`,
      corrupt: (trace: readonly Observation[]) =>
        trace.map((o) => {
          if (o.checkpoint !== `surface`) return o
          const frame = o.value as PublicFrame
          if (!(`raw` in frame) || !frame.raw || frame.phase !== `A`) return o
          return {
            ...o,
            value: {
              ...frame,
              raw: {
                ...frame.raw,
                selected: [...frame.raw.selected, ...frame.raw.selected],
              },
            },
          }
        }),
    },
    {
      name: `stale second live typography`,
      history: { constructed: `generic stacks` },
      law: `CSS handoff`,
      corrupt: (trace: readonly Observation[]) =>
        trace.map((o) => {
          if (o.checkpoint !== `surface`) return o
          const frame = o.value as PublicFrame,
            first = trace.find(
              (o) =>
                o.checkpoint === `surface` &&
                (o.value as PublicFrame).phase === `A`
            )?.value as PublicFrame
          if (
            !(`actual` in frame) ||
            frame.phase !== `B` ||
            !(`actual` in first)
          )
            return o
          return { ...o, value: { ...frame, actual: first.actual } }
        }),
    },
  ],
})
