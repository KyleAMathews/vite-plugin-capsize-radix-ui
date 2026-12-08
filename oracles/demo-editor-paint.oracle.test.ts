import { launchReceivingBrowser } from "./browser-launch"
/**
 * Actual Base UI and shadcn demo editors retain original-source ink and placement in
 * their native text viewport. This oracle owns the Base UI input adapter and
 * its real specimen/search receiving paths, after fonts and transitions settle.
 * shadcn uses equal/opposite padding redistribution inside its decorated editor;
 * the sum, source scale and border box stay fixed. Insufficient padding budget
 * remains unverified. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24.
 * The body utility and native md:text-sm role share the same model/check.
 *
 * ```ts
 * createBaseUIThemeOptions(theme) // → original-source text and placeholder ink in the authored frame
 * App() // → same reference cap-center baseline through native editor sizing
 * ```
 * Opening the outer frame cannot reveal an inner editor crop. Josefin Sans at
 * 18.5px fits its42px frame but loses its Å ring in a25.34px inner viewport.
 * Protection may use the frame's available height without enlarging the frame,
 * shrinking the requested font or changing its reference baseline.
 *
 * For every tested loaded exact400normal source, actual editor/placeholder ink
 * retains the unclipped original source under the existing97%global and2%
 * capacity-limited one-device-pixel transport bounds, with independent reference
 * size and cap-center placement and unchanged authored frame geometry.
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23/24: shared protected
 * input source/geometry/paint laws; finish Base UI internal paint receiving.
 *
 * The model reads exact original outline anchors and authored size. A fresh App
 * page selects the real integration. Its real editor is placed in a measurement
 * stage inside the same typography scope; width/frame geometry and source packet
 * are retained and observed. An original-font span uses independently predicted
 * physical size, aligned to an independently exposed native baseline. Canvas
 * original ink bounds choose the shared mass rectangle, never thresholded pixels.
 * The actual editor viewport stays closed. Each invocation reruns production;
 * only immutable font/build resources are reused. Errors and restoration are data.
 * Finite Latin corpus, loaded static400normal faces, DPR1 and modern engines.
 * The paint property does not certify caret/focus paint or native editing.
 * Separate properties retain keyboard operations after warm stage restoration
 * and caret visibility on the same focused empty node. A native capture control
 * must establish the caret sensor before a failed capture implicates production.
 * Other scripts, font-load transitions, variable/real-italic instances and
 * arbitrary frames remain outside this finite receiving evidence.
 */
