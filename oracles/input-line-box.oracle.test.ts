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
 * the host's. The baseline is compared with a library-free input with the same insets and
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
import { face, faceFromBytes, normalInEveryEngine } from "./line-box-models"
import { settle } from "./settle"
import crypto from "node:crypto"
import { prepareNativeInputFamily } from "../src/typography/native-input-family-build"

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

/**
 * hosted: the original face with its vertical metrics. prepared: the library's
 * prepared (self-hosted) input face, whose written metrics the model reads
 * from its bytes. no-metrics: font data without vertical metrics, where the
 * input line box is unverified.
 */
type Source = `hosted` | `prepared` | `no-metrics`
interface History {
  family: string
  leading: number
  source: Source
}
interface Observed extends LineBoxSample {
  /** Baseline below the content center of the library-free reference input. */
  referenceBaseline: number
}
interface Measured {
  samples: Observed[]
  status: { status: string; reason?: string }
  /** The prepared input family, when the history uses one. */
  preparedFamily?: string
  /** The prepared 400 face's bytes, base64, read from its @font-face. */
  preparedBytes?: string
}
/** Hosts whose editor box the library sizes; shadcn's frame is the host's. */
const framed = [`bare`, `bare-small`, `radix`, `mui`]
/** The face whose normal bounds the line box: the prepared bytes, else the original. */
const modelFace = (h: History, m: Pick<Measured, `preparedBytes`>) =>
  h.source === `prepared`
    ? faceFromBytes(h.family, Buffer.from(m.preparedBytes ?? ``, `base64`))
    : face(h.family)
/** The expected editor line box for a sample. */
const lineBoxOf = (
  h: History,
  m: Pick<Measured, `preparedBytes`>,
  s: LineBoxSample
) => Math.max(s.themeLine, normalInEveryEngine(modelFace(h, m), s.fontSize))

