/**
 * The font runtime's head snippet, font preloading and the typographyHead
 * Vite plugin, as a page receives them.
 *
 * ```ts
 * typographyHead({ theme, nonce })
 * // built index.html: <head><meta charset><link rel=preload …>… <link rel=stylesheet …>
 * //                   <script data-typography-font-loading nonce="…">…</script>
 * ```
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-11: unit tests are
 * folded into oracles and deleted. Each law's driver records relations (how
 * many, where, whether it threw), not raw output, and each law has a
 * calibration that must fail.
 */
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import vm from "node:vm"
import { build } from "vite"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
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

const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-10: the head snippet ships as fontLoadingSnippet(theme) plus a separate small Vite plugin; the legacy plugin is unchanged. Decision by Kyle Mathews, 2026-12-11: make preloading easy. Decision by Kyle Mathews, 2026-12-11: unit tests are folded into oracles and deleted.`

/** A theme with Inter for body and headings (one alias) and Source Code Pro for code. */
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
const noFallbacks = { options: {}, renderedFamilies: () => [] }
const fontFile = fs.readFileSync(
  path.resolve(
    `prototype/dist/demo/assets`,
    fs
      .readdirSync(`prototype/dist/demo/assets`)
      .find((f) => f.endsWith(`.woff2`))!
  )
)
const count = (s: string, part: string) => s.split(part).length - 1
const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>t</title></head><body><script type="module" src="/main.js"></script></body></html>`

/** index.html after a real Vite build with the plugin, the app's CSS declaring Inter 400, 700 and 400 italic. */
async function builtPage(plugin = typographyHead({ theme, nonce: `n0nce` })) {
  const dir = fs.realpathSync(
    fs.mkdtempSync(path.join(os.tmpdir(), `typography-head-`))
  )
  try {
    fs.writeFileSync(path.join(dir, `index.html`), page)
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
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}
const preloads = (html: string) =>
  [...html.matchAll(/<link [^>]*rel="preload"[^>]*>/g)].map((m) => m[0])

/** Relations as observed against relations as modeled: equal, or a violation naming each that differs. */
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
/** A calibration: one observed relation changed, so the law must fail. */
const corrupted =
  (key: string, value: unknown) =>
  (trace: readonly { checkpoint: string; value: unknown }[]) =>
    trace.map((t) =>
      t.checkpoint === `observed`
        ? { ...t, value: { ...(t.value as object), [key]: value } }
        : t
    )

// 1. The snippet: exactly once, right after the last stylesheet in <head>, nonce escaped.
interface SnippetHistory {
  name: string
  kind: `build` | `no stylesheet` | `no fallbacks` | `hostile`
}
oracleProperty({
  id: `typography-head-snippet`,
  owns: [
    `src/typography/vite.ts#typographyHead`,
    `src/typography/font-loading-snippet.ts#fontLoadingSnippet`,
  ],
  law: {
    statement: `A page that typographyHead or insertFontLoadingSnippet writes carries fontLoadingSnippet(theme, { nonce }) exactly once, in <head> right after its last stylesheet (first in <head> without one), with the nonce attribute-escaped and nothing that closes the script early; inserting again adds nothing; a theme without local fallback faces gets no snippet.`,
    authority,
    limits: `A Vite 6 build with configFile false; one stylesheet from the app's CSS import; the theme is a stub with Inter (body, headings) and Source Code Pro (code).`,
  },
  histories: {
    enumerated: [
      { name: `a Vite build with a stylesheet`, kind: `build` },
      { name: `a page without a stylesheet`, kind: `no stylesheet` },
      { name: `a theme without local fallback faces`, kind: `no fallbacks` },
      { name: `hostile family names and nonce`, kind: `hostile` },
    ] satisfies SnippetHistory[],
    states: [`observed`],
  },
  reached: () => [`observed`],
  model: (h) => ({
    expected:
      h.kind === `build`
        ? {
            snippets: 1,
            markers: 1,
            afterLastStylesheet: true,
            inHead: true,
            nonce: `n0nce`,
          }
        : h.kind === `no stylesheet`
          ? { firstInHead: true, secondPassChanges: false }
          : h.kind === `no fallbacks`
            ? { snippet: ``, markers: 0 }
            : { nonceEscaped: true, scriptCloses: 1 },
  }),
  driver: async (h, observe) => {
    if (h.kind === `build`) {
      const html = await builtPage()
      const snippet = fontLoadingSnippet(theme, { nonce: `n0nce` })
      const at = html.indexOf(snippet)
      const stylesheet = [
        ...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*>/g),
      ].at(-1)
      observe(`observed`, {
        snippets: count(html, snippet),
        markers: count(html, `data-typography-font-loading`),
        afterLastStylesheet:
          !!stylesheet && at === stylesheet.index! + stylesheet[0].length + 1,
        inHead: at >= 0 && at < html.indexOf(`</head>`),
        nonce: /nonce="([^"]*)"/.exec(snippet)?.[1],
      })
    } else if (h.kind === `no stylesheet`) {
      const snippet = fontLoadingSnippet(theme)
      const once = insertFontLoadingSnippet(
        `<html><head><title>t</title></head><body></body></html>`,
        snippet
      )
      observe(`observed`, {
        firstInHead: once.startsWith(`<html><head>\n${snippet}<title>`),
        secondPassChanges: insertFontLoadingSnippet(once, snippet) !== once,
      })
    } else if (h.kind === `no fallbacks`) {
      const html = await builtPage(typographyHead({ theme: noFallbacks }))
      observe(`observed`, {
        snippet: fontLoadingSnippet(noFallbacks),
        markers: count(html, `data-typography-font-loading`),
      })
    } else {
      const hostile = {
        options: {},
        renderedFamilies: () => [{ fallbacks: [`</script><b>`] }],
      }
      const snippet = fontLoadingSnippet(hostile, { nonce: `"><x` })
      observe(`observed`, {
        nonceEscaped: snippet.includes(`nonce="&quot;&gt;&lt;x"`),
        scriptCloses: count(snippet, `</script>`),
      })
    }
  },
  check: relations(`snippet once in head`),
  calibrations: [
    {
      name: `the snippet twice`,
      law: `snippet once in head`,
      history: { enumerated: 0 },
      corrupt: corrupted(`snippets`, 2),
    },
    {
      name: `the hostile name closes the script`,
      law: `snippet once in head`,
      history: { enumerated: 3 },
      corrupt: corrupted(`scriptCloses`, 2),
    },
  ],
  timeout: 120000,
})

