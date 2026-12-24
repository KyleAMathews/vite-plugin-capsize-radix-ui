/**
 * The existing surface handoff law is observed on captured returned packets at
 * surface. This scratch receiving prototype adds actual bare h6, selected scope
 * and real Radix body/heading geometry without removing canonical structural
 * gates. All original generated input axes and budgets remain registered.
 * Kyle Mathews' actual instruction says oracles should prescribe behavioral
 * guarantees and leave production free within them. The audit applies that
 * principle here: aliases may serialize differently, and update/replacement
 * may perform different native operations, while rendering and selected-slot
 * results stay promised. Exact CSS and create/append counts are diagnostic.
 *
 * new Typography(theme).toString({adapter:'radix',scope:'#preview'})
 * // → h6 uses its heading role; native sizes retain native roles in that scope
 *
 * Reversing two class exclusions in :where changes no match or specificity.
 * Raw API/injection writes remain separate from deliberately transformed browser
 * packets. A fourth product frame parses the raw selected injected node text.
 * Selected id/cardinality and result are native-document observations; matching
 * typography does not require matching serialization. A browser receives JSON,
 * returned CSS, alias and injected text independently; an isolated
 * clean frame receives only input-derived font requests, sizes and leading.
 * Each route is independently checked against that clean provider and the
 * original pure surface model. Common-mode wrong h6 leading cannot hide behind
 * route equality. Font bytes/host CSS/topology/shaping are received premises.
 * Exact custom-font selection and independent source-derived advances establish
 * the clean premise before product geometry. Raw stylesheet/source diagnostics
 * are retained losslessly outside the public trace; all checked public facts
 * stay in it. Diagnostic write errors preserve the constructed law/checkpoint.
 * Per-history CDP sessions detach independently during cleanup. Native A-only
 * receiving replaces the incomplete simulated-document premise. Completed API,
 * native and rendered prefixes stay visible before later acquisition failures.
 * This first step observes size, leading, family, weight and color. It does not
 * replace profile, composition, inline-code, pressure, full scope nesting or
 * control observations. No canonical gate retirement or full campaign claim.
 */
import { afterAll, expect } from "vitest"
import { acquire } from "./public-api-receiver"
import { behaviorLaw } from "./behavior-law"
import { checkLifecycle } from "./lifecycle-check"
import { receiveLifecycle, closeLifecycle } from "./lifecycle-receiver"
import {
  initialObservation,
  surfaceObservation,
  type PublicInitial,
  type PublicFrame,
} from "./lifecycle-observations"
import type { ReceivingSummary, LifecycleOutcome } from "./lifecycle-types"
import crypto from "node:crypto"
import { writeReceipt } from "./receipt-store"
import { exactSelection, hasGlyphEvidence } from "./font-receiving"
import { captureVerdict } from "./capture-verdict"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import {
  histories,
  model,
  reached as sourceReached,
  type History,
} from "./surface-input-model"
import {
  receive,
  closeReceiver,
  type SurfaceReceiving,
} from "./surface-receiver"
import {
  plan as targetModel,
  predictsAdvance,
  sameFamily,
} from "./surface-target-model"
import { literalSize } from "./font-size-grid-model"
afterAll(closeReceiver)
afterAll(closeLifecycle)
type RawSuccess = {
  ok: true
  options: unknown
  defaultScale: { fontSize: string; lineHeight: string }
  defaultRhythm: string
  referenceSizes: number[]
  extraReferenceSizes: number[]
  json: Record<string, Record<string, string>>
  css: string
  alias: string
  steps: number[]
  profiles: unknown
}
type RawFailure = { ok: false; error: unknown }
type RawOutcome = RawSuccess | RawFailure
type Received = Awaited<ReturnType<typeof receive>>
type PublicReceived = Omit<SurfaceReceiving, `frames`> & {
  frames: Record<string, Omit<Received[`frames`][string], `receipt`>>
}
type PublicSuccess = Omit<RawSuccess, `json` | `css` | `alias`> & {
  native?: {
    initial?: PublicInitial
    frames: PublicFrame[]
    receiving?: ReceivingSummary
  }
  mode: string
  received?: PublicReceived
}
type PublicOutcome = RawFailure | PublicSuccess
const mode = process.env.SURFACE_PROBE_MODE ?? `original`
if (![`original`, `reorder`, `wrong-h6`].includes(mode))
  throw Error(`Unknown scratch mode ` + mode)
