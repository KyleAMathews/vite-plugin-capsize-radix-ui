import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"
import { fileURLToPath } from "node:url"
import { build } from "vite"
import type { Page } from "playwright"
import { launchReceivingBrowser } from "./browser-launch"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import { startBridge } from "./browser-source-bridge.mjs"
import { widths, type OwnershipPlan } from "./mui-responsive-ownership-plan"
const directory = path.dirname(fileURLToPath(import.meta.url)),
  repo = path.dirname(directory)
const req = createRequire(new URL(`../example/package.json`, import.meta.url))
const families = [`inter`, `josefin-sans`, `literata`, `source-code-pro`]
const anchors = codeAnchors.filter(
  (f) =>
    families.includes(f.family) &&
    [400, 700].includes(f.weight) &&
    f.style === `normal`
)
const fonts = codeFontSources().filter(
  (f) =>
    families.includes(f.family) &&
    [400, 700].includes(f.weight) &&
    f.style === `normal`
)
let bundle: Promise<string> | undefined
async function compile() {
  const sources = new Map<string, string>()
  for (const name of fs
    .readdirSync(path.join(repo, `src/typography`))
    .filter((n) => n.endsWith(`.ts`))) {
    const file = path.join(repo, `src/typography`, name)
    const source = (
      await import(/* @vite-ignore */ file + `?oracle-browser-source`)
    ).default
    if (typeof source !== `string`) throw Error(`Missing source: ${file}`)
    sources.set(file, source)
  }
  const result = await build({
    root: repo,
    configFile: false,
    cacheDir: path.join(
      repo,
      `.scratch-vite/mui-responsive-ownership/build-cache`
    ),
    logLevel: `error`,
    plugins: [
      {
        name: `ownership-active-source`,
        enforce: `pre`,
        load(id) {
          const source = sources.get(id.split(`?`)[0])
          if (source !== undefined) return { code: source, map: null }
        },
      },
    ],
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
        ].map((name) => [
          name,
          path.dirname(req.resolve(name + `/package.json`)),
        ])
      ),
    },
    build: {
      write: false,
      minify: false,
      lib: {
        entry: path.join(directory, `mui-responsive-ownership-fixture.tsx`),
        formats: [`iife`],
        name: `Ownership`,
      },
    },
  })
  const built = Array.isArray(result) ? result[0] : result
  if (!(`output` in built)) throw Error(`Unexpected build`)
  return built.output
    .filter((o) => o.type === `chunk`)
    .map((o) => o.code)
    .join(`\n`)
}
export async function receive(
  h: OwnershipPlan,
  control?: { insert: `input` | `output` }
) {
  const errors: string[] = [],
    frames: unknown[] = []
  let browser: Awaited<ReturnType<typeof launchReceivingBrowser>> | undefined
  let bridge: Awaited<ReturnType<typeof startBridge>> | undefined
  let page: Page | undefined
  const transport: { server: unknown[]; client: unknown[] } = {
    server: [],
    client: [],
  }
  let stage = `setup`
  try {
    const code = await (bundle ??= compile())
    bridge = await startBridge({ maxRequestBytes: 1048576 })
    browser = await launchReceivingBrowser()
    page = await browser.newPage({
      viewport: { width: 639, height: 1200 },
    })
    page.on(`pageerror`, (error) => errors.push(String(error)))
    await page.goto(bridge.origin)
    await page.setContent(
      `<!doctype html><html lang="en"><head><style data-fixture-input="normalization">*,*::before,*::after{transition:none!important;animation:none!important}</style></head><body><div id="root"></div></body></html>`
    )
    await page.addScriptTag({ content: bridge.bootstrap })
    await page.evaluate(async (fonts) => {
      for (const f of fonts) {
        const bytes = Uint8Array.from(atob(f.base64), (c) => c.charCodeAt(0))
        document.fonts.add(
          await new FontFace(f.family, bytes.buffer, {
            weight: String(f.weight),
            style: f.style,
          }).load()
        )
      }
      await document.fonts.ready
    }, fonts)
    await page.addScriptTag({ content: code })
    stage = `render`
    for (const revision of [0, 1, 0])
      for (const width of widths) {
        if (control && frames.length === 1)
          await page.evaluate((target) => {
            const selector =
              target === `input`
                ? `style[data-fixture-input="typography-packet"]`
                : `style[data-emotion]`
            const sheet =
              document.querySelector<HTMLStyleElement>(selector)?.sheet
            if (!sheet) throw Error(`Missing insertion control sheet`)
            sheet.insertRule(
              `:root { --fixture-${target}-control: 1; }`,
              sheet.cssRules.length
            )
          }, control.insert)
        await page.setViewportSize({ width, height: 1200 })
        frames.push(
          await page.evaluate(
            async ({ h, revision, anchors }) => {
              const api = (
                window as unknown as {
                  ownership: { mount: (...args: unknown[]) => unknown }
                }
              ).ownership
              return await api.mount(h, revision, anchors)
            },
            { h, revision, anchors }
          )
        )
      }
    const snapshots = await page.evaluate(() =>
      (
        window as unknown as {
          ownership: { snapshots: () => [string, string][] }
        }
      ).ownership.snapshots()
    )
    const receiptDirectory = path.join(
      repo,
      `.scratch-vite/mui-responsive-ownership/cssom`
    )
    fs.mkdirSync(receiptDirectory, { recursive: true })
    for (const [hash, raw] of snapshots) {
      const file = path.join(receiptDirectory, `${hash}.json`)
      if (!fs.existsSync(file) || fs.readFileSync(file, `utf8`) !== raw)
        fs.writeFileSync(file, raw)
    }

    await page.evaluate(() =>
      (
        window as unknown as { ownership: { clear: () => void } }
      ).ownership.clear()
    )
  } catch (error) {
    errors.push(`${stage}: ${String(error)}`)
  } finally {
    if (bridge) {
      try {
        transport.server = bridge.stats().errors
      } catch (error) {
        errors.push(`transport server sensing: ${String(error)}`)
      }
      if (page)
        try {
          transport.client = (await bridge.readClient(page)).errors
        } catch (error) {
          errors.push(`transport client sensing: ${String(error)}`)
        }
      if (transport.server.length || transport.client.length)
        errors.push(`transport: ${JSON.stringify(transport)}`)
    }
    try {
      await browser?.close()
    } catch (error) {
      errors.push(`cleanup: ${String(error)}`)
    }
    try {
      await bridge?.close()
    } catch (error) {
      errors.push(`cleanup: ${String(error)}`)
    }
  }
  return { errors, frames, stage, transport }
}
