/**
 * Managed blocks preserve the reference first/last baseline frame and authored
 * leading on loaded prepared sources, including browsers without native trim.
 * The public CSS/Radix/MUI compilers own the resulting SSR block geometry.
 *
 * theme.toString() // → three lines reserve above + 2 × lineHeight + below
 * createRadixThemeOptions(theme) // → the same reference placement in native Text
 * createMuiThemeOptions(theme) // → the same placement in native Typography
 * // → control frames retain ordinary sources; text editors retain protected sources
 *
 * A correct symmetric font alone still leaves half-leading at block edges.
 * For every measured homogeneous managed block, its first and last baselines
 * reserve the requested exterior profile, adjacent baselines keep authored line
 * height, and managed composition uses Inter's ordinary reference frame plus its
 * requested gap. For every received source, sizing/advances stay equal to the
 * ordinary prepared face; control frames retain ordinary sources and supported
 * text editors retain their exact supplied protected source. These
 * reuse Kyle Mathews (GitHub KyleAMathews)'s November21–29 reference-frame,
 * separate-profile, once-only-normalization and native-confinement decisions.
 *
 * The model reads only authored size/leading/profile and Inter's reference cap
 * ratio. Real SSR markup comes from the public compilers and installed native
 * providers. Independent DOM baseline markers and boxes receive geometry; a
 * same-settings ordinary-font span receives size/advance and source confinement.
 * Twelve histories cross two fonts, fractional size and all three profiles.
 * All families are actually loaded from the current build output. No stylesheet
 * postprocessor, frozen engine or production layout helper supplies expectations.
 * Limits: macOS receiver, normal400 homogeneous leading and three fixed lines;
 * independent larger inline leading, loading transitions and editor paint remain
 * separate receiving boundaries. Engines run explicitly, without substitution.
 */
import { beforeAll, afterAll } from "vitest"
import { createRequire } from "node:module"
import { readFileSync, appendFileSync } from "node:fs"
import path from "node:path"
import { createServer, type Server } from "node:http"
import { createHash } from "node:crypto"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import type { Browser } from "playwright"
import type * as ReactTypes from "react"
import type * as ReactDOMTypes from "react-dom/server"
import type * as RadixTypes from "@radix-ui/themes"
import type * as MuiTypes from "@mui/material"
import type * as BaseButtonTypes from "@base-ui/react/button"
import { launchReceivingBrowser } from "./browser-launch"
import { prepareStaticFontFamily } from "../src/typography/font-source-build"
import { Typography } from "../src/typography/typography"
import { createRadixThemeOptions } from "../src/typography/radix"
import { createMuiThemeOptions } from "../src/typography/mui"
import { createBaseUIThemeOptions } from "../src/typography/base-ui"
import { createShadcnThemeOptions } from "../src/typography/shadcn"
import { Button as ShadcnButton } from "../demo/shadcn/button"
import { Input as ShadcnInput } from "../demo/shadcn/input"
import type * as BaseInputTypes from "@base-ui/react/input"
import { corpus, physical } from "./apparent-size-model"
import type { CodeFontAnchor } from "../src/typography/code-roles"

const req = createRequire(path.resolve(`example/package.json`))
const { createElement, Fragment } = req(`react`) as typeof ReactTypes
// One dynamic SSR fixture builder receives the distinct providers' prop shapes,
// including probe data attributes, without constraining their native overloads.
function h(
  type: ReactTypes.ElementType,
  props: Record<string, unknown> | null,
  ...children: ReactTypes.ReactNode[]
) {
  return createElement(type, props, ...children)
}
const { renderToStaticMarkup } = req(`react-dom/server`) as typeof ReactDOMTypes
const R = req(`@radix-ui/themes`) as typeof RadixTypes
const M = req(`@mui/material`) as typeof MuiTypes
const B = req(`@base-ui/react/button`) as typeof BaseButtonTypes
const BaseInput = (req(`@base-ui/react/input`) as typeof BaseInputTypes).Input
const profiles = [
  { above: 1.3, below: 0.3, bleed: 2 },
  { above: 1.5, below: 0.45, bleed: 2 },
  { above: 2.4, below: 0.7, bleed: 2 },
]
const baseHistories = [`Inter`, `Josefin Sans`].flatMap((family) =>
  [16, 18.5].flatMap((size) =>
    profiles.map((profile) => ({ family, size, leading: 1.45, profile }))
  )
)
const histories = [
  ...baseHistories.map((h) => ({ ...h, mode: `asset` as const })),
  ...baseHistories
    .filter((h) => h.size === 18.5 && h.profile.above === 1.5)
    .map((h) => ({ ...h, mode: `css` as const })),
]
type H = (typeof histories)[number]
const manifest = JSON.parse(
  readFileSync(`prototype/dist/manifest.json`, `utf8`)
) as {
  fonts: { family: string; faces: (CodeFontAnchor & { file: string })[] }[]
}
let browser: Browser, fontServer: Server, fontOrigin: string
const servedFonts = new Map<string, Buffer>(),
  fontRequests: { resource: string; bytes: number }[] = []
const groups: (Extract<
  Awaited<ReturnType<typeof prepareStaticFontFamily>>,
  { status: `ready` }
> & {
  block: Extract<
    Extract<
      Awaited<ReturnType<typeof prepareStaticFontFamily>>,
      { status: `ready` }
    >[`block`],
    { status: `ready` }
  >
})[] = []
const fonts: CodeFontAnchor[] = []
const registrations: {
  family: string
  resource: string
  weight: number
  metrics?: {
    ascentOverride?: number
    descentOverride?: number
    lineGapOverride?: number
  }
}[] = []
const metrics: Record<
  string,
  {
    xHeight: number
    unitsPerEm: number
    appearance: { meanGlyphWidth: number }
  }