const productRoutes = (h: History) =>
  h.document === `server`
    ? [`api`, `css`, `alias`]
    : [`api`, `css`, `alias`, `injected`]
const extra = [
  `actual-h6-flow`,
  `actual-h6-prose`,
  `actual-scope`,
  `actual-native-roles`,
  `actual-injected-css`,
]
const receivingHistories = {
  ...histories,
  states: [...histories.states, ...extra],
  constructed: histories.constructed.map((c) =>
    c.name === `generic stacks` ? { ...c, enters: [...c.enters, ...extra] } : c
  ),
}
function changed(h: History, o: RawSuccess) {
  const m = model(h),
    before = `:where(${m.scope}) h6:where(:not(.rt-Heading):not(.MuiTypography-root))`,
    after = `:where(${m.scope}) h6:where(:not(.MuiTypography-root):not(.rt-Heading))`
  let json = o.json,
    css = o.css,
    alias = o.alias
  if (mode === `reorder`) {
    if (!Object.hasOwn(json, before) || Object.hasOwn(json, after))
      throw Error(`Positive rewrite map premise missing/collision`)
    json = Object.fromEntries(
      Object.entries(json).map(([key, value]) => [
        key === before ? after : key,
        value,
      ])
    )
    const a = `) h6:where(:not(.rt-Heading):not(.MuiTypography-root))`,
      b = `) h6:where(:not(.MuiTypography-root):not(.rt-Heading))`
    if (!css.includes(a) || !alias.includes(a))
      throw Error(`Positive rewrite string premise missing`)
    css = css.replaceAll(a, b)
    alias = alias.replaceAll(a, b)
  } else if (mode === `wrong-h6`) {
    json = {
      ...json,
      [before]: { ...json[before], "line-height": `${m.body(-0.25)}px` },
    }
    const bad = `\n${before}{line-height:${m.body(-0.25)}px!important}`
    css += bad
    alias += bad
  }
  return { json, css, alias }
}
// Public projection keeps every value this check judges. Raw returned CSS/JSON,
// injected source, the legacy structural diagnostic and transport receipts are
// losslessly content-addressed artifacts, not framework determinism observations.
const projectPublic = (o: RawSuccess) => {
  const { json, css, alias, ...publicValues } = o
  void json
  void css
  void alias
  return publicValues
}

const projectReceived = (r: SurfaceReceiving): PublicReceived => ({
  plan: r.plan,
  complete: r.complete,
  pageErrors: r.pageErrors,
  frames: Object.fromEntries(
    Object.entries(r.frames).map(([key, value]) => {
      const { receipt, ...frame } = value
      void receipt
      return [key, frame]
    })
  ),
})

const result = (trace: readonly Observation[]) =>
  trace.findLast((o) => o.checkpoint === `surface`)?.value as
    | PublicOutcome
    | undefined

