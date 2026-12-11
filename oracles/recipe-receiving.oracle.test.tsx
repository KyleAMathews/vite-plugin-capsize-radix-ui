/**
 * The same responsive and paragraph relationships reach native integrations as
 * server-rendered CSS. This owns the four factories and the core prose emitter
 * at every observed viewport/container resize, without client library code.
 *
 * ```ts
 * createMuiThemeOptions(theme) // → native roles and Stack gaps follow the active recipe
 * createRadixThemeOptions(theme) // → native roles and native spacing follow the same recipe
 * new Typography({paragraphSeparation:{mode:'indent',indent:bodySize(1.5)}})
 * // → continuing paragraphs indent without an implicit extra gap
 * ```
 * A root cannot query itself as its size container. Each receiver therefore has
 * an explicit outer named container; changing an unrelated container or the
 * viewport cannot select the wrong schedule. At equal minimum width the patch
 * applies, and later patches retain earlier values. For every tested host,
 * selected sizes, leading and layout gaps agree with the authored recipe.
 * For every continuing paragraph pair, indent mode removes only its implicit
 * gap and indents the continuation; opening/after-heading paragraphs remain
 * flush, structural gaps remain and explicit native margins retain priority.
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: cumulative SSR
 * viewport/named-container recipes and exclusive paragraph gap/indent modes.
 *
 * The input-only model predicts widths, Inter-reference line distances and
 * native spacing ratios. The driver server-renders actual Radix/MUI components
 * and semantic Base UI/shadcn text, then reads browser layout at every resize.
 * Inline baseline markers expose reference distances; no production layout
 * helper supplies expectations. All queries and native Emotion styles are
 * present before the first layout, without client typography execution.
 * Source-evidence regimes in native Radix/MUI and semantic Base UI keep four
 * real400/700 assets loaded
 * while varying compiler metadata independently. Source roles swap and return
 * across queries. Exact supplied faces retain sizing; missing faces require only
 * finite positive fallback, unchanged geometry and visibly unverified provenance.
 * Original Arial/system rendering, finite16/18px recipes, two vertical profiles, density
 * 1/1.25 and ordinary/zero/positive native end margins. Native-input observers,
 * font-load transitions, portals outside containers and arbitrary CSS are not
 * claimed by this CSS relationship receiver.
 */
import { pinnedFirefoxPath } from "./browser-launch"
import { normalizationEvidenceMatches } from "./normalization-evidence-check"
import { renderToString } from "react-dom/server"
import { createRequire } from "node:module"
import fs from "node:fs"
import { createHash, randomUUID } from "node:crypto"
import { fileURLToPath } from "node:url"
import path from "node:path"
import { beforeAll, afterAll, expect, inject } from "vitest"
import { chromium, firefox, webkit, type Browser } from "playwright"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import { advancePolicyFor } from "./source-text-observation"
import { physical as appearancePhysical } from "./apparent-size-model"
import { literalSize } from "./font-size-grid-model"
import { faceFromAnchor, normalInEveryEngine } from "./line-box-models"
import { Typography, verticalProfiles, bodySize } from "../src/typography"
import { createRadixThemeOptions } from "../src/typography/radix"
import { createBaseUIThemeOptions } from "../src/typography/base-ui"
import { createShadcnThemeOptions } from "../src/typography/shadcn"
import { createMuiThemeOptions } from "../src/typography/mui"
import * as R from "@radix-ui/themes"
import {
  ThemeProvider,
  createTheme,
  Typography as MText,
  Stack,
  Button as MButton,
  TextField as MTextField,
} from "@mui/material"
const require = createRequire(
  new URL(`../example/package.json`, import.meta.url)
)
const radixCSS = fs.readFileSync(
  require.resolve(`@radix-ui/themes/styles.css`),
  `utf8`
)
let browser: Browser
let tailwindCSS = ``
beforeAll(async () => {
  const { compile } = require(`tailwindcss`)
  const compiler = await compile(
    `@import "tailwindcss/theme.css"; @import "tailwindcss/utilities.css";`,
    {
      loadStylesheet: async (id: string) => {
        const file = require.resolve(id)
        return {
          path: file,
          base: file.slice(0, file.lastIndexOf(`/`)),
          content: fs.readFileSync(file, `utf8`),
        }
      },
    }
  )
  tailwindCSS = compiler.build([`text-sm`, `gap-4`, `h-9`])
  const b = (process.env.ORACLE_BROWSER ?? `chromium`) as
    | `chromium`
    | `firefox`
    | `webkit`
  browser = await { chromium, firefox, webkit }[b].launch({
    headless: true,
    ...(b === `chromium`
      ? {
          executablePath:
            process.env.CHROME_PATH ||
            `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`,
        }
      : b === `firefox`
        ? {
            executablePath: pinnedFirefoxPath(),
          }
        : {}),
  })
})
afterAll(async () => browser?.close())
type H = {
  host: `radix` | `mui` | `base-ui` | `shadcn`
  container: boolean
  indent: boolean
  override: `omitted` | `zero` | `positive`
  extended: boolean
  switchMode?: boolean
  sources?: `all` | `none` | `regular` | `bold` | `body` | `heading`
}
const cases: H[] = ([`radix`, `mui`, `base-ui`, `shadcn`] as const).flatMap(
  (host) =>
    [false, true].flatMap((container) =>
      [false, true].flatMap((indent) =>
        ([`omitted`, `zero`, `positive`] as const).map((override, i) => ({
          host,
          container,
          indent,
          override,
          extended: i % 2 === 1,
        }))
      )
    )
)
cases.push(...cases.map((h) => ({ ...h, switchMode: true })))
// Keep all original histories in place; append metadata/source boundaries.
// Core receivers need exact faces too: literal fallback sizes do not consume
// local normalization reference data and cannot witness its loss.
for (const host of [`mui`, `radix`, `base-ui`] as const)
  for (const sources of [
    `all`,
    `none`,
    `regular`,
    `bold`,
    `body`,
    `heading`,
  ] as const)
    for (const container of [false, true])
      cases.push({
        host,
        container,
        indent: false,
        override: `omitted`,
        extended: false,
        sources,
      })
