// oracle-browsers: chromium

/**
 * Native same-element sx font-size stays physical on MUI Typography roots,
 * checked after each live render and native/recipe viewport update. This owns
 * the MUI callback/normalization boundary; root code/kbd/samp/em are distinct
 * from independently managed descendants, which are absent from these targets.
 *
 * createMuiThemeOptions(theme) // → sx={{fontSize:11}} renders physical 11px
 * // → sx={{fontSize:0}} renders zero; omission restores native default
 * // → normalized body/h1 neighbors keep their independent source/leading
 *
 * Numeric 0 cannot mean absence. A raw request survives native 600/900px and
 * typography 640/960px transitions, source updates and a return to earlier
 * width. Removing the request restores an identical no-request native root.
 * The same actual target node survives these updates.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: raw CSS sizing
 * stays physical; library settings/size APIs normalize; arbitrary raw CSS does
 * not owe normalized placement. Ordinary same-element native sx is received;
 * no descendant, selector or CSS representation requirement is imposed.
 *
 * A pure input model resolves finite numeric/px/rem/native responsive/callback
 * requests using authored root size and public native breakpoints. Original
 * measured face inputs independently predict physical text advances. Neighbor
 * sizes use the adopted 5:3 apparent-size model, with authored line heights.
 * Actual production callbacks execute inside real React/MUI in Chromium.
 *
 * Each of the 84 full 19-action histories remains unchanged. Another 84
 * first-checkpoint histories execute the same real index0 render and stop at
 * that independently owed boundary. Full default-code normalization, arbitrary CSS,
 * descendants, other adapters/OS/browsers, focus, native input paint and
 * normalized protection of raw targets are not certified.
 */
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import {
  histories,
  actions,
  actionsFor,
  tags,
  forms,
  type NativeSxPlan,
} from "./native-sx-plan"
import { model, rawSize } from "./native-sx-model"
import {
  receiveNativeSx,
  closeNativeSx,
  NativeSxReceivingError,
  type NativeSxFrame,
  type NativeSxReceivingSummary,
} from "./native-sx-driver"
import type { NativeSxText } from "./native-sx-fixture"

afterAll(closeNativeSx)
const near = (a: number, b: number) =>
  Number.isFinite(a) && Math.abs(a - b) < 0.15
const exactFace = (sample: NativeSxText, resource: string) =>
  sample.platformFonts.length === 1 &&
  sample.platformFonts[0].isCustomFont &&
  sample.platformFonts[0].resources.length === 1 &&
  sample.platformFonts[0].resources[0] === resource
