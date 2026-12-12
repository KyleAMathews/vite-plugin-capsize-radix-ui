/* eslint-env node */
import fs from "node:fs"
import path from "node:path"
import { createHash } from "node:crypto"
import { createRequire } from "node:module"
import { Typography } from "../src/typography/typography.ts"
import { createShadcnThemeOptions } from "../src/typography/shadcn.ts"
import { createBaseUIThemeOptions } from "../src/typography/base-ui.ts"
import { codeAnchors, codeFontSources } from "./code-font-inputs.ts"
import { launchReceivingBrowser } from "./browser-launch.ts"
import {
  createBrowserHost,
  createBrowserHistory,
  withHistoryCleanup,
  describeHistoryFailure,
} from "./browser-history.ts"
import { historySignal } from "./browser-test-scope.ts"
import { cases } from "./utility-code-pilot-model.mjs"
import {
  requestsFor,
  requestState,
  widthsFor,
  nativeCandidates,
} from "./utility-code-plan.mjs"
import { standardsDocument } from "./standards-document.ts"
const require = createRequire(
  new URL(`../example/package.json`, import.meta.url)
)
const api = {
  Typography,
  createShadcnThemeOptions,
  createBaseUIThemeOptions,
  codeAnchors,
  codeFontSources,
}
const hash = (value) => createHash(`sha256`).update(value).digest(`hex`)
const { compile } = require(`tailwindcss`)
const compiler = await compile(`@import "tailwindcss/index.css";`, {
  loadStylesheet: async (id, base) => {
    const file = id.startsWith(`.`)
      ? path.resolve(base, id)
      : require.resolve(id)
    return {
      path: file,
      base: path.dirname(file),
      content: fs.readFileSync(file, `utf8`),
    }
  },
})
const tailwind = compiler.build([...nativeCandidates, `font-medium`])
const host = createBrowserHost(() => launchReceivingBrowser())
const histories = createBrowserHistory(async (owner) => {
  const browser = await host.get()
  owner.check()
  return owner.own(
    await browser.newPage({
      viewport: { width: 639, height: 1200 },
    })
  )
})
function e(s) {
  return String(s)
    .replaceAll(`&`, `&amp;`)
    .replaceAll(`"`, `&quot;`)
    .replaceAll(`<`, `&lt;`)
    .replaceAll(`>`, `&gt;`)
}
function attrs(p) {
  return Object.entries(p)
    .map(([k, v]) => `${k === `className` ? `class` : k}="${e(v)}"`)
    .join(` `)
}
function publicRole(role) {
  const result = Object.fromEntries(
    [`status`, `fontSize`, `physicalFontSize`, `xHeight`, `missing`]
      .filter((k) => k in role)
      .map((k) => [k, role[k]])
  )
  for (const kind of [`source`, `code`]) {
    const face = role[kind]
    if (face)
      result[kind] = Object.fromEntries(
        [
          `family`,
          `weight`,
          `style`,
          `resource`,
          `synthesis`,
          `capHeight`,
          `unitsPerEm`,
          `xHeight`,
          `appearance`,
        ]
          .filter((k) => k in face)
          .map((k) => [k, face[k]])
      )
  }
  return result
}
function sampleMarkup(request, all) {
  const classes = [
    ...request.classes,
    ...(request.medium ? [`font-medium`] : []),
  ].join(` `)
  const selected =
    request.paths === `short`
      ? cases.filter((c) => [`plain`, `nested`].includes(c.id))
      : cases
  const code = selected
    .map((c) => {
      let value = `<span data-code-leaf="${e(request.id + `/` + c.id)}">x</span>`
      for (const tag of [...c.path].reverse())
        value = `<${tag}>${value}</${tag}>`
      return value
    })
    .join(` `)
  const children = all
    .filter((r) => r.parent === request.id)
    .map((r) => sampleMarkup(r, all))
    .join(``)
  const tag = request.button ? `button` : `div`
  const slot = request.button ? ` type="button" data-slot="button"` : ``
  return `<${tag}${slot} data-specimen="${e(request.id)}" class="${e(classes)}"><div data-line><span data-source-first>Agypqj</span> <code>x</code><br><span data-source-last>Agypqj</span> <code>x</code></div><div data-source-only><span data-only-first>Agypqj</span><br><span data-only-last>Agypqj</span></div><div data-source-variants><span data-source-variant="normal">Agypqj</span> <strong><span data-source-variant="strong">Agypqj</span></strong> <em><span data-source-variant="em">Agypqj</span></em></div><div data-samples>${code} <code><span style="font-size:18.5px" data-raw-code>x</span></code> <span style="font-size:18.5px" data-raw-source>Agypqj</span></div>${children}</${tag}>`
}
function prepare(api, history) {
  const metadata = history.metadata,
    requests = requestsFor(history),
    widths = widthsFor(history)
  const fonts = api.codeAnchors.filter(
    (f) =>
      ![`josefin-sans`, `literata`].includes(f.family) ||
      metadata === `all` ||
      (metadata === `partial` && f.weight === 400 && f.style === `normal`)
  )
  const recipe = {
    baseFontSize: `16px`,
    bodyFontFamily: [`josefin-sans`],
    headerFontFamily: [`literata`],
    codeFontFamily: [`source-code-pro`],
    bodyWeight: 400,
    headerWeight: 700,
    boldWeight: 700,
    baseLineHeight: history.baseLineHeight ?? 1.5,
    headerLineHeight: 1.1,
    responsive: {
      breakpoints: [
        {
          minWidth: 960,
          options: {
            bodyFontFamily: [`literata`],
            headerFontFamily: [`josefin-sans`],
            baseFontSize: `18px`,
            bodyWeight: 700,
            baseLineHeight: 1.4,
          },
        },
      ],
    },
  }
  const theme = new api.Typography(
      { contexts: { preview: recipe } },
      { fonts }
    ).context(`preview`),
    packet = api.createShadcnThemeOptions(theme, { className: `uc-main` }),
    foreignTheme = new api.Typography(
      {
        baseFontSize: `20px`,
        bodyFontFamily: [`inter`],
        headerFontFamily: [`inter`],
        codeFontFamily: [`source-code-pro`],
        bodyWeight: 400,
        boldWeight: 700,
        baseLineHeight: 1.6,
      },
      { fonts: api.codeAnchors }
    ),
    foreign = api.createBaseUIThemeOptions(foreignTheme, {
      className: `uc-foreign`,
    })
  if (packet.status !== `ready` || foreign.status !== `ready`)
    return { productError: { packet, foreign } }
  const fixture = `html{font-size:16px}body{margin:0} [data-specimen]{white-space:nowrap;font-synthesis:none;font-kerning:normal;font-feature-settings:normal;font-variation-settings:normal;font-variant-ligatures:normal;letter-spacing:normal;word-spacing:normal} [data-code-leaf],[data-raw-code]{font-synthesis:none}`
  const content = (scope) =>
    requests
      .filter((r) => r.scope === scope && !r.parent)
      .map((r) => sampleMarkup(r, requests))
      .join(``)
  const main = content(`main`),
    portal = content(`portal`),
    foreignMarkup = content(`foreign`),
    outerClass = requests.find((r) => r.id === `main-regular`).classes.join(` `)
  const activeAsset = { id: `active`, css: packet.css },
    foreignAsset = { id: `foreign`, css: foreign.css },
    styles = [
      { id: `tailwind`, css: tailwind },
      { id: `fixture`, css: fixture },
      ...(history.sheetOrder === `outer-first`
        ? [activeAsset, foreignAsset]
        : [foreignAsset, activeAsset]),
    ]
  const html = `<!doctype html><html lang="en"><meta charset="utf-8">${styles.map((s) => `<style data-asset="${s.id}"></style>`).join(``)}<main ${attrs(packet.rootProps)}><section class="type-prose">${main}</section><div class="${e(outerClass)}"><article ${attrs(foreign.rootProps)}><section class="type-prose">${foreignMarkup}</section></article></div></main><aside ${attrs(packet.portalProps)}><section class="type-prose">${portal}</section></aside>${history.baseLineHeight ? `<div ${attrs(packet.rootProps)}><code data-direct-utility-code class="text-sm" style="display:block"><span data-direct-code-first>x</span><br><span data-direct-code-last>x</span></code></div>` : ``}`
  const publicRoles = widths.map((width) =>
    requests.map((request) => {
      const role = requestState(width, request),
        active =
          request.scope === `foreign` ? foreignTheme : theme.atWidth(width)
      return {
        id: request.id,
        role: publicRole(
          active.codeRole({
            fontSize: role.nominal,
            weight: role.weight,
            // A button's code role is sized against its own base face.
            ...(request.button ? { baseWeight: role.baseWeight } : {}),
          })
        ),
      }
    })
  )
  return { html, publicRoles, styles, status: packet.status }
}

