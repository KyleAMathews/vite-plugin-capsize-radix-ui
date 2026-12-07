/**
 * Native single-line text input line box. Every supported host (bare Base UI
 * input, Radix TextField, MUI TextField, shadcn input) renders the library's
 * own CSS at the body size. The editor's line box must be the larger of the
 * theme's line height for the input's step and the face's own normal line box
 * in every engine, so no engine raises it (Firefox and WebKit floor an input's
 * line box at normal; Chromium substitutes normal under its own rules) and the
 * font's ink inside its ascent and descent is never clipped.
 *
 * ```ts
 * // Inter 16px, leading 1.6: line box 25.6px (theme) in every engine
 * // Inter 16px, leading 0.8: 20px, every engine's normal (theme 12.8px)
 * // Inter 13.45px (Radix size 2), leading 1.25: 18px, Firefox macOS's
 * //   normal (Chromium's is 16px; theme 16.8px)
 * ```
 *
 * The editor line box is measured on a fresh auto-height input with the real
 * input's font and computed line-height (the engine applies its own floor
 * there). Library-framed hosts (bare, Radix, MUI) must also size the editor to
 * that line box, so its content box equals it; shadcn's frame and padding are
 * the host's. The baseline is compared with a library-free input of the same
 * font whose line-height and height are the expected line box, both measured
 * from their content-box centers with the same instrument, so the placement
 * offset (--type-input-offset, owned by native-input) is excluded.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-07: input line box
 * is max(theme line height, the face's full ink height), consistent across
 * engines. For a hosted face the ink owed is inside its ascent and descent
 * (native-input paint law), and the smallest box no engine raises is its
 * normal line box in every engine (line-box-models.ts).
 */
import { fileURLToPath } from "node:url"
import path from "node:path"
import { createRequire } from "node:module"
import { build } from "vite"
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import type { Browser, Page } from "playwright"
import {
  launchReceivingBrowser,
  receivingBrowserChoice,
} from "./browser-launch"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import type { LineBoxSample } from "./input-line-box-fixture"
import { face, normalInEveryEngine } from "./line-box-models"

let browser: Browser | undefined
let page: Page | undefined
afterAll(async () => {
  await page?.close()
  await browser?.close()
})

const engine = receivingBrowserChoice().engine
/** One layout unit (Chromium 1/64px, Gecko 1/60px), rounded up. */
const unit = 0.02
const families = [`inter`, `source-serif-4`, `bodoni-moda`]
const leadings = [0.8, 1.25, 1.6]

interface History {
  family: string
  leading: number
}
interface Observed extends LineBoxSample {
  /** Baseline below the content center of the library-free reference input. */
  referenceBaseline: number
}
/** Hosts whose editor box the library sizes; shadcn's frame is the host's. */
const framed = [`bare`, `radix`, `mui`]
/** The expected editor line box for a sample. */
const lineBoxOf = (family: string, s: LineBoxSample) =>
  Math.max(s.themeLine, normalInEveryEngine(face(family), s.fontSize))
const law = `input line box`

let bundle: string | undefined
let styles: string | undefined
async function bundled() {
  if (bundle !== undefined) return
  const native = createRequire(
    new URL(`../example/package.json`, import.meta.url)
  )
  const alias = Object.fromEntries(
    [
      `react`,
      `react-dom`,
      `@radix-ui/themes`,
      `@mui/material`,
      `@emotion/react`,
      `@emotion/styled`,
    ].map((n) => [n, path.dirname(native.resolve(`${n}/package.json`))])
  )
  const built = await build({
    configFile: false,
    esbuild: { jsxDev: false },
    define: { "process.env.NODE_ENV": JSON.stringify(`production`) },
    logLevel: `error`,
    resolve: { alias },
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(
          new URL(`./input-line-box-fixture.tsx`, import.meta.url)
        ),
        formats: [`iife`],
        name: `InputLineBox`,
      },
    },
  })
  const result = Array.isArray(built) ? built[0] : built
  if (!(`output` in result)) throw Error(`Unexpected watcher`)
  bundle = result.output
    .filter((c) => c.type === `chunk`)
    .map((c) => c.code)
    .join(`\n`)
  styles = result.output
    .filter((c) => c.type === `asset` && c.fileName.endsWith(`.css`))
    .map((c) => String(c.source))
    .join(`\n`)
}

