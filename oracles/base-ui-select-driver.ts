import { fileURLToPath } from "node:url"
import { createRequire } from "node:module"
import path from "node:path"
import { build } from "vite"
import { launchReceivingBrowser } from "./browser-launch"
import { Typography, verticalProfiles } from "../src/typography/typography"
import { createBaseUIThemeOptions } from "../src/typography/base-ui"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import {
  createBrowserHistory,
  createBrowserHost,
  withHistoryCleanup,
  describeHistoryFailure,
  type HistoryOwner,
} from "./browser-history"
import { historySignal } from "./browser-test-scope"

export type Plan = {
  size: number
  leading: number
  family: `inter` | `work-sans` | `source-serif-4`
  weight: 400 | 700
  profile: `compact` | `regular` | `extended`
  semantic: boolean
  nested: boolean
}
export type Fault = `portal` | `control` | `label` | `list` | `frame`
const browser = createBrowserHost(() => launchReceivingBrowser())
const histories = createBrowserHistory(initialize)
async function initialize(owner: HistoryOwner) {
  const require = createRequire(
    new URL(`../example/package.json`, import.meta.url)
  )
  const bundle = await build({
    configFile: false,
    logLevel: `error`,
    esbuild: { jsxDev: false },
    define: { "process.env.NODE_ENV": JSON.stringify(`production`) },
    resolve: {
      alias: Object.fromEntries(
        [`react`, `react-dom`, `@base-ui/react`].map((n) => [
          n,
          path.dirname(require.resolve(`${n}/package.json`)),
        ])
      ),
    },
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(
          new URL(`./base-ui-select-fixture.tsx`, import.meta.url)
        ),
        formats: [`iife`],
        name: `BaseUISelect`,
      },
    },
  })
  const built = Array.isArray(bundle) ? bundle[0] : bundle
  if (!(`output` in built)) throw Error(`Unexpected watch build`)
  owner.check()
  const b = await browser.get()
  const p = await owner.own(
    await b.newPage({ viewport: { width: 1000, height: 1000 } })
  )
  await p.setContent(
    `<!doctype html><html lang="en"><div id="root"></div><div id="portal-target"></div>`
  )
  await p.evaluate(
    async (sources) => {
      for (const s of sources) {
        const f = await new FontFace(
          s.family,
          `url(data:font/woff2;base64,${s.base64})`,
          { weight: String(s.weight), style: s.style }
        ).load()
        document.fonts.add(f)
      }
      await document.fonts.ready
    },
    codeFontSources().filter((s) =>
      [`inter`, `work-sans`, `source-serif-4`].includes(s.family)
    )
  )
  await p.addScriptTag({
    content: built.output
      .map((o) => (o.type === `chunk` ? o.code : ``))
      .join(`\n`),
  })
  return p
}
export async function renderSelect(h: Plan, fault?: Fault) {
  try {
    return await histories.run(historySignal(), async (p, check) => {
      const errors: string[] = []
      const onError = (e: Error) => errors.push(String(e))
      p.on(`pageerror`, onError)
      try {
        const theme = new Typography(
          {
            baseFontSize: `${h.size}px`,
            baseLineHeight: h.leading,
            headerLineHeight: 1.1,
            scaleRatio: 2,
            bodyWeight: h.weight,
            bodyColor: `rgb(31, 41, 55)`,
            bodyFontFamily: [h.family],
            profile: verticalProfiles[h.profile],
          },
          { fonts: codeAnchors }
        )
        const packet = createBaseUIThemeOptions(theme, {
          className: `select-type`,
        })
        const neighbor = createBaseUIThemeOptions(
          new Typography(
            {
              baseFontSize: `14px`,
              baseLineHeight: 1.5,
              bodyFontFamily: [`inter`],
            },
            { fonts: codeAnchors }
          ),
          { className: `neighbor-type` }
        )
        if (packet.status !== `ready` || neighbor.status !== `ready`)
          throw Error(`Unexpected unverified theme`)
        let reading: unknown
        await withHistoryCleanup(
          async () => {
            reading = await p.evaluate(
              (input) =>
                (
                  window as unknown as {
                    baseUISelectFixture: {
                      mount: (value: unknown) => Promise<unknown>
                    }
                  }
                ).baseUISelectFixture.mount(input),
              {
                packet,
                neighbor,
                semantic: h.semantic,
                nested: h.nested,
                fault,
              }
            )
            check()
          },
          () =>
            p.evaluate(() =>
              (
                window as unknown as {
                  baseUISelectFixture: { clear: () => void }
                }
              ).baseUISelectFixture.clear()
            )
        )
        return { ok: true, errors, reading }
      } finally {
        p.off(`pageerror`, onError)
      }
    })
  } catch (error) {
    return { ok: false, errors: [describeHistoryFailure(error)] }
  }
}
export async function closeSelect() {
  await withHistoryCleanup(
    () => histories.close(),
    () => browser.close()
  )
}
