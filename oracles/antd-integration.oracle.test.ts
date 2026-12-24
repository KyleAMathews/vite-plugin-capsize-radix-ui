/**
 * antd integration. Real antd components (v5, cssVar mode) render inside the
 * library's antd scope (createAntdThemeOptions) beside the library's own prose
 * roles (`p`, `h1`–`h5` and inline `code` in the scope), which are the
 * references:
 *
 * - roles: Paragraph and Text are the body role (the scope's `p`), Title levels
 *   1–5 the library's matching heading (`hN`), and Text's `code` the library's
 *   inline code;
 * - controls keep antd's frames: Button and Input heights are antd's own (24,
 *   32, 40px for small, middle, large), whatever the input line box (a taller
 *   one spills past the editor's content box, which does not clip). A Button's
 *   label keeps antd's 400 weight and is sized at its size's step from the face
 *   that renders at 400;
 * - emphasis keeps the surrounding em: strong and em inside Text have the
 *   Text's font size and family;
 * - Select keeps antd's sizes and frames; its portalled options use body text
 *   and keep the native widget-list layout. Table cells and pagination carry
 *   body text, with no prose flow inside cells and unchanged pagination frames;
 * - Typography ellipsis and copyable retain their body role and behavior;
 * - portals: a Modal, Popover and Dropdown opened in the scope's portals keep the
 *   same roles as the references, through their portalProps.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-14: everything
 * follows the theme, but widgets do not take prose list layout.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-17: integrations
 * reach the same styles through the library's own mechanisms.
 *
 * ```ts
 * const antd = createAntdThemeOptions(theme, { className: `typography` })
 * // <ConfigProvider theme={antd.theme}><style>{antd.css}</style>
 * //   <div {...antd.rootProps}><Typography.Title level={2}>…</Typography.Title></div>
 * //   <Modal open rootClassName={antd.portalProps.rootClassName}>…</Modal>
 * ```
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: cover the
 * component libraries (Mantine first, then antd).
 */
import { fileURLToPath } from "node:url"
import path from "node:path"
import fs from "node:fs"
import { createRequire } from "node:module"
import { build } from "vite"
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import type { Browser, Page } from "playwright"
import {
  launchReceivingBrowser,
  receivingBrowserChoice,
} from "./browser-launch"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import type { Box, WidgetLayout } from "./antd-integration-fixture"
import { settle } from "./settle"
import { Typography } from "../src/typography/typography"
import { integrationSpacingUnit } from "../src/typography/integration-spacing"
import { physicalFontSize } from "../src/typography/font-normalization"

let browser: Browser | undefined
let page: Page | undefined
afterAll(async () => {
  await page?.close()
  await browser?.close()
})

const engine = receivingBrowserChoice().engine
/** One layout unit (Chromium 1/64px, Gecko 1/60px), rounded up. */
const unit = 0.02
const families = [`inter`, `source-serif-4`, `bodoni-moda`]
const leadings = [0.8, 1.25, 1.6]
const sizes = [`sm`, `md`, `lg`] as const
/** antd's own control frames, px (Button and Input heights, small/middle/large). */
const frames = { sm: 24, md: 32, lg: 40 }
/** The theme step each antd size takes (its small, middle and large tokens). */
const steps = { sm: 2, md: 3, lg: 4 } as const
/** antd's Button weight (its regular face). */
const buttonWeight = 400

interface History {
  family: string
  leading: number
}
interface Measured {
  status: string | undefined
  boxes: Record<string, Box | null>
  layouts: Record<string, WidgetLayout | null>
  copies: number
  combinedEllipsis: { text: boolean; paragraph: boolean; title: boolean }
}

