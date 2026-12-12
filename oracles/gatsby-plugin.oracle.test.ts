/**
 * The Gatsby plugin (packages/gatsby-plugin), as a real Gatsby 5 build of a
 * minimal site receives it (oracles/fixtures/gatsby-site).
 *
 * ```js
 * // gatsby-config.js
 * plugins: [{ resolve: `gatsby-plugin-typography-next`,
 *             options: { pathToConfigModule: `src/utils/typography` } }]
 * // built page: <head><meta charSet><link rel=preload …>… <style id="typography.js">…
 * //   <style data-href=…>(Gatsby's CSS)… <script data-typography-font-loading>…
 * ```
 *
 * Three laws: the head a build emits; the built page rendering exactly as the
 * theme's own CSS route renders the same markup; and rhythm() and scale() in
 * components, destructured as typography.js sites write them.
 *
 * The site is built once per plugin-option variant, with the library's dist
 * as built from this checkout (`pnpm build` first). Install and build need the
 * site's pinned Gatsby from the package registry.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: a Gatsby plugin
 * for the engine, so a Gatsby blog can move onto it. Decision by Kyle Mathews,
 * 2026-11-21: preserve the typography.js-style API. Decision by Kyle Mathews,
 * 2026-12-11: unit tests are folded into oracles and deleted.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import http from "node:http"
import os from "node:os"
import path from "node:path"
import { afterAll } from "vitest"
import type { Browser } from "playwright"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import {
  launchReceivingBrowser,
  receivingBrowserChoice,
} from "./browser-launch"
import { settleInPage } from "./settle"
import { standardsDocument } from "./standards-document"
import { fontLoadingScript } from "../src/typography/font-loading-snippet"

const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: a Gatsby plugin for the engine, so a Gatsby blog can move onto it. Decision by Kyle Mathews, 2026-11-21: preserve the typography.js-style API (bound rhythm and scale). Decision by Kyle Mathews, 2026-12-10: the head snippet comes right after the last stylesheet; 2026-12-11: preload the first paint's faces, on by default.`

const site = path.resolve(`oracles/fixtures/gatsby-site`)
const plugin = path.resolve(`packages/gatsby-plugin`)

/** The site's installed copy of the plugin, refreshed from the checkout (pnpm copies file: dependencies once). */
function refreshPluginCopy() {
  const installed = fs.realpathSync(
    path.join(site, `node_modules/gatsby-plugin-typography-next`)
  )
  if (installed === plugin) return
  for (const f of fs.readdirSync(plugin)) {
    const from = path.join(plugin, f)
    if (!fs.statSync(from).isFile()) continue
    const to = path.join(installed, f)
    if (
      !fs.existsSync(to) ||
      !fs.readFileSync(to).equals(fs.readFileSync(from))
    )
      fs.copyFileSync(from, to)
  }
}

let installed = false
function install() {
  if (installed) return
  if (!fs.existsSync(`dist/typography/index.js`))
    throw Error(`setup: build the library first (pnpm build); dist/ is missing`)
  const run = spawnSync(
    `pnpm`,
    [
      `install`,
      `--frozen-lockfile`,
      `--config.manage-package-manager-versions=false`,
    ],
    { cwd: site, encoding: `utf8`, timeout: 900000 }
  )
  if (run.status !== 0)
    throw Error(
      `setup: fixture install failed\n${run.stdout}\n${run.stderr}`.slice(-4000)
    )
  refreshPluginCopy()
  installed = true
}

/** Each variant's built public/ directory, copied out of the site. */
const builds = new Map<string, Promise<string>>()
function built(options: Record<string, unknown> = {}): Promise<string> {
  const key = JSON.stringify(options)
  if (!builds.has(key))
    builds.set(
      key,
      (async () => {
        install()
        for (const d of [`.cache`, `public`])
          fs.rmSync(path.join(site, d), { recursive: true, force: true })
        const run = spawnSync(
          process.execPath,
          [`node_modules/gatsby/cli.js`, `build`],
          {
            cwd: site,
            encoding: `utf8`,
            timeout: 900000,
            env: {
              ...process.env,
              CI: `1`,
              GATSBY_TELEMETRY_DISABLED: `1`,
              TYPOGRAPHY_NEXT_FIXTURE_OPTIONS: key,
            },
          }
        )
        if (run.status !== 0)
          throw Error(
            `gatsby build failed\n${run.stdout}\n${run.stderr}`.slice(-6000)
          )
        const out = fs.mkdtempSync(path.join(os.tmpdir(), `gatsby-public-`))
        fs.cpSync(path.join(site, `public`), out, { recursive: true })
        return out
      })()
    )
  return builds.get(key)!
}
afterAll(() => {
  for (const p of builds.values())
    p.then((d) => fs.rmSync(d, { recursive: true, force: true })).catch(
      () => {}
    )
})

