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
 * plugin's font-size, margins and font-family on the text elements the
 * engine sizes are left out with a warning, and so is line-height outside a
 * code block (inside pre the plugin's line-height and background apply); a
 * user's own hooks are kept as written. A hook rule outranks a theme rule
 * only for the properties they compete on, so a plugin's own more specific
 * rule (pre code { background: none }) still beats its general one.
 *
 * The theme's flow element rules weigh only their own selector, as
 * typography.js's bare element rules did, so a site's class rule (0,1,0)
 * outranks them. With no bodyColor, the plain-CSS stylesheet colors its text
 * typography.js's default, hsla(0,0%,0%,0.8); an authored bodyColor wins. And
 * the plain-CSS stylesheet carries typography.js's base reset (html
 * border-box, everything else inheriting it, body margin 0) unless baseReset
 * is false.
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

const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: support typography.js's overrideThemeStyles and plugins (typography-plugin-code works unchanged); callbacks get the library's rhythm() (one body size); default bodyColor is typography.js's hsla(0,0%,0%,0.8) when the theme sets none. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the typography.js-style API emits typography.js's base reset by default (html box-sizing border-box, *, *::before, *::after inherit; body margin 0), with an option to turn it off; the adapters keep their host's reset. Blog-port fixes, 2026-12-12: the flow's element rules weigh only their own selector so a site's class rules win, as over typography.js's bare element rules; a plugin's code-block line-height and its pre code background reset apply as in typography.js. Decision by Kyle Mathews, 2026-11-21: preserve the typography.js-style API.`

type History = {
  baseFontSize: number
  baseLineHeight: number
  blockMarginBottom: number
  color: `none` | `authored`
  override: boolean
  plugin: boolean
  reset: `default` | `off`
}
const states = [
  `default color`,
  `authored color`,
  `override rules`,
  `code plugin`,
  `reset off`,
] as const

const linkColor = `rgb(58, 105, 168)` // #3A69A8, the blog's link color
const authoredColor = `rgb(20, 30, 40)`
const siteColor = `rgb(1, 2, 3)`
/** A site's own class rules (0,1,0) on flow elements, placed before the theme. */
const siteRules = `.site-link { color: ${siteColor} } .site-h3 { margin-top: 7px; margin-bottom: 9px; font-size: 31px } .site-p { margin-bottom: 11px; font-size: 13px }`

/** The blog's own overrideThemeStyles, in miniature. */
const overrideThemeStyles: ThemeStyleFunction = ({ rhythm }) => ({
  a: { color: `#3A69A8` },
  blockquote: { paddingLeft: rhythm(5 / 8), marginLeft: 0 },
  "h3,h4,h5,h6": { fontWeight: `normal` },
  pre: { lineHeight: 1.22 },
  // Merges into the code plugin's own tt,code rule, as on the blog.
  "tt,code": { fontSize: `85%` },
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
      ...(h.reset === `off` ? { baseReset: false } : {}),
    } as ConstructorParameters<typeof Typography>[0])
  } finally {
    console.warn = warn
  }
}

