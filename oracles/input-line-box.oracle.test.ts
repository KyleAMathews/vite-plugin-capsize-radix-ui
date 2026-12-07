/**
 * Native single-line text input line box. Every supported host (bare Base UI
 * input, Radix TextField, MUI TextField, shadcn input) renders the library's own
 * CSS at the body size. Its content box (the editor's line box) must equal the
 * theme's input line height, and its baseline must sit where a plain block with
 * the same font and that line height puts it.
 *
 * ```ts
 * // Inter, 16px, leading 1.25: content 20px, baseline as a 20px block
 * // Bodoni Moda (normal well above 1.2em): authored 1.25em must still hold
 * ```
 *
 * Driver: a fixture bundles the library and React hosts, and measures in the
 * page. The lane baseline is measured on a fresh input with the input's own
 * font, padding and computed line-height; the placement offset
 * (--type-input-offset) is excluded, since placement is owned separately.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-07: the input line
 * height is the authored line height; engines may not substitute normal.
 */
import { fileURLToPath } from "node:url"
import path from "node:path"
import { createRequire } from "node:module"
import { build } from "vite"
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import type { Browser, Page } from "playwright"
import { launchReceivingBrowser, receivingBrowserChoice } from "./browser-launch"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import type { LineBoxSample } from "./input-line-box-fixture"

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
const leadings = [1.25, 1.6]

interface History {
  family: string
  leading: number
}
const law = `input line box`

let bundle: string | undefined
let styles: string | undefined
async function bundled() {
  if (bundle !== undefined) return
  const native = createRequire(new URL(`../example/package.json`, import.meta.url))
  const alias = Object.fromEntries(
    [`react`, `react-dom`, `@radix-ui/themes`, `@mui/material`, `@emotion/react`, `@emotion/styled`].map(
      (n) => [n, path.dirname(native.resolve(`${n}/package.json`))]
    )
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
        entry: fileURLToPath(new URL(`./input-line-box-fixture.tsx`, import.meta.url)),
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

async function measure(h: History): Promise<LineBoxSample[]> {
  await bundled()
  browser ??= await launchReceivingBrowser()
  page ??= await browser.newPage({ viewport: { width: 700, height: 900 } })
  const face = codeFontSources().find(
    (f) => f.family === h.family && f.weight === 400 && f.style === `normal`
  )
  if (!face) throw Error(`no 400 normal face for ${h.family}`)
  await page.setContent(`<!doctype html><body style="margin:0;background:white"><div id="root"></div></body>`)
  await page.addStyleTag({ content: styles! })
  await page.addStyleTag({ content: `html,body{margin:0;background:white} *{animation:none!important;transition:none!important}` })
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
  return page.evaluate(() => window.inputLineBox.measure())
}

oracleProperty({
  id: `input-line-box`,
  owns: [
    `src/typography/control-layout.ts#createControlInputStyle`,
    `src/typography/native-inputs.ts#normalizeControlInputs`,
  ],
  law: {
    statement: `For every supported host (bare input, Radix TextField, MUI TextField, shadcn input), a native single-line text input's content box equals the theme's input line height (its --type-line-height-n for the scale step n whose --font-size-n is the input's font size), within one layout unit (${unit}px), and its editor baseline equals that of a plain block with the same font and that line height, within the same unit; in Chromium, Firefox and WebKit.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-07: "Oracle first, then fix" for native input line height.`,
    limits: `Five bundled faces at weight 400, body base 16px, numeric leading 1.25 and 1.6, hosts at the body step (Radix size 2 at its own step), DPR 1, the configured browser on its OS. Content box is the input's border box minus padding and border (the inner editor is not separately exposed). Baseline is measured on a fresh lane input with the input's font and computed line-height, excluding the placement offset. Sizes other than body, and fonts beyond these, are not covered.`,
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
      | LineBoxSample[]
      | undefined
    if (!samples?.length) return violation(`measured`, `no samples`, law)
    for (const s of samples) {
      const where = `${h.family} @ ${h.leading}, ${s.host}, expected ${s.expected.toFixed(3)}px (${engine})`
      if (Math.abs(s.content - s.expected) > unit)
        return violation(
          `measured`,
          `${where}: content box ${s.content.toFixed(3)}px`,
          law,
          { actual: s.content, expected: s.expected }
        )
      if (Math.abs(s.baseline - s.blockBaseline) > unit)
        return violation(
          `measured`,
          `${where}: baseline ${s.baseline.toFixed(3)}px, plain block ${s.blockBaseline.toFixed(3)}px`,
          law,
          { actual: s.baseline, expected: s.blockBaseline }
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `a content box one px off the line box`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: (t.value as LineBoxSample[]).map((s, i) =>
                  i === 0 ? { ...s, content: s.content + 1 } : s
                ),
              }
            : t
        ),
    },
    {
      name: `a baseline one px below the plain block`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: (t.value as LineBoxSample[]).map((s, i) =>
                  i === 0 ? { ...s, baseline: s.blockBaseline + 1 } : s
                ),
              }
            : t
        ),
    },
  ],
  timeout: 240000,
})