// 2. Preloading: the body and heading faces, once per file, first in <head>.
interface PreloadHistory {
  name: string
  kind:
    | `default`
    | `weights`
    | `href`
    | `variable`
    | `subsets`
    | `no source`
    | `build`
    | `opt out`
}
const css =
  `@font-face{font-family:"Inter";src:url(/f/inter-400.woff2) format("woff2");font-weight:400}` +
  `@font-face{font-family:TypeBlockFamily-ab12;src:url(/f/inter-400.woff2) format("woff2");font-weight:400}` +
  `@font-face{font-family:"Inter";src:url("/f/inter-700.woff2");font-weight:700;font-style:normal}` +
  `@font-face{font-family:"Inter";src:url(/f/inter-400i.woff2) format("woff2");font-weight:400;font-style:italic}` +
  `@font-face{font-family:"Inter";src:url(/f/inter-300.woff2) format("woff2");font-weight:300}`
const hrefsOf = (links: string) =>
  preloads(links).map((l) => /href="([^"]+)"/.exec(l)![1])
oracleProperty({
  id: `typography-head-preload`,
  owns: [
    `src/typography/font-preload.ts#fontPreloadLinks`,
    `src/typography/vite.ts#typographyHead`,
  ],
  law: {
    statement: `fontPreloadLinks(theme) preloads, once per file, the body family at the body weight and the heading family at the heading weight, upright, from the @font-face rules of its css (any name the family renders under, weight ranges included; among unicode-range subsets, the one covering Basic Latin letters, else the first) or its href resolver, or the weights given; nothing without a source. A Vite build with typographyHead preloads the built files first in <head>, after <meta charset>, once; preload: false leaves them out and keeps the snippet.`,
    authority,
    limits: `font/woff2 files; the stub theme (Inter 400 body, 700 headings); a Vite build with one stylesheet.`,
  },
  histories: {
    enumerated: [
      { name: `the theme's faces from css`, kind: `default` },
      { name: `chosen weights`, kind: `weights` },
      { name: `an href resolver`, kind: `href` },
      { name: `a variable weight range`, kind: `variable` },
      { name: `unicode-range subsets, Cyrillic first`, kind: `subsets` },
      { name: `no URL source`, kind: `no source` },
      { name: `a Vite build`, kind: `build` },
      { name: `a Vite build with preload: false`, kind: `opt out` },
    ] satisfies PreloadHistory[],
    states: [`observed`],
  },
  reached: () => [`observed`],
  model: (h) => ({
    expected:
      h.kind === `default`
        ? {
            hrefs: [`/f/inter-400.woff2`, `/f/inter-700.woff2`],
            typed: true,
            crossorigin: true,
          }
        : h.kind === `weights`
          ? { hrefs: [`/f/inter-300.woff2`] }
          : h.kind === `href`
            ? { hrefs: [`/cdn/Inter-400.woff2`, `/cdn/Inter-700.woff2`] }
            : h.kind === `variable`
              ? { hrefs: [`/f/inter-var.woff2`] }
              : h.kind === `subsets`
                ? {
                    hrefs: [
                      `/f/inter-latin-400.woff2`,
                      `/f/inter-latin-700.woff2`,
                    ],
                  }
                : h.kind === `no source`
                  ? { links: `` }
                  : h.kind === `build`
                    ? {
                        links: 2,
                        builtFiles: true,
                        beforeStylesheet: true,
                        afterCharset: true,
                      }
                    : { links: 0, snippets: 1 },
  }),
  driver: async (h, observe) => {
    if (h.kind === `default`) {
      const links = fontPreloadLinks(theme, { css })
      observe(`observed`, {
        hrefs: hrefsOf(links),
        typed: preloads(links).every((l) => l.includes(`type="font/woff2"`)),
        crossorigin: preloads(links).every((l) => / crossorigin[ >]/.test(l)),
      })
    } else if (h.kind === `weights`)
      observe(`observed`, {
        hrefs: hrefsOf(fontPreloadLinks(theme, { css, weights: [300] })),
      })
    else if (h.kind === `href`)
      observe(`observed`, {
        hrefs: hrefsOf(
          fontPreloadLinks(theme, {
            href: (f) => `/cdn/${f.family}-${f.weight}.woff2`,
          })
        ),
      })
    else if (h.kind === `variable`)
      observe(`observed`, {
        hrefs: hrefsOf(
          fontPreloadLinks(theme, {
            css: `@font-face{font-family:Inter;src:url(/f/inter-var.woff2) format("woff2");font-weight:100 900}`,
          })
        ),
      })
    else if (h.kind === `subsets`) {
      // As font services publish them: one file per script, each with its
      // unicode-range, the Cyrillic subset before the Latin one.
      const face = (subset: string, range: string, w: number) =>
        `@font-face{font-family:Inter;font-style:normal;font-weight:${w};src:url(/f/inter-${subset}-${w}.woff2) format("woff2");unicode-range:${range}}`
      const subsets = [400, 700]
        .map(
          (w) =>
            face(
              `cyrillic`,
              `U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116`,
              w
            ) +
            face(`latin-ext`, `U+0100-02BA,U+02BD-02C5,U+1E00-1E9F`, w) +
            face(`latin`, `U+0000-00FF,U+0131,U+0152-0153,U+2000-206F`, w)
        )
        .join(``)
      observe(`observed`, {
        hrefs: hrefsOf(fontPreloadLinks(theme, { css: subsets })),
      })
    } else if (h.kind === `no source`)
      observe(`observed`, { links: fontPreloadLinks(theme) })
    else if (h.kind === `build`) {
      const html = await builtPage()
      const links = preloads(html)
      observe(`observed`, {
        links: links.length,
        builtFiles: hrefsOf(links.join(``)).every((u) =>
          /^\/assets\/inter-(400|700)-[\w-]+\.woff2$/.test(u)
        ),
        beforeStylesheet:
          links.length > 0 &&
          html.indexOf(links[0]) < html.indexOf(`rel="stylesheet"`),
        afterCharset:
          links.length > 0 &&
          html.indexOf(`<meta charset="utf-8">`) < html.indexOf(links[0]),
      })
    } else {
      const html = await builtPage(typographyHead({ theme, preload: false }))
      observe(`observed`, {
        links: preloads(html).length,
        snippets: count(html, `data-typography-font-loading`),
      })
    }
  },
  check: relations(`preload the first paint's faces`),
  calibrations: [
    {
      name: `the Cyrillic subset preloaded`,
      law: `preload the first paint's faces`,
      history: { enumerated: 4 },
      corrupt: corrupted(`hrefs`, [
        `/f/inter-cyrillic-400.woff2`,
        `/f/inter-cyrillic-700.woff2`,
      ]),
    },
    {
      name: `an italic face preloaded too`,
      law: `preload the first paint's faces`,
      history: { enumerated: 0 },
      corrupt: corrupted(`hrefs`, [
        `/f/inter-400.woff2`,
        `/f/inter-700.woff2`,
        `/f/inter-400i.woff2`,
      ]),
    },
    {
      name: `the build's links after the stylesheet`,
      law: `preload the first paint's faces`,
      history: { enumerated: 6 },
      corrupt: corrupted(`beforeStylesheet`, false),
    },
  ],
  timeout: 120000,
})

