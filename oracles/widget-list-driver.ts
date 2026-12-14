import { fileURLToPath } from "node:url"
import { createRequire } from "node:module"
import path from "node:path"
import fs from "node:fs"
import { build } from "vite"
import { launchReceivingBrowser } from "./browser-launch"
import { Typography, verticalProfiles } from "../src/typography/typography"
import { createMuiThemeOptions } from "../src/typography/mui"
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
import type { WidgetInput, WidgetReading } from "./widget-list-fixture"

export const widgetRoles = [
  [`menu`, `menuitem`],
  [`menubar`, `menuitem`],
  [`listbox`, `option`],
  [`tree`, `treeitem`],
  [`tablist`, `tab`],
  [`radiogroup`, `radio`],
  [`grid`, `row`],
  [`toolbar`, `none`],
] as const
export interface WidgetPlan {
  host: `mui` | `aria`
  /** Index into widgetRoles (aria) — MUI's Menu is role="menu". */
  role: number
  /** Index into themes. */
  theme: number
}
export const themes = [
  { size: 16, leading: 1.5, family: `inter`, profile: `regular` },
  { size: 19, leading: 1.35, family: `work-sans`, profile: `extended` },
] as const
const nestedInputs = {
  size: 14,
  leading: 1.5,
  family: `josefin-sans`,
  profile: `compact`,
} as const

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
      alias: Object.fromEntries(
        [
          `react`,
          `react-dom`,
          `@mui/material`,
          `@emotion/react`,
          `@emotion/styled`,
        ].map((n) => [n, packageRoot(n)])
      ),
    },
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(
          new URL(`./widget-list-fixture.tsx`, import.meta.url)
        ),
        formats: [`iife`],
        name: `WidgetList`,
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
  await p.addScriptTag({
    content: built.output
      .map((o) => (o.type === `chunk` ? o.code : ``))
      .join(`\n`),
  })
  return p
}
export function theme(
  inputs: (typeof themes)[number] | typeof nestedInputs
): Typography {
  return new Typography(
    {
      baseFontSize: `${inputs.size}px`,
      baseLineHeight: inputs.leading,
      headerLineHeight: 1.1,
      scaleRatio: 2,
      bodyFontFamily: [inputs.family],
      headerFontFamily: [inputs.family],
      profile: verticalProfiles[inputs.profile],
    },
    { fonts: codeAnchors }
  )
}
/** The calibration's defect: the widget list takes the prose list rule. */
export function proseListOnWidgets(t: Typography) {
  const json = t.toJSON({ scope: `.scope-outer` }) as Record<
    string,
    Record<string, string>
  >
  const key = Object.keys(json).find(
    (k) =>
      /:where\(ul, ol\)/.test(k) &&
      typeof json[k] === `object` &&
      `list-style-position` in json[k]
  )
  if (!key) throw Error(`prose list rule not found`)
  const body = Object.entries(json[key])
    .filter(([, v]) => typeof v === `string`)
    .map(([k, v]) => `${k}:${v}`)
    .join(`;`)
  return `.scope-outer :is(ul, ol)[data-widget]{${body}}`
}
export async function renderWidgetList(
  h: WidgetPlan,
  inject: (t: Typography) => string = () => ``
): Promise<{ ok: boolean; errors: string[]; reading?: WidgetReading }> {
  const errors: string[] = []
  try {
    return await histories.run(historySignal(), async (p, check) => {
      const onError = (e: Error) => errors.push(String(e))
      p.on(`pageerror`, onError)
      try {
        const t = theme(themes[h.theme]),
          nested = theme(nestedInputs).toString({ scope: `.scope-nested` })
        let input: WidgetInput
        if (h.host === `mui`) {
          const r = createMuiThemeOptions(t, { className: `scope-outer` })
          if (r.status !== `ready`) throw Error(`Unexpected unverified MUI`)
          input = {
            host: `mui`,
            role: `menu`,
            item: `menuitem`,
            css: r.css,
            nestedCss: nested,
            inject: inject(t),
            options: prepareMuiCallback(r.options),
          }
        } else {
          const [role, item] = widgetRoles[h.role]
          input = {
            host: `aria`,
            role,
            item,
            css: t.toString({ scope: `.scope-outer` }),
            nestedCss: nested,
            inject: inject(t),
          }
        }
        let reading: WidgetReading | undefined
        await withHistoryCleanup(
          async () => {
            reading = await p.evaluate(
              (input) =>
                (
                  window as unknown as {
                    widgetListFixture: {
                      mount: (i: unknown) => Promise<WidgetReading>
                    }
                  }
                ).widgetListFixture.mount(input),
              input
            )
            check()
          },
          () =>
            p.evaluate(() =>
              (
                window as unknown as {
                  widgetListFixture: { clear: () => void }
                }
              ).widgetListFixture.clear()
            )
        )
        return { ok: true, errors, reading }
      } finally {
        p.off(`pageerror`, onError)
      }
    })
  } catch (error) {
    return { ok: false, errors: [...errors, describeHistoryFailure(error)] }
  }
}
export async function closeWidgetList() {
  await withHistoryCleanup(
    () => histories.close(),
    () => browser.close()
  )
}
