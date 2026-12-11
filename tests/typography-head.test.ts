// The font runtime's head snippet, font preloading and the typographyHead
// Vite plugin: the built page carries exactly the snippet, once, in <head>
// right after the stylesheet, and preloads the first paint's font files
// first in <head>; the snippet does nothing where the font API is missing.
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import vm from "node:vm"
import { build } from "vite"
import { describe, expect, it } from "vitest"
import {
  fontLoadingScript,
  fontLoadingSnippet,
  type FontLoadingTheme,
} from "../src/typography/font-loading-snippet"
import { fontPreloadLinks } from "../src/typography/font-preload"
import {
  insertFontLoadingSnippet,
  typographyHead,
} from "../src/typography/vite"

const theme = {
  options: { bodyWeight: 400, headerWeight: `bold` },
  renderedFamilies: (role: `body` | `heading` | `code` = `body`) =>
    role === `code`
      ? [
          {
            family: `Source Code Pro`,
            rendered: [`Source Code Pro`],
            fallbacks: [`Source Code Pro fallback`],
          },
        ]
      : [
          {
            family: `Inter`,
            rendered: [`Inter`, `TypeBlockFamily-ab12`],
            fallbacks: [`Inter fallback`],
          },
        ],
} satisfies FontLoadingTheme
const fontFile = fs.readFileSync(
  path.resolve(
    `prototype/dist/demo/assets`,
    fs
      .readdirSync(`prototype/dist/demo/assets`)
      .find((f) => f.endsWith(`.woff2`))!
  )
)
const count = (s: string, part: string) => s.split(part).length - 1

async function builtPage(
  html: string,
  plugin = typographyHead({ theme, nonce: `n0nce` })
) {
  const dir = fs.realpathSync(
    fs.mkdtempSync(path.join(os.tmpdir(), `typography-head-`))
  )
  fs.writeFileSync(path.join(dir, `index.html`), html)
  fs.writeFileSync(path.join(dir, `main.js`), `import "./style.css"\n`)
  // Distinct bytes per file: a bundler emits identical assets once.
  for (const [i, f] of [
    `inter-400.woff2`,
    `inter-700.woff2`,
    `inter-400-italic.woff2`,
  ].entries())
    fs.writeFileSync(
      path.join(dir, f),
      Buffer.concat([fontFile, Buffer.from([i])])
    )
  fs.writeFileSync(
    path.join(dir, `style.css`),
    `@font-face{font-family:"Inter";src:url("./inter-400.woff2") format("woff2");font-weight:400}` +
      `@font-face{font-family:"Inter";src:url("./inter-700.woff2") format("woff2");font-weight:700}` +
      `@font-face{font-family:"Inter";src:url("./inter-400-italic.woff2") format("woff2");font-weight:400;font-style:italic}` +
      `@font-face{font-family:"Inter fallback";src:local("Arial")}body{font-family:Inter,"Inter fallback",sans-serif}`
  )
  await build({
    root: dir,
    logLevel: `silent`,
    configFile: false,
    plugins: [plugin],
    build: { outDir: path.join(dir, `dist`), emptyOutDir: true },
  })
  return fs.readFileSync(path.join(dir, `dist`, `index.html`), `utf8`)
}
const preloads = (html: string) =>
  [...html.matchAll(/<link [^>]*rel="preload"[^>]*>/g)].map((m) => m[0])

const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>t</title></head><body><script type="module" src="/main.js"></script></body></html>`
describe(`typographyHead`, () => {
  it(`a Vite build puts exactly the snippet in <head>, once, right after the stylesheet`, async () => {
    const html = await builtPage(page)
    const snippet = fontLoadingSnippet(theme, { nonce: `n0nce` })
    expect(snippet).toContain(`nonce="n0nce"`)
    expect(count(html, snippet)).toBe(1)
    expect(count(html, `data-typography-font-loading`)).toBe(1)
    const at = html.indexOf(snippet)
    const stylesheet = [
      ...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*>/g),
    ].at(-1)!
    expect(at).toBe(stylesheet.index! + stylesheet[0].length + 1)
    expect(at).toBeLessThan(html.indexOf(`</head>`))
  }, 60000)

  it(`without a stylesheet it goes first in <head>, and a second pass adds nothing`, () => {
    const snippet = fontLoadingSnippet(theme)
    const once = insertFontLoadingSnippet(
      `<html><head><title>t</title></head><body></body></html>`,
      snippet
    )
    expect(once).toBe(
      `<html><head>\n${snippet}<title>t</title></head><body></body></html>`
    )
    expect(insertFontLoadingSnippet(once, snippet)).toBe(once)
  })

  it(`a theme without local fallback faces leaves the page as it is`, async () => {
    const none: FontLoadingTheme = { options: {}, renderedFamilies: () => [] }
    expect(fontLoadingSnippet(none)).toBe(``)
    const html = await builtPage(page, typographyHead({ theme: none }))
    expect(html).not.toContain(`data-typography-font-loading`)
  }, 60000)

  it(`escapes the nonce and keeps the script from closing early`, () => {
    const hostile: FontLoadingTheme = {
      options: {},
      renderedFamilies: () => [{ fallbacks: [`</script><b>`] }],
    }
    const snippet = fontLoadingSnippet(hostile, { nonce: `"><x` })
    expect(snippet).toContain(`nonce="&quot;&gt;&lt;x"`)
    expect(count(snippet, `</script>`)).toBe(1)
  })
})

