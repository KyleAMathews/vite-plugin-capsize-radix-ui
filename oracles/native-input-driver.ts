import { createHash } from "node:crypto"
import { fileURLToPath } from "node:url"
import { launchReceivingBrowser } from "./browser-launch"
import { compareLanes } from "./raster-alignment"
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
type PaintedInput = InputGeometry & {
  paint: ReturnType<typeof paint>
  /**
   * A WebKit placeholder compared one device row lower, with no further
   * shift: WebKit can paint a placeholder one row above the same text as a
   * value (recorded engine limit, decision by Kyle Mathews, 2026-12-12).
   */
  raised?: { engine: `webkit`; paint: ReturnType<typeof paint> }
}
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
  /** The prepared input sources the theme is configured with. */
  families?: readonly NativeInputFamily[]
  /** Bind inputs through the theme's families; else the receiver sets the face. */
  automatic?: boolean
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
  lines: InputGeometry[`metricLines`] = null,
  raise = 0
) {
  // Rows judged: all, or (unmodified fonts) only those inside the font's
  // ascent and descent lines, where the browser's input editor cannot clip.
  // The comparison aligns the lanes by up to one device pixel (see
  // raster-alignment.ts).
  return compareLanes(PNG.sync.read(buffer), {
    rowTop,
    rowHeight,
    ink,
    lines,
    dpr: Number(process.env.ORACLE_DPR || 1),
    ...(raise ? { raise, shifts: [{ dx: 0, dy: 0 }] } : {}),
  })
}
async function snapshots(
  p: Page,
  h: InputPlan,
  metricBand = false,
  placeholder = false
): Promise<PaintedInput[]> {
  await p.evaluate((h) => window.nativeInputFixture.reference(h), h)
  const geometry = await p.evaluate(() => window.nativeInputFixture.geometry())
  const buffer = await p.screenshot({ fullPage: true })
  if (process.env.NATIVE_INPUT_CAPTURE) {
    const stamp = `${process.env.NATIVE_INPUT_CAPTURE}-${Date.now()}`
    writeFileSync(`${stamp}.png`, buffer)
    // Probe for the fractional-DPR investigation: each row's vertical boxes
    // in page CSS px, so a reader can place them on the device grid.
    const boxes = await p.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>(`.input-row`)].map((row) => {
        const input = row.querySelector(`input`)!
        const frame = row.querySelector<HTMLElement>(
          `.rt-TextFieldRoot,.MuiInputBase-root`
        )!
        const fs = getComputedStyle(frame),
          is = getComputedStyle(input)
        const fr = frame.getBoundingClientRect(),
          ir = input.getBoundingClientRect()
        const text = row.querySelector<HTMLElement>(`[data-reference-text]`)
        const marker = text?.querySelector<HTMLElement>(`[data-baseline]`)
        const y = window.scrollY
        return {
          key: row.dataset.key,
          rowTop: row.getBoundingClientRect().top + y,
          frameTop: fr.top + y,
          frameBorderTop: parseFloat(fs.borderTopWidth),
          framePaddingTop: parseFloat(fs.paddingTop),
          inputTop: ir.top + y,
          inputBorderTop: parseFloat(is.borderTopWidth),
          inputPaddingTop: parseFloat(is.paddingTop),
          inputMarginTop: parseFloat(is.marginTop),
          inputHeight: ir.height,
          lineHeight: is.lineHeight,
          fontSize: is.fontSize,
          offset: is.getPropertyValue(`--type-input-offset`),
          referenceTop: text ? text.getBoundingClientRect().top + y : null,
          referenceBaseline: marker
            ? marker.getBoundingClientRect().top + y
            : null,
        }
      })
    )
    writeFileSync(
      `${stamp}.json`,
      JSON.stringify({
        dpr: Number(process.env.ORACLE_DPR || 1),
        geometry,
        boxes,
      })
    )
  }
  const lines = (g: InputGeometry) => (metricBand ? g.metricLines : null)
  return geometry.map((g) => ({
    ...g,
    paint: paint(buffer, g.rowTop, g.rowHeight, g.paintRect, lines(g)),
    ...(placeholder && process.env.ORACLE_BROWSER === `webkit`
      ? {
          raised: {
            engine: `webkit` as const,
            paint: paint(
              buffer,
              g.rowTop,
              g.rowHeight,
              g.paintRect,
              lines(g),
              1
            ),
          },
        }
      : {}),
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
      // The outcome cache is keyed by a digest: the compiled themes and the
      // sources' CSS (base64 fonts) run to 9-53 MB of JSON per history, and
      // keeping that JSON as the key grew a worker to several GB.
      const key = createHash(`sha256`)
        .update(
          JSON.stringify({
            compiled,
            sources: receiver?.sources.map((s) => [
              s.family,
              s.resource,
              s.css,
            ]),
            keyboard: receiver?.keyboard,
          })
        )
        .digest(`hex`)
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
            automatic: receiver?.automatic ?? !!receiver?.families,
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
        const placeholder = await snapshots(p, current, unmodified, true)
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