const packageDir = (native: NodeRequire, name: string) => {
  try {
    return path.dirname(native.resolve(`${name}/package.json`))
  } catch {
    return fs.realpathSync(
      fileURLToPath(new URL(`../example/node_modules/${name}`, import.meta.url))
    )
  }
}
let bundle: string | undefined
let styles: string | undefined
async function bundled() {
  if (bundle !== undefined) return
  const native = createRequire(
    new URL(`../example/package.json`, import.meta.url)
  )
  const alias = Object.fromEntries(
    [`react`, `react-dom`, `antd`].map((n) => [n, packageDir(native, n)])
  )
  const built = await build({
    configFile: false,
    esbuild: { jsxDev: false },
    define: { "process.env.NODE_ENV": JSON.stringify(`production`) },
    logLevel: `error`,
    resolve: { alias },
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(
          new URL(`./antd-integration-fixture.tsx`, import.meta.url)
        ),
        formats: [`iife`],
        name: `AntdIntegration`,
      },
    },
  })
  const result = Array.isArray(built) ? built[0] : built
  if (!(`output` in result)) throw Error(`Unexpected watcher`)
  bundle = result.output
    .filter((c) => c.type === `chunk`)
    .map((c) => c.code)
    .join(`\n`)
  styles = result.output
    .filter((c) => c.type === `asset` && c.fileName.endsWith(`.css`))
    .map((c) => String(c.source))
    .join(`\n`)
}

async function measure(h: History): Promise<Measured> {
  await bundled()
  browser ??= await launchReceivingBrowser()
  page ??= await browser.newPage({ viewport: { width: 760, height: 1600 } })
  await page.setContent(
    `<!doctype html><html lang="en"><body style="margin:0;background:white"><div id="root"></div></body></html>`
  )
  if (styles) await page.addStyleTag({ content: styles })
  await page.addStyleTag({
    content: `*{animation:none!important;transition:none!important}`,
  })
  const faces = codeFontSources().filter((f) => f.family === h.family)
  await page.evaluate(async (faces) => {
    for (const f of faces)
      document.fonts.add(
        await new FontFace(
          f.family,
          `url(data:font/woff2;base64,${f.base64})`,
          { weight: String(f.weight), style: f.style }
        ).load()
      )
    await document.fonts.ready
  }, faces)
  await page.evaluate(new Function(bundle!) as never)
  await page.evaluate((plan) => window.antdIntegration.mount(plan), {
    family: h.family,
    base: 16,
    leading: h.leading,
    anchors: codeAnchors,
  })
  await page.evaluate(() => document.fonts.ready)
  await settle(page)
  await page
    .waitForFunction(
      () => {
        const state = window.antdIntegration.combinedEllipsis()
        return state.text && state.paragraph && state.title
      },
      undefined,
      { timeout: 2000 }
    )
    .catch(() => undefined)
  const boxes = await page.evaluate(() => window.antdIntegration.measure())
  const layouts = await page.evaluate(() => window.antdIntegration.layouts())
  await page.evaluate(() => {
    for (const el of document.querySelectorAll(
      `[data-m="copyable"] .ant-typography-copy, [data-m="copyable-text"] .ant-typography-copy, [data-m="combined-text"] .ant-typography-copy, [data-m="combined-paragraph"] .ant-typography-copy, [data-m="combined-title"] .ant-typography-copy`
    ))
      (el as HTMLElement).click()
  })
  await page
    .waitForFunction(() => window.antdIntegration.copies() === 5, undefined, {
      timeout: 1000,
    })
    .catch(() => undefined)
  const measured = {
    status: await page.evaluate(() => window.antdIntegration.status()),
    boxes,
    layouts,
    copies: await page.evaluate(() => window.antdIntegration.copies()),
    combinedEllipsis: await page.evaluate(() =>
      window.antdIntegration.combinedEllipsis()
    ),
  }
  return measured
}

/** The same theme in Node: its tokens are the model's scale. */
const themeOf = (h: History) =>
  new Typography(
    {
      baseFontSize: `16px`,
      baseLineHeight: h.leading,
      headerLineHeight: h.leading,
      bodyFontFamily: [h.family],
      headerFontFamily: [h.family],
      codeFontFamily: [h.family],
    },
    { fonts: codeAnchors as never }
  )

