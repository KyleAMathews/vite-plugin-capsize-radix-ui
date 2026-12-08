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
import { codeFontSources } from "./code-font-inputs"

export interface CodeScene {
  css: string
  mui: Record<string, unknown>
  weight: number
  nativeWeight: number
  depth: number
  reduced: `sup` | `sub`
  paint: boolean
  blockWidth: number
}
export interface CodeReading {
  fontSize: number
  family: string
  weight: number
  style: string
  adjust: string
  advance: number
}
export interface CodeResult {
  ink: Record<string, CodeReading>
  lines: Record<string, number[]>
  paint?: { source: number; target: number; code: number }
  sourceWeight: number
  overflow: Record<
    string,
    {
      width: number
      client: number
      scroll: number
      offset: number
      overflow: string
      fragments: number
      lines: number[]
    }
  >
}
const host = createBrowserHost(() =>
  launchReceivingBrowser(process.env.CODE_BROWSER ?? process.env.ORACLE_BROWSER)
)
const histories = createBrowserHistory(initialize)
async function initialize(owner: HistoryOwner) {
  const require = createRequire(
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
    ].map((name) => [
      name,
      path.dirname(require.resolve(`${name}/package.json`)),
    ])
  )
  const bundle = await build({
    configFile: false,
    esbuild: { jsxDev: false },
    define: { "process.env.NODE_ENV": JSON.stringify(`production`) },
    logLevel: `error`,
    resolve: { alias },
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(new URL(`./code-fixture.tsx`, import.meta.url)),
        formats: [`iife`],
        name: `CodeFixture`,
      },
    },
  })
  const built = Array.isArray(bundle) ? bundle[0] : bundle
  if (!(`output` in built)) throw new Error(`Unexpected watch build`)
  owner.check()
  const browser = await host.get()
  owner.check()
  const p = await owner.own(
    await browser.newPage({
      viewport: { width: 1400, height: 1200 },
      deviceScaleFactor: 1,
    })
  )
  await p.setContent(`<!doctype html><html lang="en"><div id="root"></div>`)
  await p.addStyleTag({
    content: built.output
      .filter((o) => o.type === `asset` && o.fileName.endsWith(`.css`))
      .map((o) => (o.type === `asset` ? String(o.source) : ``))
      .join(`\n`),
  })
  await p.addStyleTag({
    content: `body{margin:0;background:white;color:black} .semantic,.radix,.mui{padding:20px} [data-ink]{white-space:nowrap} [data-paint]{position:fixed;top:0;left:0;background:white;color:black;width:1000px;height:450px;z-index:9999} [data-paint] p{margin:0!important;padding:0!important;text-box:none!important;line-height:400px!important} [data-paint] [data-ink]{display:inline-block;line-height:400px!important}`,
  })
  await p.evaluate(async (sources) => {
    for (const s of sources)
      document.fonts.add(
        await new FontFace(
          s.family,
          `url(data:font/woff2;base64,${s.base64})`,
          { weight: String(s.weight), style: s.style }
        ).load()
      )
    await document.fonts.ready
  }, codeFontSources())
  await p.addScriptTag({
    content: built.output
      .filter((o) => o.type === `chunk`)
      .map((o) => (o.type === `chunk` ? o.code : ``))
      .join(`\n`),
  })
  return p
}
export async function renderCode(
  scenes: CodeScene[],
  signal = historySignal()
) {
  return histories.run(signal, async (p) => {
    const errors: string[] = []
    const onError = (error: Error) => errors.push(String(error))
    p.on(`pageerror`, onError)
    const results: CodeResult[] = []
    try {
      // Histories start with a fresh mount. All declared font/update phases
      // below retain the same component tree inside this history.
      const reset = await p.evaluate(() =>
        (
          window as unknown as {
            codeFixture: { reset: () => { productError: string } | undefined }
          }
        ).codeFixture.reset()
      )
      if (reset && `productError` in reset)
        return { results, errors, error: reset.productError }
      for (const scene of scenes) {
        const r = await p.evaluate(
          (scene) =>
            (
              window as unknown as {
                codeFixture: {
                  render: (
                    s: CodeScene
                  ) => CodeResult | { productError: string }
                }
              }
            ).codeFixture.render(scene),
          scene
        )
        if (`productError` in r)
          return { results, errors, error: r.productError }
        if (scene.paint) {
          const require = createRequire(import.meta.url)
          const { PNG } = require(`pngjs`) as {
            PNG: {
              sync: {
                read: (b: Buffer) => {
                  width: number
                  height: number
                  data: Uint8Array
                }
              }
            }
          }
          const heights: number[] = []
          for (const id of [`paint-source`, `paint-target`, `paint-code`]) {
            const png = PNG.sync.read(
              await p.locator(`[data-ink="${id}"]`).screenshot()
            )
            let top = Infinity,
              bottom = -Infinity
            for (let y = 0; y < png.height; y++)
              for (let x = 0; x < png.width; x++) {
                const i = (y * png.width + x) * 4
                // Mean channel darkness: Linux subpixel antialiasing colors
                // edge pixels, so one channel can stay light on a dark stroke.
                // With grayscale antialiasing (macOS) this equals every
                // channel below 128.
                if (png.data[i] + png.data[i + 1] + png.data[i + 2] < 384) {
                  top = Math.min(top, y)
                  bottom = Math.max(bottom, y)
                }
              }
            heights.push(bottom - top + 1)
          }
          r.paint = { source: heights[0], target: heights[1], code: heights[2] }
        }
        results.push(r)
      }
      return { results, errors }
    } catch (error) {
      // Transport/capture/decoding failures are receiving failures. Keep the
      // completed prefix and page errors without crediting a typography kill.
      throw Object.assign(
        new Error(`Code receiving/setup failed`, { cause: error }),
        {
          partialResults: results,
          productErrors: errors,
        }
      )
    } finally {
      p.off(`pageerror`, onError)
    }
  })
}
export async function closeCodeBrowser() {
  await withHistoryCleanup(
    () => histories.close(),
    () => host.close()
  )
}