/** The fixture's theme, as its components and the plugin load it. */
function theme() {
  install()
  const require = createRequireFrom(site)
  return require(path.join(site, `src/utils/typography.js`)) as {
    toString(o?: object): string
    rhythm(m?: number): string
    scale(s?: number): { fontSize: string; lineHeight?: string }
    renderedFamilies(
      role?: string
    ): readonly { fallbacks?: readonly string[] }[]
    options: Record<string, unknown>
  }
}
function createRequireFrom(dir: string) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return (require(`node:module`) as typeof import("node:module")).createRequire(
    path.join(dir, `package.json`)
  )
}

const count = (s: string, part: string) => s.split(part).length - 1
const headOf = (html: string) =>
  html.slice(html.indexOf(`<head>`), html.indexOf(`</head>`))
const headTags = (head: string) =>
  [...head.matchAll(/<(meta|link|style|script|title)\b[^>]*>/g)].map((m) => ({
    tag: m[1],
    text: m[0],
    at: m.index!,
  }))

/** Relations as observed against relations as modeled. */
const relations =
  (law: string) =>
  (
    h: { name: string },
    trace: readonly { checkpoint: string; value: unknown }[],
    m: { expected: Record<string, unknown> }
  ) => {
    const got = trace.find((o) => o.checkpoint === `observed`)?.value as
      | Record<string, unknown>
      | undefined
    if (!got) return violation(`observed`, `${h.name}: nothing observed`, law)
    const differ = Object.keys(m.expected).filter(
      (k) => JSON.stringify(got[k]) !== JSON.stringify(m.expected[k])
    )
    return differ.length
      ? violation(
          `observed`,
          `${h.name}: ${differ.map((k) => `${k} ${JSON.stringify(got[k])} (expected ${JSON.stringify(m.expected[k])})`).join(`, `)}`,
          law,
          { actual: got, expected: m.expected }
        )
      : pass
  }
const corrupted =
  (key: string, value: unknown) =>
  (trace: readonly { checkpoint: string; value: unknown }[]) =>
    trace.map((t) =>
      t.checkpoint === `observed`
        ? { ...t, value: { ...(t.value as object), [key]: value } }
        : t
    )

