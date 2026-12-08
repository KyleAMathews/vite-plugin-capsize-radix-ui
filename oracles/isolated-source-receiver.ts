import { createHash } from "node:crypto"
import type { Route } from "playwright"
import { Typography } from "../src/typography/typography"
import { createRadixThemeOptions } from "../src/typography/radix"
import { createShadcnThemeOptions } from "../src/typography/shadcn"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import { launchReceivingBrowser } from "./browser-launch"
import {
  createBrowserHistory,
  createBrowserHost,
  withHistoryCleanup,
  describeHistoryFailure,
  type HistoryOwner,
} from "./browser-history"
import { historySignal } from "./browser-test-scope"
import { sourceTokenFamilies, sourceTokenWidths } from "./source-token-model"
import {
  isolatedSourceSamplesFor,
  type IsolatedSourceHistory,
} from "./isolated-source-model"
import { standardsDocument } from "./standards-document"
const hash = (bytes: string | Uint8Array) =>
  createHash(`sha256`).update(bytes).digest(`hex`)
const host = createBrowserHost(() => launchReceivingBrowser())
const histories = createBrowserHistory(async (owner: HistoryOwner) => {
  const browser = await host.get()
  owner.check()
  return owner.own(
    await browser.newPage({ viewport: { width: 639, height: 1600 } })
  )
})
export interface SourceTokenSample {
  id: string
  width: number
  line: number
  family: string
  weight: number
  style: string
  context: {
    tracking: string
    kerning: string
    features: string
    ligatures: string
    variations: string
    stretch: string
    wordSpacing: string
    rendering: string
  }
}
export interface SourceTokenFrame {
  width: number
  samples: SourceTokenSample[]
  loadedSources: {
    family: string
    weight: string
    style: string
    status: string
  }[]
}
export type SourceTokenOutcome =
  | {
      kind: `factory-error`
      stage: string
      error: string
    }
  | {
      kind: `returned`
      statuses: unknown[]
      frames: SourceTokenFrame[]
      normalization: unknown[]
      assetReceipt?: {
        styles: { id: string; sha256: string }[]
        fonts: {
          family: string
          weight: number
          style: string
          sha256: string
          status: string
        }[]
      }
      pageErrors: string[]
    }

