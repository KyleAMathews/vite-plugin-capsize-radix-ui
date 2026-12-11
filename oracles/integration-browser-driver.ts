import { canvasInkIsOutline } from "./platform-text"
import { createHash } from "node:crypto"
import { launchReceivingBrowser } from "./browser-launch"
import {
  createBrowserHistory,
  createBrowserHost,
  withHistoryCleanup,
  describeHistoryFailure,
  type HistoryOwner,
} from "./browser-history"
import { historySignal } from "./browser-test-scope"
import { build } from "vite"

import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath } from "node:url"
import {
  compileIntegration,
  referenceRequests,
  type CompiledThemes,
} from "./integration-compiler"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import { integrationPackages } from "./integration-compiler-registry"
import type { IntegrationPlan } from "./integration-fixture"
const host = createBrowserHost(() => launchReceivingBrowser())
const histories = createBrowserHistory(initialize)
export async function initialize(owner: HistoryOwner) {
  const require = createRequire(
    new URL(`../example/package.json`, import.meta.url)
  )
  const aliases = Object.fromEntries(
    integrationPackages.map((name) => [
      name,
      path.dirname(require.resolve(`${name}/package.json`)),
    ])
  )
  // Match the CacheProvider implementation rather than relying on hoisting.
  aliases[`@emotion/cache`] = path.dirname(
    createRequire(require.resolve(`@emotion/react/package.json`)).resolve(
      `@emotion/cache/package.json`
    )
  )
  const bundle = await build({
    configFile: false,
    esbuild: { jsxDev: false },
    define: { "process.env.NODE_ENV": JSON.stringify(`production`) },
    logLevel: `error`,
    resolve: { alias: aliases },
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(
          new URL(`./integration-fixture.tsx`, import.meta.url)
        ),
        formats: [`iife`],
        name: `IntegrationFixture`,
      },
    },
  })
  const built = Array.isArray(bundle) ? bundle[0] : bundle
  if (!(`output` in built)) throw new Error(`Unexpected watch build`)
  const output = built.output
  owner.check()
  const browser = await host.get()
  owner.check()
  const p = await owner.own(
    await browser.newPage({ viewport: { width: 1000, height: 1200 } })
  )
  const startupErrors: string[] = []
  p.on(`pageerror`, (error) => startupErrors.push(String(error)))
  await p.setContent(`<!doctype html><html lang="en"><div id="root"></div>`)
  // Which x-height instrument the fixture trusts (oracles/platform-text.ts).
  await p.evaluate((outline) => {
    ;(window as { __canvasInkIsOutline?: boolean }).__canvasInkIsOutline =
      outline
  }, canvasInkIsOutline())
  // Which engine shapes the page: tracked runs follow its source-shaping
  // policy (advancePolicyFor in oracles/source-text-observation.ts).
  await p.evaluate(
    (engine) => {
      ;(window as { __shapingEngine?: string }).__shapingEngine = engine
    },
    p.context().browser()?.browserType().name() ?? `chromium`
  )
  await p.addStyleTag({
    content: output
      .filter((o) => o.type === `asset` && o.fileName.endsWith(`.css`))
      .map((o) => (o.type === `asset` ? String(o.source) : ``))
      .join(`\n`),
  })
  await p.addStyleTag({
    content: `html,body{margin:0} section{display:block} [data-role="body"],[data-role="heading"]{white-space:nowrap} [data-layout] > div{height:20px} [data-portal] {position:fixed!important;top:0!important;left:0!important;transform:none!important} [data-portal] *{animation:none!important;transition:none!important}`,
  })
  await p.evaluate(async (sources) => {
    for (const s of sources) {
      const face = await new FontFace(
        s.family,
        `url(data:font/woff2;base64,${s.base64})`,
        { weight: String(s.weight), style: s.style }
      ).load()
      document.fonts.add(face)
    }
    await document.fonts.ready
  }, codeFontSources())
  await p.evaluate((anchors) => {
    ;(window as unknown as { __oracleAnchors: unknown }).__oracleAnchors =
      anchors
  }, codeAnchors)
  await p.addScriptTag({
    content: output
      .filter((o) => o.type === `chunk`)
      .map((o) => (o.type === `chunk` ? o.code : ``))
      .join(`\n`),
  })
  if (startupErrors.length) throw new Error(startupErrors.join(`; `))
  return p
}
// Factories run afresh on every history, inside the instrumented graph. Only
// the immutable browser collaborator is memoized, by the FULL compiled history
// (CSS, native config, scope, reference inputs, viewport and update order).
// A mutation that changes any handoff data therefore receives a fresh mount.
// Each cached receiving witness includes the entire live update/portal history.
const layouts = new Map<string, unknown[]>()
const references = new Map<string, Record<string, number>>()
export async function renderIntegration(
  h: IntegrationPlan,
  signal = historySignal()
) {
  return histories.run(signal, async (p, check) => {
    const errors: string[] = []
    const onError = (error: Error) => errors.push(String(error))
    p.on(`pageerror`, onError)
    try {
      const prepared: Array<{
        phase: number
        reference: Record<string, number>
        h: IntegrationPlan
        themes: CompiledThemes
        provider: {
          mode: IntegrationPlan[`referenceMode`]
          requests: number[]
          requiredSizes: number[]
          measurement: `none` | `raw-inter`
        }
      }> = []
      for (let phase = 0; phase <= h.updates; phase++) {
        const current = { ...h, base: h.base + (phase ? 0.5 : 0) }
        const requiredSizes = current.normal ? referenceRequests(current) : []
        const requests =
          current.normal && current.referenceMode === `custom-complete`
            ? requiredSizes
            : []
        const referenceKey = JSON.stringify(requests)
        let reference: Record<string, number> = {}
        let measurement: `none` | `raw-inter` = `none`
        if (current.normal && current.referenceMode === `custom-complete`) {
          const known = references.get(referenceKey)
          measurement = `raw-inter`
          reference =
            known ??
            (await p.evaluate(
              (sizes) =>
                (
                  window as unknown as {
                    integrationFixture: {
                      reference: (
                        sizes: number[]
                      ) => Promise<Record<string, number>>
                    }
                  }
                ).integrationFixture.reference(sizes),
              requests
            ))
          check()
          references.set(referenceKey, reference)
        }
        prepared.push({
          phase,
          reference,
          h: current,
          themes: compileIntegration(current, reference),
          provider: {
            mode: current.referenceMode,
            requests,
            requiredSizes,
            measurement,
          },
        })
      }
      // Hash the entire handoff, retaining the same cache identity without
      // retaining megabytes of repeated serialized CSS for every history.
      const key = createHash(`sha256`)
        .update(JSON.stringify(prepared))
        .digest(`hex`)
      const known = layouts.get(key)
      if (known) return { ok: true, results: known, errors }
      await p.setViewportSize({ width: h.width, height: 1200 })
      const results: unknown[] = []
      await withHistoryCleanup(
        async () => {
          for (const input of prepared) {
            const observed = await p.evaluate(
              (input) =>
                (
                  window as unknown as {
                    integrationFixture: {
                      mount: (input: {
                        h: IntegrationPlan
                        themes: CompiledThemes
                      }) => Promise<object>
                    }
                  }
                ).integrationFixture.mount(input),
              input
            )
            results.push({
              phase: input.phase,
              reference: input.reference,
              provider: input.provider,
              ...observed,
            })
          }
        },
        async () => {
          await p.evaluate(() =>
            (
              window as unknown as { integrationFixture: { clear: () => void } }
            ).integrationFixture.clear()
          )
        }
      )
      check()
      if (!errors.length) layouts.set(key, results)
      return { ok: true, results, errors }
    } catch (error) {
      return { ok: false, error: describeHistoryFailure(error), errors }
    } finally {
      p.off(`pageerror`, onError)
    }
  })
}
export async function closeIntegrationBrowser() {
  try {
    await withHistoryCleanup(
      () => histories.close(),
      () => host.close()
    )
  } finally {
    layouts.clear()
    references.clear()
  }
}
