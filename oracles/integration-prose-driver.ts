import { fileURLToPath } from "node:url"
import { launchReceivingBrowser } from "./browser-launch"
import {
  createBrowserHistory,
  createBrowserHost,
  withHistoryCleanup,
  type HistoryOwner,
} from "./browser-history"
import { historySignal } from "./browser-test-scope"
import { build } from "vite"

import { createRequire } from "node:module"
import path from "node:path"
import { Typography } from "../src/typography/typography"
import { createMuiThemeOptions } from "../src/typography/mui"
import { createRadixThemeOptions } from "../src/typography/radix"
import { prepareMuiCallback } from "./mui-callback-preflight"
import { fontSources } from "./font-fixtures"
import {
  prosePhases,
  proseProps,
  type ProsePlan,
  type ProseResult,
} from "./integration-prose-plan"
let fixture: ReturnType<typeof buildFixture> | undefined
async function buildFixture() {
  const nativeRequire = createRequire(
    new URL(`../example/package.json`, import.meta.url)
  )
  const bundle = await build({
    configFile: false,
    logLevel: `error`,
    esbuild: { jsxDev: false },
    define: { "process.env.NODE_ENV": JSON.stringify(`production`) },
    resolve: {
      alias: Object.fromEntries(
        [
          `react`,
          `react-dom`,
          `@radix-ui/themes`,
          `@mui/material`,
          `@emotion/react`,
          `@emotion/styled`,
        ].map((n) => [
          n,
          path.dirname(nativeRequire.resolve(`${n}/package.json`)),
        ])
      ),
    },
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(
          new URL(`./integration-prose-fixture.tsx`, import.meta.url)
        ),
        formats: [`iife`],
        name: `ProseFixture`,
      },
    },
  })
  const built = Array.isArray(bundle) ? bundle[0] : bundle
  if (!(`output` in built)) throw new Error(`Unexpected watch build`)
  return {
    css: built.output
      .filter((o) => o.type === `asset` && o.fileName.endsWith(`.css`))
      .map((o) => (o.type === `asset` ? String(o.source) : ``))
      .join(`\n`),
    script: built.output
      .filter((o) => o.type === `chunk`)
      .map((o) => (o.type === `chunk` ? o.code : ``))
      .join(`\n`),
  }
}
const host = createBrowserHost(() => launchReceivingBrowser())
const histories = createBrowserHistory(initialize, { reuse: false })
async function initialize(owner: HistoryOwner) {
  if (!fixture) fixture = buildFixture()
  const built = await fixture
  owner.check()
  const browser = await host.get()
  owner.check()
  const p = await owner.own(
    await browser.newPage({ viewport: { width: 1000, height: 1200 } })
  )
  p.setDefaultTimeout(30000)
  await p.setContent(`<!doctype html><html lang="en"><div id="root"></div>`)
  await p.addStyleTag({ content: built.css })
  await p.evaluate(async (sources) => {
    for (const s of sources)
      document.fonts.add(
        await new FontFace(
          s.family,
          `url(data:font/woff2;base64,${s.base64})`,
          { weight: String(s.weight) }
        ).load()
      )
    await document.fonts.ready
  }, fontSources())
  await p.addScriptTag({ content: built.script })
  return p
}

const layouts = new Map<string, ProseResult>()
function compileProseScenes(h: ProsePlan) {
  const scenes = prosePhases(h).map((current, i) => {
    const t = new Typography({
      baseFontSize: `${current.base}px`,
      scaleRatio: current.ratio,
      baseLineHeight: current.leading,
      headerLineHeight: current.heading,
      bodyFontFamily: [current.font],
      headerFontFamily: [current.headingFont],
      bodyWeight: 400,
      headerWeight: 400,
      blockMarginBottom: current.gap,
      profile: {
        above: current.above,
        below: current.below,
        bleed: current.bleed,
      },
    })
    const r = createRadixThemeOptions(t, {
        className: `managed-radix`,
        density: current.density,
      }),
      m = createMuiThemeOptions(t, {
        className: `managed-mui`,
        density: current.density,
      })
    if (r.status !== `ready` || m.status !== `ready`)
      throw new Error(`Unexpected unverified numeric theme`)
    return {
      initial: h,
      h: current,
      width: [519, 520, 521, 599, 600, 601, 519][i],
      // The adapter's own stylesheet, as an MUI app loads it.
      css: `${r.css}\n${m.css}`,
      radix: r.rootProps,
      mui: prepareMuiCallback(m.options, [
        {},
        { sx: { mt: 8, mb: 9 } },
        proseProps(current, `mui`, h),
      ]),
    }
  })

  return scenes
}
export async function renderProse(
  h: ProsePlan,
  signal = historySignal()
): Promise<ProseResult> {
  signal?.throwIfAborted()
  let scenes: ReturnType<typeof compileProseScenes>
  try {
    scenes = compileProseScenes(h)
  } catch (error) {
    return { ok: false, error: String(error), errors: [], phases: [] }
  }
  const key = JSON.stringify(scenes),
    known = layouts.get(key)
  if (known) return known
  return histories.run(signal, async (p, check) => {
    const errors: string[] = [],
      onError = (e: Error) => errors.push(String(e))
    try {
      // A fresh browser context isolates font caches between histories. Keep all
      // seven live updates in one page, including native font-relative requests.
      p.on(`pageerror`, onError)
      const phases: ProseResult[`phases`] = []
      for (const scene of scenes) {
        await p.setViewportSize({ width: scene.width, height: 1200 })
        phases.push(
          await p.evaluate(
            (scene) =>
              (
                window as unknown as {
                  proseFixture: {
                    mount: (scene: unknown) => ProseResult[`phases`][number]
                  }
                }
              ).proseFixture.mount(scene),
            scene
          )
        )
      }
      const result = { ok: true, errors, phases }
      check()
      if (!errors.length) layouts.set(key, result)
      return result
    } catch (error) {
      return { ok: false, error: String(error), errors, phases: [] }
    } finally {
      if (p) {
        try {
          await p.evaluate(() =>
            (
              window as unknown as { proseFixture: { clear: () => void } }
            ).proseFixture.clear()
          )
        } catch (error) {
          errors.push(`Fixture clear failed: ${String(error)}`)
        } finally {
          p.off(`pageerror`, onError)
        }
      }
    }
  })
}

export async function closeProseBrowser() {
  try {
    await withHistoryCleanup(
      () => histories.close(),
      () => host.close()
    )
  } finally {
    fixture = undefined
    layouts.clear()
  }
}