/**
 * The scale of the face a browser renders at `weight` for this family: CSS
 * font matching among the loaded faces (above 500: up, then down), then that
 * face's physical-em ratio.
 */
function renderedFaceRatio(family: string, weight: number) {
  const faces = (
    codeAnchors as { family: string; weight: number; style: string }[]
  ).filter((a) => a.family === family && a.style === `normal`)
  const up = faces
    .filter((f) => f.weight >= weight)
    .sort((a, b) => a.weight - b.weight)
  const down = faces
    .filter((f) => f.weight < weight)
    .sort((a, b) => b.weight - a.weight)
  const chosen = [...up, ...down][0]
  return chosen ? physicalFontSize(1, chosen as never) : 1
}

const near = (a: number, b: number, tolerance = unit) =>
  Math.abs(a - b) <= tolerance

const laws = {
  roles: `antd role fidelity`,
  controls: `antd control frames`,
  emphasis: `antd emphasis`,
  portals: `antd portal roles`,
  spacing: `antd spacing scale`,
  select: `antd Select theme and widget layout`,
  table: `antd Table body text`,
  typographyProps: `antd Typography ellipsis and copyable`,
} as const

/** Every element the fixture renders; a missing one fails, it is not skipped. */
const required = [
  `ref:p`,
  `ref:code`,
  ...[1, 2, 3, 4, 5].map((n) => `ref:h${n}`),
  `paragraph`,
  `text`,
  ...[1, 2, 3, 4, 5].map((n) => `title-${n}`),
  `text-code`,
  `code`,
  `strong`,
  `em`,
  `text-emphasis`,
  ...sizes.map((s) => `button-${s}`),
  ...sizes.map((s) => `input-${s}`),
  `modal-title`,
  `modal-text`,
  `popover-text`,
  `dropdown-text`,
  `divider`,
  `ellipsis`,
  `ellipsis-paragraph`,
  `copyable`,
  `copyable-text`,
  `copy-button`,
  `copy-text-button`,
  `combined-text`,
  `combined-paragraph`,
  `combined-text-button`,
  `combined-paragraph-button`,
  `combined-title`,
  `combined-title-button`,
  ...sizes.flatMap((s) => [
    `select-${s}`,
    `select-label-${s}`,
    `select-search-${s}`,
  ]),
  `select-option`,
  `table-header`,
  `table-cell`,
  `table-paragraph`,
  `table-paragraph-second`,
  `table-typography`,
  `table-total`,
  `table-page`,
  `table-page-frame`,
]