oracleProperty({
  id: `surface-behavior-prototype`,
  owns: [`src/typography/typography.ts`, `src/typography/prose-styles.ts`],
  law: behaviorLaw,
  histories: receivingHistories,
  model: (h: History) => ({ ...model(h), surface: targetModel(h) }),
  reached: (h: History, trace: readonly Observation[]) => {
    const o = result(trace),
      frames = o?.ok ? o.received?.frames : undefined
    const has = (id: string) =>
      productRoutes(h).every((route) =>
        frames?.[route]?.targets.some((t) => t.id === id)
      )
    return [
      ...sourceReached(h),
      ...(has(`flow-h6`) ? [`actual-h6-flow`] : []),
      ...(has(`prose-h6`) ? [`actual-h6-prose`] : []),
      ...(productRoutes(h).every((route) => frames?.[route]?.root?.matches)
        ? [`actual-scope`]
        : []),
      ...(frames?.injected?.root?.matches ? [`actual-injected-css`] : []),
      ...(has(`flow-native-heading-7`) && has(`prose-native-body-3`)
        ? [`actual-native-roles`]
        : []),
    ]
  },
  driver: async (h: History, observe) => {
    const acquired: unknown[] = []
    acquire(h, (_checkpoint, value) => acquired.push(value))
    const original = acquired[0] as RawOutcome
    if (!original?.ok) {
      observe(`surface`, original)
      return
    }
    let progress: PublicSuccess = { ...projectPublic(original), mode }
    observe(`surface`, progress)
    let initial: PublicInitial | undefined,
      native: LifecycleOutcome | undefined,
      received: Received | undefined,
      partial: SurfaceReceiving | undefined,
      packet: ReturnType<typeof changed> | undefined,
      receivingError: unknown
    const frames: PublicFrame[] = []
    try {
      native = await receiveLifecycle(
        h,
        (frame) => {
          frames.push(surfaceObservation(frame))
          progress = { ...progress, native: { initial, frames: [...frames] } }
          observe(`surface`, progress)
        },
        (value) => {
          initial = initialObservation(value)
          progress = { ...progress, native: { initial, frames: [] } }
          observe(`surface`, progress)
        },
        true
      )
      progress = {
        ...progress,
        native: {
          initial,
          frames: [...frames],
          receiving: {
            ok: native.ok,
            errors: native.errors,
            pageErrors: native.pageErrors,
          },
        },
      }
      observe(`surface`, progress)
      const rawFrame = native.frames[0]
      if (
        !native.ok ||
        !rawFrame ||
        (`productError` in rawFrame && rawFrame.productError)
      )
        return
      packet = changed(h, original)
      const injected =
        `raw` in rawFrame ? (rawFrame.raw.selected[0]?.text ?? ``) : undefined
      received = await receive(
        h,
        { ...packet, ...(h.document === `server` ? {} : { injected }) },
        (value) => {
          partial = value
          progress = { ...progress, received: projectReceived(value) }
          observe(`surface`, progress)
        }
      )
      progress = { ...progress, received: projectReceived(received) }
      observe(`surface`, progress)
    } catch (value) {
      const error = value as Error & {
        stage?: string
        cleanup?: unknown
        partialFrames?: unknown
      }
      receivingError = {
        name: error.name,
        message: error.message,
        stack: error.stack,
        stage: error.stage,
        cleanup: error.cleanup,
        partialFrames: error.partialFrames,
      }
      throw value
    } finally {
      const directory = process.env.SURFACE_CAMPAIGN_RECEIPT_DIR
      if (directory)
        writeReceipt(directory, crypto.randomUUID(), {
          history: h,
          mode,
          original,
          native,
          receivingPacket: packet,
          received: received ?? partial,
          receivingError,
          test: expect.getState().currentTestName,
        })
    }
  },
  check: (h: History, trace, m) => {
    const o = result(trace),
      fail = (message: string) =>
        captureVerdict(h, violation(`surface`, message, `CSS handoff`))
    if (!o) throw Error(`Surface receiving did not deliver its observation`)
    if (!o.ok) return fail(`valid public call did not return`)
    if (JSON.stringify(o.options) !== JSON.stringify(m.o))
      return fail(`public options lose defaults or authored values`)
    const near = (a: number, b: number) =>
      Number.isFinite(a) && Math.abs(a - b) < 1e-8
    if (
      // The default helper's fontSize is a snapped literal (snappedPx); the
      // model's base is raw, so compare against its literal.
      !near(parseFloat(o.defaultScale.fontSize), literalSize(m.base)) ||
      !near(parseFloat(o.defaultScale.lineHeight), m.body(0)) ||
      !near(parseFloat(o.defaultRhythm), m.rhythm(1))
    )
      return fail(`default helper arguments differ`)
    if (o.referenceSizes.length || o.extraReferenceSizes.length)
      return fail(`numeric themes require no normal measurements`)
    if (
      JSON.stringify(o.steps) !==
        JSON.stringify([-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2]) ||
      JSON.stringify(o.profiles) !==
        JSON.stringify({
          compact: { above: 1.3, below: 0.3, bleed: 2 },
          regular: { above: 1.5, below: 0.45, bleed: 2 },
          extended: { above: 2.4, below: 0.7, bleed: 2 },
        })
    )
      return fail(`public token/profile catalogue differs`)
    const n = o.native
    if (!n) throw Error(`Native injection receiving incomplete`)
    const nativeTrace: Observation[] = [
      ...(n.initial ? [{ checkpoint: `initial`, value: n.initial }] : []),
      ...n.frames.map((frame) => ({ checkpoint: `surface`, value: frame })),
      ...(n.receiving ? [{ checkpoint: `receiving`, value: n.receiving }] : []),
    ]
    const nativeVerdict = checkLifecycle(h, nativeTrace, [
      { phase: `A`, surface: m.surface },
    ])
    if (nativeVerdict.kind !== `pass`) return nativeVerdict
    const receiving = o.received
    if (!receiving?.frames?.clean) throw Error(`Surface receiving unavailable`)
    const expected = m.surface.targets
    // The target table is predicted independently from history by the model. Its
    // structure is receiving input, never emitted stylesheet or computed size.
    for (const route of productRoutes(h)) {
      const frame = receiving.frames[route],
        clean = receiving.frames.clean
      if (!frame) continue
      if (
        frame.targets.length !== expected.length ||
        clean.targets.length !== expected.length
      )
        throw Error(`Surface target coverage missing`)
      for (const target of expected) {
        const actual = frame.targets.find((t) => t.id === target.id),
          control = clean.targets.find((t) => t.id === target.id)
        if (!actual || !control)
          throw Error(`Missing surface target ` + target.id)
        for (const sample of [actual, control])
          if (
            sample.tracking !== `normal` ||
            sample.kerning !== `normal` ||
            sample.features !== `normal` ||
            sample.variations !== `normal` ||
            sample.optical !== `none` ||
            sample.ligatures !== `normal` ||
            ![`normal`, `100%`].includes(sample.stretch) ||
            sample.rendering !== `auto` ||
            sample.transform !== `none`
          )
            throw Error(`Surface shaping premise changed`)
        // Default system stack (decision 2026-12-04): names compared by
        // sameFamily; its advances aren't predicted (no font file).
        const system = !predictsAdvance(target.families)
        if (
          !sameFamily(target.families, actual.family, control.family) ||
          actual.weight !== control.weight ||
          actual.style !== control.style ||
          actual.color !== control.color
        )
          return fail(
            `${route}/${target.id}: wrong received font/weight/style/color`
          )
        if (
          !Number.isFinite(actual.line) ||
          Math.abs(actual.line - target.line) > 0.05
        )
          return fail(
            `${route}/${target.id}: line height ${actual.line} expected ${target.line}`
          )
        if (
          !Number.isFinite(control.line) ||
          Math.abs(control.line - target.line) > 0.05
        )
          throw Error(`Surface clean line premise failed ` + target.id)
        if (
          !system &&
          (!Number.isFinite(actual.advance) ||
            !Number.isFinite(control.advance) ||
            Math.abs(actual.advance - control.advance) > 0.05)
        )
          return fail(
            `${route}/${target.id}: original-size glyph advance ${actual.advance} expected clean ${control.advance}`
          )
      }
    }
    for (const route of productRoutes(h))
      for (const sample of receiving.frames[route]?.fontSamples ?? []) {
        if (!hasGlyphEvidence(sample))
          throw Error(
            `Surface live glyph evidence missing ` + route + `/` + sample.id
          )
        if (!exactSelection(sample))
          return fail(`${route}/${sample.id}: wrong selected glyph source`)
      }
    if (
      receiving.pageErrors.length ||
      !receiving.complete ||
      productRoutes(h).some((route) => !receiving.frames[route])
    )
      throw Error(`Rendered route receiving incomplete`)
    return pass
  },
  calibrations: [
    {
      name: `plain CSS omitted color incorrectly inherits`,
      history: { constructed: `semantic default body color` },
      law: `CSS handoff`,
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => {
          if (item.checkpoint !== `surface`) return item
          const o = item.value as PublicOutcome
          if (!o.ok || !o.received) return item
          return {
            ...item,
            value: {
              ...o,
              received: {
                ...o.received,
                frames: Object.fromEntries(
                  Object.entries(o.received.frames).map(([route, frame]) => [
                    route,
                    route === `clean`
                      ? frame
                      : {
                          ...frame,
                          targets: frame.targets.map((target) =>
                            target.id === `plain`
                              ? { ...target, color: `rgb(9, 83, 137)` }
                              : target
                          ),
                        },
                  ])
                ),
              },
            },
          }
        }),
    },
    {
      name: `common-mode wrong h6 line distance`,
      history: { constructed: `generic stacks` },
      law: `CSS handoff`,
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => {
          if (item.checkpoint !== `surface`) return item
          const o = item.value as PublicOutcome
          if (!o.ok || !o.received) return item
          return {
            ...item,
            value: {
              ...o,
              received: {
                ...o.received,
                frames: Object.fromEntries(
                  Object.entries(o.received.frames).map(([route, f]) => [
                    route,
                    route === `clean`
                      ? f
                      : {
                          ...f,
                          targets: f.targets.map((t) =>
                            t.id === `prose-h6` ? { ...t, line: t.line + 4 } : t
                          ),
                        },
                  ])
                ),
              },
            },
          }
        }),
    },
  ],
})