// 1. The head a build emits.
interface HeadHistory {
  name: string
  options: Record<string, unknown>
}
oracleProperty({
  id: `gatsby-plugin-head`,
  owns: [
    `packages/gatsby-plugin/gatsby-ssr.js`,
    `packages/gatsby-plugin/head.js`,
    `packages/gatsby-plugin/gatsby-node.js`,
  ],
  law: {
    statement: `A Gatsby build with the plugin gives each page, in <head>: the theme's toString() exactly once (id typography.js), before Gatsby's own stylesheet; fontLoadingScript(theme) exactly once, right after the last stylesheet, with the nonce when given; and, unless preload is false, preload links for the body family at the body weight and the heading family at the heading weight, the Basic Latin subset files Gatsby emitted, before every stylesheet. <html> carries the scope's class and data-typography-scope.`,
    authority,
    limits: `Gatsby 5.16.1 and React 18.3.1; one page; Literata from Fontsource (unicode-range subsets) imported in gatsby-browser.js, measured with typography-next-measure-fonts; the css adapter at the default .typography scope.`,
  },
  histories: {
    enumerated: [
      { name: `default options`, options: {} },
      {
        name: `preload off, a nonce`,
        options: { preload: false, nonce: `n0nce` },
      },
    ] satisfies HeadHistory[],
    states: [`observed`],
  },
  reached: () => [`observed`],
  model: (h) => ({
    expected:
      h.options.preload === false
        ? {
            themeStyles: 1,
            snippets: 1,
            snippetAfterLastSheet: true,
            preloads: 0,
            nonce: `n0nce`,
          }
        : {
            themeStyles: 1,
            themeCss: true,
            themeBeforeGatsbyCss: true,
            snippets: 1,
            snippetIsTheTheme: true,
            snippetAfterLastSheet: true,
            preloads: 2,
            preloadsLatin: [400, 700],
            preloadFilesExist: true,
            preloadsBeforeSheets: true,
            root: [`typography`, true],
          },
  }),
  driver: async (h, observe) => {
    const dir = await built(h.options)
    const html = fs.readFileSync(path.join(dir, `index.html`), `utf8`)
    const head = headOf(html)
    const tags = headTags(head)
    const sheets = tags.filter(
      (t) =>
        t.tag === `style` ||
        (t.tag === `link` && /rel="stylesheet"/.test(t.text))
    )
    const snippet = tags.find(
      (t) =>
        t.tag === `script` && t.text.includes(`data-typography-font-loading`)
    )
    const preloadTags = tags.filter(
      (t) => t.tag === `link` && /rel="preload"/.test(t.text)
    )
    const hrefs = preloadTags.map((t) => /href="([^"]+)"/.exec(t.text)![1])
    const t = theme()
    const styleBody = /<style id="typography.js"[^>]*>([\s\S]*?)<\/style>/.exec(
      head
    )?.[1]
    const decode = (s: string) =>
      s
        .replace(/&quot;/g, `"`)
        .replace(/&#x27;/g, `'`)
        .replace(/&gt;/g, `>`)
        .replace(/&lt;/g, `<`)
        .replace(/&amp;/g, `&`)
    const scriptBody =
      /<script[^>]*data-typography-font-loading[^>]*>([\s\S]*?)<\/script>/.exec(
        head
      )?.[1]
    const rootTag = /<html\b[^>]*>/.exec(html)![0]
    const common = {
      themeStyles: count(head, `id="typography.js"`),
      snippets: count(head, `data-typography-font-loading`),
      snippetAfterLastSheet: !!snippet && snippet.at > sheets.at(-1)!.at,
      preloads: preloadTags.length,
    }
    if (h.options.preload === false) {
      observe(`observed`, {
        ...common,
        nonce: snippet ? /nonce="([^"]*)"/.exec(snippet.text)?.[1] : undefined,
      })
      return
    }
    const gatsbyCss = tags.find((t) => t.text.includes(`gatsby-global-css`))
    const themeTag = tags.find((t) => t.text.includes(`id="typography.js"`))
    observe(`observed`, {
      ...common,
      themeCss: styleBody !== undefined && decode(styleBody) === t.toString(),
      themeBeforeGatsbyCss:
        !!themeTag && !!gatsbyCss && themeTag.at < gatsbyCss.at,
      snippetIsTheTheme:
        scriptBody !== undefined &&
        decode(scriptBody) === fontLoadingScript(t as never),
      preloadsLatin: hrefs
        .map((u) => /literata-latin-(\d+)-normal-/.exec(u)?.[1])
        .map(Number),
      preloadFilesExist: hrefs.every((u) => fs.existsSync(path.join(dir, u))),
      preloadsBeforeSheets: preloadTags.every((p) => p.at < sheets[0].at),
      root: [
        /class="([^"]*)"/.exec(rootTag)?.[1],
        /data-typography-scope/.test(rootTag),
      ],
    })
  },
  check: relations(`the plugin's head`),
  calibrations: [
    {
      name: `the snippet twice`,
      law: `the plugin's head`,
      history: { enumerated: 0 },
      corrupt: corrupted(`snippets`, 2),
    },
    {
      name: `the Cyrillic subset preloaded`,
      law: `the plugin's head`,
      history: { enumerated: 0 },
      corrupt: corrupted(`preloadsLatin`, [NaN, NaN]),
    },
    {
      name: `the theme after Gatsby's CSS`,
      law: `the plugin's head`,
      history: { enumerated: 0 },
      corrupt: corrupted(`themeBeforeGatsbyCss`, false),
    },
  ],
  timeout: 1800000,
})

