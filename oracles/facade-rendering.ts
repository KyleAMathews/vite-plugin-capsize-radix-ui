import {
  createBrowserHistory,
  createBrowserHost,
  type HistoryOwner,
  withHistoryCleanup,
} from "./browser-history"
import { launchReceivingBrowser } from "./browser-launch"
import { historySignal } from "./browser-test-scope"

const browser = createBrowserHost(() => launchReceivingBrowser())
const histories = createBrowserHistory(async (owner: HistoryOwner) => {
  const host = await browser.get()
  owner.check()
  const page = await owner.own(
    await host.newPage({ viewport: { width: 960, height: 800 } })
  )
  return page
})
type Styles = Record<string, Record<string, string>>
export interface FacadeFrame {
  origin: number[]
  targets: {
    name: string
    box: number[]
    text: number[][]
    fontFamily: string
    fontWeight: string
    fontStyle: string
    color: string
  }[]
  baselines: Record<string, number>
  inlinePadding: number[]
  controlPadding: number[]
}
const declarationCSS = (json: Styles) =>
  Object.entries(json)
    .map(
      ([selector, declarations]) =>
        selector +
        `{` +
        Object.entries(declarations)
          .map(([p, v]) => p + `:` + v + `;`)
          .join(``) +
        `}`
    )
    .join(`\n`)
const lines = (id: string) =>
  `<span data-line="` +
  id +
  `-first">Agypqj</span><br><span data-line="` +
  id +
  `-last">Agypqj</span>`
