import { createHash } from "node:crypto"
import { createRequire } from "node:module"
import type * as ReactTypes from "react"
import type * as ServerTypes from "react-dom/server"
import type * as MuiTypes from "@mui/material"
import type { Route } from "playwright"
import { Typography } from "../src/typography/typography"
import { createMuiThemeOptions } from "../src/typography/mui"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import { launchReceivingBrowser } from "./browser-launch"
import {
  createBrowserHost,
  createBrowserHistory,
  withHistoryCleanup,
  describeHistoryFailure,
  type HistoryOwner,
} from "./browser-history"
import { historySignal } from "./browser-test-scope"
import { paths, widths, type History } from "./responsive-code-model"
import { standardsDocument } from "./standards-document"
const require = createRequire(
  new URL(`../example/package.json`, import.meta.url)
)
const R: typeof ReactTypes = require(`react`)
const M: typeof MuiTypes = require(`@mui/material`)
const { renderToString }: typeof ServerTypes = require(`react-dom/server`)
const e = R.createElement
const Text = M.Typography as ReactTypes.ComponentType<
  MuiTypes.TypographyProps<`div`>
>
const hash = (value: string | Uint8Array) =>
  createHash(`sha256`).update(value).digest(`hex`)
const host = createBrowserHost(() => launchReceivingBrowser(`chromium`))
const histories = createBrowserHistory(async (owner: HistoryOwner) => {
  const browser = await host.get()
  owner.check()
  return owner.own(
    await browser.newPage({ viewport: { width: 1100, height: 1500 } })
  )
})
export interface Frame {
  width: number
  viewport: number
  container: number
  unrelated: number
  sources: { role: string; family: string; weight: number }[]
  samples: {
    path: string[]
    sourceRole: string
    id: string
    advance: number
    family: string
    weight: number
    style: string
    adjust: string
    tracking: string
    kerning: string
    features: string
    variations: string
    ligatures: string
    wordSpacing: string
    stretch: string
    optical: string
    rendering: string
    transform: string
  }[]
  lines: { role: string; distance: number }[]
}
export type Outcome =
  | { kind: `product-error`; stage: string; error: string }
  | {
      kind: `received`
      frames: Frame[]
      styles: { id: string; sha256: string }[]
      fonts: {
        family: string
        weight: number
        style: string
        sha256: string
        status: string
        attached: boolean
      }[]
    }