/** Serves a directory over HTTP for the browser. */
async function serve(dir: string, extra: Record<string, string> = {}) {
  const types: Record<string, string> = {
    ".html": `text/html`,
    ".css": `text/css`,
    ".js": `text/javascript`,
    ".json": `application/json`,
    ".woff2": `font/woff2`,
    ".woff": `font/woff`,
  }
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent((req.url ?? `/`).split(`?`)[0])
    if (extra[url] !== undefined) {
      res.writeHead(200, { "content-type": `text/html` })
      res.end(extra[url])
      return
    }
    let file = path.join(dir, url)
    if (fs.existsSync(file) && fs.statSync(file).isDirectory())
      file = path.join(file, `index.html`)
    if (!file.startsWith(dir) || !fs.existsSync(file)) {
      res.writeHead(404)
      res.end()
      return
    }
    res.writeHead(200, {
      "content-type": types[path.extname(file)] ?? `application/octet-stream`,
    })
    res.end(fs.readFileSync(file))
  })
  await new Promise<void>((r) => server.listen(0, `127.0.0.1`, () => r()))
  const port = (server.address() as { port: number }).port
  return {
    origin: `http://127.0.0.1:${port}`,
    close: () => new Promise((r) => server.close(r)),
  }
}

let browser: Promise<Browser> | undefined
const getBrowser = () => (browser ??= launchReceivingBrowser())
afterAll(async () => {
  if (browser) await (await browser).close()
})

/** Geometry of the page's text, relative to its first text block. */
async function geometry(url: string) {
  const b = await getBrowser()
  const context = await b.newContext({ viewport: { width: 900, height: 900 } })
  try {
    const page = await context.newPage()
    await page.goto(url, { waitUntil: `load` })
    await page.evaluate(settleInPage)
    return await page.evaluate(() => {
      const origin = document
        .querySelector(`#prose`)!
        .getBoundingClientRect().top
      const pick = (sel: string) => {
        const el = document.querySelector(sel) as HTMLElement
        const r = el.getBoundingClientRect(),
          s = getComputedStyle(el)
        return {
          top: Math.round((r.top - origin) * 64) / 64,
          height: Math.round(r.height * 64) / 64,
          fontSize: s.fontSize,
          lineHeight: s.lineHeight,
          fontFamily: s.fontFamily,
          marginBlockEnd: s.marginBlockEnd,
        }
      }
      return {
        h1: pick(`#prose h1`),
        p1: pick(`#prose p`),
        code: pick(`#prose code`),
        strong: pick(`#prose strong`),
        h2: pick(`#prose h2`),
        p2: pick(`#prose p:last-child`),
        rhythm: pick(`#rhythm`),
      }
    })
  } finally {
    await context.close()
  }
}

