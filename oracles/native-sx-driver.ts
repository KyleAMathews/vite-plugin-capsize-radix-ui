import fs from "node:fs"
import path from "node:path"
import crypto from "node:crypto"
import { createRequire } from "node:module"
import { fileURLToPath } from "node:url"
import { build } from "vite"
import { expect, inject } from "vitest"
import type { Page } from "playwright"
import { launchReceivingBrowser } from "./browser-launch"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import {
  createBrowserHost,
  createBrowserHistory,
  withHistoryCleanup,
  type HistoryOwner,
} from "./browser-history"
import { historySignal } from "./browser-test-scope"
import { startBridge } from "./browser-source-bridge.mjs"
import { actionsFor, rootSize, type NativeSxPlan } from "./native-sx-plan"
import type {
  NativeSxClientWindow,
  NativeSxDOMFrame,
  NativeSxText,
} from "./native-sx-fixture"

type ReceivingStage = `acquisition` | `product` | `sensing` | `cleanup`
interface ErrorRecord {
  value?: string
  cycle?: boolean
  name?: string
  message?: string
  stack?: string | null
  stage?: string
  outcome?: unknown
  cause?: ErrorRecord
  errors?: ErrorRecord[]
  kind?: string
}
interface SourceReceipt {
  diskSha256: string
  receivedSha256: string
  instrumented: boolean
}
interface FontInput {
  family: string
  weight: number
  style: string
  resource: string
  sha256: string
  postscriptName: string
}
interface DeliveredFont {
  family: string
  weight: number
  style: string
  sha256: string
  status: string
  loaded: boolean
}
interface NativeSxReceipts {
  fontInputs: FontInput[]
  receivingSources: Record<string, SourceReceipt>
  fontReceipts?: DeliveredFont[]
  bundleSha256?: string
  metadata?: { userAgent: string; platform: string; dpr: number }
  sourceSha256?: Record<string, string>
  fixtureSha256?: string
}
interface InitializationContext {
  pageErrors: string[]
  productErrors: ErrorRecord[]
  receipts: NativeSxReceipts
  bridgeDiagnostics?: BridgeDiagnostic[]
}
type Bridge = Awaited<ReturnType<typeof startBridge>>
function diagnosticValue(value: unknown): unknown {
  if (typeof value === `string` && Buffer.byteLength(value) > 4096)
    return {
      representation: `large-string-summary`,
      bytes: Buffer.byteLength(value),
      sha256: sha(value),
    }
  return Array.isArray(value) ? value.map(diagnosticValue) : value
}
function diagnosticServer(server: ReturnType<Bridge[`stats`]>) {
  const calls = new Map<
    string,
    { method: string; sites: unknown[]; count: number }
  >()
  const largeStrings = new Map<
    string,
    { bytes: number; sha256: string; count: number }
  >()
  for (const call of server.calls) {
    const sites = call.sites.map(diagnosticValue)
    const key = JSON.stringify([call.method, sites]),
      existing = calls.get(key)
    if (existing) existing.count++
    else calls.set(key, { method: call.method, sites, count: 1 })
    if (
      Array.isArray(call.result) &&
      call.result[0] === `string` &&
      typeof call.result[1] === `string` &&
      Buffer.byteLength(call.result[1]) > 4096
    ) {
      const digest = sha(call.result[1]),
        found = largeStrings.get(digest)
      if (found) found.count++
      else
        largeStrings.set(digest, {
          bytes: Buffer.byteLength(call.result[1]),
          sha256: digest,
          count: 1,
        })
    }
  }
  return {
    ...server,
    callCount: server.calls.length,
    calls: [...calls.values()],
    largeStringResults: [...largeStrings.values()],
  }
}
function frameServer(server: ReturnType<Bridge[`stats`]>) {
  const { largeStringResults, ...summary } = diagnosticServer(server)
  void largeStringResults
  return {
    ...summary,
    requests: server.requests.reduce(
      (summary, request) => ({
        count: summary.count + 1,
        bytes: summary.bytes + request.bytes,
        largest: Math.max(summary.largest, request.bytes),
        overflow: summary.overflow + Number(request.overflow),
        dispatched: summary.dispatched + Number(request.dispatched),
        ended: summary.ended + Number(request.ended),
      }),
      { count: 0, bytes: 0, largest: 0, overflow: 0, dispatched: 0, ended: 0 }
    ),
  }
}
interface BridgeDiagnostic {
  boundary: string
  index?: number
  server?: ReturnType<Bridge[`stats`]>
  client?: Awaited<ReturnType<Bridge[`readClient`]>>
  serverReadError?: ErrorRecord
  clientReadError?: ErrorRecord
}
async function bridgeDiagnostic(
  bridge: Bridge,
  page: Page | undefined,
  boundary: string,
  index?: number
): Promise<BridgeDiagnostic> {
  const result: BridgeDiagnostic = {
    boundary,
    ...(index === undefined ? {} : { index }),
  }
  try {
    result.server = bridge.stats()
  } catch (error) {
    result.serverReadError = errorData(error)
  }
  if (page)
    try {
      result.client = await bridge.readClient(page)
    } catch (error) {
      result.clientReadError = errorData(error)
    }
  return result
}
export interface NativeSxFrame extends NativeSxDOMFrame {
  bridge: {
    server: ReturnType<typeof frameServer>
    client: Awaited<ReturnType<Bridge[`readClient`]>>
  }
  pageErrors: string[]
}
export interface NativeSxOutcome {
  history: NativeSxPlan
  frames: NativeSxFrame[]
  ok: boolean
  errors: Record<ReceivingStage, ErrorRecord[]>
  failedStage?: ReceivingStage
  receivingFailure?: ErrorRecord
  receipts?: NativeSxReceipts
  pageErrors?: string[]
  initialization?: InitializationContext
  bridgeDiagnostics?: BridgeDiagnostic[]
  bridgeAuditPath?: string
}
export type NativeSxReceivingSummary = Pick<
  NativeSxOutcome,
  `ok` | `errors`