const widths = [599, 600, 601, 899, 900, 901, 599]
const sourceFamilies = [`work-sans`, `source-serif-4`]
const supplied = (h: H) =>
  codeAnchors.filter(
    (face) =>
      h.sources === `all` ||
      (h.sources === `regular` && face.weight === 400) ||
      (h.sources === `bold` && face.weight === 700) ||
      (h.sources === `body` && face.family === sourceFamilies[0]) ||
      (h.sources === `heading` && face.family === sourceFamilies[1])
  )
const receivingFonts = codeFontSources().filter(
  (face) =>
    sourceFamilies.includes(face.family) &&
    [400, 700].includes(face.weight) &&
    face.style === `normal`
)
const fontCSS = receivingFonts
  .map(
    (face) =>
      `@font-face{font-family:"${face.family}";font-weight:${face.weight};font-style:normal;src:url(data:font/woff2;base64,${face.base64}) format("woff2")}`
  )
  .join(`\n`)

function compile(h: H) {
  const config = {
    bodyFontFamily: [h.sources ? sourceFamilies[0] : `Arial`],
    headerFontFamily: [h.sources ? sourceFamilies[1] : `Arial`],
    ...(h.sources ? { bodyWeight: 400, headerWeight: 700 } : {}),
    baseFontSize: `16px`,
    baseLineHeight: 1.5,
    headerLineHeight: 1.1,
    profile: h.extended ? verticalProfiles.extended : verticalProfiles.compact,
    paragraphSeparation: h.indent
      ? { mode: `indent`, indent: bodySize(1.5) }
      : { mode: `gap` },
    responsive: {
      ...(h.container ? { container: `article` } : {}),
      breakpoints: [
        {
          minWidth: 600,
          options: {
            baseFontSize: `18px`,
            ...(h.sources
              ? {
                  bodyFontFamily: [sourceFamilies[1]],
                  headerFontFamily: [sourceFamilies[0]],
                  bodyWeight: 700,
                  headerWeight: 400,
                }
              : {}),
            ...(h.switchMode
              ? {
                  paragraphSeparation: !h.indent
                    ? { mode: `indent`, indent: bodySize(1.5) }
                    : { mode: `gap` },
                }
              : {}),
          },
        },
        {
          minWidth: 900,
          options: {
            scaleRatio: 1.5,
            ...(h.sources
              ? {
                  bodyFontFamily: [sourceFamilies[0]],
                  headerFontFamily: [sourceFamilies[1]],
                  bodyWeight: 400,
                  headerWeight: 700,
                }
              : {}),
            ...(h.switchMode
              ? {
                  paragraphSeparation: h.indent
                    ? { mode: `indent`, indent: bodySize(1.5) }
                    : { mode: `gap` },
                }
              : {}),
          },
        },
      ],
    },
  }
  const theme = new Typography(
      config as never,
      h.sources ? { fonts: supplied(h) } : undefined
    ),
    opts = { className: `recipe`, density: h.extended ? 1.25 : 1 }
  const packet =
    h.host === `radix`
      ? createRadixThemeOptions(theme, opts)
      : h.host === `mui`
        ? createMuiThemeOptions(theme, opts)
        : h.host === `base-ui`
          ? createBaseUIThemeOptions(theme, opts)
          : createShadcnThemeOptions(theme, opts)
  if (packet.status !== `ready`) throw Error(`missing reference`)
  const mark = (id: string) => (
    <span
      data-baseline={id}
      style={{
        display: `inline-block`,
        width: 0,
        height: 0,
        fontSize: 0,
        lineHeight: 0,
        verticalAlign: `baseline`,
      }}
    />
  )
  const p = (id: string, explicit = false) =>
    h.host === `radix` ? (
      <R.Text
        as="p"
        size="3"
        mb={
          explicit && h.override !== `omitted`
            ? h.override === `zero`
              ? `0`
              : `2`
            : undefined
        }
        data-p={id}
      >
        {mark(id)}Quiet letters
      </R.Text>
    ) : h.host === `mui` ? (
      <MText
        component="p"
        variant="body1"
        sx={
          explicit && h.override !== `omitted`
            ? { mb: h.override === `zero` ? 0 : 1 }
            : undefined
        }
        data-p={id}
      >
        {mark(id)}Quiet letters
      </MText>
    ) : (
      <p data-p={id}>{mark(id)}Quiet letters</p>
    )
  const heading =
    h.host === `radix` ? (
      <R.Heading as="h1" size="7" data-heading>
        {mark(`heading`)}Heading
      </R.Heading>
    ) : h.host === `mui` ? (
      <MText component="h1" variant="h1" data-heading>
        {mark(`heading`)}Heading
      </MText>
    ) : (
      <h1 data-heading>{mark(`heading`)}Heading</h1>
    )
  const stack =
    h.host === `radix` ? (
      <R.Flex direction="column" gap="4" data-stack>
        <span>A</span>
        <span>B</span>
      </R.Flex>
    ) : h.host === `mui` ? (
      <Stack spacing={2} data-stack>
        <span>A</span>
        <span>B</span>
      </Stack>
    ) : (
      <div
        className={h.host === `shadcn` ? `gap-4` : undefined}
        data-stack
        style={{
          display: `flex`,
          flexDirection: `column`,
          ...(h.host === `shadcn` ? {} : { gap: `var(--type-space-4)` }),
        }}
      >
        <span>A</span>
        <span>B</span>
      </div>
    )
  const content = (
    <>
      <article className="type-prose">
        {p(`first`, true)}
        {p(`second`)}
        {heading}
        {p(`after`)}
        {p(`continuing`)}
        <ul>
          <li>
            {p(`list-first`)}
            {p(`list-next`)}
          </li>
        </ul>
      </article>
      {stack}
      {h.host === `shadcn` && (
        <>
          <span data-utility className="text-sm">
            Utility
          </span>
          <div data-native-frame className="h-9" />
          <h2 data-slot="dialog-title" data-utility-title>
            Title
          </h2>
        </>
      )}
      {h.host === `mui` && (
        <>
          <MButton size="small" data-small-button>
            Go
          </MButton>
          <MTextField variant="outlined" />
        </>
      )}
    </>
  )
  const root =
    h.host === `radix` ? (
      <R.Theme {...packet.rootProps}>{content}</R.Theme>
    ) : h.host === `mui` ? (
      <ThemeProvider
        theme={createTheme(
          (
            packet as ReturnType<typeof createMuiThemeOptions> & {
              status: `ready`
            }
          ).options as never
        )}
      >
        <section {...packet.rootProps}>{content}</section>
      </ThemeProvider>
    ) : (
      <section {...packet.rootProps}>{content}</section>
    )
  // Emotion's standard critical-style extraction keeps inert style elements
  // out of prose adjacency. No content element is removed or rearranged.
  const styles: string[] = []
  const html = renderToString(
    <div
      id="container"
      style={{
        containerType: `inline-size`,
        containerName: `article`,
        width: 599,
      }}
    >
      {root}
    </div>
  ).replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, (style) => {
    styles.push(style)
    return ``
  })
  return {
    css: packet.css,
    html,
    styles: styles.join(`\n`),
    normalization: h.sources
      ? widths.map((width) => theme.atWidth(width).normalizationStatus)
      : undefined,
  }
}
async function receive(h: H, compiled: (value: unknown) => void) {
  const page = await browser.newPage({
      viewport: { width: h.container ? 1200 : 599, height: 1000 },
      javaScriptEnabled: false,
    }),
    errors: string[] = [],
    phases: unknown[] = []
  let compiling = true,
    compileError: string | null = null
  try {
    const r = compile(h)
    compiling = false
    compiled({
      ok: true,
      assets: h.sources
        ? receivingFonts.map((face) => ({
            family: face.family,
            weight: face.weight,
            style: face.style,
            resource:
              `sha256:` +
              createHash(`sha256`)
                .update(Buffer.from(face.base64, `base64`))
                .digest(`hex`),
          }))
        : [],
    })
    await page.setContent(
      `<!doctype html><html lang="en"><style>${h.sources ? fontCSS : ``}\n${radixCSS}\n${h.host === `shadcn` ? tailwindCSS : ``}\nbody{margin:0}\n${r.css}</style>${r.styles}${r.html}`
    )
    if (h.sources) {
      // With javaScriptEnabled:false, Firefox never settles a promise returned
      // from page.evaluate (even `async () => 1` hangs), and FontFace.load()
      // on a face no layout uses stays unloaded. So the four assets are
      // loaded by layout instead: a hidden, out-of-flow probe uses each face,
      // then is removed. Every engine then reaches the same loaded set, and the
      // wait is a polled predicate with a finite timeout rather than a promise.
      await page.evaluate((families) => {
        const probe = document.createElement(`div`)
        probe.setAttribute(`data-font-preload`, ``)
        probe.setAttribute(`aria-hidden`, `true`)
        probe.style.cssText = `position:absolute;visibility:hidden;left:-9999px;top:0;width:1px;height:1px;overflow:hidden`
        for (const family of families)
          for (const weight of [400, 700]) {
            const span = document.createElement(`span`)
            span.style.fontFamily = `"${family}"`
            span.style.fontWeight = String(weight)
            span.textContent = `x`
            probe.appendChild(span)
          }
        document.body.appendChild(probe)
        // Start font requests now: a synchronous layout is what asks for them,
        // rather than a later refresh tick that a busy or background page may lack.
        void probe.getBoundingClientRect()
      }, sourceFamilies)
      await page
        .waitForFunction(
          (families) =>
            [...document.fonts]
              .filter((face) =>
                families.includes(face.family.replaceAll(`"`, ``))
              )
              .every((face) => face.status === `loaded`),
          sourceFamilies,
          { polling: 50, timeout: 30000 }
        )
        .catch(async (error: Error) => {
          const statuses = await page.evaluate(() =>
            [...document.fonts].map(
              (face) => `${face.family}/${face.weight}:${face.status}`
            )
          )
          throw Error(`${error.message} face statuses: ${statuses.join(`, `)}`)
        })
      await page.evaluate(() =>
        document.querySelector(`[data-font-preload]`)?.remove()
      )
    }
    for (const [phase, width] of widths.entries()) {
      if (h.container)
        await page
          .locator(`#container`)
          .evaluate(
            (e, w) => ((e as HTMLElement).style.width = `${w}px`),
            width
          )
      else await page.setViewportSize({ width, height: 1000 })
      const geometry = await page.evaluate(() => {
        const style = (s: string) =>
          getComputedStyle(document.querySelector(s)!)
        const baseline = (id: string) =>
          document
            .querySelector(`[data-baseline="${id}"]`)!
            .getBoundingClientRect().top
        const glyphSelectors = [
          `[data-p="first"]`,
          `[data-heading]`,
          ...(document.querySelector(`[data-small-button]`)
            ? [`[data-small-button]`]
            : []),
        ]
        const sourceRun = (selector: string) => {
          const walker = document.createTreeWalker(
            document.querySelector(selector)!,
            NodeFilter.SHOW_TEXT
          )
          while (walker.nextNode())
            if (walker.currentNode.textContent?.trim())
              return walker.currentNode as Text
          throw Error(`Missing source text run ${selector}`)
        }
        const stack = document.querySelector(`[data-stack]`)!,
          ss = getComputedStyle(stack)
        const actualGap =
          ss.rowGap === `normal`
            ? stack.children[1].getBoundingClientRect().top -
              stack.children[0].getBoundingClientRect().bottom
            : parseFloat(ss.rowGap)
        return {
          body: parseFloat(style(`[data-p="first"]`).fontSize),
          bodyFamily: style(`[data-p="first"]`)
            .fontFamily.split(`,`)[0]
            .replaceAll(`"`, ``)
            .trim(),
          headingFamily: style(`[data-heading]`)
            .fontFamily.split(`,`)[0]
            .replaceAll(`"`, ``)
            .trim(),
          bodyWeight: Number(style(`[data-p="first"]`).fontWeight),
          headingWeight: Number(style(`[data-heading]`).fontWeight),
          sourceContexts: glyphSelectors.map((selector) => {
            const s = getComputedStyle(sourceRun(selector).parentElement!)
            return {
              tracking:
                s.letterSpacing === `normal` ? 0 : parseFloat(s.letterSpacing),
              kerning: s.fontKerning,
              family: s.fontFamily.split(`,`)[0].replaceAll(`"`, ``).trim(),
              weight: Number(s.fontWeight),
              style: s.fontStyle,
              textTransform: s.textTransform,
            }
          }),
          sourceWidths: glyphSelectors.map((selector) => {
            const range = document.createRange()
            range.selectNodeContents(sourceRun(selector))
            return range.getBoundingClientRect().width
          }),
          loadedSources: [...document.fonts]
            .filter((face) => face.status === `loaded`)
            .map((face) => ({
              family: face.family.replaceAll(`"`, ``),
              weight: Number(face.weight),
              style: face.style,
            })),
          heading: parseFloat(style(`[data-heading]`).fontSize),
          line: parseFloat(style(`[data-p="first"]`).lineHeight),
          headingLine: parseFloat(style(`[data-heading]`).lineHeight),
          gap: actualGap,
          pair: baseline(`second`) - baseline(`first`),
          after: baseline(`continuing`) - baseline(`after`),
          structural: baseline(`after`) - baseline(`heading`),
          nestedList: baseline(`list-next`) - baseline(`list-first`),
          utilityFont: document.querySelector(`[data-utility]`)
            ? parseFloat(style(`[data-utility]`).fontSize)
            : 0,
          utilityReference: document.querySelector(`[data-utility]`)
            ? parseFloat(
                style(`[data-utility]`).getPropertyValue(
                  `--type-reference-size`
                )
              )
            : 0,
          utilityLine: document.querySelector(`[data-utility]`)
            ? parseFloat(style(`[data-utility]`).lineHeight)
            : 0,
          utilityTitle: document.querySelector(`[data-utility-title]`)
            ? parseFloat(style(`[data-utility-title]`).fontSize)
            : 0,
          nativeFrame:
            document
              .querySelector(`[data-native-frame]`)
              ?.getBoundingClientRect().height ?? 0,
          nativeInput: document.querySelector(`.MuiInputBase-input`)
            ? parseFloat(style(`.MuiInputBase-input`).height)
            : 0,
          smallButton: document.querySelector(`[data-small-button]`)
            ? parseFloat(style(`[data-small-button]`).fontSize)
            : 0,
          indents: [`first`, `second`, `after`, `continuing`].map((id) =>
            parseFloat(style(`[data-p="${id}"]`).textIndent)
          ),
          paragraphGap: parseFloat(
            style(`.recipe`).getPropertyValue(`--type-paragraph-gap`)
          ),
          paragraphIndent: parseFloat(
            style(`.recipe`).getPropertyValue(`--type-paragraph-indent`)
          ),
        }
      })
      phases.push({ ...geometry, normalization: r.normalization?.[phase] })
    }
  } catch (e) {
    if (compiling) {
      compileError = String(e)
      compiled({ ok: false, error: compileError })
    } else errors.push(String(e))
  } finally {
    try {
      await page.close()
    } catch (e) {
      errors.push(`cleanup:${e}`)
    }
  }
  return { errors, phases, compileError }
}
type Result = Awaited<ReturnType<typeof receive>>
for (const law of [
  `native responsive relationships`,
  `paragraph separation`,
] as const)
  oracleProperty({
    id: `recipes-${law.replaceAll(` `, `-`)}`,
    owns: [
      `src/typography/typography.ts#Typography.toString`,
      `src/typography/prose-styles.ts`,
      `src/typography/paragraphs.ts`,
      `src/typography/mui.ts#createMuiThemeOptions`,
      `src/typography/mui-role-invariants.ts`,
      `src/typography/shadcn.ts#createShadcnThemeOptions`,
    ],
    law: {
      statement:
        law === `paragraph separation`
          ? `For every tested host, indent removes only the implicit continuing-paragraph gap and indents only continuations, while structural gaps, protective offsets and explicit native margins remain.`
          : `For every tested host and width, SSR CSS selects cumulative role, leading and native gap geometry at inclusive viewport/named-container boundaries without client typography code.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: approved responsive/paragraph recipes; general integration laws apply identically across hosts. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-22/23: exact face measurements supply normalization; missing evidence stays unverified with finite fallback, and appearance follows the adopted5:3score without changing authored leading or geometry.`,
      limits: `Finite native Radix/MUI and semantic BaseUI/shadcn SSR receivers, Arial16/18px plus four measured WorkSans/SourceSerif faces, full/none/regular/bold/body/heading compiler evidence, widths599/600/601/899/900/901 and two profiles; native-input observers, cross-OS/font fallback and out-of-container portals separate.`,
    },
    histories: {
      enumerated: cases,
      states: [
        `radix`,
        `mui`,
        `base-ui`,
        `shadcn`,
        `viewport`,
        `container`,
        `indent`,
        `gap`,
        `omitted`,
        `zero`,
        `positive`,
        `compact`,
        `extended`,
        ...[`all`, `none`, `regular`, `bold`, `body`, `heading`].map(
          (source) => `sources-${source}`
        ),
        ...[`mui`, `radix`, `base-ui`].flatMap((host) =>
          [`all`, `none`, `regular`, `bold`, `body`, `heading`].flatMap(
            (source) =>
              [`viewport`, `container`].map(
                (axis) => `${host}/sources-${source}/${axis}`
              )
          )
        ),
      ],
    },
    reached: (h) => [
      h.host,
      h.container ? `container` : `viewport`,
      h.indent ? `indent` : `gap`,
      h.override,
      h.extended ? `extended` : `compact`,
      ...(h.sources
        ? [
            `sources-${h.sources}`,
            `${h.host}/sources-${h.sources}/${h.container ? `container` : `viewport`}`,
          ]
        : []),
    ],
    model: (h) =>
      widths.map((width) => {
        const indent =
          h.switchMode && width >= 600 && width < 900 ? !h.indent : h.indent
        const body = width >= 600 ? 18 : 16,
          heading = body * (width >= 900 ? 1.5 : 2),
          line = body * 1.5,
          headingLine = heading * 1.1,
          density = h.extended ? 1.25 : 1,
          defaultGap = indent ? 0 : body,
          explicit =
            (h.host === `radix` || h.host === `mui`) && h.override !== `omitted`
              ? h.override === `zero`
                ? 0
                : body * 0.5 * density
              : defaultGap
        const swapped = width >= 600 && width < 900
        const family = sourceFamilies[swapped ? 1 : 0],
          headingFamily = sourceFamilies[swapped ? 0 : 1]
        const bodyWeight = swapped ? 700 : 400,
          headingWeight = swapped ? 400 : 700
        const sourceFace = (family: string, weight: number) =>
          codeAnchors.find(
            (face) =>
              face.family === family &&
              face.weight === weight &&
              face.style === `normal`
          )!
        const known = (family: string, weight: number) =>
          supplied(h).some(
            (face) =>
              face.family === family &&
              face.weight === weight &&
              face.style === `normal`
          )
        const size = (reference: number, family: string, weight: number) =>
          !h.sources
            ? reference
            : known(family, weight)
              ? appearancePhysical(reference, sourceFace(family, weight))
              : null
        return {
          body: h.sources ? null : body,
          heading: h.sources ? null : heading,
          sources: h.sources
            ? {
                family,
                headingFamily,
                bodyWeight,
                headingWeight,
                glyphEm: [
                  size(body, family, bodyWeight),
                  size(heading, headingFamily, headingWeight),
                  ...(h.host === `mui`
                    ? [size((body * 13) / 14, family, bodyWeight)]
                    : []),
                ],
                advanceProfiles: [
                  [sourceFace(family, bodyWeight), `Quiet letters`],
                  [sourceFace(headingFamily, headingWeight), `Heading`],
                  ...(h.host === `mui`
                    ? [[sourceFace(family, bodyWeight), `Go`]]
                    : []),
                ].map(([input, text]) => {
                  const face = input as (typeof codeAnchors)[number],
                    sample = text as string
                  return {
                    count: sample.length,
                    coefficients: Object.fromEntries(
                      [sample, sample.toUpperCase(), sample.toLowerCase()].map(
                        (text) => [
                          text,
                          Object.fromEntries(
                            [
                              `advances`,
                              `trackedAdvances`,
                              `unkernedAdvances`,
                              `trackedUnkernedAdvances`,
                              `trackedKeepCaltAdvances`,
                              `trackedKeepCaltUnkernedAdvances`,
                            ].map((policy) => [
                              policy,
                              face[policy as `advances`][text] /
                                face.unitsPerEm,
                            ])
                          ),
                        ]
                      )
                    ),
                    sample,
                  }
                }),
                normalization: [false, true].map((header) => {
                  const selectedFamily = header ? headingFamily : family,
                    selectedWeight = header ? headingWeight : bodyWeight
                  const faces = [selectedWeight, 700].flatMap((weight) =>
                    [`normal`, `italic`].map((style) => {
                      const face = supplied(h).find(
                        (face) =>
                          face.family === selectedFamily &&
                          face.weight === weight &&
                          face.style === style
                      )
                      return {
                        weight,
                        style,
                        status: face ? `ready` : `unverified`,
                        resource: face?.resource ?? null,
                      }
                    })
                  )
                  return {
                    role: header ? `heading` : `body`,
                    family: selectedFamily,
                    faces,
                    status: faces.every((face) => face.status === `ready`)
                      ? `ready`
                      : `unverified`,
                  }
                }),
              }
            : null,
          line,
          headingLine,
          gap: body * density,
          pair: line + explicit,
          after: line + defaultGap,
          structural:
            (headingLine - (heading * 1490) / 2048) / 2 +
            (line + (body * 1490) / 2048) / 2 +
            body,
          indents: [0, indent ? body * 1.5 : 0, 0, indent ? body * 1.5 : 0],
          nestedList: line + (indent ? 0 : body / 2),
          utilityFont: body * 0.875,
          utilityReference: body * 0.875,
          utilityLine: body * 0.875 * 1.5,
          utilityTitle: body * 1.125,
          nativeFrame: body * 2.25 * density,
          // The MUI editor's height is the input line box when the body
          // face's vertical metrics are known: max(theme line height, the
          // face's normal in every engine) (decision by Kyle Mathews,
          // 2026-12-07: input line box is max(theme line height, the face's
          // full ink height), consistent across engines); else MUI's own.
          nativeInput: (() => {
            // Each breakpoint's body face: Work Sans 400, then Source Serif 4
            // 700 from 600px, then Work Sans 400 again from 900px. Only a
            // chain whose every face is known gets the line box.
            const faceOf = (w: number) =>
              supplied(h).find((f) =>
                w >= 600 && w < 900
                  ? f.family === sourceFamilies[1] &&
                    f.weight === 700 &&
                    f.style === `normal`
                  : f.family === sourceFamilies[0] &&
                    f.weight === 400 &&
                    f.style === `normal`
              )
            const face = h.sources ? faceOf(width) : undefined
            // MUI keeps its editor height as the frame: a taller line box
            // extends into its padding (decision by Kyle Mathews, 2026-12-09:
            // a host input with a fixed editor height keeps its frame; a
            // taller line box extends into the host's padding).
            return face && [599, 600, 900].every((w) => faceOf(w))
              ? Math.min(
                  body * 1.4375,
                  Math.max(
                    line,
                    normalInEveryEngine(
                      faceFromAnchor(face),
                      appearancePhysical(literalSize(body), face)
                    )
                  )
                )
              : body * 1.4375
          })(),
          smallButton: h.sources ? null : (body * 13) / 14,
          paragraphGap: defaultGap,
          paragraphIndent: indent ? body * 1.5 : 0,
        }
      }),
    driver: async (h, observe) => {
      // Optional per-copy diagnostics preserve the registered observations.
      const directory = process.env.RECIPE_RECEIPT_DIR
      const test = directory ? expect.getState() : undefined
      const provided = (
        directory
          ? (inject as (key: string) => unknown)(`oracleGaps`)
          : undefined
      ) as
        | {
            mutant?: number | null
            units?: Record<string, { mutant?: number | null }>
          }
        | undefined
      const context = provided?.units
        ? provided.units[test?.testPath ?? ``]
        : provided
      const identity = directory
        ? {
            invocation: randomUUID(),
            copy: test?.testPath,
            test: test?.currentTestName,
            history: structuredClone(h),
            context: structuredClone(context ?? null),
            selection: context?.mutant ?? null,
          }
        : undefined
      const trace: { checkpoint: string; value: unknown }[] = []
      let source: unknown, failure: string | undefined
      if (directory) {
        const file = fileURLToPath(
          new URL(`../src/typography/mui.ts`, import.meta.url)
        )
        const query = file + `?oracle-browser-source`
        const received: unknown = (await import(/* @vite-ignore */ query))
          .default
        if (typeof received !== `string`)
          throw Error(`Missing recipe source receipt`)
        source = {
          file,
          diskSha256: createHash(`sha256`)
            .update(fs.readFileSync(file))
            .digest(`hex`),
          receivedSha256: createHash(`sha256`).update(received).digest(`hex`),
          instrumented: received.includes(`globalThis.__oracleGaps`),
        }
      }
      const record = (checkpoint: string, value: unknown) => {
        trace.push({ checkpoint, value })
        observe(checkpoint, value)
      }
      try {
        record(`layout`, await receive(h, (value) => record(`compiled`, value)))
      } catch (error) {
        failure = String(error)
        throw error
      } finally {
        if (directory && identity) {
          fs.mkdirSync(directory, { recursive: true })
          fs.writeFileSync(
            path.join(directory, `${identity.invocation}.json`),
            JSON.stringify({ identity, source, trace, failure }, null, 2) + `\n`
          )
        }
      }
    },
    check: (h, trace, m) => {
      const compilation = trace.find((entry) => entry.checkpoint === `compiled`)
        ?.value as
        | {
            ok: boolean
            error?: string
            assets: {
              family: string
              weight: number
              style: string
              resource: string
            }[]
          }
        | undefined
      const r = trace.find((entry) => entry.checkpoint === `layout`)
          ?.value as Result,
        fail = (s: string) => violation(`layout`, s, law)
      if (!compilation) throw Error(`Missing compilation receiving observation`)
      if (!compilation.ok || r?.compileError)
        return violation(
          `compiled`,
          `Native compilation failed: ${r.compileError}; cleanup diagnostics: ${JSON.stringify(r.errors)}`,
          law
        )
      if (!r || r.errors.length)
        throw Error(`SSR receiving/setup failed: ${JSON.stringify(r)}`)
      if (r.phases.length !== m.length) return fail(`missing receiving phase`)
      if (h.sources) {
        const expectedAssets = codeAnchors.filter(
          (face) =>
            sourceFamilies.includes(face.family) &&
            [400, 700].includes(face.weight) &&
            face.style === `normal`
        )
        if (
          compilation.assets.length !== expectedAssets.length ||
          expectedAssets.some(
            (expected) =>
              !compilation.assets.some(
                (actual) =>
                  actual.family === expected.family &&
                  actual.weight === expected.weight &&
                  actual.style === expected.style &&
                  actual.resource === expected.resource
              )
          )
        )
          throw Error(
            `Controlled source bytes do not match exact measurement inputs`
          )
      }
      for (let i = 0; i < m.length; i++) {
        const a = r.phases[i] as (typeof m)[number],
          keys =
            law === `paragraph separation`
              ? ([
                  `pair`,
                  `after`,
                  `structural`,
                  `paragraphGap`,
                  `paragraphIndent`,
                  `nestedList`,
                ] as const)
              : ([`body`, `heading`, `line`, `headingLine`, `gap`] as const)
        for (const key of keys)
          if (
            !Number.isFinite(a[key]) ||
            (m[i][key] !== null && Math.abs(a[key]! - m[i][key]!) > 0.2) ||
            ([`body`, `heading`].includes(key) && a[key]! <= 0)
          )
            return fail(`${i}/${key}:${a[key]} != ${m[i][key]}`)
        if (law === `native responsive relationships`)
          for (const key of h.host === `shadcn`
            ? ([
                `utilityFont`,
                `utilityReference`,
                `utilityLine`,
                `utilityTitle`,
                `nativeFrame`,
              ] as const)
            : h.host === `mui`
              ? ([`nativeInput`, `smallButton`] as const)
              : [])
            if (
              !Number.isFinite(a[key]) ||
              (m[i][key] !== null && Math.abs(a[key]! - m[i][key]!) > 0.05) ||
              a[key]! <= 0
            )
              return fail(`${i}/${key}:${a[key]} != ${m[i][key]}`)
        if (h.sources && law === `native responsive relationships`) {
          const source = m[i].sources!
          const actual = r.phases[i] as unknown as {
            bodyFamily: string
            headingFamily: string
            bodyWeight: number
            headingWeight: number
            sourceWidths: number[]
            sourceContexts: {
              tracking: number
              kerning: string
              family: string
              weight: number
              style: string
              textTransform: string
            }[]
            loadedSources: { family: string; weight: number; style: string }[]
            normalization: typeof source.normalization
          }
          if (
            actual.bodyFamily !== source.family ||
            actual.headingFamily !== source.headingFamily ||
            actual.bodyWeight !== source.bodyWeight ||
            actual.headingWeight !== source.headingWeight
          )
            return fail(`${i}/selected source role differs`)
          if (
            !normalizationEvidenceMatches(
              actual.normalization,
              source.normalization
            )
          )
            return fail(
              `${i}/source evidence differs: ${JSON.stringify(actual.normalization)}`
            )
          for (const [index, role] of source.normalization.entries()) {
            const weight = index ? source.headingWeight : source.bodyWeight
            if (
              !actual.loadedSources.some(
                (face) =>
                  face.family === role.family &&
                  face.weight === weight &&
                  face.style === `normal`
              )
            )
              throw Error(
                `Missing loaded source provider ${role.family}/${weight}`
              )
          }
          for (const [index, profile] of source.advanceProfiles.entries()) {
            const context = actual.sourceContexts[index]
            const family = index === 1 ? source.headingFamily : source.family,
              weight = index === 1 ? source.headingWeight : source.bodyWeight
            if (
              context.family !== family ||
              context.weight !== weight ||
              context.style !== `normal`
            )
              return fail(
                `${i}/upright native source differs: ${JSON.stringify(context)}`
              )
            // The engine's tracked-shaping policy (advancePolicyFor).
            const policy = advancePolicyFor(
              context.tracking,
              context.kerning,
              process.env.ORACLE_BROWSER ?? `chromium`
            )
            const sample =
              context.textTransform === `uppercase`
                ? profile.sample.toUpperCase()
                : context.textTransform === `lowercase`
                  ? profile.sample.toLowerCase()
                  : profile.sample
            const glyphEm = source.glyphEm[index]
            const expectedWidth =
              glyphEm === null
                ? null
                : glyphEm * profile.coefficients[sample][policy] +
                  context.tracking * profile.count
            const width = actual.sourceWidths[index]
            if (
              !Number.isFinite(width) ||
              width <= 0 ||
              (expectedWidth !== null && Math.abs(width - expectedWidth) > 0.15)
            )
              return fail(
                `${i}/normalized source run differs: ${JSON.stringify({ index, width, expectedWidth, context, policy })}`
              )
          }
        }
        if (
          law === `paragraph separation` &&
          a.indents.some((v, j) => Math.abs(v - m[i].indents[j]) > 0.02)
        )
          return fail(`${i}/indents:${a.indents}`)
      }
      return pass
    },
    calibrations: [
      ...(law === `native responsive relationships`
        ? [
            {
              name: `lost responsive source role`,
              law,
              history: {
                enumerated: cases.findIndex(
                  (h) => h.sources === `all` && !h.container
                ),
              },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  if (item.checkpoint !== `layout`) return item
                  const value = structuredClone(item.value) as Result
                  ;(value.phases[2] as Record<string, unknown>).bodyFamily =
                    `inter`
                  return { ...item, value }
                }),
            },
            {
              name: `known source not normalized`,
              law,
              history: {
                enumerated: cases.findIndex(
                  (h) => h.sources === `all` && !h.container
                ),
              },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  if (item.checkpoint !== `layout`) return item
                  const value = structuredClone(item.value) as Result
                  ;(
                    value.phases[2] as { sourceWidths: number[] }
                  ).sourceWidths[0] = 1
                  return { ...item, value }
                }),
            },
            {
              name: `aggregate ready hides missing source evidence`,
              law,
              history: {
                enumerated: cases.findIndex(
                  (h) => h.sources === `none` && !h.container
                ),
              },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  if (item.checkpoint !== `layout`) return item
                  const value = structuredClone(item.value) as Result
                  ;(
                    value.phases[2] as { normalization: { status: string }[] }
                  ).normalization[0].status = `ready`
                  return { ...item, value }
                }),
            },
            {
              name: `native source becomes italic`,
              law,
              history: {
                enumerated: cases.findIndex(
                  (h) => h.sources === `all` && !h.container
                ),
              },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  if (item.checkpoint !== `layout`) return item
                  const value = structuredClone(item.value) as Result
                  ;(
                    value.phases[2] as { sourceContexts: { style: string }[] }
                  ).sourceContexts[0].style = `italic`
                  return { ...item, value }
                }),
            },
            {
              name: `unmeasured face borrows provenance`,
              law,
              history: {
                enumerated: cases.findIndex(
                  (h) => h.sources === `none` && !h.container
                ),
              },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  if (item.checkpoint !== `layout`) return item
                  const value = structuredClone(item.value) as Result
                  const phase = value.phases[2] as {
                    normalization: {
                      faces: { status: string; resource: string | null }[]
                    }[]
                  }
                  phase.normalization[0].faces[0] = {
                    ...phase.normalization[0].faces[0],
                    status: `ready`,
                    resource: `wrong-face`,
                  }
                  return { ...item, value }
                }),
            },
          ]
        : []),
      {
        name: `wrong ${law}`,
        law,
        history: { enumerated: 0 },
        corrupt: (trace) =>
          trace.map((t) => {
            if (t.checkpoint !== `layout`) return t
            const v = structuredClone(t.value) as Result
            if (v.phases[0])
              (v.phases[0] as Record<string, unknown>)[
                law === `paragraph separation` ? `pair` : `gap`
              ] = 99
            return { ...t, value: v }
          }),
      },
    ],
  })
