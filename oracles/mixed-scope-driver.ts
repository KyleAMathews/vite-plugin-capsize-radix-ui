import { fileURLToPath } from "node:url"
import { launchReceivingBrowser } from "./browser-launch"
import { build } from "vite"

import { createRequire } from "node:module"
import path from "node:path"
import fs from "node:fs"
import { Typography, verticalProfiles } from "../src/typography/typography"
import { createBaseUIThemeOptions } from "../src/typography/base-ui"
import { createRadixThemeOptions } from "../src/typography/radix"
import { createMuiThemeOptions } from "../src/typography/mui"
import { createShadcnThemeOptions } from "../src/typography/shadcn"
import { prepareMuiCallback } from "./mui-callback-preflight"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import {
  createBrowserHistory,
  createBrowserHost,
  withHistoryCleanup,
  describeHistoryFailure,
  type HistoryOwner,
} from "./browser-history"
import { historySignal } from "./browser-test-scope"
import { scopeInputs, type ScopeHost, type ScopePlan } from "./mixed-scope-plan"
import type { ScopePacket, ScopeOutcome } from "./mixed-scope-fixture"
const require = createRequire(
  new URL(`../example/package.json`, import.meta.url)
)
function packageRoot(name: string) {
  let p = path.dirname(require.resolve(name))
  while (
    !fs.existsSync(path.join(p, `package.json`)) ||
    JSON.parse(fs.readFileSync(path.join(p, `package.json`), `utf8`)).name !==
      name
  ) {
    const parent = path.dirname(p)
    if (parent === p) throw Error(`Cannot locate ${name}`)
    p = parent
  }
  return p
}
const browser = createBrowserHost(() => launchReceivingBrowser())
const histories = createBrowserHistory(initialize)
async function initialize(owner: HistoryOwner) {
  const bundle = await build({
    configFile: false,
    logLevel: `error`,
    esbuild: { jsxDev: false },
    define: { "process.env.NODE_ENV": JSON.stringify(`production`) },
    resolve: {
      alias: {
        [`radix-ui/internal`]: require.resolve(`radix-ui/internal`),
        ...Object.fromEntries(
          [
            `react`,
            `react-dom`,
            `@base-ui/react`,
            `@radix-ui/themes`,
            `@mui/material`,
            `@emotion/react`,
            `@emotion/styled`,
            `radix-ui`,
            `class-variance-authority`,
            `clsx`,
            `tailwind-merge`,
          ].map((n) => [n, packageRoot(n)])
        ),
      },
    },
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(
          new URL(`./mixed-scope-fixture.tsx`, import.meta.url)
        ),
        formats: [`iife`],
        name: `MixedScope`,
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
  await p.setContent(
    `<!doctype html><html lang="en"><div id="root"></div><div id="portal-root"></div><div id="portal-host"></div>`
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
      [`inter`, `work-sans`, `josefin-sans`].includes(s.family)
    )
  )
  for (const o of built.output)
    if (o.type === `asset` && o.fileName.endsWith(`.css`))
      await p.addStyleTag({
        content:
          typeof o.source === `string`
            ? o.source
            : Buffer.from(o.source).toString(),
      })
  await p.addScriptTag({
    content: built.output
      .filter((o) => o.type === `chunk`)
      .map((o) => (o.type === `chunk` ? o.code : ``))
      .join(`\n`),
  })
  return p
}
function packet(
  host: ScopeHost,
  area: `outer` | `inner` | `neighbor`,
  phase: number
): ScopePacket {
  const s = scopeInputs(area, phase),
    className = `scope-${area}`
  const theme = new Typography(
    {
      baseFontSize: `${s.size}px`,
      baseLineHeight: s.leading,
      headerLineHeight: 1.1,
      scaleRatio: 2,
      bodyFontFamily: [s.family],
      headerFontFamily: [s.family],
      bodyColor: s.color,
      headerColor: s.color,
      bodyWeight: s.weight,
      headerWeight: s.weight,
      profile: verticalProfiles[s.profile],
    },
    { fonts: codeAnchors }
  )
  const props = { className, "data-typography-scope": `` }
  if (host === `css`)
    return {
      host,
      css: theme.toString({ scope: `.${className}` }),
      rootProps: props,
      portalProps: props,
    }
  if (host === `mui`) {
    const result = createMuiThemeOptions(theme, { className })
    if (result.status !== `ready`) throw Error(`Unexpected unverified MUI`)
    return {
      host,
      css: result.css,
      rootProps: result.rootProps,
      portalProps: result.portalProps,
      options: prepareMuiCallback(result.options),
    }
  }
  const result =
    host === `radix`
      ? createRadixThemeOptions(theme, { className })
      : host === `base-ui`
        ? createBaseUIThemeOptions(theme, { className })
        : createShadcnThemeOptions(theme, { className })
  if (result.status !== `ready`) throw Error(`Unexpected unverified ${host}`)
  return { host, ...result }
}
export async function renderMixedScope(h: ScopePlan): Promise<ScopeOutcome> {
  // Initialization errors, browser errors and cleanup errors become data too.
  const errors: string[] = [],
    phases: ScopeOutcome[`phases`] = []
  try {
    return await histories.run(historySignal(), async (p, check) => {
      const onError = (e: Error) => errors.push(String(e))
      p.on(`pageerror`, onError)
      try {
        await withHistoryCleanup(
          async () => {
            for (let phase = 0; phase < 6; phase++) {
              const input = {
                outer: packet(h.outer, `outer`, phase),
                inner: packet(h.inner, `inner`, phase),
                neighbor: packet(h.inner, `neighbor`, phase),
                outerLast: h.outerLast,
                popup: h.popup,
                portalInside: h.portalInside,
                ancestor: h.ancestor,
              }
              phases.push(
                await p.evaluate(
                  (input) =>
                    (
                      window as unknown as {
                        mixedScopeFixture: {
                          mount: (
                            input: unknown
                          ) => Promise<ScopeOutcome[`phases`][number]>
                        }
                      }
                    ).mixedScopeFixture.mount(input),
                  input
                )
              )
              check()
            }
          },
          () =>
            p.evaluate(() =>
              (
                window as unknown as {
                  mixedScopeFixture: { clear: () => void }
                }
              ).mixedScopeFixture.clear()
            )
        )
        return { ok: true, errors, phases }
      } finally {
        p.off(`pageerror`, onError)
      }
    })
  } catch (error) {
    return {
      ok: false,
      errors: [...errors, describeHistoryFailure(error)],
      phases,
    }
  }
}
export async function closeMixedScope() {
  await withHistoryCleanup(
    () => histories.close(),
    () => browser.close()
  )
}