// Only public production calls enter the product-error receipt. Font preparation,
// native host rendering, browser acquisition, asset transfer and capture throw
// outside this catch and cannot be reported as a semantic law rejection.
function call<T>(
  stage: string,
  invoke: () => T
): { ok: true; value: T } | { ok: false; result: SourceTokenOutcome } {
  try {
    return { ok: true, value: invoke() }
  } catch (error) {
    return {
      ok: false,
      result: {
        kind: `factory-error`,
        stage,
        error: describeHistoryFailure(error),
      },
    }
  }
}
// Only one public producer stylesheet is present. There is no provider/native
// stylesheet, native size class or consumer-side font-size fallback to repair it.
function prepare(h: IsolatedSourceHistory) {
  const fonts = codeAnchors.filter(
    (f) =>
      !sourceTokenFamilies.some((family) => family === f.family) ||
      h.metadata === `all` ||
      (h.metadata === `partial` && f.weight === 400 && f.style === `normal`)
  )
  const built = call(
    `Typography`,
    () =>
      new Typography(
        {
          bodyFontFamily: [sourceTokenFamilies[0]],
          headerFontFamily: [sourceTokenFamilies[1]],
          codeFontFamily: [`source-code-pro`],
          baseFontSize: `16px`,
          scaleRatio: 2,
          bodyWeight: 400,
          headerWeight: 700,
          boldWeight: 700,
          baseLineHeight: 1.5,
          headerLineHeight: 1.2,
          responsive: {
            breakpoints: [
              {
                minWidth: 640,
                options: {
                  bodyFontFamily: [sourceTokenFamilies[1]],
                  headerFontFamily: [sourceTokenFamilies[0]],
                  bodyWeight: 700,
                  headerWeight: 400,
                  baseFontSize: `18px`,
                },
              },
            ],
          },
        },
        { fonts }
      )
  )
  if (!built.ok) return { outcome: built.result }
  const theme = built.value
  const produced = call(
    h.producer === `core`
      ? `Typography.toString`
      : h.producer === `packet`
        ? `createRadixThemeOptions`
        : `createShadcnThemeOptions`,
    () => {
      if (h.producer === `packet` || h.producer === `shadcn`) {
        const packet =
          h.producer === `shadcn`
            ? createShadcnThemeOptions(theme, { className: `isolated` })
            : createRadixThemeOptions(theme, { className: `isolated` })
        if (packet.status !== `ready`)
          return { status: packet.status, css: ``, root: `` }
        // Receive the documented props as ordinary DOM attributes; no ThemeProvider.
        return {
          status: packet.status,
          css: packet.css,
          root: `<main class="${packet.rootProps.className}" data-typography-scope="">`,
        }
      }
      return {
        status: `ready`,
        css: theme.toString({ adapter: `radix`, scope: `.isolated` }),
        root: `<main class="isolated" data-typography-scope="">`,
      }
    }
  )
  if (!produced.ok) return { outcome: produced.result }
  const packet = produced.value,
    statuses = [packet.status]
  const normalization = call(`Typography.atWidth/normalizationStatus`, () =>
    sourceTokenWidths.map((width) => theme.atWidth(width).normalizationStatus)
  )
  if (!normalization.ok) return { outcome: normalization.result }
  const sample = (id: string) => {
    const spec = isolatedSourceSamplesFor(h).find((s) => s.id === id)!
    const style = spec.alias
      ? ` style="font-size:var(--font-size-7);line-height:var(--leading-relaxed,1.625)"`
      : ``
    return `<${spec.tag} data-sample="${id}"${style}><span data-first>Agypqj</span><br><span data-last>Agypqj</span></${spec.tag}>`
  }
  const markup =
    h.producer === `shadcn`
      ? packet.root +
        `<section class="type-prose">` +
        sample(`body-bare`) +
        sample(`heading-bare`) +
        `<dl>${sample(`dt-bare`)}</dl>` +
        `<table><thead><tr>${sample(`th-bare`)}</tr></thead></table>` +
        `</section></main>`
      : packet.root +
        `<section class="type-prose">` +
        sample(`body-bare`) +
        sample(`body-alias`) +
        sample(`heading-alias`) +
        `<dl>${sample(`dt-bare`)}${sample(`dt-alias`)}</dl>` +
        `<table><thead><tr>${sample(`th-bare`)}${sample(`th-alias`)}</tr></thead></table>` +
        `</section></main>`
  const assets = [{ id: `isolated-producer`, css: packet.css }]
  return {
    statuses,
    normalization: normalization.value,
    assets,
    html:
      `<!doctype html><html lang="en"><meta charset="utf-8"><style>html,body{margin:0}.isolated{font-synthesis:none}[data-sample]{font-kerning:normal;font-feature-settings:normal;font-variation-settings:normal;font-variant-ligatures:normal;letter-spacing:normal;word-spacing:normal;white-space:nowrap}</style>` +
      `<style data-source-token-asset="isolated-producer"></style>` +
      markup,
  }
}