oracleProperty<NativeSxPlan, ReturnType<typeof model>>({
  id: `native-same-element-sx-physical-size`,
  owns: [`src/typography/mui.ts`, `src/typography/font-normalization.ts`],
  law: {
    statement: `For every supported same-element native sx font-size request, the actual root keeps the independently resolved physical size at every rendered update; zero is a value, omission/undefined/removal restore the no-request native default, and library-sized neighbors retain their independent normalized typography.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: raw CSS font-size remains physical; normalized sizing comes from the library. The parent explicitly included ordinary supported same-element native sx receiving. docs/apparent-size-law.md: adopted 5:3 apparent-size model with authored leading preserved.`,
    limits: `Finite 168-history MUI Chromium/macOS receiver: all 84 full 19-action histories plus 84 separate first-checkpoint histories. Raw roots use authored regular upright 400 with native prose/code families; arbitrary selectors/descendants, normalized raw-target placement, full default code normalization and other platforms unverified.`,
  },
  histories: {
    enumerated: histories,
    states: [
      ...tags.map((tag) => `root-` + tag),
      ...forms.map((form) => `form-` + form),
      `zero`,
      `fractional`,
      `undefined`,
      `omitted`,
      `restored`,
      `native-threshold`,
      `recipe-threshold`,
      `source-update`,
      `return-width`,
      `first-checkpoint`,
    ],
  },
  model,
  reached: (h, trace) => [
    `root-` + h.tag,
    `form-` + h.form,
    ...(actionsFor(h).some((a) => rawSize(h, a) === 0) ? [`zero`] : []),
    ...(h.value === 13.375 ? [`fractional`] : []),
    ...(h.steps !== 1 &&
    trace.filter((o) => o.checkpoint === `rendered`).length === actions.length
      ? [
          `undefined`,
          `omitted`,
          `restored`,
          `native-threshold`,
          `recipe-threshold`,
          `source-update`,
          `return-width`,
        ]
      : []),
    ...(h.steps === 1 &&
    trace.filter((o) => o.checkpoint === `rendered`).length === 1
      ? [`first-checkpoint`]
      : []),
  ],
  driver: async (h, observe) => {
    const outcome = await receiveNativeSx(h, (frame) =>
      observe(`rendered`, frame)
    )
    observe(`receiving`, {
      ok: outcome.ok,
      failedStage: outcome.failedStage ?? null,
      errors: outcome.errors,
      completedFrames: outcome.frames.length,
    } satisfies NativeSxReceivingSummary)
  },
  check: (_h, trace, expected) => {
    const fail = (s: string) =>
      violation(`rendered`, s, `same-element physical sizing`)
    const frames = trace.filter((o) => o.checkpoint === `rendered`)
    // Compare completed geometry before a later receiving error or missing
    // tail. Receiving failures stay outside the typography rejection channel.
    for (const [index, item] of frames.entries()) {
      const a = item.value as NativeSxFrame,
        e = expected[index]
      if (
        !e ||
        a.index !== index ||
        a.viewport !== e.width ||
        !near(a.rootSize, 20) ||
        !a.sameTarget ||
        a.pageErrors.length
      )
        throw new NativeSxReceivingError(
          `premise`,
          { completedFrames: index, frame: a },
          Error(`Native sx receiving premise/continuity mismatch`)
        )
      if (e.raw.size !== null) {
        if (
          !near(a.target.size, e.raw.size) ||
          !near(a.target.range.width, e.raw.advance!)
        )
          return fail(
            `${index}: raw root physical size/advance ${a.target.size}/${a.target.range.width}; expected ${e.raw.size}/${e.raw.advance}`
          )
        if (
          a.target.family !== e.raw.family ||
          a.target.weight !== e.raw.weight ||
          a.target.style !== e.raw.style
        )
          return fail(`${index}: authored native raw target source changed`)
        if (e.raw.size > 0 && !exactFace(a.target, e.raw.resource))
          return fail(`${index}: raw target exact source unverified`)
      } else if (
        !near(a.target.size, a.twin.size) ||
        !near(a.target.range.width, a.twin.range.width) ||
        a.target.family !== a.twin.family ||
        a.target.weight !== a.twin.weight ||
        a.target.style !== a.twin.style
      )
        return fail(
          `${index}: removed/undefined/omitted request did not restore no-request native default`
        )
      for (const role of [`body`, `heading`] as const) {
        const n = a.neighbors[role],
          m = e.neighbors[role]
        if (
          !near(n.size, m.size) ||
          !near(n.advance, m.advance) ||
          !near(n.lineDistance, m.line) ||
          n.family !== m.family ||
          n.weight !== m.weight ||
          n.style !== m.style ||
          !exactFace(n, m.resource)
        )
          return fail(
            `${index}/${role}: normalized neighbor ${JSON.stringify(n)} expected ${JSON.stringify(m)}`
          )
      }
    }
    const receiving = trace.find((o) => o.checkpoint === `receiving`)?.value as
      | NativeSxReceivingSummary
      | undefined
    if (
      !receiving?.ok ||
      Object.values(receiving.errors).some((errors) => errors.length)
    )
      throw new NativeSxReceivingError(
        receiving?.failedStage ?? `receiving`,
        receiving,
        Error(`Native sx receiving failed after completed prefix`)
      )
    if (frames.length !== expected.length)
      throw new NativeSxReceivingError(
        `completeness`,
        { completedFrames: frames.length, expected: expected.length },
        Error(`Native sx receiving ended before all actions`)
      )
    return pass
  },
  calibrations: [
    {
      name: `physical zero silently omitted`,
      law: `same-element physical sizing`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((item, index) => {
          const a = item.value as NativeSxFrame
          return index
            ? item
            : { ...item, value: { ...a, target: { ...a.target, size: 11 } } }
        }),
    },
    {
      name: `normalized neighbor weakened while raw target fits`,
      law: `same-element physical sizing`,
      history: { enumerated: 1 },
      corrupt: (trace) =>
        trace.map((item, index) => {
          const a = item.value as NativeSxFrame
          return index
            ? item
            : {
                ...item,
                value: {
                  ...a,
                  neighbors: {
                    ...a.neighbors,
                    body: { ...a.neighbors.body, size: 99 },
                  },
                },
              }
        }),
    },
  ],
})