// Public factory errors are data. Native compiler, font-byte transfer, capture
// and browser failures retain their own exception channel and never become
// semantic code-size rejections.
export async function receiveUtilityCode(history) {
  let built
  try {
    built = prepare(api, history)
  } catch (error) {
    return { kind: `factory-error`, error: describeHistoryFailure(error) }
  }
  if (built.productError)
    return { kind: `factory-error`, error: JSON.stringify(built.productError) }
  const sources = codeFontSources()
    .filter((s) =>
      [`inter`, `josefin-sans`, `literata`, `source-code-pro`].includes(
        s.family
      )
    )
    .map((s) => ({ ...s, sha256: hash(Buffer.from(s.base64, `base64`)) }))
  for (const s of sources) {
    const anchor = codeAnchors.find(
      (a) =>
        a.family === s.family && a.weight === s.weight && a.style === s.style
    )
    if (!anchor || anchor.resource !== `sha256:` + s.sha256)
      throw Error(`Font input identity mismatch`)
  }
  return histories.run(historySignal(), async (page) => {
    const pageErrors = [],
      onError = (error) => pageErrors.push(String(error))
    page.on(`pageerror`, onError)
    const url = `http://127.0.0.1/registered-utility-code`,
      serve = (route) =>
        route.fulfill({
          contentType: `text/html`,
          body: standardsDocument(built.html),
        })
    return withHistoryCleanup(
      async () => {
        await page.route(url, serve)
        await page.goto(url)
        const received = await page.evaluate(
          async ({ sources, styles }) => {
            const digest = async (bytes) =>
              Array.from(
                new Uint8Array(await crypto.subtle.digest(`SHA-256`, bytes))
              )
                .map((n) => n.toString(16).padStart(2, `0`))
                .join(``)
            for (const s of styles)
              document.querySelector(`[data-asset="${s.id}"]`).textContent =
                s.css
            const fonts = []
            for (const s of sources) {
              const bytes = Uint8Array.from(atob(s.base64), (c) =>
                  c.charCodeAt(0)
                ),
                sha256 = await digest(bytes)
              if (sha256 !== s.sha256) throw Error(`Font transfer mismatch`)
              const f = await new FontFace(s.family, bytes, {
                weight: String(s.weight),
                style: s.style,
              }).load()
              document.fonts.add(f)
              fonts.push({
                family: s.family,
                weight: s.weight,
                style: s.style,
                sha256,
                status: f.status,
              })
            }
            await document.fonts.ready
            window.utilityInitialNodes = Array.from(
              document.querySelectorAll(`[data-specimen]`)
            )
            return {
              fonts,
              styles: await Promise.all(
                Array.from(document.querySelectorAll(`[data-asset]`)).map(
                  async (n) => ({
                    id: n.dataset.asset,
                    sha256: await digest(
                      new TextEncoder().encode(n.textContent)
                    ),
                  })
                )
              ),
            }
          },
          { sources, styles: built.styles }
        )
        if (
          JSON.stringify(received.styles) !==
            JSON.stringify(
              built.styles.map((s) => ({ id: s.id, sha256: hash(s.css) }))
            ) ||
          received.fonts.some((s) => s.status !== `loaded`)
        )
          throw Error(`Received assets changed`)
        const frames = []
        for (let phase = 0; phase < widthsFor(history).length; phase++) {
          const width = widthsFor(history)[phase]
          await page.setViewportSize({ width, height: 1200 })
          const frame = await page.evaluate(() => {
            const reading = (e) => {
              const range = document.createRange()
              range.selectNodeContents(e)
              const s = getComputedStyle(e)
              return {
                width: range.getBoundingClientRect().width,
                top: range.getBoundingClientRect().top,
                fontSize: s.fontSize,
                lineHeight: s.lineHeight,
                family: s.fontFamily,
                weight: Number(s.fontWeight),
                style: s.fontStyle,
                context: {
                  kerning: s.fontKerning,
                  features: s.fontFeatureSettings,
                  ligatures: s.fontVariantLigatures,
                  variations: s.fontVariationSettings,
                  tracking: s.letterSpacing,
                  wordSpacing: s.wordSpacing,
                  stretch: s.fontStretch,
                  rendering: s.textRendering,
                },
              }
            }
            return {
              width: innerWidth,
              directCode: document.querySelector(`[data-direct-utility-code]`)
                ? {
                    first: reading(
                      document.querySelector(`[data-direct-code-first]`)
                    ),
                    last: reading(
                      document.querySelector(`[data-direct-code-last]`)
                    ),
                  }
                : null,
              retained: window.utilityInitialNodes.every(
                (e, i) => e === document.querySelectorAll(`[data-specimen]`)[i]
              ),
              specimens: Array.from(
                document.querySelectorAll(`[data-specimen]`)
              ).map((el) => ({
                id: el.dataset.specimen,
                className: el.className,
                parentId:
                  el.parentElement.closest(`[data-specimen]`)?.dataset
                    .specimen ?? null,
                sourceVariants: Array.from(
                  el.querySelectorAll(`[data-source-variant]`)
                )
                  .filter((e) => e.closest(`[data-specimen]`) === el)
                  .map((e) => ({
                    kind: e.dataset.sourceVariant,
                    ...reading(e),
                  })),
                sourceOnlyFirst: reading(el.querySelector(`[data-only-first]`)),
                sourceOnlyLast: reading(el.querySelector(`[data-only-last]`)),
                sourceFirst: reading(el.querySelector(`[data-source-first]`)),
                sourceLast: reading(el.querySelector(`[data-source-last]`)),
                code: Array.from(el.querySelectorAll(`[data-code-leaf]`))
                  .filter((e) => e.closest(`[data-specimen]`) === el)
                  .map((e) => ({ id: e.dataset.codeLeaf, ...reading(e) })),
                rawCode: reading(el.querySelector(`[data-raw-code]`)),
                rawSource: reading(el.querySelector(`[data-raw-source]`)),
              })),
            }
          })
          frame.publicRoles = built.publicRoles[phase]
          frames.push(frame)
        }
        return {
          kind: `returned`,
          status: built.status,
          assetReceipt: received,
          pageErrors,
          frames,
        }
      },
      async () => {
        page.off(`pageerror`, onError)
        await page.unroute(url, serve)
      }
    )
  })
}
export async function closeUtilityCode() {
  return withHistoryCleanup(
    () => histories.close(),
    () => host.close()
  )
}
