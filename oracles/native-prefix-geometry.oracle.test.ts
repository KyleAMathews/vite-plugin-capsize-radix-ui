// oracle-browsers: chromium

/**
 * Native responsive Text/Heading blocks and inline Text retain authored
 * reference leading through native prefixes and cumulative theme minima.
 * Mixed inline code keeps that line advance; profiles remain exterior.
 *
 * theme.toString({adapter:'radix'}) // → two-line blocks keep active leading plus authored first/last reserves
 * // → inline Text and mixed code keep the same authored baseline advance
 *
 * A native size-prefix changes the requested reference size even when the theme
 * query has not changed. For every finite Inter-reference block here, its line
 * height is reference size times authored leading, and its two-line exterior
 * height is one line advance plus (above+below) reference cap heights and twice
 * the bleed. The existing2026-11-21reference/profile and2026-11-24cumulative SSR
 * decisions by Kyle Mathews (GitHub KyleAMathews) own these public measures.
 *
 * The model reads only input widths, public native size steps and profile
 * numbers;1490/2048is the frozen Inter reference cap ratio. Real Radix CSS and
 * an exact supplied Inter face receive public CSS once. This directly observes
 * geometry omitted by the separate native source/code glyph-advance receiver.
 * A separate inline cut uses real Radix p/span Text with plain/mixed code under
 * the same numeric-leading law; source computed leading and line boxes are
 * public observations, while an inline code implementation's chosen line-height
 * value is free. Chromium/macOS, three block profiles, two inline profiles and
 * both query axes;
 * paint, clipping, other families/hosts/OS and older engines remain separate.
 */
import fs from "node:fs"
import { createRequire } from "node:module"
import { beforeAll, afterAll } from "vitest"
import { chromium, type Browser } from "playwright"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { Typography } from "../src/typography"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import { literalSize } from "./font-size-grid-model"
import { settle } from "./settle"
const require = createRequire(
  new URL(`../example/package.json`, import.meta.url)
)
const nativeCSS = fs.readFileSync(
  require.resolve(`@radix-ui/themes/styles.css`),
  `utf8`
)
const face = codeFontSources().find(
  (font) =>
    font.family === `inter` && font.weight === 400 && font.style === `normal`
)!
const fontCSS = `@font-face{font-family:inter;src:url(data:font/woff2;base64,${face.base64});font-weight:400;font-style:normal;font-display:block}`
const profiles = [
  { above: 1.3, below: 0.3, bleed: 2 },
  { above: 1.5, below: 0.45, bleed: 2 },
  { above: 2.4, below: 0.7, bleed: 2 },
]
const histories = profiles.flatMap((profile, index) =>
  [false, true].map((container) => ({ profile, index, container }))
)
type History = (typeof histories)[number]
const widths = [519, 520, 599, 600, 601, 767, 768, 769, 599]
const model = (h: History) =>
  widths.map((width) => {
    const patched = width >= 600,
      body = patched ? 18 : 14
    const nativeWidth = h.container ? 1200 : width
    return {
      width,
      samples: [`body`, `heading`, `body-stack`, `heading-stack`].map(
        (role) => {
          const stacked = role.endsWith(`-stack`)
          const step = role.startsWith(`body`)
            ? nativeWidth < 520
              ? 0
              : nativeWidth < 768
                ? 0.5
                : -0.25
            : nativeWidth < 520
              ? 0.75
              : nativeWidth < 768
                ? 1.5
                : 0.25
          // The font size is a snapped literal; the line box is leading times
          // the raw calc size.
          const raw = body * 2 ** step,
            size = literalSize(raw),
            leading = role.startsWith(`body`)
              ? patched
                ? 1.8
                : 1.6
              : patched
                ? 1.35
                : 1.2
          const line = raw * leading,
            cap = (size * 1490) / 2048
          return {
            role,
            size,
            line,
            // A block in the scope's block flow is its reference line box
            // (amended 2026-12-16: decision by Kyle Mathews, GitHub
            // KyleAMathews, flow blocks are reference line boxes); in a native
            // stack it keeps the two-line exterior profile.
            height: stacked
              ? line +
                (h.profile.above + h.profile.below) * cap +
                2 * h.profile.bleed
              : (line + cap) / 2 + line + Math.max(0, (line - cap) / 2),
          }
        }
      ),
    }
  })
