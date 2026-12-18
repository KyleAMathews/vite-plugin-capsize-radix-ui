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
 * - portals: a Modal, Popover and Dropdown opened in the scope's portals keep the
 *   same roles as the references, through their portalProps.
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
import type { Box } from "./antd-integration-fixture"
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
  return {
    status: await page.evaluate(() => window.antdIntegration.status()),
    boxes: await page.evaluate(() => window.antdIntegration.measure()),
  }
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
    statement: `For every ready theme, real antd components (v5, cssVar mode) in the library's antd scope keep the theme's roles: Paragraph and Text are the body role, Title levels 1–5 the library's matching headings, Text's code the library's inline code; Button and Input keep antd's frames (24, 32, 40px for small, middle, large) whatever the input line box, and the Button label keeps antd's 400 weight at its size's step, sized from the face that renders at 400; strong and em inside Text keep its font size and family; a Modal, Popover and Dropdown in the scope's portals keep the same roles; and a Divider keeps the theme's large spacing unit (antd's large margin, bound to the rhythm); within one layout unit (${unit}px), in Chromium, Firefox and WebKit.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: cover the component libraries. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-18: bind the library's spacing scale to the theme's rhythm. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: buttons keep their library's weight, sized from the face that renders at it. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-08: bold and italic keep the font designer's sizing. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-11: a fixed-height host keeps its content box. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the input line box covers the face's ink in every clipping engine, and a taller line box spills into the padding.`,
    limits: `antd 5.29.3 at its default algorithm, base 16px, three bundled faces at weight 400 and leading 0.8, 1.25 and 1.6, DPR 1, the configured browser on its OS. Text sizes other than the body (SM, LG, XL), Typography's other props (ellipsis, copyable, editable), Badge, Select, Tooltip, Menu items, colour schemes, custom (non-token) sizes and responsive breakpoints are not covered.`,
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