> = {}
const fontkit = req(`fontkit`) as {
  create(bytes: Buffer): {
    unitsPerEm: number
    layout(text: string): {
      glyphs: {
        bbox: { maxX: number; minX: number; maxY: number; minY: number }
      }[]
    }
  }
}
type FixtureGroups = typeof groups
type FixtureMetrics = typeof metrics
type FixtureRegistrations = typeof registrations
async function prepareGroups(
  strategy: `experimental-upm-v1` | `css-normalization-v1`,
  collection: FixtureGroups,
  info: FixtureMetrics,
  faces: FixtureRegistrations
) {
  const groups = collection,
    metrics = info,
    registrations = faces
  for (const family of [`Inter`, `Josefin Sans`, `Source Serif 4`]) {
    const f = manifest.fonts.find((f) => f.family === family)!
    const selected = f.faces.filter((f) => f.weight === 400)
    if (strategy === `experimental-upm-v1`)
      fonts.push(
        ...selected.map((face) => ({
          ...face,
          family,
          style: `normal` as const,
          synthesis: `none` as const,
        }))
      )
    const group = await prepareStaticFontFamily(
      selected.map((face) => ({
        family,
        weight: face.weight,
        style: `normal`,
        instance: `static`,
        resource: face.resource!,
        bytes: readFileSync(path.join(`prototype/dist`, face.file)),
      })),
      { strategy }
    )
    if (group.status !== `ready` || group.block.status !== `ready`)
      throw Error(`Fixture preparation failed: ${family}`)
    groups.push(group as (typeof groups)[number])
    const parsed = fontkit.create(Buffer.from(group.faces[0].asset.bytes)),
      x = parsed.layout(`x`).glyphs[0].bbox
    const letters = [...corpus].filter((c) => /[A-Za-z0-9]/.test(c))
    metrics[family] = {
      xHeight: x.maxY - x.minY,
      unitsPerEm: parsed.unitsPerEm,
      appearance: {
        meanGlyphWidth:
          letters.reduce((n, c) => {
            const b = parsed.layout(c).glyphs[0].bbox
            return n + b.maxX - b.minX
          }, 0) / letters.length,
      },
    }
    for (const source of [group, group.block])
      registrations.push(
        ...source.faces.map(({ asset }) => ({
          family: source.family,
          weight: asset.weight,
          resource: (() => {
            const bytes = Buffer.from(asset.bytes),
              resource = `sha256:${createHash(`sha256`).update(bytes).digest(`hex`)}`
            servedFonts.set(resource, bytes)
            return resource
          })(),
          metrics: asset.descriptors,
        }))
      )
  }
}
await prepareGroups(`experimental-upm-v1`, groups, metrics, registrations)
const cssFixture = {
  groups: [] as FixtureGroups,
  metrics: {} as FixtureMetrics,
  registrations: [] as FixtureRegistrations,
}
await prepareGroups(
  `css-normalization-v1`,
  cssFixture.groups,
  cssFixture.metrics,
  cssFixture.registrations
)
const byMode = { asset: { groups, metrics, registrations }, css: cssFixture }
beforeAll(async () => {
  fontServer = createServer((req, res) => {
    const resource = decodeURIComponent(req.url!.slice(1)),
      bytes = servedFonts.get(resource)
    if (!bytes) {
      res.writeHead(404).end()
      return
    }
    fontRequests.push({ resource, bytes: bytes.length })
    res.writeHead(200, {
      "Content-Type": `font/woff2`,
      "Cache-Control": `public,max-age=31536000,immutable`,
      "Access-Control-Allow-Origin": `*`,
    })
    res.end(bytes)
  })
  await new Promise<void>((resolve) =>
    fontServer.listen(0, `127.0.0.1`, resolve)
  )
  fontOrigin = `http://127.0.0.1:${(fontServer.address() as { port: number }).port}`
  browser = await launchReceivingBrowser()
}, 120000)
afterAll(async () => {
  try {
    await browser?.close()
  } finally {
    if (fontServer)
      await new Promise<void>((resolve, reject) =>
        fontServer.close((e) => (e ? reject(e) : resolve()))
      )
  }
})

