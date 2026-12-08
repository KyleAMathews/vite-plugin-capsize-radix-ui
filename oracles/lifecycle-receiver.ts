import { owningRoot, guardOwnedProductId } from "./oracle-owning-source"
import { startBridge } from "./browser-source-bridge.mjs"
import type { CDPSession, Frame } from "playwright"
import type { Snapshot } from "./lifecycle-fixture"
import { selectedFonts, healthyCleanSelection } from "./font-receiving"
import { missingTailPhase } from "./source-controls"
import { writeReceipt } from "./receipt-store"
import type {
  LifecycleFrame,
  LifecycleOutcome,
  ErrorData,
  RawError,
  FailedFrame,
} from "./lifecycle-types"
import type {} from "./lifecycle-fixture"
import fs from "node:fs"
import path from "node:path"
import crypto from "node:crypto"
import { build } from "vite"
import { expect } from "vitest"
import { Typography } from "../src/typography/typography"
import { input, type History } from "./surface-input-model"
import { plan, ancestorColor } from "./surface-target-model"
import { sequence } from "./lifecycle-plan"
import {
  fixture,
  fontsFor,
  hostCss,
  hash,
  observeFixture,
} from "./surface-inputs"
import {
  createBrowserHost,
  createBrowserHistory,
  withHistoryCleanup,
  type HistoryOwner,
} from "./browser-history"
import { launchReceivingBrowser } from "./browser-launch"
import { historySignal } from "./browser-test-scope"
const repo = owningRoot
const control = process.env.LIFECYCLE_CONTROL ?? `clean`
const appendSite =
  process.env.LIFECYCLE_APPEND_SITE === undefined
    ? undefined
    : Number(process.env.LIFECYCLE_APPEND_SITE)
if (
  appendSite !== undefined &&
  (!Number.isInteger(appendSite) || appendSite < 1)
)
  throw Error(`Missing derived generated append-site binding`)
const sourceReceipts: Record<
  string,
  { originalSha256: string; receivedSha256: string }
> = {}
const sourceRoot = process.env.LIFECYCLE_SOURCE_DIR ?? owningRoot
const fixtureFile =
  process.env.LIFECYCLE_BRIDGE_FIXTURE ??
  path.join(owningRoot, `oracles/lifecycle-fixture.ts`)