async function measure(h: History): Promise<Observed[]> {
  await bundled()
  browser ??= await launchReceivingBrowser()
  page ??= await browser.newPage({ viewport: { width: 700, height: 900 } })
  const face = codeFontSources().find(
    (f) => f.family === h.family && f.weight === 400 && f.style === `normal`
  )
  if (!face) throw Error(`no 400 normal face for ${h.family}`)
  await page.setContent(
    `<!doctype html><body style="margin:0;background:white"><div id="root"></div></body>`
  )
  await page.addStyleTag({ content: styles! })
  await page.addStyleTag({
    content: `html,body{margin:0;background:white} *{animation:none!important;transition:none!important}`,
  })
  await page.evaluate(async (f) => {
    document.fonts.add(
      await new FontFace(f.family, `url(data:font/woff2;base64,${f.base64})`, {
        weight: `400`,
        style: `normal`,
      }).load()
    )
    await document.fonts.ready
  }, face)
  await page.evaluate((anchors) => {
    ;(window as unknown as { __anchors: unknown }).__anchors = anchors
  }, codeAnchors)
  await page.evaluate(new Function(bundle!) as never)
  await page.evaluate(
    ({ family, leading, anchors }) => {
      ;(window as unknown as { __leading: number }).__leading = leading
      window.inputLineBox.mount({ family, base: 16, leading, anchors })
    },
    { family: h.family, leading: h.leading, anchors: codeAnchors }
  )
  await page.evaluate(() => window.inputLineBox.settle())
  const samples = await page.evaluate(() => window.inputLineBox.measure())
  const out: Observed[] = []
  for (const s of samples) {
    const line = lineBoxOf(h.family, s)
    const ref = Number.isFinite(line)
      ? await page.evaluate(
          ({ host, line }) => window.inputLineBox.reference(host, line),
          { host: s.host, line }
        )
      : { baseline: Number.NaN }
    out.push({ ...s, referenceBaseline: ref.baseline })
  }
  return out
}

oracleProperty({
  id: `input-line-box`,
  owns: [
    `src/typography/control-layout.ts#createControlInputStyle`,
    `src/typography/native-inputs.ts#normalizeControlInputs`,
  ],
  law: {
    statement: `For every supported host (bare input, Radix TextField, MUI TextField, shadcn input), a native single-line text input's editor line box is the larger of the theme's line height for its step (--type-line-height-n where --font-size-n is the input's font size) and the face's normal line box in every engine, within one layout unit (${unit}px); library-framed hosts (bare, Radix, MUI) size the editor's content box to that line box; and the editor baseline sits where a library-free input of the same font with that line-height and height puts it, measured from the content-box center; in Chromium, Firefox and WebKit.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-07: input line box is max(theme line height, the face's full ink height), consistent across engines.`,
    limits: `Three bundled faces at weight 400 (hosted, not prepared), body base 16px, numeric leading 0.8, 1.25 and 1.6, hosts at the body step (Radix size 2 at its own step), DPR 1, the configured browser on its OS. Normal line boxes come from the measured engine models (line-box-models.ts: macOS, Windows and Linux Chromium and Firefox, macOS WebKit). The baseline is judged relative to the content-box center, so frame placement (owned by native-input) is excluded. Sizes other than body, prepared input faces and fonts beyond these are not covered.`,
  },
  histories: {
    enumerated: families.flatMap((family) =>
      leadings.map((leading) => ({ family, leading }))
    ),
    states: [`measured`],
  },
  reached: () => [`measured`],
  model: () => ({ engine }),
  label: (h: History) => `${h.family} @ ${h.leading}`,
  driver: async (h, observe) => observe(`measured`, await measure(h)),
  check: (h, trace) => {
    const samples = trace.find((t) => t.checkpoint === `measured`)?.value as
      | Observed[]
      | undefined
    if (!samples?.length) return violation(`measured`, `no samples`, law)
    for (const s of samples) {
      const line = lineBoxOf(h.family, s)
      const where = `${h.family} @ ${h.leading}, ${s.host}, expected ${line.toFixed(3)}px (theme ${s.themeLine.toFixed(3)}px, ${engine})`
      if (!(Math.abs(s.lineBox - line) <= unit))
        return violation(
          `measured`,
          `${where}: editor line box ${s.lineBox.toFixed(3)}px (computed line-height ${s.computedLineHeight.toFixed(3)}px)`,
          law,
          { actual: s.lineBox, expected: line }
        )
      if (framed.includes(s.host) && !(Math.abs(s.content - line) <= unit))
        return violation(
          `measured`,
          `${where}: content box ${s.content.toFixed(3)}px`,
          law,
          { actual: s.content, expected: line }
        )
      if (!(Math.abs(s.baseline - s.referenceBaseline) <= unit))
        return violation(
          `measured`,
          `${where}: baseline ${s.baseline.toFixed(3)}px from center, reference input ${s.referenceBaseline.toFixed(3)}px`,
          law,
          { actual: s.baseline, expected: s.referenceBaseline }
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `an editor line box one px tall`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: (t.value as Observed[]).map((s, i) =>
                  i === 0 ? { ...s, lineBox: s.lineBox + 1 } : s
                ),
              }
            : t
        ),
    },
    {
      name: `a bare content box one px tall`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: (t.value as Observed[]).map((s, i) =>
                  i === 0 ? { ...s, content: s.content + 1 } : s
                ),
              }
            : t
        ),
    },
    {
      name: `a baseline one px below the reference input`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: (t.value as Observed[]).map((s, i) =>
                  i === 0 ? { ...s, baseline: s.referenceBaseline + 1 } : s
                ),
              }
            : t
        ),
    },
  ],
  timeout: 240000,
})
