/**
 * Base UI and shadcn factories accept Typography from the public core entry and
 * return ready scoped CSS and root/portal props. This checks that same return
 * contract across built ESM and CommonJS entry boundaries, including mixed use.
 *
 * ```ts
 * createBaseUIThemeOptions(new Typography({baseFontSize: '16px'})) // → ready CSS and marked root/portal props
 * createShadcnThemeOptions(new Typography({baseFontSize: '18px'})) // → ready CSS and marked root/portal props
 * ```
 * An internal capability can work in a source bundle yet disappear between
 * separately bundled entries. Module format changes no caller sizing intent:
 * every valid numeric-reference theme returns the authored scalar/responsive
 * rhythm values and scoped props through either adapter.
 *
 * The existing integration ready/return authority supplies this promise; module
 * formats are a missing receiving dimension, not a different typography law.
 * The finite model reads only authored sizes and scope. The driver uses the
 * package's actual tsup entries/format defaults, then native Node loaders
 * load the built core and adapter in the active oracle runtime. Build/setup
 * errors fail setup; product factory throws are recorded at the return boundary.
 *
 * The 32 histories exhaust two core formats, two adapter formats, two adapters,
 * two sizes and scalar/responsive schedules. CSS declarations and packet shape
 * are observed; browser paint, declarations and clean installation are separate
 * receiving boundaries. The build disables declarations only, not JS bundling.
 */
import { afterAll } from "vitest"
import type { Typography } from "../src/typography/typography"
import type { createShadcnThemeOptions } from "../src/typography/shadcn"
import type { createBaseUIThemeOptions } from "../src/typography/base-ui"
import { mkdtemp, readFile, rm, symlink } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { createRequire } from "node:module"
import { pathToFileURL } from "node:url"
import { build } from "tsup"
import postcss from "postcss"
import { oracleProperty, pass, violation } from "@tanstack/oracles"

const root = fileURLToPath(new URL(`../`, import.meta.url))
const sourceQuery = `../src/typography/stylesheet.ts?oracle-browser-source`
const projected = (await import(sourceQuery)).default as string
const nativeRequire = createRequire(import.meta.url)