function fixture(radix: boolean, count: number) {
  const native = radix
    ? Array.from({ length: 9 }, (_, i) => {
        const n = i + 1
        return (
          `<span data-target="native-` +
          n +
          `" style="display:inline-block;font-size:var(--font-size-` +
          n +
          `);line-height:var(--line-height-` +
          n +
          `)">` +
          lines(`native-` + n) +
          `</span>`
        )
      }).join(``)
    : ``
  return (
    `<main class="typography" data-typography-scope data-target="root"><div data-target="plain">` +
    lines(`plain`) +
    `</div>` +
    Array.from(
      { length: count },
      (_, i) =>
        `<div data-target="helper-` + i + `">` + lines(`helper-` + i) + `</div>`
    ).join(``) +
    `<article class="type-prose"><p data-target="body">` +
    lines(`body`) +
    `</p><p data-target="next">` +
    lines(`next`) +
    `</p><h1 data-target="heading">` +
    lines(`heading`) +
    `</h1><p>Inline <em data-target="inline" style="padding:3px 4px">measured emphasis</em>.</p></article>` +
    `<div class="type-flow"><p data-target="flow">` +
    lines(`flow`) +
    `</p></div>` +
    `<div>` +
    native +
    `</div><button data-target="control" style="padding:5px 7px">Control</button></main><div data-ready></div>`
  )
}
export async function renderFacadeStyles(
  json: Styles,
  css: string,
  alias: string,
  radix: boolean,
  helpers: Record<string, string>[]
) {
  return histories.run(historySignal(), async (page, check) => {
    const errors: string[] = []
    const onError = (error: Error) => errors.push(String(error))
    page.on(`pageerror`, onError)
    return withHistoryCleanup(
      async () => {
        await page.setContent(
          `<iframe name="api"></iframe><iframe name="css"></iframe><iframe name="alias"></iframe>`
        )
        const helperCSS = helpers
          .map(
            (style, i) =>
              `[data-target="helper-` +
              i +
              `"]{` +
              Object.entries(style)
                .map(
                  ([key, value]) =>
                    (key.startsWith(`--`)
                      ? key
                      : key.replace(
                          /[A-Z]/g,
                          (letter) => `-` + letter.toLowerCase()
                        )) +
                    `:` +
                    value +
                    `;`
                )
                .join(``) +
              `}`
          )
          .join(`\n`)
        // toJSON() is a flat declaration map: the app supplies its font-face
        // stylesheet (docs/typography-engine.md, "Create a theme"). The default
        // system stack's `Typography system` faces are part of toString() and
        // the alias sheet only, so the api route receives the same blocks the
        // app would supply. Without them, Linux renders the native fallback face
        // with unoverridden metrics and a helper baseline moves by a whole pixel.
        const fontFaces = (css.match(/@font-face\s*\{[^}]*\}/g) ?? []).join(
          `\n`
        )
        const styles = Object.fromEntries(
          Object.entries({
            api: fontFaces + `\n` + declarationCSS(json),
            css,
            alias,
          }).map(([route, sheet]) => [route, sheet + `\n` + helperCSS])
        )
        await page.evaluate(
          ({ styles, html }) => {
            for (const [name, sheet] of Object.entries(styles)) {
              const frame = document.querySelector(
                `iframe[name="` + name + `"]`
              ) as HTMLIFrameElement
              frame.style.width = `900px`
              frame.style.height = `1600px`
              frame.srcdoc =
                `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:27px/2.3 monospace}.typography{width:800px}</style><style>` +
                sheet +
                `</style>` +
                html
            }
          },
          { styles, html: fixture(radix, helpers.length) }
        )
        const result = {} as Record<`api` | `css` | `alias`, FacadeFrame>
        for (const name of [`api`, `css`, `alias`] as const) {
          const frame = page.frame({ name })
          if (!frame) throw Error(`Missing facade frame ` + name)
          await frame.locator(`[data-ready]`).waitFor({ state: `attached` })
          await frame.evaluate(async () => {
            await document.fonts.ready
          })
          result[name] = await frame.evaluate(() => {
            const root =
              document.querySelector<HTMLElement>(`[data-target="root"]`)!
            const origin = root.getBoundingClientRect()
            const rect = (r: DOMRect) => [
              r.x - origin.x,
              r.y - origin.y,
              r.width,
              r.height,
            ]
            // Target spans use their ordinary inherited metrics. Only a separate
            // large-leading ruler contains the zero-height baseline marker.
            const offsets = new Map<string, number>()
            const baselineOffset = (node: HTMLElement) => {
              const computed = getComputedStyle(node)
              const names = [
                `fontFamily`,
                `fontSize`,
                `fontWeight`,
                `fontStyle`,
                `fontStretch`,
                `fontVariant`,
                `fontFeatureSettings`,
                `fontVariationSettings`,
                `fontOpticalSizing`,
                `fontSizeAdjust`,
                `fontKerning`,
              ] as const
              const values = names.map((name) => computed[name])
              const key = JSON.stringify(values)
              const cached = offsets.get(key)
              if (cached !== undefined) return cached
              const host = document.createElement(`div`)
              host.style.cssText = `position:fixed;left:-10000px;top:0;pointer-events:none`
              const shadow = host.attachShadow({ mode: `open` })
              const lane = document.createElement(`div`)
              names.forEach((name, i) => {
                lane.style[name] = values[i]
              })
              lane.style.lineHeight = `1000px`
              lane.style.whiteSpace = `nowrap`
              const text = document.createElement(`span`)
              text.textContent = `Agypqj`
              const marker = document.createElement(`span`)
              marker.style.cssText = `display:inline-block;width:0;height:0;font-size:0;line-height:0;font-size-adjust:none;padding:0;margin:0`
              lane.append(text, marker)
              shadow.append(lane)
              document.body.append(host)
              try {
                const full = lane.getBoundingClientRect()
                const glyph = text.getBoundingClientRect()
                const offset = marker.getBoundingClientRect().top - glyph.top
                marker.remove()
                const bare = lane.getBoundingClientRect()
                const glyphBare = text.getBoundingClientRect()
                if (
                  Math.abs(full.height - bare.height) > 0.02 ||
                  Math.abs(glyph.top - glyphBare.top) > 0.02
                )
                  throw Error(`Facade ruler marker altered its reference line`)
                offsets.set(key, offset)
                return offset
              } finally {
                host.remove()
              }
            }
            const before = [
              ...document.querySelectorAll<HTMLElement>(`[data-target]`),
            ].map((n) => rect(n.getBoundingClientRect()))
            const baselines = Object.fromEntries(
              [...document.querySelectorAll<HTMLElement>(`[data-line]`)].map(
                (node) => [
                  node.dataset.line!,
                  node.getBoundingClientRect().top -
                    origin.top +
                    baselineOffset(node),
                ]
              )
            )
            const after = [
              ...document.querySelectorAll<HTMLElement>(`[data-target]`),
            ].map((n) => rect(n.getBoundingClientRect()))
            if (
              before.some((r, i) =>
                r.some((value, j) => Math.abs(value - after[i][j]) > 0.02)
              )
            )
              throw Error(`Facade ruler changed target geometry`)
            const targets = [
              ...document.querySelectorAll<HTMLElement>(`[data-target]`),
            ].map((node) => {
              const range = document.createRange()
              range.selectNodeContents(node)
              const style = getComputedStyle(node)
              return {
                fontFamily: style.fontFamily,
                fontWeight: style.fontWeight,
                fontStyle: style.fontStyle,
                color: style.color,
                name: node.dataset.target!,
                box: rect(node.getBoundingClientRect()),
                text: [...range.getClientRects()].map(rect),
              }
            })
            const padding = (name: string) => {
              const s = getComputedStyle(
                document.querySelector(`[data-target="` + name + `"]`)!
              )
              return [
                s.paddingTop,
                s.paddingRight,
                s.paddingBottom,
                s.paddingLeft,
              ].map(parseFloat)
            }
            return {
              origin: [origin.x, origin.y],
              targets,
              baselines,
              inlinePadding: padding(`inline`),
              controlPadding: padding(`control`),
            }
          })
          check()
        }
        return { frames: result, errors }
      },
      async () => {
        page.off(`pageerror`, onError)
        await page.setContent(``)
      }
    )
  })
}
export async function closeFacadeStyles() {
  await withHistoryCleanup(
    () => histories.close(),
    () => browser.close()
  )
}
