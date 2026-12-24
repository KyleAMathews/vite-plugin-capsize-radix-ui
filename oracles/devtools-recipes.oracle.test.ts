// oracle-browsers: chromium

import { fileURLToPath } from "node:url"
/**
 * Recipe controls edit the same authored model the engine accepts. This owns
 * TypographyDevtools event delivery through its public controlled value.
 *
 * ```tsx
 * <TypographyDevtools value={settings} onChange={setSettings} ... />
 * // → paragraph/response edits change only their authored setting
 * // → font preset changes preserve recipes; Reset restores supplied defaults
 * ```
 * Enabling a recipe must not silently replace the font or fabricate a new
 * size: its initial breakpoint uses the currently authored size/ratio. For
 * every tested edit sequence, each change is delivered through onChange using
 * public config fields, preserves unrelated settings, and Reset does not submit
 * a containing form. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24:
 * expose approved responsive and exclusive paragraph recipes in live DevTools.
 * Existing preset/reset authority remains the controlled-panel contract.
 *
 * The independent model predicts authored options from user choices. A fresh
 * real React/Radix panel receives pointer/native-input events; the driver reads
 * the host's onChange value at each checkpoint, never the panel's DOM as its
 * expected state. Initial sizes14/18, indent.5/1.5/2.75, both query targets and
 * preset/Reset transitions are finite. Full keyboard/assistive-tech, every
 * arbitrary externally supplied patch and visual layout are separate evidence.
 */
