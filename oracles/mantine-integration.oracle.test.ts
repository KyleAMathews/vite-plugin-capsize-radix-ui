/**
 * Mantine integration. Real Mantine (v8) components render inside the
 * library's Mantine scope (createMantineThemeOptions) beside the library's own
 * prose roles (`p`, `h1`–`h6` and inline `code` in `.type-prose`), which are
 * the references:
 *
 * - roles: Mantine Text takes the body role (the scope's `p`), each Text size
 *   the theme's step for that size (xs..xl: steps 1..5) at the body face's
 *   normalization, each Title order the library's matching heading (`hN`),
 *   List the body role and Code the library's inline code;
 * - controls keep Mantine's frames: Button and TextInput heights are
 *   Mantine's own (30, 36, 42, 50, 60px for xs..xl), whatever the input line
 *   box (a taller one spills past the editor's content box, which does not
 *   clip);
 * - emphasis keeps the surrounding em: strong and em inside Text have the
 *   Text's font size and family.
 *
 * ```ts
 * const mantine = createMantineThemeOptions(theme, { className: `typography` })
 * // <MantineProvider theme={mantine.theme}><style>{mantine.css}</style>
 * //   <div {...mantine.rootProps}><Title order={2}>…</Title></div>
 * ```
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: cover Mantine.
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
import type { Box } from "./mantine-integration-fixture"
import { settle } from "./settle"
import { Typography } from "../src/typography/typography"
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
const sizes = [`xs`, `sm`, `md`, `lg`, `xl`] as const
/** Mantine's own control frames, px (Button and Input heights). */
const frames = { xs: 30, sm: 36, md: 42, lg: 50, xl: 60 }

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
    [`react`, `react-dom`, `@mantine/core`, `@mantine/hooks`].map((n) => [
      n,
      packageDir(native, n),
    ])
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
          new URL(`./mantine-integration-fixture.tsx`, import.meta.url)
        ),
        formats: [`iife`],
        name: `MantineIntegration`,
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
  await page.addStyleTag({ content: styles! })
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
  await page.evaluate((plan) => window.mantineIntegration.mount(plan), {
    family: h.family,
    base: 16,
    leading: h.leading,
    anchors: codeAnchors,
  })
  await page.evaluate(() => document.fonts.ready)
  await settle(page)
  return {
    status: await page.evaluate(() => window.mantineIntegration.status()),
    boxes: await page.evaluate(() => window.mantineIntegration.measure()),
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

/** Mantine's button weight. */
const buttonWeight = 600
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
  roles: `mantine role fidelity`,
  controls: `mantine control frames`,
  emphasis: `mantine emphasis`,
} as const