let compiled: Promise<string> | undefined
async function bundle() {
  return (compiled ??= (async () => {
    const sources = new Map<string, string>()
    for (const name of fs
      .readdirSync(sourceRoot + `/src/typography`)
      .filter((n) => n.endsWith(`.ts`))) {
      const file = repo + `/src/typography/` + name
      const active = (
        await import(/* @vite-ignore */ file + `?oracle-browser-source`)
      ).default as string
      if (typeof active !== `string`)
        throw Error(`Active source unavailable: ` + file)
      const frozen = fs.readFileSync(
        sourceRoot + `/src/typography/` + name,
        `utf8`
      )
      sources.set(file, active)
      sourceReceipts[file] = {
        originalSha256: hash(frozen),
        receivedSha256: hash(active),
      }
      if (process.env.LIFECYCLE_ACTIVE_SOURCE_DIR) {
        fs.mkdirSync(process.env.LIFECYCLE_ACTIVE_SOURCE_DIR, {
          recursive: true,
        })
        fs.writeFileSync(
          path.join(
            process.env.LIFECYCLE_ACTIVE_SOURCE_DIR,
            hash(active) + `-` + name
          ),
          active
        )
      }
    }
    const result = await build({
      root: repo,
      configFile: false,
      logLevel: `error`,
      plugins: [
        {
          name: `lifecycle-active-source`,
          enforce: `pre`,
          load(id) {
            const file = guardOwnedProductId(id) ?? id.split(`?`)[0]
            const source = sources.get(file)
            if (source !== undefined) return { code: source, map: null }
            if (
              file.startsWith(repo + `/src/typography/`) &&
              file.endsWith(`.ts`)
            )
              throw new LifecycleReceivingError(`active-source-coverage`, {
                file,
              })
          },
        },
      ],
      build: {
        write: false,
        minify: false,
        lib: {
          entry: fixtureFile,
          formats: [`iife`],
          name: `SurfaceLifecycle`,
        },
      },
    })
    const out = Array.isArray(result) ? result[0] : result
    if (!(`output` in out)) throw Error(`Unexpected lifecycle bundle`)
    return out.output
      .filter((o) => o.type === `chunk`)
      .map((o) => o.code)
      .join(`\n`)
  })())
}
const host = createBrowserHost(() => launchReceivingBrowser(`chromium`))
const histories = createBrowserHistory(
  async (owner: HistoryOwner) => {
    const browser = await host.get()
    owner.check()
    return owner.own(
      await browser.newPage({ viewport: { width: 1000, height: 1000 } })
    )
  },
  { reuse: false }
)
const errorData = (e: RawError): ErrorData => ({
  name: e?.name,
  message: e?.message ?? String(e),
  stack: e?.stack,
  stage: e?.stage,
  cause: e?.cause ? errorData(e.cause) : undefined,
  errors: e?.errors?.map(errorData),
})
export class LifecycleReceivingError extends Error {
  constructor(
    public stage: string,
    public outcome: unknown,
    cause?: unknown
  ) {
    super(`Lifecycle receiving failed at ` + stage, { cause })
  }
}
const base = `body{margin:0;font:27px/2.3 monospace;color:${ancestorColor}}[data-surface-root]{width:800px}[data-line]{white-space:nowrap;letter-spacing:normal;font-kerning:normal;font-feature-settings:normal;font-variation-settings:normal;font-optical-sizing:none;text-transform:none;font-variant-ligatures:normal;font-stretch:normal;text-rendering:auto}`
const cleanHtml = (p: ReturnType<typeof plan>) =>
  p.targets
    .map(
      (t) =>
        `<div data-target="${t.id}" data-kind="${t.kind}" style='font-family:${t.family};font-size:${t.size}px;line-height:${t.line}px;font-weight:${t.weight};font-style:normal;font-size-adjust:none;color:${t.color}'><span data-line="${t.id}-first">Agypqj</span><br><span data-line="${t.id}-last">Agypqj</span></div>`
    )
    .join(``)
