/**
 * Native single-line text input line box. Every supported host (bare Base UI
 * input, Radix TextField, MUI TextField, shadcn input, Mantine TextInput, Chakra Input) renders the library's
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
import fs from "node:fs"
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
import {
  face,
  faceFromBytes,
  inkCoverInEveryEngine,
  normalInEveryEngine,
} from "./line-box-models"
import { settle } from "./settle"
import { PNG } from "pngjs"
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
const families = [`inter`, `source-serif-4`, `bodoni-moda`, `epilogue`]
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
interface Ink {
  /** Summed darkness of the text's dark pixels. */
  mass: number
  /** Rows holding any dark pixel. */
  rows: number
}
interface Observed extends LineBoxSample {
  /** Baseline below the content center of the library-free reference input. */
  referenceBaseline: number
  /** The input's painted text ink, and the same text painted unclipped. */
  ink: { input: Ink; reference: Ink; inputBand: Ink; referenceBand: Ink }
}
interface Measured {
  samples: Observed[]
  status: { status: string; reason?: string }
  /** The prepared input family, when the history uses one. */
  preparedFamily?: string
  /** The prepared 400 face's bytes, base64, read from its @font-face. */
  preparedBytes?: string
}
/**
 * A host's fixed editor height, px: MUI keeps its InputBase height, 1.4375 ×
 * its reference size. Others have none (their editor is the line box).
 */
const hostEditorHeight = (host: string, base: number) =>
  host === `mui`
    ? base * 1.4375
    : // Mantine's default (sm) editor: its 36px frame less a 1px border.
      host === `mantine`
      ? 36 - 2
      : // antd's default (middle) editor: its 32px frame less its 1px border and 4px padding.
        host === `antd`
        ? 32 - 2 - 8
        : // Chakra's default (md) editor: its 40px frame less a 1px border.
          host === `chakra`
          ? 40 - 2
          : Infinity
/** Ink counts as clipped below 97% of the unclipped mass or a row short (protected-input paint). */
const inkKept = (ink: { input: Ink; reference: Ink }) =>
  ink.input.mass >= ink.reference.mass * 0.97 &&
  ink.input.rows >= ink.reference.rows - 1
/** Hosts whose editor box the library sizes; shadcn's frame is the host's. */
const framed = [
  `bare`,
  `bare-small`,
  `radix`,
  `mui`,
  `mantine`,
  `antd`,
  `chakra`,
]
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
) => {
  const f = modelFace(h, m)
  return inkCoverInEveryEngine(
    f,
    s.fontSize,
    Math.max(s.themeLine, normalInEveryEngine(f, s.fontSize))
  )
}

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

/** A package's directory, also for packages whose exports hide package.json. */
const packageDir = (native: NodeRequire, name: string) => {
  try {
    return path.dirname(native.resolve(`${name}/package.json`))
  } catch {
    return fs.realpathSync(
      fileURLToPath(new URL(`../example/node_modules/${name}`, import.meta.url))
    )
  }
}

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
      `@mantine/core`,
      `@mantine/hooks`,
      `antd`,
      `@chakra-ui/react`,
    ].map((n) => [n, packageDir(native, n)])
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

/** Ink of a page region: pixels darker than mid-grey, by mean channel. */
async function inkOf(clip: {
  x: number
  y: number
  width: number
  height: number
}): Promise<Ink> {
  const png = PNG.sync.read(await page!.screenshot({ clip, fullPage: true }))
  let mass = 0
  const rows = new Set<number>()
  for (let y = 0; y < png.height; y++)
    for (let x = 0; x < png.width; x++) {
      const i = (y * png.width + x) * 4
      const dark = 765 - png.data[i] - png.data[i + 1] - png.data[i + 2]
      if (dark > 382) {
        mass += dark / 765
        rows.add(y)
      }
    }
  return { mass, rows: rows.size }
}

/**
 * Paint `Ågypqj` in a host input (black, no caret or host outline) and the
 * same text unclipped in a tall library-free block of the input's font; the
 * input's region is its padding box, where the engine clips its editor.
 */