> & {
  failedStage: ReceivingStage | null
  completedFrames: number
}

const repo = path.resolve(fileURLToPath(new URL(`../`, import.meta.url)))
const directory = path.dirname(fileURLToPath(import.meta.url))
const req = createRequire(new URL(`../example/package.json`, import.meta.url)),
  top = createRequire(new URL(`../package.json`, import.meta.url))
const fontkit = createRequire(top.resolve(`@capsizecss/unpack`))(`fontkit`) as {
  create(bytes: Uint8Array): { postscriptName: string }
}
const sha = (b: string | Uint8Array) =>
  crypto.createHash(`sha256`).update(b).digest(`hex`)
export class NativeSxReceivingError extends Error {
  constructor(
    public stage: string,
    public outcome: unknown,
    cause: unknown
  ) {
    super(`Native sx ${stage} failed`, { cause })
    this.name = `NativeSxReceivingError`
  }
}
const record = (v: unknown): Record<string, unknown> | undefined =>
  v !== null && typeof v === `object`
    ? (v as Record<string, unknown>)
    : undefined
export function errorData(
  error: unknown,
  seen = new Set<object>()
): ErrorRecord {
  const e = record(error)
  if (!e) return { value: String(error) }
  if (seen.has(e)) return { cycle: true }
  seen.add(e)
  return {
    name: typeof e.name === `string` ? e.name : `Error`,
    message: typeof e.message === `string` ? e.message : String(error),
    stack: typeof e.stack === `string` ? e.stack : null,
    ...(typeof e.stage === `string`
      ? { stage: e.stage, outcome: e.outcome }
      : {}),
    ...(e.cause !== undefined ? { cause: errorData(e.cause, seen) } : {}),
    ...(Array.isArray(e.errors)
      ? { errors: e.errors.map((next: unknown) => errorData(next, seen)) }
      : {}),
  }
}
function primaryStage(
  error: unknown,
  fallback: ReceivingStage
): ReceivingStage {
  const e = record(error)
  if (
    e?.stage === `acquisition` ||
    e?.stage === `product` ||
    e?.stage === `sensing` ||
    e?.stage === `cleanup`
  )
    return e.stage
  if (e?.cause !== undefined) return primaryStage(e.cause, fallback)
  if (
    Array.isArray(e?.errors) &&
    e.errors.length &&
    e.errors.every(
      (next: unknown) => primaryStage(next, fallback) === `cleanup`
    )
  )
    return `cleanup`
  return fallback
}
function cleanupFailures(
  error: unknown,
  seen = new Set<object>()
): ErrorRecord[] {
  const e = record(error)
  if (!e || seen.has(e)) return []
  seen.add(e)
  if (e.stage === `cleanup`) return [errorData(error)]
  return [
    ...(e.cause !== undefined ? cleanupFailures(e.cause, seen) : []),
    ...(Array.isArray(e.errors)
      ? e.errors.flatMap((next: unknown) => cleanupFailures(next, seen))
      : []),
  ]
}
function initializationContext(
  error: unknown,
  seen = new Set<object>()
): InitializationContext | undefined {
  const e = record(error)
  if (!e || seen.has(e)) return undefined
  seen.add(e)
  const outcome = record(e.outcome)
  if (outcome?.receipts && Array.isArray(outcome.pageErrors))
    return outcome as unknown as InitializationContext
  return (
    initializationContext(e.cause, seen) ??
    (Array.isArray(e.errors)
      ? e.errors
          .map((next: unknown) => initializationContext(next, seen))
          .find((next) => next !== undefined)
      : undefined)
  )
}
const ownCleanup = async (
  owner: HistoryOwner,
  boundary: string,
  close: () => Promise<unknown>
) =>
  owner.own({
    async close() {
      try {
        await close()
      } catch (error) {
        throw new NativeSxReceivingError(`cleanup`, { boundary }, error)
      }
    },
  })