export async function receiveLifecycle(
  h: History,
  onPhase: (frame: LifecycleFrame) => void,
  onInitial: (initial: Snapshot | null) => void,
  initialOnly = false
) {
  const outcome: LifecycleOutcome = {
    history: h,
    control,
    ok: false,
    frames: [],
    rawPhases: [],
    errors: [],
    pageErrors: [],
    stage: `prepare`,
  }
  let bridge: Awaited<ReturnType<typeof startBridge>> | undefined
  let lastClient:
    | Awaited<ReturnType<NonNullable<typeof bridge>[`readClient`]>>
    | undefined
  async function transport(frame: Frame) {
    const client = await bridge!.readClient(frame as never)
    lastClient = client
    const server = bridge!.stats()
    if (server.errors.length || client.errors.length)
      throw new LifecycleReceivingError(`browser-transport`, { server, client })
  }
  try {
    if (h.document === `server`) {
      if (typeof document !== `undefined`)
        throw new LifecycleReceivingError(
          `server-premise`,
          {},
          Error(`Server receiver requires genuine document absence`)
        )
      onInitial(null)
      for (const { phase, history } of initialOnly
        ? sequence(h).slice(0, 1)
        : sequence(h)) {
        ;(
          globalThis as typeof globalThis & { __lifecyclePhase?: string }
        ).__lifecyclePhase = phase
        const opts = h.defaultStyles
          ? undefined
          : { adapter: h.adapter, scope: h.scope }
        outcome.stage = `server-injection`
        let typography: Typography
        try {
          typography = new Typography(input(history))
        } catch (error) {
          const frame: FailedFrame = {
            phase,
            server: true,
            productError: {
              operation: `construct`,
              error: errorData(error as RawError),
            },
          }
          outcome.frames.push(frame)
          onPhase(frame)
          outcome.ok = true
          return outcome
        }
        try {
          if (h.customId) typography.injectStyles(opts, `theme-preview`)
          else typography.injectStyles(opts)
        } catch (error) {
          const frame: FailedFrame = {
            phase,
            server: true,
            productError: {
              operation: `inject`,
              error: errorData(error as RawError),
            },
          }
          outcome.frames.push(frame)
          onPhase(frame)
          outcome.ok = true
          return outcome
        }
        const frame = {
          phase,
          server: true as const,
          documentPresent: typeof document !== `undefined`,
        }
        outcome.frames.push(frame)
        onPhase(frame)
      }
      outcome.ok = true
      return outcome
    }
    const compiled = await bundle()
    bridge = await startBridge({ maxRequestBytes: 1048576 })
    outcome.bundleSha256 = hash(compiled)
    outcome.sources = sourceReceipts
    const steps = initialOnly ? sequence(h).slice(0, 1) : sequence(h),
      plans = steps.map((s) => plan(s.history)),
      fonts = [
        ...new Map(
          plans
            .flatMap((p) => fontsFor(p))
            .map((f) => [f.family + `/` + f.weight, f])
        ).values(),
      ]
    outcome.inputs = {
      fixtureSha256: hash(fixture(plans[0])),
      hostCssSha256: hash(hostCss),
      fonts: fonts.map(({ base64, ...f }) => {
        void base64
        return f
      }),
    }
    return await histories.run(historySignal(), async (page, check) => {
      const listener = (e: Error) => outcome.pageErrors.push(String(e))
      page.on(`pageerror`, listener)
      let sessionToDetach: CDPSession | undefined
      outcome.cdp = { created: 0, detached: 0, errors: [] }
      return withHistoryCleanup(
        async () => {
          const url = bridge!.origin + `/surface-lifecycle`
          await page.route(url, (route) =>
            route.fulfill({
              contentType: `text/html`,
              body: `<!doctype html><html lang="en"><iframe name="live"></iframe><iframe name="clean"></iframe>`,
            })
          )
          await page.goto(url)
          await page.evaluate(
            ({ html }) => {
              for (const name of [`live`, `clean`]) {
                const el = document.querySelector(
                  `iframe[name="${name}"]`
                ) as HTMLIFrameElement
                el.srcdoc =
                  `<!doctype html><html lang="en"><meta charset="utf-8"><style data-base></style><style data-host></style><main data-content>` +
                  (name === `live` ? html : ``) +
                  `</main><div data-ready></div>`
              }
            },
            { html: fixture(plans[0]) }
          )
          const live = page.frame({ name: `live` })!,
            clean = page.frame({ name: `clean` })!
          for (const [name, frame] of [
            [`live`, live],
            [`clean`, clean],
          ] as const) {
            await frame.locator(`[data-ready]`).waitFor({ state: `attached` })
            const receipt = await frame.evaluate(
              async ({ base, host, fonts, control }) => {
                document.querySelector(`[data-base]`)!.textContent = base
                document.querySelector(`[data-host]`)!.textContent = host
                const receipts = []
                for (const font of fonts) {
                  const bytes = Uint8Array.from(atob(font.base64), (c) =>
                    c.charCodeAt(0)
                  )
                  const face = await new FontFace(
                    control === `loader-quoted`
                      ? JSON.stringify(font.family)
                      : control === `loader-wrong-family`
                        ? `__wrong_` + font.family
                        : font.family,
                    bytes,
                    { weight: String(font.weight), style: font.style }
                  ).load()
                  if (
                    !(
                      control === `loader-missing-face` &&
                      font.family === `Work Sans`
                    )
                  )
                    document.fonts.add(face)
                  const sha256 = [
                    ...new Uint8Array(
                      await globalThis.crypto.subtle.digest(`SHA-256`, bytes)
                    ),
                  ]
                    .map((n) => n.toString(16).padStart(2, `0`))
                    .join(``)
                  receipts.push({
                    family: font.family,
                    literalFaceFamily: face.family,
                    weight: Number(face.weight),
                    sha256,
                    loaded: face.status === `loaded`,
                    attached: document.fonts.has(face),
                  })
                }
                await document.fonts.ready
                return receipts
              },
              {
                base,
                control,
                host:
                  name === `live` && plans[0].adapter === `radix`
                    ? hostCss
                    : ``,
                fonts,
              }
            )
            if (
              receipt.some(
                (f, i) =>
                  f.sha256 !== fonts[i].sha256 ||
                  f.family !== fonts[i].family ||
                  f.weight !== fonts[i].weight
              )
            )
              throw new LifecycleReceivingError(`font-premise`, receipt)
            outcome[(name + `Fonts`) as `liveFonts` | `cleanFonts`] = receipt
          }
          Object.assign(outcome, {
            liveRealm: await live.evaluate(() => ({
              documentBrand: Object.prototype.toString.call(document),
              headTag: document.head.tagName,
              location: location.href,
            })),
          })
          await live.addScriptTag({ content: bridge!.bootstrap })
          await live.addScriptTag({ content: compiled })
          await transport(live)
          outcome.initial = await live.evaluate(
            ({ id, existing }) =>
              window.surfaceLifecycle.prepare({ id, existing }),
            {
              id: h.customId ? `theme-preview` : `typography.js`,
              existing: h.document === `existing`,
            }
          )
          const cdp = await page.context().newCDPSession(page)
          sessionToDetach = cdp
          outcome.cdp!.created++
          await cdp.send(`DOM.enable`)
          await cdp.send(`CSS.enable`)
          onInitial(outcome.initial)
          for (const [index, step] of steps.entries()) {
            check()
            outcome.stage = `inject-` + step.phase
            await clean.locator(`[data-content]`).evaluate((node, html) => {
              node.innerHTML = html
            }, cleanHtml(plans[index]))
            await live.evaluate(() => document.fonts.ready)
            await clean.evaluate(() => document.fonts.ready)
            const reference = await clean.evaluate(observeFixture, {
              scope: plans[index].scope,
              clean: true,
            })
            const cleanFonts = await selectedFonts(
              cdp,
              `clean`,
              plans[index],
              fonts,
              reference
            )
            ;(outcome.fontChecks ??= []).push({
              phase: step.phase,
              clean: cleanFonts,
              live: [],
            })
            if (cleanFonts.some((s) => !healthyCleanSelection(s)))
              throw new LifecycleReceivingError(`font-selection-premise`, {
                phase: step.phase,
                cleanFonts,
              })
            const raw = await live.evaluate(
              (arg) => window.surfaceLifecycle.apply(arg),
              {
                phase: step.phase,
                options: input(step.history),
                stylesheet: h.defaultStyles
                  ? undefined
                  : { adapter: h.adapter, scope: h.scope },
                customId: h.customId,
              }
            )
            await transport(live)
            outcome.rawPhases.push(raw)
            if (`productError` in raw) {
              const frame: FailedFrame = { ...raw, server: false }
              outcome.frames.push(frame)
              onPhase(frame)
              outcome.ok = true
              return outcome
            }
            if (control === `before-B-sensor` && step.phase === `B`)
              throw new LifecycleReceivingError(`sensor-B-control`, { control })
            const actual = await live.evaluate(observeFixture, {
              scope: plans[index].scope,
              clean: false,
            })
            const liveFonts = await selectedFonts(
              cdp,
              `live`,
              plans[index],
              fonts,
              actual
            )
            outcome.fontChecks[outcome.fontChecks.length - 1].live = liveFonts
            if (
              actual.targets.length !== plans[index].targets.length ||
              reference.targets.length !== plans[index].targets.length ||
              actual.targets.some(
                (t) => t.firstCount !== 1 || t.lastCount !== 1
              ) ||
              !actual.root?.matches ||
              actual.root.outsideMatches
            )
              throw new LifecycleReceivingError(`fixture-premise`, {
                actual,
                reference,
              })
            const frame = {
              phase: step.phase,
              server: false as const,
              raw,
              actual,
              reference,
              fontSamples: liveFonts,
            }
            outcome.frames.push(frame)
            onPhase(frame)
            if (missingTailPhase(control) === step.phase)
              throw new LifecycleReceivingError(`missing-tail-cut`, { control })
            if (control === `after-A` && step.phase === `A`)
              throw new LifecycleReceivingError(`after-A-control`, { control })
          }
          if (outcome.pageErrors.length)
            throw new LifecycleReceivingError(`page-error`, outcome.pageErrors)
          outcome.ok = true
          return outcome
        },
        async () => {
          page.off(`pageerror`, listener)
          await withHistoryCleanup(
            () =>
              withHistoryCleanup(
                () => page.unroute(bridge!.origin + `/surface-lifecycle`),
                () => page.goto(`about:blank`).then(() => undefined)
              ),
            async () => {
              if (sessionToDetach)
                try {
                  await sessionToDetach.detach()
                  outcome.cdp!.detached++
                } catch (error) {
                  outcome.cdp!.errors.push(errorData(error as RawError))
                  throw new LifecycleReceivingError(
                    `cleanup`,
                    { boundary: `cdp-detach` },
                    error
                  )
                }
            }
          )
        }
      )
    })
  } catch (error) {
    outcome.ok = false
    outcome.errors.push(errorData(error as RawError))
    return outcome
  } finally {
    if (bridge) {
      const stats = bridge.stats()
      const methods: Record<string, number> = {}
      for (const call of stats.calls)
        methods[call.method] = (methods[call.method] ?? 0) + 1
      Object.assign(outcome, {
        bridge: {
          maxRequestBytes: stats.maxRequestBytes,
          runtimePresent: stats.runtimePresent,
          requests: stats.requests.map(
            ({ bytes, ended, overflow, dispatched }) => ({
              bytes,
              ended,
              overflow,
              dispatched,
            })
          ),
          callCount: stats.calls.length,
          methods,
          referenceResults: stats.calls.reduce(
            (counts, call) => {
              if (Array.isArray(call.result) && call.result[0] === `ref`) {
                const kind = String(call.result[2]?.kind)
                counts[kind] = (counts[kind] ?? 0) + 1
              }
              return counts
            },
            {} as Record<string, number>
          ),
          generatedAppendSite: appendSite,
          generatedAppendCalls: stats.calls.filter(
            (call) => call.method === `m` && call.sites[0] === appendSite
          ),
          errors: stats.errors,
          runtimeErrors: stats.runtimeErrors,
          client: lastClient,
        },
        activeSourceSha256:
          sourceReceipts[repo + `/src/typography/typography.ts`]
            ?.receivedSha256,
      })
      try {
        await bridge.close()
      } catch (error) {
        outcome.ok = false
        outcome.errors.push({ message: String(error), stage: `bridge-cleanup` })
      }
    }
    const directory = process.env.LIFECYCLE_RECEIPT_DIR
    if (directory) {
      fs.mkdirSync(directory, { recursive: true })
      const name = crypto.randomUUID()
      writeReceipt(directory, name, {
        ...outcome,
        test: expect.getState().currentTestName,
      })
    }
  }
}
export async function closeLifecycle() {
  await withHistoryCleanup(
    () => histories.close(),
    () => host.close()
  )
}
