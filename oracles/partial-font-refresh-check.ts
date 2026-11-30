// Shared receiving checks. Resource scheduling is predicted by the pure model;
// snapshots and source receipts remain observations, never expected geometry.
import { pass, violation, type Observation } from "@tanstack/oracles"
import type {
  ControlSnapshot,
  FontSnapshot,
} from "./partial-font-refresh-driver"
import type { PartialFontHistory } from "./partial-font-refresh-model"
import { partialFontModel } from "./partial-font-refresh-model"

export function snapshot(trace: readonly Observation[], name: string) {
  const value = trace.find((entry) => entry.checkpoint === name)?.value
  return validSnapshot(value) ? value : undefined
}
// A checkpoint name alone is not receiving evidence. Validate the data needed
// by the relation before treating a driver observation as a complete snapshot.
function validControl(value: unknown): value is ControlSnapshot {
  if (!value || typeof value !== `object`) return false
  const v = value as ControlSnapshot
  return (
    [`offset`, `fontSize`, `lineHeight`, `family`].every(
      (key) => typeof v[key as keyof ControlSnapshot] === `string`
    ) &&
    Number.isFinite(v.inputTop) &&
    [v.root, v.frame, v.input].every(
      (box) => box && Number.isFinite(box.width) && Number.isFinite(box.height)
    ) &&
    Array.isArray(v.padding) &&
    v.padding.length === 4 &&
    v.padding.every((part) => typeof part === `string`)
  )
}
function validSnapshot(value: unknown): value is FontSnapshot {
  if (!value || typeof value !== `object`) return false
  const v = value as FontSnapshot
  return (
    validControl(v.auto) &&
    validControl(v.fresh) &&
    [
      `selected`,
      `unrelated`,
      `selectedPromise`,
      `unrelatedPromise`,
      `ready`,
      `setStatus`,
    ].every((key) => typeof v[key as keyof FontSnapshot] === `string`) &&
    Array.isArray(v.pageErrors) &&
    v.pageErrors.every((error) => typeof error === `string`) &&
    v.platform &&
    [v.platform.auto, v.platform.fresh].every(
      (fonts) =>
        Array.isArray(fonts) &&
        fonts.every(
          (font) =>
            font &&
            typeof font.familyName === `string` &&
            typeof font.postScriptName === `string` &&
            typeof font.isCustomFont === `boolean`
        )
    )
  )
}
interface LateRegistration {
  selectedPresent: boolean
  selectedStatus: string
  unrelated: string
  ready: string
  setStatus: string
  afterSelectedPresent: boolean
  afterSelectedStatus: string
  domMutations: number
}
interface AttachDuring {
  selected: string
  unrelated: string
  ready: string
  setStatus: string
  offset: string
}
interface SourceReceipt {
  selected: { family: string; postscript: string; resource: string }
  unrelated: { resource: string }
  nativeInputsSHA256: string
}
export const checkPartialFont = (
  _h: PartialFontHistory,
  trace: readonly Observation[],
  expected: ReturnType<typeof partialFontModel>
) => {
  const initial = snapshot(trace, `initial`)
  const selected = snapshot(trace, `selected settled`)
  const comparison = snapshot(trace, `fresh comparison`)
  const fail = (checkpoint: string, reason: string, law = `fresh correction`) =>
    violation(checkpoint, reason, law)
  // Judge an already-recorded violated checkpoint before completeness or
  // cleanup, so a later receiver/teardown failure cannot replace it.
  if (initial && expected.lateAdd) {
    const registration = trace.find(
      (entry) => entry.checkpoint === `late registration`
    )?.value as LateRegistration | undefined
    if (
      !registration ||
      registration.selectedPresent ||
      registration.selectedStatus !== `unloaded` ||
      registration.unrelated !== `loading` ||
      registration.ready !== `pending` ||
      registration.setStatus !== `loading` ||
      !registration.afterSelectedPresent ||
      registration.afterSelectedStatus !== `loading` ||
      registration.domMutations !== 0
    )
      return fail(
        `late registration`,
        `late selected-face inventory premise missing`,
        `receiver premise`
      )
  }
  if (initial && expected.attachDuring) {
    const attached = trace.find(
      (entry) => entry.checkpoint === `attached during loading`
    )?.value as AttachDuring | undefined
    if (
      !attached ||
      attached.selected !== `loading` ||
      attached.unrelated !== `loading` ||
      attached.ready !== `pending` ||
      attached.setStatus !== `loading` ||
      attached.offset !== ``
    )
      return fail(
        `attached during loading`,
        `pending-cycle attachment premise missing`,
        `receiver premise`
      )
  }
  if (initial) {
    const requests = trace.find((entry) => entry.checkpoint === `requests`)
      ?.value as string[] | undefined
    if (
      initial.selected !== `loading` ||
      initial.unrelated !== `loading` ||
      initial.ready !== `pending` ||
      initial.setStatus !== `loading` ||
      JSON.stringify(requests) !==
        JSON.stringify([`selected.woff2`, `unrelated.woff2`])
    )
      return fail(
        `initial`,
        `two held exact-face premise missing`,
        `receiver premise`
      )
  }
  const disposed = snapshot(trace, `disposed`)
  if (expected.disposed && disposed && disposed.auto.offset !== ``)
    return fail(
      `disposed`,
      `disposal did not remove correction`,
      `disposed correction`
    )
  if (selected) {
    const sources = trace.find((entry) => entry.checkpoint === `sources`)
      ?.value as SourceReceipt | undefined
    if (
      !sources ||
      sources.selected?.family !== _h.font ||
      !sources.selected.resource?.startsWith(`sha256:`) ||
      !sources.unrelated?.resource?.startsWith(`sha256:`) ||
      !sources.nativeInputsSHA256 ||
      selected.selected !== `loaded` ||
      selected.selectedPromise !== `fulfilled` ||
      selected.unrelated !== expected.unrelated ||
      selected.ready !== expected.ready ||
      selected.pageErrors.length ||
      [`auto`, `fresh`].some((role) => {
        const fonts = selected.platform[role as `auto` | `fresh`]
        return (
          !fonts.length ||
          fonts.some(
            (font) =>
              !font.isCustomFont ||
              font.postScriptName !== sources.selected.postscript
          )
        )
      })
    )
      return fail(
        `selected settled`,
        `exact selected-face premise missing`,
        `receiver premise`
      )
  }
  if (comparison) {
    const b = comparison.fresh
    // The automatic result must already be correct before the reference
    // intervention. Also retain the later check: synchronizing the twin
    // must not disturb the observer-owned control.
    for (const [checkpoint, a] of [
      [`selected settled`, selected?.auto],
      [`fresh comparison`, comparison.auto],
    ] as const) {
      if (!a) continue // Successful-history completeness is required below.
      if (expected.disposed) {
        if (a.offset !== ``)
          return fail(
            checkpoint,
            `disposed correction restored: ${a.offset}`,
            `disposed correction`
          )
        continue
      }
      if (
        JSON.stringify([
          a.root,
          a.frame,
          a.input,
          a.fontSize,
          a.lineHeight,
          a.family,
          a.padding,
        ]) !==
        JSON.stringify([
          b.root,
          b.frame,
          b.input,
          b.fontSize,
          b.lineHeight,
          b.family,
          b.padding,
        ])
      )
        return fail(checkpoint, `receiver controls differ`, `receiver premise`)
      if (
        !Number.isFinite(parseFloat(a.offset)) ||
        !Number.isFinite(parseFloat(b.offset)) ||
        Math.abs(parseFloat(a.offset) - parseFloat(b.offset)) >
          expected.tolerance ||
        Math.abs(a.inputTop - b.inputTop) > expected.tolerance
      )
        return fail(
          checkpoint,
          `stale automatic correction: auto ${a.offset}/${a.inputTop}, fresh ${b.offset}/${b.inputTop}`
        )
    }
  }
  const teardown = trace.find((entry) => entry.checkpoint === `cleanup`)
    ?.value as { errors: string[]; pageErrors: string[] } | undefined
  if (teardown?.errors.length || teardown?.pageErrors.length)
    return fail(`cleanup`, JSON.stringify(teardown), `receiver failure`)
  // A failed acquisition is a driver/setup error, not a claimed product RED.
  if (trace.some((entry) => entry.checkpoint === `driver error`)) return pass
  const required = [
    `sources`,
    `browser identity`,
    `requests`,
    `initial`,
    ...(expected.lateAdd ? [`late registration`] : []),
    ...(expected.attachDuring ? [`attached during loading`] : []),
    ...(expected.disposed ? [`disposed`] : []),
    `selected settled`,
    `fresh comparison`,
    `cleanup`,
  ]
  const missing = required.filter((checkpoint) => {
    const value = trace.find((entry) => entry.checkpoint === checkpoint)?.value
    if (value === null || value === undefined) return true
    return [
      `initial`,
      `disposed`,
      `selected settled`,
      `fresh comparison`,
    ].includes(checkpoint)
      ? !validSnapshot(value)
      : false
  })
  if (missing.length)
    return fail(
      `complete`,
      `missing receiver checkpoints: ${missing.join(`, `)}`,
      `receiver failure`
    )
  return pass
}
