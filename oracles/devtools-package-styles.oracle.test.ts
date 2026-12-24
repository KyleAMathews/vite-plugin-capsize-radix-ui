// oracle-browsers: chromium

/**
 * Bundled DevTools keep fixed panel and popup typography while leaving the
 * host's styles alone. This owns buildDevtools's emitted stylesheet at mount
 * and popup-open checkpoints, using the actual exported React component.
 *
 * ```tsx
 * <TypographyDevtools {...settings} /> // → fixed12px/18px editor in a21px Georgia app
 * import 'typography-next-devtools/styles.css' // → panel and portalled options styled
 * ```
 * An @scope wrapper alone can keep styles contained yet lose declarations on
 * the scope root. The panel, its portal and individual native component roots
 * all need their rules. For every tested host and module format, mounting the
 * editor leaves host typography and palette unchanged; panel and popup retain
 * the editor's font and real component geometry. Decision by Kyle Mathews
 * (GitHub KyleAMathews),2026-11-23: bundle the existing fixed DevTools so Base UI
 * applications need no Radix installation, preserving native component behavior.
 *
 * The independent model takes no CSS values from production. It uses the
 * editor's established12px/18px typography and22px frame padding, and expects
 * a vendor option to retain usable row geometry. Two host sizes and both module
 * formats exhaust this finite grammar. The driver calls the actual builder,
 * bundles a React-only host and renders in Chrome/macOS. It records before,
 * mounted and popup observations. This does not establish cross-OS or legacy
 * @scope support; settings/state behavior has separate editor oracles.
 */
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { buildDevtools } from "../scripts/build-devtools.mjs"
import { build } from "esbuild"
import { chromium, type Browser } from "playwright"
import { mkdtemp, mkdir, symlink, readFile, rm } from "node:fs/promises"
import { createRequire } from "node:module"
import path from "node:path"
import { tmpdir } from "node:os"
const req = createRequire(import.meta.url)
const root = path.resolve(import.meta.dirname, `..`)
type Plan = { format: `esm` | `cjs`; hostSize: number }
const enumerated: Plan[] = ([`esm`, `cjs`] as const).flatMap((format) =>
  [13, 21].map((hostSize) => ({ format, hostSize }))
)
let directory: string, browser: Browser
let pending: Promise<{ outdir: string }> | undefined
async function environment() {
  return (pending ??= (async () => {
    directory = await mkdtemp(path.join(tmpdir(), `devtools-styles-`))
    await mkdir(path.join(directory, `node_modules`))
    for (const name of [`react`, `react-dom`])
      await symlink(
        path.dirname(req.resolve(`${name}/package.json`)),
        path.join(directory, `node_modules`, name),
        `dir`
      )
    const emitted = await buildDevtools({
      outdir: path.join(directory, `bundle`),
      compatibilityDir: null,
      declarations: false,
    })
    browser = await chromium.launch({
      headless: true,
      executablePath:
        process.env.CHROME_PATH ||
        `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`,
    })
    return emitted
  })())
}
afterAll(async () => {
  await browser?.close()
  if (directory) await rm(directory, { recursive: true, force: true })
})
// Native computed styles supply observations; expected values below come from
// the public fixed-editor contract, never the bundled rules.
async function driver(
  h: Plan,
  observe: (point: string, value: unknown) => void
) {
  let p
  try {
    const { outdir } = await environment()
    p = await browser.newPage({ reducedMotion: `reduce` })
    const entry = path.join(
      outdir,
      h.format === `esm` ? `index.mjs` : `index.js`
    )
    const built = await build({
      stdin: {
        contents: `
      import React from 'react'; import {createRoot} from 'react-dom/client';
      import {flushSync} from 'react-dom'; import {TypographyDevtools} from ${JSON.stringify(entry)};
      const preset={id:'test',title:'Test',body:'Inter',heading:'Inter'};
      const value={preset,body:'Inter',heading:'Inter',size:16,ratio:2,leading:1.45,headingLeading:1.1,profile:'regular',coverage:'basic-latin',customSamples:''};
      flushSync(()=>createRoot(document.getElementById('root')).render(React.createElement(TypographyDevtools,{value,onChange:()=>{},defaultValue:value,presets:[preset],fonts:['Inter','Lato'],ready:false})));
      `,
        resolveDir: root,
      },
      bundle: true,
      write: false,
      format: `iife`,
      define: { "process.env.NODE_ENV": JSON.stringify(`production`) },
      logLevel: `silent`,
    })
    await p.setContent(
      `<!doctype html><html lang="en"><style>body{font:${h.hostSize}px/1.6 Georgia;color:rgb(33,55,77)}@keyframes rt-fade-in{from{opacity:.3}to{opacity:.3}}.foreign{padding:7px;animation:rt-fade-in 2s paused}</style><div class="radix-themes light foreign" id="foreign">Host</div><div id="root"></div>`
    )
    const outside = () =>
      p.locator(`#foreign`).evaluate((el) => {
        const s = getComputedStyle(el)
        return {
          font: s.fontFamily,
          size: s.fontSize,
          lineHeight: s.lineHeight,
          color: s.color,
          padding: s.padding,
          accent: s.getPropertyValue(`--accent-9`),
          opacity: s.opacity,
        }
      })
    const before = await outside()
    observe(`before`, before)
    await p.addStyleTag({
      content: await readFile(path.join(outdir, `styles.css`), `utf8`),
    })
    await p.addScriptTag({ content: built.outputFiles[0].text })
    const panel = await p
      .getByRole(`complementary`, { name: `Typography controls` })
      .evaluate((el) => {
        const s = getComputedStyle(el)
        return {
          font: s.fontFamily,
          size: s.fontSize,
          leading: s.lineHeight,
          padding: s.paddingTop,
          background: s.backgroundColor,
        }
      })
    observe(`mounted`, { outside: await outside(), panel })
    await p
      .getByRole(`combobox`, { name: `Body & interface`, exact: true })
      .click()
    await p.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((a) => a.playState === `running`)
          .map((a) => a.finished)
      )
    )
    const menu = await p.getByRole(`listbox`).evaluate((el) => {
      const s = getComputedStyle(el)
      return {
        font: s.fontFamily,
        size: s.fontSize,
        leading: s.lineHeight,
        background: s.backgroundColor,
        radius: s.borderRadius,
        accent: s.getPropertyValue(`--accent-9`),
      }
    })
    const option = await p
      .getByRole(`option`, { name: `Lato`, exact: true })
      .evaluate((el) => {
        const s = getComputedStyle(el)
        return {
          height: el.getBoundingClientRect().height,
          font: s.fontSize,
          leading: s.lineHeight,
          display: s.display,
          padding: s.paddingLeft,
        }
      })
    observe(`popup`, { menu, option })
  } catch (error) {
    observe(`failed`, { error: String(error) })
  } finally {
    await p?.close()
  }
}
oracleProperty({
  id: `devtools-package-browser-styles`,
  owns: [`scripts/build-devtools.mjs#buildDevtools`],
  law: {
    statement: `For every tested host size and module format, the bundled editor and portalled menu retain fixed typography and native component layout, and mounting leaves surrounding app styles unchanged.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: standalone bundle preserves existing fixed panel and native Radix controls without a consumer Radix installation.`,
    limits: `Four enumerated host-size/module plans on Chrome/macOS with React18. No cross-OS, React19 client or legacy @scope claim. Control state has separate laws.`,
  },
  histories: { enumerated, states: [`esm`, `cjs`, `large-host`, `small-host`] },
  model: () => ({ size: `12px`, leading: `18px`, padding: `22px` }),
  reached: (h: Plan) => [
    h.format,
    h.hostSize === 21 ? `large-host` : `small-host`,
  ],
  driver,
  check: (_h, trace, m) => {
    const error = trace.find((t) => t.checkpoint === `failed`)
    if (error)
      return violation(
        `failed`,
        JSON.stringify(error.value),
        `fixed scoped styles`
      )
    const before = trace.find((t) => t.checkpoint === `before`)?.value
    const mounted = trace.find((t) => t.checkpoint === `mounted`)?.value as any
    const popup = trace.find((t) => t.checkpoint === `popup`)?.value as any
    const fail = (point: string, why: string) =>
      violation(point, why, `fixed scoped styles`)
    if (JSON.stringify(before) !== JSON.stringify(mounted?.outside))
      return fail(`mounted`, `host styles changed`)
    for (const [point, style] of [
      [`mounted`, mounted?.panel],
      [`popup`, popup?.menu],
    ] as const)
      if (
        style?.size !== m.size ||
        style.leading !== m.leading ||
        style.font.includes(`Georgia`)
      )
        return fail(
          point,
          `editor typography inherited host: ${JSON.stringify(style)}`
        )
    if (mounted?.panel.padding !== m.padding)
      return fail(`mounted`, `panel frame styles absent`)
    if (
      popup?.option.height !== 32 ||
      popup?.option.font !== `14px` ||
      popup?.option.leading !== `20px` ||
      ![`flex`, `inline-flex`].includes(popup?.option.display) ||
      popup?.option.padding !== `24px`
    )
      return fail(
        `popup`,
        `vendor option geometry absent: ${JSON.stringify(popup?.option)}`
      )
    if (
      mounted.panel.background !== `rgb(250, 250, 246)` ||
      popup.menu.background !== `rgb(255, 255, 255)`
    )
      return fail(`popup`, `vendor/editor surface styles absent`)
    if (popup.menu.radius !== `8px` || popup.menu.accent.trim() !== `#46a758`)
      return fail(`popup`, `theme palette or radius absent`)
    return pass
  },
  calibrations: [
    {
      name: `menu inherits host`,
      law: `fixed scoped styles`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `popup`
            ? {
                ...t,
                value: {
                  ...(t.value as any),
                  menu: { size: `21px`, leading: `33.6px`, font: `Georgia` },
                },
              }
            : t
        ),
    },
  ],
})