let browser: Browser
beforeAll(async () => {
  browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH ||
      `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`,
    headless: true,
  })
})
afterAll(async () => browser?.close())
type Frame = {
  width: number
  samples: { role: string; size: number; line: number; height: number }[]
}
oracleProperty<History, ReturnType<typeof model>>({
  id: `native-prefix-profile-geometry`,
  owns: [
    `src/typography/native-control-source.ts#plainNativeReferenceQueries`,
    `src/typography/stylesheet.ts#renderStylesheetSnapshots`,
  ],
  law: {
    statement: `For every finite native Inter-reference block, prefixes and cumulative theme minima select the authored line advance at every retained resize and return, with the two-line exterior profile in a native stack and the reference line box in the scope's block flow.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21: translate ordinary Inter reference sizing/leading with exterior-only profiles;2026-11-24: cumulative SSR recipes recompute role/leading/profile relationships. Public nine-step typography scale and CSS line/profile composition. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-16: flow blocks are reference line boxes; standalone and stacked text keeps its protected box.`,
    limits: `Chromium/macOS, exact Inter400normal, two-line Text/Heading, three profiles, native520/768and theme600px minima; no paint/clipping/other source/OS/older-engine claim.`,
  },
  histories: {
    enumerated: histories,
    states: [
      `compact`,
      `regular`,
      `extended`,
      `viewport`,
      `container`,
      `native-prefix`,
      `theme-minimum`,
      `return`,
    ],
  },
  label: (h) => `${h.index}/${h.container}`,
  model,
  reached: (h, trace) => {
    const frames = (trace[0]?.value as { frames?: Frame[] })?.frames
    return [
      [`compact`, `regular`, `extended`][h.index],
      h.container ? `container` : `viewport`,
      ...(frames?.length === widths.length
        ? [`native-prefix`, `theme-minimum`, `return`]
        : []),
    ]
  },
  driver: async (h, observe) => {
    let css: string
    try {
      const theme = new Typography(
        {
          bodyFontFamily: [`inter`],
          headerFontFamily: [`inter`],
          headerWeight: 400,
          baseFontSize: `14px`,
          baseLineHeight: 1.6,
          headerLineHeight: 1.2,
          profile: h.profile,
          responsive: {
            ...(h.container ? { container: `article` } : {}),
            breakpoints: [
              {
                minWidth: 600,
                options: {
                  baseFontSize: `18px`,
                  baseLineHeight: 1.8,
                  headerLineHeight: 1.35,
                },
              },
            ],
          },
        },
        { fonts: codeAnchors }
      )
      css = theme.toString({ adapter: `radix`, scope: `.target` })
    } catch (error) {
      observe(`resized`, { subjectError: String(error) })
      return
    }
    const page = await browser.newPage()
    try {
      await page.setContent(
        `<!doctype html><html lang="en"><style>${fontCSS}${nativeCSS}.container{container:article / inline-size}</style><style>${css}</style><div class="container"><div class="target radix-themes" data-is-root-theme="true" data-typography-scope><p data-role="body" class="rt-Text rt-r-size-3 xs:rt-r-size-5 sm:rt-r-size-2">Agypqj<br>Agypqj</p><h2 data-role="heading" class="rt-Heading rt-r-size-6 xs:rt-r-size-8 sm:rt-r-size-4">Agypqj<br>Agypqj</h2><div class="rt-Flex" style="display:flex;flex-direction:column"><p data-role="body-stack" class="rt-Text rt-r-size-3 xs:rt-r-size-5 sm:rt-r-size-2">Agypqj<br>Agypqj</p><h2 data-role="heading-stack" class="rt-Heading rt-r-size-6 xs:rt-r-size-8 sm:rt-r-size-4">Agypqj<br>Agypqj</h2></div></div></div>`
      )
      await page.evaluate(() => document.fonts.ready)
      if (!(await page.evaluate(() => document.fonts.check(`14px inter`))))
        throw Error(`Inter receiver face did not load`)
      const frames: Frame[] = []
      for (const width of widths) {
        await page.setViewportSize({
          width: h.container ? 1200 : width,
          height: 1200,
        })
        await page.locator(`.container`).evaluate((element, width) => {
          ;(element as HTMLElement).style.width = `${width}px`
        }, width)
        // A breakpoint can switch to a face first used at this width.
        await settle(page)
        frames.push(
          await page.evaluate(
            (width) => ({
              width,
              samples: [...document.querySelectorAll(`[data-role]`)].map(
                (element) => {
                  const style = getComputedStyle(element)
                  return {
                    role: element.getAttribute(`data-role`)!,
                    size: parseFloat(style.fontSize),
                    line: parseFloat(style.lineHeight),
                    height: element.getBoundingClientRect().height,
                  }
                }
              ),
            }),
            width
          )
        )
      }
      observe(`resized`, { frames })
    } finally {
      await page.close()
    }
  },
  check: (_h, trace, expected) => {
    const result = trace[0]?.value as {
      subjectError?: string
      frames?: Frame[]
    }
    const fail = (message: string) =>
      violation(`resized`, message, `native prefix profile`)
    if (result?.subjectError || result?.frames?.length !== expected.length)
      return fail(`subject did not publish:${JSON.stringify(result)}`)
    for (const [i, frame] of result.frames.entries())
      for (const sample of expected[i].samples) {
        const found = frame.samples.find((s) => s.role === sample.role)
        if (!found) return fail(`missing ${sample.role}`)
        for (const key of [`size`, `line`, `height`] as const)
          if (
            !Number.isFinite(found[key]) ||
            Math.abs(found[key] - sample[key]) >
              (key === `height` ? 0.12 : 0.02)
          )
            return fail(
              `${frame.width}/${sample.role}/${key}:${found[key]} != ${sample[key]}`
            )
      }
    return pass
  },
  calibrations: [
    {
      name: `subject fails to construct its valid packet`,
      law: `native prefix profile`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((observation) => ({
          ...observation,
          value: { subjectError: `controlled subject failure` },
        })),
    },
    {
      name: `missing native profile reserve`,
      law: `native prefix profile`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((observation) => {
          const value = structuredClone(observation.value) as {
            frames: Frame[]
          }
          value.frames[1].samples[0].height += 4
          return { ...observation, value }
        }),
    },
  ],
})

