/**
 * Inline code retains authored line spacing under createShadcnThemeOptions.
 * This finite receiver observes the actual distance between matching source
 * runs on successive mixed source/code lines, rather than a CSS declaration.
 *
 * createShadcnThemeOptions(theme) // → text-sm mixed lines advance35px when base16px and leading2.5
 *
 * A root's40px leading can leak into its14px utility's code while leaving
 * source-only lines at35px. The normal and medium main/portal sources share
 * the same authored reference leading, independent of their physical font em.
 * The model multiplies the native14/16request by authored base and leading.
 * It reads no emitted declarations, public role estimates or production math.
 *
 * The enumerated histories use supplied exact Josefin400/500normal sources,
 * Source Code Pro, both sheet orders and retained widths around640px with
 * return. The14px native request is unchanged at those widths. At every frame
 * the check compares source-only and mixed-line periods with the same35px,
 * and preserves independently predicted source/code dimensions and identities.
 * A direct code element with its own text-sm request also keeps35px rather
 * than inheriting the40px root; its glyph size/identity stays independently
 * checked. The existing broader utility histories remain intact in their companion.
 *
 * This is selected receiving under the existing authored-leading promise.
 * Other sizes, fonts, tight/large mixed-line struts, missing measurement,
 * control/paint/wrap and other platforms remain unreceived here. The separate
 * healthy72px mixed-line inflation remains open; this check does not remove
 * it, promise computed inline-leading equality or require a private variable.
 */
