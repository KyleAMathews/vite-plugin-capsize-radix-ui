import { canvasInkIsOutline } from "./platform-text"
import { fileURLToPath } from "node:url"
import { launchReceivingBrowser } from "./browser-launch"
import { build } from "vite"

import { createRequire } from "node:module"
import path from "node:path"
import fs from "node:fs"
import ts from "typescript"
import { Typography, verticalProfiles } from "../src/typography/typography"
import { createBaseUIThemeOptions } from "../src/typography/base-ui"
import { createShadcnThemeOptions } from "../src/typography/shadcn"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import {
  createBrowserHistory,
  createBrowserHost,
  withHistoryCleanup,
  describeHistoryFailure,
  type HistoryOwner,
} from "./browser-history"
import { historySignal } from "./browser-test-scope"
import type { UtilityPlan } from "./utility-integration-plan"
import type { LibraryHost } from "./headless-library-names"
import type { UtilityObservation } from "./utility-integration-fixture"

const examplePackage = fileURLToPath(
  new URL(`../example/package.json`, import.meta.url)
)
const require = createRequire(examplePackage)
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
  const { compile } = require(`tailwindcss`) as {
    compile: (
      css: string,
      options: {
        loadStylesheet: (
          id: string,
          base: string
        ) => Promise<{ path: string; base: string; content: string }>
      }
    ) => Promise<{ build: (candidates: string[]) => string }>
  }
  const candidates = new Set<string>()
  for (const name of [
    `../demo/shadcn/button.tsx`,
    `../demo/shadcn/button-variants.ts`,
    `../demo/shadcn/input.tsx`,
    `../demo/shadcn/dialog.tsx`,
    `./utility-integration-fixture.tsx`,
    `./utility-library-hosts.tsx`,
  ]) {
    const filename = fileURLToPath(new URL(name, import.meta.url)),
      source = ts.createSourceFile(
        filename,
        fs.readFileSync(filename, `utf8`),
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX
      )
    const visit = (node: ts.Node) => {
      if (ts.isStringLiteralLike(node))
        for (const word of node.text.split(/\s+/)) candidates.add(word)
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
  const compiled = await compile(
    `@import "tailwindcss/index.css"; @theme {--color-primary:#111;--color-primary-foreground:#fff;--color-background:#fff;--color-input:#aaa;--color-muted-foreground:#555;--color-ring:#444;}`,
    {
      loadStylesheet: async (id, base) => {
        const file = id.startsWith(`.`)
          ? path.resolve(base, id)
          : require.resolve(id)
        return {
          path: file,
          base: path.dirname(file),
          content: fs.readFileSync(file, `utf8`),
        }
      },
    }
  )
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
        [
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
          new URL(`./utility-integration-fixture.tsx`, import.meta.url)
        ),
        formats: [`iife`],
        name: `UtilityIntegration`,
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
  await p.addStyleTag({ content: compiled.build([...candidates]) })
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
      [`inter`, `work-sans`, `source-serif-4`, `bodoni-moda`].includes(s.family)
    )
  )
  for (const chunk of built.output)
    if (chunk.type === `chunk`) await p.addScriptTag({ content: chunk.code })
  return p
}
// Catch only the public factory call. Build/browser/cleanup errors retain the
// independent runtime/setup channel and can never count as a semantic kill.
type ReadyPacket = Extract<
  ReturnType<typeof createShadcnThemeOptions>,
  { status: `ready` }
>
type ScopePacket = ReturnType<typeof createBaseUIThemeOptions>
type FactoryReceipt =
  | {
      scope: string
      kind: `returned`
      status: unknown
      cssType: string
      rootProps: unknown
      portalProps: unknown
      labelProps: unknown
      inputGeometry: unknown
      missingSizes: unknown
    }
  | { scope: string; kind: `threw`; error: string }
