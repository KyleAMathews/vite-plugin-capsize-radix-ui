/**
 * Chakra integration. Real Chakra UI (v3) components render inside the
 * library's Chakra scope (createChakraThemeOptions) beside the library's own
 * prose roles (`p`, `h1`–`h6` and inline `code` in the scope), which are
 * the references:
 *
 * - roles: Chakra Text takes the body role (the scope's `p`), each Text
 *   `textStyle` the theme's step for that size (xs..5xl: steps 1..9) at the
 *   body face's normalization and the step's line height, each Heading size
 *   the same step at the heading face and the step's heading line height, and
 *   Code the library's inline code;
 * - controls keep Chakra's frames: Button and Input heights are Chakra's own
 *   (32, 36, 40, 44, 48px for xs..xl), whatever the input line box (a taller
 *   one spills past the editor's content box, which does not clip), and each
 *   control's text takes the step its size selects;
 * - emphasis keeps the surrounding em: strong and em inside Text have the
 *   Text's font size and family;
 * - portals: Dialog, Popover and Menu content carrying the portal props takes
 *   the same roles as the same content in the scope.
 *
 * ```ts
 * const chakra = createChakraThemeOptions(theme, { className: `typography` })
 * // createSystem(defaultConfig, chakra.system)
 * // <ChakraProvider value={system}><style>{chakra.css}</style>
 * //   <div {...chakra.rootProps}><Heading size="xl">…</Heading></div>
 * ```
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-17: each
 * integration reaches the same styles through the library's own mechanisms.
 */
import { fileURLToPath } from "node:url"
import path from "node:path"
import fs from "node:fs"
import { createRequire } from "node:module"
import { build } from "vite"
import { afterAll, expect, test } from "vitest"
import ts from "typescript"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import type { Browser, Page } from "playwright"
import {
  launchReceivingBrowser,
  receivingBrowserChoice,
} from "./browser-launch"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import type { Box } from "./chakra-integration-fixture"
import { settle } from "./settle"
import { Typography } from "../src/typography/typography"
import { physicalFontSize } from "../src/typography/font-normalization"

let browser: Browser | undefined
let page: Page | undefined
afterAll(async () => {
  await page?.close()
  await browser?.close()
})

// Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-17: the adapter
// goes through Chakra's own system. Its documented TypeScript handoff must
// type-check, and an invalid system config calibrates the compiler check.
test(`Chakra accepts the adapter system config in TypeScript`, () => {
  const root = path.resolve(`.`)
  const file = path.join(root, `example`, `__chakra_type_contract__.ts`)
  const config = ts.readConfigFile(
    path.join(root, `tsconfig.json`),
    ts.sys.readFile
  )
  if (config.error)
    throw Error(ts.flattenDiagnosticMessageText(config.error.messageText, `\n`))
  const options = ts.parseJsonConfigFileContent(
    config.config,
    ts.sys,
    root
  ).options
  const diagnostics = (expression: string) => {
    const source =
      `import { createSystem, defaultConfig } from "@chakra-ui/react"\n` +
      `import { createChakraThemeOptions } from "../src/typography/chakra"\n` +
      `declare const theme: Parameters<typeof createChakraThemeOptions>[0]\n` +
      `const chakra = createChakraThemeOptions(theme)\n` +
      `if (chakra.status === "ready") createSystem(defaultConfig, ${expression})\n`
    const host = ts.createCompilerHost(options)
    const original = host.getSourceFile.bind(host)
    host.getSourceFile = (name, ...args) =>
      name === file
        ? ts.createSourceFile(
            name,
            source,
            options.target ?? ts.ScriptTarget.ES2020,
            true
          )
        : original(name, ...args)
    const program = ts.createProgram([file], options, host)
    return ts
      .getPreEmitDiagnostics(program)
      .map(
        (d) =>
          `${d.code}: ${ts.flattenDiagnosticMessageText(d.messageText, ` `)}`
      )
  }
  expect(
    diagnostics(`{ theme: { textStyles: { broken: 42 } } }`).some((d) =>
      d.startsWith(`2322:`)
    )
  ).toBe(true)
  expect(diagnostics(`chakra.system`)).toEqual([])
})

const engine = receivingBrowserChoice().engine
/** One layout unit (Chromium 1/64px, Gecko 1/60px), rounded up. */
const unit = 0.02
const families = [`inter`, `source-serif-4`, `bodoni-moda`]
const leadings = [0.8, 1.25, 1.6]
/**
 * Chakra's size names and the theme's scale step each takes: xs..5xl are
 * steps 1..9 (scale steps -0.5..2), 2xs is one step below step 1, and
 * 6xl..9xl continue beyond step 9 at its spacing (decisions by Kyle Mathews
 * (GitHub KyleAMathews), 2026-12-18).
 */