async function inkSample(host: string, baselineFromCenter: number) {
  const regions = await page!.evaluate(
    ({ host, baselineFromCenter }) => {
      const input = document.querySelector<HTMLInputElement>(
        `[data-host="${host}"]`
      )!
      input.value = `Ågypqj`
      input.blur()
      for (const [p, v] of [
        [`color`, `black`],
        [`caret-color`, `transparent`],
        [`background`, `white`],
        [`-webkit-text-fill-color`, `black`],
      ])
        input.style.setProperty(p, v, `important`)
      for (const el of document.querySelectorAll<HTMLElement>(
        `fieldset, .rt-TextFieldRoot`
      ))
        (el.style.setProperty(`box-shadow`, `none`, `important`),
          el.tagName === `FIELDSET` &&
            el.style.setProperty(`visibility`, `hidden`))
      const s = getComputedStyle(input)
      const r = input.getBoundingClientRect()
      const reference = document.createElement(`div`)
      reference.style.cssText = `position:absolute;left:330px;top:${r.top + window.scrollY - 40}px;padding:20px;background:white;color:black;white-space:pre;line-height:4;`
      for (const p of [
        `font-family`,
        `font-size`,
        `font-weight`,
        `font-style`,
        `font-stretch`,
        `font-feature-settings`,
        `font-variation-settings`,
        `font-kerning`,
        `letter-spacing`,
        `font-size-adjust`,
        `-webkit-font-smoothing`,
        `-moz-osx-font-smoothing`,
        `text-rendering`,
        `font-synthesis`,
      ])
        reference.style.setProperty(p, s.getPropertyValue(p))
      reference.innerHTML = `Ågypqj<span style="display:inline-block;vertical-align:baseline;width:0;height:0"></span>`
      reference.dataset.inkReference = ``
      document.body.append(reference)
      const left = r.left + parseFloat(s.borderLeftWidth),
        top = r.top + parseFloat(s.borderTopWidth)
      // The font's ascent and descent lines around each element's baseline: a
      // hosted face owes the ink between them (native-input paint law).
      const context = document.createElement(`canvas`).getContext(`2d`)!
      context.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`
      const metrics = context.measureText(`Ågypqj`)
      const ascent = metrics.fontBoundingBoxAscent,
        descent = metrics.fontBoundingBoxDescent
      const contentTop = top + parseFloat(s.paddingTop)
      const content =
        r.height -
        parseFloat(s.borderTopWidth) -
        parseFloat(s.borderBottomWidth) -
        parseFloat(s.paddingTop) -
        parseFloat(s.paddingBottom)
      const inputBaseline = contentTop + content / 2 + baselineFromCenter
      // The reference's baseline sits a whole 120px from the input's, so both
      // band crops fall on the same sub-pixel phase.
      const marker = reference.lastChild as HTMLElement
      reference.style.top = `${inputBaseline + window.scrollY + 120 - (marker.getBoundingClientRect().top - reference.getBoundingClientRect().top)}px`
      const referenceBaseline = marker.getBoundingClientRect().top
      const moved = reference.getBoundingClientRect()
      const band = (x: number, width: number, baseline: number) => ({
        x,
        y: Math.ceil(baseline - ascent),
        width,
        height: Math.floor(baseline + descent) - Math.ceil(baseline - ascent),
      })
      return {
        inputBand: band(
          left,
          r.width -
            parseFloat(s.borderLeftWidth) -
            parseFloat(s.borderRightWidth),
          inputBaseline
        ),
        referenceBand: band(moved.left, moved.width, referenceBaseline),
        input: {
          x: left,
          y: top,
          width:
            r.width -
            parseFloat(s.borderLeftWidth) -
            parseFloat(s.borderRightWidth),
          height:
            r.height -
            parseFloat(s.borderTopWidth) -
            parseFloat(s.borderBottomWidth),
        },
        reference: {
          x: moved.left,
          y: moved.top,
          width: moved.width,
          height: moved.height,
        },
      }
    },
    { host, baselineFromCenter }
  )
  const ink = {
    input: await inkOf(regions.input),
    reference: await inkOf(regions.reference),
    inputBand: await inkOf(regions.inputBand),
    referenceBand: await inkOf(regions.referenceBand),
  }
  await page!.evaluate(() =>
    document.querySelector(`[data-ink-reference]`)?.remove()
  )
  return ink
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
    out.push({
      ...s,
      referenceBaseline: ref.baseline,
      ink: await inkSample(s.host, s.baseline),
    })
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
    statement: `For every supported host (bare input, Radix TextField, MUI TextField, shadcn input, Mantine TextInput, antd Input, Chakra Input), a native single-line text input's editor line box is the larger of the theme's line height for its step (--type-line-height-n where --font-size-n is the input's font size) and the input face's normal line box in every engine (a prepared input face's own written metrics), raised until its top and bottom, in the placement of every engine that clips an input's text at its line box (Chromium and WebKit), are at or beyond the face's ascent and descent lines (in Chromium, half a CSS px beyond them, since it clips at the line box's edges rounded to whole CSS px), within one layout unit (${unit}px); library-framed hosts (bare, Radix, MUI, Mantine, antd, Chakra) size the editor: the Base UI editor's content box is the line box, and a fixed-height host keeps its content box with the line box centered in it (MUI's input content box is its editor height, 1.4375 × its reference size; Radix's input border box fills its root's content box; Mantine's input content box is its editor height, its frame less its border; Chakra's likewise; antd's is its frame less its border and padding), and paint the input's text ink unclipped (a hosted face's between its ascent and descent lines, a prepared face's all of it), and their editor baseline sits where a library-free input with the same font and insets, that line-height and a content box that tall puts it, measured from the content-box center (shadcn's frame and the editor's place in it are the host's); an input whose raw CSS font is smaller than its step keeps the step's line box; a face without vertical metrics is reported unverified and keeps the engine's own line box; in Chromium, Firefox and WebKit.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-07: input line box is max(theme line height, the face's full ink height), consistent across engines. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-09: a host input with a fixed editor height keeps its frame; a taller line box extends into the host's padding. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-11: a fixed-height host (MUI's editor height, Radix's root content) keeps its content box; the line box is centered in it. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the input line box is max(theme, the face's normal, the smallest box whose top in each engine's placement is at or above the face's ascent line); the earlier padding-for-content trade is withdrawn because content boxes do not clip. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: Chromium's ink cover adds 0.5 CSS px above and below the ink band, because Chromium clips input text at the line-box edge rounded to whole CSS px; WebKit's placeholder painting one device row above the same text as a value is a recorded engine limit, and the paint check allows that one row for WebKit placeholders only. Measured 2026-12-12 on a plain page: Chromium and WebKit clip an input's text at its line box whatever its content box (an Epilogue 18.5px Å loses 2-3 device rows above a 22.2px line box with a 31.6, 22.2 or 15px content box, none above a 27px one), and Firefox does not. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: cover Mantine. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-11: cover Mantine, Chakra UI v3, Ant Design, and prove the unstyled ones.`,
    limits: `Four bundled faces at weight 400 hosted at leading 0.8, 1.25 and 1.6 (Epilogue, whose rounded ascent falls short, among them); Inter and Bodoni Moda prepared (every real face of the family) and Inter without vertical metrics at 1.25; body base 16px, hosts at the body step (Radix size 2 at its own step), DPR 1, the configured browser on its OS. Normal line boxes come from the measured engine models (line-box-models.ts: macOS, Windows and Linux Chromium and Firefox, macOS WebKit). The baseline is judged relative to the content-box center, so frame placement (owned by native-input) is excluded. Mantine at its default size (sm) and Chakra at its default size (md) only; Chakra's baseline CSS applies to its own section only. Other Radix, MUI and Mantine sizes, Radix responsive sizes, shadcn text utilities, other fonts and weights are not covered. A bare input whose raw CSS font is 0.75 of its step keeps the step's line box.`,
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
    // Every host renders an input: a host the fixture cannot find is a
    // failure, not a skipped sample.
    for (const host of [...framed, `shadcn`])
      if (!m.samples.some((s) => s.host === host))
        return violation(`measured`, `no ${host} input sample`, law)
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
      // A fixed-height host keeps its box (MUI: the input's content box at
      // its editor height; Radix: the input's border box at the root's
      // content); the Base UI editor's content box is the line box.
      // Mantine: its editor's content box at its editor height (a taller
      // line box spills past it; content boxes do not clip). Chakra: the same,
      // at its own editor height.
      const [box, content] =
        s.host === `mui` ||
        s.host === `mantine` ||
        s.host === `antd` ||
        s.host === `chakra`
          ? [s.content, hostEditorHeight(s.host, 16)]
          : s.host === `radix`
            ? [s.frame, s.hostContent]
            : [s.content, line]
      if (framed.includes(s.host) && !(Math.abs(box - content) <= unit))
        return violation(
          `measured`,
          `${where}: editor box ${box.toFixed(3)}px, expected ${content.toFixed(3)}px`,
          law,
          { actual: box, expected: content }
        )
      // A prepared face owes all its ink; a hosted face's ink beyond its
      // ascent and descent is the engine editor's clip (native-input paint).
      // A hosted face owes the ink between its ascent and descent lines; the
      // engine's editor clips at its line box (Chromium, WebKit), so the line
      // box has to cover them.
      if (
        h.source === `hosted` &&
        framed.includes(s.host) &&
        !inkKept({ input: s.ink.inputBand, reference: s.ink.referenceBand })
      )
        return violation(
          `measured`,
          `${where}: text ink inside the ascent and descent lines clipped ${JSON.stringify({ input: s.ink.inputBand, reference: s.ink.referenceBand })}`,
          law
        )
      if (h.source === `prepared` && framed.includes(s.host) && !inkKept(s.ink))
        return violation(
          `measured`,
          `${where}: text ink clipped ${JSON.stringify(s.ink)}`,
          law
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
      name: `a prepared MUI input with its ink clipped`,
      law,
      history: { enumerated: 12 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: {
                  ...(t.value as Measured),
                  samples: (t.value as Measured).samples.map((s) =>
                    s.host === `mui`
                      ? {
                          ...s,
                          ink: {
                            ...s.ink,
                            input: {
                              mass: s.ink.reference.mass * 0.9,
                              rows: s.ink.reference.rows - 3,
                            },
                          },
                        }
                      : s
                  ),
                },
              }
            : t
        ),
    },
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
      history: { enumerated: 12 },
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
      history: { enumerated: 14 },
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
