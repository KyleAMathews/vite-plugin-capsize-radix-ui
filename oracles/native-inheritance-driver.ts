import { Typography } from "../src/typography/typography"
import { createMuiThemeOptions } from "../src/typography/mui"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import { prepareMuiCallback } from "./mui-callback-preflight"
import {
  createBrowserHost,
  createBrowserHistory,
  withHistoryCleanup,
} from "./browser-history"
import {
  launchReceivingBrowser,
  receivingBrowserChoice,
} from "./browser-launch"
import { historySignal } from "./browser-test-scope"
import {
  nativeInheritanceConfig,
  nativeInheritanceFrames,
  nativeInheritanceTargets,
  type NativeInheritanceHistory,
} from "./native-inheritance-plan"
import {
  inheritanceScene,
  inheritanceMuiCases,
  inheritanceShape,
  inheritanceText,
} from "./native-inheritance-scene"
import type {
  NativeInheritanceOutcome,
  NativeInheritanceErrorRecord,
  NativeInheritanceFrame,
} from "./native-inheritance-observation"
import { createRequire } from "node:module"
import fs from "node:fs"
import path from "node:path"
import { createHash } from "node:crypto"
import { fileURLToPath } from "node:url"
import { build } from "vite"
import type * as ReactTypes from "react"
import type * as ReactDomTypes from "react-dom/server"
import type * as MuiTypes from "@mui/material"
import type * as RadixTypes from "@radix-ui/themes"
import type * as EmotionTypes from "@emotion/react"
import type createCacheType from "@emotion/cache"
import type { CDPSession } from "playwright"
import type { MuiPacket } from "./mui-callback-packets"
import type {
  InheritanceClientWindow,
  InheritanceOptionsPacket,
  InheritanceSpacingArguments,
  InheritanceSpacingCall,
} from "./native-inheritance-client"
import { standardsDocument } from "./standards-document"
type NativeReadyPacket = Extract<
  ReturnType<typeof createMuiThemeOptions>,
  { status: `ready` }
>
interface InputFontFile {
  postscriptName?: string
  hasGlyphForCodePoint(codePoint: number): boolean
}

const root = path.resolve(fileURLToPath(new URL(`../`, import.meta.url)))
const native = createRequire(root + `/example/package.json`)
const req = createRequire(root + `/package.json`)
const React: typeof ReactTypes = native(`react`)
const { renderToStaticMarkup }: typeof ReactDomTypes =
  native(`react-dom/server`)
const {
  createTheme,
  ThemeProvider,
  Typography: MText,
}: typeof MuiTypes = native(`@mui/material`)
const { Code, Em }: typeof RadixTypes = native(`@radix-ui/themes`)
const { CacheProvider }: typeof EmotionTypes = native(`@emotion/react`)
const createCache: typeof createCacheType = native(`@emotion/cache`).default
const fontkit = createRequire(req.resolve(`@capsizecss/unpack`))(`fontkit`) as {
  create(bytes: Uint8Array): InputFontFile
}
const radixCSS = fs.readFileSync(
  native.resolve(`@radix-ui/themes/styles.css`),
  `utf8`
)
const sha = (value: string | Uint8Array) =>
  createHash(`sha256`).update(value).digest(`hex`)
const errorRecord = (error: unknown): NativeInheritanceErrorRecord => ({
  name: error instanceof Error ? error.name : typeof error,
  message: error instanceof Error ? error.message : String(error),
  ...(error instanceof Error && error.stack ? { stack: error.stack } : {}),
})
const browser = createBrowserHost(() => launchReceivingBrowser())
const pages = createBrowserHistory(
  async (owner) => {
    const b = await browser.get()
    owner.check()
    return owner.own(
      await b.newPage({ viewport: { width: 1100, height: 1000 } })
    )
  },
  { reuse: false }
)
function packageRoot(name: string) {
  let location = path.dirname(native.resolve(name))
  while (
    !fs.existsSync(path.join(location, `package.json`)) ||
    JSON.parse(fs.readFileSync(path.join(location, `package.json`), `utf8`))
      .name !== name
  ) {
    const parent = path.dirname(location)
    if (parent === location) throw Error(`Cannot locate native package:` + name)
    location = parent
  }
  return location
}
let clientBuild:
  | Promise<{
      js: string
      css: string
      receipt: NativeInheritanceOutcome[`fixture`][`clientBundle`]
    }>
  | undefined
