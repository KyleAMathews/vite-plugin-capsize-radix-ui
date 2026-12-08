import { fileURLToPath } from "node:url"
/**
 * Decorated input normalization preserves its native border box and padding
 * budget through updates and overlapping observer lifetimes. This oracle owns
 * normalizeControlInputs and observeControlInputs for shadcn text editors.
 *
 * ```ts
 * normalizeControlInputs(root) // → native frame stays fixed; existing padding centers reference text when affordable
 * observeControlInputs(root) // → font and input-only padding changes refresh without observer loops
 * stop() // → final cleanup restores authored padding/priorities and prior diagnostics
 * ```
 * Translating a decorated input moves its border. Spending existing padding
 * keeps that frame fixed, but insufficient padding must remain unverified.
 * For every tested affordable native budget, alignment preserves total padding,
 * source size and frame and reaches the Inter-reference cap center. Other
 * budgets keep their authored padding and report an unverified reason.
 * For every observer lifetime, writes settle, a remaining observer responds to
 * input-only changes, and final cleanup restores authored style and metadata.
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: approved shadcn
 * padding redistribution with unchanged total/frame/font and unverified limits.
 *
 * The independent model uses authored36px frames and1490/2048Inter cap ratio.
 * An untouched native reference with authored padding supplies the browser's
 * baseline input. A zero-height inline marker reads the actual input's exported
 * baseline directly. No production geometry helper is reused by the model.
 * Fresh native pages receive the public shadcn CSS and actual browser helper.
 * Arial/Courier, fractional/asymmetric/zero padding, important declarations and physical/logical/shorthand updates,
 * font16/20/16 and isolated external padding changes distinguish the lifetimes.
 * A60callback guard records runaway, never success. Glyph/caret paint and
 * arbitrary authored CSS belong to the separate actual-component receivers.
 */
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
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { Typography } from "../src/typography"
import { createShadcnThemeOptions } from "../src/typography/shadcn"
import type { PaddingPlan } from "./decorated-input-fixture"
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
          new URL(`./decorated-input-fixture.ts`, import.meta.url)
        ),
        name: `DecoratedFixture`,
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

const cases: PaddingPlan[] = ([`Arial`, `Courier New`] as const).flatMap(
  (font) =>
    [
      [4, 4],
      [0, 0],
      [0, 8],
      [8, 0],
      [3.25, 3.25],
    ].flatMap(([top, bottom]) =>
      [false, true].flatMap((overlap) =>
        [false, true].map((important) => ({
          font,
          top,
          bottom,
          overlap,
          important,
          seed: false,
        }))
      )
    )
)
cases.push({ ...cases[3], seed: true })
for (const updateKind of [`logical`, `shorthand`] as const)
  for (const important of [false, true])
    cases.push({ ...cases[2], overlap: true, important, updateKind })
