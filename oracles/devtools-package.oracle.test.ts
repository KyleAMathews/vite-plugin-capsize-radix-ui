/**
 * DevTools distributions load with the host's React/React DOM and no installed
 * Radix, and include their own scoped styles. This oracle owns the standalone
 * builder at its emitted ESM/CJS artifacts and main-package compatibility copy.
 *
 * ```tsx
 * import {TypographyDevtools} from 'typography-next-devtools'
 * import 'typography-next-devtools/styles.css' // → complete panel and menu styles
 * // → same controlled editor; React and React DOM are the only runtime peers
 * ```
 * Bundling a component entry without its dependencies leaves a Base UI app
 * resolving @radix-ui/themes. Bundling React too would create a second hook
 * runtime. For every emitted route/format, non-React dependencies are included,
 * the standalone manifest requires only React peers, public component/state exports load with the host React, and required vendor
 * and panel rules live inside the DevTools style scope. Decision by Kyle Mathews
 * (GitHub KyleAMathews),2026-11-23: compile a standalone DevTools package to avoid
 * a Radix install; existing editor behavior and fixed panel styling apply.
 *
 * The finite input model names two routes, two module formats and two heading
 * defaults. The driver builds once per process into a disposable directory,
 * reanalyzes emitted JS independently, and renders its public component using
 * real host React. PostCSS observes actual artifact scopes and required rules.
 * This checks bundled output, not esbuild internals. The eight plans exhaust
 * this grammar; UMD/React17 are outside it. Browser interaction, CSS isolation,
 * clean installation and shipped declarations have separate receiving checks.
 */
import { afterAll } from "vitest"
import { mkdtemp, readFile, rm, mkdir, symlink } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { createRequire } from "node:module"
import { build as analyze } from "esbuild"
import postcss from "postcss"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { buildDevtools } from "../scripts/build-devtools.mjs"

type Plan = {
  route: `standalone` | `compatibility`
  format: `esm` | `cjs`
  heading: number
}
const enumerated: Plan[] = ([`standalone`, `compatibility`] as const).flatMap(
  (route) =>
    ([`esm`, `cjs`] as const).flatMap((format) =>
      [1.1, 1.3].map((heading) => ({ route, format, heading }))
    )
)
const histories = {
  enumerated,
  states: [`standalone`, `compatibility`, `esm`, `cjs`, `alternate-default`],
}
let directory: string | undefined
let pending:
  | Promise<{ outdir: string; compatibilityDir: string; manifest: string }>
  | undefined
