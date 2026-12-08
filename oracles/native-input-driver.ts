import { fileURLToPath } from "node:url"
import { launchReceivingBrowser } from "./browser-launch"
import { matchInk, type InkPixel } from "./ink-transport"
import type { NativeInputFamily } from "../src/typography/native-input-family"
import {
  createBrowserHistory,
  createBrowserHost,
  withHistoryCleanup,
  describeHistoryFailure,
  type HistoryOwner,
} from "./browser-history"
import { historySignal } from "./browser-test-scope"
import { build } from "vite"
import { type Page } from "playwright"
import { createRequire } from "node:module"
import { writeFileSync } from "node:fs"
import path from "node:path"
import {
  compileIntegration,
  type IntegrationCompilerPlan,
} from "./integration-compiler"
import { fontSources } from "./font-fixtures"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import type { InputPlan, InputGeometry } from "./native-input-fixture"
import type { NativeInputSourceResult } from "../src/typography/font-source-build"
import { createControlInputStyle } from "../src/typography/control-layout"
const require = createRequire(import.meta.url)
const { PNG } = require(`pngjs`) as {
  PNG: {
    sync: {
      read(buffer: Buffer): { width: number; height: number; data: Buffer }
    }
  }
}
type PaintedInput = InputGeometry & { paint: ReturnType<typeof paint> }
type Fixture = Window[`nativeInputFixture`]
type Editing = {
  key: string | null
  tag: string
  type: string
  value: string
  start: number | null
  end: number | null
  active: boolean
  long: { value: string; position: number | null; scrolled: boolean }
}
interface InputPhase {
  sourceFaces?: InputOutcome[`sources`]
  base: number
  before: InputGeometry[]
  passes: PaintedInput[][]
  runtime: PaintedInput[]
  runtimeRepeat: PaintedInput[]
  caps: PaintedInput[]
  placeholder: PaintedInput[]
  editing: Editing[]
}
interface LegacyInputPhase extends InputPhase {
  auxiliary: ReturnType<Fixture[`auxiliary`]>
  lifecycle: Awaited<ReturnType<Fixture[`lifecycle`]>>
  responsive: InputGeometry[]
  responsiveFresh: InputGeometry[]
  loaded: InputGeometry[]
  loadedFresh: InputGeometry[]
  lateFace: ReturnType<Fixture[`lateFaceState`]>
  stopped: string[]
}
export interface PreparedInputReceiver {
  families?: readonly NativeInputFamily[]
  sources: readonly Extract<NativeInputSourceResult, { status: `ready` }>[]
  /** Exercise an authored font change at the middle checkpoint, then return. */
  nextFont?: string
  keyboard?: boolean
}
export interface InputOutcome<Phase extends InputPhase = LegacyInputPhase> {
  ok: boolean
  errors: string[]
  error?: string
  phases: Phase[]
  sources?: {
    family: string
    resource: string
    originalFamily: string
    originalResource: string
    weight: number
    loaded: boolean
  }[]
}
export type PreparedInputOutcome = InputOutcome<InputPhase>
const cache = new Map<string, PreparedInputOutcome>()
let originalReceiverFonts: ReturnType<typeof codeFontSources> | undefined
const host = createBrowserHost(() => launchReceivingBrowser())
const histories = createBrowserHistory(initialize)
async function initialize(owner: HistoryOwner) {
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
          new URL(`./native-input-fixture.tsx`, import.meta.url)
        ),
        formats: [`iife`],
        name: `NativeInputFixture`,
      },
    },
  })
  const result = Array.isArray(built) ? built[0] : built
  if (!(`output` in result)) throw Error(`Unexpected watcher`)
  owner.check()
  const browser = await host.get()
  owner.check()
  const p = await owner.own(
    await browser.newPage({
      viewport: { width: 650, height: 1200 },
      deviceScaleFactor: Number(process.env.ORACLE_DPR || 1),
    })
  )
  await p.setContent(`<!doctype html><html lang="en"><div id="root"></div>`)
  for (const asset of result.output)
    if (asset.type === `asset` && asset.fileName.endsWith(`.css`))
      await p.addStyleTag({ content: String(asset.source) })
  await p.addStyleTag({
    content: `html,body{margin:0;background:white} .input-row{display:grid;grid-template-columns:280px 280px;gap:20px;padding:12px;align-items:start;background:white} [data-reference]{position:relative;background:white} [data-baseline]{display:inline-block;width:0;height:0;font-size:0;line-height:0;vertical-align:baseline} [data-actual] *{border-color:transparent!important;outline-color:transparent!important;box-shadow:none!important} [data-actual] input{color:black!important;background:white!important;caret-color:transparent!important} [data-actual] input::placeholder{color:black!important;opacity:1!important} *{animation:none!important;transition:none!important}`,
  })
  await p.evaluate(async (faces) => {
    for (const f of faces)
      document.fonts.add(
        await new FontFace(
          f.family,
          `url(data:font/woff2;base64,${f.base64})`,
          { weight: String(f.weight) }
        ).load()
      )
    await document.fonts.ready
  }, fontSources())
  await p.evaluate((anchors) => {
    ;(
      window as unknown as { __nativeInputAnchors: unknown }
    ).__nativeInputAnchors = anchors
  }, codeAnchors)
  for (const chunk of result.output)
    if (chunk.type === `chunk`) await p.addScriptTag({ content: chunk.code })
  return p
}
function integration(h: InputPlan): IntegrationCompilerPlan {
  const profile = {
    compact: [1.3, 0.3, 2],
    regular: [1.5, 0.45, 2],
    extended: [2.4, 0.7, 2],
  }[h.profile]
  return {
    base: h.base,
    ratio: 2,
    leading: h.leading,
    heading: 1.1,
    font: h.font,
    headingFont: `inter`,
    codeFont: `source-code-pro`,
    bodyWeight: h.weight,
    headingWeight: 700,
    bodyColor: `black`,
    headingColor: `black`,
    above: profile[0],
    below: profile[1],
    bleed: profile[2],
    density: 1,
    gap: 4,
    margin: 0,
    width: 650,
    responsive: false,
    portal: false,
    updates: 0,
    normal: false,
    referenceMode: `custom-complete`,
  }
}
function paint(
  buffer: Buffer,
  rowTop: number,
  rowHeight: number,
  ink: InputGeometry[`paintRect`],
  lines: InputGeometry[`metricLines`] = null
) {
  const p = PNG.sync.read(buffer),
    dpr = Number(process.env.ORACLE_DPR || 1)
  // Rows judged: all, or (unmodified fonts) only those inside the font's
  // ascent and descent lines, where the browser's input editor cannot clip.
  // Reference ink outside them is counted, not judged.
  const first = lines ? Math.max(0, Math.ceil(lines.ascent * dpr)) : 0
  const last = lines
    ? Math.min(Math.round(rowHeight * dpr), Math.floor(lines.descent * dpr))
    : Math.round(rowHeight * dpr)
  const at = (lane: number, x: number, y: number) =>
    ((Math.round(rowTop * dpr) + y) * p.width +
      Math.round((12 + lane * 300) * dpr) +
      x) *
    4
  const dark = (i: number) =>
    p.data[i] < 90 && p.data[i + 1] < 90 && p.data[i + 2] < 90
  // Ink points are pixels with every channel below 90. Where antialiasing
  // never gets that dark in the reference lane (thin small text on Linux
  // FreeType grayscale, light placeholders), the same relative cutoff, 65% of
  // the reference lane's darkest coverage, applies to both lanes instead.
  let referenceDark = false,
    referenceMax = 0
  for (let y = first; y < last; y++)
    for (let x = 0; x < 280 * dpr; x++) {
      const i = at(1, x, y)
      referenceDark ||= dark(i)
      referenceMax = Math.max(
        referenceMax,
        765 - p.data[i] - p.data[i + 1] - p.data[i + 2]
      )
    }
  const isInk = referenceDark
    ? dark
    : (i: number) =>
        referenceMax > 0 &&
        765 - p.data[i] - p.data[i + 1] - p.data[i + 2] >= 0.65 * referenceMax
  const scans = [0, 1].map((lane) => {
    const points = new Set<string>()
    let top = p.height,
      bottom = -1
    for (let y = first; y < last; y++)
      for (let x = 0; x < 280 * dpr; x++) {
        const i = at(lane, x, y)
        if (isInk(i)) {
          points.add(`${x},${y}`)
          top = Math.min(top, y)
          bottom = Math.max(bottom, y)
        }
      }
    return { points, top, bottom }
  })
  const unmatched = (a: Set<string>, b: Set<string>) =>
    [...a].filter((s) => {
      const [x, y] = s.split(`,`).map(Number)
      for (let dx = -1; dx <= 1; dx++)
        for (let dy = -1; dy <= 1; dy++)
          if (b.has(`${x + dx},${y + dy}`)) return false
      return true
    }).length
  const [a, b] = scans
  let actualMass = 0,
    referenceMass = 0
  const actualInk: InkPixel[] = [],
    referenceInk: InkPixel[] = []
  // The original source's measured ink bounds plus two device pixels include
  // antialias coverage. Both lanes use this same rectangle; thresholded dark
  // points remain spatial diagnostics and never choose the mass region.
  if (!ink || !Object.values(ink).every(Number.isFinite)) {
    actualMass = NaN
    referenceMass = NaN
  } else {
    const left = Math.max(0, Math.floor(ink.left * dpr) - 2),
      right = Math.min(280 * dpr, Math.ceil(ink.right * dpr) + 2)
    const top = Math.max(first, Math.floor(ink.top * dpr) - 2),
      bottom = Math.min(last, Math.ceil(ink.bottom * dpr) + 2)
    for (let y = top; y < bottom; y++)
      for (let x = left; x < right; x++)
        for (const lane of [0, 1]) {
          const X = Math.round((12 + lane * 300) * dpr) + x
          const i = ((Math.round(rowTop * dpr) + y) * p.width + X) * 4
          const alpha = 765 - p.data[i] - p.data[i + 1] - p.data[i + 2]
          if (lane === 0) {
            actualMass += alpha / 765
            if (alpha > 0) actualInk.push({ x, y, alpha })
          } else {
            referenceMass += alpha / 765
            if (alpha > 0) referenceInk.push({ x, y, alpha })
          }
        }
  }
  const matchedMass = matchInk(actualInk, referenceInk) / 765
  // Reference ink rows outside the judged band, above and below it.
  const outside = { above: 0, below: 0 }
  if (lines)
    for (let y = 0; y < Math.round(rowHeight * dpr); y++) {
      if (y >= first && y < last) continue
      for (let x = 0; x < 280 * dpr; x++)
        if (isInk(at(1, x, y))) {
          outside[y < first ? `above` : `below`]++
          break
        }
    }
  return {
    outsideAbove: outside.above,
    outsideBelow: outside.below,
    actualMass,
    referenceMass,
    missingMass: Math.max(0, referenceMass - matchedMass),
    extraMass: Math.max(0, actualMass - matchedMass),
    actualCount: a.points.size,
    referenceCount: b.points.size,
    actualTop: a.top / dpr,
    actualBottom: a.bottom / dpr,
    referenceTop: b.top / dpr,
    referenceBottom: b.bottom / dpr,
    missing: unmatched(b.points, a.points),
    extra: unmatched(a.points, b.points),
  }
}
async function snapshots(p: Page, h: InputPlan, metricBand = false) {
  await p.evaluate((h) => window.nativeInputFixture.reference(h), h)
  const geometry = await p.evaluate(() => window.nativeInputFixture.geometry())
  const buffer = await p.screenshot({ fullPage: true })
  if (process.env.NATIVE_INPUT_CAPTURE)
    writeFileSync(
      `${process.env.NATIVE_INPUT_CAPTURE}-${Date.now()}.png`,
      buffer
    )
  return geometry.map((g) => ({
    ...g,
    paint: paint(
      buffer,
      g.rowTop,
      g.rowHeight,
      g.paintRect,
      metricBand ? g.metricLines : null
    ),
  }))
}
export function renderNativeInputs(
  h: InputPlan,
  signal: ReturnType<typeof historySignal> | undefined,
  receiver: PreparedInputReceiver
): Promise<PreparedInputOutcome>
export function renderNativeInputs(
  h: InputPlan,
  signal?: ReturnType<typeof historySignal>
): Promise<InputOutcome>
export async function renderNativeInputs(
  h: InputPlan,
  signal = historySignal(),
  receiver?: PreparedInputReceiver
) {
  // Unmodified hosted fonts (no prepared receiver): the browser's input editor
  // ends at the font's ascent and descent lines, so only ink inside them is
  // owed. Prepared (self-hosted) fonts carry a line-gap reserve; all ink.
  const unmodified = !receiver
  return histories.run(signal, async (p, check) => {
    // Cache the browser collaborator, never instrumented geometry resolution.
    const errors: string[] = []
    const listener = (e: Error) => errors.push(String(e))
    p.on(`pageerror`, listener)
    try {
      const bases = h.update
        ? receiver
          ? [h.base, h.base + 0.5, h.base]
          : [h.base, h.base + 0.5]
        : [h.base]
      const compiled = bases.map((base, index) => {
        const current = {
          ...h,
          base,
          font:
            receiver && index === 1 ? (receiver.nextFont ?? h.font) : h.font,
        }
        return {
          base,
          current,
          themes: compileIntegration(
            integration(current),
            {},
            receiver?.families
          ),
        }
      })
      if (receiver) {
        originalReceiverFonts ??= codeFontSources().filter(
          (f) => f.style === `normal`
        )
        const requestedFamilies = new Set(compiled.map((c) => c.current.font))
        const requestedFaces = originalReceiverFonts.filter(
          (f) =>
            requestedFamilies.has(f.family) &&
            (f.weight === 400 || f.weight === h.weight)
        )
        await p.evaluate(async (faces) => {
          for (const face of faces) {
            if (
              ![...document.fonts].some(
                (f) =>
                  f.family === face.family &&
                  Number(f.weight) === face.weight &&
                  f.style === `normal`
              )
            )
              document.fonts.add(
                await new FontFace(
                  face.family,
                  `url(data:font/woff2;base64,${face.base64})`,
                  { weight: String(face.weight), style: `normal` }
                ).load()
              )
          }
          await document.fonts.ready
        }, requestedFaces)
      }
      const key = JSON.stringify({
        compiled,
        sources: receiver?.sources.map((s) => [s.family, s.resource, s.css]),
        keyboard: receiver?.keyboard,
      })
      const resolve = (measured: InputGeometry[], current: InputPlan) =>
        measured.map((g) => ({
          key: g.key,
          offset: createControlInputStyle({
            // The frame is the input's margin box.
            baseline: g.marginTop + g.nativeBaseline,
            frame: g.marginTop + g.inputHeight + g.marginBottom,
            size:
              current.override ||
              (g.key.startsWith(`radix-`)
                ? current.base *
                  2 ** [-0.5, -0.25, 0][Number(g.key.slice(-1)) - 1]
                : current.base),
          }).offset,
        }))
      const cached = cache.get(key)
      if (cached) {
        let same = true
        for (const phase of cached.phases)
          for (let round = 0; round < 2; round++) {
            const offsets = resolve(
              round === 0 ? phase.before : phase.passes[round - 1],
              { ...h, base: phase.base }
            )
            if (
              JSON.stringify(offsets) !==
              JSON.stringify(
                phase.passes[round].map((g) => ({
                  key: g.key,
                  offset: g.offset,
                }))
              )
            )
              same = false
          }
        if (same) return cached
      }
      const phases: InputPhase[] = []
      for (const { base, current, themes } of compiled) {
        await p.mouse.move(640, 1190)
        await p.evaluate((args) => window.nativeInputFixture.mount(args), {
          h: current,
          themes,
        })
        // Test receiver for the public unscaled asset: original family remains
        // the paint provider; only native editors select the prepared alias.
        await p.evaluate(
          async ({ current, sources, automatic }) => {
            const root = document.querySelector(`#root`)!
            for (const input of root.querySelectorAll<HTMLInputElement>(
              `input[data-prepared-face]`
            )) {
              input.style.removeProperty(`font-family`)
              input.removeAttribute(`data-prepared-face`)
            }
            const anchors = (
              window as unknown as {
                __nativeInputAnchors: Array<{
                  family: string
                  resource: string
                  weight: number
                  style: string
                }>
              }
            ).__nativeInputAnchors
            for (const source of sources) {
              if (!document.getElementById(source.family)) {
                const css = document.createElement(`style`)
                css.id = source.family
                css.textContent = source.css
                document.head.append(css)
                // Byte-preservation transfers the original metrics to this exact
                // derived resource; both identities remain separately observed.
              }
              if (
                !anchors.some(
                  (a) =>
                    a.family === source.family &&
                    a.resource === source.resource &&
                    a.weight === source.provenance.weight &&
                    a.style === source.provenance.style
                )
              )
                anchors.push({
                  ...source.measurement,
                  family: source.family,
                  resource: source.resource,
                })
            }
            if (!automatic)
              for (const row of root.querySelectorAll<HTMLElement>(
                `.input-row`
              )) {
                const weight = row.dataset.key!.startsWith(`radix-`)
                  ? 400
                  : current.weight
                const source = sources.find(
                  (s) =>
                    s.provenance.family === current.font &&
                    s.provenance.weight === weight
                )
                if (!source) continue
                const input = row.querySelector(`input`)!
                input.style.fontFamily = JSON.stringify(source.family)
                input.setAttribute(`data-prepared-face`, source.resource)
              }
            await Promise.all(
              sources.map((source) =>
                document.fonts.load(
                  `${source.provenance.style} ${source.provenance.weight} 16px ${JSON.stringify(source.family)}`,
                  `HÅx`
                )
              )
            )
            await document.fonts.ready
            window.nativeInputFixture.synchronize()
          },
          {
            current,
            automatic: !!receiver?.families,
            sources:
              receiver?.sources.map(
                ({ family, resource, css, measurement, provenance }) => ({
                  family,
                  resource,
                  css,
                  measurement,
                  provenance,
                })
              ) ?? [],
          }
        )
        const before = await p.evaluate(() =>
          window.nativeInputFixture.geometry()
        )
        const passes: PaintedInput[][] = []
        for (let round = 0; round < 2; round++) {
          const measured = await p.evaluate(() =>
            window.nativeInputFixture.geometry()
          )
          const offsets = resolve(measured, current)
          await p.evaluate(
            (offsets) => window.nativeInputFixture.apply(offsets),
            offsets
          )
          passes.push(await snapshots(p, current, unmodified))
        }
        await p.evaluate(() => window.nativeInputFixture.resetOffsets())
        await p.evaluate(() => window.nativeInputFixture.synchronize())
        const runtime = await snapshots(p, current, unmodified)
        await p.evaluate(() => window.nativeInputFixture.synchronize())
        const runtimeRepeat = await snapshots(p, current, unmodified)
        await p.evaluate(() => window.nativeInputFixture.sample(`H`))
        const caps = await snapshots(p, current, unmodified)
        await p.evaluate(() => window.nativeInputFixture.sample(`Ågypqj`, true))
        const placeholder = await snapshots(p, current, unmodified)
        const editing: Editing[] = []
        for (const key of before.map((g) => g.key)) {
          const input = p.locator(`[data-key="${key}"] input`)
          await input.click()
          if (receiver?.keyboard) {
            await input.fill(``)
            await input.pressSequentially(`native editing`)
          } else await input.fill(`native editing`)
          await input.evaluate((e: HTMLInputElement) =>
            e.setSelectionRange(0, 0)
          )
          await input.press(`ArrowRight`)
          await input.press(`Shift+ArrowRight`)
          const edited = await input.evaluate((e: HTMLInputElement) => ({
            key: e.getAttribute(`aria-label`),
            tag: e.tagName,
            type: e.type,
            value: e.value,
            start: e.selectionStart,
            end: e.selectionEnd,
            active: e === document.activeElement,
          }))
          await input.fill(`0123456789`.repeat(10))
          await input.evaluate((e: HTMLInputElement) =>
            e.setSelectionRange(e.value.length, e.value.length)
          )
          await input.press(`ArrowLeft`)
          await input.press(`Backspace`)
          // Native editor scrolling can be committed during rendering (Firefox).
          await p.evaluate(
            () =>
              new Promise<void>((resolve) =>
                requestAnimationFrame(() => resolve())
              )
          )
          const long = await input.evaluate((e: HTMLInputElement) => ({
            value: e.value,
            position: e.selectionStart,
            scrolled: Number.isFinite(e.scrollLeft) && e.scrollLeft > 0,
          }))
          editing.push({ ...edited, long })
          await input.blur()
        }
        const sourceFaces = receiver
          ? await p.evaluate(
              (provided) =>
                provided.map((s) => ({
                  family: s.family,
                  resource: s.resource,
                  originalFamily: s.provenance.family,
                  originalResource: s.provenance.resource,
                  weight: s.provenance.weight,
                  observedFaces: [...document.fonts]
                    .filter((f) => f.family.includes(s.family))
                    .map((f) => ({
                      family: f.family,
                      weight: f.weight,
                      status: f.status,
                    })),
                  loaded: [...document.fonts].some(
                    (f) =>
                      f.family.replaceAll(`"`, ``).replaceAll(`'`, ``) ===
                        s.family &&
                      Number(f.weight) === s.provenance.weight &&
                      f.status === `loaded`
                  ),
                })),
              receiver.sources.map(({ family, resource, provenance }) => ({
                family,
                resource,
                provenance,
              }))
            )
          : undefined
        // Protected receiving owes these settled observations, not the legacy
        // raw-CSS fallback lifecycle. Keep those two evidence boundaries typed.
        if (receiver) {
          phases.push({
            sourceFaces,
            base,
            before,
            passes,
            runtime,
            runtimeRepeat,
            caps,
            placeholder,
            editing,
          })
          continue
        }
        const auxiliary = await p.evaluate(() =>
          window.nativeInputFixture.auxiliary()
        )
        const lifecycle = await p.evaluate(() =>
          window.nativeInputFixture.lifecycle()
        )
        let responsive!: InputGeometry[],
          responsiveFresh!: InputGeometry[],
          loaded!: InputGeometry[],
          loadedFresh!: InputGeometry[],
          lateFace!: ReturnType<Fixture[`lateFaceState`]>,
          stopped!: string[]
        await withHistoryCleanup(
          async () => {
            await p.evaluate(() => window.nativeInputFixture.startResponsive())
            await p.evaluate(() =>
              window.nativeInputFixture.lifecycleGeometry()
            )
            await p.setViewportSize({ width: 590, height: 1200 })
            responsive = await p.evaluate(() =>
              window.nativeInputFixture.lifecycleGeometry()
            )
            responsiveFresh = await p.evaluate(() =>
              window.nativeInputFixture.synchronize()
            )
            await p.setViewportSize({ width: 650, height: 1200 })
            await p.evaluate(() =>
              window.nativeInputFixture.lifecycleGeometry()
            )
            loaded = await p.evaluate(
              (data) => window.nativeInputFixture.lateFont(data),
              fontSources().find(
                (f) => f.family === `playfair-display` && f.weight === 400
              )!.base64
            )
            loadedFresh = await p.evaluate(() =>
              window.nativeInputFixture.synchronize()
            )
            lateFace = await p.evaluate(() =>
              window.nativeInputFixture.lateFaceState()
            )
          },
          async () => {
            await withHistoryCleanup(
              async () => {
                stopped = await p.evaluate(() =>
                  window.nativeInputFixture.stopResponsive()
                )
              },
              () => p.setViewportSize({ width: 650, height: 1200 })
            )
          }
        )
        const phase: LegacyInputPhase = {
          ...(sourceFaces ? { sourceFaces } : {}),
          base,
          before,
          passes,
          runtime,
          runtimeRepeat,
          caps,
          placeholder,
          editing,
          auxiliary,
          lifecycle,
          responsive,
          responsiveFresh,
          loaded,
          loadedFresh,
          lateFace,
          stopped,
        }
        phases.push(phase)
      }
      const sources = receiver
        ? await p.evaluate(
            (provided) =>
              provided.map((s) => ({
                family: s.family,
                resource: s.resource,
                originalFamily: s.provenance.family,
                originalResource: s.provenance.resource,
                weight: s.provenance.weight,
                observedFaces: [...document.fonts]
                  .filter((f) => f.family.includes(s.family))
                  .map((f) => ({
                    family: f.family,
                    weight: f.weight,
                    status: f.status,
                  })),
                loaded: [...document.fonts].some(
                  (f) =>
                    f.family.replaceAll(`"`, ``).replaceAll(`'`, ``) ===
                      s.family &&
                    Number(f.weight) === s.provenance.weight &&
                    f.status === `loaded`
                ),
              })),
            receiver.sources.map(({ family, resource, provenance }) => ({
              family,
              resource,
              provenance,
            }))
          )
        : undefined
      const value = {
        ok: true,
        errors,
        phases,
        ...(sources ? { sources } : {}),
      }
      check()
      cache.set(key, value)
      return value
    } catch (e) {
      return { ok: false, errors, error: describeHistoryFailure(e), phases: [] }
    } finally {
      p.off(`pageerror`, listener)
    }
  })
}
// Placement has a separate fast receiver: no paint reference or raster verdict
// chooses the baseline target. Real Radix/MUI components and an unscoped input
// pass through the same browser normalizer at each mounted/update checkpoint.
export async function renderInputReference(
  h: InputPlan,
  signal = historySignal()
) {
  return histories.run(signal, async (p, check) => {
    const errors: string[] = []
    const listener = (error: Error) => errors.push(String(error))
    p.on(`pageerror`, listener)
    const phases: {
      before: InputGeometry[]
      first: InputGeometry[]
      repeat: InputGeometry[]
    }[] = []
    try {
      for (const base of h.update ? [h.base, h.base + 0.5] : [h.base]) {
        const current = { ...h, base }
        await p.evaluate((args) => window.nativeInputFixture.mount(args), {
          h: current,
          themes: compileIntegration(integration(current), {}),
        })
        const before = await p.evaluate(() =>
          window.nativeInputFixture.placementGeometry()
        )
        await p.evaluate(() => window.nativeInputFixture.synchronize())
        const first = await p.evaluate(() =>
          window.nativeInputFixture.placementGeometry()
        )
        await p.evaluate(() => window.nativeInputFixture.synchronize())
        const repeat = await p.evaluate(() =>
          window.nativeInputFixture.placementGeometry()
        )
        await p.evaluate(() => new Promise(requestAnimationFrame))
        phases.push({ before, first, repeat })
        check()
      }
      return { ok: true, errors, phases }
    } catch (error) {
      return {
        ok: false,
        errors: [...errors, describeHistoryFailure(error)],
        phases,
      }
    } finally {
      p.off(`pageerror`, listener)
    }
  })
}

export async function closeNativeInputs() {
  try {
    await withHistoryCleanup(
      () => histories.close(),
      () => host.close()
    )
  } finally {
    cache.clear()
  }
}
