import { fileURLToPath } from "node:url"
import { launchReceivingBrowser } from "./browser-launch"
import { build } from "vite"

import path from "node:path"
import { createRequire } from "node:module"
import {
  createBrowserHistory,
  createBrowserHost,
  withHistoryCleanup,
  type HistoryOwner,
} from "./browser-history"
import { historySignal } from "./browser-test-scope"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import type { BridgePlan } from "./demo-mui-reference-fixture"
const browser = createBrowserHost(() => launchReceivingBrowser())
const histories = createBrowserHistory(initialize)
async function initialize(owner: HistoryOwner) {
  const dependencyRoot = fileURLToPath(
    new URL(`../example/node_modules/`, import.meta.url)
  )
  const require = createRequire(
    new URL(`../example/package.json`, import.meta.url)
  )
  const bundle = await build({
    configFile: false,
    logLevel: `error`,
    esbuild: { jsxDev: false },
    define: { "process.env.NODE_ENV": JSON.stringify(`production`) },
    resolve: {
      alias: {
        "radix-ui/internal": require.resolve(`radix-ui/internal`),
        ...Object.fromEntries(
          [
            `react`,
            `react-dom`,
            `@mui/material`,
            `@radix-ui/themes`,
            `@emotion/react`,
            `@emotion/styled`,
            `@base-ui/react`,
            `class-variance-authority`,
            `clsx`,
            `tailwind-merge`,
            `lucide-react`,
            `radix-ui`,
          ].map((name) => [name, path.join(dependencyRoot, name)])
        ),
      },
    },
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(
          new URL(`./demo-mui-reference-fixture.tsx`, import.meta.url)
        ),
        formats: [`iife`],
        name: `DemoMuiReference`,
      },
    },
  })
  const result = Array.isArray(bundle) ? bundle[0] : bundle
  if (!(`output` in result)) throw Error(`Unexpected watcher`)
  owner.check()
  const host = await browser.get()
  owner.check()
  const page = await owner.own(await host.newPage())
  await page.setContent(`<!doctype html><html lang="en"><div id="root"></div>`)
  await page.evaluate(
    async (fonts) => {
      for (const f of fonts)
        document.fonts.add(
          await new FontFace(
            f.family,
            `url(data:font/woff2;base64,${f.base64})`,
            { weight: String(f.weight), style: f.style }
          ).load()
        )
      await document.fonts.ready
    },
    codeFontSources().filter((f) =>
      [
        `inter`,
        `literata`,
        `work-sans`,
        `source-serif-4`,
        `bodoni-moda`,
        `source-code-pro`,
      ].includes(f.family)
    )
  )
  for (const chunk of result.output)
    if (chunk.type === `chunk`) await page.addScriptTag({ content: chunk.code })
  return page
}
export async function renderMuiBridge(h: BridgePlan) {
  return histories.run(historySignal(), async (page, check) => {
    const errors: string[] = []
    const listener = (error: Error) => errors.push(String(error))
    page.on(`pageerror`, listener)
    try {
      return await withHistoryCleanup(
        async () => {
          const phases = await page.evaluate(
            (args) => window.demoMuiBridge.mount(args),
            { h, anchors: codeAnchors }
          )
          check()
          return { phases, errors }
        },
        () => page.evaluate(() => window.demoMuiBridge.clear())
      )
    } finally {
      page.off(`pageerror`, listener)
    }
  })
}
export async function closeMuiBridge() {
  await withHistoryCleanup(
    () => histories.close(),
    () => browser.close()
  )
}
