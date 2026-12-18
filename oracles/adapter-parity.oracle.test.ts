/**
 * Adapter parity. One theme, rendered through every component-library
 * adapter in one document beside the plain css core, gives matched roles the
 * same typography. The principle (Kyle Mathews, GitHub KyleAMathews,
 * 2026-12-14): "the point of this library is that you setup your typography
 * settings somewhere and then everything follows it"; (2026-12-17): "in
 * general each integration should get to the same styles using the library's
 * own mechanisms right?"
 *
 * The document holds seven sections: the plain css core (`.typography` with
 * `p`, `h1`-`h6` and inline `code`) and real components from Radix Themes,
 * MUI, Mantine, Chakra UI, shadcn/Tailwind and Base UI, each inside its own scope with
 * its adapter's CSS. The mapping below is the law's expectation: for every
 * role, the libraries whose natural mapping binds it to the same core
 * reference size render the same typography. Libraries bound to different
 * reference sizes are never forced together (decision by Kyle Mathews
 * (GitHub KyleAMathews), 2026-12-12: each adapter follows its host's scale —
 * Radix copies Radix's token steps, shadcn copies Tailwind's utilities, the
 * others take the default scale).
 *
 * Mapping (role → library → component and the core reference size its
 * binding selects; the cited file is where the binding lives):
 *
 * | role   | core                    | Radix Themes            | MUI                | Mantine                     | Chakra UI                   | shadcn/Tailwind            | Base UI                  |
 * | ------ | ----------------------- | ----------------------- | ------------------ | --------------------------- | --------------------------- | -------------------------- | ------------------------ |
 * | body   | `p` — 0                 | `Text` size 3 — 0       | `body1` — 0        | `Text` (md) — 0             | `Text` md — 0               | `p` — 0                    | `p` — 0                  |
 * | small  | —                       | `Text` size 2 — -0.25   | `body2` — -0.25    | `Text` size sm — -0.25      | `Text` sm — -0.25           | —                          | —                        |
 * | h1     | `h1` — 1                | `Heading` size 7 — 1    | variant `h1` — 1   | `Title` order 1 — 1         | `Heading` 3xl — 1           | `h1` — 1                   | `h1` — 1                 |
 * | h2     | `h2` — 0.6              | `Heading` size 6 — 0.75 | variant `h2` — 0.75| `Title` order 2 — 0.6       | `Heading` 2xl — 0.75        | `h2` — 0.6                 | `h2` — 0.6               |
 * | h3     | `h3` — 0.4              | `Heading` size 5 — 0.5  | variant `h3` — 0.5 | `Title` order 3 — 0.4       | `Heading` xl — 0.5          | `h3` — 0.4                 | `h3` — 0.4               |
 * | h4     | `h4` — 0                | `Heading` size 4 — 0.25 | variant `h4` — 0.25| `Title` order 4 — 0         | `Heading` lg — 0.25         | `h4` — 0                   | `h4` — 0                 |
 * | h5     | `h5` — -0.2             | `Heading` size 3 — 0    | variant `h5` — 0   | `Title` order 5 — -0.2      | `Heading` md — 0            | `h5` — -0.2                | `h5` — -0.2              |
 * | h6     | `h6` — -0.3             | `Heading` size 2 — -0.25| variant `h6` — -0.25| `Title` order 6 — -0.3     | `Heading` sm — -0.25        | `h6` — -0.3                | `h6` — -0.3              |
 * | code   | inline `code` — body    | `Code` size 3 — body    | inline `code` — body | `Code` in `Text` — body   | `Code` in `Text` — body     | inline `code` — body       | inline `code` — body     |
 * | button | —                       | `Button` size 3 — 0     | `Button` — 0       | `Button` (sm) — -0.25       | `Button` (md) — -0.25       | `Button` — Tailwind's sm   | `Button` — 0             |
 * | input  | —                       | `TextField` size 3 — 0  | `TextField` — 0    | `TextInput` (sm) — -0.25    | `Input` (md) — -0.25        | `Input` text-base — 0      | `Input` — 0              |
 *
 * Binding citations. Core: `src/typography/typography.ts` — the prose roles
 * (`p` at the body token, `hN` at typography.js's heading steps 5/5..-1.5/5)
 * and the inline code role. Radix: `src/typography/radix.ts` +
 * `typography.toString({adapter:'radix'})` — Radix's own token steps
 * (`--font-size-N`, heading sizes 7..2 at the steps 1..-0.25). MUI:
 * `src/typography/mui.ts` — `role(index)` binds each variant to the reference
 * token `tokens[index]` (body1/subtitle2/button → 2, body2/h6 → 1,
 * caption/overline → 0, subtitle1 → 3, h1..h6 → 6..1). Mantine:
 * `src/typography/mantine.ts` — `--mantine-font-size-<name>`:
 * `var(--type-size-<step>)` for xs..xl (steps 1..5), `Title` order n takes
 * `--type-hN-size` (the library's own hN), `Button` keeps its sm size
 * (`--button-fz` default `--mantine-font-size-sm`). Chakra:
 * `src/typography/chakra.ts` — a Chakra Text has no stable class, so a Text
 * takes its `textStyle` (the system config's text styles bind md to scale
 * step 0 and sm to -0.25, each with the face normalization and the step's
 * line height); `Heading` size 3xl..sm are the scale steps 1..-0.25 (the
 * same grid as Radix and MUI), Code is the library's inline code, and the
 * default (md) Button and Input recipes use text style sm (step -0.25).
 * shadcn/Tailwind:
 * `src/typography/shadcn.ts` — the semantic elements take the core's roles,
 * the utilities keep Tailwind's own ratios (`nativeText`), the Button label
 * carries Tailwind's `text-sm`. Base UI: `src/typography/base-ui.ts` +
 * `src/typography/base-ui-packet.ts` — behavior only; the plain semantic
 * elements are the core's roles and the controls inherit the body face.
 *
 * Required to be equal, within one layout unit, inside every group of the
 * table (the entries sharing a step): font family, computed font size, line
 * height, the first baseline's offset from the box's top, and the box's
 * height. Roles whose box is not the theme's reference line box compare the
 * quantities its mapping owns: inline code's family and computed size (its
 * own line box is suppressed inside prose), button text's family and the
 * reference em its binding resolves to (each host's own control weight —
 * Radix Themes and shadcn the medium face, MUI and Base UI the body face,
 * Mantine its 600, Chakra its medium 500 — rescales the computed size to the same apparent size, so
 * the computed sizes are the libraries' own and are not forced together;
 * decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: Mantine's
 * buttons keep their 600 weight, sized from the face that renders at it),
 * input text's family, computed size and line height (every editor binds the
 * body's 400 face, so the computed sizes are comparable; the editor's line
 * box is the theme's and the frame stays the library's — decision by Kyle
 * Mathews (GitHub KyleAMathews), 2026-11-22: native controls keep their
 * frames). Adding an adapter is one table entry and one fixture section.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-18: the parity law
 * itself — matched roles, one theme, every adapter, one document.
 */