export async function receiveIsolatedSources(
  h: IsolatedSourceHistory
): Promise<SourceTokenOutcome> {
  const prepared = prepare(h)
  if (prepared.outcome) return prepared.outcome
  const sources = codeFontSources()
    .filter((s) => [`inter`, ...sourceTokenFamilies].includes(s.family))
    .map((s) => ({ ...s, sha256: hash(Buffer.from(s.base64, `base64`)) }))
  // These exact font bytes, distinct from compiler evidence, are fixed inputs.
  for (const s of sources) {
    const anchor = codeAnchors.find(
      (a) =>
        a.family === s.family && a.weight === s.weight && a.style === s.style
    )
    if (!anchor || anchor.resource !== `sha256:` + s.sha256)
      throw Error(
        `Source token font input identity mismatch ${s.family}/${s.weight}/${s.style}`
      )
  }
  return histories.run(historySignal(), async (page, check) => {
    const pageErrors: string[] = [],
      onError = (error: Error) => pageErrors.push(String(error))
    page.on(`pageerror`, onError)
    const url = `http://127.0.0.1/isolated-source-fixture`
    const serve = (route: Route) =>
      route.fulfill({
        contentType: `text/html`,
        body: standardsDocument(prepared.html),
      })
    return withHistoryCleanup(
      async () => {
        await page.route(url, serve)
        // localhost plus a fulfilled immutable document makes SubtleCrypto available
        // without a server; all production assets below are inline or ArrayBuffers.
        await page.goto(url)
        const assetReceipt = await page.evaluate(
          async ({ sources, styles: suppliedStyles }) => {
            // DOM assignment preserves the exact stylesheet text, including
            // CRLF, while the browser CSS parser retains its normal semantics.
            for (const asset of suppliedStyles) {
              const node = document.querySelector<HTMLStyleElement>(
                `[data-source-token-asset="${asset.id}"]`
              )
              if (!node) throw Error(`Missing stylesheet receiver ${asset.id}`)
              node.textContent = asset.css
            }
            const digest = async (bytes: Uint8Array) =>
              [
                ...new Uint8Array(
                  await crypto.subtle.digest(`SHA-256`, bytes as BufferSource)
                ),
              ]
                .map((n) => n.toString(16).padStart(2, `0`))
                .join(``)
            const fonts = []
            for (const s of sources) {
              const bytes = Uint8Array.from(atob(s.base64), (c) =>
                c.charCodeAt(0)
              )
              const sha256 = await digest(bytes)
              if (sha256 !== s.sha256)
                throw Error(
                  `Font transfer changed ${s.family}/${s.weight}/${s.style}`
                )
              const face = await new FontFace(s.family, bytes, {
                weight: String(s.weight),
                style: s.style,
              }).load()
              document.fonts.add(face)
              fonts.push({
                family: s.family,
                weight: s.weight,
                style: s.style,
                sha256,
                status: face.status,
              })
            }
            await document.fonts.ready
            const styles = []
            for (const node of document.querySelectorAll<HTMLStyleElement>(
              `[data-source-token-asset]`
            ))
              styles.push({
                id: node.dataset.sourceTokenAsset!,
                sha256: await digest(
                  new TextEncoder().encode(node.textContent!)
                ),
              })
            return { fonts, styles }
          },
          { sources, styles: prepared.assets }
        )
        const expectedStyles = prepared.assets.map((a) => ({
          id: a.id,
          sha256: hash(a.css),
        }))
        if (
          JSON.stringify(assetReceipt.styles) !==
            JSON.stringify(expectedStyles) ||
          assetReceipt.fonts.length !== sources.length ||
          assetReceipt.fonts.some((f) => f.status !== `loaded`)
        )
          throw Error(
            `Source token receiving assets do not match prepared bytes`
          )
        const frames: SourceTokenFrame[] = []
        for (const width of sourceTokenWidths) {
          await page.setViewportSize({ width, height: 1600 })
          frames.push(
            await page.evaluate(() => ({
              width: innerWidth,
              loadedSources: [...document.fonts].map((f) => ({
                family: f.family.replaceAll(`"`, ``),
                weight: f.weight,
                style: f.style,
                status: f.status,
              })),
              samples: [
                ...document.querySelectorAll<HTMLElement>(`[data-sample]`),
              ].map((node) => {
                const first = node.querySelector<HTMLElement>(`[data-first]`)!,
                  last = node.querySelector<HTMLElement>(`[data-last]`)!,
                  range = document.createRange(),
                  style = getComputedStyle(first)
                range.selectNodeContents(first)
                return {
                  id: node.dataset.sample!,
                  width: range.getBoundingClientRect().width,
                  line:
                    last.getBoundingClientRect().top -
                    first.getBoundingClientRect().top,
                  family: style.fontFamily
                    .split(`,`)[0]
                    .replaceAll(`"`, ``)
                    .trim(),
                  weight: Number(style.fontWeight),
                  style: style.fontStyle,
                  context: {
                    tracking: style.letterSpacing,
                    kerning: style.fontKerning,
                    features: style.fontFeatureSettings,
                    ligatures: style.fontVariantLigatures,
                    variations: style.fontVariationSettings,
                    stretch: style.fontStretch,
                    wordSpacing: style.wordSpacing,
                    rendering: style.textRendering,
                  },
                }
              }),
            }))
          )
          check()
        }
        if (pageErrors.length)
          throw new Error(
            `Unexpected source-token receiving page errors: ${pageErrors.join(`; `)}`
          )
        return {
          kind: `returned`,
          statuses: prepared.statuses,
          frames,
          normalization: prepared.normalization,
          assetReceipt,
          pageErrors,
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
export async function closeIsolatedSourceReceiver() {
  await withHistoryCleanup(
    () => histories.close(),
    () => host.close()
  )
}