import { createCaretCapture, darkerPixels } from "./caret-capture"
import { closeReceivedPage } from "./receiving-cleanup"
import fs from "node:fs/promises"
import { readFileSync } from "node:fs"
import path from "node:path"
import { buildReceivingApp, openAppSession } from "./demo-app-source"
import { beforeAll, afterAll } from "vitest"
import { type Browser, type Page } from "playwright"
import { createRequire } from "node:module"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { codeAnchors } from "./code-font-inputs"
import { physical } from "./apparent-size-model"
import { matchInk } from "./ink-transport"
import { installEditorStage, type EditorMeasurement } from "./demo-editor-stage"
const require = createRequire(import.meta.url)
const { PNG } = require(`pngjs`) as {
  PNG: {
    sync: {
      read(buffer: Buffer): { width: number; height: number; data: Buffer }
    }
  }
}
let browser: Browser
let app: Awaited<ReturnType<typeof buildReceivingApp>>
beforeAll(async () => {
  app = await buildReceivingApp()
  browser = await launchBrowser()
  await verifyCaretCapture()
}, 120000)
async function launchBrowser(): Promise<Browser> {
  return launchReceivingBrowser()
}
// Acquisition control: a failed sensor is a setup failure, never evidence of
// invisible product carets. Receive both presence and deliberate removal.
async function verifyCaretCapture() {
  const page = await browser.newPage({
    viewport: { width: 640, height: 480 },
    deviceScaleFactor: 1,
  })
  let capture: Awaited<ReturnType<typeof createCaretCapture>> | undefined
  const errors: unknown[] = []
  try {
    await page.setContent(
      `<!doctype html><html lang="en"><style>body{background:white}input{position:absolute;left:64px;top:80px;width:240px;height:48px;font:24px Arial;color:black;caret-color:black;caret-animation:manual;background:white;border:1px solid black;outline:none}</style><input>`
    )
    const input = page.locator(`input`)
    await input.focus()
    capture = await createCaretCapture(
      page,
      process.env.ORACLE_BROWSER ?? `chromium`
    )
    const samples = []
    for (const placeholder of [false, true]) {
      await input.evaluate((e, placeholder) => {
        ;(e as HTMLInputElement).placeholder = placeholder
          ? `Native placeholder`
          : ``
        ;(e as HTMLElement).style.caretColor = `transparent`
      }, placeholder)
      const hidden = await capture.capture(input)
      await input.evaluate((e) => {
        ;(e as HTMLElement).style.caretColor = `black`
      })
      const visible = await capture.capture(input)
      await input.evaluate((e) => {
        ;(e as HTMLElement).style.caretColor = `transparent`
      })
      const removed = await capture.capture(input)
      samples.push({
        placeholder,
        present: darkerPixels(hidden, visible),
        removed: darkerPixels(hidden, removed),
      })
    }
    if (process.env.EDITOR_DIAGNOSTICS_DIR)
      await fs.writeFile(
        path.join(
          process.env.EDITOR_DIAGNOSTICS_DIR,
          `${process.env.ORACLE_BROWSER ?? `chromium`}-native-caret-control.json`
        ),
        JSON.stringify(samples, null, 2)
      )
    if (samples.some((s) => s.present <= 0 || s.removed !== 0))
      throw Error(
        `native caret capture control failed: ${JSON.stringify(samples)}`
      )
  } catch (error) {
    errors.push(error)
  } finally {
    try {
      await capture?.close()
    } catch (error) {
      errors.push(error)
    }
    try {
      await page.close()
    } catch (error) {
      errors.push(error)
    }
  }
  if (errors.length)
    throw new AggregateError(errors, `native caret capture control`)
}
let visits = 0
// A history promises a fresh page, not a long-lived shared browser process.
// Bound process reuse too: WebKit can stop completing navigations after many
// sequential fresh contexts. Rotate between histories, never during one.
async function freshPage(options: Parameters<Browser[`newPage`]>[0]) {
  if (visits > 0 && visits % 32 === 0) {
    await browser.close()
    browser = await launchBrowser()
  }
  visits++
  return await browser.newPage(options)
}

afterAll(async () => {
  const out = await Promise.allSettled([browser?.close(), app?.close()])
  const errors = out.filter((x) => x.status === `rejected`)
  if (errors.length) throw new AggregateError(errors, `editor harness cleanup`)
})
type H = {
  font: string
  host?: `base-ui` | `shadcn`
  nativeRole?: `body`
  family: string
  field: `specimen` | `search`
  size: number
  leading: number | `normal`
  profile: `compact` | `extended`
}
const manifest = JSON.parse(
  readFileSync(path.resolve(`prototype/dist/manifest.json`), `utf8`)
) as { fonts: { id: string; family: string; faces: { weight: number }[] }[] }
const cases: H[] = manifest.fonts
  .filter((f) => f.faces.some((a) => a.weight === 400))
  .flatMap((f) =>
    ([`specimen`, `search`] as const).map((field) => ({
      font: f.id,
      family: f.family,
      field,
      size: 16,
      leading: 1.37,
      profile: `extended` as const,
    }))
  )
for (const font of [`josefin-sans`, `epilogue`, `work-sans`, `inter`])
  for (const field of [`specimen`, `search`] as const) {
    const family = manifest.fonts.find((f) => f.id === font)!.family
    cases.push({
      font,
      family,
      field,
      size: 18.5,
      leading: `normal`,
      profile: `compact`,
    })
  }
// The pinned shadcn registry uses text-base with md:text-sm; exercise the
// native body utility too, independently of the demo's mobile layout.
function casesFor(host: `base-ui` | `shadcn`): H[] {
  return host === `base-ui`
    ? cases
    : [
        ...cases.map((h) => ({ ...h, host })),
        ...cases.map((h) => ({ ...h, host, nativeRole: `body` as const })),
      ]
}
const roleSize = (h: H) =>
  h.host === `shadcn` && h.nativeRole !== `body` ? (h.size * 7) / 8 : h.size
