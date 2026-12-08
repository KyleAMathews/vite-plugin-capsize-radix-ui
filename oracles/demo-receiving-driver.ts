import { fileURLToPath } from "node:url"
import { launchReceivingBrowser } from "./browser-launch"
import { build } from "vite"
import { renderDemoMarkup } from "./demo-receiving-markup"

import { createRequire } from "node:module"
import fs from "node:fs"
import path from "node:path"
import { tailwindPreview } from "../demo/tailwind-preview"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import {
  createBrowserHistory,
  createBrowserHost,
  withHistoryCleanup,
  type HistoryOwner,
} from "./browser-history"
import { historySignal } from "./browser-test-scope"
import type { DemoPlan, DemoObservation } from "./demo-receiving-fixture"
const require = createRequire(
  new URL(`../example/package.json`, import.meta.url)
)
const browser = createBrowserHost(() => launchReceivingBrowser())
const histories = createBrowserHistory(initialize)
function packageRoot(name: string) {
  let directory = path.dirname(require.resolve(name))
  while (
    !fs.existsSync(path.join(directory, `package.json`)) ||
    JSON.parse(fs.readFileSync(path.join(directory, `package.json`), `utf8`))
      .name !== name
  ) {
    const parent = path.dirname(directory)
    if (parent === directory) throw Error(`Cannot locate package root: ${name}`)
    directory = parent
  }
  return directory
}

async function initialize(owner: HistoryOwner) {
  const bundle = await build({
    configFile: false,
    plugins: [tailwindPreview()],
    logLevel: `error`,
    esbuild: { jsxDev: false },
    define: { "process.env.NODE_ENV": JSON.stringify(`production`) },
    resolve: {
      alias: Object.fromEntries(
        [
          `@base-ui/react`,
          `react`,
          `react-dom`,
          `radix-ui`,
          `class-variance-authority`,
          `clsx`,
          `tailwind-merge`,
          `lucide-react`,
        ].map((name) => [name, packageRoot(name)])
      ),
    },
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(
          new URL(`./demo-receiving-fixture.tsx`, import.meta.url)
        ),
        formats: [`iife`],
        name: `DemoReceiving`,
      },
    },
  })
  const built = Array.isArray(bundle) ? bundle[0] : bundle
  if (!(`output` in built)) throw Error(`Unexpected watch build`)
  owner.check()
  const b = await browser.get()
  owner.check()
  const p = await owner.own(
    await b.newPage({ viewport: { width: 1000, height: 1000 } })
  )
  await p.setContent(`<!doctype html><html lang="en"><div id="root"></div>`)
  await p.evaluate(
    async (sources) => {
      for (const s of sources)
        document.fonts.add(
          await new FontFace(
            s.family,
            `url(data:font/woff2;base64,${s.base64})`,
            { weight: String(s.weight), style: s.style }
          ).load()
        )
      await document.fonts.ready
    },
    codeFontSources().filter((s) =>
      [
        `inter`,
        `josefin-sans`,
        `source-serif-4`,
        `work-sans`,
        `source-code-pro`,
      ].includes(s.family)
    )
  )
  for (const chunk of built.output)
    if (chunk.type === `chunk`) await p.addScriptTag({ content: chunk.code })
    else if (chunk.fileName.endsWith(`.css`))
      await p.addStyleTag({ content: String(chunk.source) })
  return p
}

export async function renderDemo(h: DemoPlan) {
  return histories.run(historySignal(), async (p, check) => {
    const errors: string[] = []
    const onError = (e: Error) => errors.push(String(e))
    p.on(`pageerror`, onError)
    try {
      return await withHistoryCleanup(
        async () => {
          const phases = await p.evaluate(
            (input) =>
              (
                window as unknown as {
                  demoReceiving: {
                    mount: (input: unknown) => Promise<DemoObservation>
                  }
                }
              ).demoReceiving.mount(input),
            { h, anchors: codeAnchors }
          )
          check()
          const serverPhases = await p.evaluate(
            (input) =>
              (
                window as unknown as {
                  demoReceiving: {
                    receive: (input: unknown) => Promise<DemoObservation>
                  }
                }
              ).demoReceiving.receive(input),
            { h, html: renderDemoMarkup(h), anchors: codeAnchors }
          )
          check()
          return { phases, serverPhases, errors }
        },
        () =>
          p.evaluate(() =>
            (
              window as unknown as { demoReceiving: { clear: () => void } }
            ).demoReceiving.clear()
          )
      )
    } finally {
      p.off(`pageerror`, onError)
    }
  })
}
export async function closeDemo() {
  await withHistoryCleanup(
    () => histories.close(),
    () => browser.close()
  )
}