async function receive(h: PaddingPlan) {
  const bridge = await startBridge()
  let p: Page | undefined
  const errors: string[] = []
  let value:
    | Awaited<ReturnType<Window[`decoratedInputFixture`][`run`]>>
    | undefined
  try {
    p = await receivingPage()
    p.on(`pageerror`, (e) => errors.push(String(e)))
    await p.goto(bridge.origin)
    await p.setContent(`<!doctype html><html lang="en"><body></body></html>`)
    await p.addScriptTag({ content: bridge.bootstrap })
    await p.addScriptTag({ content: script })
    const packet = createShadcnThemeOptions(
      new Typography({
        bodyFontFamily: [h.font],
        baseFontSize: `16px`,
        baseLineHeight: 1.37,
      }),
      { className: `padding-fixture` }
    )
    if (packet.status !== `ready`) errors.push(`reference not ready`)
    else
      value = await p.evaluate(
        ({ h, css }) => window.decoratedInputFixture.run(h, css),
        { h, css: packet.css }
      )
  } catch (e) {
    errors.push(String(e))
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
        await p.close()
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
      writeInputEvidence(h, { value, errors }, bridge)
    } catch (e) {
      errors.push(`evidence:${e}`)
    }
  }
  return { value, errors, source: inputSourceReceipt }
}
type Result = Awaited<ReturnType<typeof receive>>
for (const law of [`padding alignment`, `observer lifecycle`] as const)
  oracleProperty({
    id: `decorated-input-${law.replaceAll(` `, `-`)}`,
    owns: [
      `src/typography/native-inputs.ts#normalizeControlInputs`,
      `src/typography/native-inputs.ts#observeControlInputs`,
    ],
    law: {
      statement:
        law === `padding alignment`
          ? `For every tested decorated editor, affordable padding centers its reference baseline with unchanged frame/size/total; insufficient padding remains authored and explicitly unverified.`
          : `For every tested decorated observer lifecycle, writes settle, a remaining observer receives input-only updates and final cleanup restores authored padding/priorities and prior diagnostic attributes.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: approved shadcn vertical padding redistribution while retaining frame/font/total and explicitly unverified insufficient budgets.`,
      limits: `Native static Arial/Courier,36px border-box frames,16/20px physical/reference em,normal native leading, finite padding pairs/root+body overlap. Paint/caret/native component classes separate.`,
    },
    histories: {
      enumerated: cases,
      states: [
        `Arial`,
        `Courier New`,
        `zero`,
        `asymmetric`,
        `symmetric`,
        `fractional`,
        `integer`,
        `overlap`,
        `single`,
        `important`,
        `ordinary`,
        `seed`,
        `no-seed`,
      ],
    },
    reached: (h) => [
      h.font,
      h.top + h.bottom === 0
        ? `zero`
        : h.top === h.bottom
          ? `symmetric`
          : `asymmetric`,
      h.top % 1 ? `fractional` : `integer`,
      h.overlap ? `overlap` : `single`,
      h.important ? `important` : `ordinary`,
      h.seed ? `seed` : `no-seed`,
    ],
    model: () => ({ height: 36, width: 180, cap: 1490 / 2048 }),
    driver: async (h, observe) => observe(`editor`, await receive(h)),
    check: (h, trace, m) => {
      const r = trace[0]?.value as Result | undefined,
        fail = (s: string) => violation(`editor`, s, law),
        near = (a: number, b: number) =>
          Number.isFinite(a) && Math.abs(a - b) < 0.08
      if (!r?.value || r.errors.length)
        return fail(`acquisition:${JSON.stringify(r)}`)
      const a = r.value
      if (law === `padding alignment`) {
        for (const p of [...a.phases, ...a.remaining]) {
          const expected = (m.height + p.size * m.cap) / 2,
            delta = expected - p.rawBaseline,
            affordable = delta >= -p.top && delta <= p.bottom,
            x = p.actual
          if (
            !near(x.height, m.height) ||
            !near(x.width, m.width) ||
            !near(x.x, a.initial.x) ||
            !near(x.y, a.initial.y) ||
            !near(x.font, p.size) ||
            !near(x.top + x.bottom, p.top + p.bottom) ||
            x.value !== `Ågyp`
          )
            return fail(`frame/source/budget:${JSON.stringify(p)}`)
          if (affordable) {
            if (
              x.alignment !== `aligned` ||
              x.reason !== null ||
              !near(x.baseline, expected)
            )
              return fail(`alignment:${JSON.stringify(p)}`)
          } else if (
            x.alignment !== `unverified` ||
            x.reason !== `insufficient-padding` ||
            !near(x.top, p.top) ||
            !near(x.bottom, p.bottom)
          )
            return fail(`unverified:${JSON.stringify(p)}`)
        }
      } else {
        if (
          a.runaway ||
          a.callbacks > 60 ||
          (h.overlap && a.remaining.length !== 2)
        )
          return fail(`lifecycle:${JSON.stringify(a)}`)
        for (const p of [a.stopped, a.afterStopped])
          if (
            p.offset ||
            p.topInline !== `${h.top}px` ||
            p.bottomInline !== `${h.bottom}px` ||
            p.topPriority !== (h.important ? `important` : ``) ||
            p.bottomPriority !== (h.important ? `important` : ``) ||
            p.alignment !== (h.seed ? `app-value` : null) ||
            p.reason !== (h.seed ? `app-reason` : null)
          )
            return fail(`cleanup:${JSON.stringify(p)}`)
      }
      return pass
    },
    calibrations: [
      ...(law === `padding alignment`
        ? [
            {
              name: `entire decorated frame translated`,
              law,
              history: { enumerated: 3 },
              corrupt: (
                trace: readonly { checkpoint: string; value: unknown }[]
              ) =>
                trace.map((t) => {
                  const a = structuredClone(t.value) as Result
                  if (a.value)
                    for (const phase of a.value.phases) phase.actual.y += 3
                  return { ...t, value: a }
                }),
            },
          ]
        : []),
      {
        name: `corrupted ${law}`,
        law,
        history: { enumerated: 3 },
        corrupt: (trace) =>
          trace.map((t) => {
            const a = structuredClone(t.value) as Result
            if (a.value) {
              if (law === `padding alignment`) a.value.phases[0].actual.top += 3
              else a.value.runaway = true
            }
            return { ...t, value: a }
          }),
      },
    ],
  })
