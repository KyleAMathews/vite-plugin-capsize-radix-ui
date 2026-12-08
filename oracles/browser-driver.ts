import { launchReceivingBrowser } from "./browser-launch"
import {
  createBrowserHistory,
  createBrowserHost,
  withHistoryCleanup,
  type HistoryOwner,
} from "./browser-history"
import { historySignal } from "./browser-test-scope"
import { type Page } from "playwright"
import { createRequire } from "node:module"
import {
  fontSources,
  faceStyle,
  outlineAnchor,
  type Variant,
} from "./font-fixtures"

const require = createRequire(import.meta.url)
const { PNG } = require(`pngjs`) as {
  PNG: { sync: { read(bytes: Buffer): { data: Buffer; width: number } } }
}
const host = createBrowserHost(() => launchReceivingBrowser())
const pages = new Map<number, ReturnType<typeof createBrowserHistory<Page>>>()
function combinedFailure(primary: unknown, cleanup: unknown) {
  return new AggregateError(
    [primary, cleanup],
    `Rendering and cleanup failed`,
    {
      cause: primary,
    }
  )
}
async function withCleanup<T>(
  run: () => Promise<T>,
  cleanup: () => Promise<void>
): Promise<T> {
  let outcome: { ok: true; value: T } | { ok: false; error: unknown }
  try {
    outcome = { ok: true, value: await run() }
  } catch (error) {
    outcome = { ok: false, error }
  }
  try {
    await cleanup()
  } catch (error) {
    if (!outcome.ok) throw combinedFailure(outcome.error, error)
    throw error
  }
  if (!outcome.ok) throw outcome.error
  return outcome.value
}
function getHistory(dpr: number) {
  let history = pages.get(dpr)
  if (!history) {
    history = createBrowserHistory(async (owner: HistoryOwner) => {
      const browser = await host.get()
      owner.check()
      const page = await owner.own(
        await browser.newPage({
          viewport: { width: 4096, height: 2048 },
          deviceScaleFactor: dpr,
        })
      )
      await page.setContent(
        `<!doctype html><html lang="en"><style>html,body{margin:0;background:white;color:black}</style>`
      )
      await page.evaluate(async (sources) => {
        await Promise.all(
          sources.map(async (source) => {
            const font = new FontFace(
              `Oracle-${source.family}`,
              `url(data:font/woff2;base64,${source.base64})`,
              { weight: String(source.weight), style: `normal` }
            )
            await font.load()
            document.fonts.add(font)
          })
        )
        await document.fonts.ready
        if (
          !CSS.supports(`text-box`, `trim-both cap alphabetic`) ||
          !CSS.supports(`font-size-adjust`, `cap-height 1`)
        ) {
          throw new Error(`Native text-box and cap-height adjustment required`)
        }
      }, fontSources())
      return page
    })
    pages.set(dpr, history)
  }
  return history
}
export async function closeBrowser() {
  const captured = [...pages.values()]
  pages.clear()
  await withHistoryCleanup(
    async () => {
      const outcomes = await Promise.allSettled(
        captured.map((history) => history.close())
      )
      const errors = outcomes.flatMap((outcome) =>
        outcome.status === `rejected` ? [outcome.reason] : []
      )
      if (errors.length) throw new AggregateError(errors, `Page cleanup failed`)
    },
    () => host.close()
  )
}
export interface RenderPlan {
  fontId: string
  variant: Variant
  text: string
  dpr: number
  clipping: `self` | `ancestor`
}
// Reuse only loaded, immutable font inputs. Every history gets fresh DOM and
// removes it in finally. Raster pairs keep the identical physical coordinates.
export async function renderStyle(
  plan: RenderPlan,
  declarations: Record<string, string>,
  raster: boolean,
  reference?: { size: number; leading: number },
  signal = historySignal()
) {
  return getHistory(plan.dpr).run(signal, async (page) =>
    withCleanup(
      async () => {
        const result = await page.evaluate(
          ({ plan, declarations, face, reference, anchor }) => {
            const root = document.createElement(`div`)
            root.id = `oracle-fixture`
            root.style.cssText = `position:absolute;left:128px;top:128px;width:max-content;`
            const text = document.createElement(`div`)
            text.style.cssText = `display:block;width:max-content;white-space:pre;margin:0;border:0;padding-inline:64px;letter-spacing:0;`
            text.style.fontFamily = `"Oracle-${plan.fontId}"`
            text.style.fontWeight = String(face.weight)
            text.style.fontStyle = face.style
            for (const [property, value] of Object.entries(declarations))
              text.style.setProperty(property, value)
            const marker = () => {
              const span = document.createElement(`span`)
              // A zero-height inline-block can enlarge a line with negative
              // leading. A zero-font inline marker contributes no line metrics;
              // reset font-size-adjust too, or Chrome retains inherited metrics.
              span.style.cssText = `display:inline;font-size:0;font-size-adjust:none;line-height:0;margin:0;padding:0;vertical-align:baseline;`
              return span
            }
            // Only a trailing marker is used. A leading zero-font marker adds
            // a line-box excess at tight leading in Firefox and Chromium, which
            // is measurement scaffolding rather than layout; the trailing one
            // leaves the box height exact.
            const last = marker()
            const content = document.createElement(`span`)
            content.textContent = plan.text
            const cap = document.createElement(`span`)
            cap.style.cssText = `position:absolute;height:1cap;width:0;visibility:hidden;`
            text.append(content, last, cap)
            root.append(text)
            document.body.append(root)
            const box = text.getBoundingClientRect()
            const end = last.getBoundingClientRect().top - box.top
            const lines = plan.text.split(`\n`).length
            // Height of a one-line copy with the same declarations, so the
            // pitch is (H(n) - H(1)) / (n - 1) and the first baseline is the
            // last baseline less (n - 1) pitches.
            const singleLineHeight = (source: HTMLElement, line: string) => {
              const copy = source.cloneNode(false) as HTMLElement
              copy.textContent = line
              root.append(copy)
              const height = copy.getBoundingClientRect().height
              copy.remove()
              return height
            }
            const advance =
              lines > 1
                ? (box.height -
                    singleLineHeight(text, plan.text.split(`\n`)[0])) /
                  (lines - 1)
                : null
            const start = advance === null ? end : end - (lines - 1) * advance
            const xHeight = (
              family: string,
              weight: number,
              style: string,
              size: number
            ) => {
              // Finest scale that stays under Firefox's canvas saturation
              // (~2048px; 72px at 64x returned 17.06 instead of 39.30).
              const scale = Math.min(64, 1024 / size)
              const context = document.createElement(`canvas`).getContext(`2d`)!
              context.font = `${style} ${weight} ${scale * size}px "${family}"`
              const ink = context.measureText(`x`)
              return (
                (ink.actualBoundingBoxAscent + ink.actualBoundingBoxDescent) /
                scale
              )
            }
            const physicalSize =
              (cap.getBoundingClientRect().height * anchor.unitsPerEm) /
              anchor.capHeight
            let native = null
            if (reference) {
              // Untouched Inter is an independent rendering control: no
              // normalization, trimming or profile declarations are applied.
              const control = document.createElement(`div`)
              control.style.cssText = `position:absolute;left:-10000px;white-space:pre;width:max-content;font-family:Oracle-inter;font-size:${reference.size}px;line-height:${reference.leading};font-weight:${face.weight};font-style:${face.style}`
              const body = document.createElement(`span`),
                capProbe = document.createElement(`span`)
              body.textContent = plan.text
              capProbe.style.cssText = `position:absolute;height:1cap;width:0;visibility:hidden`
              control.append(body, capProbe)
              root.append(control)
              native = {
                cap: capProbe.getBoundingClientRect().height,
                lowercase:
                  capProbe.getBoundingClientRect().height * (1118 / 1490),
                canvasLowercase: xHeight(
                  `Oracle-inter`,
                  face.weight,
                  face.style,
                  reference.size
                ),
                advance:
                  lines > 1
                    ? (control.getBoundingClientRect().height -
                        singleLineHeight(control, plan.text.split(`\n`)[0])) /
                      (lines - 1)
                    : null,
              }
            }
            return {
              native,
              cap: cap.getBoundingClientRect().height,
              lowercase:
                (cap.getBoundingClientRect().height * anchor.xHeight) /
                anchor.capHeight,
              canvasLowercase: xHeight(
                `Oracle-${plan.fontId}`,
                face.weight,
                face.style,
                physicalSize
              ),
              leading: parseFloat(getComputedStyle(text).lineHeight),
              advance,
              above: start,
              below: box.height - end,
              height: box.height,
              clip: {
                x: box.left - 32,
                y: box.top - 32,
                width: Math.ceil(box.width + 64),
                height: Math.ceil(box.height + 64),
              },
            }
          },
          {
            plan,
            declarations,
            face: faceStyle(plan.variant),
            reference,
            anchor: outlineAnchor(plan.fontId, plan.variant),
          }
        )
        let missingPixels = 0
        let referenceInk = 0
        if (raster) {
          const reference = PNG.sync.read(
            await page.screenshot({ clip: result.clip, animations: `disabled` })
          )
          // `clip`, not `hidden`: Firefox 157 re-lays out a tight-leading
          // block that is a scroll container (`hidden` moves its first
          // baseline down by a device row, and grows its height), while
          // `clip` leaves layout unchanged and clips identically in
          // Chromium and WebKit.
          await page.evaluate((clipping) => {
            const root = document.getElementById(`oracle-fixture`)!
            const target = clipping === `self` ? root.firstElementChild! : root
            ;(target as HTMLElement).style.overflow = `clip`
          }, plan.clipping)
          const clipped = PNG.sync.read(
            await page.screenshot({ clip: result.clip, animations: `disabled` })
          )
          for (let i = 0; i < reference.data.length; i += 4) {
            const before = 255 - reference.data[i]
            const after = 255 - clipped.data[i]
            if (before > 32) {
              referenceInk++
              if (before - after > 16) missingPixels++
            }
          }
        }
        return { ...result, missingPixels, referenceInk }
      },
      async () => {
        await page.evaluate(() =>
          document.getElementById(`oracle-fixture`)?.remove()
        )
      }
    )
  )
}