function lines(kind: string, host = `semantic`) {
  return [0, 1, 2].flatMap((i) => [
    h(`i`, {
      key: `m${i}`,
      "data-baseline": i,
      style: {
        display: `inline-block`,
        width: 0,
        height: 0,
        fontSize: 0,
        lineHeight: 0,
        verticalAlign: `baseline`,
      },
    }),
    `Agypqj `,
    ...(kind === `code`
      ? [
          host === `mui`
            ? h(
                M.Typography,
                { component: `code`, variant: `body1`, key: `c${i}` },
                `getValue()`
              )
            : host === `radix`
              ? h(R.Code, { key: `c${i}` }, `getValue()`)
              : h(`code`, { key: `c${i}` }, `getValue()`),
        ]
      : kind === `mixed`
        ? [
            host === `mui`
              ? h(
                  M.Typography,
                  {
                    component: `span`,
                    variant: `h5`,
                    style: { lineHeight: `inherit` },
                    key: `s${i}`,
                  },
                  `Source`
                )
              : host === `radix`
                ? h(R.Text, { as: `span`, size: `3`, key: `s${i}` }, `Source`)
                : h(`span`, { key: `s${i}` }, `Source`),
          ]
        : []),
    ` tail`,
    ...(i < 2 ? [h(`br`, { key: `br${i}` })] : []),
  ])
}
const shapes = [`plain`, `code`, `mixed`, `heading`]
type Row = {
  host: string
  shape: string
  top: number
  height: number
  baseline: number[]
  family: string
  width: number
  ordinaryWidth: number
  physicalSize: number
  inline: { family: string; code: boolean; physicalSize: number }[]
}
type Reading = {
  error?: string
  rows: Row[]
  controls: {
    family: string
    expected: string
    host: string
    labelFamily: string
    label?: { first: number; height: number }
  }[]
  browser: string
  native: boolean
  sources: {
    ordinary: string
    heading: string
    code: string
    blockBody: string
    blockHeading: string
    blockCode: string
  }
  frames: {
    width: number
    height: number
    referenceWidth: number
    referenceHeight: number
  }[]
  editors: { family: string; expected: string; loaded: boolean }[]
  network: { resource: string; requests: number; bytes: number }[]
}
async function receive(p: H): Promise<Reading> {
  const { groups, metrics, registrations } = byMode[p.mode]
  const requestStart = fontRequests.length
  const theme = new Typography(
    {
      baseFontSize: `${p.size}px`,
      baseLineHeight: p.leading,
      bodyFontFamily: [p.family],
      headerFontFamily: [`Source Serif 4`],
      codeFontFamily: [`Source Serif 4`],
      bodyWeight: 400,
      headerWeight: 400,
      boldWeight: 400,
      profile: p.profile,
    },
    { fonts, preparedSources: groups.map((g) => g.binding) }
  )
  const radix = createRadixThemeOptions(theme, { className: `radix` }),
    mui = createMuiThemeOptions(theme, { className: `mui` }),
    base = createBaseUIThemeOptions(theme, { className: `base` }),
    shadcn = createShadcnThemeOptions(theme, { className: `shadcn` })
  const referenceTheme = new Typography(theme.options, {
    fonts,
    preparedSources: groups.map((g) => ({ ...g.binding, block: undefined })),
  })
  const referenceRadix = createRadixThemeOptions(referenceTheme, {
    className: `reference-radix`,
  })
  if (
    radix.status !== `ready` ||
    mui.status !== `ready` ||
    base.status !== `ready` ||
    shadcn.status !== `ready` ||
    referenceRadix.status !== `ready`
  )
    throw Error(`Compiler premise missing`)
  const props = (shape: string) => ({
    "data-probe": shape,
    style: { whiteSpace: `pre` as const },
  })
  const controls = (prefix: string) =>
    h(
      `button`,
      {
        "data-control": prefix,
        style: {
          fontFamily: theme.fontFamily(),
          fontSize: `${p.size}px`,
          lineHeight: `${p.size * p.leading}px`,
        },
      },
      `Agypqj`
    )
  const label = (props: { className: string }) =>
    h(
      `span`,
      props,
      h(`i`, {
        "data-label-baseline": ``,
        style: {
          display: `inline-block`,
          width: 0,
          height: 0,
          lineHeight: 0,
          fontSize: 0,
          verticalAlign: `baseline`,
        },
      }),
      `Agypqj`
    )
  const rendered = renderToStaticMarkup(
    h(
      Fragment,
      null,
      h(
        `div`,
        {
          className: `semantic`,
          "data-typography-scope": ``,
          "data-host": `semantic`,
        },
        h(
          `div`,
          { className: `type-flow` },
          ...shapes.map((shape) =>
            h(
              shape === `heading` ? `h1` : `p`,
              { ...props(shape), key: shape },
              ...lines(shape)
            )
          )
        ),
        controls(`semantic`)
      ),
      h(
        R.Theme,
        { ...radix.rootProps, "data-host": `radix` },
        h(
          R.Flex,
          { direction: `column`, className: `type-flow` },
          ...shapes.map((shape) =>
            h(
              shape === `heading` ? R.Heading : R.Text,
              {
                as: shape === `heading` ? `h1` : `p`,
                size: shape === `heading` ? `7` : `3`,
                ...props(shape),
                key: shape,
              },
              ...lines(shape, `radix`)
            )
          )
        ),
        h(R.Button, { "data-control": `radix` }, `Agypqj`),
        h(R.TextField.Root, { "data-editor": `radix`, defaultValue: `Agypqj` }),
        h(
          R.Button,
          {
            asChild: true,
            "data-control": `merged-radix`,
            "data-frame": `merged-radix`,
          },
          h(R.Heading, { as: `h3`, size: `6` }, `Agypqj`)
        )
      ),
      h(
        M.ThemeProvider,
        { theme: M.createTheme(mui.options) },
        h(
          `div`,
          { ...mui.rootProps, "data-host": `mui` },
          h(
            M.Stack,
            { className: `type-flow` },
            ...shapes.map((shape) =>
              h(
                M.Typography,
                {
                  component: shape === `heading` ? `h1` : `p`,
                  variant: shape === `heading` ? `h1` : `body1`,
                  ...props(shape),
                  key: shape,
                },
                ...lines(shape, `mui`)
              )
            )
          ),
          h(M.Button, { "data-control": `mui` }, `Agypqj`),
          h(M.TextField, { "data-editor": `mui`, defaultValue: `Agypqj` }),
          h(
            M.Button,
            { component: M.Typography, "data-control": `merged-mui` },
            `Agypqj`
          )
        )
      ),
      ...(
        [
          { host: `base-ui`, packet: base, button: B.Button, input: BaseInput },
          {
            host: `shadcn`,
            packet: shadcn,
            button: ShadcnButton,
            input: ShadcnInput,
          },
        ] as const
      ).map(({ host, packet, button, input }) =>
        h(
          `div`,
          { ...packet.rootProps, "data-host": host, key: host },
          h(
            `div`,
            { className: `type-flow` },
            ...shapes.map((shape) =>
              h(
                shape === `heading` ? `h1` : `p`,
                { ...props(shape), key: shape },
                ...lines(shape)
              )
            )
          ),
          h(
            button,
            {
              ...(`controlProps` in packet ? packet.controlProps : {}),
              "data-control": `outside`,
            },
            label(packet.labelProps)
          ),
          h(input, {
            ...(`inputProps` in packet ? packet.inputProps : {}),
            "data-editor": host,
            defaultValue: `Agypqj`,
          }),
          h(
            `div`,
            { className: `type-flow` },
            h(
              `p`,
              null,
              h(
                button,
                {
                  ...(`controlProps` in packet ? packet.controlProps : {}),
                  "data-control": `inside`,
                },
                label(packet.labelProps)
              )
            )
          )
        )
      ),
      ...[`semantic`, `radix`, `mui`, `base`, `shadcn`].map((className) =>
        h(
          `div`,
          {
            className,
            "data-host": className,
            "data-typography-scope": ``,
            key: `tree-${className}`,
          },
          h(
            `div`,
            {},
            h(
              `blockquote`,
              { ...props(`tree`) },
              h(`p`, null, ...lines(`plain`)),
              h(
                `ul`,
                null,
                h(
                  `li`,
                  null,
                  h(`p`, null, ...lines(`plain`)),
                  h(`ul`, null, h(`li`, null, ...lines(`code`)))
                )
              )
            )
          )
        )
      ),
      h(
        R.Theme,
        referenceRadix.rootProps,
        h(
          R.Button,
          { asChild: true, "data-frame-reference": `merged-radix` },
          h(R.Heading, { as: `h3`, size: `6` }, `Agypqj`)
        )
      )
    )
  )
  const page = await browser.newPage({
    viewport: { width: 1200, height: 1600 },
  })
  try {
    await page.setContent(
      `<!doctype html><html lang="en"><style>${readFileSync(req.resolve(`@radix-ui/themes/styles.css`), `utf8`)}\nbody{margin:0}[data-host]{padding:40px}[data-host] .type-flow{gap:${p.size}px;align-items:start}${theme.toString({ scope: `.semantic` })}\n${radix.css}\n${mui.css}\n${base.css}\n${shadcn.css}\n${referenceRadix.css}</style>${rendered}`
    )
    await page.evaluate(
      async ({ faces, origin }) => {
        for (const f of faces)
          document.fonts.add(
            await new FontFace(
              f.family,
              `url(${origin}/${encodeURIComponent(f.resource)})`,
              {
                weight: String(f.weight),
                ...(f.metrics?.ascentOverride === undefined
                  ? {}
                  : {
                      ascentOverride: `${f.metrics.ascentOverride}%`,
                      descentOverride: `${f.metrics.descentOverride!}%`,
                      lineGapOverride: `${f.metrics.lineGapOverride!}%`,
                    }),
              }
            ).load()
          )
        await document.fonts.ready
      },
      { faces: registrations, origin: fontOrigin }
    )
    const reading = await page.evaluate(
      ({
        ordinary,
        heading,
        code,
        blockBody,
        blockHeading,
        blockCode,
        bodySize,
        headingSize,
        inputFamily,
        size,
        leading,
      }) => {
        const canvas = document.createElement(`canvas`).getContext(`2d`)!
        return {
          native: CSS.supports(`text-box`, `trim-both ex alphabetic`),
          rows: [...document.querySelectorAll<HTMLElement>(`[data-probe]`)].map(
            (e) => {
              const s = getComputedStyle(e),
                b = e.getBoundingClientRect(),
                owner = e.closest(`[data-host]`)!
              canvas.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`
              const width = canvas.measureText(`Agypqj tail`).width
              const reference = document.createElement(`span`)
              reference.style.cssText = `font-family:${e.dataset.probe === `heading` ? heading : ordinary};font-size:${e.dataset.probe === `heading` ? headingSize : bodySize}px;font-weight:${s.fontWeight};line-height:${size * leading}px`
              document.body.append(reference)
              canvas.font = getComputedStyle(reference).font
              const ordinaryWidth = canvas.measureText(`Agypqj tail`).width
              reference.remove()
              return {
                host: owner.getAttribute(`data-host`)!,
                shape: e.dataset.probe!,
                top: b.top,
                height: b.height,
                baseline: [...e.querySelectorAll(`[data-baseline]`)].map(
                  (m) => m.getBoundingClientRect().top - b.top
                ),
                family: s.fontFamily,
                physicalSize: parseFloat(s.fontSize),
                width,
                ordinaryWidth,
                inline: [
                  ...e.querySelectorAll<HTMLElement>(
                    `code,.rt-Code,span.MuiTypography-root`
                  ),
                ].map((child) => {
                  const cs = getComputedStyle(child),
                    isCode = child.matches(`code,.rt-Code`)
                  return {
                    family: cs.fontFamily,
                    code: isCode,
                    physicalSize: parseFloat(cs.fontSize),
                  }
                }),
              }
            }
          ),
          controls: [
            ...document.querySelectorAll<HTMLElement>(`[data-control]`),
          ].map((e) => ({
            family: getComputedStyle(e).fontFamily,
            expected: e.dataset.control === `merged-radix` ? heading : ordinary,
            host: e.closest(`[data-host]`)!.getAttribute(`data-host`)!,
            labelFamily: e.querySelector(`.type-control-label`)
              ? getComputedStyle(e.querySelector(`.type-control-label`)!)
                  .fontFamily
              : ``,
            label: (() => {
              const l = e.querySelector(`.type-control-label`),
                marker = l?.querySelector(`[data-label-baseline]`)
              if (!l || !marker) return undefined
              const box = l.getBoundingClientRect()
              return {
                first: marker.getBoundingClientRect().top - box.top,
                height: box.height,
              }
            })(),
          })),
          sources: {
            ordinary,
            heading,
            code,
            blockBody,
            blockHeading,
            blockCode,
          },
          frames: [
            ...document.querySelectorAll<HTMLElement>(`[data-frame]`),
          ].map((e) => {
            const b = e.getBoundingClientRect(),
              reference = document
                .querySelector(`[data-frame-reference="${e.dataset.frame}"]`)!
                .getBoundingClientRect()
            return {
              width: b.width,
              height: b.height,
              referenceWidth: reference.width,
              referenceHeight: reference.height,
            }
          }),
          editors: [
            ...document.querySelectorAll<HTMLInputElement>(
              `input[data-editor], [data-editor] input`
            ),
          ].map((e) => ({
            family: getComputedStyle(e).fontFamily,
            expected: inputFamily,
            loaded: [...document.fonts].some(
              (f) =>
                f.family.replaceAll(`"`, ``) === inputFamily &&
                f.status === `loaded`
            ),
          })),
        }
      },
      {
        ordinary: theme.fontFamily(),
        heading: theme.fontFamily(`heading`),
        code: theme.fontFamily(`code`),
        blockBody: groups.find((g) => g.binding.sourceFamily === p.family)!
          .block.family,
        blockHeading: groups[2].block.family,
        blockCode: groups[2].block.family,
        bodySize: physical(p.size, metrics[p.family]),
        headingSize: physical(2 * p.size, metrics[`Source Serif 4`]),
        inputFamily: groups.find((g) => g.binding.sourceFamily === p.family)!
          .input.family,
        size: p.size,
        leading: p.leading,
      }
    )
    const requests = fontRequests.slice(requestStart)
    const network = [...new Set(requests.map((r) => r.resource))]
      .sort()
      .map((resource) => ({
        resource,
        requests: requests.filter((r) => r.resource === resource).length,
        bytes: requests
          .filter((r) => r.resource === resource)
          .reduce((n, r) => n + r.bytes, 0),
      }))
    const result = { ...reading, network, browser: browser.version() }
    if (process.env.PORTABLE_BLOCK_RECEIPTS)
      appendFileSync(
        process.env.PORTABLE_BLOCK_RECEIPTS,
        JSON.stringify({ history: p, reading: result }) + `\n`
      )
    return result
  } finally {
    await page.close()
  }
}
for (const law of [`frame`, `composition`, `source`] as const)
  oracleProperty({
    id: `portable-block-${law}`,
    owns: [
      `src/typography/stylesheet.ts`,
      `src/typography/typography.ts#Typography.toString`,
      `src/typography/mui.ts#createMuiThemeOptions`,
    ],
    law: {
      statement:
        law === `frame`
          ? `Loaded homogeneous managed blocks reserve their requested exterior profiles and authored baseline line height.`
          : law === `composition`
            ? `Managed siblings retain the ordinary Inter reference frame plus the authored gap, independently of profile depth.`
            : `Block normalization preserves ordinary prepared advances; native control frames retain ordinary sources and supported text editors retain their exact supplied protected sources.`,
      authority: `Kyle Mathews (GitHub KyleAMathews),2026-11-21–29 reference-frame/profile/normalization/native-confinement decisions and portable block handoff.`,
      limits: `12 real-font histories, CSS/Radix/MUI SSR, normal400 homogeneous three-line blocks on explicitly selected engine; no paint/loading/own-leading-inline certification.`,
    },
    histories: {
      enumerated: histories,
      states: [
        `fractional size`,
        `compact`,
        `regular`,
        `extended`,
        `asset sizing`,
        `CSS sizing`,
      ],
    },
    label: (p) => `${p.family}/${p.size}/${p.profile.above}/${p.mode}`,
    model: (p) => {
      const metrics = byMode[p.mode].metrics
      return {
        above: p.size * (1490 / 2048) * p.profile.above + p.profile.bleed,
        below: p.size * (1490 / 2048) * p.profile.below + p.profile.bleed,
        line: p.size * p.leading,
        gap: p.size,
        headingAbove:
          2 * p.size * (1490 / 2048) * p.profile.above + p.profile.bleed,
        headingBelow:
          2 * p.size * (1490 / 2048) * p.profile.below + p.profile.bleed,
        headingLine: 2 * p.size * 1.1,
        bodySize: physical(p.size, metrics[p.family]),
        headingSize: physical(2 * p.size, metrics[`Source Serif 4`]),
        codeSize:
          (((physical(p.size, metrics[p.family]) * metrics[p.family].xHeight) /
            metrics[p.family].unitsPerEm) *
            0.92 *
            metrics[`Source Serif 4`].unitsPerEm) /
          metrics[`Source Serif 4`].xHeight,
        inlineHeadingSize: physical(p.size, metrics[`Source Serif 4`]),
      }
    },
    reached: (p) => [
      ...(p.size % 1 ? [`fractional size`] : []),
      p.mode === `css` ? `CSS sizing` : `asset sizing`,
      p.profile.above === 1.3
        ? `compact`
        : p.profile.above === 1.5
          ? `regular`
          : `extended`,
    ],
    driver: async (p, observe) => {
      try {
        observe(`rendered`, await receive(p))
      } catch (error) {
        observe(`rendered`, {
          error: String(error),
          rows: [],
          controls: [],
          browser: browser.version(),
          native: false,
        })
      }
    },
    check: (_p, trace, e) => {
      const r = trace[0]?.value as Reading
      const fail = (message: string) => violation(`rendered`, message, law)
      const near = (a: number, b: number) =>
        Number.isFinite(a) && Math.abs(a - b) <= 0.11
      if (r.error || r.rows.length !== 25)
        return fail(`Missing real compiler/browser observations: ${r.error}`)
      if (
        law === `source` &&
        (r.network.length !== 3 ||
          r.network.some(
            (n) =>
              n.requests !== 1 ||
              n.bytes !== servedFonts.get(n.resource)?.length
          ))
      )
        return fail(
          `A physical font resource was downloaded more than once or omitted: ${JSON.stringify(r.network)}`
        )
      if (
        law === `frame` &&
        (r.frames.length !== 1 ||
          r.frames.some(
            (f) =>
              !near(f.width, f.referenceWidth) ||
              !near(f.height, f.referenceHeight)
          ))
      )
        return fail(
          `Merged control acquired different native frame: ${JSON.stringify(r.frames)}`
        )
      if (
        law === `frame` &&
        r.controls
          .filter((c) => c.host === `base-ui`)
          .some(
            (c) =>
              !c.label ||
              !near(c.label.first, e.above) ||
              !near(c.label.height - c.label.first, e.below)
          )
      )
        return fail(
          `Wrapped Base UI label lost cap/profile bounds: ${JSON.stringify(r.controls.filter((c) => c.host === `base-ui`))}`
        )
      for (const row of r.rows) {
        const heading = row.shape === `heading`,
          line = heading ? e.headingLine : e.line,
          // Each host's tree quote is a block-flow child: its box is the
          // reference line box (amended 2026-12-16: decision by Kyle
          // Mathews, GitHub KyleAMathews, flow blocks are reference line
          // boxes); stacked rows keep the protected box.
          flowBlock = row.shape === `tree`,
          refCap = (_p.size * 1490) / 2048,
          above = flowBlock
            ? (line + refCap) / 2
            : heading
              ? e.headingAbove
              : e.above,
          below = flowBlock
            ? Math.max(0, (line - refCap) / 2)
            : heading
              ? e.headingBelow
              : e.below
        if (
          law === `frame` &&
          (!near(row.baseline[0], above) ||
            !near(row.height - row.baseline.at(-1)!, below) ||
            row.baseline.some(
              (b, i) => i % 3 !== 0 && !near(b - row.baseline[i - 1], line)
            ))
        )
          return fail(
            `${row.host}/${row.shape}: first/last frame or line height differs: ${JSON.stringify(row)}`
          )
        if (
          law === `composition` &&
          row.shape !== `plain` &&
          row.shape !== `tree`
        ) {
          const previous = r.rows[r.rows.indexOf(row) - 1]
          if (
            !near(
              row.top + row.baseline[0] - previous.top - previous.baseline[2],
              (e.line + line) / 2 +
                (heading ? ((2 * _p.size - _p.size) * (1490 / 2048)) / 2 : 0) +
                e.gap
            )
          )
            return fail(
              `${row.host}/${row.shape}: authored gap/reference placement changed`
            )
        }
        if (law === `source` && !near(row.width, row.ordinaryWidth))
          return fail(`${row.host}/${row.shape}: prepared advances changed`)
        if (law === `source`) {
          const clean = (s: string) => s.replaceAll(`"`, ``)
          const expectedFamily = heading
            ? r.native
              ? r.sources.heading
              : r.sources.blockHeading
            : r.native
              ? r.sources.ordinary
              : r.sources.blockBody
          if (
            clean(row.family) !== clean(expectedFamily) ||
            !near(row.physicalSize, heading ? e.headingSize : e.bodySize)
          )
            return fail(
              `${row.host}/${row.shape}: wrong source or absolute physical size`
            )
          for (const inline of row.inline) {
            const family = inline.code
              ? r.native
                ? r.sources.code
                : r.sources.blockCode
              : r.native
                ? r.sources.heading
                : r.sources.blockHeading
            if (
              clean(inline.family) !== clean(family) ||
              !near(
                inline.physicalSize,
                inline.code ? e.codeSize : e.inlineHeadingSize
              )
            )
              return fail(
                `${row.host}/${row.shape}: wrong native inline source/size ${JSON.stringify(inline)}`
              )
          }
        }
      }
      if (
        law === `source` &&
        (r.controls.length !== 9 ||
          r.controls.some(
            (c) =>
              c.family.replaceAll(`"`, ``) !== c.expected.replaceAll(`"`, ``) ||
              (c.labelFamily !== `` &&
                c.labelFamily.replaceAll(`"`, ``) !==
                  (r.native
                    ? c.expected.replaceAll(`"`, ``)
                    : r.sources.blockBody))
          ))
      )
        return fail(
          `Native control source changed: ${JSON.stringify(r.controls)}`
        )
      if (
        law === `source` &&
        (r.editors.length !== 4 ||
          r.editors.some(
            (f) => f.family.replaceAll(`"`, ``) !== f.expected || !f.loaded
          ))
      )
        return fail(
          `Protected editor source changed: ${JSON.stringify(r.editors)}`
        )
      return pass
    },
    calibrations: [
      {
        name: `${law} displaced`,
        law,
        history: { enumerated: 0 },
        corrupt: (trace: readonly Observation[]) => {
          const copy = structuredClone(trace),
            value = copy[0].value as Reading
          if (law === `frame`) value.rows[0].baseline[0] += 2
          else if (law === `composition`) value.rows[1].top += 2
          else value.rows[0].width += 2
          return copy
        },
      },
    ],
  })