const frameHeight = (h: H) => (h.host === `shadcn` ? (h.size * 36) / 16 : 42)
const shapes = (
  buffer: Buffer,
  ink: { left: number; right: number; top: number; bottom: number }
) => {
  const im = PNG.sync.read(buffer) as {
    width: number
    height: number
    data: Buffer
  }
  const points = [[], []] as [
    Array<{ x: number; y: number; alpha: number }>,
    Array<{ x: number; y: number; alpha: number }>,
  ]
  const left = Math.floor(ink.left) - 2,
    right = Math.ceil(ink.right) + 2,
    top = Math.floor(ink.top) - 2,
    bottom = Math.ceil(ink.bottom) + 2
  const contained = left >= 0 && right <= 280 && top >= 0 && bottom <= 96
  if (contained)
    for (let lane = 0; lane < 2; lane++)
      for (let y = top; y < bottom; y++)
        for (let x = left; x < right; x++) {
          const i = ((24 + y) * im.width + (24 + 300 * lane + x)) * 4,
            alpha = 765 - im.data[i] - im.data[i + 1] - im.data[i + 2]
          if (alpha > 0) points[lane].push({ x, y, alpha })
        }
  const mass = points.map((ps) => ps.reduce((n, p) => n + p.alpha, 0)),
    matched = matchInk(points[0], points[1])
  // Inspect every dark pixel in each lane, including outside the expected ROI.
  const extents = [0, 1].map((lane) => {
    let left = 280,
      right = -1,
      top = 96,
      bottom = -1
    for (let y = 0; y < 96; y++)
      for (let x = 0; x < 280; x++) {
        const i = ((24 + y) * im.width + 24 + 300 * lane + x) * 4
        if (765 - im.data[i] - im.data[i + 1] - im.data[i + 2] > 0) {
          left = Math.min(left, x)
          right = Math.max(right, x + 1)
          top = Math.min(top, y)
          bottom = Math.max(bottom, y + 1)
        }
      }
    return { left, right, top, bottom }
  })
  return {
    contained,
    mass,
    matched,
    pixels: points.map((p) => p.length),
    extents,
  }
}
type EditorSample = EditorMeasurement & {
  placeholder: boolean
  loaded: boolean
  expectedPreparedFamily: string | null
  originalResource: string | null
  paint: ReturnType<typeof shapes>
}
const editorSelector = (h: H) =>
  h.field === `specimen`
    ? `input[aria-label="Accent and descender sample"]`
    : `.project-search input`