import { beforeAll, afterAll } from "vitest"
import { build } from "vite"
import fs from "node:fs"
import { chromium, type Browser } from "playwright"
import { isDeepStrictEqual } from "node:util"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import config from "./devtools-panel.vitest.config"
let browser: Browser, script: string
beforeAll(async () => {
  const bundle = await build({
    configFile: false,
    plugins: process.env.ORACLE_DEVTOOLS_ENTRY
      ? [
          {
            name: `installed-devtools-receiver`,
            enforce: `pre`,
            resolveId(source) {
              if (source === `../src/devtools`)
                return process.env.ORACLE_DEVTOOLS_ENTRY
            },
          },
        ]
      : [],
    esbuild: { jsxDev: false },
    define: { "process.env.NODE_ENV": JSON.stringify(`production`) },
    resolve: config.resolve,
    logLevel: `error`,
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(
          new URL(`./devtools-recipe-fixture.tsx`, import.meta.url)
        ),
        name: `RecipeControls`,
        formats: [`iife`],
      },
    },
  })
  const b = Array.isArray(bundle) ? bundle[0] : bundle
  if (!(`output` in b)) throw Error(`watch build`)
  script = b.output
    .filter((o) => o.type === `chunk`)
    .map((o) => (o.type === `chunk` ? o.code : ``))
    .join(`\n`)
  browser = await chromium.launch({
    headless: true,
    executablePath:
      process.env.CHROME_PATH ||
      `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`,
  })
})
afterAll(async () => browser?.close())
type H = {
  size: number
  indent: number
  container: boolean
  fixedIndent?: boolean
}
const cases: H[] = [14, 18].flatMap((size) =>
  [0.5, 1.5, 2.75].flatMap((indent) =>
    [false, true].map((container) => ({ size, indent, container }))
  )
)
cases.push(...cases.map((h) => ({ ...h, fixedIndent: true })))
async function receive(h: H) {
  const p = await browser.newPage({ viewport: { width: 1000, height: 1000 } }),
    errors: string[] = [],
    values: unknown[] = []
  p.on(`pageerror`, (e) => errors.push(String(e)))
  try {
    await p.setContent(
      `<!doctype html><html lang="en"><style>${fs.readFileSync(`src/devtools/styles.css`, `utf8`)}</style><div id="root"></div>`
    )
    await p.addScriptTag({ content: script })
    await p.evaluate(
      (h) =>
        (window.readRecipeSettings = window.recipeControls.mount(
          h.size,
          h.fixedIndent
        )),
      h
    )
    if (!(await p.locator(`#recipe-paragraph-mode`).count()))
      throw Error(`recipe controls missing`)
    // Radix owns focus/menu behavior; choose the option's observed data-value.
    const choose = async (id: string, value: string) => {
      await p.locator(`#recipe-${id}`).click()
      await p.locator(`[role="option"][data-value="${value}"]`).click()
    }
    const change = async (id: string, value: number) => {
      await p.locator(`#recipe-${id}`).fill(String(value))
      await p.locator(`#recipe-${id}`).press(`Tab`)
    }
    const read = async () =>
      values.push(await p.evaluate(() => window.readRecipeSettings()))
    await choose(`paragraph-mode`, `indent`)
    await read()
    await change(`paragraph-indent`, h.indent)
    await read()
    await choose(`responsive-mode`, h.container ? `container` : `viewport`)
    await read()
    await change(`breakpoint-0-min`, 640)
    await read()
    await change(`breakpoint-0-size`, 20)
    await read()
    await change(`breakpoint-0-ratio`, 1.75)
    await read()
    if (h.container) {
      await p.locator(`#recipe-container-name`).fill(`article`)
      await p.locator(`#recipe-container-name`).press(`Tab`)
      await read()
    }
    await p.getByRole(`button`, { name: `Add breakpoint`, exact: true }).click()
    await read()
    await p
      .getByRole(`button`, { name: `Remove breakpoint 2`, exact: true })
      .click()
    await read()
    await choose(`theme-preset`, `b`)
    await read()
    await choose(`paragraph-mode`, `gap`)
    await read()
    await choose(`responsive-mode`, `none`)
    await read()
    await p.getByRole(`button`, { name: `Reset`, exact: true }).click()
    await read()
  } catch (e) {
    errors.push(String(e))
  } finally {
    try {
      await p.close()
    } catch (e) {
      errors.push(`cleanup:${e}`)
    }
  }
  return { values, errors }
}
oracleProperty({
  id: `devtools-authored-recipes`,
  owns: [`src/devtools/panel.tsx#TypographyDevtools`, `src/devtools/state.ts`],
  law: {
    statement: `For every tested recipe edit, onChange publishes the authored recipe while retaining unrelated values; preset changes preserve recipe overrides and Reset restores defaults without form submission.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: responsive/paragraph controls expose the same engine model, with existing controlled preset/reset behavior.`,
    limits: `Finite Chrome real React/Radix pointer/native-input sequences; sizes14/18, indent.5/1.5/2.75, viewport/named-container, two presets; broad keyboard/AT and all external recipe patches separate.`,
  },
  histories: {
    enumerated: cases,
    states: [`viewport`, `container`, `small`, `large`, `fractional-indent`],
  },
  reached: (h) => [
    h.container ? `container` : `viewport`,
    h.size === 14 ? `small` : `large`,
    ...(h.indent % 1 ? [`fractional-indent`] : []),
  ],
  model: (h) => {
    const preset = {
      id: `a`,
      title: `Workday`,
      body: `Inter`,
      heading: `Inter`,
    }
    const initial = {
      preset,
      body: `Inter`,
      heading: `Inter`,
      size: h.size,
      ratio: 2,
      leading: 1.5,
      headingLeading: 1.1,
      profile: `regular`,
      coverage: `basic-latin`,
      customSamples: ``,
      ...(h.fixedIndent
        ? {
            paragraphSeparation: {
              mode: `indent`,
              indent: { basis: `px`, value: 24 },
            },
          }
        : {}),
    }
    let value: Record<string, unknown> = structuredClone(initial)
    const values: Record<string, unknown>[] = []
    const change = (patch: Record<string, unknown>) => {
      value = { ...value, ...patch }
      values.push(structuredClone(value))
    }
    const basis = h.fixedIndent ? `px` : `body`
    change({
      paragraphSeparation: {
        mode: `indent`,
        indent: { basis, value: h.fixedIndent ? 24 : 1 },
      },
    })
    change({
      paragraphSeparation: {
        mode: `indent`,
        indent: { basis, value: h.indent },
      },
    })
    const container = h.container ? { container: `typography` } : {}
    change({
      responsive: {
        ...container,
        breakpoints: [
          {
            minWidth: 768,
            options: { baseFontSize: `${h.size}px`, scaleRatio: 2 },
          },
        ],
      },
    })
    change({
      responsive: {
        ...container,
        breakpoints: [
          {
            minWidth: 640,
            options: { baseFontSize: `${h.size}px`, scaleRatio: 2 },
          },
        ],
      },
    })
    change({
      responsive: {
        ...container,
        breakpoints: [
          { minWidth: 640, options: { baseFontSize: `20px`, scaleRatio: 2 } },
        ],
      },
    })
    change({
      responsive: {
        ...container,
        breakpoints: [
          {
            minWidth: 640,
            options: { baseFontSize: `20px`, scaleRatio: 1.75 },
          },
        ],
      },
    })
    const named = h.container ? { container: `article` } : {}
    const points = [
      { minWidth: 640, options: { baseFontSize: `20px`, scaleRatio: 1.75 } },
    ]
    if (h.container) change({ responsive: { ...named, breakpoints: points } })
    change({
      responsive: {
        ...named,
        breakpoints: [
          ...points,
          {
            minWidth: 960,
            options: { baseFontSize: `20px`, scaleRatio: 1.75 },
          },
        ],
      },
    })
    change({ responsive: { ...named, breakpoints: points } })
    change({
      preset: { id: `b`, title: `Reading`, body: `Arial`, heading: `Arial` },
      body: `Arial`,
      heading: `Arial`,
    })
    change({ paragraphSeparation: { mode: `gap` } })
    change({ responsive: undefined })
    values.push(structuredClone(initial))
    return values
  },
  driver: async (h, observe) => observe(`controls`, await receive(h)),
  check: (_h, trace, expected) => {
    const r = trace[0]?.value as Awaited<ReturnType<typeof receive>>,
      fail = (s: string) => violation(`controls`, s, `authored recipe`)
    if (!r || r.errors.length || r.values.length !== expected.length)
      return fail(`acquisition:${JSON.stringify(r)}`)
    for (let i = 0; i < expected.length; i++)
      if (!isDeepStrictEqual(r.values[i], expected[i]))
        return fail(
          `checkpoint${i}:${JSON.stringify(r.values[i])} != ${JSON.stringify(expected[i])}`
        )
    return pass
  },
  calibrations: [
    {
      name: `lost recipe edit`,
      law: `authored recipe`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => {
          const v = structuredClone(t.value) as Awaited<
            ReturnType<typeof receive>
          >
          v.values = []
          return { ...t, value: v }
        }),
    },
  ],
})