const markup = `<div class="typography" id="root"><div class="type-prose">
<p id="p">Body text with <a id="a" href="#">a link</a>, <a id="site" class="site-link" href="#">a site-styled link</a> and <code id="code">inline code</code>.</p>
<h3 id="h3">A third-level heading</h3>
<h3 id="sh3" class="site-h3">A site-styled heading</h3>
<p id="sp" class="site-p">A site-styled paragraph.</p>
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
        `<style>${siteRules}</style><style>${css}</style>${markup}`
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
        preCodeFontSize: cs(`precode`).fontSize,
        preCodeBackground: cs(`precode`).backgroundColor,
        siteH3: [
          cs(`sh3`).marginTop,
          cs(`sh3`).marginBottom,
          cs(`sh3`).fontSize,
        ].join(` `),
        siteP: [cs(`sp`).marginBottom, cs(`sp`).fontSize].join(` `),
        // The same heading without a site class: the theme's flow values.
        flowH3: [
          cs(`h3`).marginTop,
          cs(`h3`).marginBottom,
          cs(`h3`).fontSize,
        ].join(` `),
        htmlBoxSizing: getComputedStyle(document.documentElement).boxSizing,
        pBoxSizing: cs(`p`).boxSizing,
        bodyMargin: getComputedStyle(document.body).marginTop,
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
    statement: `For every theme, typography.js's plugins, overrideStyles and overrideThemeStyles are called with the theme's rhythm and scale, and their rules are emitted after the theme's rules inside the theme's scope in toString() and toJSON(), and win over the theme's rules on the elements they select, while a site's own class rules still outrank them as they outranked typography.js's global rules (the blog's link color, blockquote padding of rhythm(5/8) and zero margin, normal h3 weight and a 1.22 pre line height); typography-plugin-code's rules apply (3px radius and gray-percentage's gray(96), hsla(0,0%,0%,0.04), as the background of inline code but none on code inside pre, a scrolling pre padded by rhythm(blockMarginBottom), code inside pre at 1.42 line heights and pre at 1.42 unless the site's override sets it, no-break spaces around inline code but not inside pre) while its font-family on code is left out with a warning naming it, so code keeps the engine's family; a site's own class rule (0,1,0) on a flow heading or paragraph, placed before the theme, sets its margins and font size over the theme's flow rules; with no bodyColor the plain-CSS stylesheet's text is hsla(0,0%,0%,0.8), an authored bodyColor winning; and the plain-CSS stylesheet carries typography.js's base reset (html box-sizing border-box, everything inheriting it, body margin 0) unless baseReset is false.`,
    authority,
    limits: `One theme family (no measured fonts: the deterministic Inter reference), base 14–22px, leading 1.3–1.6, block margin 0.75–1.25 (and 0.85); the blog's override rules and typography-plugin-code 1.0.0-alpha.0; the plain-CSS stylesheet (toString with the default scope); one browser per run. The site class rules sit on a flow h3 and p that are not the flow's last child (a last child's reset ties a single class and wins by scope proximity). The base reset is in toString() only, not toJSON(). Component-library adapters, other plugins, responsive variants and nested scopes are not covered.`,
  },
  histories: {
    arbitrary: fc.record({
      baseFontSize: fc.integer({ min: 14, max: 22 }),
      baseLineHeight: fc.constantFrom(1.3, 1.45, 1.6),
      blockMarginBottom: fc.constantFrom(0.75, 0.85, 1, 1.25),
      color: fc.constantFrom(`none` as const, `authored` as const),
      override: fc.boolean(),
      plugin: fc.boolean(),
      reset: fc.constantFrom(`default` as const, `off` as const),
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
        name: `reset off`,
        enters: [`reset off`],
        build: (h: History): History => ({ ...h, reset: `off` }),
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
          reset: `default`,
        }),
      },
    ],
  },
  reached: (h) => [
    h.color === `none` ? `default color` : `authored color`,
    ...(h.override ? [`override rules`] : []),
    ...(h.plugin ? [`code plugin`] : []),
    ...(h.reset === `off` ? [`reset off`] : []),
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
    if (r.siteH3 !== `7px 9px 31px` || r.siteP !== `11px 13px`)
      return violation(
        `received`,
        `the theme's flow rules outrank the site's own class rules: h3 ${r.siteH3} (site: 7px 9px 31px), p ${r.siteP} (site: 11px 13px)`,
        `site classes outrank flow rules`
      )
    if (
      h.reset === `default` &&
      (r.htmlBoxSizing !== `border-box` ||
        r.pBoxSizing !== `border-box` ||
        r.bodyMargin !== `0px`)
    )
      return violation(
        `received`,
        `typography.js's base reset is missing: html ${r.htmlBoxSizing}, p ${r.pBoxSizing}, body margin ${r.bodyMargin}`,
        `base reset`
      )
    if (
      h.reset === `off` &&
      (r.htmlBoxSizing !== `content-box` || r.bodyMargin === `0px`)
    )
      return violation(
        `received`,
        `baseReset: false still resets: html ${r.htmlBoxSizing}, body margin ${r.bodyMargin}`,
        `base reset`
      )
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
          !near(px(r.preLineHeight), 1.42 * px(r.preFontSize), 0.1) &&
          `pre line height ${r.preLineHeight} (the plugin's 1.42 at ${r.preFontSize})`,
        !near(px(r.preCodeLineHeight), 1.42 * px(r.preCodeFontSize), 0.1) &&
          `pre code line height ${r.preCodeLineHeight} (the plugin's 1.42 at ${r.preCodeFontSize})`,
        r.preCodeBackground !== `rgba(0, 0, 0, 0)` &&
          `pre code background ${r.preCodeBackground} (the plugin's none)`,
      ].filter(Boolean)
      if (wrong.length)
        return violation(
          `received`,
          `the code plugin is not received as stated: ${wrong.join(`; `)}`,
          `code plugin`
        )
      const warned = o.warnings.join(` `)
      if (!/font-family/.test(warned) || /line-height/.test(warned))
        return violation(
          `received`,
          `the warning does not name exactly the plugin's skipped font-family (${warned || `none`})`,
          `code plugin`
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `a flow rule over the site's class`,
      law: `site classes outrank flow rules`,
      history: { constructed: `default color` },
      corrupt: (trace) =>
        trace.map((t) => {
          const o = t.value as Observed
          return {
            ...t,
            value: {
              ...o,
              received: { ...o.received, siteH3: o.received.flowH3 },
            },
          }
        }),
    },
    {
      name: `no base reset`,
      law: `base reset`,
      history: { constructed: `the blog's theme` },
      corrupt: (trace) =>
        trace.map((t) => {
          const o = t.value as Observed
          return {
            ...t,
            value: { ...o, received: { ...o.received, bodyMargin: `8px` } },
          }
        }),
    },
    {
      name: `a reset that cannot be turned off`,
      law: `base reset`,
      history: { constructed: `reset off` },
      corrupt: (trace) =>
        trace.map((t) => {
          const o = t.value as Observed
          return {
            ...t,
            value: {
              ...o,
              received: {
                ...o.received,
                htmlBoxSizing: `border-box`,
                bodyMargin: `0px`,
              },
            },
          }
        }),
    },
    {
      name: `pre code keeps the inline chip`,
      law: `code plugin`,
      history: { constructed: `the blog's theme` },
      corrupt: (trace) =>
        trace.map((t) => {
          const o = t.value as Observed
          return {
            ...t,
            value: {
              ...o,
              received: {
                ...o.received,
                preCodeBackground: `rgba(0, 0, 0, 0.04)`,
              },
            },
          }
        }),
    },
    {
      name: `pre code at pre's line height`,
      law: `code plugin`,
      history: { constructed: `the blog's theme` },
      corrupt: (trace) =>
        trace.map((t) => {
          const o = t.value as Observed
          return {
            ...t,
            value: {
              ...o,
              received: {
                ...o.received,
                preCodeLineHeight: `${1.22 * px(o.received.preCodeFontSize)}px`,
              },
            },
          }
        }),
    },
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