// 3. The snippet runs safely anywhere, and does its loads and one re-match.
interface SafetyHistory {
  name: string
  context: `no fonts` | `empty fonts` | `no FontFace` | `full`
}
oracleProperty({
  id: `font-loading-snippet-safety`,
  owns: [`src/typography/font-loading-snippet.ts#fontLoadingScript`],
  law: {
    statement: `fontLoadingScript(theme) never throws: without document.fonts, its load or forEach, or FontFace it does nothing; with them it loads every local fallback family at each weight (400, 700 and the theme's) in normal and italic, then adds and deletes one placeholder FontFace.`,
    authority,
    limits: `Run in a Node VM context with stand-ins for document.fonts and FontFace; the browsers' own behavior is the font-loading oracle's.`,
  },
  histories: {
    enumerated: [
      { name: `no document.fonts`, context: `no fonts` },
      { name: `document.fonts without load`, context: `empty fonts` },
      { name: `no FontFace`, context: `no FontFace` },
      { name: `the font API`, context: `full` },
    ] satisfies SafetyHistory[],
    states: [`observed`],
  },
  reached: () => [`observed`],
  model: (h) => ({
    expected:
      h.context === `full`
        ? {
            threw: false,
            loads: [`Inter fallback`, `Source Code Pro fallback`]
              .flatMap((f) =>
                [400, 700].flatMap((w) =>
                  [`normal`, `italic`].map((s) => `${s} ${w} 16px "${f}"`)
                )
              )
              .sort(),
            set: [`add typography rematch`, `delete typography rematch`],
          }
        : { threw: false, loads: [], set: [] },
  }),
  driver: async (h, observe) => {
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
    const context =
      h.context === `no fonts`
        ? { document: {} }
        : h.context === `empty fonts`
          ? { document: { fonts: {} } }
          : h.context === `no FontFace`
            ? { document: { fonts }, Promise, JSON }
            : { document: { fonts }, FontFace, Promise, JSON }
    let threw = false
    try {
      vm.runInNewContext(fontLoadingScript(theme), context)
    } catch {
      threw = true
    }
    await new Promise((r) => setTimeout(r, 0))
    observe(`observed`, { threw, loads: [...loads].sort(), set })
  },
  check: relations(`safe, then loads and re-matches`),
  calibrations: [
    {
      name: `throws without document.fonts`,
      law: `safe, then loads and re-matches`,
      history: { enumerated: 0 },
      corrupt: corrupted(`threw`, true),
    },
    {
      name: `the placeholder left in the set`,
      law: `safe, then loads and re-matches`,
      history: { enumerated: 3 },
      corrupt: corrupted(`set`, [`add typography rematch`]),
    },
  ],
})