import { fileURLToPath } from "node:url"
import path from "node:path"
import fs from "node:fs"
import ts from "typescript"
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
import { canvasInkIsOutline } from "./platform-text"
import { settle } from "./settle"
import { Typography } from "../src/typography/typography"
import { createRadixThemeOptions } from "../src/typography/radix"
import { createMuiThemeOptions } from "../src/typography/mui"
import { createMantineThemeOptions } from "../src/typography/mantine"
import { createChakraThemeOptions } from "../src/typography/chakra"
import { createShadcnThemeOptions } from "../src/typography/shadcn"
import { createBaseUIThemeOptions } from "../src/typography/base-ui"
import { createAntdThemeOptions } from "../src/typography/antd"
import { prepareMuiCallback } from "./mui-callback-preflight"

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
const base = 16

interface History {
  family: string
  leading: number
}
interface Box {
  family: string
  size: number
  lineHeight: number
  weight: string
  height: number
  baseline: number | null
}
interface Measured {
  status: string
  boxes: Record<string, Box | null>
}

const exampleRequire = createRequire(
  new URL(`../example/package.json`, import.meta.url)
)
const examplePackage = fileURLToPath(
  new URL(`../example/package.json`, import.meta.url)
)
/** Packages only the example workspace installs: resolve there, honoring
 * their exports maps (the fixture imports them from outside the example). */