// Changing a recipe can enter and leave the optional backend. The source state
// is predicted from supplied metadata; CSS queries and nested scopes receive it
// without a DOM runtime or a theme-level normalization option.
const routingHistories = [`full`, `missing`, `unverified`].flatMap(
  (availability) =>
    [`base`, `article`].map((context) => ({ availability, context }))
)
type RoutingReading = {
  error?: string
  native: boolean
  browser: string
  views: {
    width: number
    rows: {
      kind: string
      family: string
      line: number
      first: number
      height: number
      last: number
    }[]
  }[]
}
oracleProperty({
  id: `portable-block-routing`,
  owns: [
    `src/typography/stylesheet.ts`,
    `src/typography/typography.ts#Typography.context`,
    `src/typography/typography.ts#Typography.toString`,
    `src/typography/mui.ts#createMuiThemeOptions`,
  ],
  law: {
    statement: `Named contexts, responsive CSS and nested scopes select their own supplied source channel; absent or unverified block variants retain ordinary source output without changing authored line height.`,
    authority: `Kyle Mathews (GitHub KyleAMathews),2026-11-21–29 context/responsive/exact-source/structured-unverified and portable handoff decisions.`,
    limits: `Two contexts, three source states, two viewport snapshots revisited, semantic/Radix/MUI body roles plus a nested semantic scope; not container queries, real loading or paint.`,
  },
  histories: {
    enumerated: routingHistories,
    states: [`available`, `missing`, `unverified`, `named context`],
  },
  label: (p) => `${p.availability}/${p.context}`,
  model: (p) => ({
    frames: [500, 800, 500].map((width) => {
      const family =
          width < 640 === (p.context === `base`) ? `Inter` : `Josefin Sans`,
        size = width < 640 ? 16 : 18.5
      const group = groups.find((g) => g.binding.sourceFamily === family)!
      return {
        width,
        ordinary: group.family,
        block: group.block.family,
        ready: family !== `Josefin Sans` || p.availability === `full`,
        line: size * 1.45,
        above: size * (1490 / 2048) * 1.5 + 2,
        below: size * (1490 / 2048) * 0.45 + 2,
      }
    }),
    inner: {
      ordinary: groups[2].family,
      block: groups[2].block.family,
      line: 19.2,
      above: 16 * (1490 / 2048) * 1.5 + 2,
      below: 16 * (1490 / 2048) * 0.45 + 2,
    },
  }),
  reached: (p) => [
    p.availability === `full` ? `available` : p.availability,
    ...(p.context === `article` ? [`named context`] : []),
  ],
  driver: async (p, observe) => {
    let page: Awaited<ReturnType<Browser[`newPage`]>> | undefined
    try {
      const preparedSources = groups.map((g) =>
        g.binding.sourceFamily !== `Josefin Sans` || p.availability === `full`
          ? g.binding
          : {
              ...g.binding,
              block:
                p.availability === `missing`
                  ? undefined
                  : {
                      status: `unverified` as const,
                      sourceFamily: g.binding.sourceFamily,
                      reason: `Unavailable fixture block`,
                      requested: g.binding.faces.map((f) => ({
                        ...f.source,
                        resource: f.resource,
                      })),
                    },
            }
      )
      const root = new Typography(
        {
          bodyFontFamily: [`Inter`],
          headerFontFamily: [`Source Serif 4`],
          codeFontFamily: [`Source Serif 4`],
          bodyWeight: 400,
          headerWeight: 400,
          boldWeight: 400,
          responsive: {
            breakpoints: [
              {
                minWidth: 640,
                options: {
                  baseFontSize: `18.5px`,
                  bodyFontFamily: [`Josefin Sans`],
                },
              },
            ],
          },
          contexts: {
            article: {
              bodyFontFamily: [`Josefin Sans`],
              responsive: {
                breakpoints: [
                  {
                    minWidth: 640,
                    options: {
                      baseFontSize: `18.5px`,
                      bodyFontFamily: [`Inter`],
                    },
                  },
                ],
              },
            },
          },
        },
        { fonts, preparedSources }
      )
      const theme = p.context === `article` ? root.context(`article`) : root
      const inner = new Typography(
        {
          bodyFontFamily: [`Source Serif 4`],
          codeFontFamily: [`Source Serif 4`],
          bodyWeight: 400,
          baseLineHeight: 1.2,
        },
        { fonts, preparedSources }
      )
      const radix = createRadixThemeOptions(theme, {
          className: `route-radix`,
        }),
        mui = createMuiThemeOptions(theme, { className: `route-mui` })
      if (radix.status !== `ready` || mui.status !== `ready`)
        throw Error(`Routing compiler not ready`)
      const props = { "data-route": `outer` }
      const markup = renderToStaticMarkup(
        h(
          Fragment,
          null,
          h(
            `div`,
            { className: `route-semantic`, "data-typography-scope": `` },
            h(
              `div`,
              { className: `type-flow` },
              h(`p`, props, ...lines(`plain`)),
              h(
                `div`,
                { className: `route-inner`, "data-typography-scope": `` },
                h(
                  `div`,
                  { className: `type-flow` },
                  h(`p`, { "data-route": `inner` }, ...lines(`plain`))
                )
              )
            )
          ),
          h(
            R.Theme,
            radix.rootProps,
            h(
              R.Flex,
              { direction: `column`, className: `type-flow` },
              h(R.Text, { as: `p`, size: `3`, ...props }, ...lines(`plain`))
            )
          ),
          h(
            M.ThemeProvider,
            { theme: M.createTheme(mui.options) },
            h(
              `div`,
              mui.rootProps,
              h(
                M.Stack,
                { className: `type-flow` },
                h(
                  M.Typography,
                  { component: `p`, variant: `body1`, ...props },
                  ...lines(`plain`)
                )
              )
            )
          )
        )
      )
      page = await browser.newPage()
      await page.setContent(
        `<!doctype html><html lang="en"><style>${readFileSync(req.resolve(`@radix-ui/themes/styles.css`), `utf8`)}${theme.toString({ scope: `.route-semantic` })}${inner.toString({ scope: `.route-inner` })}${radix.css}${mui.css}</style>${markup}`
      )
      await page.evaluate(
        async ({ faces, origin }) => {
          for (const f of faces)
            document.fonts.add(
              await new FontFace(
                f.family,
                `url(${origin}/${encodeURIComponent(f.resource)})`,
                {
                  weight: String(f.weight),
                  ...(f.metrics?.ascentOverride === undefined
                    ? {}
                    : {
                        ascentOverride: `${f.metrics.ascentOverride}%`,
                        descentOverride: `${f.metrics.descentOverride!}%`,
                        lineGapOverride: `${f.metrics.lineGapOverride!}%`,
                      }),
                }
              ).load()
            )
          await document.fonts.ready
        },
        { faces: registrations, origin: fontOrigin }
      )
      const views: RoutingReading[`views`] = []
      for (const width of [500, 800, 500]) {
        await page.setViewportSize({ width, height: 1000 })
        const rows = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>(`[data-route]`)].map(
            (e) => {
              const b = e.getBoundingClientRect(),
                markers = [...e.querySelectorAll(`[data-baseline]`)].map(
                  (m) => m.getBoundingClientRect().top - b.top
                ),
                s = getComputedStyle(e)
              return {
                kind: e.dataset.route!,
                family: s.fontFamily,
                line: parseFloat(s.lineHeight),
                first: markers[0],
                last: markers.at(-1)!,
                height: b.height,
              }
            }
          )
        )
        views.push({ width, rows })
      }
      const result = {
        views,
        browser: browser.version(),
        native: await page.evaluate(() =>
          CSS.supports(`text-box`, `trim-both ex alphabetic`)
        ),
      }
      if (process.env.PORTABLE_BLOCK_RECEIPTS)
        appendFileSync(
          process.env.PORTABLE_BLOCK_RECEIPTS,
          JSON.stringify({ routing: p, reading: result }) + `\n`
        )
      observe(`routed`, result)
    } catch (error) {
      observe(`routed`, {
        error: String(error),
        views: [],
        browser: browser.version(),
        native: false,
      })
    } finally {
      await page?.close()
    }
  },
  check: (_p, trace, expected) => {
    const r = trace[0]?.value as RoutingReading,
      fail = (m: string) => violation(`routed`, m, `source routing`),
      near = (a: number, b: number) =>
        Number.isFinite(a) && Math.abs(a - b) <= 0.11
    if (r.error || r.views.length !== 3)
      return fail(`Missing routing observations: ${r.error}`)
    for (const [i, view] of r.views.entries()) {
      if (view.width !== expected.frames[i].width || view.rows.length !== 4)
        return fail(`Missing viewport/native role`)
      for (const row of view.rows) {
        const e =
          row.kind === `inner`
            ? { ...expected.inner, ready: true }
            : expected.frames[i]
        const family = !r.native && e.ready ? e.block : e.ordinary
        if (
          row.family.replaceAll(`"`, ``) !== family ||
          !near(row.line, e.line)
        )
          return fail(
            `Wrong responsive/context/nested source or leading: ${JSON.stringify(row)}`
          )
        if (
          (r.native || e.ready) &&
          (!near(row.first, e.above) || !near(row.height - row.last, e.below))
        )
          return fail(
            `Ready routing lost profile edges: ${JSON.stringify(row)}`
          )
      }
    }
    return pass
  },
  calibrations: [
    {
      name: `stale source after query`,
      law: `source routing`,
      history: { enumerated: 0 },
      corrupt: (trace: readonly Observation[]) => {
        const copy = structuredClone(trace),
          value = copy[0].value as RoutingReading
        value.views[1].rows[0].family = value.views[0].rows[0].family
        return copy
      },
    },
  ],
})

