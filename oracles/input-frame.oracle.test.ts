import { fileURLToPath } from "node:url"
/**
 * Headless input fitting retains its caller's fixed or intrinsic frame through
 * sizing and overlapping observer lifecycles. This owns native-inputs' internal
 * viewport fitting at direct normalization, warm updates and cleanup.
 *
 * ```ts
 * normalizeControlInputs(frame) // → editor fits available content without growing its frame
 * observeControlInputs(root) // → size A/B/A follows theme and settles with overlapping observers
 * stop() // → final observer removes its internal geometry properties
 * ```
 * A content-box height is not a border-box height. Reapplying an unchanged
 * internal property can also awaken another observer indefinitely. Auto frames
 * must regain their authored fallback before measuring the next theme.
 * For every supplied fixed/intrinsic frame and input box model, normalization
 * retains the frame and uses its content budget with the input's own insets.
 * For every overlapping lifecycle, callbacks settle, the remaining observer
 * stays effective, and final cleanup removes private geometry.
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-22/24: preserve native
 * control geometry and editing; finish shared Base UI input protection.
 * The independent scalar model uses authored CSS sizes, padding and borders.
 * Fresh DOM histories use public adapter CSS and actual normalizer/observers.
 * A deterministic20callback cap records runaway and disconnects only the test
 * observers; it is not a timeout or successful settlement. No observations are
 * cached. This finite horizontal geometry receiver does not establish paint,
 * other layout modes or arbitrary user height/min/max overrides.
 */
import { closeReceivedPage } from "./receiving-cleanup"
import { beforeAll, afterAll } from "vitest"
import { build } from "vite"
import type { Browser, Page } from "playwright"
import { startBridge } from "./browser-source-bridge.mjs"
import {
  browserInputSource,
  inputSourceReceipt,
  writeInputEvidence,
} from "./browser-input-source"
import { launchReceivingBrowser } from "./browser-launch"
import { Typography } from "../src/typography"
import { createBaseUIThemeOptions } from "../src/typography/base-ui"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import type { FramePlan } from "./input-frame-fixture"
let browser: Browser, script: string
beforeAll(async () => {
  const bundle = await build({
    configFile: false,
    plugins: [browserInputSource()],
    logLevel: `error`,
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(
          new URL(`./input-frame-fixture.ts`, import.meta.url)
        ),
        name: `InputFrameFixture`,
        formats: [`iife`],
      },
    },
  })
  const b = Array.isArray(bundle) ? bundle[0] : bundle
  if (!(`output` in b)) throw Error(`watch build`)
  script = b.output
    .filter((o) => o.type === `chunk`)
    .map((o) => (o.type === `chunk` ? o.code : ``))
    .join(`\n`)
  browser = await acquireBrowser()
})
afterAll(async () => browser?.close())
async function acquireBrowser() {
  return launchReceivingBrowser()
}

// Histories require fresh pages; they do not require a shared browser process.
// Bound warm reuse as in the real-App receiver: WebKit can stop completing
// navigations after many sequential pages. Rotate only between whole histories.
let visits = 0
async function receivingPage() {
  if (visits > 0 && visits % 32 === 0) {
    await browser.close()
    browser = await acquireBrowser()
  }
  visits++
  return browser.newPage()
}

const cases: FramePlan[] = ([`content-box`, `border-box`] as const).flatMap(
  (box) =>
    [false, true].flatMap((auto) =>
      [false, true].flatMap((insets) =>
        [false, true].map((overlap) => ({ box, auto, insets, overlap }))
      )
    )
)
for (const overlap of [false, true])
  cases.push({
    box: `border-box`,
    auto: false,
    insets: false,
    overlap,
    foreignFrame: true,
  })