// This property reuses the authored reference model but adds a real inline
// receiving cut. A p Text in the scope's block flow is its reference line box
// (amended 2026-12-16: flow blocks are reference line boxes); its span Text and code
// children must preserve the same authored baseline advance. No product token
// or particular inline-code computed line-height representation is observed.
const React = require(`react`)
const native = require(`@radix-ui/themes`)
const { renderToStaticMarkup } = require(`react-dom/server`)
const inlineSizes = { initial: `3`, xs: `5`, sm: `2` }
const inlineMarkup = renderToStaticMarkup(
  React.createElement(
    native.Theme,
    { className: `inline-target`, "data-typography-scope": `` },
    ...[`plain`, `mixed`].map((kind) =>
      React.createElement(
        native.Text,
        { key: kind, as: `p`, size: inlineSizes, "data-inline-host": kind },
        React.createElement(
          native.Text,
          { as: `span`, size: inlineSizes, "data-inline-text": kind },
          React.createElement(`span`, { "data-inline-first": kind }, `Agypqj`),
          ...(kind === `mixed`
            ? [React.createElement(`code`, { key: `first-code` }, ` x`)]
            : []),
          React.createElement(`br`),
          React.createElement(`span`, { "data-inline-last": kind }, `Agypqj`),
          ...(kind === `mixed`
            ? [React.createElement(`code`, { key: `last-code` }, ` x`)]
            : [])
        )
      )
    )
  )
)
const inlineHistories = histories.filter((h) => h.index !== 1)
// The inline hosts are block-flow children of their scope, so their box is
// the reference line box (amended 2026-12-16).
const inlineModel = (h: History) =>
  model(h).map((frame) => ({
    width: frame.width,
    ...frame.samples.find((sample) => sample.role === `body`)!,
  }))