const exampleLibraries = [
  `@mantine/core`,
  `@mantine/hooks`,
  `@chakra-ui/react`,
  `@base-ui/react`,
  `@mui/material`,
  `radix-ui`,
  `class-variance-authority`,
  `clsx`,
  `tailwind-merge`,
  `lucide-react`,
  `antd`,
]

let bundle: string | undefined
let styles: string | undefined
let tailwindCSS: string | undefined

async function bundled() {
  if (bundle !== undefined) return
  // Match the CacheProvider implementation rather than relying on hoisting.
  const built = await build({
    configFile: false,
    esbuild: { jsxDev: false },
    define: { "process.env.NODE_ENV": JSON.stringify(`production`) },
    logLevel: `error`,
    plugins: [
      {
        name: `example-workspace-libraries`,
        async resolveId(id, _importer, options) {
          const name = id.startsWith(`@`)
            ? id.split(`/`).slice(0, 2).join(`/`)
            : id.split(`/`)[0]
          if (!exampleLibraries.includes(name)) return null
          return this.resolve(id, examplePackage, {
            ...options,
            skipSelf: true,
          })
        },
      },
    ],
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(
          new URL(`./adapter-parity-fixture.tsx`, import.meta.url)
        ),
        formats: [`iife`],
        name: `AdapterParity`,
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

/** Tailwind's CSS for the real shadcn components the fixture renders. */
async function tailwind() {
  if (tailwindCSS !== undefined) return
  const { compile } = exampleRequire(`tailwindcss`) as {
    compile: (
      css: string,
      options: {
        loadStylesheet: (
          id: string,
          base: string
        ) => Promise<{ path: string; base: string; content: string }>
      }
    ) => Promise<{ build: (candidates: string[]) => string }>
  }
  const candidates = new Set<string>()
  for (const name of [
    `../demo/shadcn/button.tsx`,
    `../demo/shadcn/button-variants.ts`,
    `../demo/shadcn/input.tsx`,
    `./adapter-parity-fixture.tsx`,
  ]) {
    const filename = fileURLToPath(new URL(name, import.meta.url)),
      source = ts.createSourceFile(
        filename,
        fs.readFileSync(filename, `utf8`),
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX
      )
    const visit = (node: ts.Node) => {
      if (ts.isStringLiteralLike(node))
        for (const word of node.text.split(/\s+/)) candidates.add(word)
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
  const compiled = await compile(
    `@import "tailwindcss/index.css"; @theme {--color-primary:#111;--color-primary-foreground:#fff;--color-background:#fff;--color-input:#aaa;--color-muted-foreground:#555;--color-ring:#444;}`,
    {
      loadStylesheet: async (id, baseDir) => {
        const file = id.startsWith(`.`)
          ? path.resolve(baseDir, id)
          : exampleRequire.resolve(id)
        return {
          path: file,
          base: path.dirname(file),
          content: fs.readFileSync(file, `utf8`),
        }
      },
    }
  )
  tailwindCSS = compiled.build([...candidates])
}

function compile(h: History) {
  const theme = new Typography(
    {
      baseFontSize: `${base}px` as const,
      baseLineHeight: h.leading,
      headerLineHeight: h.leading,
      bodyFontFamily: [h.family],
      headerFontFamily: [h.family],
      codeFontFamily: [h.family],
      bodyColor: `black`,
      headerColor: `black`,
    },
    { fonts: codeAnchors as never }
  )
  const scope = (name: string) => `parity-${name}`
  const packet = (name: string) => ({
    className: scope(name),
    "data-typography-scope": ``,
  })
  const radix = createRadixThemeOptions(theme, { className: scope(`radix`) })
  const mui = createMuiThemeOptions(theme, { className: scope(`mui`) })
  const mantine = createMantineThemeOptions(theme, {
    className: scope(`mantine`),
  })
  const chakra = createChakraThemeOptions(theme, {
    className: scope(`chakra`),
  })
  const shadcn = createShadcnThemeOptions(theme, { className: scope(`shadcn`) })
  const baseui = createBaseUIThemeOptions(theme, {
    className: scope(`baseui`),
  })
  const antd = createAntdThemeOptions(theme, { className: scope(`antd`) })
  const statuses = [radix, mui, mantine, chakra, shadcn, baseui, antd].map(
    (p) => p.status
  )
  const status = statuses.every((s) => s === `ready`) ? `ready` : `unverified`
  return {
    status,
    plan: {
      family: h.family,
      base,
      leading: h.leading,
      core: {
        css: theme.toString({ scope: `.${scope(`core`)}` }),
        rootProps: packet(`core`),
      },
      radix: {
        css: radix.status === `ready` ? radix.css : ``,
        rootProps: radix.rootProps,
      },
      mui: {
        css: mui.status === `ready` ? mui.css : ``,
        rootProps: mui.status === `ready` ? mui.rootProps : packet(`mui`),
        mui:
          mui.status === `ready`
            ? (prepareMuiCallback(mui.options as never) as Record<
                string,
                unknown
              >)
            : undefined,
      },
      mantine: {
        css: mantine.status === `ready` ? mantine.css : ``,
        rootProps:
          mantine.status === `ready` ? mantine.rootProps : packet(`mantine`),
        mantine: mantine.status === `ready` ? mantine.theme : undefined,
      },
      chakra: {
        css: chakra.status === `ready` ? chakra.css : ``,
        rootProps:
          chakra.status === `ready` ? chakra.rootProps : packet(`chakra`),
        chakra: chakra.status === `ready` ? chakra.system : undefined,
      },
      shadcn: {
        css: shadcn.status === `ready` ? shadcn.css : ``,
        rootProps:
          shadcn.status === `ready` ? shadcn.rootProps : packet(`shadcn`),
      },
      antd: {
        css: antd.status === `ready` ? antd.css : ``,
        rootProps: antd.status === `ready` ? antd.rootProps : packet(`antd`),
        theme: antd.status === `ready` ? antd.theme : undefined,
      },
      baseui: {
        css: baseui.status === `ready` ? baseui.css : ``,
        rootProps:
          baseui.status === `ready` ? baseui.rootProps : packet(`baseui`),
        ...(baseui.status === `ready`
          ? {
              controlProps: baseui.controlProps,
              frameProps: baseui.frameProps,
              inputProps: baseui.inputProps,
              labelProps: baseui.labelProps,
            }
          : {}),
      },
    },
  }
}

async function measureHistory(h: History): Promise<Measured> {
  await bundled()
  await tailwind()
  browser ??= await launchReceivingBrowser()
  page ??= await browser.newPage({ viewport: { width: 720, height: 3600 } })
  const { status, plan } = compile(h)
  await page.setContent(
    `<!doctype html><html lang="en"><body style="margin:0;background:white"><div id="root"></div></body></html>`
  )
  await page.evaluate((outline) => {
    ;(window as { __canvasInkIsOutline?: boolean }).__canvasInkIsOutline =
      outline
  }, canvasInkIsOutline())
  await page.addStyleTag({ content: tailwindCSS! })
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
  await page.evaluate((plan) => window.adapterParity.mount(plan), plan)
  await page.evaluate(() => document.fonts.ready)
  await settle(page)
  return {
    status,
    boxes: await page.evaluate(() => window.adapterParity.measure()),
  }
}

/**
 * The mapping table, as rendered. Each entry names the data-parity element
 * and the core reference size (a scale step, `code`'s surrounding body em,
 * or `tailwind-sm`, Tailwind's own small utility) its binding selects. A
 * group is the set of entries of one role at one step; the law holds within
 * each group. Adding an adapter is one column here and one fixture section.
 */
const mapping: Record<
  string,
  Record<string, { step: string | number; cite: string }>
> = {
  body: {
    core: { step: `0`, cite: `the scope's own p (the body role)` },
    radix: { step: `0`, cite: `Text size 3 (its default)` },
    mui: { step: `0`, cite: `body1` },
    mantine: { step: `0`, cite: `Text (md)` },
    chakra: { step: `0`, cite: `Text textStyle md (its step 3, scale 0)` },
    shadcn: { step: `0`, cite: `p` },
    baseui: { step: `0`, cite: `p` },
    antd: { step: `0`, cite: `Typography.Paragraph` },
  },
  small: {
    radix: { step: `-0.25`, cite: `Text size 2` },
    mui: { step: `-0.25`, cite: `body2` },
    mantine: { step: `-0.25`, cite: `Text size sm` },
    chakra: {
      step: `-0.25`,
      cite: `Text textStyle sm (its step 2, scale -0.25)`,
    },
  },
  // Headings: the core's semantic hN take typography.js's heading steps
  // (5/5, 3/5, 2/5, 0, -1/5, -1.5/5); Radix and MUI bind the hN ranks to
  // the reference grid (steps 1, 0.75, 0.5, 0.25, 0, -0.25). The two
  // mappings share only h1 (step 1), so only h1 compares across them.
  ...Object.fromEntries(
    [1, 2, 3, 4, 5, 6].map((n) => [
      `h${n}`,
      {
        core: {
          step: [1, 0.6, 0.4, 0, -0.2, -0.3][n - 1],
          cite: `the scope's own h${n}`,
        },
        radix: {
          step: [1, 0.75, 0.5, 0.25, 0, -0.25][n - 1],
          cite: `Heading as h${n}, size ${8 - n}`,
        },
        mui: {
          step: [1, 0.75, 0.5, 0.25, 0, -0.25][n - 1],
          cite: `variant h${n}`,
        },
        mantine: {
          step: [1, 0.6, 0.4, 0, -0.2, -0.3][n - 1],
          cite: `Title order ${n}`,
        },
        chakra: {
          step: [1, 0.75, 0.5, 0.25, 0, -0.25][n - 1],
          cite: `Heading as h${n}, size ${[`3xl`, `2xl`, `xl`, `lg`, `md`, `sm`][n - 1]} (scale step ${[1, 0.75, 0.5, 0.25, 0, -0.25][n - 1]})`,
        },
        shadcn: {
          step: [1, 0.6, 0.4, 0, -0.2, -0.3][n - 1],
          cite: `h${n}`,
        },
        baseui: {
          step: [1, 0.6, 0.4, 0, -0.2, -0.3][n - 1],
          cite: `h${n}`,
        },
        // antd has no level 6 Title (levels 1–5).
        ...(n <= 5
          ? {
              antd: {
                step: [1, 0.6, 0.4, 0, -0.2][n - 1],
                cite: `Title level ${n}`,
              },
            }
          : {}),
      },
    ])
  ),
  code: {
    core: { step: `body`, cite: `inline code in p` },
    radix: { step: `body`, cite: `Code size 3 in Text size 3` },
    mui: { step: `body`, cite: `inline code in body1` },
    mantine: { step: `body`, cite: `Code in Text (md)` },
    chakra: { step: `body`, cite: `Code in Text textStyle md` },
    shadcn: { step: `body`, cite: `inline code in p` },
    baseui: { step: `body`, cite: `inline code in p` },
    antd: { step: `body`, cite: `Text's inline code` },
  },
  button: {
    radix: { step: `0`, cite: `Button size 3` },
    mui: { step: `0`, cite: `Button (its medium size)` },
    mantine: { step: `-0.25`, cite: `Button (its sm size)` },
    chakra: { step: `-0.25`, cite: `Button (its md size, textStyle sm)` },
    shadcn: { step: `tailwind-sm`, cite: `Button's text-sm utility` },
    baseui: { step: `0`, cite: `Button (font: inherit)` },
    antd: { step: `0`, cite: `Button (its middle size)` },
  },
  input: {
    radix: { step: `0`, cite: `TextField size 3` },
    mui: { step: `0`, cite: `TextField` },
    mantine: { step: `-0.25`, cite: `TextInput (its sm size)` },
    chakra: { step: `-0.25`, cite: `Input (its md size, textStyle sm)` },
    shadcn: { step: `0`, cite: `Input's text-base utility` },
    baseui: { step: `0`, cite: `Input (font: inherit)` },
    antd: { step: `0`, cite: `Input (its middle size)` },
  },
}

/** The quantities each role's mapping owns. Buttons keep their host's own
 * control weight (Radix Themes and shadcn render the medium face, MUI and
 * Base UI the body face, Mantine its 600), whose normalization rescales the
 * computed size to the same apparent size; what they share is the reference
 * em the binding resolves to. */
const quantities: Record<string, readonly string[]> = {
  prose: [`family`, `size`, `lineHeight`, `baseline`, `height`],
  code: [`family`, `size`],
  button: [`family`, `referenceSize`],
  input: [`family`, `size`, `lineHeight`],
}
const kindOf = (role: string) =>
  role === `code`
    ? `code`
    : role === `button`
      ? `button`
      : role === `input`
        ? `input`
        : `prose`

const near = (a: number, b: number) => Math.abs(a - b) <= unit

oracleProperty({
  id: `adapter-parity`,
  owns: [
    `src/typography/antd.ts`,
    `src/typography/radix.ts`,
    `src/typography/mui.ts`,
    `src/typography/mantine.ts`,
    `src/typography/chakra.ts`,
    `src/typography/shadcn.ts`,
    `src/typography/base-ui.ts`,
  ],
  law: {
    statement: `For every ready theme, the adapters whose natural mapping binds a role to the same core reference size render that role with the same font family, computed font size, line height, first baseline offset and box height (the quantities the role's mapping owns: inline code family and size, button text family and size, input text family, size and line height), within one layout unit (${unit}px), in one document, in Chromium, Firefox and WebKit. Libraries bound to different reference sizes are never forced together.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-11: the libraries to cover are Mantine, Chakra UI v3, Ant Design, and prove the unstyled ones. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-18: the parity law — one theme, matched roles, every adapter. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-14: typography settings are set up once and everything follows them. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-17: each integration reaches the same styles through the library's own mechanisms. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the default scale is typography.js's; Radix's token steps apply only with the Radix adapter; each adapter follows its host's scale. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: native controls keep their frames.`,
    limits: `Base 16px, three bundled faces at weight 400 (a control's or heading's own heavier face is not loaded, so every role renders the regular face's normalization), three leadings, DPR 1, Tailwind's md breakpoint below the fixture's 720px viewport, the configured browser on its OS. Radix's token steps and Tailwind's utility sizes are their libraries' own scales: the law compares only the table's shared steps. Control frames, the button label's line box and the input's frame stay the library's.`,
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
  driver: async (h, observe) => {
    const m = await measureHistory(h)
    observe(`measured`, m)
  },
  check: (h, trace) => {
    const m = trace.find((t) => t.checkpoint === `measured`)?.value as
      | Measured
      | undefined
    const law = `adapter parity`
    if (!m) return violation(`measured`, `no measurement`, law)
    if (m.status !== `ready`)
      return violation(`measured`, `adapter packets ${m.status}`, law)
    const boxes = m.boxes as Record<string, Box | null>
    const where = `${h.family} @ ${h.leading} (${engine})`
    // Every mapped element must exist; a missing one fails, it is not skipped.
    for (const [role, entries] of Object.entries(mapping))
      for (const [lib, entry] of Object.entries(entries)) {
        const name = `${lib}:${role}`
        if (!boxes[name])
          return violation(
            `measured`,
            `${where}: no ${name} element (${entry.cite})`,
            law
          )
      }
    // Within each step group of a role, the entries share the role's
    // quantities. Groups are pairwise: a member that differs from any
    // partner fails with both numbers.
    for (const [role, entries] of Object.entries(mapping)) {
      const kind = kindOf(role)
      const groups = new Map<
        string,
        [string, { step: string | number; cite: string }][]
      >()
      for (const [lib, entry] of Object.entries(entries)) {
        const key = String(entry.step)
        groups.set(key, [...(groups.get(key) ?? []), [lib, entry]])
      }
      for (const [step, members] of groups) {
        for (let i = 0; i < members.length; i++)
          for (let j = i + 1; j < members.length; j++) {
            const [a, ae] = members[i],
              [b, be] = members[j]
            const boxA = boxes[`${a}:${role}`]!,
              boxB = boxes[`${b}:${role}`]!
            for (const key of quantities[kind]) {
              const [x, y] = [boxA[key], boxB[key]]
              const ok =
                key === `family`
                  ? String(x).toLowerCase().includes(h.family.toLowerCase()) &&
                    String(y).toLowerCase().includes(h.family.toLowerCase())
                  : near(x, y)
              if (!ok)
                return violation(
                  `measured`,
                  `${where}: ${role} at step ${step} differs — ${a} (${ae.cite}) ${key} ${x}, ${b} (${be.cite}) ${y}`,
                  law,
                  { role, step, a, b, key, actual: x, expected: y }
                )
            }
          }
      }
    }
    return pass
  },
  calibrations: [
    {
      name: `one adapter's body a px too large`,
      law: `adapter parity`,
      history: { enumerated: 4 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: {
                  ...(t.value as Measured),
                  boxes: {
                    ...(t.value as Measured).boxes,
                    "radix:body": {
                      ...((t.value as Measured).boxes[`radix:body`] as Box),
                      size:
                        ((t.value as Measured).boxes[`radix:body`] as Box)
                          .size + 1,
                    },
                  },
                },
              }
            : t
        ),
    },
    {
      name: `one library's small text swapped onto the body step`,
      law: `adapter parity`,
      history: { enumerated: 4 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: {
                  ...(t.value as Measured),
                  boxes: {
                    ...(t.value as Measured).boxes,
                    "mui:small": {
                      ...((t.value as Measured).boxes[`mui:small`] as Box),
                      size: (t.value as Measured).boxes[`mui:body`]!.size,
                      lineHeight: (t.value as Measured).boxes[`mui:body`]!
                        .lineHeight,
                    },
                  },
                },
              }
            : t
        ),
    },
    {
      name: `a grid heading collapsed onto the prose heading scale`,
      law: `adapter parity`,
      history: { enumerated: 4 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: {
                  ...(t.value as Measured),
                  boxes: {
                    ...(t.value as Measured).boxes,
                    "radix:h2": {
                      ...((t.value as Measured).boxes[`radix:h2`] as Box),
                      size: (t.value as Measured).boxes[`core:h2`]!.size,
                      lineHeight: (t.value as Measured).boxes[`core:h2`]!
                        .lineHeight,
                    },
                  },
                },
              }
            : t
        ),
    },
    {
      name: `one adapter's input line box a px taller`,
      law: `adapter parity`,
      history: { enumerated: 4 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: {
                  ...(t.value as Measured),
                  boxes: {
                    ...(t.value as Measured).boxes,
                    "baseui:input": {
                      ...((t.value as Measured).boxes[`baseui:input`] as Box),
                      lineHeight:
                        ((t.value as Measured).boxes[`baseui:input`] as Box)
                          .lineHeight + 1,
                    },
                  },
                },
              }
            : t
        ),
    },
    {
      name: `a code role sized from another em`,
      law: `adapter parity`,
      history: { enumerated: 4 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: {
                  ...(t.value as Measured),
                  boxes: {
                    ...(t.value as Measured).boxes,
                    "mantine:code": {
                      ...((t.value as Measured).boxes[`mantine:code`] as Box),
                      size:
                        ((t.value as Measured).boxes[`mantine:code`] as Box)
                          .size * 1.05,
                    },
                  },
                },
              }
            : t
        ),
    },
    {
      name: `Chakra's heading one px off its grid step`,
      law: `adapter parity`,
      history: { enumerated: 4 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: {
                  ...(t.value as Measured),
                  boxes: {
                    ...(t.value as Measured).boxes,
                    "chakra:h2": {
                      ...((t.value as Measured).boxes[`chakra:h2`] as Box),
                      size:
                        ((t.value as Measured).boxes[`chakra:h2`] as Box).size +
                        1,
                    },
                  },
                },
              }
            : t
        ),
    },
    {
      name: `Chakra's input text on another line height`,
      law: `adapter parity`,
      history: { enumerated: 4 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: {
                  ...(t.value as Measured),
                  boxes: {
                    ...(t.value as Measured).boxes,
                    "chakra:input": {
                      ...((t.value as Measured).boxes[`chakra:input`] as Box),
                      lineHeight:
                        ((t.value as Measured).boxes[`chakra:input`] as Box)
                          .lineHeight + 1,
                    },
                  },
                },
              }
            : t
        ),
    },
    {
      name: `a mapped element missing`,
      law: `adapter parity`,
      history: { enumerated: 4 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: {
                  ...(t.value as Measured),
                  boxes: {
                    ...(t.value as Measured).boxes,
                    "shadcn:h4": null,
                  },
                },
              }
            : t
        ),
    },
  ],
  timeout: 420000,
})
