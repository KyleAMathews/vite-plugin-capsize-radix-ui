// The setup code the "Try it in your stack" section copies. Every import
// below is a published entry of this package (package.json `exports`); the
// component snippets follow docs/component-integrations.md.
import { familyOf, codeFamily, type ShareChoice } from "./fonts"

export type StackId =
  | `css`
  | `radix`
  | `shadcn`
  | `mui`
  | `base-ui`
  | `mantine`
  | `chakra`
  | `antd`
export interface Stack {
  id: StackId
  label: string
  /** False: listed, not yet supported. */
  available: boolean
  packages: string[]
}
export const stacks: readonly Stack[] = [
  { id: `css`, label: `HTML + CSS`, available: true, packages: [] },
  {
    id: `radix`,
    label: `Radix Themes`,
    available: true,
    packages: [`@radix-ui/themes`],
  },
  {
    id: `shadcn`,
    label: `shadcn/ui`,
    available: true,
    packages: [`tailwindcss`],
  },
  {
    id: `mui`,
    label: `MUI`,
    available: true,
    packages: [`@mui/material`, `@emotion/react`, `@emotion/styled`],
  },
  {
    id: `base-ui`,
    label: `Base UI`,
    available: true,
    packages: [`@base-ui/react`],
  },
  { id: `mantine`, label: `Mantine`, available: false, packages: [] },
  { id: `chakra`, label: `Chakra UI`, available: false, packages: [] },
  { id: `antd`, label: `Ant Design`, available: false, packages: [] },
]

const pkg = `vite-plugin-capsize-radix`
const fontsourceId = (family: string) => familyOf(family).id
const unique = (names: string[]) => [...new Set(names)]

export interface SetupFile {
  name: string
  code: string
}