// The established missing-reference contract precedes every representation:
// optional source metadata must not turn a withheld stylesheet back on.
oracleProperty({
  id: `portable-block-reference-gate`,
  owns: [
    `src/typography/stylesheet.ts`,
    `src/typography/typography.ts#Typography.toString`,
  ],
  law: {
    statement: `An incomplete explicit reference withholds the stylesheet, independently of supplied font-source metadata.`,
    authority: `docs/typography-engine.md — missing custom reference behavior; Kyle Mathews's structured-unverified reference decision.`,
    limits: `Explicit empty custom reference and none/ordinary/block source metadata; no input-face prelude supplied.`,
  },
  histories: {
    enumerated: [`none`, `ordinary`, `block`],
    states: [`none`, `ordinary`, `block`],
  },
  label: (p) => p,
  model: () => ({ css: ``, entries: 0, status: `unverified` }),
  reached: (p) => [p],
  driver: (p, observe) => {
    try {
      const theme = new Typography(
        {
          baseLineHeight: `normal`,
          bodyFontFamily: [`Inter`],
          headerFontFamily: [`Source Serif 4`],
          codeFontFamily: [`Source Serif 4`],
        },
        {
          fonts,
          reference: { family: `Inter`, context: `custom`, lineHeights: {} },
          preparedSources:
            p === `none`
              ? []
              : groups.map((g) =>
                  p === `block` ? g.binding : { ...g.binding, block: undefined }
                ),
        }
      )
      observe(`withheld`, {
        css: theme.toString(),
        entries: Object.keys(theme.toJSON()).length,
        status: theme.referenceStatus.status,
      })
    } catch (error) {
      observe(`withheld`, { error: String(error) })
    }
  },
  check: (_p, trace, e) => {
    const r = trace[0]?.value as typeof e | undefined
    return r?.css === e.css && r.entries === e.entries && r.status === e.status
      ? pass
      : violation(
          `withheld`,
          `Unverified reference emitted CSS or changed verification status: ${JSON.stringify(r)}`,
          `reference gate`
        )
  },
  calibrations: [
    {
      name: `unverified styles emitted`,
      law: `reference gate`,
      history: { enumerated: 2 },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((o) => ({
          ...o,
          value: { ...(o.value as object), css: `p{font-size:16px}` },
        })),
    },
  ],
})
