// oracle-browsers: chromium

/**
 * This oracle owns automatic native-input correction after the selected
 * face loads, including a still-pending unrelated face. It calls the public
 * browser collaborator and compares with a separately synchronized equal
 * control. It owns observeControlInputs and its static call tree.
 *
 * ```ts
 * observeControlInputs(fixedScope) // → automatic correction matches fresh synchronization after the input face loads
 * stopObserving() // → later face completion leaves the removed correction absent
 * ```
 * Why should a loaded input wait for an unrelated heading? Both faces can be
 * in one FontFaceSet cycle even though only the input's face has completed.
 * The selected-face checkpoint is owed before global readiness. Raw physical
 * 22px sizing is deliberate: this lifecycle relation does not fit fallback
 * size or replace authored reference geometry.
 *
 * For every supported loaded input in this finite receiver, automatic
 * lifecycle correction matches fresh synchronization within .01px. For every
 * disposed observer in this receiver, later completion leaves its correction
 * absent. These strengthen the existing native-input placement/cleanup laws;
 * their authority is the same November22/23 native-control direction.
 *
 * The pure model predicts resource states from the delivery order. The
 * comparison is relational: equal controls with one selected loaded source
 * owe equal correction, independent of the production subscription design.
 * Exact source hashes and Chromium platform-font observations establish the
 * receiving premise. Histories deliver the selected face first, deliver or
 * fail the unrelated face first, or dispose before selected completion. Two
 * neighbors add a selected face during an existing cycle without DOM mutation,
 * or attach the observer after both requests already started.
 * The driver records automatic geometry before synchronizing only the twin.
 * Initial ResizeObserver work finishes with both requests held. Checkpoints
 * use face promises and rendering opportunities, never global ready or sleeps.
 *
 * Limits: bounded Chromium native-input receiver, two exact static normal400
 * fonts, physical22px, line-height normal, fixed frame/root and DPR1. It does
 * not receive full adapter CSS, other engines/OSes, arbitrary fallback fitting,
 * caret paint, cached faces, arbitrary registrations or prepared aliases. Browser bundling
 * receives Vite-projected source through the pinned test-only Node runtime bridge.
 * Only selected generated switches are received; broader mutation coverage and
 * optional-chain/coercive-reference transport remain outside this evidence.
 */
import { oracleProperty, type Observation } from "@tanstack/oracles"
import {
  receivePartialFont,
  type FontSnapshot,
} from "./partial-font-refresh-driver"
import {
  partialFontModel,
  type PartialFontHistory,
} from "./partial-font-refresh-model"

const placement: PartialFontHistory[] = [
  `playfair-display`,
  `work-sans`,
].flatMap((font) =>
  ([`selected-first`, `unrelated-first`, `unrelated-fails`] as const).map(
    (order) => ({
      font: font as PartialFontHistory[`font`],
      order,
      dispose: false,
    })
  )
)
// Append neighbors after the original list so its labels, enumeration indexes
// and calibration bindings retain their existing replay meaning.
const neighboring: PartialFontHistory[] = (
  [`playfair-display`, `work-sans`] as const
).flatMap((font) => [
  { font, order: `selected-first`, dispose: false, lateAdd: true },
  { font, order: `selected-first`, dispose: false, attachDuring: true },
])
const disposed: PartialFontHistory[] = [
  { font: `playfair-display`, order: `selected-first`, dispose: true },
  { font: `work-sans`, order: `selected-first`, dispose: true },
]
import { checkPartialFont, snapshot } from "./partial-font-refresh-check"

type LateRegistration = {
  selectedPresent: boolean
  unrelated: string
  ready: string
  afterSelectedPresent: boolean
  domMutations: number
}
type AttachDuring = { selected: string; unrelated: string; ready: string }

