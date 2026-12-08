import { createHash, randomUUID } from "node:crypto"
import { expect, inject } from "vitest"
import { createRequire } from "node:module"
import { readFileSync, mkdirSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import path from "node:path"
import { build } from "esbuild"
import type { Browser, Page, Route } from "playwright"
import {
  launchReceivingBrowser,
  receivingBrowserChoice,
} from "./browser-launch"
import { startBridge } from "./browser-source-bridge.mjs"
import type { PartialFontHistory } from "./partial-font-refresh-model"

const directory = fileURLToPath(new URL(`../prototype/dist/`, import.meta.url))
const production = fileURLToPath(
  new URL(`../src/typography/native-inputs.ts`, import.meta.url)
)
// An isolated source override supports recorded clean/fault/restored receiving.
// Vite projects instrumented source into the browser build. An explicit override
// remains a separate recorded source-fault route, never inferred mutation state.
const query = `../src/typography/native-inputs.ts?oracle-browser-source`
const projected = (await import(query)).default as string
const receivingSource =
  process.env.PARTIAL_FONT_SOURCE ?? `vite-projected-current-copy`
const receivedNativeInputs = process.env.PARTIAL_FONT_SOURCE
  ? readFileSync(process.env.PARTIAL_FONT_SOURCE, `utf8`)
  : projected
const digest = (bytes: string | Uint8Array) =>
  createHash(`sha256`).update(bytes).digest(`hex`)
const require = createRequire(import.meta.url)
const fontkit = require(`fontkit`) as {
  openSync(file: string): { postscriptName: string }
}
export interface PartialFontAsset {
  bytes: Buffer
  registrationFamily?: string
  fallback?: { bytes: Buffer; resource: string; postscript: string }
  identity: {
    family: string
    weight: number
    style: string
    resource: string
    postscript: string
  }
  lineage?: { original: string; ordinary: string; protected: string }
}
const text = `Hamburgefonts Ågypqj 012345`
function asset(family: string): PartialFontAsset {
  const manifest = JSON.parse(
    readFileSync(path.join(directory, `manifest.json`), `utf8`)
  ) as { fonts: { id: string; faces: { weight: number; file: string }[] }[] }
  const face = manifest.fonts
    .find((font) => font.id === family)!
    .faces.find((face) => face.weight === 400)!
  const file = path.join(directory, face.file)
  const bytes = readFileSync(file)
  return {
    bytes,
    identity: {
      family,
      weight: 400,
      style: `normal`,
      resource: `sha256:${digest(bytes)}`,
      postscript: fontkit.openSync(file).postscriptName,
    },
  }
}

interface BrowserState {
  stop: () => void
  selected: FontFace
  unrelated: FontFace
  ready: `pending` | `fulfilled`
  selectedPromise: `pending` | `fulfilled` | `rejected`
  unrelatedPromise: `pending` | `fulfilled` | `rejected`
}
declare global {
  interface Window {
    PartialFontAPI: {
      observeControlInputs(root: Element): () => void
      normalizeControlInputs(root: Element): void
    }
    __partialFont: BrowserState
  }
}

export interface ControlSnapshot {
  offset: string
  inputTop: number
  root: { width: number; height: number }
  frame: { width: number; height: number }
  input: { width: number; height: number }
  fontSize: string
  lineHeight: string
  family: string
  padding: string[]
}
export interface FontSnapshot {
  auto: ControlSnapshot
  fresh: ControlSnapshot
  selected: string
  unrelated: string
  selectedPromise: string
  unrelatedPromise: string
  ready: string
  setStatus: string
  platform: {
    auto: {
      familyName: string
      postScriptName: string
      isCustomFont: boolean
    }[]
    fresh: {
      familyName: string
      postScriptName: string
      isCustomFont: boolean
    }[]
  }
  pageErrors: string[]
}

// Fresh pages and fixed roots isolate font invalidation from a coincidental
// resize/mutation. Route delivery is explicit; no screenshot or global-ready
// helper can consume the intermediate checkpoint before the check sees it.
export async function receivePartialFont(
  h: PartialFontHistory,
  observe: (checkpoint: string, value: unknown) => void,
  supplied?: () => Promise<PartialFontAsset>
) {
  // Capture optional evidence identity before an await can expose another
  // active test/context. Diagnostic state.json is shared, not authoritative.
  const bridgeEvidence = process.env.BRIDGE_EVIDENCE
  const fontEvidence = process.env.PARTIAL_FONT_EVIDENCE
  const enabled = Boolean(bridgeEvidence || fontEvidence)
  const test = enabled ? expect.getState() : undefined
  const provided = (
    enabled ? (inject as (key: string) => unknown)(`oracleGaps`) : undefined
  ) as
    | {
        mutant?: number | null
        units?: Record<string, { mutant?: number | null }>
      }
    | undefined
  const context = provided?.units
    ? provided.units[test?.testPath ?? ``]
    : provided
  const evidenceIdentity = enabled
    ? {
        schema: 1,
        invocation: randomUUID(),
        copy: test?.testPath,
        test: test?.currentTestName,
        history: structuredClone(h),
        context: structuredClone(context ?? null),
        selection: context?.mutant ?? null,
        sourceSHA256: digest(readFileSync(production)),
        receivedSHA256: digest(receivedNativeInputs),
        receivingSource,
        instrumented: receivedNativeInputs.includes(`globalThis.__oracleGaps`),
      }
    : undefined
  const bridge = await startBridge()
  const receipt: { checkpoint: string; value: unknown }[] = []
  const record = (checkpoint: string, value: unknown) => {
    if (
      ![`driver error`, `cleanup`].includes(checkpoint) &&
      bridge.stats().errors.length
    )
      throw Error(
        `Oracle browser transport premise failed: ${bridge.stats().errors.join(`; `)}`
      )
    receipt.push({ checkpoint, value })
    observe(checkpoint, value)
  }
  let browser: Browser | undefined
  let page: Page | undefined
  let primary: unknown
  const cleanup: string[] = []
  const pageErrors: string[] = []
  const consoleErrors: string[] = []
  const held = new Map<string, Route>()
  let unrelatedRequested!: () => void
  const unrelatedStarted = new Promise<void>(
    (resolve) => (unrelatedRequested = resolve)
  )
  let requested!: () => void
  const bothRequested = new Promise<void>((resolve) => (requested = resolve))
  try {
    if (receivingBrowserChoice().engine !== `chromium`)
      throw Error(
        `This initial receiver requires Chromium platform-font evidence`
      )
    const selected = supplied ? await supplied() : asset(h.font)
    const selectedFamily = selected.registrationFamily ?? `selected-face`
    const fallbackFamily = selected.fallback
      ? `known-fallback-face`
      : `monospace`
    const unrelated = asset(`inter`)
    const bundle = await build({
      stdin: {
        contents: receivedNativeInputs,
        resolveDir: path.dirname(production),
        loader: `ts`,
      },
      bundle: true,
      write: false,
      platform: `browser`,
      format: `iife`,
      globalName: `PartialFontAPI`,
    })
    record(`sources`, {
      selected: selected.identity,
      ...(selected.lineage ? { lineage: selected.lineage } : {}),
      selectedFamily,
      ...(selected.fallback
        ? {
            fallback: {
              resource: selected.fallback.resource,
              postscript: selected.fallback.postscript,
            },
          }
        : {}),
      unrelated: unrelated.identity,
      nativeInputsSHA256: digest(readFileSync(production)),
      receivingSource,
      receivedNativeInputsSHA256: digest(receivedNativeInputs),
      bundleSHA256: digest(bundle.outputFiles[0].text),
    })
    browser = await launchReceivingBrowser()
    record(`browser identity`, {
      version: browser.version(),
      platform: process.platform,
      architecture: process.arch,
      choice: receivingBrowserChoice(),
    })
    page = await browser.newPage({
      viewport: { width: 450, height: 350 },
      deviceScaleFactor: 1,
    })
    page.setDefaultTimeout(5000)
    page.on(`pageerror`, (error) => pageErrors.push(String(error)))
    page.on(`console`, (message) => {
      if (message.type() === `error`) consoleErrors.push(message.text())
    })
    await page.route(`https://partial-font.invalid/**`, (route) => {
      const key = new URL(route.request().url()).pathname.slice(1)
      held.set(key, route)
      if (key === `unrelated.woff2`) unrelatedRequested()
      if (held.size === 2) requested()
    })
    await page.goto(bridge.origin)
    await page.setContent(`<!doctype html><html lang="en"><style>
      html,body{margin:0;background:white}body{padding:20px}
      .scope{width:400px;height:90px;contain:layout}
      .frame{width:390px;height:42px;border:1px solid transparent;box-sizing:content-box}
      input{display:block;box-sizing:border-box;width:390px;height:42px;padding:0 4px;border:0;appearance:none;position:relative;top:var(--type-input-offset,0px);font-family:monospace;font-size:22px;font-weight:400;font-style:normal;font-synthesis:none;font-size-adjust:none;line-height:normal;--type-font-scale:1}
      h1{width:390px;height:40px;margin:0;font:22px/30px monospace}
      ${selected.fallback ? `@font-face{font-family:known-fallback-face;src:url(data:font/woff2;base64,${selected.fallback.bytes.toString(`base64`)});font-weight:400;font-style:normal}` : ``}
      ${h.lateAdd ? `` : `@font-face{font-family:${JSON.stringify(selectedFamily)};src:url(https://partial-font.invalid/selected.woff2);font-weight:400;font-style:normal;font-display:swap}`}
      @font-face{font-family:unrelated-face;src:url(https://partial-font.invalid/unrelated.woff2);font-weight:400;font-style:normal;font-display:swap}
      .use-font input{font-family:${JSON.stringify(selectedFamily)},${fallbackFamily},monospace}.use-font h1{font-family:unrelated-face,monospace}
      </style><div id=auto class=scope><div class=frame><input class=rt-TextFieldInput value="${text}"></div></div>
      <div id=fresh class=scope><div class=frame><input class=rt-TextFieldInput value="${text}"></div></div><h1>Unrelated heading</h1>`)
    await page.addScriptTag({ content: bridge.bootstrap })
    await page.addScriptTag({ content: bundle.outputFiles[0].text })
    await page.evaluate(
      async (regime) => {
        if (regime.knownFallback)
          await document.fonts.load(`22px known-fallback-face`, regime.text)
        // The off-set face is not registered or loaded until a later explicit
        // action inside the already-running unrelated loading cycle.
        const selected = regime.lateAdd
          ? new FontFace(
              regime.selectedFamily,
              `url(https://partial-font.invalid/selected.woff2)`,
              { weight: `400`, style: `normal`, display: `swap` }
            )
          : [...document.fonts].find(
              (face) =>
                face.family.replace(/^"|"$/g, ``) === regime.selectedFamily
            )!
        const unrelated = [...document.fonts].find(
          (face) => face.family === `unrelated-face`
        )!
        const state: BrowserState = {
          selected,
          unrelated,
          ready: `pending`,
          selectedPromise: `pending`,
          unrelatedPromise: `pending`,
          stop: () => undefined,
        }
        window.__partialFont = state
        if (!regime.attachDuring)
          state.stop = window.PartialFontAPI.observeControlInputs(
            document.getElementById(`auto`)!
          )
        void selected.loaded.then(
          () => (state.selectedPromise = `fulfilled`),
          () => (state.selectedPromise = `rejected`)
        )
        void unrelated.loaded.then(
          () => (state.unrelatedPromise = `fulfilled`),
          () => (state.unrelatedPromise = `rejected`)
        )
        document.body.classList.add(`use-font`)
        void document.body.offsetHeight
        void document.fonts.ready.then(() => (state.ready = `fulfilled`))
        await new Promise<void>((resolve) => {
          const resize = new ResizeObserver(() => {
            resize.disconnect()
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
          })
          resize.observe(document.getElementById(`auto`)!)
        })
      },
      {
        lateAdd: Boolean(h.lateAdd),
        attachDuring: Boolean(h.attachDuring),
        selectedFamily,
        knownFallback: Boolean(selected.fallback),
        text,
      }
    )
    const awaitRequests = async (promise: Promise<void>) => {
      let timeout: ReturnType<typeof setTimeout> | undefined
      try {
        await Promise.race([
          promise,
          new Promise((_, reject) => {
            timeout = setTimeout(
              () => reject(Error(`Missing held requests`)),
              5000
            )
          }),
        ])
      } finally {
        clearTimeout(timeout)
      }
    }
    if (h.lateAdd) {
      await awaitRequests(unrelatedStarted)
      record(
        `late registration`,
        await page.evaluate(() => {
          const state = window.__partialFont
          const root = document.getElementById(`auto`)!
          const mutations = new MutationObserver(() => undefined)
          mutations.observe(root, {
            attributes: true,
            childList: true,
            subtree: true,
          })
          mutations.observe(document.head, {
            attributes: true,
            childList: true,
            subtree: true,
            characterData: true,
          })
          const before = {
            selectedPresent: document.fonts.has(state.selected),
            selectedStatus: state.selected.status,
            unrelated: state.unrelated.status,
            ready: state.ready,
            setStatus: document.fonts.status,
          }
          // No head/root mutation accompanies this public FontFaceSet action.
          document.fonts.add(state.selected)
          void state.selected.load().catch(() => undefined)
          const domMutations = mutations.takeRecords().length
          mutations.disconnect()
          return {
            ...before,
            afterSelectedPresent: document.fonts.has(state.selected),
            afterSelectedStatus: state.selected.status,
            domMutations,
          }
        })
      )
    }
    await awaitRequests(bothRequested)
    if (h.attachDuring) {
      record(
        `attached during loading`,
        await page.evaluate(async () => {
          const state = window.__partialFont
          const root = document.getElementById(`auto`)!
          const before = {
            selected: state.selected.status,
            unrelated: state.unrelated.status,
            ready: state.ready,
            setStatus: document.fonts.status,
            offset: getComputedStyle(
              root.querySelector(`input`)!
            ).getPropertyValue(`--type-input-offset`),
          }
          state.stop = window.PartialFontAPI.observeControlInputs(root)
          await new Promise<void>((resolve) => {
            const resize = new ResizeObserver(() => {
              resize.disconnect()
              requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve())
              )
            })
            resize.observe(root)
          })
          return before
        })
      )
    }
    record(`requests`, [...held.keys()].sort())
    const session = await page.context().newCDPSession(page)
    await session.send(`DOM.enable`)
    await session.send(`CSS.enable`)
    const snapshot = async (): Promise<FontSnapshot> => {
      const beforeClient = await bridge.readClient(page!)
      if (beforeClient.errors.length)
        throw Error(`Client transport premise failed before snapshot`)
      const value = await page!.evaluate(() => {
        const controls = [`auto`, `fresh`].map((id) => {
          const root = document.getElementById(id)!
          const frame = root.querySelector<HTMLElement>(`.frame`)!
          const input = root.querySelector<HTMLInputElement>(`input`)!
          const s = getComputedStyle(input)
          const r = root.getBoundingClientRect()
          const f = frame.getBoundingClientRect()
          const i = input.getBoundingClientRect()
          return {
            offset: s.getPropertyValue(`--type-input-offset`),
            inputTop: i.top - f.top,
            root: { width: r.width, height: r.height },
            frame: { width: f.width, height: f.height },
            input: { width: i.width, height: i.height },
            fontSize: s.fontSize,
            lineHeight: s.lineHeight,
            family: s.fontFamily,
            padding: [
              s.paddingTop,
              s.paddingRight,
              s.paddingBottom,
              s.paddingLeft,
            ],
          }
        })
        const state = window.__partialFont
        return {
          auto: controls[0],
          fresh: controls[1],
          selected: state.selected.status,
          unrelated: state.unrelated.status,
          selectedPromise: state.selectedPromise,
          unrelatedPromise: state.unrelatedPromise,
          ready: state.ready,
          setStatus: document.fonts.status,
        }
      })
      const { root } = await session.send(`DOM.getDocument`, {
        depth: -1,
        pierce: true,
      })
      const platform = {} as FontSnapshot[`platform`]
      for (const id of [`auto`, `fresh`] as const) {
        const { nodeId } = await session.send(`DOM.querySelector`, {
          nodeId: root.nodeId,
          selector: `#${id} input`,
        })
        platform[id] = (
          await session.send(`CSS.getPlatformFontsForNode`, { nodeId })
        ).fonts
      }
      const afterClient = await bridge.readClient(page!)
      if (afterClient.errors.length)
        throw Error(`Client transport premise failed during snapshot`)
      return { ...value, platform, pageErrors: [...pageErrors] }
    }
    record(`initial`, await snapshot())
    if (h.dispose) {
      await page.evaluate(() => window.__partialFont.stop())
      record(`disposed`, await snapshot())
    }
    const deliver = async (key: string, fail = false) => {
      const route = held.get(key)!
      held.delete(key)
      await route.fulfill({
        status: fail ? 404 : 200,
        contentType: `font/woff2`,
        headers: { "access-control-allow-origin": `*` },
        body: fail
          ? ``
          : key === `selected.woff2`
            ? selected.bytes
            : unrelated.bytes,
      })
      await page!.evaluate(async (key) => {
        const state = window.__partialFont
        await (
          key === `selected.woff2`
            ? state.selected.loaded
            : state.unrelated.loaded
        ).catch(() => undefined)
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
        )
      }, key)
    }
    if (h.order !== `selected-first`)
      await deliver(`unrelated.woff2`, h.order === `unrelated-fails`)
    await deliver(`selected.woff2`)
    record(`selected settled`, await snapshot())
    // The comparison twin is synchronized separately. The automatic input is
    // never manually synchronized before the law compares the two results.
    await page.evaluate(() =>
      window.PartialFontAPI.normalizeControlInputs(
        document.getElementById(`fresh`)!
      )
    )
    record(`fresh comparison`, await snapshot())
  } catch (error) {
    primary = error
    record(`driver error`, String(error))
  } finally {
    // Disposal precedes route changes, so teardown cannot create a refresh
    // that hides the observation or resurrects a disposed correction.
    if (page)
      try {
        await page.evaluate(() => window.__partialFont?.stop())
      } catch (error) {
        cleanup.push(String(error))
      }
    for (const route of held.values())
      try {
        await route.abort()
      } catch (error) {
        cleanup.push(String(error))
      }
    if (page)
      try {
        const client = await bridge.readClient(page)
        cleanup.push(
          ...client.errors.map(
            (error) => `client:${error.name}:${error.message}`
          )
        )
      } catch (error) {
        cleanup.push(String(error))
      }
    if (page)
      try {
        await page.close()
      } catch (error) {
        cleanup.push(String(error))
      }
    if (browser)
      try {
        await browser.close()
      } catch (error) {
        cleanup.push(String(error))
      }
    try {
      await bridge.close()
    } catch (error) {
      cleanup.push(String(error))
    }
    cleanup.push(...bridge.stats().errors)
    record(`cleanup`, { errors: cleanup, pageErrors, consoleErrors })
    try {
      if (bridgeEvidence) {
        mkdirSync(bridgeEvidence, { recursive: true })
        writeFileSync(
          path.join(
            bridgeEvidence,
            `${evidenceIdentity!.invocation}-bridge.json`
          ),
          JSON.stringify(
            { ...evidenceIdentity, kind: `bridge`, ...bridge.stats() },
            null,
            2
          ) + `\n`,
          { flag: `wx` }
        )
      }
    } catch (error) {
      cleanup.push(`evidence:${String(error)}`)
    }
    try {
      if (fontEvidence) {
        mkdirSync(fontEvidence, { recursive: true })
        writeFileSync(
          path.join(fontEvidence, `${evidenceIdentity!.invocation}-font.json`),
          JSON.stringify(
            { ...evidenceIdentity, kind: `font`, trace: receipt },
            null,
            2
          ) + `\n`,
          { flag: `wx` }
        )
      }
    } catch (error) {
      cleanup.push(`evidence:${String(error)}`)
    }
  }
  if (primary || cleanup.length)
    throw new AggregateError(
      [primary, ...cleanup].filter((error) => error !== undefined),
      `Partial font receiver failed`,
      { cause: primary }
    )
}
