import { owningRoot } from "./oracle-owning-source"
import type { CDPSession } from "playwright"
import { selectedFonts, healthyCleanSelection } from "./font-receiving"
import { fontsFor as measuredFontsFor, observeFixture } from "./surface-inputs"
import type { FontSample } from "./font-receiving"
import { createHash } from "node:crypto"
import { createRequire } from "node:module"
import fs from "node:fs"
import {
  createBrowserHost,
  createBrowserHistory,
  withHistoryCleanup,
  type HistoryOwner,
} from "./browser-history"
import { launchReceivingBrowser } from "./browser-launch"
import { historySignal } from "./browser-test-scope"
import type { History } from "./surface-input-model"
import { plan, ancestorColor } from "./surface-target-model"
import { standardsDocument } from "./standards-document"
const root = owningRoot
const require = createRequire(root + `/example/package.json`)
const R = require(`@radix-ui/themes`)
const React = require(`react`)
const { renderToStaticMarkup } = require(`react-dom/server`)
const hostCss = fs.readFileSync(
  require.resolve(`@radix-ui/themes/styles.css`),
  `utf8`
)
const e = React.createElement
const hash = (value: string | Uint8Array) =>
  createHash(`sha256`).update(value).digest(`hex`)
const host = createBrowserHost(() => launchReceivingBrowser(`chromium`))
const histories = createBrowserHistory(async (owner: HistoryOwner) => {
  const browser = await host.get()
  owner.check()
  return owner.own(
    await browser.newPage({ viewport: { width: 1000, height: 1000 } })
  )
})
const fontsFor = measuredFontsFor

const text = `Agypqj`
function fixture(p: ReturnType<typeof plan>) {
  const lines = (id: string) => [
    e(`span`, { "data-line": id + `-first`, key: `first` }, text),
    e(`br`, { key: `br` }),
    e(`span`, { "data-line": id + `-last`, key: `last` }, text),
  ]
  const target = (t: ReturnType<typeof plan>[`targets`][number]) => {
    const props = { "data-target": t.id, "data-kind": t.kind, key: t.id }
    return t.kind === `native-body`
      ? e(
          R.Text,
          { ...props, as: `p`, size: String(t.nativeSize) },
          ...lines(t.id)
        )
      : t.kind === `native-heading`
        ? e(
            R.Heading,
            { ...props, as: `h6`, size: String(t.nativeSize) },
            ...lines(t.id)
          )
        : e(
            t.kind === `bare-h6` ? `h6` : t.kind === `bare-body` ? `p` : `div`,
            props,
            ...lines(t.id)
          )
  }
  const scopeProps = p.scope.startsWith(`#`)
    ? { id: p.scope.slice(1) }
    : { className: p.scope.slice(1) }
  const children = [
    target(p.targets[0]),
    ...[`flow`, `prose`].map((c) =>
      e(
        `section`,
        { className: `type-` + c, "data-wrapper": c, key: c },
        ...p.targets.filter((t) => t.context === c).map(target)
      )
    ),
  ]
  const themed =
    p.adapter === `radix`
      ? e(
          R.Theme,
          {
            ...scopeProps,
            "data-surface-root": ``,
            "data-typography-scope": ``,
          },
          ...children
        )
      : e(
          `main`,
          {
            ...scopeProps,
            "data-surface-root": ``,
            "data-typography-scope": ``,
          },
          ...children
        )
  return renderToStaticMarkup(
    e(
      React.Fragment,
      null,
      themed,
      e(
        `aside`,
        { "data-outside": `` },
        target(p.targets[p.targets.length - 1])
      )
    )
  )
}
const flat = (json: Record<string, Record<string, string>>) =>
  Object.entries(json)
    .map(
      ([s, d]) =>
        s +
        `{` +
        Object.entries(d)
          .map(([k, v]) => k + `:` + v + `;`)
          .join(``) +
        `}`
    )
    .join(`\n`)