/** Every element the fixture renders; a missing one fails, it is not skipped. */
const required = [
  `ref:p`,
  `ref:code`,
  ...[1, 2, 3, 4, 5, 6].map((n) => `ref:h${n}`),
  `text`,
  ...sizes.map((s) => `text-${s}`),
  ...[1, 2, 3, 4, 5, 6].map((n) => `title-${n}`),
  `list`,
  `code`,
  `strong`,
  `em`,
  `text-emphasis`,
  ...sizes.map((s) => `button-${s}`),
  ...sizes.map((s) => `input-${s}`),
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
    return violation(`measured`, `Mantine options ${m.status}`, law)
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
      same(`text`, `ref:p`, [`fontSize`, `lineHeight`, `family`], r) ??
      same(`list`, `ref:p`, [`fontSize`, `lineHeight`, `family`], r) ??
      same(`code`, `ref:code`, [`fontSize`, `family`], r) ??
      [1, 2, 3, 4, 5, 6]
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
    // Each Text size is its step at the body face: the body's physical size
    // scaled by the step's reference size, at the step's line height.
    for (const [i, size] of sizes.entries()) {
      const token = tokens[i]
      const expected =
        (b[`ref:p`].fontSize * token.fontSize) / tokens[2].fontSize
      const t = b[`text-${size}`]
      if (!near(t.fontSize, expected))
        return violation(
          `measured`,
          `${where}: Text ${size} font-size ${t.fontSize}px, expected step ${i + 1} ${expected.toFixed(3)}px`,
          r,
          { actual: t.fontSize, expected }
        )
      if (!near(t.lineHeight, token.bodyLineHeight!))
        return violation(
          `measured`,
          `${where}: Text ${size} line-height ${t.lineHeight}px, expected ${token.bodyLineHeight}px`,
          r,
          { actual: t.lineHeight, expected: token.bodyLineHeight }
        )
    }
  }

  if (!only || only === laws.controls) {
    const r = laws.controls
    // The button label keeps Mantine's weight and is sized from the face that
    // renders at it (decision 2026-12-12), at the step its size selects.
    const ratio = renderedFaceRatio(h.family, buttonWeight)
    for (const [i, size] of sizes.entries()) {
      const button = b[`button-${size}`]
      const label = tokens[i].fontSize * ratio
      if (button.weight !== String(buttonWeight))
        return violation(
          `measured`,
          `${where}: Button ${size} label weight ${button.weight}, Mantine's is ${buttonWeight}`,
          r
        )
      if (!near(button.fontSize, label))
        return violation(
          `measured`,
          `${where}: Button ${size} label ${button.fontSize}px, expected step ${i + 1} at the ${buttonWeight} face ${label.toFixed(3)}px`,
          r,
          { actual: button.fontSize, expected: label }
        )
      if (!near(button.height, frames[size]))
        return violation(
          `measured`,
          `${where}: Button ${size} frame ${button.height}px, Mantine's is ${frames[size]}px`,
          r,
          { actual: button.height, expected: frames[size] }
        )
      // The input frame is Mantine's whatever the line box (decision
      // 2026-12-12: a taller line box spills into the padding).
      const input = b[`input-${size}`]
      if (!near(input.height, frames[size]))
        return violation(
          `measured`,
          `${where}: TextInput ${size} frame ${input.height}px, Mantine's is ${frames[size]}px`,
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
  id: `mantine-integration`,
  owns: [`src/typography/mantine.ts#createMantineThemeOptions`],
  law: {
    statement: `For every ready theme, real Mantine components in the library's Mantine scope keep the theme's roles: Text is the body role, each Text size xs..xl the theme's steps 1..5 at the body face's normalization and the step's line height, each Title order the library's matching heading, List the body role and Code the library's inline code; Button and TextInput keep Mantine's frames (30, 36, 42, 50, 60px) whatever the input line box, and the Button label keeps Mantine's 600 weight at its size's step, sized from the face that renders at 600; strong and em inside Text keep its font size and family; within one layout unit (${unit}px), in Chromium, Firefox and WebKit.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: cover Mantine. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: Mantine buttons keep their 600 weight, sized from the 600 face or the nearest available weight. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-08: bold and italic keep the font designer's sizing. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-11: a fixed-height host keeps its content box. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the input line box covers the face's ink in every clipping engine, and a taller line box spills into the padding (the padding-for-content trade is withdrawn: content boxes do not clip).`,
    limits: `Mantine 8.3.18 at its default theme, base 16px, three bundled faces at weight 400 and leading 0.8, 1.25 and 1.6, DPR 1, the configured browser on its OS. Mantine's baseline CSS is applied inside the scope only. Badge, Anchor, other components, custom (non-token) sizes, responsive breakpoints, portals and color schemes are not covered.`,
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
      name: `a Title one px too large`,
      law: laws.roles,
      history: { enumerated: 4 },
      corrupt: corrupt(`title-2`, (box) => ({
        ...box,
        fontSize: box.fontSize + 1,
      })),
    },
    {
      name: `a Text size at the wrong line height`,
      law: laws.roles,
      history: { enumerated: 4 },
      corrupt: corrupt(`text-sm`, (box) => ({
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
      name: `a TextInput frame one px shorter`,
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
  ],
  timeout: 240000,
})