function callFactory<T>(scope: string, invoke: () => T) {
  let packet: T
  try {
    packet = invoke()
  } catch (error) {
    return {
      receipt: {
        scope,
        kind: `threw`,
        error: describeHistoryFailure(error),
      } as FactoryReceipt,
    }
  }
  const value = packet as Record<string, unknown> | null | undefined
  return {
    packet,
    receipt: {
      scope,
      kind: `returned`,
      status: value?.status,
      cssType: typeof value?.css,
      rootProps: value?.rootProps,
      portalProps: value?.portalProps,
      labelProps: value?.labelProps,
      inputGeometry: value?.nativeInputGeometry,
      missingSizes: value?.missingSizes,
    } as FactoryReceipt,
  }
}
// Transportability is not a verdict: unusable packets are observed but cannot
// mount. The scope-readiness check judges the captured public return shape.
function canMount(packet: unknown): packet is ReadyPacket & ScopePacket {
  const p = packet as ReadyPacket | null | undefined
  return (
    p?.status === `ready` &&
    typeof p.css === `string` &&
    !!p.rootProps &&
    typeof p.rootProps === `object` &&
    !!p.portalProps &&
    typeof p.portalProps === `object` &&
    !!p.labelProps &&
    typeof p.labelProps === `object`
  )
}
type UtilityPhase = {
  factories: FactoryReceipt[]
  result:
    | UtilityObservation
    | { status: `unverified`; missingSizes: unknown }
    | null
}
export async function renderUtilityIntegration(
  host: `semantic` | `shadcn` | LibraryHost,
  h: UtilityPlan
) {
  return histories.run(historySignal(), async (p, check) => {
    const errors: string[] = []
    const onError = (e: Error) => errors.push(String(e))
    p.on(`pageerror`, onError)
    const phases: UtilityPhase[] = []
    try {
      await p.setViewportSize({ width: h.width, height: 1000 })
      await withHistoryCleanup(
        async () => {
          for (let phase = 0; phase < (h.updates ? 2 : 1); phase++) {
            const size = h.halfSize / 2 + phase / 2
            const theme = new Typography(
              {
                baseFontSize: `${size}px`,
                baseLineHeight:
                  h.reference === `missing` || h.reference === `native`
                    ? `normal`
                    : h.leading,
                headerLineHeight: h.reference === `header` ? `normal` : 1.1,
                scaleRatio: h.ratio,
                bodyFontFamily: [phase ? h.heading : h.body],
                headerFontFamily: [phase ? h.body : h.heading],
                bodyColor: h.bodyColor,
                headerColor: h.headingColor,
                bodyWeight: h.bodyWeight,
                headerWeight: h.headingWeight,
                profile: verticalProfiles[h.profile],
              },
              {
                fonts: codeAnchors,
                ...(h.reference === `native`
                  ? {
                      reference: {
                        family: `inter`,
                        context: `controlled partial reference`,
                        lineHeights: Object.fromEntries(
                          new Typography({
                            baseFontSize: `${size}px`,
                            baseLineHeight: `normal`,
                            headerLineHeight: 1.1,
                            scaleRatio: h.ratio,
                          })
                            .getReferenceSizes()
                            .map((s) => [String(s), s * 1.25])
                        ),
                      },
                    }
                  : h.reference !== `numeric`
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
            const factories: FactoryReceipt[] = []
            const mainCall = callFactory(`main`, () =>
              h.explicit
                ? createShadcnThemeOptions(theme, {
                    className: `type-main`,
                    density: h.density,
                  })
                : createShadcnThemeOptions(theme)
            )
            factories.push(mainCall.receipt)
            const main = mainCall.packet
            if (!canMount(main)) {
              phases.push({
                factories,
                result:
                  main?.status === `unverified`
                    ? { status: `unverified`, missingSizes: main.missingSizes }
                    : null,
              })
              continue
            }
            const childTheme = new Typography(
              {
                baseFontSize: `14px`,
                baseLineHeight: 1.5,
                headerLineHeight: 1.1,
                bodyFontFamily: [`inter`],
                headerFontFamily: [`inter`],
                scaleRatio: 2,
                bodyWeight: 400,
                headerWeight: 700,
              },
              { fonts: codeAnchors }
            )
            const child = (scope: string) => {
              const call = callFactory(scope, () =>
                createShadcnThemeOptions(childTheme, {
                  className: `type-${scope}`,
                  density: 1,
                })
              )
              factories.push(call.receipt)
              return call.packet
            }
            const neighbor = child(`neighbor`),
              nested = child(`nested`)
            const foreignCall = callFactory(`foreign`, () =>
              createBaseUIThemeOptions(childTheme, {
                className: `type-foreign`,
              })
            )
            factories.push(foreignCall.receipt)
            const foreign = foreignCall.packet
            if (
              !canMount(neighbor) ||
              !canMount(nested) ||
              !canMount(foreign)
            ) {
              phases.push({ factories, result: null })
              continue
            }
            phases.push({
              factories,
              result: await p.evaluate(
                (input) =>
                  (
                    window as unknown as {
                      utilityFixture: {
                        mount: (input: unknown) => Promise<UtilityObservation>
                      }
                    }
                  ).utilityFixture.mount(input),
                {
                  host,
                  main,
                  neighbor,
                  nested,
                  foreign,
                  h,
                  anchors: codeAnchors,
                }
              ),
            })
            check()
          }
        },
        () =>
          p.evaluate(() =>
            (
              window as unknown as { utilityFixture: { clear: () => void } }
            ).utilityFixture.clear()
          )
      )
      return { ok: true, errors, phases }
    } catch (error) {
      return {
        ok: false,
        errors: [...errors, describeHistoryFailure(error)],
        phases,
      }
    } finally {
      p.off(`pageerror`, onError)
    }
  })
}
export async function closeUtilityIntegration() {
  await withHistoryCleanup(
    () => histories.close(),
    () => browser.close()
  )
}
export type UtilityOutcome = Awaited<
  ReturnType<typeof renderUtilityIntegration>
>