async function run(h: FramePlan) {
  const bridge = await startBridge()
  let p: Page | undefined
  let valueReceived: unknown
  const errors: string[] = []
  try {
    p = await receivingPage()
    p.on(`pageerror`, (e) => errors.push(String(e)))
    await p.goto(bridge.origin)
    await p.setContent(`<!doctype html><html lang="en"><div></div>`)
    if (process.env.ORACLE_DRIVER_FAULT === `dual-failure`)
      throw Error(`injected acquisition failure`)
    await p.addScriptTag({ content: bridge.bootstrap })
    await p.addScriptTag({ content: script })
    const packet = createBaseUIThemeOptions(
      new Typography({
        baseFontSize: `16px`,
        baseLineHeight: 1.25,
        bodyFontFamily: [`Arial`],
      }),
      { className: `frame-test` }
    )
    if (
      packet.status !== `ready` ||
      process.env.ORACLE_DRIVER_FAULT === `unverified-and-close`
    ) {
      errors.push(`packet not ready`)
      return { errors, source: inputSourceReceipt }
    }
    const value = await p.evaluate(
      ({ h, css }) => window.inputFrameFixture.run(h, css),
      { h, css: packet.css }
    )
    valueReceived = value
    return { value, errors, source: inputSourceReceipt }
  } catch (e) {
    errors.push(String(e))
    return { errors, source: inputSourceReceipt }
  } finally {
    if (p) {
      try {
        const status = await bridge.readClient(p)
        errors.push(
          ...status.errors.map((e) => `transport:${e.name}:${e.message}`)
        )
      } catch (e) {
        errors.push(`transport-status:${e}`)
      }
      try {
        await closeReceivedPage(p)
      } catch (e) {
        errors.push(`close:${e}`)
      }
    }
    const status = bridge.stats()
    errors.push(...status.errors)
    errors.push(
      ...status.runtimeErrors.map((e) => `runtime:${JSON.stringify(e)}`)
    )
    try {
      await bridge.close()
    } catch (e) {
      errors.push(`bridge-close:${e}`)
    }
    try {
      writeInputEvidence(h, { value: valueReceived, errors }, bridge)
    } catch (e) {
      errors.push(`evidence:${e}`)
    }
  }
}
type Reading = Awaited<ReturnType<typeof run>>
for (const law of [`frame budget`, `observer lifecycle`] as const)
  oracleProperty({
    id: `headless-input-${law.replaceAll(` `, `-`)}`,
    owns: [
      `src/typography/native-inputs.ts#normalizeControlInputs`,
      `src/typography/native-inputs.ts#observeControlInputs`,
      `src/typography/base-ui.ts#createBaseUIThemeOptions`,
    ],
    law: {
      statement:
        law === `frame budget`
          ? `For every fixed/intrinsic headless frame, its editor uses the available content budget under its own box model without changing the authored frame through A/B/A theme sizes.`
          : `For every overlapping headless observer lifecycle, internal writes settle, a remaining observer stays effective and final cleanup removes private geometry.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-22/24: preserve native control geometry, consistent placement and behavior; finish Base UI input protection.`,
      limits: `Finite horizontal row-flex frames,16/20px themes,1.25leading,content/border-box,0/3.25padding,0/1.5border,fixed42.5/intrinsic heights,root+body overlap. Paint and arbitrary authored height/min/max overrides separate.`,
    },
    histories: {
      enumerated: cases,
      states: [
        `content-box`,
        `border-box`,
        `auto`,
        `fixed`,
        `insets`,
        `plain`,
        `overlap`,
        `single`,
        `own-frame`,
        `foreign-frame`,
      ],
    },
    reached: (h) => [
      h.box,
      h.foreignFrame ? `foreign-frame` : `own-frame`,
      h.auto ? `auto` : `fixed`,
      h.insets ? `insets` : `plain`,
      h.overlap ? `overlap` : `single`,
    ],
    model: (h) =>
      [16, 20, 16].map((size) => {
        // Native1.5px borders resolve to1CSSpx at this receiver's DPR1.
        const own = h.insets ? 8.5 : 0,
          natural =
            h.box === `content-box`
              ? size * 1.25 + own
              : Math.max(size * 1.25, own)
        const frame = h.auto ? natural + 10.5 : 42.5,
          available = h.foreignFrame ? natural : frame - 10.5
        return {
          frame,
          input: available,
          css:
            h.box === `content-box` ? Math.max(0, available - own) : available,
          size,
        }
      }),
    driver: async (h, observe) => observe(`frame`, await run(h)),
    check: (h, trace, m) => {
      const r = trace[0]?.value as Reading | undefined,
        fail = (s: string) => violation(`frame`, s, law),
        near = (a: number, b: number) =>
          Number.isFinite(a) && Math.abs(a - b) < 0.08
      if (!r?.value || r.errors.length)
        return fail(`acquisition:${JSON.stringify(r)}`)
      const a = r.value
      if (law === `frame budget`) {
        if (a.phases.length !== 3) return fail(`missing phases`)
        for (let i = 0; i < 3; i++) {
          const p = a.phases[i]
          if (
            !near(p.frame, m[i].frame) ||
            !near(p.input, m[i].input) ||
            !near(p.cssHeight, m[i].css) ||
            !near(p.font, m[i].size)
          )
            return fail(
              `box budget:${JSON.stringify({ actual: p, expected: m[i] })}`
            )
        }
      } else if (
        a.phases.some((p) => p.extraNodes !== 0) ||
        a.runaway ||
        a.callbacks > 20 ||
        (h.overlap &&
          (a.remaining.length !== 2 ||
            a.remaining.some(
              (p, i) =>
                !p.offsetVar ||
                !near(p.frame, m[1 + i].frame) ||
                !near(p.input, m[1 + i].input) ||
                !near(p.font, m[1 + i].size)
            ))) ||
        (h.overlap &&
          (a.inputOnly.length !== 2 ||
            a.inputOnly.some((p, i) => {
              const delta = i === 0 ? 3.25 : 0,
                growth = h.auto && h.box === `content-box` ? delta : 0
              return (
                !near(p.frame, m[2].frame + growth) ||
                !near(p.input, m[2].input + growth) ||
                !near(
                  p.cssHeight,
                  m[2].css + growth - (h.box === `content-box` ? delta : 0)
                )
              )
            }))) ||
        a.stopped.heightVar ||
        a.stopped.offsetVar ||
        a.afterStopped.heightVar ||
        a.afterStopped.offsetVar
      )
        return fail(`observer lifecycle:${JSON.stringify(a)}`)
      return pass
    },
    calibrations: [
      {
        name: `corrupted ${law}`,
        law,
        history: { enumerated: 0 },
        corrupt: (trace) =>
          trace.map((t) => {
            const a = structuredClone(t.value) as Reading
            if (a.value) {
              if (law === `frame budget`) a.value.phases[0].frame += 3
              else a.value.runaway = true
            }
            return { ...t, value: a }
          }),
      },
    ],
  })