export type SurfaceReceiving = {
  plan: ReturnType<typeof plan>
  frames: Record<
    string,
    ReturnType<typeof observeFixture> & {
      receipt: unknown
      fontSamples: FontSample[]
    }
  >
  pageErrors: string[]
  complete: boolean
}
export async function receive(
  h: History,
  packet: {
    json: Record<string, Record<string, string>>
    css: string
    alias: string
    injected?: string
  },
  onFrame?: (value: SurfaceReceiving) => void
) {
  const frames: Record<
      string,
      ReturnType<typeof observeFixture> & {
        receipt: unknown
        fontSamples: FontSample[]
      }
    > = {},
    partialReceipts: Record<string, unknown> = {},
    pageErrors: string[] = []
  let currentRoute = `prepare`,
    receivingInputs: unknown
  const cleanup = { created: 0, detached: 0, errors: [] as string[] }
  try {
    const p = plan(h),
      fonts = fontsFor(p),
      html = fixture(p)
    receivingInputs = {
      hostCssSha256: hash(hostCss),
      fixtureHtmlSha256: hash(html),
      fontInputs: fonts.map(({ base64, ...f }) => {
        void base64
        return f
      }),
    }
    const base = `body{margin:0;font:27px/2.3 monospace;color:${ancestorColor}}[data-surface-root]{width:800px}[data-line]{white-space:nowrap;letter-spacing:normal;font-kerning:normal;font-feature-settings:normal;font-variation-settings:normal;font-optical-sizing:none;text-transform:none;font-variant-ligatures:normal;font-stretch:normal;text-rendering:auto}`
    const cleanHtml = p.targets
      .map(
        (t) =>
          `<div data-target="${t.id}" data-kind="${t.kind}" style='font-family:${t.family};font-size:${t.size}px;line-height:${t.line}px;font-weight:${t.weight};font-style:normal;font-size-adjust:none;color:${t.color}'><span data-line="${t.id}-first">${text}</span><br><span data-line="${t.id}-last">${text}</span></div>`
      )
      .join(``)
    const styles: Record<string, string> = {
      api: flat(packet.json),
      css: packet.css,
      alias: packet.alias,
      ...(packet.injected === undefined ? {} : { injected: packet.injected }),
      clean: ``,
    }
    currentRoute = `host`
    return await histories.run(historySignal(), async (page, check) => {
      const onError = (err: Error) => pageErrors.push(String(err))
      page.on(`pageerror`, onError)
      let cdp: CDPSession | undefined
      return withHistoryCleanup(
        async () => {
          const url = `http://127.0.0.1/surface-gate-prototype`
          await page.route(url, (route) =>
            route.fulfill({
              contentType: `text/html`,
              body: standardsDocument(
                Object.keys(styles)
                  .map((name) => `<iframe name="${name}"></iframe>`)
                  .join(``)
              ),
            })
          )
          await page.goto(url)
          await page.evaluate(
            ({ names, html, cleanHtml }) => {
              for (const name of names) {
                const iframe = document.querySelector(
                  `iframe[name="${name}"]`
                ) as HTMLIFrameElement
                iframe.style.width = `950px`
                iframe.style.height = `1800px`
                iframe.srcdoc =
                  `<!doctype html><html lang="en"><meta charset="utf-8"><style data-base></style><style data-host></style><style data-packet></style>` +
                  (name === `clean` ? cleanHtml : html) +
                  `<div data-ready></div>`
              }
            },
            { names: Object.keys(styles), base, html, cleanHtml }
          )
          cdp = await page.context().newCDPSession(page)
          cleanup.created++
          await cdp.send(`DOM.enable`)
          await cdp.send(`CSS.enable`)
          for (const name of [
            ...Object.keys(styles).filter((name) => name === `clean`),
            ...Object.keys(styles).filter((name) => name !== `clean`),
          ]) {
            currentRoute = name
            const frame = page.frame({ name })
            if (!frame) throw Error(`Missing surface iframe ` + name)
            await frame.locator(`[data-ready]`).waitFor({ state: `attached` })
            const cssHost =
              name !== `clean` && p.adapter === `radix` ? hostCss : ``
            const receipt = await frame.evaluate(
              async ({ base, host, sheet, fonts }) => {
                const digest = async (bytes: Uint8Array) =>
                  [
                    ...new Uint8Array(
                      await crypto.subtle.digest(
                        `SHA-256`,
                        bytes as BufferSource
                      )
                    ),
                  ]
                    .map((n) => n.toString(16).padStart(2, `0`))
                    .join(``)
                const sheets = []
                for (const [key, css] of [
                  [`base`, base],
                  [`host`, host],
                  [`packet`, sheet],
                ]) {
                  const style = document.querySelector(`style[data-${key}]`)!
                  style.textContent = css
                  sheets.push({
                    id: key,
                    sha256: await digest(
                      new TextEncoder().encode(style.textContent)
                    ),
                  })
                }
                const received = []
                for (const font of fonts) {
                  const bytes = Uint8Array.from(atob(font.base64), (c) =>
                    c.charCodeAt(0)
                  )
                  const face = await new FontFace(font.family, bytes, {
                    weight: String(font.weight),
                    style: font.style,
                  }).load()
                  document.fonts.add(face)
                  received.push({
                    family: face.family.replaceAll(`"`, ``),
                    weight: Number(face.weight),
                    style: face.style,
                    sha256: await digest(bytes),
                    loaded: face.status === `loaded`,
                    attached: document.fonts.has(face),
                  })
                }
                await document.fonts.ready
                return { sheets, fonts: received, browser: navigator.userAgent }
              },
              { base, host: cssHost, sheet: styles[name], fonts }
            )
            partialReceipts[name] = receipt
            if (
              receipt.sheets.some(
                (s, i) => s.sha256 !== hash([base, cssHost, styles[name]][i])
              ) ||
              receipt.fonts.length !== fonts.length ||
              receipt.fonts.some(
                (f, i) =>
                  !f.loaded ||
                  !f.attached ||
                  f.sha256 !== fonts[i].sha256 ||
                  f.family !== fonts[i].family ||
                  f.weight !== fonts[i].weight ||
                  f.style !== fonts[i].style
              )
            )
              throw Error(`Surface source/style receipt mismatch`)
            const observed = await frame.evaluate(observeFixture, {
              scope: p.scope,
              clean: name === `clean`,
            })
            if (
              observed.targets.length !== p.targets.length ||
              observed.targets.some(
                (t) =>
                  !p.targets.some((x) => x.id === t.id) ||
                  t.firstCount !== 1 ||
                  t.lastCount !== 1
              )
            )
              throw Error(`Surface fixture target/line count not delivered`)
            if (
              name !== `clean` &&
              (!observed.root?.matches ||
                !observed.root.marked ||
                observed.root.outsideMatches ||
                observed.targets.some(
                  (t) =>
                    t.inRoot !== (t.id !== `outside`) ||
                    t.wrapper !==
                      p.targets.find((x) => x.id === t.id)!.context ||
                    (t.kind === `native-body` && !t.isNativeBody) ||
                    (t.kind === `native-heading` &&
                      (!t.isNativeHeading || !t.isH6)) ||
                    (t.kind === `bare-h6` && !t.isH6)
                ))
            )
              throw Error(`Surface fixture scope/native topology not delivered`)
            const fontSamples = await selectedFonts(
              cdp!,
              name,
              p,
              fonts,
              observed
            )
            if (
              name === `clean` &&
              fontSamples.some((sample) => !healthyCleanSelection(sample))
            )
              throw Error(
                `Surface clean exact-font/advance premise failed ` +
                  JSON.stringify(fontSamples)
              )
            frames[name] = { ...observed, receipt, fontSamples }
            onFrame?.({
              plan: p,
              frames: { ...frames },
              pageErrors: [...pageErrors],
              complete: false,
            })
            check()
          }
          if (pageErrors.length)
            throw Error(`Surface page errors ` + JSON.stringify(pageErrors))
          return {
            plan: p,
            frames,
            complete: true,
            cleanup,
            receipts: {
              hostCssSha256: hash(hostCss),
              fixtureHtmlSha256: hash(html),
              fontInputs: fonts.map(({ base64, ...f }) => {
                void base64
                return f
              }),
            },
            pageErrors,
          }
        },
        async () => {
          page.off(`pageerror`, onError)
          await withHistoryCleanup(
            () =>
              withHistoryCleanup(
                () => page.unroute(`http://127.0.0.1/surface-gate-prototype`),
                () => page.goto(`about:blank`).then(() => undefined)
              ),
            async () => {
              if (cdp)
                try {
                  await cdp.detach()
                  cleanup.detached++
                } catch (error) {
                  cleanup.errors.push(String(error))
                  throw error
                }
            }
          )
        }
      )
    })
  } catch (cause) {
    throw Object.assign(
      new Error(`Surface receiving failed at ` + currentRoute, { cause }),
      {
        kind: `receivingError`,
        currentRoute,
        partialFrames: { ...frames },
        partialReceipts: { ...partialReceipts },
        pageErrors: [...pageErrors],
        receivingInputs,
        cleanup,
      }
    )
  }
}
export async function closeReceiver() {
  await withHistoryCleanup(
    () => histories.close(),
    () => host.close()
  )
}