type Format = `esm` | `cjs`
type Plan = {
  core: Format
  adapter: Format
  host: `base-ui` | `shadcn`
  size: number
  responsive: boolean
}
const enumerated: Plan[] = ([`esm`, `cjs`] as const).flatMap((core) =>
  ([`esm`, `cjs`] as const).flatMap((adapter) =>
    ([`base-ui`, `shadcn`] as const).flatMap((host) =>
      [16, 18.5].flatMap((size) =>
        [false, true].map((responsive) => ({
          core,
          adapter,
          host,
          size,
          responsive,
        }))
      )
    )
  )
)
let directory: string | undefined
let pending: Promise<string> | undefined
async function artifacts() {
  return (pending ??= (async () => {
    directory = await mkdtemp(
      path.join(tmpdir(), `typography-adapter-entries-`)
    )
    await symlink(
      path.join(root, `node_modules`),
      path.join(directory, `node_modules`),
      `dir`
    )
    const manifest = JSON.parse(
      await readFile(path.join(root, `package.json`), `utf8`)
    )
    let projections = 0
    await build({
      ...manifest.tsup,
      config: false,
      dts: false,
      outDir: path.join(directory, `dist`),
      external: [`@capsizecss/core`, `mustache`, `@capsizecss/metrics`],
      silent: true,
      esbuildPlugins: [
        {
          name: `oracle-built-entry-source`,
          setup(builder) {
            builder.onLoad(
              { filter: /[\\/]src[\\/]typography[\\/]stylesheet\.ts$/ },
              (args) => {
                if (
                  args.path !== path.join(root, `src/typography/stylesheet.ts`)
                )
                  return
                projections++
                return { contents: projected, loader: `ts` }
              }
            )
          },
        },
      ],
    })
    if (!projections)
      throw Error(`Built entries did not receive the current stylesheet module`)
    return path.join(directory, `dist`)
  })())
}
afterAll(async () => {
  if (directory) await rm(directory, { recursive: true, force: true })
})
type Reading = {
  kind: `returned` | `threw`
  error?: string
  status?: string
  rootProps?: { className?: string; [key: string]: unknown }
  portalProps?: { className?: string; [key: string]: unknown }
  css?: string
}
// Each copied oracle builds into its own temporary directory. Native module
// caches cannot retain a baseline module from another mutant's oracle copy.
async function load(out: string, entry: string, format: Format) {
  const file = path.join(
    out,
    `typography`,
    `${entry}.${format === `esm` ? `mjs` : `js`}`
  )
  return format === `esm`
    ? import(/* @vite-ignore */ pathToFileURL(file).href)
    : nativeRequire(file)
}
oracleProperty({
  id: `adapter-built-entry-returns`,
  owns: [`src/typography/stylesheet.ts#scalarStylesheet`],
  timeout: 60000,
  law: {
    statement: `For every valid numeric-reference theme, Base UI/shadcn return ready scoped CSS and marked root/portal props carrying the authored rhythm schedule, including when core and adapter are loaded from separate public built entries.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21/22: shared integration roles, rhythm and scope/structured-return laws, including Base UI and shadcn. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: rhythm is normalized body font size. Existing utility integration ready/return contract.`,
    limits: `32 finite Node artifact-consumer histories; actual canonical JS entry/config defaults, declaration generation disabled. Browser rendering and clean-install dependency/declaration checks are separate.`,
  },
  histories: {
    enumerated,
    states: [
      `base-ui`,
      `shadcn`,
      `same-format`,
      `mixed-format`,
      `scalar`,
      `responsive`,
    ],
  },
  model: (h: Plan) => ({
    className: `package-probe`,
    rhythms: (h.responsive ? [h.size, h.size + 2] : [h.size]).map(
      (s) => `${s}px`
    ),
  }),
  reached: (h: Plan) => [
    h.host,
    h.core === h.adapter ? `same-format` : `mixed-format`,
    h.responsive ? `responsive` : `scalar`,
  ],
  driver: async (h, observe) => {
    const out = await artifacts()
    try {
      const core = (await load(out, `index`, h.core)) as {
        Typography: typeof Typography
      }
      const adapter = (await load(out, h.host, h.adapter)) as {
        createShadcnThemeOptions: typeof createShadcnThemeOptions
        createBaseUIThemeOptions: typeof createBaseUIThemeOptions
      }
      const theme = new core.Typography({
        baseFontSize: `${h.size}px`,
        ...(h.responsive
          ? {
              responsive: {
                breakpoints: [
                  {
                    minWidth: 640,
                    options: { baseFontSize: `${h.size + 2}px` },
                  },
                ],
              },
            }
          : {}),
      })
      const factory =
        h.host === `shadcn`
          ? adapter.createShadcnThemeOptions
          : adapter.createBaseUIThemeOptions
      const packet = factory(theme, { className: `package-probe` })
      observe(`returned`, { kind: `returned`, ...packet })
    } catch (error) {
      observe(`returned`, { kind: `threw`, error: String(error) })
    }
  },
  check: (_h, trace, model) => {
    const o = trace[0]?.value as Reading | undefined
    const fail = (why: string) => violation(`returned`, why, `adapter return`)
    if (
      o?.kind !== `returned` ||
      o.status !== `ready` ||
      typeof o.css !== `string`
    )
      return fail(`factory did not return ready CSS: ${JSON.stringify(o)}`)
    for (const props of [o.rootProps, o.portalProps])
      if (
        props?.className !== model.className ||
        props?.[`data-typography-scope`] !== ``
      )
        return fail(`root/portal scope differs: ${JSON.stringify(props)}`)
    const rhythms = new Set<string>()
    const scopes = new Set<string>()
    try {
      const css = postcss.parse(o.css)
      css.walkDecls(`--type-rhythm`, (d) => {
        rhythms.add(d.value)
      })
      css.walkAtRules(`scope`, (rule) => {
        scopes.add(rule.params)
      })
    } catch (error) {
      return fail(`invalid CSS: ${String(error)}`)
    }
    if (
      !model.rhythms.every((value) => rhythms.has(value)) ||
      ![...scopes].some((s) => s.includes(`.package-probe`))
    )
      return fail(
        `authored rhythm/scope missing: ${JSON.stringify({ rhythms: [...rhythms], scopes: [...scopes] })}`
      )
    return pass
  },
  calibrations: [
    {
      name: `lost packet`,
      law: `adapter return`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((event) => ({
          ...event,
          value: { kind: `threw`, error: `lost capability` },
        })),
    },
  ],
})