async function readyPage(page: Page, h: H, url: string) {
  await page.goto(url)
  await page.waitForFunction(() => window.typographyDemo?.getState().ready)
  await page.evaluate((h) => {
    window.typographyDemo.setIntegration(h.host ?? `base-ui`)
    window.typographyDemo.setTab(
      h.field === `specimen` ? `specimen` : `workspace`
    )
    window.typographyDemo.setSettings({
      body: h.family,
      heading: h.family,
      size: h.size,
      leading: h.leading,
      profile: h.profile,
    })
  }, h)
  await page.waitForFunction((h) => {
    const s = window.typographyDemo?.getState()
    return (
      s?.ready &&
      s.integration === (h.host ?? `base-ui`) &&
      s.settings.body === h.family &&
      s.settings.size === h.size &&
      s.settings.leading === h.leading &&
      s.settings.profile === h.profile
    )
  }, h)
  if (h.host === `shadcn` && h.nativeRole === `body`)
    await page
      .locator(editorSelector(h))
      .evaluate((e) => e.classList.remove(`md:text-sm`))
  await page.evaluate(async () => {
    await document.fonts.ready
    document.body.getBoundingClientRect()
    await Promise.allSettled(document.getAnimations().map((a) => a.finished))
    await new Promise(requestAnimationFrame)
  })
}
async function receive(h: H) {
  const errors: string[] = [],
    samples: EditorSample[] = []
  const session = await openAppSession(
    app,
    () =>
      freshPage({
        viewport: { width: 1440, height: 1000 },
        deviceScaleFactor: 1,
      }),
    h,
    errors,
    `paint`
  )
  const { page } = session
  let error: string | undefined,
    restored = false
  const face = codeAnchors.find(
    (f) => f.family === h.font && f.weight === 400 && f.style === `normal`
  )!
  try {
    await readyPage(page, h, session.url)
    const inputSources = (await page.evaluate(
      async () => await (await fetch(`input-sources.json`)).json()
    )) as Array<{
      family: string
      faces: Array<{
        provenance: { family: string; resource: string; weight: number }
      }>
    }>
    // Prepared faces are emitted as new bytes; a native input face names the
    // emitted (physical) resource. The CSS-route binding traces each emitted
    // face back to its original source file, so locate the input by the
    // emitted resource of the original face.
    const prepared = (await page.evaluate(
      async () => await (await fetch(`prepared-font-sources.json`)).json()
    )) as {
      cssSources: Array<{
        faces?: Array<{
          resource: string
          source: { family: string; resource: string; weight: number }
        }>
      }>
    }
    const source = prepared.cssSources
      .flatMap((b) => b.faces ?? [])
      .find(
        (f) =>
          f.source.family === h.family &&
          f.source.weight === 400 &&
          f.source.resource === face.resource
      )
    const binding = inputSources.find((f) =>
      f.faces.some(
        (p) =>
          p.provenance.family === h.family &&
          p.provenance.weight === 400 &&
          p.provenance.resource === source?.resource
      )
    )
    const fault = process.env.ORACLE_EDITOR_FAULT
    const faultyCSS: Record<string, string> = {
      "ancestor-size": `.project-search input{font-size:99px!important}`,
      "oversize-viewport": `.app-preview input.type-control-input{height:140px!important}`,
      clipped: `.app-preview input.type-control-input{height:4px!important}`,
      "ancestor-tracking": `.project-search input{letter-spacing:2px!important}`,
      "ancestor-clipping": `.project-search input{clip-path:inset(10px)!important}`,
      "remote-ink": `.app-preview input.type-control-input{text-shadow:0 24px black!important}`,
    }
    if (fault && faultyCSS[fault])
      await page.addStyleTag({ content: faultyCSS[fault] })
    await page.evaluate(installEditorStage, {
      selector:
        h.field === `specimen`
          ? `input[aria-label="Accent and descender sample"]`
          : `.project-search input`,
      family: h.family,
      physical: physical(roleSize(h), face),
    })
    for (const placeholder of [false, true]) {
      const g = await page.evaluate(
        ({ placeholder }) => window.__paintStage.sample(`Ågypqj`, placeholder),
        { placeholder }
      )
      const loaded = await page.evaluate(() => {
        const input = window.__paintStage.input,
          s = getComputedStyle(input)
        return [...document.fonts].some(
          (f) =>
            f.family.replaceAll(`"`, ``) === s.fontFamily.replaceAll(`"`, ``) &&
            f.weight === `400` &&
            f.status === `loaded`
        )
      })
      const bytes = await page.screenshot({ clip: g.stage, caret: `hide` })
      samples.push({
        placeholder,
        ...g,
        loaded,
        expectedPreparedFamily: binding?.family ?? null,
        originalResource: binding ? (source?.source.resource ?? null) : null,
        paint: shapes(bytes, g.ink),
      })
    }
  } catch (e) {
    error = String(e)
  } finally {
    try {
      restored = await page.evaluate(() => {
        if (!window.__paintStage) return false
        const restored = window.__paintStage.restore()
        return (
          restored &&
          !window.__paintStage &&
          !document.querySelector(`#oraclePaintStage`)
        )
      })
    } catch (e) {
      errors.push(`restore:${e}`)
    }
    await session.finish(
      () => page.close(),
      () => ({ samples, errors, error, restored })
    )
  }
  return { samples, errors, error, restored }
}
type Result = Awaited<ReturnType<typeof receive>>
for (const host of [`base-ui`, `shadcn`] as const)
  oracleProperty({
    id: `demo-${host}-editor-paint`,
    owns: [
      `src/typography/base-ui.ts#createBaseUIThemeOptions`,
      `src/typography/shadcn.ts#createShadcnThemeOptions`,
      `src/typography/native-inputs.ts#normalizeControlInputs`,
      `demo/headless-components.tsx#Input`,
    ],
    law: {
      statement: `For every tested exact loaded ${host} source, native editor and placeholder retain unclipped original-source ink under existing raster bounds, independent reference size/placement and unchanged authored frame.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23/24: protect native inputs while retaining source, authored size, reference placement and native frames; finish Base UI original-source internal paint receiving.`,
      limits: `All supplied demo400normal families at16px/1.37/extended; four representative families at18.5px/normal/compact; real specimen/search App paths,DPR1,Latin Ågypqj. Other controls/instances/scripts/caret/editing/fallback/cross-OS require separate observations.`,
    },
    histories: {
      enumerated: casesFor(host),
      states: [
        `specimen`,
        `search`,
        `fractional`,
        `normal`,
        `numeric`,
        `compact`,
        `extended`,
        ...cases.map((h) => h.font).filter((x, i, a) => a.indexOf(x) === i),
      ],
    },
    reached: (h) => [
      h.field,
      h.profile,
      h.font,
      h.leading === `normal` ? `normal` : `numeric`,
      ...(h.size % 1 ? [`fractional`] : []),
    ],
    model: (h) => {
      const face = codeAnchors.find(
        (f) => f.family === h.font && f.weight === 400 && f.style === `normal`
      )!
      return {
        physical: physical(roleSize(h), face),
        resource: face.resource,
        frame: frameHeight(h),
        padding: h.host === `shadcn` ? h.size / 2 : null,
        baseline: (frameHeight(h) + (roleSize(h) * 1490) / 2048) / 2,
      }
    },
    driver: async (h, observe) => observe(`editor`, await receive(h)),
    check: (_h, trace, m) => {
      const r = trace[0]?.value as Result | undefined,
        fail = (s: string) => violation(`editor`, s, `protected ink`),
        near = (a: number, b: number, t = 0.15) =>
          Number.isFinite(a) && Math.abs(a - b) <= t
      if (
        !r ||
        r.error ||
        r.errors.length ||
        !r.restored ||
        r.samples.length !== 2
      )
        return fail(`acquisition:${JSON.stringify(r)}`)
      for (const value of r.samples) {
        const a = value
        if (
          !a.loaded ||
          !a.expectedPreparedFamily ||
          a.family.replaceAll(`"`, ``) !== a.expectedPreparedFamily ||
          a.originalResource !== m.resource ||
          a.weight !== `400` ||
          a.fontStyle !== `normal` ||
          a.adjust !== `none` ||
          !near(a.size, m.physical, 0.02) ||
          !near(a.baseline, m.baseline) ||
          !near(a.frame.height, m.frame, 0.02) ||
          (m.padding !== null &&
            !near(
              parseFloat(a.staged.styles[`padding-top`]) +
                parseFloat(a.staged.styles[`padding-bottom`]),
              m.padding,
              0.02
            )) ||
          !near(a.originalFrame.height, a.frame.height, 0.02) ||
          !near(a.originalFrame.width, a.frame.width, 0.02) ||
          a.line !== `normal` ||
          !near(a.inputHeight, a.availableHeight, 0.02) ||
          JSON.stringify(a.original.styles) !==
            JSON.stringify(a.staged.styles) ||
          ([`width`, `height`, `left`, `top`, `baseline`] as const).some(
            (k) => !near(a.original[k], a.staged[k], 0.03)
          )
        )
          return fail(`source/geometry:${JSON.stringify(a)}`)
        const p = a.paint
        if (
          !p.contained ||
          ([`left`, `right`, `top`, `bottom`] as const).some(
            (k) => Math.abs(p.extents[0][k] - p.extents[1][k]) > 1
          ) ||
          p.mass.some((m: number) => !Number.isFinite(m) || m <= 0) ||
          p.pixels.some((n: number) => n <= 0) ||
          p.mass[0] < p.mass[1] * 0.97 ||
          p.mass[1] - p.matched > p.mass[1] * 0.02 ||
          p.mass[0] - p.matched > p.mass[0] * 0.02
        )
          return fail(`native ink:${JSON.stringify(a)}`)
      }
      return pass
    },
    calibrations: [
      ...([`context`, `viewport`, `remote-ink`] as const).map((kind) => ({
        name: `${kind} corrupted`,
        law: `protected ink`,
        history: { enumerated: 0 },
        corrupt: (trace: readonly { checkpoint: string; value: unknown }[]) =>
          trace.map((t) => {
            const a = structuredClone(t.value) as Result
            if (kind === `context`)
              a.samples[0].original.styles[`font-size`] = `99px`
            if (kind === `viewport`) a.samples[0].inputHeight += 100
            if (kind === `remote-ink`) a.samples[0].paint.extents[0].bottom += 5
            return { ...t, value: a }
          }),
      })),
      {
        name: `internal ink missing`,
        law: `protected ink`,
        history: { enumerated: 0 },
        corrupt: (trace) =>
          trace.map((t) => {
            const a = structuredClone(t.value) as Result
            a.samples[0].paint.matched = 0
            return { ...t, value: a }
          }),
      },
    ],
  })

