/**
 * typography.js's theme-style hooks and its default text color, received in a
 * browser through the theme's own stylesheet.
 *
 * ```ts
 * new Typography({
 *   plugins: [new CodePlugin()],              // typography-plugin-code
 *   overrideThemeStyles: ({ rhythm }) => ({ blockquote: { paddingLeft: rhythm(5 / 8) } }),
 * }).toString() // → the theme's rules, then the hooks' rules inside the same scope
 * ```
 *
 * The hooks are called as typography.js calls them (plugins, then
 * overrideStyles, then overrideThemeStyles) with the theme's own rhythm and
 * scale (rhythm(1) is one body size). Their rules come after the theme's,
 * inside the theme's scope, and win over it on the elements they select. A
 * plugin's font-size, line-height, margins and font-family on the text
 * elements the engine sizes are left out with a warning; a user's own hooks
 * are kept as written. With no bodyColor, the plain-CSS stylesheet colors its
 * text typography.js's default, hsla(0,0%,0%,0.8); an authored bodyColor wins.
 */
import fc from "fast-check"
import { afterAll } from "vitest"
import type { Browser, Page } from "playwright"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import CodePluginModule from "typography-plugin-code"
import { Typography } from "../src/typography/typography"
import type { ThemeStyleFunction } from "../src/typography/theme-overrides"
import { launchReceivingBrowser } from "./browser-launch"
import { standardsDocument } from "./standards-document"

const CodePlugin = ((CodePluginModule as unknown as { default?: unknown })
  .default ?? CodePluginModule) as new () => ThemeStyleFunction

const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: support typography.js's overrideThemeStyles and plugins (typography-plugin-code works unchanged); callbacks get the library's rhythm() (one body size); default bodyColor is typography.js's hsla(0,0%,0%,0.8) when the theme sets none. Decision by Kyle Mathews, 2026-11-21: preserve the typography.js-style API.`

type History = {
  baseFontSize: number
  baseLineHeight: number
  blockMarginBottom: number
  color: `none` | `authored`
  override: boolean
  plugin: boolean
}
const states = [
  `default color`,
  `authored color`,
  `override rules`,
  `code plugin`,
] as const

const linkColor = `rgb(58, 105, 168)` // #3A69A8, the blog's link color
const authoredColor = `rgb(20, 30, 40)`
const siteColor = `rgb(1, 2, 3)`

/** The blog's own overrideThemeStyles, in miniature. */
const overrideThemeStyles: ThemeStyleFunction = ({ rhythm }) => ({
  a: { color: `#3A69A8` },
  blockquote: { paddingLeft: rhythm(5 / 8), marginLeft: 0 },
  "h3,h4,h5,h6": { fontWeight: `normal` },
  pre: { lineHeight: 1.22 },
})

function theme(h: History, warnings: string[] = []) {
  const warn = console.warn
  console.warn = (m: unknown) => {
    warnings.push(String(m))
  }
  try {
    return new Typography({
      baseFontSize: `${h.baseFontSize}px`,
      baseLineHeight: h.baseLineHeight,
      blockMarginBottom: h.blockMarginBottom,
      ...(h.color === `authored` ? { bodyColor: authoredColor } : {}),
      ...(h.override ? { overrideThemeStyles } : {}),
      ...(h.plugin ? { plugins: [new CodePlugin()] } : {}),
    } as ConstructorParameters<typeof Typography>[0])
  } finally {
    console.warn = warn
  }
}

const markup = `<div class="typography" id="root"><div class="type-prose">
<p id="p">Body text with <a id="a" href="#">a link</a>, <a id="site" class="site-link" href="#">a site-styled link</a> and <code id="code">inline code</code>.</p>
<h3 id="h3">A third-level heading</h3>
<blockquote id="bq"><p>A quoted paragraph.</p></blockquote>
<pre id="pre"><code id="precode">const x = 1</code></pre>
</div></div>`

