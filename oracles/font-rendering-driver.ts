import { launchReceivingBrowser } from "./browser-launch"
import { renderingDpr } from "./font-rendering-raster"
import { scale as appearanceScale } from "./apparent-size-model"

import { createTextStyle } from "../src/typography/text-style"
import {
  createBrowserHistory,
  createBrowserHost,
  withHistoryCleanup,
} from "./browser-history"
import { historySignal } from "./browser-test-scope"
import {
  renderingFace,
  renderingSizes,
  renderingText,
  type RenderingHistory,
} from "./font-rendering-inputs"

const host = createBrowserHost(() => launchReceivingBrowser())
const sessions = createBrowserHistory(
  async (owner) => {
    const browser = await host.get()
    owner.check()
    return owner.own(
      await browser.newPage({
        viewport: { width: 1400, height: 480 },
        deviceScaleFactor: renderingDpr(),
      })
    )
  },
  { reuse: false }
)
export interface RenderingPhase {
  style?: Record<string, string>
  size: number
  rows: {
    width: number
    line: number
    lineDistance: number
    family: string
    weight: string
    style: string
    loaded: boolean
  }[]
  image?: string
}
export interface RenderingResult {
  phases: RenderingPhase[]
  resource: string
  errors: string[]
}
export async function renderFontHistory(
  h: RenderingHistory
): Promise<RenderingResult> {
  return sessions.run(historySignal(), async (page, check) => {
    const face = {
        ...renderingFace(h.face),
        expectedScale: appearanceScale(renderingFace(h.face)),
      },
      errors: string[] = []
    const onError = (e: Error) => errors.push(String(e))
    page.on(`pageerror`, onError)
    return withHistoryCleanup(
      async () => {
        // A new document resets each generated history. Within that history the
        // production family is stable: freshening it at each read would hide RED.
        await page.setContent(
          `<!doctype html><html lang="en"><style>html,body{margin:0;background:white;color:black} .sample{position:absolute;left:16px;display:inline-block;white-space:pre;font-synthesis:none;font-kerning:normal;letter-spacing:normal} .line{font:inherit}</style><div id="root"></div>`
        )
        await page.evaluate(async (f) => {
          document.fonts.clear()
          for (const family of [`history`, `ordinary`]) {
            const font = await new FontFace(
              family,
              `url(data:font/woff2;base64,${f.base64})`,
              { weight: String(f.weight), style: f.style }
            ).load()
            document.fonts.add(font)
          }
          await document.fonts.ready
        }, face)
        const phases: RenderingPhase[] = []
        for (const [index, size] of renderingSizes(h).entries()) {
          const style = createTextStyle({
            fontSize: size,
            lineHeight: h.leading,
            profile: { above: 1.8, below: 0.5, bleed: 1 },
            font: face,
          })
          // A valid public call owes a style packet. Record a missing return at
          // the handoff instead of letting Object.entries crash the observer.
          if (!style || typeof style !== `object` || Array.isArray(style)) {
            phases.push({ size, style, rows: [] })
            continue
          }
          await page.evaluate(
            async ({ style, size, index, h, face, text }) => {
              const coldFamily = `cold-${index}`
              const font = await new FontFace(
                coldFamily,
                `url(data:font/woff2;base64,${face.base64})`,
                { weight: String(face.weight), style: face.style }
              ).load()
              document.fonts.add(font)
              const root = document.getElementById(`root`)!
              const sample = (id: string, family: string, panel: number) => {
                const el = document.createElement(`div`)
                el.id = id
                el.className = `sample`
                Object.assign(el.style, {
                  top: `${panel * 160 + 16}px`,
                  fontFamily: family,
                  fontWeight: String(face.weight),
                  fontStyle: face.style,
                })
                el.innerHTML = `<span class="line">${text}</span><br><span class="line">${text}</span>`
                root.append(el)
                return el
              }
              let hot = document.getElementById(`hot`)
              if (
                hot &&
                index &&
                (h.order === `replace` || h.order === `keep-large`)
              ) {
                if (h.order === `keep-large`) {
                  hot.id = `retained`
                  hot.style.left = `1500px`
                } else hot.remove()
                hot = null
              }
              hot ??= sample(`hot`, `history`, 0)
              for (const id of [`cold`, `plain`])
                document.getElementById(id)?.remove()
              const cold = sample(`cold`, coldFamily, 1),
                plain = sample(`plain`, `ordinary`, 2)
              for (const el of [hot, cold])
                for (const [property, value] of Object.entries(style))
                  el.style.setProperty(property, value)
              // Independently shaped source outlines determine an ordinary CSS em.
              // This control never consumes the production correction or computed CSS.
              Object.assign(plain.style, {
                fontSize: `${size * face.expectedScale}px`,
                lineHeight: `${size * h.leading}px`,
                fontSizeAdjust: `none`,
              })
              await document.fonts.ready
              await new Promise<void>((resolve) =>
                requestAnimationFrame(() =>
                  requestAnimationFrame(() => resolve())
                )
              )
            },
            { style, size, index, h, face, text: renderingText }
          )
          check()
          // Screenshots are deliberately taken BEFORE any geometry, cap/ex,
          // Range or Canvas measurements. Paint is a separate observation.
          const image = (
            await page.screenshot({ animations: `disabled` })
          ).toString(`base64`)
          const rows = await page.evaluate(() =>
            [`hot`, `cold`, `plain`].map((id) => {
              const el = document.getElementById(id)!,
                css = getComputedStyle(el)
              const lines = el.querySelectorAll(`.line`)
              const first = document.createRange(),
                second = document.createRange()
              first.selectNodeContents(lines[0])
              second.selectNodeContents(lines[1])
              const a = first.getBoundingClientRect(),
                b = second.getBoundingClientRect()
              return {
                width: a.width,
                line: parseFloat(css.lineHeight),
                lineDistance: b.top - a.top,
                family: css.fontFamily,
                weight: css.fontWeight,
                style: css.fontStyle,
                loaded: document.fonts.check(
                  `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`
                ),
              }
            })
          )
          phases.push({ size, style, image, rows })
        }
        return { phases, resource: face.resource, errors }
      },
      async () => {
        page.off(`pageerror`, onError)
        await page.evaluate(() => {
          document.getElementById(`root`)?.replaceChildren()
          document.fonts.clear()
        })
      }
    )
  })
}
export async function closeFontRendering() {
  await withHistoryCleanup(
    () => sessions.close(),
    () => host.close()
  )
}