// Editing is received on the original mounted control, after the paint stage is
// gone. The model predicts native text operations, not screenshot-derived text.
type EditingReading = {
  errors: string[]
  selected?: { start: number | null; end: number | null }
  edited?: string
  scroll?: { scrolled: boolean; position: number | null }
  restored?: boolean
  warm?: {
    value: string
    start: number | null
    end: number | null
    left: number
    focused: boolean
  }
  blurred?: boolean
  refocused?: boolean
  carets?: { placeholder: boolean; visible: boolean; premises: boolean }[]
  before?: { width: number; height: number }
  after?: { width: number; height: number }
  long?: string
}
async function receiveEditing(
  h: H,
  hideCaret = false
): Promise<EditingReading> {
  const errors: string[] = []
  const session = await openAppSession(
    app,
    () =>
      freshPage({
        viewport: { width: 1440, height: 1000 },
        deviceScaleFactor: 1,
      }),
    h,
    errors,
    hideCaret ? `hidden-caret` : `editing`
  )
  const { page } = session
  let reading: unknown
  const retain = <T>(value: T): T => {
    reading = value
    return value
  }
  let caretCapture: Awaited<ReturnType<typeof createCaretCapture>> | undefined
  try {
    await readyPage(page, h, session.url)
    if (process.env.ORACLE_DRIVER_FAULT === `dual-failure`)
      throw Error(`injected acquisition failure`)
    const input = page.locator(editorSelector(h))
    await input.scrollIntoViewIfNeeded()
    // Seed a warm native state, then run the actual stage/restoration path
    // before continuing with keyboard input on this same mounted control.
    const warm = await input.evaluate((e) => {
      const i = e as HTMLInputElement
      i.value = `Restoration sample `.repeat(30)
      i.focus({ preventScroll: true })
      i.setSelectionRange(2, 5, `forward`)
      i.scrollLeft = 19
      return {
        value: i.value,
        start: i.selectionStart,
        end: i.selectionEnd,
        left: i.scrollLeft,
        focused: document.activeElement === i,
      }
    })
    const face = codeAnchors.find(
      (f) => f.family === h.font && f.weight === 400 && f.style === `normal`
    )!
    await page.evaluate(installEditorStage, {
      selector: editorSelector(h),
      family: h.family,
      physical: physical(roleSize(h), face),
    })
    await page.evaluate(() => window.__paintStage.sample(`Ågypqj`, true))
    const restored = await page.evaluate(() =>
      Boolean(
        window.__paintStage.restore() &&
        !window.__paintStage &&
        !document.querySelector(`#oraclePaintStage`)
      )
    )
    if (hideCaret || process.env.ORACLE_EDITOR_FAULT === `hidden-caret`)
      await page.addStyleTag({
        content: `.app-preview input{caret-color:transparent!important}`,
      })
    const before = await input.evaluate((e) => {
      const r = e.getBoundingClientRect()
      return { width: r.width, height: r.height }
    })
    await input.click()
    await page.keyboard.press(`ControlOrMeta+A`)
    await page.keyboard.type(`Alpha`)
    await page.keyboard.press(`Shift+ArrowLeft`)
    const selected = await input.evaluate((e) => ({
      start: (e as HTMLInputElement).selectionStart,
      end: (e as HTMLInputElement).selectionEnd,
    }))
    await page.keyboard.type(`Z`)
    await page.keyboard.press(`Backspace`)
    const edited = await input.inputValue()
    await page.keyboard.press(`ControlOrMeta+A`)
    const long = `Long native editor text `.repeat(18)
    await page.keyboard.type(long)
    const scroll = await input.evaluate((e) => ({
      left: e.scrollLeft,
      position: (e as HTMLInputElement).selectionStart,
    }))
    await page.keyboard.press(`Tab`)
    const blurred = await input.evaluate((e) => document.activeElement !== e)
    await input.focus()
    const refocused = await input.evaluate((e) => document.activeElement === e)
    caretCapture = await createCaretCapture(
      page,
      process.env.ORACLE_BROWSER ?? `chromium`
    )
    const carets = [],
      rawCaptures = []
    for (const placeholder of [false, true]) {
      const saved = await input.evaluate((e, placeholder) => {
        const i = e as HTMLInputElement
        i.value = ``
        i.placeholder = placeholder ? `Ågypqj` : ``
        i.scrollLeft = 0
        i.setSelectionRange(0, 0)
        i.focus({ preventScroll: true })
        const saved = {
          value: i.style.getPropertyValue(`caret-color`),
          priority: i.style.getPropertyPriority(`caret-color`),
        }
        if (CSS.supports(`caret-animation`, `manual`))
          i.style.setProperty(`caret-animation`, `manual`)
        return saved
      }, placeholder)
      let visible = false,
        premises = true
      for (let attempt = 0; attempt < 4 && !visible; attempt++) {
        const state = () =>
          input.evaluate((e) => {
            const i = e as HTMLInputElement
            return {
              value: i.value,
              placeholder: i.placeholder,
              start: i.selectionStart,
              end: i.selectionEnd,
              focus: document.activeElement === i,
              left: i.scrollLeft,
              color: getComputedStyle(i).caretColor,
            }
          })
        // Both images keep the same focused node, selection and placeholder.
        await input.evaluate((e) => {
          ;(e as HTMLElement).style.setProperty(
            `caret-color`,
            `transparent`,
            `important`
          )
        })
        const hiddenState = await state(),
          hidden = await caretCapture.capture(input)
        await input.evaluate((e, saved) => {
          const s = (e as HTMLElement).style
          if (saved.value)
            s.setProperty(`caret-color`, saved.value, saved.priority)
          else s.removeProperty(`caret-color`)
        }, saved)
        const shownState = await state(),
          shown = await caretCapture.capture(input)
        const changed = darkerPixels(hidden, shown)
        const valid = (s: typeof hiddenState) =>
          s.focus &&
          s.value === `` &&
          s.placeholder === (placeholder ? `Ågypqj` : ``) &&
          s.start === 0 &&
          s.end === 0 &&
          s.left === 0
        premises = premises && valid(hiddenState) && valid(shownState)
        visible = changed > 0
        rawCaptures.push({
          placeholder,
          attempt,
          changed,
          hiddenState,
          shownState,
        })
      }
      carets.push({ placeholder, visible, premises })
    }
    if (process.env.EDITOR_DIAGNOSTICS_DIR)
      await fs.writeFile(
        path.join(
          process.env.EDITOR_DIAGNOSTICS_DIR,
          `${process.env.ORACLE_BROWSER ?? `chromium`}-${h.font}-${h.field}-caret.json`
        ),
        JSON.stringify({ rawCaptures, scroll }, null, 2)
      )
    const after = await input.evaluate((e) => {
      const r = e.getBoundingClientRect()
      return { width: r.width, height: r.height }
    })
    return retain({
      errors,
      selected,
      edited,
      scroll: { scrolled: scroll.left > 0, position: scroll.position },
      restored,
      warm,
      blurred,
      refocused,
      carets,
      before,
      after,
      long,
    })
  } catch (e) {
    errors.push(String(e))
    return retain({ errors })
  } finally {
    try {
      await caretCapture?.close()
    } catch (e) {
      errors.push(`caret cleanup:${e}`)
    }
    await session.finish(
      () => closeReceivedPage(page),
      () => reading
    )
  }
}
type EditingResult = Awaited<ReturnType<typeof receiveEditing>>
for (const host of [`base-ui`, `shadcn`] as const)
  oracleProperty({
    id: `demo-${host}-editor-native-behavior`,
    // Generated and determinism tests take about 2 minutes on a loaded
    // 8-vCPU Linux host; the default 120s budget is too tight there.
    timeout: 300000,
    owns: [
      `src/typography/native-inputs.ts#normalizeControlInputs`,
      `src/typography/base-ui.ts#createBaseUIThemeOptions`,
      `src/typography/shadcn.ts#createShadcnThemeOptions`,
    ],
    law: {
      statement: `For every tested ${host} editor, keyboard replacement/deletion, selection, horizontal scrolling and blur/refocus remain functional after a warm paint-stage roundtrip in its authored frame.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-22/24: retain native editing and caret while protecting controls.`,
      limits: `Four static400normal families at18.5px/normal/compact, actual specimen/search editors, DPR1. Caret visibility is established separately from glyph paint; no custom caret height/shape promise.`,
    },
    histories: {
      enumerated: casesFor(host).filter((h) => h.size === 18.5),
      states: [
        `specimen`,
        `search`,
        `josefin-sans`,
        `epilogue`,
        `work-sans`,
        `inter`,
      ],
    },
    reached: (h) => [h.field, h.font],
    model: () => ({ start: 4, end: 5, edited: `Alph` }),
    driver: async (h, observe) => {
      observe(`editing`, { ...(await receiveEditing(h)), carets: undefined })
    },
    check: (_h, trace, m) => {
      const a = trace[0]?.value as EditingResult | undefined
      if (
        !a ||
        a.errors.length ||
        !a.selected ||
        a.selected.start !== m.start ||
        a.selected.end !== m.end ||
        a.edited !== m.edited ||
        !a.scroll ||
        !a.scroll.scrolled ||
        !a.restored ||
        !a.warm ||
        a.warm.value !== `Restoration sample `.repeat(30) ||
        a.warm.start !== 2 ||
        a.warm.end !== 5 ||
        a.warm.left !== 19 ||
        !a.warm.focused ||
        a.scroll.position !== a.long?.length ||
        !a.blurred ||
        !a.refocused ||
        JSON.stringify(a.before) !== JSON.stringify(a.after)
      )
        return violation(`editing`, JSON.stringify(a), `native behavior`)
      return pass
    },
    calibrations: [
      {
        name: `restoration missing`,
        law: `native behavior`,
        history: { enumerated: 0 },
        corrupt: (trace) =>
          trace.map((t) => {
            const a = structuredClone(t.value) as EditingResult
            a.restored = false
            return { ...t, value: a }
          }),
      },
    ],
  })