let browser: Browser | undefined
afterAll(async () => {
  await browser?.close()
})
async function render(css: string) {
  browser ??= await launchReceivingBrowser()
  const page: Page = await browser.newPage()
  try {
    // The site's own class rule comes first: it still outranks a hook's
    // element rule, as it outranked typography.js's global rules.
    await page.setContent(
      standardsDocument(
        `<style>.site-link { color: ${siteColor} }</style><style>${css}</style>${markup}`
      )
    )
    return await page.evaluate(() => {
      const cs = (id: string, pseudo?: string) =>
        getComputedStyle(document.getElementById(id)!, pseudo)
      return {
        rootColor: cs(`root`).color,
        pColor: cs(`p`).color,
        aColor: cs(`a`).color,
        siteColor: cs(`site`).color,
        bqPaddingLeft: cs(`bq`).paddingLeft,
        bqMarginLeft: cs(`bq`).marginLeft,
        h3Weight: cs(`h3`).fontWeight,
        preFontSize: cs(`pre`).fontSize,
        preLineHeight: cs(`pre`).lineHeight,
        prePadding: cs(`pre`).paddingTop,
        preOverflow: cs(`pre`).overflow,
        preRadius: cs(`pre`).borderTopLeftRadius,
        preCodeLineHeight: cs(`precode`).lineHeight,
        codeRadius: cs(`code`).borderTopLeftRadius,
        codeBackground: cs(`code`).backgroundColor,
        codeFamily: cs(`code`).fontFamily,
        codeBefore: cs(`code`, `::before`).content,
        preCodeBefore: cs(`precode`, `::before`).content,
      }
    })
  } finally {
    await page.close()
  }
}

type Received = Awaited<ReturnType<typeof render>>
type Observed = {
  css: string
  json: string
  warnings: string[]
  received: Received
  /** The same theme without its hooks (the engine's own values). */
  plain: Received
  rhythm58: string
  rhythmBlock: string
}

const px = (v: string) => Number.parseFloat(v)
const near = (a: number, b: number, d = 0.05) => Math.abs(a - b) <= d