/** The library's prepared input family for every real face of a family. */
async function preparedSource(family: string) {
  const anchors = codeAnchors.filter(
    (a) => a.family === family && a.synthesis === `none`
  )
  const sources = codeFontSources()
  const assets = anchors.map((a) => {
    const source = sources.find(
      (f) => f.family === family && f.weight === a.weight && f.style === a.style
    )!
    const bytes = Buffer.from(source.base64, `base64`)
    const resource = `sha256:${crypto.createHash(`sha256`).update(bytes).digest(`hex`)}`
    if (resource !== a.resource) throw Error(`${family}: resource mismatch`)
    return {
      family,
      weight: a.weight,
      style: a.style,
      instance: `static` as const,
      resource,
      bytes,
    }
  })
  const prepared = await prepareNativeInputFamily(assets, anchors)
  if (prepared.status !== `ready`) throw Error(`${family}: ${prepared.reason}`)
  // The regular face's bytes: the first @font-face block with weight 400.
  const block = prepared.css
    .split(`@font-face`)
    .find((b) => /font-weight: 400;/.test(b) && /font-style: normal;/.test(b))
  const base64 = block && /base64,([^")]+)/.exec(block)?.[1]
  if (!base64) throw Error(`${family}: no prepared regular bytes`)
  return { prepared, base64 }
}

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

async function measure(h: History): Promise<Measured> {
  await bundled()
  browser ??= await launchReceivingBrowser()
  page ??= await browser.newPage({ viewport: { width: 700, height: 900 } })
  const face = codeFontSources().find(
    (f) => f.family === h.family && f.weight === 400 && f.style === `normal`
  )
  if (!face) throw Error(`no 400 normal face for ${h.family}`)
  await page.setContent(
    `<!doctype html><html lang="en"><body style="margin:0;background:white"><div id="root"></div></body></html>`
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
  const source =
    h.source === `prepared` ? await preparedSource(h.family) : undefined
  if (source)
    await page.evaluate(async (css) => {
      const style = document.createElement(`style`)
      style.textContent = css
      document.head.append(style)
      await document.fonts.load(`16px a`)
      await document.fonts.ready
    }, source.prepared.css)
  await page.evaluate(
    ({ family, leading, anchors, inputSources, stripVertical }) => {
      ;(window as unknown as { __leading: number }).__leading = leading
      window.inputLineBox.mount({
        family,
        base: 16,
        leading,
        anchors,
        inputSources,
        stripVertical,
      })
    },
    {
      family: h.family,
      leading: h.leading,
      anchors: codeAnchors,
      inputSources: source ? [source.prepared] : [],
      stripVertical: h.source === `no-metrics`,
    }
  )
  await page.evaluate(async () => {
    await document.fonts.ready
    await window.inputLineBox.settle()
  })
  await settle(page)
  const samples = await page.evaluate(() => window.inputLineBox.measure())
  const status = (await page.evaluate(() =>
    window.inputLineBox.status()
  )) as Measured[`status`]
  const m = { preparedBytes: source?.base64 }
  const out: Observed[] = []
  const bare = samples.find((s) => s.host === `bare`)
  for (const s of samples) {
    const line = lineBoxOf(h, m, s.host === `bare-small` && bare ? bare : s)
    const ref = Number.isFinite(line)
      ? await page.evaluate(
          ({ host, line }) => window.inputLineBox.reference(host, line),
          { host: s.host, line }
        )
      : { baseline: Number.NaN }
    out.push({ ...s, referenceBaseline: ref.baseline })
  }
  return {
    samples: out,
    status,
    preparedFamily: source?.prepared.family,
    preparedBytes: source?.base64,
  }
}

oracleProperty({
  id: `input-line-box`,
  owns: [
    `src/typography/control-layout.ts#createControlInputStyle`,
    `src/typography/native-inputs.ts#normalizeControlInputs`,
  ],
  law: {
    statement: `For every supported host (bare input, Radix TextField, MUI TextField, shadcn input), a native single-line text input's editor line box is the larger of the theme's line height for its step (--type-line-height-n where --font-size-n is the input's font size) and the input face's normal line box in every engine (a prepared input face's own written metrics), within one layout unit (${unit}px); library-framed hosts (bare, Radix, MUI) size the editor's content box to that line box, and their editor baseline sits where a library-free input with the same font and insets, that line-height and a content box that tall puts it, measured from the content-box center (shadcn's frame and the editor's place in it are the host's); an input whose raw CSS font is smaller than its step keeps the step's line box; a face without vertical metrics is reported unverified and keeps the engine's own line box; in Chromium, Firefox and WebKit.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-07: input line box is max(theme line height, the face's full ink height), consistent across engines.`,
    limits: `Three bundled faces at weight 400 hosted at leading 0.8, 1.25 and 1.6; Inter and Bodoni Moda prepared (every real face of the family) and Inter without vertical metrics at 1.25; body base 16px, hosts at the body step (Radix size 2 at its own step), DPR 1, the configured browser on its OS. Normal line boxes come from the measured engine models (line-box-models.ts: macOS, Windows and Linux Chromium and Firefox, macOS WebKit). The baseline is judged relative to the content-box center, so frame placement (owned by native-input) is excluded. Other Radix and MUI sizes, Radix responsive sizes, shadcn text utilities, other fonts and weights are not covered. A bare input whose raw CSS font is 0.75 of its step keeps the step's line box.`,
  },
  histories: {
    enumerated: [
      ...families.flatMap((family) =>
        leadings.map((leading) => ({
          family,
          leading,
          source: `hosted` as Source,
        }))
      ),
      ...[`inter`, `bodoni-moda`].map((family) => ({
        family,
        leading: 1.25,
        source: `prepared` as Source,
      })),
      { family: `inter`, leading: 1.25, source: `no-metrics` as Source },
    ],
    states: [`measured`, `hosted`, `prepared`, `unverified`],
  },
  reached: (h: History) => [
    `measured`,
    h.source === `no-metrics` ? `unverified` : h.source,
  ],
  model: () => ({ engine }),
  label: (h: History) => `${h.family} @ ${h.leading}, ${h.source}`,
  driver: async (h, observe) => observe(`measured`, await measure(h)),
  check: (h, trace) => {
    const m = trace.find((t) => t.checkpoint === `measured`)?.value as
      | Measured
      | undefined
    if (!m?.samples.length) return violation(`measured`, `no samples`, law)
    // Without vertical metrics the library says so and leaves the engine's
    // own line box: recorded as unverified, not as the law holding.
    if (h.source === `no-metrics`) {
      if (m.status.status !== `unverified`)
        return violation(
          `measured`,
          `face without vertical metrics reported ${JSON.stringify(m.status)}`,
          law
        )
      for (const s of m.samples)
        if (!(Math.abs(s.lineBox - s.normalBox) <= unit))
          return violation(
            `measured`,
            `${h.family}, ${s.host}: unverified input line box ${s.lineBox.toFixed(3)}px, not the engine's own ${s.normalBox.toFixed(3)}px`,
            law
          )
      return pass
    }
    if (m.status.status !== `ready`)
      return violation(
        `measured`,
        `input line box reported ${JSON.stringify(m.status)}`,
        law
      )
    // An input whose raw CSS font is smaller than its step keeps the step's
    // line box: never less than the step's, so it cannot clip.
    const bare = m.samples.find((s) => s.host === `bare`)
    for (const s of m.samples) {
      const line =
        s.host === `bare-small` && bare
          ? lineBoxOf(h, m, bare)
          : lineBoxOf(h, m, s)
      const where = `${h.family} @ ${h.leading} ${h.source}, ${s.host}, expected ${line.toFixed(3)}px (theme ${s.themeLine.toFixed(3)}px, ${engine})`
      const family =
        h.source === `prepared` ? (m.preparedFamily ?? `\0`) : h.family
      if (!s.family.includes(family))
        return violation(
          `measured`,
          `${where}: input font-family ${s.family}, not ${family}`,
          law
        )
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
      if (
        framed.includes(s.host) &&
        !(Math.abs(s.baseline - s.referenceBaseline) <= unit)
      )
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
                value: {
                  ...(t.value as Measured),
                  samples: (t.value as Measured).samples.map((s, i) =>
                    i === 0 ? { ...s, lineBox: s.lineBox + 1 } : s
                  ),
                },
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
                value: {
                  ...(t.value as Measured),
                  samples: (t.value as Measured).samples.map((s, i) =>
                    i === 0 ? { ...s, content: s.content + 1 } : s
                  ),
                },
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
                value: {
                  ...(t.value as Measured),
                  samples: (t.value as Measured).samples.map((s, i) =>
                    i === 0 ? { ...s, baseline: s.referenceBaseline + 1 } : s
                  ),
                },
              }
            : t
        ),
    },
    {
      name: `a prepared input in its original face`,
      law,
      history: { enumerated: 9 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: {
                  ...(t.value as Measured),
                  samples: (t.value as Measured).samples.map((s, i) =>
                    i === 0 ? { ...s, family: `inter` } : s
                  ),
                },
              }
            : t
        ),
    },
    {
      name: `missing metrics reported ready`,
      law,
      history: { enumerated: 11 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: {
                  ...(t.value as Measured),
                  status: { status: `ready` },
                },
              }
            : t
        ),
    },
  ],
  timeout: 240000,
})