for (const host of [`base-ui`, `shadcn`] as const)
  oracleProperty({
    id: `demo-${host}-editor-caret-visibility`,
    // Generated and determinism tests take about 2 minutes on a loaded
    // 8-vCPU Linux host; the default 120s budget is too tight there.
    timeout: 300000,
    owns: [
      `src/typography/native-inputs.ts#normalizeControlInputs`,
      `src/typography/base-ui.ts#createBaseUIThemeOptions`,
      `src/typography/shadcn.ts#createShadcnThemeOptions`,
    ],
    law: {
      statement: `For every tested focused empty ${host} editor, its native caret remains visibly painted both with and without placeholder text.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-22/24: retain native editing and caret while protecting controls.`,
      limits: `Four400normal static families at18.5px/normal/compact; actual specimen/search paths,DPR1. No custom caret height or shape promise. A screenshot instrument must pass the ordinary-native-input positive control before a failed capture is attributed to production.`,
    },
    histories: {
      enumerated: casesFor(host).filter((h) => h.size === 18.5),
      states: [
        `specimen`,
        `search`,
        `josefin-sans`,
        `epilogue`,
        `work-sans`,
        `inter`,
      ],
    },
    reached: (h) => [h.field, h.font],
    model: () => true,
    driver: async (h, observe) => {
      const { carets, errors } = await receiveEditing(h)
      observe(`caret`, { carets, errors })
    },
    check: (_h, trace) => {
      const a = trace[0]?.value as EditingResult | undefined
      return !a ||
        a.errors.length ||
        a.carets?.length !== 2 ||
        a.carets.some((c) => !c.visible || !c.premises)
        ? violation(`caret`, JSON.stringify(a), `caret visibility`)
        : pass
    },
    calibrations: [
      {
        name: `native caret deliberately hidden in browser`,
        law: `caret visibility`,
        history: { enumerated: 0 },
        driver: async (h, observe) => {
          const { carets, errors } = await receiveEditing(h, true)
          observe(`caret`, { carets, errors })
        },
      },
      {
        name: `caret absent`,
        law: `caret visibility`,
        history: { enumerated: 0 },
        corrupt: (trace) =>
          trace.map((t) => {
            const a = structuredClone(t.value) as EditingResult
            if (a.carets) a.carets[0].visible = false
            return { ...t, value: a }
          }),
      },
    ],
  })