async function artifacts() {
  return (pending ??= (async () => {
    directory = await mkdtemp(
      path.join(tmpdir(), `typography-devtools-oracle-`)
    )
    const req = createRequire(import.meta.url)
    await mkdir(path.join(directory, `node_modules`))
    for (const name of [`react`, `react-dom`])
      await symlink(
        path.dirname(req.resolve(`${name}/package.json`)),
        path.join(directory, `node_modules`, name),
        `dir`
      )
    return buildDevtools({
      outdir: path.join(directory, `standalone`),
      compatibilityDir: path.join(directory, `compatibility`),
      declarations: false,
    })
  })())
}
afterAll(async () => {
  if (directory) await rm(directory, { recursive: true, force: true })
})
interface Result {
  ok: boolean
  error?: string
  imports?: string[]
  peers?: string[]
  deps?: string[]
  exported?: string[]
  html?: string
  notices?: string
  css?: {
    vendor: boolean
    panel: boolean
    triggerLayout: boolean
    panelSize: boolean
    escaped: string[]
    globalNames: string[]
  }
}
// Only artifact analysis and rendering live here. Expected module names and
// behavior come from the user-facing contract, not build configuration.
async function driver(
  h: Plan,
  observe: (checkpoint: string, value: unknown) => void
) {
  try {
    const emitted = await artifacts(),
      dir = h.route === `standalone` ? emitted.outdir : emitted.compatibilityDir
    const file = path.join(dir, h.format === `esm` ? `index.mjs` : `index.js`)
    const probe = await analyze({
      entryPoints: [file],
      bundle: true,
      packages: `external`,
      write: false,
      metafile: true,
      logLevel: `silent`,
    })
    const imports = [
      ...new Set(
        Object.values(probe.metafile.inputs).flatMap((input) =>
          input.imports.filter((i) => i.external).map((i) => i.path)
        )
      ),
    ].sort()
    const manifest = JSON.parse(await readFile(emitted.manifest, `utf8`))
    const req = createRequire(import.meta.url)
    // Match the actual consumer's module formats. The host's installed React
    // is resolved by controlled React-only host fixture symlinks.
    const module =
      h.format === `esm`
        ? await import(/* @vite-ignore */ pathToFileURL(file).href)
        : req(file)
    const preset = {
      id: `test`,
      title: `Test`,
      body: `Inter`,
      heading: `Inter`,
    }
    const value = {
      preset,
      body: `Inter`,
      heading: `Inter`,
      size: 16,
      ratio: 2,
      leading: 1.45,
      headingLeading: h.heading,
      profile: `regular`,
      coverage: `basic-latin`,
      customSamples: ``,
    }
    const html = renderToStaticMarkup(
      React.createElement(module.TypographyDevtools, {
        value,
        defaultValue: value,
        onChange: () => {},
        presets: [preset],
        fonts: [`Inter`],
        ready: false,
        idPrefix: `package-`,
      })
    )
    const css = postcss.parse(
      await readFile(
        path.join(
          dir,
          h.route === `compatibility` ? `../devtools.css` : `styles.css`
        ),
        `utf8`
      ).catch(() => ``)
    )
    let vendor = false,
      panel = false,
      triggerLayout = false,
      panelSize = false
    const escaped: string[] = []
    const globalNames: string[] = []
    css.walkAtRules((rule) => {
      if (rule.name === `font-face`)
        rule.walkDecls(`font-family`, (decl) => {
          if (!decl.value.includes(`Typography Devtools `))
            globalNames.push(`font alias: ${decl.value}`)
        })
      if (
        rule.name.endsWith(`keyframes`) &&
        !rule.params.startsWith(`typography-devtools-`)
      )
        globalNames.push(rule.params)
    })
    css.walkDecls((decl) => {
      if (/["'](?:Segoe UI|Open Sans|Consolas) \(Custom\)["']/.test(decl.value))
        globalNames.push(`font reference: ${decl.value}`)
      for (const name of decl.value.match(/(?<![\w-])rt-[\w-]+/g) ?? [])
        globalNames.push(name)
    })
    css.walkRules((rule) => {
      let parent = rule.parent,
        scoped = false,
        keyframe = false
      while (parent) {
        if (parent.type === `atrule`) {
          if (
            parent.name === `scope` &&
            parent.params === `(.typography-devtools-theme)`
          )
            scoped = true
          if (parent.name.endsWith(`keyframes`)) keyframe = true
        }
        parent = parent.parent
      }
      if (!keyframe && !scoped) escaped.push(rule.selector)
      if (rule.selector.includes(`.rt-SelectTrigger`)) {
        vendor = true
        rule.walkDecls(`display`, (d) => {
          if ([`flex`, `inline-flex`].includes(d.value)) triggerLayout = true
        })
      }
      if (rule.selector.includes(`.typography-devtools`)) {
        panel = true
        rule.walkDecls(`font-size`, (d) => {
          if (d.value === `12px`) panelSize = true
        })
      }
    })
    observe(`distributed`, {
      ok: true,
      imports,
      peers: Object.keys(manifest.peerDependencies ?? {}).sort(),
      deps: Object.keys(manifest.dependencies ?? {}),
      exported: Object.keys(module).sort(),
      html,
      notices: await readFile(
        path.join(dir, `THIRD_PARTY_NOTICES.txt`),
        `utf8`
      ),
      css: {
        vendor,
        panel,
        triggerLayout,
        panelSize,
        escaped,
        globalNames,
      },
    })
  } catch (error) {
    observe(`distributed`, { ok: false, error: String(error) })
  }
}
const authority = `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: standalone bundled DevTools without a Radix install; existing controlled panel behavior and fixed styling.`
for (const law of [
  `runtime closure`,
  `complete scoped styles`,
  `public editor`,
] as const)
  oracleProperty({
    id: `devtools-package-${law.replaceAll(` `, `-`)}`,
    owns: [`scripts/build-devtools.mjs#buildDevtools`],
    law: {
      statement:
        law === `runtime closure`
          ? `For every emitted route and format, only host React/ReactDOM may remain as runtime imports; the standalone package requires only React peers and no runtime dependencies. Bundled third-party licenses accompany every route.`
          : law === `complete scoped styles`
            ? `For every emitted route and format, bundled CSS includes vendor select and panel rules, scoped to the panel/menu theme rather than app-global selectors.`
            : `For every emitted route, format and supplied default, the public controlled editor/state exports load and the rendered default label describes that setting.`,
      authority,
      limits: `Eight finite route/format/default plans. React18 host SSR and emitted import/style analysis. Browser isolation, React19, clean installation and declarations are separate receiving evidence.`,
    },
    histories,
    model: (h: Plan) => ({
      label: `Theme default · ${h.heading}×`,
      peers: [`react`, `react-dom`],
    }),
    reached: (h: Plan) => [
      h.route,
      h.format,
      ...(h.heading === 1.3 ? [`alternate-default`] : []),
    ],
    driver,
    check: (_h, trace, m) => {
      const o = trace[0]?.value as Result | undefined
      const fail = (why: string) => violation(`distributed`, why, law)
      if (!o?.ok) return fail(`bundle not usable: ${o?.error}`)
      if (law === `runtime closure`) {
        if (!o.imports?.some((name) => /^react(?:\/|$)/.test(name)))
          return fail(`host React is not external`)
        if (o.imports?.some((name) => !/^react(?:-dom)?(?:\/|$)/.test(name)))
          return fail(`unbundled dependency: ${o.imports?.join(`,`)}`)
        if (
          JSON.stringify(o.peers) !== JSON.stringify(m.peers) ||
          o.deps?.length
        )
          return fail(
            `standalone runtime manifest requires non-React dependency`
          )
        if (
          !o.notices?.includes(`WorkOS`) ||
          !o.notices.includes(`@radix-ui/colors@`)
        )
          return fail(`bundled vendor license notices missing`)
      } else if (law === `complete scoped styles`) {
        if (
          !o.css?.vendor ||
          !o.css.panel ||
          !o.css.triggerLayout ||
          !o.css.panelSize ||
          o.css.escaped.length ||
          o.css.globalNames.length
        )
          return fail(`styles absent or escape panel: ${JSON.stringify(o.css)}`)
      } else if (
        !o.exported?.includes(`TypographyDevtools`) ||
        !o.exported.includes(`selectTypographyPreset`) ||
        !o.html?.includes(m.label) ||
        !o.html.includes(`Typography controls`)
      )
        return fail(`public controlled editor export/default differs`)
      return pass
    },
    calibrations: [
      {
        name: `wrong ${law}`,
        law,
        history: { enumerated: 0 },
        corrupt: (trace) =>
          trace.map((e) => ({
            ...e,
            value: {
              ...(e.value as Result),
              ...(law === `runtime closure`
                ? { imports: [`@radix-ui/themes`] }
                : law === `complete scoped styles`
                  ? { css: { vendor: false, panel: true, escaped: [] } }
                  : { html: `` }),
            },
          })),
      },
    ],
  })