async function hostClient() {
  return (clientBuild ??= (async () => {
    const result = await build({
      root,
      configFile: false,
      logLevel: `error`,
      esbuild: { jsxDev: false },
      define: { "process.env.NODE_ENV": JSON.stringify(`production`) },
      resolve: {
        alias: Object.fromEntries(
          [
            `react`,
            `react-dom`,
            `@mui/material`,
            `@emotion/react`,
            `@emotion/styled`,
            `@emotion/cache`,
            `@radix-ui/themes`,
          ].map((name) => [name, packageRoot(name)])
        ),
      },
      build: {
        write: false,
        minify: false,
        lib: {
          entry: fileURLToPath(
            new URL(`./native-inheritance-client.ts`, import.meta.url)
          ),
          formats: [`iife`],
          name: `NativeInheritance`,
        },
      },
    })
    const item = Array.isArray(result) ? result[0] : result
    if (!(`output` in item)) throw Error(`Unexpected host fixture watch build`)
    const chunks = item.output.filter((o) => o.type === `chunk`)
    const moduleIds = [
      ...new Set(
        chunks.flatMap((o) =>
          o.type === `chunk` ? Object.keys(o.modules) : []
        )
      ),
    ].sort()
    if (moduleIds.some((id) => id.includes(`/src/typography/`)))
      throw Error(`Host-only client bundle imported production typography`)
    const js = chunks.map((o) => (o.type === `chunk` ? o.code : ``)).join(`\n`)
    const css = item.output
      .filter((o) => o.type === `asset` && o.fileName.endsWith(`.css`))
      .map((o) => (o.type === `asset` ? Buffer.from(o.source).toString() : ``))
      .join(`\n`)
    return {
      js,
      css,
      receipt: { sha256: sha(js), cssSha256: sha(css), moduleIds },
    }
  })())
}
function sourceFiles(directory: string): string[] {
  return fs
    .readdirSync(directory, { withFileTypes: true })
    .flatMap((item) =>
      item.isDirectory()
        ? sourceFiles(path.join(directory, item.name))
        : /\.[cm]?tsx?$/.test(item.name)
          ? [path.join(directory, item.name)]
          : []
    )
}
function optionReceipt(value: unknown) {
  const functions: { path: string; sha256: string }[] = []
  const visit = (item: unknown, at: string): unknown => {
    if (typeof item === `function`) {
      functions.push({ path: at, sha256: sha(String(item)) })
      return { function: at }
    }
    if (Array.isArray(item)) return item.map((x, i) => visit(x, at + `/` + i))
    if (item && typeof item === `object`)
      return Object.fromEntries(
        Object.entries(item).map(([key, next]) => [
          key,
          visit(next, at + `/` + key),
        ])
      )
    return item
  }
  const encoded = JSON.stringify(visit(value, `options`))
  return { sha256: sha(encoded), bytes: Buffer.byteLength(encoded), functions }
}
function strictData<T>(value: T): T {
  return JSON.parse(
    JSON.stringify(value, (_key, item) => {
      if (typeof item === `function` || typeof item === `symbol`)
        throw Error(`Uncaptured native function in MUI transport`)
      return item
    })
  )
}
export class NativeInheritanceReceivingError extends Error {
  constructor(
    public stage: string,
    public outcome: NativeInheritanceOutcome,
    cause: unknown
  ) {
    super(`Native inheritance receiving failed at ` + stage, { cause })
    this.name = `NativeInheritanceReceivingError`
  }
}
export async function receiveNativeInheritance(
  history: NativeInheritanceHistory
): Promise<NativeInheritanceOutcome> {
  const outcome: NativeInheritanceOutcome = {
    history,
    frames: [],
    factories: [],
    productErrors: [],
    fontInputs: [],
    fontDelivery: [],
    fixture: {
      targets: nativeInheritanceTargets,
      text: inheritanceText,
      continuationDepth: history.depth,
      controlledStyle: inheritanceShape,
      plannedMuiProps: inheritanceMuiCases,
      clientBundle: { sha256: ``, cssSha256: ``, moduleIds: [] },
    },
    browser: {
      engine: receivingBrowserChoice().engine,
      requested: receivingBrowserChoice(),
      userAgent: ``,
      devicePixelRatio: 0,
      resourceEvidence:
        receivingBrowserChoice().engine === `chromium`
          ? `cdp-platform-fonts`
          : `controlled-fontface-only`,
    },
    source: {
      directProductionImports: [
        `src/typography/typography.ts`,
        `src/typography/mui.ts`,
      ],
      sourceFiles: sourceFiles(root + `/src/typography`)
        .sort()
        .map((file) => ({
          path: path.relative(root, file),
          sha256: sha(fs.readFileSync(file)),
        })),
    },
    transport: [],
  }
  let stage = `font-inputs`
  try {
    const fonts = codeFontSources().filter(
      (f) =>
        [`josefin-sans`, `literata`, history.code].includes(f.family) &&
        [400, 700].includes(f.weight) &&
        [`normal`, `italic`].includes(f.style)
    )
    for (const family of [`josefin-sans`, `literata`, history.code])
      for (const weight of [400, 700])
        for (const style of [`normal`, `italic`]) {
          if (
            fonts.filter(
              (f) =>
                f.family === family && f.weight === weight && f.style === style
            ).length !== 1
          )
            throw Error(
              `Missing/ambiguous planned font:${family}/${weight}/${style}`
            )
        }
    for (const f of fonts) {
      const bytes = Buffer.from(f.base64, `base64`),
        digest = sha(bytes),
        resource = `sha256:` + digest
      const anchor = codeAnchors.find(
        (a) =>
          a.family === f.family && a.weight === f.weight && a.style === f.style
      )
      if (anchor?.resource !== resource)
        throw Error(`Exact font resource hash mismatch:` + f.family)
      const parsed = fontkit.create(bytes)
      if (!parsed.postscriptName)
        throw Error(`Font postscript name unavailable:` + f.family)
      outcome.fontInputs.push({
        family: f.family,
        weight: f.weight,
        style: f.style,
        resource,
        sha256: digest,
        postScriptName: parsed.postscriptName,
        glyphCoverage: {
          text: inheritanceText,
          codePoints: [...inheritanceText].map((c) => c.codePointAt(0)!),
          present: [...inheritanceText].map((c) =>
            parsed.hasGlyphForCodePoint(c.codePointAt(0)!)
          ),
        },
      })
      if (outcome.fontInputs.at(-1)!.glyphCoverage.present.some((v) => !v))
        throw Error(`Planned face has incomplete specimen glyphs:` + f.family)
    }
    stage = `host-client-build`
    const built = await hostClient()
    outcome.fixture.clientBundle = built.receipt
    stage = `browser-acquisition`
    return await pages.run(historySignal(), async (page, check) => {
      const pageErrors: NativeInheritanceErrorRecord[] = []
      page.on(`pageerror`, (error) => pageErrors.push(errorRecord(error)))
      let priorVersion: number | undefined
      let cdp: CDPSession | undefined
      const received = await withHistoryCleanup(
        async () => {
          stage = `browser-document`
          const htmlDocument = `<!doctype html><html lang="en"><head></head><body style="margin:0"><div id="article" style="container-type:inline-size;container-name:article;width:599px"><div id="intervening" style="container-type:inline-size;container-name:unrelated;width:320px"><div id="fixture"></div></div></div></body></html>`
          await page.route(`http://127.0.0.1/native-inheritance`, (route) =>
            route.fulfill({
              contentType: `text/html`,
              body: standardsDocument(htmlDocument),
            })
          )
          await page.goto(`http://127.0.0.1/native-inheritance`)
          await page.addStyleTag({ content: radixCSS + `\n` + built.css })
          outcome.transport.push({
            kind: `host-styles`,
            sha256: sha(radixCSS + `\n` + built.css),
            bytes: Buffer.byteLength(radixCSS + `\n` + built.css),
          })
          if (history.receiver === `csr`)
            await page.addScriptTag({ content: built.js })
          stage = `font-delivery`
          const delivery = await page.evaluate(async (sources) => {
            const received = []
            for (const f of sources) {
              const bytes = Uint8Array.from(atob(f.base64), (c) =>
                c.charCodeAt(0)
              )
              const digest = [
                ...new Uint8Array(await crypto.subtle.digest(`SHA-256`, bytes)),
              ]
                .map((n) => n.toString(16).padStart(2, `0`))
                .join(``)
              const face = new FontFace(f.family, bytes.buffer, {
                weight: String(f.weight),
                style: f.style,
              })
              document.fonts.add(await face.load())
              received.push({
                phase: 0,
                family: f.family,
                weight: face.weight,
                style: face.style,
                sha256: digest,
                status: face.status,
                attached: document.fonts.has(face),
              })
            }
            await document.fonts.ready
            return received
          }, fonts)
          outcome.fontDelivery.push(...delivery)
          if (
            delivery.some(
              (f, i) =>
                f.sha256 !== outcome.fontInputs[i].sha256 ||
                f.status !== `loaded` ||
                !f.attached
            )
          )
            throw Error(`Browser font delivery receipt mismatch`)
          const identity = await page.evaluate(() => ({
            userAgent: navigator.userAgent,
            devicePixelRatio: devicePixelRatio,
          }))
          Object.assign(outcome.browser, identity)
          if (outcome.browser.engine === `chromium`) {
            cdp = await page.context().newCDPSession(page)
            await cdp.send(`DOM.enable`)
            await cdp.send(`CSS.enable`)
          }
          for (const [index, frame] of nativeInheritanceFrames.entries()) {
            check()
            if (frame.version !== priorVersion) {
              const phase = index
              stage = `production-factory`
              let theme: Typography, packet: NativeReadyPacket
              try {
                theme = new Typography(
                  nativeInheritanceConfig(
                    history,
                    frame.version
                  ) as ConstructorParameters<typeof Typography>[0],
                  { fonts: codeAnchors }
                )
                outcome.factories.push({
                  phase,
                  version: frame.version,
                  call: `Typography`,
                  result: `returned`,
                  status: theme.referenceStatus,
                })
              } catch (error) {
                outcome.factories.push({
                  phase,
                  version: frame.version,
                  call: `Typography`,
                  result: `threw`,
                  error: errorRecord(error),
                })
                outcome.productErrors.push({
                  phase,
                  operation: `Typography`,
                  error: errorRecord(error),
                })
                return outcome
              }
              try {
                packet = createMuiThemeOptions(theme, {
                  className: `native-inheritance`,
                }) as NativeReadyPacket
                outcome.factories.push({
                  phase,
                  version: frame.version,
                  call: `createMuiThemeOptions`,
                  result: `returned`,
                  status: packet.status,
                  cssType: typeof packet.css,
                  ...(typeof packet.css === `string`
                    ? {
                        cssSha256: sha(packet.css),
                        cssBytes: Buffer.byteLength(packet.css),
                      }
                    : {}),
                  rootProps: packet.rootProps,
                  optionReceipt: optionReceipt(packet.options),
                })
              } catch (error) {
                outcome.factories.push({
                  phase,
                  version: frame.version,
                  call: `createMuiThemeOptions`,
                  result: `threw`,
                  error: errorRecord(error),
                })
                outcome.productErrors.push({
                  phase,
                  operation: `createMuiThemeOptions`,
                  error: errorRecord(error),
                })
                return outcome
              }
              if (packet.status !== `ready`) {
                outcome.productErrors.push({
                  phase,
                  operation: `createMuiThemeOptions readiness`,
                  error: {
                    name: `ProductReadiness`,
                    message: JSON.stringify(packet.status),
                  },
                })
                return outcome
              }
              let html: string,
                transported: InheritanceOptionsPacket | undefined,
                options = packet.options
              const spacingCalls = new Map<string, InheritanceSpacingCall>()
              stage = `native-product-mount`
              try {
                if (typeof options.spacing === `function`) {
                  const actual = options.spacing
                  options = {
                    ...options,
                    spacing: (...args: InheritanceSpacingArguments) => {
                      const output = actual(...args),
                        input = strictData(args),
                        key = JSON.stringify(input)
                      const prior = spacingCalls.get(key)
                      if (
                        prior &&
                        JSON.stringify(prior.output) !== JSON.stringify(output)
                      )
                        throw Error(
                          `MUI spacing depends on undeclared native input:` +
                            key
                        )
                      spacingCalls.set(key, {
                        input,
                        output: strictData(output),
                      })
                      return output
                    },
                  }
                }
                const cache = createCache({ key: `inheritance` })
                const nativeTheme = createTheme(
                  options as Parameters<typeof createTheme>[0]
                )
                html = renderToStaticMarkup(
                  React.createElement(
                    CacheProvider,
                    { value: cache },
                    React.createElement(
                      ThemeProvider,
                      { theme: nativeTheme },
                      inheritanceScene(
                        { React, MText, Code, Em },
                        history,
                        packet.rootProps
                      )
                    )
                  )
                )
              } catch (error) {
                outcome.productErrors.push({
                  phase,
                  operation: `native MUI createTheme/SSR`,
                  error: errorRecord(error),
                })
                return outcome
              }
              if (history.receiver === `csr`) {
                stage = `native-callback-transport-preflight`
                const prepared = prepareMuiCallback(
                  options,
                  inheritanceMuiCases
                ) as typeof options & { __oracleMuiPackets?: MuiPacket[] }
                const { spacing, ...rest } = prepared
                transported = strictData({
                  ...rest,
                  ...(typeof spacing === `function`
                    ? { __inheritanceSpacing: [...spacingCalls.values()] }
                    : { spacing }),
                })
                outcome.transport.push({
                  kind: `native-callback-spacing-packets`,
                  phase,
                  sha256: sha(JSON.stringify(transported)),
                  bytes: Buffer.byteLength(JSON.stringify(transported)),
                  actualSpacingCalls: [...spacingCalls.values()],
                  callbackPackets: transported.__oracleMuiPackets?.length ?? 0,
                })
              }
              stage = `packet-transport`
              const styleTexts: string[] = []
              html = html!.replace(
                /<style\b[^>]*>([\s\S]*?)<\/style>/g,
                (_whole, css: string) => {
                  styleTexts.push(css)
                  return ``
                }
              )
              outcome.transport.push({
                kind: `server-markup`,
                phase,
                sha256: sha(html!),
                bytes: Buffer.byteLength(html!),
                styleUnits: styleTexts.map((css) => ({
                  sha256: sha(css),
                  bytes: Buffer.byteLength(css),
                })),
              })
              const packetTransport = await page.evaluate(
                ({ css, markup, styleTexts, csr }) => {
                  const prev = document.querySelector(`#production-packet`)
                  if (prev) prev.remove()
                  const style = document.createElement(`style`)
                  style.id = `production-packet`
                  style.textContent = css
                  document.head.append(style)
                  if (!csr) {
                    document
                      .querySelectorAll(`[data-server-style]`)
                      .forEach((n) => n.remove())
                    for (const css of styleTexts) {
                      const s = document.createElement(`style`)
                      s.dataset.serverStyle = ``
                      s.textContent = css
                      document.head.append(s)
                    }
                    document.querySelector(`#fixture`)!.innerHTML = markup
                  }
                  return {
                    css: style.textContent,
                    nativeStyles: [
                      ...document.querySelectorAll(`[data-server-style]`),
                    ].map((n) => n.textContent ?? ``),
                  }
                },
                {
                  css: packet.css,
                  markup: html!,
                  styleTexts,
                  csr: history.receiver === `csr`,
                }
              )
              outcome.transport.push({
                kind: `browser-packet`,
                phase,
                sha256: sha(packetTransport.css!),
                bytes: Buffer.byteLength(packetTransport.css!),
                exact: packetTransport.css === packet.css,
                nativeStyles: packetTransport.nativeStyles.map((css) => ({
                  sha256: sha(css),
                  bytes: Buffer.byteLength(css),
                })),
              })
              if (
                packetTransport.css !== packet.css ||
                (history.receiver === `ssr` &&
                  JSON.stringify(packetTransport.nativeStyles) !==
                    JSON.stringify(styleTexts))
              )
                throw Error(`Native style byte transport mismatch`)
              if (history.receiver === `csr`) {
                stage = `csr-host-render`
                await page.evaluate(
                  (input) =>
                    (
                      window as InheritanceClientWindow
                    ).nativeInheritanceClient!.render(input),
                  {
                    history,
                    rootProps: packet.rootProps,
                    options: transported!,
                  }
                )
              }
              priorVersion = frame.version
            }
            stage = `width-change`
            await page.setViewportSize({
              width: history.axis === `viewport` ? frame.width : 1100,
              height: 1000,
            })
            await page.evaluate(
              (width) => {
                document.querySelector<HTMLElement>(`#article`)!.style.width =
                  width + `px`
              },
              history.axis === `container` ? frame.width : 1000
            )
            await page.evaluate(
              () =>
                new Promise((resolve) =>
                  requestAnimationFrame(() => requestAnimationFrame(resolve))
                )
            )
            stage = `dom-sensing`
            const raw = await page.evaluate(
              ({ index, frame }) => {
                const rect = (r: DOMRect) => ({
                  x: r.x,
                  y: r.y,
                  width: r.width,
                  height: r.height,
                  top: r.top,
                  bottom: r.bottom,
                })
                const font = (s: CSSStyleDeclaration) => ({
                  family: s.fontFamily,
                  weight: s.fontWeight,
                  style: s.fontStyle,
                  size: s.fontSize,
                  adjust: s.fontSizeAdjust,
                  synthesis: s.fontSynthesis,
                  stretch: s.fontStretch,
                  kerning: s.fontKerning,
                  features: s.fontFeatureSettings,
                  variations: s.fontVariationSettings,
                  ligatures: s.fontVariantLigatures,
                  variant: s.fontVariant,
                  optical: s.fontOpticalSizing,
                  tracking: s.letterSpacing,
                  wordSpacing: s.wordSpacing,
                  transform: s.textTransform,
                  rendering: s.textRendering,
                  direction: s.direction,
                  writingMode: s.writingMode,
                })
                const leaves = [
                  ...document.querySelectorAll<HTMLElement>(
                    `[data-inheritance-sample]`
                  ),
                ]
                const all = window as InheritanceClientWindow,
                  currentRoot = document.querySelector(
                    `[data-inheritance-root]`
                  ),
                  currentCache = all.__nativeInheritanceCache
                const initial = (all.__inheritanceInitial ??= leaves)
                const prior = all.__inheritancePrevious
                const retained = {
                  mount: 1,
                  samplesFromMount:
                    leaves.length === initial.length &&
                    leaves.every((n, i) => n === initial[i]),
                  samplesFromPreviousFrame: prior
                    ? leaves.length === prior.leaves.length &&
                      leaves.every((n, i) => n === prior.leaves[i])
                    : null,
                  rootFromPreviousFrame: prior
                    ? prior.root === currentRoot
                    : null,
                  cacheFromPreviousFrame: prior
                    ? prior.cache === currentCache
                    : null,
                }
                all.__inheritancePrevious = {
                  leaves,
                  root: currentRoot,
                  cache: currentCache,
                }
                return {
                  index,
                  phase: index,
                  ...frame,
                  viewport: innerWidth,
                  clientWidth: document.documentElement.clientWidth,
                  articleWidth: document
                    .querySelector(`#article`)!
                    .getBoundingClientRect().width,
                  interveningWidth: document
                    .querySelector(`#intervening`)!
                    .getBoundingClientRect().width,
                  samples: leaves.map((n) => {
                    const range = document.createRange()
                    range.selectNodeContents(n)
                    const s = getComputedStyle(n),
                      target = n.closest<HTMLElement>(`[data-native-target]`)!,
                      source = n.closest<HTMLElement>(`[data-source-role]`)!
                    const tags = []
                    let next: Element | null = n.parentElement
                    while (next && next !== source) {
                      tags.unshift(next.tagName.toLowerCase())
                      next = next.parentElement
                    }
                    let subs = 0
                    next = n.parentElement
                    while (next && next !== target) {
                      if (next.tagName === `SUB`) subs++
                      next = next.parentElement
                    }
                    return {
                      id: n.dataset.inheritanceSample!,
                      targetId: n.dataset.target!,
                      part: n.dataset.part!,
                      text: n.textContent!,
                      advance: range.getBoundingClientRect().width,
                      rect: rect(range.getBoundingClientRect()),
                      rects: [...range.getClientRects()].map(rect),
                      font: font(s),
                      lineHeight: s.lineHeight,
                      resourceEvidence: `controlled-fontface-only`,
                      platformFonts: [],
                      topology: {
                        sourceRole: source.dataset.sourceRole!,
                        tagsFromSource: tags,
                        continuationSubCount: subs,
                        targetTag: target.tagName.toLowerCase(),
                        targetVariantClass: target.className,
                      },
                    }
                  }),
                  lines: [`body`, `heading`].map((role) => {
                    const markers = [
                      ...document.querySelectorAll<HTMLElement>(
                        `[data-line-role="${role}"] [data-line-marker]`
                      ),
                    ].map((n) => {
                      const range = document.createRange()
                      range.selectNodeContents(n)
                      const s = getComputedStyle(n)
                      return {
                        id: n.dataset.lineMarker!,
                        rect: rect(range.getBoundingClientRect()),
                        font: font(s),
                        lineHeight: s.lineHeight,
                      }
                    })
                    return {
                      role,
                      markers,
                      distance:
                        markers.length === 2
                          ? markers[1].rect.y - markers[0].rect.y
                          : NaN,
                    }
                  }),
                  retained,
                  styleTexts: [...document.querySelectorAll(`style`)].map(
                    (n) => ({
                      kind:
                        n.id === `production-packet`
                          ? `production-packet`
                          : n.hasAttribute(`data-server-style`)
                            ? `native-ssr`
                            : n.hasAttribute(`data-emotion`)
                              ? `native-emotion`
                              : `host`,
                      text:
                        n.textContent ||
                        [...(n.sheet?.cssRules ?? [])]
                          .map((rule) => rule.cssText)
                          .join(`\n`),
                    })
                  ),
                }
              },
              { index, frame }
            )
            const { styleTexts, ...observed } = raw
            const measured = {
              ...observed,
              styles: styleTexts.map((s) => ({
                kind: s.kind,
                sha256: sha(s.text),
                bytes: Buffer.byteLength(s.text),
              })),
            } as NativeInheritanceFrame
            try {
              if (raw.samples.length !== nativeInheritanceTargets.length * 2)
                throw Error(
                  `Native leaf acquisition count differs from authored scene`
                )
              if (cdp) {
                const activeCdp = cdp
                stage = `selected-font-sensing`
                const documentNode = await cdp.send(`DOM.getDocument`, {
                    depth: -1,
                    pierce: true,
                  }),
                  ids = new Map<string, number>()
                const visit = (node: typeof documentNode.root) => {
                  const attrs = node.attributes ?? [],
                    position = attrs.indexOf(`data-inheritance-sample`)
                  if (position >= 0) ids.set(attrs[position + 1], node.nodeId)
                  for (const child of [
                    ...(node.children ?? []),
                    ...(node.shadowRoots ?? []),
                  ])
                    visit(child)
                }
                visit(documentNode.root)
                for (
                  let offset = 0;
                  offset < measured.samples.length;
                  offset += 16
                )
                  await Promise.all(
                    measured.samples
                      .slice(offset, offset + 16)
                      .map(async (sample) => {
                        const nodeId = ids.get(sample.id)
                        if (!nodeId)
                          throw Error(
                            `Selected-font node is missing:` + sample.id
                          )
                        const { fonts: selected } = await activeCdp.send(
                          `CSS.getPlatformFontsForNode`,
                          { nodeId }
                        )
                        sample.resourceEvidence = `cdp-platform-fonts`
                        sample.platformFonts = selected.map((font) => {
                          const candidates = outcome.fontInputs
                            .filter(
                              (input) =>
                                input.postScriptName === font.postScriptName
                            )
                            .map((input) => input.resource)
                          return {
                            ...font,
                            resource:
                              candidates.length === 1 ? candidates[0] : null,
                            candidateResources: candidates,
                          }
                        })
                      })
                  )
              }
              check()
              if (pageErrors.length)
                throw new AggregateError(
                  pageErrors.map((error) => new Error(error.message)),
                  `Native browser page errors`
                )
            } catch (error) {
              outcome.transport.push({
                kind: `incomplete-frame-diagnostic`,
                stage,
                frame: measured,
                error: errorRecord(error),
              })
              throw error
            }
            outcome.frames.push(measured)
          }
          return outcome
        },
        async () => {
          try {
            await withHistoryCleanup(
              async () => {
                if (history.receiver === `csr`)
                  await page.evaluate(() =>
                    (
                      window as InheritanceClientWindow
                    ).nativeInheritanceClient?.clear()
                  )
              },
              async () => {
                if (cdp) await cdp.detach()
              }
            )
          } catch (error) {
            stage = `fixture-cleanup`
            throw error
          } finally {
            if (pageErrors.length)
              outcome.transport.push({
                kind: `page-errors`,
                errors: pageErrors,
              })
          }
        }
      )
      stage = `history-resource-cleanup`
      return received
    })
  } catch (cause) {
    throw new NativeInheritanceReceivingError(stage, outcome, cause)
  }
}
export async function closeNativeInheritanceReceiver() {
  await withHistoryCleanup(
    () => pages.close(),
    () => browser.close()
  )
}