const families = [`inter`, `josefin-sans`, `literata`, `source-code-pro`]
const anchors = codeAnchors.filter(
  (f) =>
    families.includes(f.family) &&
    [400, 700].includes(f.weight) &&
    f.style === `normal`
)
const fonts = codeFontSources().filter(
  (f) =>
    families.includes(f.family) &&
    [400, 700].includes(f.weight) &&
    f.style === `normal`
)
const fontInputs: FontInput[] = fonts.map((f) => {
  const b = Buffer.from(f.base64, `base64`),
    metadata = fontkit.create(b),
    resource = `sha256:` + sha(b)
  if (
    !anchors.some(
      (a) =>
        a.family === f.family &&
        a.weight === f.weight &&
        a.resource === resource
    )
  )
    throw Error(`Native sx font input resource mismatch`)
  return {
    family: f.family,
    weight: f.weight,
    style: f.style,
    resource,
    sha256: sha(b),
    postscriptName: metadata.postscriptName,
  }
})
const browser = createBrowserHost(() => launchReceivingBrowser(`chromium`))
let bundle: ReturnType<typeof build> | undefined
const receivingSources: Record<string, SourceReceipt> = {}
async function compiled() {
  if (bundle) return bundle
  // Capture the active Vitest graph first, including gap instrumentation. The
  // nested build loads these exact strings instead of rereading clean source.
  // Every path belongs to this receiving copy, including an isolated gap copy.
  const sources = new Map<string, string>()
  for (const name of fs
    .readdirSync(path.join(repo, `src/typography`))
    .filter((n) => n.endsWith(`.ts`))) {
    const file = path.join(repo, `src/typography`, name),
      query = file + `?oracle-browser-source`
    const received: unknown = (await import(/* @vite-ignore */ query)).default
    if (typeof received !== `string`)
      throw Error(`Missing instrumented native sx source ` + file)
    sources.set(file, received)
    receivingSources[file] = {
      diskSha256: sha(fs.readFileSync(file)),
      receivedSha256: sha(received),
      instrumented: received.includes(`globalThis.__oracleGaps`),
    }
  }
  return (bundle = build({
    root: repo,
    configFile: false,
    logLevel: `error`,
    plugins: [
      {
        name: `native-sx-active-vitest-source`,
        enforce: `pre`,
        load(id) {
          const received = sources.get(id.split(`?`)[0])
          if (received !== undefined) return { code: received, map: null }
        },
      },
    ],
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
        ].map((name) => [
          name,
          path.dirname(req.resolve(name + `/package.json`)),
        ])
      ),
    },
    build: {
      write: false,
      minify: false,
      lib: {
        entry: path.join(directory, `native-sx-fixture.tsx`),
        formats: [`iife`],
        name: `NativeSx`,
      },
    },
  }))
}
async function initialize(owner: HistoryOwner) {
  const context: InitializationContext = {
    pageErrors: [],
    productErrors: [],
    receipts: { fontInputs, receivingSources },
  }
  let activeBridge: Bridge | undefined, activePage: Page | undefined
  try {
    const result = await compiled(),
      built = Array.isArray(result) ? result[0] : result
    if (!(`output` in built)) throw Error(`Unexpected native sx watch build`)
    owner.check()
    const bridge = await startBridge({
      maxRequestBytes:
        process.env.NATIVE_SX_BRIDGE_MAX_REQUEST_BYTES === undefined
          ? 1048576
          : Number(process.env.NATIVE_SX_BRIDGE_MAX_REQUEST_BYTES),
    })
    activeBridge = bridge
    await ownCleanup(owner, `bridge-close`, () => bridge.close())
    const b = await browser.get()
    owner.check()
    const page = await b.newPage({ viewport: { width: 599, height: 1200 } })
    activePage = page
    const { pageErrors, productErrors } = context
    // Listener begins before document, font and bundle execution and lasts
    // through owned page close. Initialization keeps partial diagnostic data.
    const onError = (error: Error) => {
      pageErrors.push(String(error))
      productErrors.push({ ...errorData(error), kind: `page error` })
    }
    page.on(`pageerror`, onError)
    await ownCleanup(owner, `page-close`, async () => {
      try {
        await page.close()
      } finally {
        page.off(`pageerror`, onError)
      }
    })
    await page.goto(bridge.origin)
    await page.setContent(
      `<!doctype html><html lang="en"><head><style>html{font-size:${rootSize}px}body{margin:0}</style></head><body><div id="root"></div></body></html>`
    )
    await page.addScriptTag({ content: bridge.bootstrap })
    const fontReceipts = await page.evaluate(async (delivered) => {
      const out = []
      for (const f of delivered) {
        const bytes = Uint8Array.from(atob(f.base64), (c) => c.charCodeAt(0)),
          face = new FontFace(f.family, bytes.buffer, {
            weight: String(f.weight),
            style: f.style,
          })
        document.fonts.add(await face.load())
        const digest = [
          ...new Uint8Array(
            await globalThis.crypto.subtle.digest(`SHA-256`, bytes)
          ),
        ]
          .map((value) => value.toString(16).padStart(2, `0`))
          .join(``)
        out.push({
          family: f.family,
          weight: f.weight,
          style: f.style,
          sha256: digest,
          status: face.status,
          loaded: document.fonts.check(
            `${f.weight} 20px ${f.family}`,
            `Agypqj`
          ),
        })
      }
      await document.fonts.ready
      return out
    }, fonts)
    context.receipts.fontReceipts = fontReceipts
    if (
      fontReceipts.length !== fontInputs.length ||
      fontReceipts.some(
        (r, i) => r.sha256 !== fontInputs[i].sha256 || !r.loaded
      )
    )
      throw Error(`Native sx delivered font receipt mismatch`)
    for (const o of built.output)
      if (o.type === `asset` && o.fileName.endsWith(`.css`))
        await page.addStyleTag({
          content:
            typeof o.source === `string`
              ? o.source
              : Buffer.from(o.source).toString(),
        })
    const code = built.output
      .filter((o) => o.type === `chunk`)
      .map((o) => o.code)
      .join(`\n`)
    context.receipts.bundleSha256 = sha(code)
    await page.addScriptTag({ content: code })
    if (pageErrors.length)
      throw new NativeSxReceivingError(
        `product`,
        context,
        Error(`Page errors during native sx initialization`)
      )
    const cdp = await page.context().newCDPSession(page)
    await cdp.send(`DOM.enable`)
    await cdp.send(`CSS.enable`)
    const metadata = await page.evaluate(() => ({
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      dpr: devicePixelRatio,
    }))
    const inputFiles = [
      `src/typography/mui.ts`,
      `src/typography/mui-role-invariants.ts`,
      `src/typography/font-normalization.ts`,
      `src/typography/typography.ts`,
      `oracles/code-font-inputs.ts`,
      `oracles/apparent-size-model.ts`,
    ]
    const receipts: NativeSxReceipts = {
      ...context.receipts,
      metadata,
      receivingSources,
      sourceSha256: Object.fromEntries(
        inputFiles.map((f) => [f, sha(fs.readFileSync(path.join(repo, f)))])
      ),
      fixtureSha256: sha(
        fs.readFileSync(path.join(directory, `native-sx-fixture.tsx`))
      ),
    }
    return { page, cdp, bridge, pageErrors, productErrors, receipts }
  } catch (error) {
    if (activeBridge)
      context.bridgeDiagnostics = [
        await bridgeDiagnostic(
          activeBridge,
          activePage,
          `initialization-failure`
        ),
      ]
    if (error instanceof NativeSxReceivingError) throw error
    throw new NativeSxReceivingError(`acquisition`, context, error)
  }
}
const historyResources = createBrowserHistory(initialize, { reuse: false })
export async function receiveNativeSx(
  h: NativeSxPlan,
  onFrame: (frame: NativeSxFrame) => void
): Promise<NativeSxOutcome> {
  // Diagnostic identity comes from this receiving copy's provided context.
  // It does not choose a mutation or change any receiving/checker behavior.
  const receiptDirectory = process.env.NATIVE_SX_RECEIPT_DIR
  const invocation = receiptDirectory ? crypto.randomUUID() : undefined
  const test = receiptDirectory ? expect.getState() : undefined
  const provided = (
    receiptDirectory
      ? (inject as (key: string) => unknown)(`oracleGaps`)
      : undefined
  ) as
    | {
        mutant?: number | null
        units?: Record<string, { mutant?: number | null }>
      }
    | undefined
  const context = provided?.units
    ? provided.units[test?.testPath ?? ``]
    : provided
  const evidenceIdentity = receiptDirectory
    ? {
        invocation,
        copy: test?.testPath,
        test: test?.currentTestName,
        context: structuredClone(context ?? null),
        selection: context?.mutant ?? null,
      }
    : undefined
  const outcome: NativeSxOutcome = {
    history: h,
    frames: [],
    ok: false,
    errors: { acquisition: [], product: [], sensing: [], cleanup: [] },
  }
  if (evidenceIdentity) Object.assign(outcome, { evidenceIdentity })
  let stage: ReceivingStage = `acquisition`
  let rawBridgeAudit: BridgeDiagnostic | undefined
  try {
    await historyResources.run(
      historySignal(),
      async (
        { page, cdp, bridge, pageErrors, productErrors, receipts },
        check
      ) => {
        outcome.receipts = receipts
        outcome.pageErrors = pageErrors
        outcome.errors.product = productErrors
        let indexInProgress: number | undefined
        await withHistoryCleanup(
          async () => {
            try {
              for (const [index, action] of actionsFor(h).entries()) {
                indexInProgress = index
                check()
                stage = `product`
                await page.setViewportSize({
                  width: action.width,
                  height: 1200,
                })
                const measured = await page.evaluate(
                  (input) =>
                    (window as NativeSxClientWindow).nativeSx.mount(input),
                  { h, index, fonts: anchors }
                )
                stage = `sensing`
                const { root } = await cdp.send(`DOM.getDocument`)
                for (const [key, selector] of Object.entries({
                  target: `[data-native-target="actual"]`,
                  twin: `[data-native-target="default"]`,
                  body: `[data-neighbor="body"]`,
                  heading: `[data-neighbor="heading"]`,
                })) {
                  const { nodeId } = await cdp.send(`DOM.querySelector`, {
                      nodeId: root.nodeId,
                      selector,
                    }),
                    { fonts: used } = await cdp.send(
                      `CSS.getPlatformFontsForNode`,
                      { nodeId }
                    )
                  const target: NativeSxText =
                    key === `body` || key === `heading`
                      ? measured.neighbors[key]
                      : measured[key as `target` | `twin`]
                  target.platformFonts = used.map((f) => ({
                    ...f,
                    resources: fontInputs
                      .filter((i) => i.postscriptName === f.postScriptName)
                      .map((i) => i.resource),
                  }))
                }
                const receivedBridge = {
                  server: bridge.stats(),
                  client: await bridge.readClient(page),
                }
                if (
                  receivedBridge.server.errors.length ||
                  receivedBridge.client.errors.length
                )
                  throw Error(`Native sx browser mutation transport failed`)
                const frame: NativeSxFrame = {
                  ...measured,
                  bridge: {
                    ...receivedBridge,
                    server: frameServer(receivedBridge.server),
                  },
                  pageErrors: [...pageErrors],
                }
                outcome.frames.push(frame)
                onFrame(frame)
                check()
              }
            } catch (error) {
              const diagnostic = await bridgeDiagnostic(
                bridge,
                page,
                `render-failure`,
                indexInProgress
              )
              rawBridgeAudit = diagnostic
              ;(outcome.bridgeDiagnostics ??= []).push({
                ...diagnostic,
                ...(diagnostic.server
                  ? { server: diagnosticServer(diagnostic.server) }
                  : {}),
              })
              if (
                diagnostic.serverReadError ||
                diagnostic.clientReadError ||
                diagnostic.server?.errors.length ||
                diagnostic.client?.errors.length
              )
                throw new NativeSxReceivingError(
                  `acquisition`,
                  { boundary: `browser-transport`, diagnostic },
                  error
                )
              throw error
            }
          },
          async () => {
            rawBridgeAudit ??= await bridgeDiagnostic(
              bridge,
              page,
              `history-end`
            )
            try {
              await page.evaluate(() =>
                (window as NativeSxClientWindow).nativeSx.clear()
              )
            } catch (error) {
              throw new NativeSxReceivingError(
                `cleanup`,
                { boundary: `fixture-clear` },
                error
              )
            }
          }
        )
      }
    )
    outcome.ok = !Object.values(outcome.errors).some((errors) => errors.length)
    if (!outcome.ok) outcome.failedStage = `product`
    return outcome
  } catch (error) {
    const init = initializationContext(error)
    if (init) {
      outcome.initialization = init
      outcome.receipts ??= init.receipts
      outcome.pageErrors ??= init.pageErrors
      if (init.bridgeDiagnostics)
        (outcome.bridgeDiagnostics ??= []).push(...init.bridgeDiagnostics)
      if (outcome.errors.product !== init.productErrors)
        outcome.errors.product.push(...init.productErrors)
    }
    outcome.ok = false
    outcome.failedStage = primaryStage(error, stage)
    outcome.receivingFailure = errorData(error)
    outcome.errors.cleanup.push(...cleanupFailures(error))
    if (outcome.failedStage !== `cleanup`)
      outcome.errors[outcome.failedStage].push(errorData(error))
    else if (!outcome.errors.cleanup.length)
      outcome.errors.cleanup.push(errorData(error))
    return outcome
  } finally {
    if (receiptDirectory) fs.mkdirSync(receiptDirectory, { recursive: true })
    const receiptFile = receiptDirectory
      ? path.join(receiptDirectory, `${invocation}.json`)
      : process.env.NATIVE_SX_RECEIPT
    const auditFile =
      process.env.NATIVE_SX_BRIDGE_AUDIT ??
      (receiptFile ? receiptFile + `.bridge.json` : undefined)
    if (auditFile && rawBridgeAudit)
      try {
        fs.writeFileSync(
          auditFile,
          JSON.stringify(rawBridgeAudit, null, 2) + `\n`
        )
        outcome.bridgeAuditPath = auditFile
      } catch (error) {
        outcome.errors.cleanup.push(errorData(error))
        outcome.ok = false
        outcome.failedStage ??= `cleanup`
      }
    if (receiptFile)
      try {
        fs.writeFileSync(receiptFile, JSON.stringify(outcome, null, 2) + `\n`)
      } catch (error) {
        outcome.errors.cleanup.push(errorData(error))
        outcome.ok = false
        outcome.failedStage ??= `cleanup`
      }
  }
}
export async function closeNativeSx() {
  await withHistoryCleanup(
    () => historyResources.close(),
    () => browser.close()
  )
}