import { afterAll } from "vitest"
import { codeAnchors } from "./code-font-inputs.ts"
import { prediction } from "./utility-code-model.mjs"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import {
  receiveUtilityCode,
  closeUtilityCode,
} from "./utility-code-receiver.mjs"
import { describeHistoryFailure } from "./browser-history.ts"
afterAll(closeUtilityCode)
const histories = [`outer-first`, `outer-last`].map((sheetOrder) => ({
  metadata: `all`,
  sheetOrder,
  baseLineHeight: 2.5,
  viewports: [639, 640, 641, 767, 639],
}))
const states = [
  `outer-first`,
  `outer-last`,
  `before-sm`,
  `at-sm`,
  `after-sm`,
  `return`,
  `normal`,
  `medium`,
  `portal`,
]
const model = (h) => ({
  period: 16 * (14 / 16) * h.baseLineHeight,
  widths: [...h.viewports],
  ids: [`main-regular`, `main-medium`, `portal-regular`, `portal-medium`],
  geometry: prediction(codeAnchors, h),
})
const law = `native utility mixed-line authored leading`
oracleProperty({
  id: `native-utility-mixed-leading`,
  owns: [`src/typography/shadcn.ts#createShadcnScalarThemeOptions`],
  law: {
    statement: `For every selected supplied exact-source utility line, inline code preserves authored physical line spacing and the selected normalized source/code glyph sizes and identities in each scope, through viewport changes and return.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21/22/23: inline code normalization preserves surrounding authored line height; native utility sizes retain their framework relationships and marked main/portal scopes remain independent.`,
    limits: `Two finite ready-source histories: Josefin400/500normal, native text-sm14/16of16px base, explicit2.5leading, Source Code Pro, both stylesheet orders,639/640/641/767/639viewports. This is a receiving subset of the existing leading law. Generic DIV large/tight mixed-line inflation remains separately open; no declaration-shape, computed inline-leading, paint/wrap/control/loading/cross-platform or unknown-font promise.`,
  },
  histories: { enumerated: histories, states },
  label: (h) => h.sheetOrder,
  model,
  reached: (h, trace) => {
    const value = trace.find((e) => e.checkpoint === `received`)?.value
    if (value?.kind !== `returned`) return []
    const frames = value.frames,
      ids = new Set(frames.flatMap((f) => f.specimens.map((s) => s.id)))
    return [
      h.sheetOrder,
      ...(frames.some((f) => f.width === 639) ? [`before-sm`] : []),
      ...(frames.some((f) => f.width === 640) ? [`at-sm`] : []),
      ...(frames.some((f) => f.width === 641) ? [`after-sm`] : []),
      ...(frames.length > 1 && frames[0].width === frames.at(-1).width
        ? [`return`]
        : []),
      ...(ids.has(`main-regular`) ? [`normal`] : []),
      ...(ids.has(`main-medium`) ? [`medium`] : []),
      ...(ids.has(`portal-regular`) ? [`portal`] : []),
    ]
  },
  driver: async (h, observe) => {
    try {
      observe(`received`, await receiveUtilityCode(h))
    } catch (cause) {
      observe(`acquisition`, { error: describeHistoryFailure(cause) })
      throw new Error(
        `Utility leading acquisition failed outside semantic comparison`,
        { cause }
      )
    }
  },
  check: (_h, trace, expected) => {
    const value = trace.find((e) => e.checkpoint === `received`)?.value
    const fail = (detail) => violation(`received`, JSON.stringify(detail), law)
    if (value?.kind !== `returned` || value.status !== `ready`)
      return fail({ outcome: value })
    if (value.pageErrors.length)
      throw Error(`Page acquisition errors:` + value.pageErrors.join(`;`))
    if (value.frames.length !== expected.widths.length)
      return fail({ frames: value.frames.length })
    for (let phase = 0; phase < expected.widths.length; phase++) {
      const f = value.frames[phase]
      if (!f.retained || f.width !== expected.widths[phase])
        return fail({ phase, width: f.width, retained: f.retained })
      // The extra authored-leading inputs must preserve exactly the same
      // source/code sizes and identities as the original source/code law.
      const font = (value) => value.split(`,`)[0].replaceAll(`"`, ``).trim()
      for (const p of expected.geometry[phase].roles) {
        const sample = f.specimens.find((s) => s.id === p.id)
        if (!sample) return fail({ phase, missing: p.id })
        const source = sample.sourceFirst
        const sourceEm =
          (source.width * p.source.unitsPerEm) / p.source.advances.Agypqj
        const wanted = p.sourceVariants.find(
          (s) => s.kind === `normal`
        ).physical
        if (
          !Number.isFinite(sourceEm) ||
          Math.abs(sourceEm - wanted) > 0.1 ||
          font(source.family) !== p.source.family ||
          source.weight !== p.source.weight ||
          source.style !== p.source.style
        )
          return fail({
            phase,
            id: p.id,
            kind: `source size/identity`,
            source,
            sourceEm,
            wanted,
          })
        for (const c of p.cases) {
          const actual = sample.code.find((a) => a.id === p.id + `/` + c.id)
          if (
            !actual ||
            !Number.isFinite(actual.width) ||
            Math.abs(actual.width - c.advance) > 0.025 ||
            font(actual.family) !== c.code.family ||
            actual.weight !== c.weight ||
            actual.style !== c.style
          )
            return fail({
              phase,
              id: p.id,
              kind: `code size/identity`,
              path: c.path,
              actual,
              wanted: c.advance,
            })
        }
      }
      const direct = f.directCode,
        directExpected = expected.geometry[phase].roles.find(
          (p) => p.id === `main-regular`
        ).cases[0]
      if (!direct) return fail({ phase, missing: `direct utility code` })
      const directPeriod = direct.last.top - direct.first.top
      if (
        !Number.isFinite(directPeriod) ||
        Math.abs(directPeriod - expected.period) > 0.1 ||
        !Number.isFinite(direct.first.width) ||
        Math.abs(direct.first.width - directExpected.advance) > 0.025 ||
        font(direct.first.family) !== directExpected.code.family ||
        direct.first.weight !== directExpected.weight ||
        direct.first.style !== directExpected.style
      )
        return fail({
          phase,
          kind: `direct utility code`,
          direct,
          period: directPeriod,
          authored: expected.period,
          wantedAdvance: directExpected.advance,
        })
      for (const id of expected.ids) {
        const s = f.specimens.find((s) => s.id === id)
        if (!s) return fail({ phase, missing: id })
        for (const [kind, first, last] of [
          [`mixed`, s.sourceFirst, s.sourceLast],
          [`source`, s.sourceOnlyFirst, s.sourceOnlyLast],
        ]) {
          const period = last.top - first.top
          if (
            !Number.isFinite(period) ||
            Math.abs(period - expected.period) > 0.1
          )
            return fail({
              phase,
              id,
              kind,
              actual: period,
              authored: expected.period,
            })
        }
      }
    }
    return pass
  },
  calibrations: [
    {
      name: `direct utility code line spacing changed`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((e) => {
          if (e.checkpoint !== `received`) return e
          const value = structuredClone(e.value)
          if (value.kind === `returned`)
            value.frames[0].directCode.last.top += 2
          return { ...e, value }
        }),
    },
    {
      name: `authored-leading source size changed`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((e) => {
          if (e.checkpoint !== `received`) return e
          const value = structuredClone(e.value)
          if (value.kind === `returned`)
            value.frames[0].specimens[0].sourceFirst.width += 4
          return { ...e, value }
        }),
    },
    {
      name: `authored-leading code size changed`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((e) => {
          if (e.checkpoint !== `received`) return e
          const value = structuredClone(e.value)
          if (value.kind === `returned`)
            value.frames[0].specimens[0].code[0].width += 1
          return { ...e, value }
        }),
    },
    {
      name: `mixed source baseline spacing changed`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((e) => {
          if (e.checkpoint !== `received`) return e
          const value = structuredClone(e.value)
          if (value.kind === `returned`)
            value.frames[0].specimens.find(
              (s) => s.id === `main-regular`
            ).sourceLast.top += 2
          return { ...e, value }
        }),
    },
  ],
})