const sizes = [
  [`2xs`, -0.75],
  [`xs`, -0.5],
  [`sm`, -0.25],
  [`md`, 0],
  [`lg`, 0.25],
  [`xl`, 0.5],
  [`2xl`, 0.75],
  [`3xl`, 1],
  [`4xl`, 1.5],
  [`5xl`, 2],
  [`6xl`, 2.5],
  [`7xl`, 3],
  [`8xl`, 3.5],
  [`9xl`, 4],
] as const
/** Chakra's spacing tokens the fixture renders: native rem, as px. */
const spaces = [`0.5`, `1`, `4`, `8`, `16`, `96`] as const
/** Components whose recipes use text styles, outside the block roles. */
const consumerNames = [`badge`, `tag-root`, `tag-label`, `field-label`]
/** The text style a Chakra size px selects (Chakra's own token sizes), as scale steps. */
const chakraStepOf: Record<number, number> = {
  10: -0.75,
  12: -0.5,
  14: -0.25,
  16: 0,
  18: 0.25,
  20: 0.5,
}
const nativeSpace = (token: string) => Number.parseFloat(token) * 4
/** Chakra's control sizes. */
const controlSizes = [`xs`, `sm`, `md`, `lg`, `xl`] as const
/** Chakra's own control frames, px (Button and Input heights: its h 8..12). */
const frames = { xs: 32, sm: 36, md: 40, lg: 44, xl: 48 }
/** The step a control's text takes: Chakra's recipes use textStyle xs, sm, sm, md, md. */
const controlStep = { xs: 1, sm: 2, md: 2, lg: 3, xl: 3 }