function check(
  h: History,
  trace: readonly { checkpoint: string; value: unknown }[],
  only?: (typeof laws)[keyof typeof laws]
) {
  const m = trace.find((t) => t.checkpoint === `measured`)?.value as
    | Measured
    | undefined
  const law = only ?? laws.roles
  if (!m) return violation(`measured`, `no measurement`, law)
  if (m.status !== `ready`)
    return violation(`measured`, `antd options ${m.status}`, law)
  for (const name of required)
    if (!m.boxes[name]) return violation(`measured`, `no ${name} element`, law)
  const b = m.boxes as Record<string, Box>
  const where = `${h.family} @ ${h.leading} (${engine})`
  const tokens = themeOf(h).tokens
  const same = (
    name: string,
    ref: string,
    keys: (keyof Box)[],
    law: string
  ) => {
    for (const key of keys) {
      const [a, e] = [b[name][key], b[ref][key]]
      const ok = typeof a === `number` ? near(a, e as number) : a === e
      if (!ok)
        return violation(
          `measured`,
          `${where}: ${name} ${key} ${a}, the library's ${ref} has ${e}`,
          law,
          { actual: a, expected: e }
        )
    }
    return undefined
  }

  if (!only || only === laws.roles) {
    const r = laws.roles
    const failure =
      same(`paragraph`, `ref:p`, [`fontSize`, `lineHeight`, `family`], r) ??
      same(`text`, `ref:p`, [`fontSize`, `lineHeight`, `family`], r) ??
      same(`code`, `ref:code`, [`fontSize`, `family`], r) ??
      [1, 2, 3, 4, 5]
        .map((n) =>
          same(
            `title-${n}`,
            `ref:h${n}`,
            [`fontSize`, `lineHeight`, `family`, `weight`],
            r
          )
        )
        .find(Boolean)
    if (failure) return failure
    // The body role is the theme's body step: its physical size at this face.
    const body = tokens[2]
    if (!near(b[`text`].fontSize, b[`ref:p`].fontSize))
      return violation(
        `measured`,
        `${where}: Text font-size ${b[`text`].fontSize}px, the body ${b[`ref:p`].fontSize}px`,
        r
      )
    if (!near(b[`text`].lineHeight, body.bodyLineHeight!))
      return violation(
        `measured`,
        `${where}: Text line-height ${b[`text`].lineHeight}px, expected ${body.bodyLineHeight}px`,
        r,
        { actual: b[`text`].lineHeight, expected: body.bodyLineHeight }
      )
  }

  if (!only || only === laws.controls) {
    const r = laws.controls
    // The button label keeps antd's weight and is sized from the face that
    // renders at it (as Mantine's are), at the step its size selects.
    const ratio = renderedFaceRatio(h.family, buttonWeight)
    for (const size of sizes) {
      const button = b[`button-${size}`]
      const label = tokens[steps[size] - 1].fontSize * ratio
      if (button.weight !== String(buttonWeight))
        return violation(
          `measured`,
          `${where}: Button ${size} label weight ${button.weight}, antd's is ${buttonWeight}`,
          r
        )
      if (!near(button.fontSize, label))
        return violation(
          `measured`,
          `${where}: Button ${size} label ${button.fontSize}px, expected step ${steps[size]} at the ${buttonWeight} face ${label.toFixed(3)}px`,
          r,
          { actual: button.fontSize, expected: label }
        )
      if (!near(button.height, frames[size]))
        return violation(
          `measured`,
          `${where}: Button ${size} frame ${button.height}px, antd's is ${frames[size]}px`,
          r,
          { actual: button.height, expected: frames[size] }
        )
      // The input frame is antd's whatever the line box (a taller line box
      // spills into the padding).
      const input = b[`input-${size}`]
      if (!near(input.height, frames[size]))
        return violation(
          `measured`,
          `${where}: Input ${size} frame ${input.height}px, antd's is ${frames[size]}px`,
          r,
          { actual: input.height, expected: frames[size] }
        )
    }
  }

  if (!only || only === laws.emphasis) {
    const r = laws.emphasis
    const failure =
      same(`strong`, `text-emphasis`, [`fontSize`, `family`], r) ??
      same(`em`, `text-emphasis`, [`fontSize`, `family`], r)
    if (failure) return failure
  }

  if (!only || only === laws.spacing) {
    // antd's Divider takes its margin from its large margin token, which is
    // bound to the theme's rhythm unit (the spacing scale at density 1).
    const r = laws.spacing
    const expected =
      24 * integrationSpacingUnit(Number.parseFloat(themeOf(h).rhythm()), 1)
    for (const key of [`marginTop`, `marginBottom`] as const) {
      const actual = b.divider[key]
      if (!near(actual, expected))
        return violation(
          `measured`,
          `${where}: Divider ${key} ${actual}px, the theme's large spacing is ${expected.toFixed(3)}px`,
          r,
          { actual, expected }
        )
    }
  }

  // Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-14: widget
  // list text follows the theme; its layout is not prose list layout.
  // Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-17: adapters
  // reach those styles through the component library's own mechanisms.
  if (!only || only === laws.select) {
    const r = laws.select
    for (const size of sizes) {
      const label = b[`select-label-${size}`]
      // antd/es/select/style/single.js keeps fontSize for small and middle;
      // large selects fontSizeLG. Its frames still change at all three sizes.
      const selectStep = size === `lg` ? 4 : 3
      const expected =
        tokens[selectStep - 1].fontSize * renderedFaceRatio(h.family, 400)
      if (!near(label.fontSize, expected) || label.family !== b[`ref:p`].family)
        return violation(
          `measured`,
          `${where}: Select ${size} label ${label.fontSize}px ${label.family}, expected ${expected}px ${b[`ref:p`].family}`,
          r
        )
      const search = b[`select-search-${size}`]
      if (!near(search.fontSize, expected) || search.family !== label.family)
        return violation(
          `measured`,
          `${where}: Select ${size} search ${search.fontSize}px ${search.family}, expected ${expected}px ${label.family}`,
          r
        )
      if (!near(b[`select-${size}`].height, frames[size]))
        return violation(
          `measured`,
          `${where}: Select ${size} frame ${b[`select-${size}`].height}px, expected ${frames[size]}px`,
          r
        )
    }
    const failure = same(
      `select-option`,
      `ref:p`,
      [`fontSize`, `lineHeight`, `family`],
      r
    )
    if (failure) return failure
    for (const [name, ref] of [
      [`option`, `nativeOption`],
      [`list`, `nativeList`],
    ] as const) {
      const actual = m.layouts[name]
      const expected = m.layouts[ref]
      if (!actual || !expected)
        return violation(
          `measured`,
          `${where}: missing Select ${name} or native layout`,
          r
        )
      for (const key of Object.keys(expected) as (keyof WidgetLayout)[]) {
        const [a, e] = [actual[key], expected[key]]
        const ok = typeof a === `number` ? near(a, e as number) : a === e
        if (!ok)
          return violation(
            `measured`,
            `${where}: Select ${name} ${key} ${a}, native ${e}`,
            r
          )
      }
    }
  }

  // Table cells and pagination carry body text, without prose flow in cells.
  if (!only || only === laws.table) {
    const r = laws.table
    const failure =
      same(`table-header`, `ref:p`, [`fontSize`, `lineHeight`, `family`], r) ??
      same(`table-cell`, `ref:p`, [`fontSize`, `lineHeight`, `family`], r) ??
      same(
        `table-paragraph`,
        `ref:p`,
        [`fontSize`, `lineHeight`, `family`],
        r
      ) ??
      same(
        `table-typography`,
        `ref:p`,
        [`fontSize`, `lineHeight`, `family`],
        r
      ) ??
      same(`table-total`, `ref:p`, [`fontSize`, `lineHeight`, `family`], r) ??
      same(`table-page`, `ref:p`, [`fontSize`, `lineHeight`, `family`], r)
    if (failure) return failure
    for (const name of [`table-total`, `table-page-frame`]) {
      if (!near(b[name].height, frames.md))
        return violation(
          `measured`,
          `${where}: ${name} frame ${b[name].height}px, expected ${frames.md}px`,
          r
        )
      if (!near(b[name].marginBottom, 0))
        return violation(
          `measured`,
          `${where}: ${name} has prose list margin ${b[name].marginBottom}px`,
          r
        )
    }
    for (const name of [
      `table-paragraph`,
      `table-paragraph-second`,
      `table-typography`,
    ])
      for (const key of [
        `marginTop`,
        `marginBottom`,
        `paddingTop`,
        `paddingBottom`,
      ] as const)
        if (!near(b[name][key], 0))
          return violation(
            `measured`,
            `${where}: ${name} ${key} ${b[name][key]}px, expected no prose flow`,
            r
          )
  }

  if (!only || only === laws.typographyProps) {
    const r = laws.typographyProps
    const failure =
      same(`ellipsis`, `text`, [`fontSize`, `lineHeight`, `family`], r) ??
      same(
        `ellipsis-paragraph`,
        `paragraph`,
        [`fontSize`, `lineHeight`, `family`],
        r
      ) ??
      same(`copyable-text`, `text`, [`fontSize`, `lineHeight`, `family`], r) ??
      same(`copyable`, `paragraph`, [`fontSize`, `lineHeight`, `family`], r) ??
      same(`combined-text`, `text`, [`fontSize`, `lineHeight`, `family`], r) ??
      same(
        `combined-paragraph`,
        `paragraph`,
        [`fontSize`, `lineHeight`, `family`],
        r
      ) ??
      same(
        `combined-title`,
        `ref:h2`,
        [`fontSize`, `lineHeight`, `family`, `weight`],
        r
      )
    if (failure) return failure
    if (
      b.ellipsis.overflow !== `hidden` ||
      b.ellipsis.textOverflow !== `ellipsis` ||
      b.ellipsis.scrollWidth <= b.ellipsis.clientWidth
    )
      return violation(
        `measured`,
        `${where}: ellipsis lost its native truncation`,
        r
      )
    if (
      b[`ellipsis-paragraph`].lineClamp !== `2` ||
      b[`ellipsis-paragraph`].scrollHeight <=
        b[`ellipsis-paragraph`].clientHeight
    )
      return violation(
        `measured`,
        `${where}: paragraph ellipsis lost its two-line clamp`,
        r
      )
    if (
      !m.combinedEllipsis.text ||
      !m.combinedEllipsis.paragraph ||
      !m.combinedEllipsis.title
    )
      return violation(
        `measured`,
        `${where}: combined ellipsis/copyable did not truncate every component`,
        r
      )
    if (m.copies !== 5)
      return violation(
        `measured`,
        `${where}: copy actions fired ${m.copies} times, expected 5`,
        r
      )
  }

  if (!only || only === laws.portals) {
    const r = laws.portals
    const failure =
      same(
        `modal-title`,
        `ref:h2`,
        [`fontSize`, `lineHeight`, `family`, `weight`],
        r
      ) ??
      same(`modal-text`, `ref:p`, [`fontSize`, `lineHeight`, `family`], r) ??
      same(`popover-text`, `ref:p`, [`fontSize`, `lineHeight`, `family`], r) ??
      same(`dropdown-text`, `ref:p`, [`fontSize`, `lineHeight`, `family`], r)
    if (failure) return failure
  }
  return pass
}