// 2. The built page renders as the theme's own CSS route renders the same markup.
oracleProperty({
  id: `gatsby-plugin-geometry`,
  owns: [
    `packages/gatsby-plugin/gatsby-ssr.js`,
    `packages/gatsby-plugin/head.js`,
  ],
  law: {
    statement: `With fonts loaded, the built Gatsby page's prose (h1, p, inline code, strong, h2, the last paragraph) and its rhythm()/scale() paragraph have the same computed font size, line height, family and block-end margin, and the same layout offsets, as a plain standards-mode page carrying the same markup under <html class="typography" data-typography-scope> with only theme.toString() and the same font CSS.`,
    authority,
    limits: `One page at 900px; the browser chosen by ORACLE_BROWSER; offsets compared to 1/64px; the plain page loads Gatsby's built CSS file for the faces and runs no script.`,
  },
  histories: {
    enumerated: [{ name: `the built index page` }],
    states: [`observed`],
  },
  reached: () => [`observed`],
  model: () => ({ expected: { same: true, differences: [] } }),
  driver: async (_h, observe) => {
    const dir = await built({})
    const html = fs.readFileSync(path.join(dir, `index.html`), `utf8`)
    const main = /<main\b[\s\S]*?<\/main>/.exec(html)![0]
    const cssFile = /data-href="([^"]+\.css)"/.exec(html)![1]
    const reference = standardsDocument(
      `<html class="typography" data-typography-scope><head><meta charset="utf-8"><title>reference</title>` +
        `<link rel="stylesheet" href="${cssFile}"><style>${theme().toString()}</style></head>` +
        `<body><div><div>${main}</div></div></body></html>`
    )
    const server = await serve(dir, { "/__reference.html": reference })
    try {
      const gatsby = await geometry(`${server.origin}/`)
      const plain = await geometry(`${server.origin}/__reference.html`)
      const differences = Object.keys(gatsby).flatMap((k) =>
        JSON.stringify(gatsby[k as keyof typeof gatsby]) ===
        JSON.stringify(plain[k as keyof typeof plain])
          ? []
          : [
              {
                element: k,
                gatsby: gatsby[k as keyof typeof gatsby],
                plain: plain[k as keyof typeof plain],
              },
            ]
      )
      observe(`observed`, { same: differences.length === 0, differences })
    } finally {
      await server.close()
    }
  },
  check: relations(`the CSS route`),
  calibrations: [
    {
      name: `a paragraph one pixel lower`,
      law: `the CSS route`,
      history: { enumerated: 0 },
      corrupt: corrupted(`same`, false),
    },
  ],
  timeout: 1800000,
})

// 3. rhythm() and scale() in components, destructured as typography.js sites write them.
oracleProperty({
  id: `gatsby-plugin-rhythm-scale`,
  owns: [
    `src/typography/typography.ts#rhythm`,
    `src/typography/typography.ts#scale`,
  ],
  law: {
    statement: `A component that destructures { rhythm, scale } from the theme module renders, in the built page, a margin of rhythm(3/4) and the font size and line height of scale(-1/5), as the engine computes those values; the destructured functions return what the theme's own calls return.`,
    authority,
    limits: `The fixture's index page; the browser chosen by ORACLE_BROWSER; each value compared through the engine's own computed-style serialization (a probe element given the same declarations).`,
  },
  histories: {
    enumerated: [{ name: `the index page's rhythm paragraph` }],
    states: [`observed`],
  },
  reached: () => [`observed`],
  model: () => ({
    expected: {
      margin: true,
      fontSize: true,
      lineHeight: true,
      destructuredAgree: true,
    },
  }),
  driver: async (_h, observe) => {
    const dir = await built({})
    const t = theme()
    const { rhythm, scale } = t
    const want = { margin: t.rhythm(3 / 4), ...t.scale(-1 / 5) }
    const server = await serve(dir)
    const b = await getBrowser()
    const context = await b.newContext({
      viewport: { width: 900, height: 900 },
    })
    try {
      const page = await context.newPage()
      await page.goto(`${server.origin}/`, { waitUntil: `load` })
      await page.evaluate(settleInPage)
      const got = await page.evaluate((w) => {
        const el = document.querySelector(`#rhythm`) as HTMLElement
        const probe = document.createElement(`p`)
        probe.style.marginBottom = w.margin
        probe.style.fontSize = w.fontSize
        probe.style.lineHeight = w.lineHeight ?? ``
        el.after(probe)
        const a = getComputedStyle(el),
          e = getComputedStyle(probe)
        const out = {
          margin: a.marginBottom === e.marginBottom,
          fontSize: a.fontSize === e.fontSize,
          lineHeight: a.lineHeight === e.lineHeight,
        }
        probe.remove()
        return out
      }, want)
      observe(`observed`, {
        ...got,
        destructuredAgree:
          rhythm(0.5) === t.rhythm(0.5) &&
          JSON.stringify(scale(1)) === JSON.stringify(t.scale(1)),
      })
    } finally {
      await context.close()
      await server.close()
    }
  },
  check: relations(`rhythm and scale`),
  calibrations: [
    {
      name: `rhythm off by a pixel`,
      law: `rhythm and scale`,
      history: { enumerated: 0 },
      corrupt: corrupted(`margin`, false),
    },
  ],
  timeout: 1800000,
})

// The engine the geometry ran in, for the report.
export const engine = receivingBrowserChoice().engine