type InlineFrame = {
  width: number
  size: number
  line: number
  plainAdvance: number
  mixedAdvance: number
  plainHeight: number
  mixedHeight: number
}
oracleProperty<History, ReturnType<typeof inlineModel>>({
  id: `native-prefix-inline-leading`,
  owns: [
    `src/typography/native-control-source.ts#plainNativeReferenceQueries`,
    `src/typography/stylesheet.ts#renderStylesheetSnapshots`,
  ],
  law: {
    statement: `For every finite real native Text history here, inline source and mixed source/code lines retain the authored reference line advance and their enclosing block-flow p's reference line box through native prefixes, cumulative theme minima and return.`,
    authority: `docs/typography-engine.md#reference-sizing: explicit numeric line height is reference size times chosen ratio; #automatic-inline-code: inline code preserves enclosing line height. docs/component-integrations.md: explicit body/heading leading stays independent of exterior profiles. docs/responsive-recipes.md: size/line heights resolve cumulatively. Existing Kyle Mathews2026-11-21/24 native reference and responsive-code leading decisions. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-16: flow blocks are reference line boxes.`,
    limits: `Chromium/macOS, exact Inter400normal, real Radix Text p/span and ordinary inline code, compact/extended profiles, initial3/xs5/sm2and native520/768versus theme600minima; no arbitrary CSS overrides, paint/loading, other hosts/OS or older-engine claim.`,
  },
  histories: {
    enumerated: inlineHistories,
    states: [
      `compact`,
      `extended`,
      `viewport`,
      `container`,
      `native-prefix`,
      `theme-minimum`,
      `plain-inline`,
      `mixed-code`,
      `return`,
    ],
  },
  label: (h) => `${h.index}/${h.container}`,
  model: inlineModel,
  reached: (h, trace) => {
    const frames = (trace[0]?.value as { frames?: InlineFrame[] })?.frames
    return [
      h.index === 0 ? `compact` : `extended`,
      h.container ? `container` : `viewport`,
      ...(frames?.length === widths.length
        ? [
            ...(!h.container ? [`native-prefix`] : []),
            `theme-minimum`,
            `plain-inline`,
            `mixed-code`,
            `return`,
          ]
        : []),
    ]
  },
  driver: async (h, observe) => {
    let css: string
    try {
      css = new Typography(
        {
          bodyFontFamily: [`inter`],
          headerFontFamily: [`inter`],
          codeFontFamily: [`inter`],
          headerWeight: 400,
          baseFontSize: `14px`,
          baseLineHeight: 1.6,
          headerLineHeight: 1.2,
          profile: h.profile,
          responsive: {
            ...(h.container ? { container: `article` } : {}),
            breakpoints: [
              {
                minWidth: 600,
                options: {
                  baseFontSize: `18px`,
                  baseLineHeight: 1.8,
                  headerLineHeight: 1.35,
                },
              },
            ],
          },
        },
        { fonts: codeAnchors }
      ).toString({ adapter: `radix`, scope: `.inline-target` })
    } catch (error) {
      observe(`resized`, { subjectError: String(error) })
      return
    }
    const page = await browser.newPage()
    try {
      await page.setContent(
        `<!doctype html><html lang="en"><style>${fontCSS}${nativeCSS}.container{container:article / inline-size}</style><style>${css}</style><div class="container">${inlineMarkup}</div>`
      )
      await page.evaluate(() => document.fonts.ready)
      if (!(await page.evaluate(() => document.fonts.check(`14px inter`))))
        throw Error(`Inter receiver face did not load`)
      const frames: InlineFrame[] = []
      for (const width of widths) {
        await page.setViewportSize({
          width: h.container ? 1200 : width,
          height: 1200,
        })
        await page.locator(`.container`).evaluate((element, width) => {
          ;(element as HTMLElement).style.width = `${width}px`
        }, width)
        // A breakpoint can switch to a face first used at this width.
        await settle(page)
        frames.push(
          await page.evaluate((width) => {
            const get = (attribute: string, kind: string) =>
              document.querySelector(`[${attribute}="${kind}"]`)!
            const advance = (kind: string) =>
              get(`data-inline-last`, kind).getBoundingClientRect().top -
              get(`data-inline-first`, kind).getBoundingClientRect().top
            const style = getComputedStyle(get(`data-inline-text`, `plain`))
            return {
              width,
              size: parseFloat(style.fontSize),
              line: parseFloat(style.lineHeight),
              plainAdvance: advance(`plain`),
              mixedAdvance: advance(`mixed`),
              plainHeight: get(
                `data-inline-host`,
                `plain`
              ).getBoundingClientRect().height,
              mixedHeight: get(
                `data-inline-host`,
                `mixed`
              ).getBoundingClientRect().height,
            }
          }, width)
        )
      }
      observe(`resized`, { frames })
    } finally {
      await page.close()
    }
  },
  check: (_h, trace, expected) => {
    const result = trace[0]?.value as {
      subjectError?: string
      frames?: InlineFrame[]
    }
    const fail = (message: string) =>
      violation(`resized`, message, `native inline leading`)
    if (result?.subjectError || result?.frames?.length !== expected.length)
      return fail(`subject did not publish:${JSON.stringify(result)}`)
    for (const [i, found] of result.frames.entries()) {
      const selected = expected[i]
      if (found.width !== selected.width) return fail(`wrong resize cut`)
      const values = [
        [`size`, selected.size],
        [`line`, selected.line],
        [`plainAdvance`, selected.line],
        [`mixedAdvance`, selected.line],
        [`plainHeight`, selected.height],
        [`mixedHeight`, selected.height],
      ] as const
      for (const [key, wanted] of values)
        if (
          !Number.isFinite(found[key]) ||
          Math.abs(found[key] - wanted) >
            (key === `size` || key === `line`
              ? 0.02
              : key === `plainHeight` || key === `mixedHeight`
                ? 0.12
                : 0.06)
        )
          return fail(`${found.width}/${key}:${found[key]} != ${wanted}`)
    }
    return pass
  },
  calibrations: [
    {
      name: `inline source loses authored leading`,
      law: `native inline leading`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((observation) => {
          const value = structuredClone(observation.value) as {
            frames: InlineFrame[]
          }
          value.frames[1].line += 4
          return { ...observation, value }
        }),
    },
    {
      name: `inline code inflates the source line box`,
      law: `native inline leading`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((observation) => {
          const value = structuredClone(observation.value) as {
            frames: InlineFrame[]
          }
          value.frames[1].mixedAdvance += 4
          return { ...observation, value }
        }),
    },
  ],
})