/** The files a reader copies for a stack and a font choice. */
export function setupFiles(stack: StackId, choice: ShareChoice): SetupFile[] {
  const fams = unique([choice.body, choice.heading, codeFamily])
  const s = stacks.find((x) => x.id === stack)!
  const install = `npm install ${pkg} ${fams
    .map((f) => `@fontsource/${fontsourceId(f)}`)
    .join(` `)}${s.packages.length ? ` ${s.packages.join(` `)}` : ``}`
  const faces = fams.flatMap((family) =>
    [400, 700].map(
      (weight) =>
        `  face(${JSON.stringify(family)}, ${JSON.stringify(fontsourceId(family))}, ${weight}),`
    )
  )
  const measure = `// measure-fonts.ts: run once after installing fonts (npx tsx measure-fonts.ts).
// Measures the exact files the browser downloads, so the fallback faces
// match them while they load, and saves the result for the app to import.
import { createHash } from "node:crypto"
import { readFile, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import { measureFontSource } from "${pkg}/typography/build"

const require = createRequire(import.meta.url)

async function face(family: string, id: string, weight: number) {
  const file = \`@fontsource/\${id}/files/\${id}-latin-\${weight}-normal.woff2\`
  const bytes = await readFile(require.resolve(file))
  const measured = await measureFontSource({
    family, weight, style: "normal", instance: "static", bytes,
    resource: \`sha256:\${createHash("sha256").update(bytes).digest("hex")}\`,
  })
  if (measured.status !== "ready") throw new Error(measured.reason)
  return measured.measurement
}

const fonts = await Promise.all([
${faces.join(`\n`)}
])
await writeFile("src/font-measurements.json", JSON.stringify(fonts))`
  const theme = `// src/typography.ts: one theme for the app, its build and its server.
import { Typography, type CodeFontAnchor } from "${pkg}/typography"
import measurements from "./font-measurements.json"

// JSON widens string unions; these are measureFontSource's own results.
const fonts = measurements as CodeFontAnchor[]

export const theme = new Typography(
  {
    baseFontSize: "17px",
    baseLineHeight: "normal",
    headerLineHeight: 1.1,
    bodyFontFamily: [${JSON.stringify(choice.body)}, "${familyOf(choice.body).generic}"],
    headerFontFamily: [${JSON.stringify(choice.heading)}, "${familyOf(choice.heading).generic}"],
    codeFontFamily: [${JSON.stringify(codeFamily)}, "monospace"],
  },
  { fonts }
)`
  const fontImports = fams
    .flatMap((f) =>
      [400, 700].map(
        (w) => `import "@fontsource/${fontsourceId(f)}/latin-${w}.css"`
      )
    )
    .join(`\n`)
  const vite = `// vite.config.ts: inlines the font-loading snippet and preloads the
// first screen's fonts in <head>.
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { typographyHead } from "${pkg}/typography/vite"
import { theme } from "./src/typography"

export default defineConfig({
  plugins: [react(), typographyHead({ theme })],
})`
  const ssr = `// src/head.ts: not using Vite? Render this into <head> yourself
// (SSR or static HTML), before the page's other stylesheets.
import { fontLoadingSnippet, fontPreloadLinks } from "${pkg}/typography"
import { theme } from "./typography"

/**
 * fontFaceCss: the stylesheet with your web fonts' @font-face rules.
 * css: the theme's stylesheet (theme.toString(), or your adapter's css).
 */
export function head(fontFaceCss: string, css = theme.toString()) {
  return (
    fontPreloadLinks(theme, { css: fontFaceCss }) +
    \`<style>\${css}</style>\` +
    fontLoadingSnippet(theme)
  )
}`
  const app: Record<Exclude<StackId, `mantine` | `chakra` | `antd`>, string> = {
    css: `// src/App.tsx
${fontImports}
import { theme } from "./typography"

export function App() {
  return (
    <>
      <style>{theme.toString()}</style>
      {/* Everything inside .typography gets the theme. */}
      <main className="typography">
        {/* Semantic headings and paragraphs inside .type-prose. */}
        <article className="type-prose">
          <h1>A different voice.</h1>
          <p>The same foundation.</p>
        </article>
        <button><span className="type-control-label">Save</span></button>
      </main>
    </>
  )
}`,
    radix: `// src/App.tsx
import "@radix-ui/themes/styles.css"
${fontImports}
import { Theme, Heading, Text, Button, TextField } from "@radix-ui/themes"
import { createRadixThemeOptions } from "${pkg}/typography/radix"
import { theme } from "./typography"

const radix = createRadixThemeOptions(theme)

export function App() {
  if (radix.status !== "ready") return null
  return (
    <>
      {/* After Radix's stylesheet. Spread radix.portalProps on portalled Content. */}
      <style>{radix.css}</style>
      <Theme {...radix.rootProps}>
        <Heading size="7">A different voice.</Heading>
        <Text as="p">The same foundation.</Text>
        <TextField.Root placeholder="Project name" />
        <Button>Save</Button>
      </Theme>
    </>
  )
}`,
    shadcn: `// src/App.tsx (Tailwind 4 with the shadcn/ui registry components)
${fontImports}
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { createShadcnThemeOptions } from "${pkg}/typography/shadcn"
import { theme } from "./typography"

const type = createShadcnThemeOptions(theme)

export function App() {
  if (type.status !== "ready") return null
  return (
    <>
      <style>{type.css}</style>
      <section {...type.rootProps}>
        <h1>A different voice.</h1>
        <p>The same foundation.</p>
        <Input aria-label="Project name" />
        <Button><span {...type.labelProps}>Save</span></Button>
      </section>
    </>
  )
}`,
    mui: `// src/App.tsx
${fontImports}
import { createTheme, ThemeProvider, Stack, Typography as Text, TextField, Button } from "@mui/material"
import { createMuiThemeOptions } from "${pkg}/typography/mui"
import { theme } from "./typography"

const mui = createMuiThemeOptions(theme)
const muiTheme = mui.status === "ready" ? createTheme(mui.options) : null

export function App() {
  if (!muiTheme || mui.status !== "ready") return null
  return (
    <ThemeProvider theme={muiTheme}>
      <style>{mui.css}</style>
      <div {...mui.rootProps}>
        <Stack spacing={2}>
          <Text variant="h1">A different voice.</Text>
          <Text variant="body1">The same foundation.</Text>
          <TextField label="Project name" />
          <Button variant="contained">Save</Button>
        </Stack>
      </div>
    </ThemeProvider>
  )
}`,
    "base-ui": `// src/App.tsx
${fontImports}
import { Button } from "@base-ui/react/button"
import { Input } from "@base-ui/react/input"
import { createBaseUIThemeOptions } from "${pkg}/typography/base-ui"
import { observeControlInputs } from "${pkg}/typography/browser"
import { useLayoutEffect, useRef } from "react"
import { theme } from "./typography"

const base = createBaseUIThemeOptions(theme)

export function App() {
  const root = useRef<HTMLDivElement>(null)
  // Keeps native editors' baselines in step with the theme.
  useLayoutEffect(() => (root.current ? observeControlInputs(root.current) : undefined), [])
  if (base.status !== "ready") return null
  return (
    <>
      <style>{base.css}</style>
      <div ref={root} {...base.rootProps}>
        <h1>A different voice.</h1>
        <p>The same foundation.</p>
        <div {...base.frameProps}>
          <Input {...base.inputProps} aria-label="Project name" />
        </div>
        <Button {...base.controlProps}>
          <span {...base.labelProps}>Save</span>
        </Button>
      </div>
    </>
  )
}`,
  }
  if (!s.available) return []
  return [
    { name: `Terminal`, code: install },
    { name: `measure-fonts.ts`, code: measure },
    { name: `src/typography.ts`, code: theme },
    { name: `vite.config.ts`, code: vite },
    { name: `src/head.ts (no Vite)`, code: ssr },
    { name: `src/App.tsx`, code: app[stack as keyof typeof app] },
  ]
}
