/**
 * Receiving premise: how far a single-line text input honors its authored
 * line height.
 *
 * ```ts
 * // <input style="font: 18.5px 'Bodoni Moda'; line-height: 22.2px; padding: 0; border: 0">
 * // Chrome:  content box 22.2px (authored is above 1em), computed "22.2px"
 * // Firefox: content box 28px (normal), computed "28px"
 * ```
 *
 * Measured 2026-12-07 (Chrome 151, Firefox 157 and Playwright WebKit on
 * macOS, bundled faces):
 * - Chromium: the inner editor gets the font's normal line height when
 *   round(font-size) >= trunc(line-height), so 16.5px at 16px is normal too
 *   (TextControlInnerEditorElement::CustomStyleForLayoutObject, read
 *   2026-12-07); otherwise the authored value is kept, even below normal.
 *   The computed line-height is the authored value either way. (A fixed
 *   height taller than the line height also resets it; not covered here.)
 * - Firefox: the line box is max(authored, normal), and the computed
 *   line-height reports that value.
 * - WebKit: the line box is max(authored, normal), like Firefox, but the
 *   computed line-height is the authored value, like Chromium.
 * So between 1em and normal the engines render differently, and a model that
 * reads an input's computed line-height sees Firefox's clamp but not
 * Chromium's.
 *
 * The premise is measured, not derived from font metrics: `normal` is the
 * height of a block with the same font, size and line-height: normal, in the
 * same engine (engines round normal differently: Chrome on macOS to whole
 * px). Part of the Firefox premise pass (decision by Kyle Mathews, 2026-12-07:
 * measure each engine primitive, then model it).
 */
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import type { Browser } from "playwright"
import { codeFontSources } from "./code-font-inputs"
import {
  launchReceivingBrowser,
  receivingBrowserChoice,
} from "./browser-launch"

let browser: Browser | undefined
afterAll(async () => {
  await browser?.close()
})

const engine = receivingBrowserChoice().engine
/** One layout unit (Chromium 1/64px, Gecko 1/60px), rounded up. */
const unit = 0.02
const sizes = [12, 16, 18.5, 24]
const factors = [0.6, 0.8, 1, 1.1, 1.2, 1.5]
/** Authored line heights just above the size: Chromium truncates before comparing. */
const offsets = [0.5, 0.99, 1]
const families = [
  `inter`,
  `source-serif-4`,
  `bodoni-moda`,
  `epilogue`,
  `space-mono`,
]

interface History {
  family: string
}
interface Sample {
  size: number
  authored: number
  /** Height of a same-font block with line-height: normal. */
  normal: number
  /** Content-box height of the input (no padding, border or fixed height). */
  box: number
  /** getComputedStyle(input).lineHeight, in px. */
  computed: number
}

async function measure(family: string): Promise<Sample[]> {
  browser ??= await launchReceivingBrowser()
  const page = await browser.newPage()
  try {
    const face = codeFontSources().find(
      (f) => f.family === family && f.weight === 400 && f.style === `normal`
    )
    if (!face) throw Error(`no 400 normal face for ${family}`)
    await page.setContent(
      `<!doctype html><html lang="en"><body style="margin:0"></body>`
    )
    return await page.evaluate(
      async ({ face, sizes, factors, offsets }) => {
        document.fonts.add(
          await new FontFace(
            face.family,
            `url(data:font/woff2;base64,${face.base64})`,
            { weight: `400`, style: `normal` }
          ).load()
        )
        await document.fonts.ready
        const font = (size: number) =>
          `font-family:${JSON.stringify(face.family)};font-size:${size}px;font-weight:400;font-style:normal`
        const out = []
        for (const size of sizes) {
          const block = document.createElement(`div`)
          block.style.cssText = `${font(size)};line-height:normal;display:block;width:max-content`
          block.textContent = `Hgyp`
          document.body.append(block)
          const normal = block.getBoundingClientRect().height
          block.remove()
          for (const authored of [
            ...factors.map((k) => size * k),
            ...offsets.map((o) => size + o),
          ]) {
            const input = document.createElement(`input`)
            input.value = `Hgyp`
            input.style.cssText = `${font(size)};line-height:${authored}px;padding:0;border:0;margin:0;height:auto;min-height:0;box-sizing:content-box;appearance:none;display:block`
            document.body.append(input)
            out.push({
              size,
              authored,
              normal,
              box: input.getBoundingClientRect().height,
              computed: parseFloat(getComputedStyle(input).lineHeight),
            })
            input.remove()
          }
        }
        return out
      },
      { face, sizes, factors, offsets }
    )
  } finally {
    await page.close()
  }
}

const law = `input line height`
oracleProperty({
  id: `input-line-height-premise`,
  owns: [`src/typography/control-layout.ts#createControlInputStyle`],
  law: {
    statement: `For every single-line text input with no padding, border or fixed height, its line box is, within one layout unit (${unit}px): in Chromium, the font's normal line height when round(font-size) >= trunc(authored line-height), else the authored value; in Firefox and WebKit, max(authored, normal). Firefox's computed line-height is that line box; Chromium's and WebKit's is the authored value.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-07: measure each engine primitive the models rely on (the Firefox premise pass), then model it.`,
    limits: `Chromium, Firefox and WebKit as measured on macOS; other OSes run in CI. Five bundled web faces at weight 400, sizes 12-24px, authored line heights 0.6-1.5em and 1em + 0.5, 0.99 and 1px, DPR 1, the configured browser on its OS. normal is measured on a same-font block in the same engine, not predicted from font metrics. No multi-line controls, textareas, selects or buttons.`,
  },
  histories: {
    enumerated: families.map((family) => ({ family })),
    states: [`measured`],
  },
  reached: () => [`measured`],
  model: () => ({ engine }),
  label: (h: History) => h.family,
  driver: async (h, observe) => observe(`measured`, await measure(h.family)),
  check: (h, trace) => {
    const samples = trace.find((t) => t.checkpoint === `measured`)?.value as
      | Sample[]
      | undefined
    if (!samples?.length) return violation(`measured`, `no samples`, law)
    for (const s of samples) {
      const line =
        engine === `chromium`
          ? // TextControlInnerEditorElement::CustomStyleForLayoutObject:
            // normal when round(font-size) >= trunc(line-height).
            Math.floor(s.size + 0.5) >= Math.trunc(s.authored + 1e-9)
            ? s.normal
            : s.authored
          : Math.max(s.authored, s.normal)
      const where = `${h.family} ${s.size}px, authored ${s.authored.toFixed(3)}px, normal ${s.normal.toFixed(3)}px`
      if (Math.abs(s.box - line) > unit)
        return violation(
          `measured`,
          `${where}: line box ${s.box.toFixed(3)}px, expected ${line.toFixed(3)}px`,
          law,
          { actual: s.box, expected: line }
        )
      const reported = engine === `firefox` ? s.box : s.authored
      if (Math.abs(s.computed - reported) > unit)
        return violation(
          `measured`,
          `${where}: computed line-height ${s.computed.toFixed(3)}px, expected ${reported.toFixed(3)}px (${engine})`,
          law,
          { actual: s.computed, expected: reported }
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `an input honoring a line height below normal`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: (t.value as Sample[]).map((s) =>
                  s.authored < s.normal ? { ...s, box: s.authored } : s
                ),
              }
            : t
        ),
    },
    {
      name: `a computed line-height one px off`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: (t.value as Sample[]).map((s) => ({
                  ...s,
                  computed: s.computed + 1,
                })),
              }
            : t
        ),
    },
  ],
  timeout: 120000,
})