describe(`font preloading`, () => {
  const css =
    `@font-face{font-family:"Inter";src:url(/f/inter-400.woff2) format("woff2");font-weight:400}` +
    `@font-face{font-family:TypeBlockFamily-ab12;src:url(/f/inter-400.woff2) format("woff2");font-weight:400}` +
    `@font-face{font-family:"Inter";src:url("/f/inter-700.woff2");font-weight:700;font-style:normal}` +
    `@font-face{font-family:"Inter";src:url(/f/inter-400i.woff2) format("woff2");font-weight:400;font-style:italic}` +
    `@font-face{font-family:"Inter";src:url(/f/inter-300.woff2) format("woff2");font-weight:300}`

  it(`preloads the body and heading faces once per file, not italic or other weights`, () => {
    expect(fontPreloadLinks(theme, { css })).toBe(
      `<link rel="preload" as="font" type="font/woff2" crossorigin href="/f/inter-400.woff2">` +
        `<link rel="preload" as="font" type="font/woff2" crossorigin href="/f/inter-700.woff2">`
    )
  })

  it(`takes weights, a resolver, and variable weight ranges`, () => {
    expect(fontPreloadLinks(theme, { css, weights: [300] })).toContain(
      `/f/inter-300.woff2`
    )
    expect(fontPreloadLinks(theme, { css, weights: [300] })).not.toContain(
      `inter-400`
    )
    expect(
      fontPreloadLinks(theme, {
        href: (f) => `/cdn/${f.family}-${f.weight}.woff2`,
      })
    ).toBe(
      `<link rel="preload" as="font" type="font/woff2" crossorigin href="/cdn/Inter-400.woff2">` +
        `<link rel="preload" as="font" type="font/woff2" crossorigin href="/cdn/Inter-700.woff2">`
    )
    const variable = `@font-face{font-family:Inter;src:url(/f/inter-var.woff2) format("woff2");font-weight:100 900}`
    expect(preloads(fontPreloadLinks(theme, { css: variable }))).toHaveLength(1)
    expect(fontPreloadLinks(theme)).toBe(``)
  })

  it(`a Vite build preloads the built font files first in <head>, once`, async () => {
    const html = await builtPage(page)
    const links = preloads(html)
    expect(links).toHaveLength(2)
    const hrefs = links.map((l) => /href="([^"]+)"/.exec(l)![1])
    expect(
      hrefs.every((h) => /^\/assets\/inter-(400|700)-[\w-]+\.woff2$/.test(h))
    ).toBe(true)
    expect(html.indexOf(links[0])).toBeLessThan(
      html.indexOf(`rel="stylesheet"`)
    )
    expect(html.indexOf(`<meta charset="utf-8">`)).toBeLessThan(
      html.indexOf(links[0])
    )
  }, 60000)

  it(`preload: false leaves them out`, async () => {
    const html = await builtPage(
      page,
      typographyHead({ theme, preload: false })
    )
    expect(preloads(html)).toHaveLength(0)
    expect(count(html, `data-typography-font-loading`)).toBe(1)
  }, 60000)
})

describe(`the snippet`, () => {
  const run = (context: object) =>
    vm.runInNewContext(fontLoadingScript(theme), context)

  it(`does nothing without document.fonts or FontFace`, () => {
    expect(() => run({ document: {} })).not.toThrow()
    expect(() => run({ document: { fonts: {} } })).not.toThrow()
    expect(() =>
      run({
        document: { fonts: { load: () => Promise.resolve([]), forEach() {} } },
      })
    ).not.toThrow()
  })

  it(`loads every fallback at each weight and style, then adds and deletes one placeholder`, async () => {
    const loads: string[] = []
    const set: string[] = []
    const fonts = {
      load: (font: string) => (loads.push(font), Promise.resolve([])),
      forEach: (f: (face: { family: string }) => void) =>
        [`Inter fallback`].forEach((family) => f({ family })),
      add: (face: { family: string }) => set.push(`add ${face.family}`),
      delete: (face: { family: string }) => set.push(`delete ${face.family}`),
    }
    class FontFace {
      constructor(public family: string) {}
    }
    run({ document: { fonts }, FontFace, Promise, JSON })
    await new Promise((r) => setTimeout(r, 0))
    expect(loads).toHaveLength(2 * 2 * 2) // 2 families × 400, 700 × normal, italic
    expect(loads).toContain(`normal 700 16px "Inter fallback"`)
    expect(loads).toContain(`italic 400 16px "Source Code Pro fallback"`)
    expect(set).toEqual([`add typography rematch`, `delete typography rematch`])
  })
})
