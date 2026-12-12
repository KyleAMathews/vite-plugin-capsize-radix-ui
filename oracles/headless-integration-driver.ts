import { canvasInkIsOutline } from "./platform-text"
import type { LibraryHost } from "./headless-library-names"
import { fileURLToPath } from "node:url"
import { launchReceivingBrowser } from "./browser-launch"
import { build } from "vite"

import { createRequire } from "node:module"
import path from "node:path"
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
import type { HeadlessPlan } from "./headless-integration-plan"

const browser = createBrowserHost(() => launchReceivingBrowser())
const histories = createBrowserHistory(initialize)
async function initialize(owner: HistoryOwner) {
  const examplePackage = fileURLToPath(
    new URL(`../example/package.json`, import.meta.url)
  )
  const require = createRequire(examplePackage)
  const bundle = await build({
    configFile: false,
    logLevel: `error`,
    esbuild: { jsxDev: false },
    define: { "process.env.NODE_ENV": JSON.stringify(`production`) },
    plugins: [
      {
        // The unstyled libraries live in the example workspace: resolve them
        // as the example app would, honoring their package exports.
        name: `example-workspace-libraries`,
        async resolveId(id, _importer, options) {
          if (
            /^(react-aria-components|@headlessui\/react|@ark-ui\/react)(\/|$)/.test(
              id
            )
          )
            return this.resolve(id, examplePackage, {
              ...options,
              skipSelf: true,
            })
        },
      },
    ],
    resolve: {
      alias: Object.fromEntries(
        [`react`, `react-dom`, `@base-ui/react`].map((name) => [
          name,
          path.dirname(require.resolve(`${name}/package.json`)),
        ])
      ),
    },
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(
          new URL(`./headless-integration-fixture.tsx`, import.meta.url)
        ),
        formats: [`iife`],
        name: `HeadlessIntegration`,
      },
    },
  })
  const built = Array.isArray(bundle) ? bundle[0] : bundle
  if (!(`output` in built)) throw new Error(`Unexpected watch build`)
  owner.check()
  const b = await browser.get()
  owner.check()
  const p = await owner.own(
    await b.newPage({ viewport: { width: 1000, height: 1000 } })
  )
  await p.setContent(
    `<!doctype html><html lang="en"><div id="root"></div><div id="portal-host"><div class="type-prose" id="portal-target"></div></div>`
  )
  // Which x-height instrument the fixture trusts (oracles/platform-text.ts).
  await p.evaluate((outline) => {
    ;(window as { __canvasInkIsOutline?: boolean }).__canvasInkIsOutline =
      outline
  }, canvasInkIsOutline())
  // Which engine shapes the page: tracked runs follow its source-shaping
  // policy (advancePolicyFor in oracles/source-text-observation.ts).
  await p.evaluate((engine) => {
    ;(window as { __shapingEngine?: string }).__shapingEngine = engine
  }, p.context().browser()?.browserType().name() ?? `chromium`)
  await p.evaluate(
    async (sources) => {
      for (const s of sources) {
        const face = await new FontFace(
          s.family,
          `url(data:font/woff2;base64,${s.base64})`,
          { weight: String(s.weight), style: s.style }
        ).load()
        document.fonts.add(face)
      }
      await document.fonts.ready
    },
    codeFontSources().filter((s) =>
      [`inter`, `work-sans`, `source-serif-4`, `bodoni-moda`].includes(s.family)
    )
  )
  await p.addScriptTag({
    content: built.output
      .filter((o) => o.type === `chunk`)
      .map((o) => (o.type === `chunk` ? o.code : ``))
      .join(`\n`),
  })
  return p
}
export async function renderHeadlessIntegration(
  host: `semantic` | `base-ui` | LibraryHost,
  h: HeadlessPlan
) {
  return histories.run(historySignal(), async (p, check) => {
    const errors: string[] = []
    const onError = (e: Error) => errors.push(String(e))
    p.on(`pageerror`, onError)
    try {
      const phases: object[] = []
      await withHistoryCleanup(
        async () => {
          for (let phase = 0; phase < (h.updates ? 2 : 1); phase++) {
            const theme = new Typography(
              {
                baseFontSize: `${h.halfSize / 2 + phase / 2}px`,
                scaleRatio: h.ratio,
                baseLineHeight: h.missing ? `normal` : h.leading,
                headerLineHeight: 1.1,
                bodyWeight: h.bodyWeight,
                headerWeight: h.headingWeight,
                bodyColor: h.bodyColor,
                headerColor: h.headingColor,
                bodyFontFamily: [phase && h.swapFonts ? h.heading : h.body],
                headerFontFamily: [phase && h.swapFonts ? h.body : h.heading],
                profile: verticalProfiles[h.profile],
              },
              {
                fonts: codeAnchors,
                ...(h.missing
                  ? {
                      reference: {
                        family: `Inter`,
                        context: `explicit incomplete snapshot`,
                        lineHeights: {},
                      },
                    }
                  : {}),
              }
            )
            const main = h.explicit
              ? createBaseUIThemeOptions(theme, { className: h.className })
              : createBaseUIThemeOptions(theme)
            if (main.status !== `ready`) {
              phases.push(main)
              continue
            }
            const neighbor = createBaseUIThemeOptions(
              new Typography(
                {
                  baseFontSize: `14px`,
                  baseLineHeight: 1.5,
                  headerLineHeight: 1.1,
                  scaleRatio: 2,
                  bodyFontFamily: [`inter`],
                },
                {
                  fonts: codeAnchors,
                  ...(h.missing
                    ? {
                        reference: {
                          family: `Inter`,
                          context: `explicit incomplete snapshot`,
                          lineHeights: {},
                        },
                      }
                    : {}),
                }
              ),
              { className: `type-neighbor` }
            )
            phases.push(
              await p.evaluate(
                (input) =>
                  (
                    window as unknown as {
                      headlessFixture: {
                        mount: (input: unknown) => Promise<object>
                      }
                    }
                  ).headlessFixture.mount(input),
                {
                  host,
                  main,
                  neighbor,
                  nested: createBaseUIThemeOptions(
                    new Typography(
                      {
                        baseFontSize: `${14 + (h.childUpdate ? phase / 2 : 0)}px`,
                        baseLineHeight: 1.5,
                        headerLineHeight: 1.1,
                        scaleRatio: 2,
                        bodyFontFamily: [`inter`],
                      },
                      {
                        fonts: codeAnchors,
                        ...(h.missing
                          ? {
                              reference: {
                                family: `Inter`,
                                context: `explicit incomplete snapshot`,
                                lineHeights: {},
                              },
                            }
                          : {}),
                      }
                    ),
                    { className: `type-nested` }
                  ),
                  anchors: codeAnchors,
                  outerLast: h.outerLast,
                  portalInside: h.portalInside,
                }
              )
            )
            check()
          }
        },
        () =>
          p.evaluate(() =>
            (
              window as unknown as { headlessFixture: { clear: () => void } }
            ).headlessFixture.clear()
          )
      )
      return { ok: true, errors, phases }
    } catch (error) {
      return {
        ok: false,
        errors: [...errors, describeHistoryFailure(error)],
        phases: [],
      }
    } finally {
      p.off(`pageerror`, onError)
    }
  })
}
export async function closeHeadlessIntegration() {
  await withHistoryCleanup(
    () => histories.close(),
    () => browser.close()
  )
}