const corrupt =
  (name: string, change: (box: Box) => Box) =>
  (trace: readonly { checkpoint: string; value: unknown }[]) =>
    trace.map((t) =>
      t.checkpoint === `measured`
        ? {
            ...t,
            value: {
              ...(t.value as Measured),
              boxes: {
                ...(t.value as Measured).boxes,
                [name]: change((t.value as Measured).boxes[name]!),
              },
            },
          }
        : t
    )

oracleProperty({
  id: `antd-integration`,
  owns: [`src/typography/antd.ts#createAntdThemeOptions`],
  law: {
    statement: `For every ready theme, real antd components (v5, cssVar mode) in the library's antd scope keep the theme's roles: Paragraph and Text are the body role, Title levels 1–5 the library's matching headings, Text's code the library's inline code; Button and Input keep antd's frames (24, 32, 40px for small, middle, large) whatever the input line box, and the Button label keeps antd's 400 weight at its size's step, sized from the face that renders at 400; strong and em inside Text keep its font size and family; a Modal, Popover and Dropdown in the scope's portals keep the same roles; and a Divider keeps the theme's large spacing unit (antd's large margin, bound to the rhythm). Select keeps antd's frames and its own size mapping, and its portalled options take the body role without prose list layout. Table cells and pagination text take the body role, without prose flow inside cells or changes to pagination frames. Text and Paragraph with ellipsis or copyable keep the body role, and a Title with both keeps its heading role; truncation and copy actions remain functional where enabled; within one layout unit (${unit}px), in Chromium, Firefox and WebKit.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: cover the component libraries. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-14: everything follows the theme, but widget lists do not take prose layout. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-17: integrations use the component library's own mechanisms. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-18: bind the library's spacing scale to the theme's rhythm. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: buttons keep their library's weight, sized from the face that renders at it. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-08: bold and italic keep the font designer's sizing. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-11: a fixed-height host keeps its content box. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the input line box covers the face's ink in every clipping engine, and a taller line box spills into the padding.`,
    limits: `antd 5.29.3 at its default algorithm, base 16px, three bundled faces at weight 400 and leading 0.8, 1.25 and 1.6, DPR 1, the configured browser on its OS. Select single mode, Table default size and standard pagination, single-line Text ellipsis, two-line Paragraph ellipsis, Text/Paragraph copyable, alone and together, and Title level 2 with both are covered. Other Select modes, Table configurations, other ellipsis options, editable, Text sizes other than the body (SM, LG, XL), Badge, Tooltip, Menu items, colour schemes, custom (non-token) sizes and responsive breakpoints are not covered.`,
  },
  histories: {
    enumerated: families.flatMap((family) =>
      leadings.map((leading) => ({ family, leading }))
    ),
    states: [`measured`],
  },
  reached: () => [`measured`],
  model: () => ({ engine }),
  label: (h: History) => `${h.family} @ ${h.leading}`,
  driver: async (h, observe) => observe(`measured`, await measure(h)),
  check: (h, trace) => check(h, trace),
  calibrations: [
    {
      name: `Select option at the wrong size`,
      law: laws.select,
      history: { enumerated: 4 },
      corrupt: corrupt(`select-option`, (box) => ({
        ...box,
        fontSize: box.fontSize + 1,
      })),
    },
    {
      name: `Select option takes prose padding`,
      law: laws.select,
      history: { enumerated: 4 },
      corrupt: (trace) =>
        trace.map((t) => {
          if (t.checkpoint !== `measured`) return t
          const m = t.value as Measured
          return {
            ...t,
            value: {
              ...m,
              layouts: {
                ...m.layouts,
                option: {
                  ...m.layouts.option!,
                  paddingLeft: m.layouts.option!.paddingLeft + 1,
                },
              },
            },
          }
        }),
    },
    {
      name: `Select small uses step 2 instead of body`,
      law: laws.select,
      history: { enumerated: 4 },
      corrupt: corrupt(`select-label-sm`, (box) => ({
        ...box,
        fontSize:
          themeOf({ family: `source-serif-4`, leading: 1.25 }).tokens[1]
            .fontSize * renderedFaceRatio(`source-serif-4`, 400),
      })),
    },
    {
      name: `Select search uses the wrong size`,
      law: laws.select,
      history: { enumerated: 4 },
      corrupt: corrupt(`select-search-lg`, (box) => ({
        ...box,
        fontSize: box.fontSize + 1,
      })),
    },
    {
      name: `Select frame changes`,
      law: laws.select,
      history: { enumerated: 4 },
      corrupt: corrupt(`select-md`, (box) => ({
        ...box,
        height: box.height + 1,
      })),
    },
    {
      name: `Table header uses the wrong face size`,
      law: laws.table,
      history: { enumerated: 4 },
      corrupt: corrupt(`table-header`, (box) => ({
        ...box,
        fontSize: box.fontSize + 1,
      })),
    },
    {
      name: `Table cell takes prose margin`,
      law: laws.table,
      history: { enumerated: 4 },
      corrupt: corrupt(`table-paragraph`, (box) => ({
        ...box,
        marginBottom: 1,
      })),
    },
    {
      name: `Table pagination uses the wrong size`,
      law: laws.table,
      history: { enumerated: 4 },
      corrupt: corrupt(`table-page`, (box) => ({
        ...box,
        fontSize: box.fontSize + 1,
      })),
    },
    {
      name: `Table pagination takes a prose list margin`,
      law: laws.table,
      history: { enumerated: 4 },
      corrupt: corrupt(`table-total`, (box) => ({
        ...box,
        marginBottom: box.marginBottom + 1,
      })),
    },
    {
      name: `Table pagination frame changes`,
      law: laws.table,
      history: { enumerated: 4 },
      corrupt: corrupt(`table-total`, (box) => ({
        ...box,
        height: box.height + 1,
      })),
    },
    {
      name: `ellipsis stops truncating`,
      law: laws.typographyProps,
      history: { enumerated: 4 },
      corrupt: corrupt(`ellipsis`, (box) => ({ ...box, textOverflow: `clip` })),
    },
    {
      name: `paragraph loses its two-line clamp`,
      law: laws.typographyProps,
      history: { enumerated: 4 },
      corrupt: corrupt(`ellipsis-paragraph`, (box) => ({
        ...box,
        lineClamp: `none`,
      })),
    },
    {
      name: `copyable text uses the wrong face`,
      law: laws.typographyProps,
      history: { enumerated: 4 },
      corrupt: corrupt(`copyable`, (box) => ({
        ...box,
        fontSize: box.fontSize + 1,
      })),
    },
    {
      name: `combined ellipsis and copyable does not truncate`,
      law: laws.typographyProps,
      history: { enumerated: 4 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: {
                  ...(t.value as Measured),
                  combinedEllipsis: {
                    text: false,
                    paragraph: true,
                    title: true,
                  },
                },
              }
            : t
        ),
    },
    {
      name: `copy action does not fire`,
      law: laws.typographyProps,
      history: { enumerated: 4 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? { ...t, value: { ...(t.value as Measured), copies: 1 } }
            : t
        ),
    },
    {
      name: `a Title level 2 one px too large`,
      law: laws.roles,
      history: { enumerated: 4 },
      corrupt: corrupt(`title-2`, (box) => ({
        ...box,
        fontSize: box.fontSize + 1,
      })),
    },
    {
      name: `a Text paragraph at the wrong line height`,
      law: laws.roles,
      history: { enumerated: 4 },
      corrupt: corrupt(`text`, (box) => ({
        ...box,
        lineHeight: box.lineHeight + 1,
      })),
    },
    {
      name: `a Button frame one px taller`,
      law: laws.controls,
      history: { enumerated: 4 },
      corrupt: corrupt(`button-md`, (box) => ({
        ...box,
        height: box.height + 1,
      })),
    },
    {
      name: `an Input frame one px shorter`,
      law: laws.controls,
      history: { enumerated: 4 },
      corrupt: corrupt(`input-lg`, (box) => ({
        ...box,
        height: box.height - 1,
      })),
    },
    {
      name: `a Button label sized from another face`,
      law: laws.controls,
      history: { enumerated: 4 },
      corrupt: corrupt(`button-md`, (box) => ({
        ...box,
        fontSize: box.fontSize * 1.03,
      })),
    },
    {
      name: `strong text resized`,
      law: laws.emphasis,
      history: { enumerated: 4 },
      corrupt: corrupt(`strong`, (box) => ({
        ...box,
        fontSize: box.fontSize * 1.05,
      })),
    },
    {
      name: `a Divider margin one px too large`,
      law: laws.spacing,
      history: { enumerated: 4 },
      corrupt: corrupt(`divider`, (box) => ({
        ...box,
        marginTop: box.marginTop + 1,
      })),
    },
    {
      name: `a Modal title one px too large`,
      law: laws.portals,
      history: { enumerated: 4 },
      corrupt: corrupt(`modal-title`, (box) => ({
        ...box,
        fontSize: box.fontSize + 1,
      })),
    },
  ],
  timeout: 240000,
})