interface History {
  family: string
  leading: number
  density: number
  width?: number
  responsive?: boolean
  scalarBreakpoint?: boolean
  container?: boolean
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
    [`react`, `react-dom`, `@chakra-ui/react`, `@emotion/react`].map((n) => [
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
          new URL(`./chakra-integration-fixture.tsx`, import.meta.url)
        ),
        formats: [`iife`],
        name: `ChakraIntegration`,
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
  await page.setViewportSize({ width: h.width ?? 760, height: 1600 })
  await page.setContent(
    `<!doctype html><html lang="en"><body style="margin:0;background:white"><div id="root"></div></body></html>`
  )
  // Chakra's CSS is generated at runtime (emotion): no stylesheet to add.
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
  await page.evaluate((plan) => window.chakraIntegration.mount(plan), {
    family: h.family,
    base: 16,
    leading: h.leading,
    density: h.density,
    anchors: codeAnchors,
    responsive: h.responsive,
    scalarBreakpoint: h.scalarBreakpoint,
    container: h.container,
    width: h.width,
  })
  await page.evaluate(() => document.fonts.ready)
  await settle(page)
  return {
    status: await page.evaluate(() => window.chakraIntegration.status()),
    boxes: await page.evaluate(() => window.chakraIntegration.measure()),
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

/** Chakra's button weight (medium). */
const buttonWeight = 500
/** Chakra's input weight. */
const inputWeight = 400
/**
 * The scale of the face a browser renders at `weight` for this family: CSS
 * font matching among the loaded faces (for 400 to 500: the weights from the
 * desired one up to 500, then below it, then above 500; above 500: up, then
 * down), then that face's physical-em ratio.
 */
function renderedFaceRatio(family: string, weight: number) {
  const faces = (
    codeAnchors as { family: string; weight: number; style: string }[]
  ).filter((a) => a.family === family && a.style === `normal`)
  const ascending = (list: typeof faces) =>
    [...list].sort((a, b) => a.weight - b.weight)
  const descending = (list: typeof faces) =>
    [...list].sort((a, b) => b.weight - a.weight)
  const order =
    weight >= 400 && weight <= 500
      ? [
          ...ascending(
            faces.filter((f) => f.weight >= weight && f.weight <= 500)
          ),
          ...descending(faces.filter((f) => f.weight < weight)),
          ...ascending(faces.filter((f) => f.weight > 500)),
        ]
      : [
          ...ascending(faces.filter((f) => f.weight >= weight)),
          ...descending(faces.filter((f) => f.weight < weight)),
        ]
  const chosen = order[0]
  return chosen ? physicalFontSize(1, chosen as never) : 1
}

const near = (a: number, b: number, tolerance = unit) =>
  Math.abs(a - b) <= tolerance

const laws = {
  roles: `chakra role fidelity`,
  controls: `chakra control frames`,
  emphasis: `chakra emphasis`,
  portals: `chakra portals`,
  weights: `chakra weights`,
  spacing: `chakra spacing`,
  consumers: `chakra text styles`,
  link: `chakra link inheritance`,
  list: `chakra prose list`,
  responsive: `chakra responsive text style`,
} as const

/** Every element the fixture renders; a missing one fails, it is not skipped. */
const required = [
  `ref:p`,
  `ref:code`,
  ...[1, 2, 3, 4, 5, 6].map((n) => `ref:h${n}`),
  `text`,
  `link-parent`,
  `link`,
  `link-underline`,
  `link-colored`,
  `link-colored-ref`,
  `list-ref`,
  `list-ref-first`,
  `list-ref-last`,
  `list`,
  `list-first`,
  `list-last`,
  `plain-list`,
  `plain-first`,
  `plain-last`,
  `widget-item`,
  `widget-item-out`,
  `ordered`,
  `ordered-ref`,
  `nested`,
  `nested-ref`,
  `nested-first`,
  `nested-last`,
  `nested-ref-first`,
  `nested-ref-last`,
  `responsive-text`,
  `responsive-heading`,
  `responsive-space`,
  ...sizes.map(([s]) => `text-${s}`),
  `heading`,
  ...sizes.map(([s]) => `heading-${s}`),
  `weight-semibold`,
  `weight-normal`,
  `heading-div`,
  ...spaces.map((s) => `space-${s}`),
  ...consumerNames.flatMap((n) => [n, `${n}-out`]),
  `code`,
  `strong`,
  `em`,
  `text-emphasis`,
  `strong-lg`,
  `em-lg`,
  `text-emphasis-lg`,
  ...controlSizes.map((s) => `button-${s}`),
  ...controlSizes.map((s) => `input-${s}`),
  ...[`dialog`, `popover`, `menu`].flatMap((p) => [
    `${p}-text`,
    `${p}-text-sm`,
    `${p}-heading-lg`,
  ]),
  `dialog-button-md`,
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
    return violation(`measured`, `Chakra options ${m.status}`, law)
  for (const name of required)
    if (!m.boxes[name]) return violation(`measured`, `no ${name} element`, law)
  const b = m.boxes as Record<string, Box>
  const where = `${h.family} @ ${h.leading} density ${h.density} (${engine})`
  const theme = themeOf(h)
  const tokens = theme.tokens
  const stepSize = (step: number) => tokens[step - 1].fontSize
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

  // The faces' scales from the model, not from a measured reference: a
  // measured size is rounded by the engine, and a high step multiplies it.
  const bodyScale = renderedFaceRatio(h.family, 400)
  const headingScale = renderedFaceRatio(h.family, 700)

  if (!only || only === laws.roles) {
    const r = laws.roles
    const failure =
      same(`text`, `ref:p`, [`fontSize`, `lineHeight`, `family`], r) ??
      same(`code`, `ref:code`, [`fontSize`, `family`], r) ??
      same(
        `heading`,
        `heading-xl`,
        [`fontSize`, `lineHeight`, `family`, `weight`],
        r
      )
    if (failure) return failure
    // Each Text size is its step at the body face: the body's physical size
    // scaled by the step's reference size, at the step's line height.
    for (const [size, step] of sizes) {
      const reference = Number.parseFloat(
        theme.scale(step)[`--type-reference-size`]!
      )
      const bodyLine = Number.parseFloat(theme.scale(step).lineHeight!)
      const headingLine = reference * h.leading
      const expected = bodyScale * reference
      const t = b[`text-${size}`]
      if (!near(t.fontSize, expected))
        return violation(
          `measured`,
          `${where}: Text ${size} font-size ${t.fontSize}px, expected step ${step} ${expected.toFixed(3)}px`,
          r,
          { actual: t.fontSize, expected }
        )
      if (!near(t.lineHeight, bodyLine))
        return violation(
          `measured`,
          `${where}: Text ${size} line-height ${t.lineHeight}px, expected ${bodyLine}px`,
          r,
          { actual: t.lineHeight, expected: bodyLine }
        )
      if (t.family !== b[`ref:p`].family)
        return violation(
          `measured`,
          `${where}: Text ${size} family ${t.family}, the library's body has ${b[`ref:p`].family}`,
          r
        )
      // Each Heading size is the same step at the heading face, at the
      // step's heading line height, in the library's heading family and weight.
      const heading = b[`heading-${size}`]
      const headingExpected = headingScale * reference
      if (!near(heading.fontSize, headingExpected))
        return violation(
          `measured`,
          `${where}: Heading ${size} font-size ${heading.fontSize}px, expected step ${step} ${headingExpected.toFixed(3)}px`,
          r,
          { actual: heading.fontSize, expected: headingExpected }
        )
      if (!near(heading.lineHeight, headingLine))
        return violation(
          `measured`,
          `${where}: Heading ${size} line-height ${heading.lineHeight}px, expected ${headingLine}px`,
          r,
          { actual: heading.lineHeight, expected: headingLine }
        )
      if (
        heading.family !== b[`ref:h2`].family ||
        heading.weight !== b[`ref:h2`].weight
      )
        return violation(
          `measured`,
          `${where}: Heading ${size} ${heading.weight} ${heading.family}, the library's heading has ${b[`ref:h2`].weight} ${b[`ref:h2`].family}`,
          r
        )
    }
  }

  if (!only || only === laws.controls) {
    const r = laws.controls
    // Chakra's buttons keep their medium (500) weight and take the face that
    // renders at it, at the step their size selects; its editors keep 400.
    const buttonRatio = renderedFaceRatio(h.family, buttonWeight)
    const inputRatio = renderedFaceRatio(h.family, inputWeight)
    for (const size of controlSizes) {
      const step = controlStep[size]
      const button = b[`button-${size}`]
      const label = stepSize(step) * buttonRatio
      if (button.weight !== String(buttonWeight))
        return violation(
          `measured`,
          `${where}: Button ${size} label weight ${button.weight}, Chakra's is ${buttonWeight}`,
          r
        )
      if (!near(button.fontSize, label))
        return violation(
          `measured`,
          `${where}: Button ${size} label ${button.fontSize}px, expected step ${step} at the ${buttonWeight} face ${label.toFixed(3)}px`,
          r,
          { actual: button.fontSize, expected: label }
        )
      if (!near(button.height, frames[size]))
        return violation(
          `measured`,
          `${where}: Button ${size} frame ${button.height}px, Chakra's is ${frames[size]}px`,
          r,
          { actual: button.height, expected: frames[size] }
        )
      // The input frame is Chakra's whatever the line box (decision
      // 2026-12-12: a taller line box spills into the padding).
      const input = b[`input-${size}`]
      const text = stepSize(step) * inputRatio
      if (!near(input.fontSize, text))
        return violation(
          `measured`,
          `${where}: Input ${size} text ${input.fontSize}px, expected step ${step} at the ${inputWeight} face ${text.toFixed(3)}px`,
          r,
          { actual: input.fontSize, expected: text }
        )
      if (!near(input.height, frames[size]))
        return violation(
          `measured`,
          `${where}: Input ${size} frame ${input.height}px, Chakra's is ${frames[size]}px`,
          r,
          { actual: input.height, expected: frames[size] }
        )
    }
  }

  if (!only || only === laws.emphasis) {
    const r = laws.emphasis
    const failure =
      same(`strong`, `text-emphasis`, [`fontSize`, `family`], r) ??
      same(`em`, `text-emphasis`, [`fontSize`, `family`], r) ??
      same(`strong-lg`, `text-emphasis-lg`, [`fontSize`, `family`], r) ??
      same(`em-lg`, `text-emphasis-lg`, [`fontSize`, `family`], r)
    if (failure) return failure
  }

  if (!only || only === laws.weights) {
    const r = laws.weights
    // Chakra's weight tokens stay Chakra's; its Heading recipe takes the
    // theme's heading weight, whatever element renders it.
    for (const [name, weight] of [
      [`weight-semibold`, `600`],
      [`weight-normal`, `400`],
    ] as const)
      if (b[name].weight !== weight)
        return violation(
          `measured`,
          `${where}: ${name} weight ${b[name].weight}, Chakra's token is ${weight}`,
          r,
          { actual: b[name].weight, expected: weight }
        )
    const failure = same(`heading-div`, `ref:h2`, [`weight`], r)
    if (failure) return failure
  }

  if (!only || only === laws.spacing) {
    const r = laws.spacing
    // Chakra's spacing token N is N * 4 native px; the theme's rhythm scales
    // a native 16px to one body rhythm, times the density.
    const unit = (Number.parseFloat(theme.rhythm()) * h.density) / 16
    for (const space of spaces) {
      const expected = nativeSpace(space) * unit
      const actual = b[`space-${space}`].padding
      if (!near(actual, expected))
        return violation(
          `measured`,
          `${where}: p=${space} padding ${actual}px, expected ${expected.toFixed(3)}px`,
          r,
          { actual, expected }
        )
    }
  }

  if (!only || only === laws.consumers) {
    const r = laws.consumers
    // Badge, Tag and Field label use text styles but are not blocks of text:
    // they keep Chakra's own padding (read from the same component outside
    // the scope), while their text follows the theme at the text style's step
    // (the step of the size Chakra gives it outside the scope).
    for (const name of consumerNames) {
      const own = b[`${name}-out`]
      const inside = b[name]
      for (const key of [`paddingTop`, `paddingBottom`] as const)
        if (!near(inside[key], own[key]))
          return violation(
            `measured`,
            `${where}: ${name} ${key} ${inside[key]}px in the scope, Chakra's own is ${own[key]}px`,
            r,
            { actual: inside[key], expected: own[key] }
          )
      const step = chakraStepOf[Math.round(own.fontSize)]
      if (step === undefined)
        return violation(
          `measured`,
          `${where}: ${name} has an unknown Chakra size ${own.fontSize}px`,
          r
        )
      const reference = Number.parseFloat(
        theme.scale(step)[`--type-reference-size`]!
      )
      const expected = bodyScale * reference
      const line = Number.parseFloat(theme.scale(step).lineHeight!)
      if (!near(inside.fontSize, expected))
        return violation(
          `measured`,
          `${where}: ${name} font-size ${inside.fontSize}px, expected step ${step} ${expected.toFixed(3)}px`,
          r,
          { actual: inside.fontSize, expected }
        )
      if (!near(inside.lineHeight, line))
        return violation(
          `measured`,
          `${where}: ${name} line-height ${inside.lineHeight}px, expected ${line}px`,
          r,
          { actual: inside.lineHeight, expected: line }
        )
      if (inside.family !== b[`ref:p`].family)
        return violation(
          `measured`,
          `${where}: ${name} family ${inside.family}, the library's body has ${b[`ref:p`].family}`,
          r
        )
    }
  }

  // Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-14:
  // everything follows the theme; 2026-12-17: use the library's mechanisms.
  if (!only || only === laws.link) {
    const failure =
      same(
        `link`,
        `link-parent`,
        [`fontSize`, `lineHeight`, `family`, `color`],
        laws.link
      ) ??
      same(
        `link-underline`,
        `link-parent`,
        [`fontSize`, `lineHeight`, `family`, `color`],
        laws.link
      ) ??
      same(`link-colored`, `link-colored-ref`, [`color`], laws.link)
    if (failure) return failure
  }
  if (!only || only === laws.list) {
    const r = laws.list
    const failure =
      same(
        `list`,
        `list-ref`,
        [
          `fontSize`,
          `lineHeight`,
          `family`,
          `marginStart`,
          `marginEnd`,
          `marginBottom`,
          `paddingTop`,
          `paddingBottom`,
          `display`,
          `textBoxTrim`,
        ],
        r
      ) ??
      same(
        `ordered`,
        `ordered-ref`,
        [
          `marginStart`,
          `marginBottom`,
          `paddingTop`,
          `paddingBottom`,
          `textBoxTrim`,
        ],
        r
      ) ??
      same(
        `nested`,
        `nested-ref`,
        [
          `marginStart`,
          `marginBottom`,
          `paddingTop`,
          `paddingBottom`,
          `textBoxTrim`,
        ],
        r
      ) ??
      same(`nested-first`, `nested-ref-first`, [`marginBottom`], r) ??
      same(`nested-last`, `nested-ref-last`, [`marginBottom`], r) ??
      same(`list-first`, `list-ref-first`, [`marginBottom`, `display`], r) ??
      same(`list-last`, `list-ref-last`, [`marginBottom`, `display`], r) ??
      same(
        `plain-list`,
        `list-ref`,
        [
          `marginStart`,
          `marginBottom`,
          `paddingTop`,
          `paddingBottom`,
          `textBoxTrim`,
        ],
        r
      ) ??
      same(`plain-first`, `list-ref-first`, [`marginBottom`], r) ??
      same(`plain-last`, `list-ref-last`, [`marginBottom`], r) ??
      same(`widget-item`, `widget-item-out`, [`display`], r)
    if (failure) return failure
    if (b[`plain-first`].marker !== `none`)
      return violation(
        `measured`,
        `${where}: plain List exposes a ${b[`plain-first`].marker} marker`,
        r
      )
    const plainStep = b[`plain-last`].top - b[`plain-first`].top
    const proseStep = b[`list-ref-last`].top - b[`list-ref-first`].top
    if (!near(plainStep, proseStep))
      return violation(
        `measured`,
        `${where}: plain List item advance ${plainStep}px, prose ${proseStep}px`,
        r,
        { actual: plainStep, expected: proseStep }
      )
  }
  if (!only || only === laws.responsive) {
    // Chakra's md begins at 48rem.
    const failure = same(
      `responsive-text`,
      (h.width ?? 760) >= 768 ? `text-lg` : `text-sm`,
      [`fontSize`, `lineHeight`, `family`, `paddingTop`, `paddingBottom`],
      laws.responsive
    )
    if (failure) return failure
  }

  if (!only || only === laws.portals) {
    const r = laws.portals
    // Portalled content with the portal props takes the roles it takes in
    // the scope: the same Text, Text size and Heading size, and Button.
    const failure =
      [`dialog`, `popover`, `menu`]
        .flatMap((p) => [
          same(`${p}-text`, `text`, [`fontSize`, `lineHeight`, `family`], r),
          same(
            `${p}-text-sm`,
            `text-sm`,
            [`fontSize`, `lineHeight`, `family`],
            r
          ),
          same(
            `${p}-heading-lg`,
            `heading-lg`,
            [`fontSize`, `lineHeight`, `family`, `weight`],
            r
          ),
        ])
        .find(Boolean) ??
      same(
        `dialog-button-md`,
        `button-md`,
        [`fontSize`, `height`, `weight`, `family`],
        r
      )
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
  id: `chakra-integration`,
  owns: [`src/typography/chakra.ts#createChakraThemeOptions`],
  law: {
    statement: `Link inherits its surrounding text and color, and Chakra lists match prose lists in indent, item spacing and trim, including nested, ordered and plain lists, while widget list items keep Chakra's own display; responsive text styles take their selected step. For every ready theme, real Chakra components in the library's Chakra scope keep the theme's roles: Text is the body role, each Text textStyle xs..5xl the theme's steps 1..9, 2xs one scale step below step 1 and 6xl..9xl beyond step 9 (the theme's own scale(), never clamped), at the body face's normalization and the step's line height, each Heading size the same step at the heading face and the step's heading line height in the library's heading family and weight (the default Heading is size xl), and Code the library's inline code; Button and Input keep Chakra's frames (32, 36, 40, 44, 48px for xs..xl) whatever the input line box, the Button label keeps Chakra's 500 weight and the Input text its 400, each at the step its size selects and sized from the face that renders at that weight; strong and em inside Text keep its font size and family, at the default size and at textStyle lg; Text, Heading and Button inside a Dialog, Popover and Menu that carry the portal props take the same font size, line height, family, weight and frame as the same component in the scope; Chakra's semibold and normal weight tokens keep Chakra's values (600, 400) while its Heading recipe takes the theme's heading weight on any element; Chakra's spacing tokens are native px (token N is 4N px) scaled by the theme's rhythm over 16 and the density, on padding; Badge, Tag and Field label, whose recipes use text styles, keep Chakra's own block padding (that of the same component outside the scope) while their font size and line height are the theme's at their text style's step and their family the body's; within one layout unit (${unit}px), in Chromium, Firefox and WebKit.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-11: the libraries to cover are Mantine, Chakra UI v3, Ant Design, and prove the unstyled ones. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-11: buttons keep their library's weight, sized from that face (Chakra's medium 500, as Mantine's 600). Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-18: Chakra's xs..5xl are steps 1..9, and 2xs and 6xl..9xl come from the theme's own scale() one step below step 1 and beyond step 9, never clamped. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-18: Chakra's fontWeights tokens stay Chakra's, and its Heading recipe takes the theme's heading weight. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-18: Chakra's spacing tokens bind to the theme's rhythm, as the Mantine and Radix adapters do. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-16: flow blocks are reference line boxes; standalone text keeps its protected box (the reserve belongs to blocks of text, not to components that only use a text style). Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-14: prose layout is for content lists, not widgets. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-14: the point of this library is that you setup your typography settings somewhere and then everything follows it. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-15: we control everything so switching fonts is as easy as switching colors. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-17: each integration reaches the same styles through the library's own mechanisms. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-08: bold and italic keep the font designer's sizing. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-11: a fixed-height host keeps its content box. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the input line box covers the face's ink in every clipping engine, and a taller line box spills into the padding (the padding-for-content trade is withdrawn: content boxes do not clip).`,
    limits: `Chakra UI 3.38.0 at its default theme, base 16px, three bundled faces at weight 400 and leading 0.8, 1.25 and 1.6, DPR 1, the configured browser on its OS. Chakra's baseline CSS is applied inside the scope only (its own preflight scope). Densities 0.5, 1, 1.5 and 2 (spacing only). Other components, bare fontSize and lineHeight style props, responsive props other than the covered examples, sizes tokens (frames stay Chakra's) and color modes are not covered.`,
  },
  histories: {
    enumerated: families
      .flatMap((family) =>
        leadings.map((leading) => ({ family, leading, density: 1 }))
      )
      .concat([
        { family: `inter`, leading: 1.25, density: 2 },
        { family: `source-serif-4`, leading: 1.6, density: 0.5 },
        { family: `bodoni-moda`, leading: 0.8, density: 1.5 },
      ]),
    states: [`measured`],
  },
  reached: () => [`measured`],
  model: () => ({ engine }),
  label: (h: History) =>
    `${h.family} @ ${h.leading}${h.density === 1 ? `` : ` density ${h.density}`}`,
  driver: async (h, observe) => observe(`measured`, await measure(h)),
  check: (h, trace) => check(h, trace),
  calibrations: [
    {
      name: `a Link in another color`,
      law: laws.link,
      history: { enumerated: 4 },
      corrupt: corrupt(`link`, (box) => ({ ...box, color: `rgb(0, 0, 0)` })),
    },
    {
      name: `an authored Link color ignored`,
      law: laws.link,
      history: { enumerated: 4 },
      corrupt: corrupt(`link-colored`, (box) => ({
        ...box,
        color: `rgb(0, 0, 0)`,
      })),
    },
    {
      name: `prose display on a widget list item`,
      law: laws.list,
      history: { enumerated: 4 },
      corrupt: corrupt(`widget-item`, (box) => ({ ...box, display: `block` })),
    },
    {
      name: `a marker on a plain List item`,
      law: laws.list,
      history: { enumerated: 4 },
      corrupt: corrupt(`plain-first`, (box) => ({ ...box, marker: `disc` })),
    },
    {
      name: `plain List items without their line advance`,
      law: laws.list,
      history: { enumerated: 4 },
      corrupt: corrupt(`plain-last`, (box) => ({ ...box, top: box.top + 1 })),
    },
    {
      name: `a List without its prose trim`,
      law: laws.list,
      history: { enumerated: 4 },
      corrupt: corrupt(`list`, (box) => ({ ...box, textBoxTrim: `invalid` })),
    },
    {
      name: `a List without its prose indent`,
      law: laws.list,
      history: { enumerated: 4 },
      corrupt: corrupt(`list`, (box) => ({
        ...box,
        marginStart: box.marginStart + 1,
      })),
    },
    {
      name: `a List item without its prose spacing`,
      law: laws.list,
      history: { enumerated: 4 },
      corrupt: corrupt(`list-first`, (box) => ({
        ...box,
        marginBottom: box.marginBottom + 1,
      })),
    },
    {
      name: `a responsive Text at another step`,
      law: laws.responsive,
      history: { enumerated: 4 },
      corrupt: corrupt(`responsive-text`, (box) => ({
        ...box,
        fontSize: box.fontSize + 1,
      })),
    },
    {
      name: `a Heading one px too large`,
      law: laws.roles,
      history: { enumerated: 4 },
      corrupt: corrupt(`heading-xl`, (box) => ({
        ...box,
        fontSize: box.fontSize + 1,
      })),
    },
    {
      name: `a Heading at the body line height`,
      law: laws.roles,
      history: { enumerated: 4 },
      corrupt: corrupt(`heading-md`, (box) => ({
        ...box,
        lineHeight: box.lineHeight + 1,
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
      name: `strong text resized inside a larger Text`,
      law: laws.emphasis,
      history: { enumerated: 4 },
      corrupt: corrupt(`strong-lg`, (box) => ({
        ...box,
        fontSize: box.fontSize * 1.05,
      })),
    },
    {
      name: `a portalled Heading one px too large`,
      law: laws.portals,
      history: { enumerated: 4 },
      corrupt: corrupt(`popover-heading-lg`, (box) => ({
        ...box,
        fontSize: box.fontSize + 1,
      })),
    },
    {
      name: `a portalled Text at another line height`,
      law: laws.portals,
      history: { enumerated: 4 },
      corrupt: corrupt(`menu-text-sm`, (box) => ({
        ...box,
        lineHeight: box.lineHeight + 1,
      })),
    },
    {
      name: `a portalled Button one px taller`,
      law: laws.portals,
      history: { enumerated: 4 },
      corrupt: corrupt(`dialog-button-md`, (box) => ({
        ...box,
        height: box.height + 1,
      })),
    },
    {
      name: `a semibold token bound to another weight`,
      law: laws.weights,
      history: { enumerated: 4 },
      corrupt: corrupt(`weight-semibold`, (box) => ({ ...box, weight: `700` })),
    },
    {
      name: `a Heading recipe at another weight`,
      law: laws.weights,
      history: { enumerated: 4 },
      corrupt: corrupt(`heading-div`, (box) => ({
        ...box,
        weight: box.weight === `400` ? `700` : `400`,
      })),
    },
    {
      name: `a spacing token one px wide`,
      law: laws.spacing,
      history: { enumerated: 4 },
      corrupt: corrupt(`space-4`, (box) => ({
        ...box,
        padding: box.padding + 1,
      })),
    },
    {
      name: `a spacing token at native px under density`,
      law: laws.spacing,
      history: { enumerated: 10 },
      corrupt: corrupt(`space-8`, (box) => ({
        ...box,
        padding: 32,
      })),
    },
    {
      name: `a Text size past step 9 clamped`,
      law: laws.roles,
      history: { enumerated: 4 },
      corrupt: corrupt(`text-9xl`, (box) => ({
        ...box,
        fontSize: box.fontSize / 2,
      })),
    },
    {
      name: `a Heading size below step 1 clamped`,
      law: laws.roles,
      history: { enumerated: 4 },
      corrupt: corrupt(`heading-2xs`, (box) => ({
        ...box,
        fontSize: box.fontSize * 1.19,
      })),
    },
    {
      name: `a Badge with the block role's padding`,
      law: laws.consumers,
      history: { enumerated: 4 },
      corrupt: corrupt(`badge`, (box) => ({
        ...box,
        paddingTop: box.paddingTop + 3,
      })),
    },
    {
      name: `a Tag label with a block role's reserve below`,
      law: laws.consumers,
      history: { enumerated: 4 },
      corrupt: corrupt(`tag-label`, (box) => ({
        ...box,
        paddingBottom: box.paddingBottom + 2,
      })),
    },
    {
      name: `a Field label off the theme's size`,
      law: laws.consumers,
      history: { enumerated: 4 },
      corrupt: corrupt(`field-label`, (box) => ({
        ...box,
        fontSize: box.fontSize * 1.05,
      })),
    },
    {
      name: `a Badge at another line height`,
      law: laws.consumers,
      history: { enumerated: 4 },
      corrupt: corrupt(`badge`, (box) => ({
        ...box,
        lineHeight: box.lineHeight + 1,
      })),
    },
  ],
  timeout: 240000,
})

interface ResponsiveMeasured {
  responsive: Measured
  scalar: Measured
}
const corruptResponsive =
  (name: string) =>
  (trace: readonly { checkpoint: string; value: unknown }[]) =>
    trace.map((t) => {
      if (t.checkpoint !== `measured`) return t
      const value = t.value as ResponsiveMeasured
      const box = value.responsive.boxes[name]!
      return {
        ...t,
        value: {
          ...value,
          responsive: {
            ...value.responsive,
            boxes: {
              ...value.responsive.boxes,
              [name]: { ...box, fontSize: box.fontSize + 1 },
            },
          },
        },
      }
    })

/** Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-14: everything
 * follows the theme. Decision 2026-12-17: use the library's mechanisms. */
oracleProperty({
  id: `chakra-responsive-theme`,
  owns: [`src/typography/chakra.ts#createChakraThemeOptions`],
  law: {
    statement: `A responsive theme's Chakra text styles, Heading sizes, input line boxes and spacing tokens match the same scalar theme at either side of the core breakpoint. Chakra's own responsive textStyle, Heading size and padding props select the matching step at its breakpoint.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-14: everything follows the theme. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-17: use the library's mechanisms.`,
    limits: `Chakra 3.38.0, viewport and named-container core breakpoints at 700px; widths 600, 700, 767, 768 and 800px; Chakra md at 768px; Inter and Source Serif, density 1.`,
  },
  histories: {
    enumerated: [`inter`, `source-serif-4`].flatMap((family) =>
      [600, 700, 767, 768, 800].flatMap((width) =>
        [false, true].map((container) => ({
          family,
          width,
          container,
          leading: 1.25,
          density: 1,
        }))
      )
    ),
    states: [`measured`],
  },
  reached: () => [`measured`],
  model: () => ({ engine }),
  label: (h) =>
    `${h.family} at ${h.width}px ${h.container ? `container` : `viewport`}`,
  driver: async (h, observe) => {
    const responsive = await measure({ ...h, responsive: true })
    const scalar = await measure({ ...h, scalarBreakpoint: h.width >= 700 })
    observe(`measured`, { responsive, scalar })
  },
  check: (h, trace) => {
    const m = trace.find((t) => t.checkpoint === `measured`)?.value as
      | ResponsiveMeasured
      | undefined
    if (!m || m.responsive.status !== `ready` || m.scalar.status !== `ready`)
      return violation(
        `measured`,
        `missing ready responsive or scalar theme`,
        `chakra responsive theme`
      )
    for (const name of [
      `text`,
      `text-xs`,
      `text-lg`,
      `text-6xl`,
      `heading-md`,
      `heading-6xl`,
      `input-md`,
      `space-4`,
      `badge`,
    ]) {
      const a = m.responsive.boxes[name],
        b = m.scalar.boxes[name]
      if (!a || !b)
        return violation(
          `measured`,
          `missing ${name}`,
          `chakra responsive theme`
        )
      for (const key of [
        `fontSize`,
        `lineHeight`,
        `family`,
        `weight`,
        `padding`,
        `paddingTop`,
        `paddingBottom`,
      ] as const) {
        if (
          typeof a[key] === `number`
            ? !near(a[key] as number, b[key] as number)
            : a[key] !== b[key]
        )
          return violation(
            `measured`,
            `${h.family} at ${h.width}px: ${name} ${key} ${a[key]}, scalar ${b[key]}`,
            `chakra responsive theme`,
            { actual: a[key], expected: b[key] }
          )
      }
    }
    const own = m.responsive.boxes[`responsive-text`],
      expected = m.responsive.boxes[h.width >= 768 ? `text-lg` : `text-sm`]
    if (!own || !expected)
      return violation(
        `measured`,
        `missing responsive Text`,
        `chakra responsive prop`
      )
    for (const key of [
      `fontSize`,
      `lineHeight`,
      `paddingTop`,
      `paddingBottom`,
    ] as const)
      if (!near(own[key], expected[key]))
        return violation(
          `measured`,
          `${h.width}px: responsive Text ${key} ${own[key]}, expected ${expected[key]}`,
          `chakra responsive prop`
        )
    const heading = m.responsive.boxes[`responsive-heading`]
    const headingExpected =
      m.responsive.boxes[h.width >= 768 ? `heading-lg` : `heading-sm`]
    const space = m.responsive.boxes[`responsive-space`]
    const spaceExpected =
      m.responsive.boxes[h.width >= 768 ? `space-8` : `space-4`]
    if (!heading || !headingExpected || !space || !spaceExpected)
      return violation(
        `measured`,
        `missing responsive Heading or space`,
        `chakra responsive prop`
      )
    for (const key of [
      `fontSize`,
      `lineHeight`,
      `paddingTop`,
      `paddingBottom`,
    ] as const)
      if (!near(heading[key], headingExpected[key]))
        return violation(
          `measured`,
          `responsive Heading ${key} ${heading[key]}, expected ${headingExpected[key]}`,
          `chakra responsive prop`
        )
    if (!near(space.padding, spaceExpected.padding))
      return violation(
        `measured`,
        `responsive padding ${space.padding}, expected ${spaceExpected.padding}`,
        `chakra responsive prop`
      )
    return pass
  },
  calibrations: [
    {
      name: `a responsive token stuck at another size`,
      law: `chakra responsive theme`,
      history: { enumerated: 0 },
      corrupt: corruptResponsive(`text-lg`),
    },
    {
      name: `a responsive prop selecting another size`,
      law: `chakra responsive prop`,
      history: { enumerated: 0 },
      corrupt: corruptResponsive(`responsive-text`),
    },
  ],
})