function call<T>(
  stage: string,
  action: () => T
): { ok: true; value: T } | { ok: false; result: Outcome } {
  try {
    return { ok: true, value: action() }
  } catch (error) {
    return {
      ok: false,
      result: {
        kind: `product-error`,
        stage,
        error: describeHistoryFailure(error),
      },
    }
  }
}
function prepare(h: History) {
  const families = h.reverse
    ? [`literata`, `josefin-sans`]
    : [`josefin-sans`, `literata`]
  const built = call(
    `Typography`,
    () =>
      new Typography(
        {
          bodyFontFamily: [families[0]],
          headerFontFamily: [families[1]],
          codeFontFamily: [h.code],
          baseFontSize: `16px`,
          baseLineHeight: 1.45,
          headerLineHeight: 1.1,
          scaleRatio: 2,
          bodyWeight: 400,
          headerWeight: 700,
          boldWeight: 700,
          responsive: {
            ...(h.axis === `container` ? { container: `article` } : {}),
            breakpoints: [
              {
                minWidth: 600,
                options: {
                  baseFontSize: `18px`,
                  bodyFontFamily: [families[1]],
                  headerFontFamily: [families[0]],
                  bodyWeight: 700,
                  headerWeight: 400,
                },
              },
              {
                minWidth: 900,
                options: {
                  scaleRatio: 1.5,
                  bodyWeight: 400,
                  headerWeight: 700,
                },
              },
            ],
          },
        },
        { fonts: codeAnchors }
      )
  )
  if (!built.ok) return { outcome: built.result }
  const adapted = call(`createMuiThemeOptions`, () =>
    createMuiThemeOptions(built.value, { className: `native-code` })
  )
  if (!adapted.ok) return { outcome: adapted.result }
  const packet = adapted.value
  if (packet.status !== `ready`)
    return {
      outcome: {
        kind: `product-error`,
        stage: `reference readiness`,
        error: JSON.stringify(packet),
      } as Outcome,
    }
  const content = () =>
    ([`body`, `heading`] as const).flatMap((role) => {
      const nativeProps = {
        variant: role === `body` ? `body1` : `h1`,
        component: `div`,
        "data-native-source": role,
      } as const
      const line = (position: string) =>
        e(
          `span`,
          { "data-line": role + `-` + position, key: position },
          `Agypqj`
        )
      return [
        e(
          Text,
          { ...nativeProps, key: role + `-line` },
          line(`first`),
          e(`code`, { key: `inline-first` }, ` x`),
          e(`br`, { key: `br` }),
          line(`last`),
          e(`code`, { key: `inline-last` }, ` x`)
        ),
        ...paths(h).map((path) => {
          let child: ReactTypes.ReactNode = e(
            `span`,
            { "data-code-sample": role + `-` + path.name },
            `Agypqj`
          )
          for (let i = path.tags.length - 1; i >= 0; i--)
            child = e(path.tags[i], null, child)
          return e(Text, { ...nativeProps, key: role + `-` + path.name }, child)
        }),
      ]
    })
  const render = (theme: ReturnType<typeof M.createTheme>) =>
    renderToString(
      e(
        M.ThemeProvider,
        { theme },
        e(
          `main`,
          packet.rootProps,
          e(`article`, { className: `type-prose` }, ...content())
        )
      )
    )
  let html: string
  try {
    html = render(M.createTheme(packet.options as never))
  } catch (primary) {
    // A working stock host is required before adapted native rejection is
    // product data. The same fixed source fixture supplies that control.
    try {
      render(M.createTheme())
    } catch (control) {
      throw new AggregateError(
        [primary, control],
        `Responsive code native host failed stock control`,
        { cause: control }
      )
    }
    return {
      outcome: {
        kind: `product-error`,
        stage: `native options consumption`,
        error: describeHistoryFailure(primary),
      } as Outcome,
    }
  }
  const nativeStyles: string[] = []
  html = html.replace(
    /<style\b[^>]*>([\s\S]*?)<\/style>/g,
    (_tag, css: string) => {
      nativeStyles.push(css)
      return ``
    }
  )
  const styles = [
    { id: `packet`, css: packet.css },
    { id: `native`, css: nativeStyles.join(`\n`) },
  ]
  return {
    styles,
    html:
      `<!doctype html><html lang="en"><meta charset="utf-8"><style>html,body{margin:0}#article{container:article / inline-size;width:599px}#other{container:unrelated / inline-size;width:321px}.native-code{font-synthesis:none}[data-code-sample],[data-line]{font-kerning:normal;font-feature-settings:normal;font-variation-settings:normal;font-variant-ligatures:normal;letter-spacing:normal;word-spacing:normal;white-space:nowrap;font-stretch:normal;font-optical-sizing:none;text-rendering:auto;text-transform:none}</style>` +
      styles.map((s) => `<style data-code-style="${s.id}"></style>`).join(``) +
      `<section id="article"><div id="other">${html}</div></section>`,
  }
}
export async function receiveResponsiveCode(h: History): Promise<Outcome> {
  const sources = codeFontSources()
    .filter(
      (s) =>
        [`josefin-sans`, `literata`, h.code].includes(s.family) &&
        [400, 700].includes(s.weight)
    )
    .map((s) => ({ ...s, sha256: hash(Buffer.from(s.base64, `base64`)) }))
  const required = [`josefin-sans`, `literata`, h.code].flatMap((family) =>
    [400, 700].flatMap((weight) =>
      [`normal`, `italic`].map((style) => ({ family, weight, style }))
    )
  )
  for (const face of required) {
    const matches = sources.filter(
      (s) =>
        s.family === face.family &&
        s.weight === face.weight &&
        s.style === face.style
    )
    const evidence = codeAnchors.filter(
      (a) =>
        a.family === face.family &&
        a.weight === face.weight &&
        a.style === face.style
    )
    if (
      matches.length !== 1 ||
      evidence.length !== 1 ||
      evidence[0].synthesis !== `none` ||
      evidence[0].resource !== `sha256:` + matches[0].sha256
    )
      throw Error(
        `Missing or ambiguous exact real font input ${face.family}/${face.weight}/${face.style}`
      )
  }
  const prepared = prepare(h)
  if (prepared.outcome) return prepared.outcome
  return histories.run(historySignal(), async (page, check) => {
    const errors: string[] = []
    const onError = (error: Error) => errors.push(String(error))
    page.on(`pageerror`, onError)
    const frames: Frame[] = []
    const url = `http://127.0.0.1/responsive-code`
    const serve = (route: Route) =>
      route.fulfill({
        contentType: `text/html`,
        body: standardsDocument(prepared.html!),
      })
    return withHistoryCleanup(
      async () => {
        try {
          await page.route(url, serve)
          await page.goto(url)
          const receipt = await page.evaluate(
            async ({ sources, styles }) => {
              const digest = async (bytes: Uint8Array) =>
                [
                  ...new Uint8Array(
                    await crypto.subtle.digest(`SHA-256`, bytes as BufferSource)
                  ),
                ]
                  .map((n) => n.toString(16).padStart(2, `0`))
                  .join(``)
              const styleReceipt = []
              for (const style of styles) {
                const node = document.querySelector<HTMLStyleElement>(
                  `[data-code-style="${style.id}"]`
                )
                if (!node)
                  throw Error(`Missing responsive code stylesheet receiver`)
                node.textContent = style.css
                styleReceipt.push({
                  id: style.id,
                  sha256: await digest(
                    new TextEncoder().encode(node.textContent)
                  ),
                })
              }
              const fonts = []
              for (const s of sources) {
                const bytes = Uint8Array.from(atob(s.base64), (c) =>
                  c.charCodeAt(0)
                )
                const sha256 = await digest(bytes)
                if (sha256 !== s.sha256)
                  throw Error(`Responsive code font transfer mismatch`)
                const face = await new FontFace(s.family, bytes, {
                  weight: String(s.weight),
                  style: s.style,
                }).load()
                document.fonts.add(face)
                fonts.push({
                  family: face.family.replaceAll(`"`, ``).toLowerCase(),
                  weight: Number(face.weight),
                  style: face.style,
                  sha256,
                  status: face.status,
                  attached: document.fonts.has(face),
                })
              }
              await document.fonts.ready
              return { styles: styleReceipt, fonts }
            },
            { sources, styles: prepared.styles! }
          )
          if (
            receipt.styles.length !== prepared.styles!.length ||
            receipt.styles.some(
              (s, i) =>
                s.id !== prepared.styles![i].id ||
                s.sha256 !== hash(prepared.styles![i].css)
            ) ||
            receipt.fonts.length !== sources.length ||
            receipt.fonts.some(
              (f, i) =>
                f.status !== `loaded` ||
                !f.attached ||
                f.family !== sources[i].family ||
                f.weight !== sources[i].weight ||
                f.style !== sources[i].style ||
                f.sha256 !== sources[i].sha256
            )
          )
            throw Error(`Responsive code receiving identity mismatch`)
          await page.evaluate(() => {
            const nodes = [...document.querySelectorAll(`[data-code-sample]`)]
            for (const [i, node] of nodes.entries())
              node.setAttribute(`data-retained-node`, String(i))
            ;(
              globalThis as typeof globalThis & {
                __responsiveCodeNodes?: Element[]
              }
            ).__responsiveCodeNodes = nodes
          })
          for (const width of widths) {
            await page.setViewportSize({
              width: h.axis === `viewport` ? width : 1100,
              height: 1500,
            })
            await page.evaluate(
              ({ width, axis }) => {
                document.querySelector<HTMLElement>(`#article`)!.style.width =
                  (axis === `container` ? width : 777) + `px`
              },
              { width, axis: h.axis }
            )
            frames.push(
              await page.evaluate((width) => {
                const article = document.querySelector(`#article`)!,
                  other = document.querySelector(`#other`)!
                const nodes = [
                  ...document.querySelectorAll<HTMLElement>(
                    `[data-code-sample]`
                  ),
                ]
                const retained = (
                  globalThis as typeof globalThis & {
                    __responsiveCodeNodes?: Element[]
                  }
                ).__responsiveCodeNodes!
                if (
                  nodes.length !== retained.length ||
                  nodes.some((node, i) => node !== retained[i])
                )
                  throw Error(`Responsive code fixture remounted`)
                return {
                  width,
                  viewport: innerWidth,
                  container: article.getBoundingClientRect().width,
                  unrelated: other.getBoundingClientRect().width,
                  sources: [`body`, `heading`].map((role) => {
                    const style = getComputedStyle(
                      document.querySelector(`[data-line="${role}-first"]`)!
                    )
                    return {
                      role,
                      family: style.fontFamily
                        .split(`,`)[0]
                        .replaceAll(`"`, ``)
                        .trim()
                        .toLowerCase(),
                      weight: Number(style.fontWeight),
                    }
                  }),
                  samples: nodes.map((node) => {
                    const path: string[] = []
                    let source = node.parentElement
                    while (
                      source &&
                      !source.hasAttribute(`data-native-source`)
                    ) {
                      path.unshift(source.tagName.toLowerCase())
                      source = source.parentElement
                    }
                    if (
                      !source ||
                      !source.closest(`#other`) ||
                      !source.closest(`#article`)
                    )
                      throw Error(
                        `Missing responsive code authored source/container ancestry`
                      )
                    const style = getComputedStyle(node),
                      range = document.createRange()
                    range.selectNodeContents(node)
                    return {
                      id: node.dataset.codeSample!,
                      path,
                      sourceRole: source.getAttribute(`data-native-source`)!,
                      advance: range.getBoundingClientRect().width,
                      family: style.fontFamily
                        .split(`,`)[0]
                        .replaceAll(`"`, ``)
                        .trim()
                        .toLowerCase(),
                      weight: Number(style.fontWeight),
                      style: style.fontStyle,
                      adjust: style.fontSizeAdjust,
                      tracking: style.letterSpacing,
                      kerning: style.fontKerning,
                      features: style.fontFeatureSettings,
                      variations: style.fontVariationSettings,
                      ligatures: style.fontVariantLigatures,
                      wordSpacing: style.wordSpacing,
                      stretch: style.fontStretch,
                      optical: style.fontOpticalSizing,
                      rendering: style.textRendering,
                      transform: style.textTransform,
                    }
                  }),
                  lines: [`body`, `heading`].map((role) => ({
                    role,
                    distance:
                      document
                        .querySelector(`[data-line="${role}-last"]`)!
                        .getBoundingClientRect().top -
                      document
                        .querySelector(`[data-line="${role}-first"]`)!
                        .getBoundingClientRect().top,
                  })),
                }
              }, width)
            )
            const frame = frames[frames.length - 1]
            if (
              frame.viewport !== (h.axis === `viewport` ? width : 1100) ||
              Math.abs(
                frame.container - (h.axis === `container` ? width : 777)
              ) > 0.01 ||
              Math.abs(frame.unrelated - 321) > 0.01
            )
              throw Error(`Responsive code width premise was not delivered`)
            const expectedPaths = [`body`, `heading`].flatMap((role) =>
              paths(h).map((path) => ({
                id: role + `-` + path.name,
                role,
                tags: path.tags,
              }))
            )
            if (
              frame.samples.length !== expectedPaths.length ||
              frame.samples.some((sample) => {
                const expected = expectedPaths.find((p) => p.id === sample.id)
                return (
                  !expected ||
                  sample.sourceRole !== expected.role ||
                  JSON.stringify(sample.path) !== JSON.stringify(expected.tags)
                )
              })
            )
              throw Error(`Responsive code authored path was not delivered`)
            check()
          }
          if (errors.length)
            throw Error(
              `Unexpected responsive code page errors: ` + errors.join(`; `)
            )
          return { kind: `received`, frames, ...receipt }
        } catch (cause) {
          throw Object.assign(
            new Error(
              `Responsive code receiving failed: ` +
                describeHistoryFailure(cause),
              { cause }
            ),
            { partialFrames: frames, pageErrors: errors }
          )
        }
      },
      async () => {
        page.off(`pageerror`, onError)
        await withHistoryCleanup(
          () => page.unroute(url, serve),
          () => page.goto(`about:blank`).then(() => undefined)
        )
      }
    )
  })
}
export async function closeResponsiveCodeReceiver() {
  await withHistoryCleanup(
    () => histories.close(),
    () => host.close()
  )
}