const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: preserve visible native-control geometry, protection, native sizes, overrides and editing. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: literal raw CSS stays physical; the adopted native-input placement law requires automatic lifecycle correction to match fresh synchronization. The existing native-input lifecycle checks retain removed corrections after cleanup.`

for (const cleanup of [false, true])
  oracleProperty({
    id: cleanup ? `partial-font-disposal` : `partial-font-refresh`,
    owns: [`src/typography/native-inputs.ts#observeControlInputs`],
    law: {
      statement: cleanup
        ? `For every disposed native-input observer in the finite receiver, later selected-face completion leaves the removed correction absent.`
        : `For every loaded native input in the finite receiver, automatic lifecycle correction matches fresh synchronization within 0.01px, including when an unrelated face remains pending.`,
      authority,
      limits: `Chromium minimal native receiver; Playfair Display/Work Sans static400normal, physical22px/normal leading, fixed392x44 frame and400x90 root, DPR1. Selected-first, unrelated-first, unrelated-failed-first, disposal-before-selection, late registration during an existing cycle, and attachment while both requests are pending only. No new fallback fitting target, full adapter receiving, other-engine/OS promise, cached/arbitrary new faces or exhaustive mutation-transport certification.`,
    },
    histories: {
      enumerated: cleanup ? disposed : [...placement, ...neighboring],
      states: cleanup
        ? [`disposed before selection`]
        : [
            `selected loaded unrelated pending`,
            `unrelated loaded first`,
            `unrelated failed first`,
            `selected added during loading`,
            `attached during loading`,
          ],
    },
    label: (h) =>
      `${h.font} ${h.order}${h.dispose ? ` disposed` : ``}${h.lateAdd ? ` late-added` : ``}${h.attachDuring ? ` attach-during-loading` : ``}`,
    timeout: 30000,
    model: partialFontModel,
    reached: (h, trace) => {
      const s = snapshot(trace, `selected settled`)
      if (s?.selected !== `loaded`) return []
      // A broken disposal must reach its behavioral check; it must not report
      // a placement-only state that this cleanup property does not declare.
      if (h.dispose)
        return snapshot(trace, `disposed`)?.auto.offset === ``
          ? [`disposed before selection`]
          : []
      if (s.unrelated === `loading` && s.ready === `pending`) {
        const states = [`selected loaded unrelated pending`]
        const registration = trace.find(
          (entry) => entry.checkpoint === `late registration`
        )?.value as LateRegistration | undefined
        if (
          h.lateAdd &&
          registration &&
          !registration.selectedPresent &&
          registration.unrelated === `loading` &&
          registration.ready === `pending` &&
          registration.afterSelectedPresent &&
          registration.domMutations === 0
        )
          states.push(`selected added during loading`)
        const attached = trace.find(
          (entry) => entry.checkpoint === `attached during loading`
        )?.value as AttachDuring | undefined
        if (
          h.attachDuring &&
          attached?.selected === `loading` &&
          attached.unrelated === `loading` &&
          attached.ready === `pending`
        )
          states.push(`attached during loading`)
        return states
      }
      if (s.unrelated === `loaded`) return [`unrelated loaded first`]
      if (s.unrelated === `error`) return [`unrelated failed first`]
      return []
    },
    driver: receivePartialFont,
    check: checkPartialFont,
    calibrations: [
      ...[
        `sources`,
        `browser identity`,
        `requests`,
        `initial`,
        `selected settled`,
        `fresh comparison`,
        `cleanup`,
        ...(cleanup ? [`disposed`] : []),
      ].map((checkpoint) => ({
        name: `missing ${checkpoint} evidence`,
        law:
          checkpoint === `sources` || checkpoint === `requests`
            ? `receiver premise`
            : `receiver failure`,
        history: { enumerated: 0 },
        corrupt: (trace: readonly Observation[]) =>
          trace.filter((entry) => entry.checkpoint !== checkpoint),
      })),
      ...[
        `sources`,
        `browser identity`,
        `requests`,
        `initial`,
        `selected settled`,
        `fresh comparison`,
        `cleanup`,
        ...(cleanup ? [`disposed`] : []),
      ].flatMap((checkpoint) =>
        [null, undefined].map((value) => ({
          name: `${checkpoint} payload ${String(value)}`,
          law:
            checkpoint === `sources` || checkpoint === `requests`
              ? `receiver premise`
              : `receiver failure`,
          history: { enumerated: 0 },
          corrupt: (trace: readonly Observation[]) =>
            trace.map((entry) =>
              entry.checkpoint === checkpoint ? { ...entry, value } : entry
            ),
        }))
      ),
      ...[`selected settled`, `fresh comparison`].map((checkpoint) => ({
        name: `${checkpoint} automatic snapshot absent`,
        law: `receiver failure`,
        history: { enumerated: 0 },
        corrupt: (trace: readonly Observation[]) =>
          trace.map((entry) =>
            entry.checkpoint === checkpoint
              ? {
                  ...entry,
                  value: { ...(entry.value as FontSnapshot), auto: null },
                }
              : entry
          ),
      })),
      {
        name: `comparison without receiving premises`,
        law: `receiver failure`,
        history: { enumerated: 0 },
        corrupt: (trace: readonly Observation[]) =>
          trace.filter((entry) =>
            [`fresh comparison`, `cleanup`].includes(entry.checkpoint)
          ),
      },
      ...(cleanup
        ? [
            ...[`none`, `cleanup error`, `driver error`].map((later) => ({
              name: `immediate disposal retained before ${later}`,
              law: `disposed correction`,
              history: { enumerated: 0 },
              corrupt: (trace: readonly Observation[]) => {
                const result = trace.map((entry) => {
                  if (entry.checkpoint === `disposed`)
                    return {
                      ...entry,
                      value: {
                        ...(entry.value as FontSnapshot),
                        auto: {
                          ...(entry.value as FontSnapshot).auto,
                          offset: `1px`,
                        },
                      },
                    }
                  if (
                    later === `cleanup error` &&
                    entry.checkpoint === `cleanup`
                  )
                    return {
                      ...entry,
                      value: {
                        errors: [`injected cleanup error`],
                        pageErrors: [],
                      },
                    }
                  return entry
                })
                if (later === `driver error`)
                  result.push({
                    checkpoint: `driver error`,
                    value: `injected later failure`,
                  })
                return result
              },
            })),
            {
              name: `disposed correction reapplied`,
              law: `disposed correction`,
              history: { enumerated: 0 },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((entry) =>
                  entry.checkpoint === `fresh comparison`
                    ? {
                        ...entry,
                        value: {
                          ...(entry.value as FontSnapshot),
                          auto: {
                            ...(entry.value as FontSnapshot).auto,
                            offset: `1px`,
                          },
                        },
                      }
                    : entry
                ),
            },
          ]
        : [
            ...[
              { checkpoint: `late registration`, enumerated: 6 },
              { checkpoint: `attached during loading`, enumerated: 7 },
            ].map(({ checkpoint, enumerated }) => ({
              name: `missing ${checkpoint} evidence`,
              law: `receiver premise`,
              history: { enumerated },
              corrupt: (trace: readonly Observation[]) =>
                trace.filter((entry) => entry.checkpoint !== checkpoint),
            })),
            {
              name: `pre-reference automatic correction stale`,
              law: `fresh correction`,
              history: { enumerated: 0 },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((entry) =>
                  entry.checkpoint === `selected settled`
                    ? {
                        ...entry,
                        value: {
                          ...(entry.value as FontSnapshot),
                          auto: {
                            ...(entry.value as FontSnapshot).auto,
                            offset: `${parseFloat((entry.value as FontSnapshot).auto.offset) + 1.5}px`,
                            inputTop:
                              (entry.value as FontSnapshot).auto.inputTop + 1.5,
                          },
                        },
                      }
                    : entry
                ),
            },
            {
              name: `loaded automatic correction stale`,
              law: `fresh correction`,
              history: { enumerated: 1 },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((entry) =>
                  entry.checkpoint === `fresh comparison`
                    ? {
                        ...entry,
                        value: {
                          ...(entry.value as FontSnapshot),
                          auto: {
                            ...(entry.value as FontSnapshot).auto,
                            offset: `${parseFloat((entry.value as FontSnapshot).auto.offset) + 1}px`,
                          },
                        },
                      }
                    : entry
                ),
            },
          ]),
    ],
  })