oracleProperty({
  id: `typography-js-compat`,
  timeout: 240000,
  owns: [
    `src/typography/theme-overrides.ts`,
    `src/typography/typography.ts#Typography`,
  ],
  law: {
    statement: `For every theme, typography.js's plugins, overrideStyles and overrideThemeStyles are called with the theme's rhythm and scale, and their rules are emitted after the theme's rules inside the theme's scope in toString() and toJSON(), and win over the theme's rules on the elements they select, while a site's own class rules still outrank them as they outranked typography.js's global rules (the blog's link color, blockquote padding of rhythm(5/8) and zero margin, normal h3 weight and a 1.22 pre line height); typography-plugin-code's rules apply (3px radius and gray-percentage's gray(96), hsla(0,0%,0%,0.04), as the background of inline code, a scrolling pre padded by rhythm(blockMarginBottom), no-break spaces around inline code but not inside pre) while its font-family and line-heights on code and pre are left out with a warning naming them, so code and pre keep the engine's values; and with no bodyColor the plain-CSS stylesheet's text is hsla(0,0%,0%,0.8), an authored bodyColor winning.`,
    authority,
    limits: `One theme family (no measured fonts: the deterministic Inter reference), base 14–22px, leading 1.3–1.6, block margin 0.75–1.25 (and 0.85); the blog's override rules and typography-plugin-code 1.0.0-alpha.0; the plain-CSS stylesheet (toString with the default scope); one browser per run. Component-library adapters, other plugins, responsive variants and nested scopes are not covered.`,
  },
  histories: {
    arbitrary: fc.record({
      baseFontSize: fc.integer({ min: 14, max: 22 }),
      baseLineHeight: fc.constantFrom(1.3, 1.45, 1.6),
      blockMarginBottom: fc.constantFrom(0.75, 0.85, 1, 1.25),
      color: fc.constantFrom(`none` as const, `authored` as const),
      override: fc.boolean(),
      plugin: fc.boolean(),
    }),
    runs: 6,
    fixedSeeds: [20261212],
    bases: 1,
    states: [...states],
    constructed: [
      {
        name: `default color`,
        enters: [`default color`],
        build: (h: History): History => ({ ...h, color: `none` }),
      },
      {
        name: `authored color`,
        enters: [`authored color`],
        build: (h: History): History => ({ ...h, color: `authored` }),
      },
      {
        name: `override rules`,
        enters: [`override rules`],
        build: (h: History): History => ({ ...h, override: true }),
      },
      {
        name: `code plugin`,
        enters: [`code plugin`],
        build: (h: History): History => ({ ...h, plugin: true }),
      },
      {
        name: `the blog's theme`,
        enters: [`default color`, `override rules`, `code plugin`],
        build: (): History => ({
          baseFontSize: 18,
          baseLineHeight: 1.45,
          blockMarginBottom: 0.85,
          color: `none`,
          override: true,
          plugin: true,
        }),
      },
    ],
  },
  reached: (h) => [
    h.color === `none` ? `default color` : `authored color`,
    ...(h.override ? [`override rules`] : []),
    ...(h.plugin ? [`code plugin`] : []),
  ],
  model: (h) => h,
  driver: async (h, observe) => {
    const warnings: string[] = []
    const t = theme(h, warnings)
    const plainTheme = theme({ ...h, override: false, plugin: false })
    const warn = console.warn
    console.warn = (m: unknown) => {
      warnings.push(String(m))
    }
    let css: string
    try {
      css = t.toString()
    } finally {
      console.warn = warn
    }
    observe(`received`, {
      css,
      json: JSON.stringify(t.toJSON()),
      warnings,
      received: await render(css),
      plain: await render(plainTheme.toString()),
      rhythm58: t.rhythm(5 / 8),
      rhythmBlock: t.rhythm(h.blockMarginBottom),
    } satisfies Observed)
  },
  check: (h, trace) => {
    const o = trace[0]?.value as Observed
    const r = o.received
    if (h.color === `none` && r.rootColor !== `rgba(0, 0, 0, 0.8)`)
      return violation(
        `received`,
        `default text color is ${r.rootColor}, not typography.js's hsla(0,0%,0%,0.8)`,
        `default body color`
      )
    if (h.color === `authored` && r.rootColor !== authoredColor)
      return violation(
        `received`,
        `authored bodyColor lost: ${r.rootColor}`,
        `default body color`
      )
    if (h.override || h.plugin) {
      const scopes = o.css.match(
        /@scope \([^)]*\) to \(\[data-typography-scope\]\)/g
      )
      const last = o.css.lastIndexOf(`@scope`)
      const tail = o.css.slice(last)
      const marker = h.override ? `blockquote` : `border-radius: 3px`
      if (!scopes || scopes.length < 2 || !tail.includes(marker))
        return violation(
          `received`,
          `the hooks' rules are not a scoped block after the theme's rules`,
          `hook rules after the theme`
        )
      if (!o.json.includes(`:scope`) && !o.json.includes(`.typography `))
        return violation(
          `received`,
          `toJSON() lacks the hooks' rules`,
          `hook rules after the theme`
        )
    }
    if (h.override && r.siteColor !== siteColor)
      return violation(
        `received`,
        `a hook's a { color } outranks the site's own .site-link rule (${r.siteColor})`,
        `site styles keep their rank`
      )
    if (h.override) {
      const wrong = [
        r.aColor !== linkColor && `link color ${r.aColor}`,
        !near(px(r.bqPaddingLeft), px(o.rhythm58)) &&
          `blockquote padding ${r.bqPaddingLeft} (rhythm(5/8) = ${o.rhythm58})`,
        px(r.bqMarginLeft) !== 0 && `blockquote margin ${r.bqMarginLeft}`,
        r.h3Weight !== `400` && `h3 weight ${r.h3Weight}`,
        !near(px(r.preLineHeight), 1.22 * px(r.preFontSize), 0.1) &&
          `pre line height ${r.preLineHeight} at ${r.preFontSize}`,
      ].filter(Boolean)
      if (wrong.length)
        return violation(
          `received`,
          `override rules do not win: ${wrong.join(`; `)}`,
          `override rules win`
        )
    }
    if (h.plugin) {
      const wrong = [
        r.codeRadius !== `3px` && `code radius ${r.codeRadius}`,
        r.codeBackground !== `rgba(0, 0, 0, 0.04)` &&
          `code background ${r.codeBackground}`,
        r.preOverflow !== `auto` && `pre overflow ${r.preOverflow}`,
        r.preRadius !== `3px` && `pre radius ${r.preRadius}`,
        !near(px(r.prePadding), px(o.rhythmBlock)) &&
          `pre padding ${r.prePadding} (rhythm = ${o.rhythmBlock})`,
        r.codeBefore !== `" "` && `code ::before ${r.codeBefore}`,
        r.preCodeBefore !== `none` && `pre code ::before ${r.preCodeBefore}`,
        r.codeFamily !== o.plain.codeFamily &&
          `code font-family ${r.codeFamily} (engine: ${o.plain.codeFamily})`,
        !h.override &&
          r.preLineHeight !== o.plain.preLineHeight &&
          `pre line height ${r.preLineHeight} (engine: ${o.plain.preLineHeight})`,
        r.preCodeLineHeight !== o.plain.preCodeLineHeight &&
          !h.override &&
          `pre code line height ${r.preCodeLineHeight}`,
      ].filter(Boolean)
      if (wrong.length)
        return violation(
          `received`,
          `the code plugin is not received as stated: ${wrong.join(`; `)}`,
          `code plugin`
        )
      const warned = o.warnings.join(` `)
      if (!/font-family/.test(warned) || !/line-height/.test(warned))
        return violation(
          `received`,
          `no warning names the plugin's skipped font-family and line-height (${warned || `none`})`,
          `code plugin`
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `engine color as the default`,
      law: `default body color`,
      history: { constructed: `default color` },
      corrupt: (trace) =>
        trace.map((t) => {
          const o = t.value as Observed
          return {
            ...t,
            value: {
              ...o,
              received: { ...o.received, rootColor: `rgb(0, 0, 0)` },
            },
          }
        }),
    },
    {
      name: `hooks inside the theme's block`,
      law: `hook rules after the theme`,
      history: { constructed: `override rules` },
      corrupt: (trace) =>
        trace.map((t) => {
          const o = t.value as Observed
          return {
            ...t,
            value: { ...o, css: o.css.slice(0, o.css.lastIndexOf(`@scope`)) },
          }
        }),
    },
    {
      name: `a hook rule over the site's class`,
      law: `site styles keep their rank`,
      history: { constructed: `override rules` },
      corrupt: (trace) =>
        trace.map((t) => {
          const o = t.value as Observed
          return {
            ...t,
            value: { ...o, received: { ...o.received, siteColor: linkColor } },
          }
        }),
    },
    {
      name: `an override that loses`,
      law: `override rules win`,
      history: { constructed: `override rules` },
      corrupt: (trace) =>
        trace.map((t) => {
          const o = t.value as Observed
          return {
            ...t,
            value: { ...o, received: { ...o.received, h3Weight: `700` } },
          }
        }),
    },
    {
      name: `a plugin font-family that leaks`,
      law: `code plugin`,
      history: { constructed: `code plugin` },
      corrupt: (trace) =>
        trace.map((t) => {
          const o = t.value as Observed
          return {
            ...t,
            value: {
              ...o,
              received: {
                ...o.received,
                codeFamily: `"SFMono-Regular", monospace`,
              },
            },
          }
        }),
    },
    {
      name: `no warning`,
      law: `code plugin`,
      history: { constructed: `code plugin` },
      corrupt: (trace) =>
        trace.map((t) => {
          const o = t.value as Observed
          return { ...t, value: { ...o, warnings: [] } }
        }),
    },
  ],
})
