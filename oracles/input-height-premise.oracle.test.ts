/**
 * Receiving premise: how a text input's height declaration changes its line
 * box, and which probe reproduces an input's baseline.
 *
 * ```ts
 * // Inter 16px, line-height 25.6px, content 34.6px:
 * // height: 34.6px              → Chromium lays the line out at normal
 * // min/max-height: 34.6px      → every engine keeps 25.6px
 * ```
 *
 * Chromium's TextControlInnerEditorElement::CustomStyleForLayoutObject
 * (third_party/blink/renderer/core/html/forms/text_control_inner_elements.cc,
 * read 2026-12-07): "we remove line-height if the INPUT fixed height is taller
 * than the line-height", when the height property is a fixed length (or a
 * percentage) above the computed line-height. A min-height or max-height is
 * not the height property, so an input held by min/max-height keeps its
 * authored line-height. WebKit's RenderTextControlSingleLine makes the same
 * substitution (Blink inherited it); Firefox makes none. In WebKit it shows
 * only when the line-height is above normal, since WebKit never lets an
 * input's line box go below normal anyway.
 *
 * The probe that measures an input's baseline for the placement and paint
 * oracles must therefore hold its height the way the input does
 * (input-probe.ts#holdHeight). This premise measures real inputs, not
 * probes: each input's baseline comes from a marker on its own line, and its
 * paint from the screenshot.
 *
 * Measured 2026-12-12 on macOS: a probe given a fixed height where the input's
 * is auto measures the baseline 0.5 CSS px low in Chromium (0-2 device rows at
 * 1.25x), and a probe held by min/max-height predicts the painted ink at every
 * sub-pixel position.
 */
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import type { Browser } from "playwright"
import {
  launchReceivingBrowser,
  receivingBrowserChoice,
} from "./browser-launch"
import { codeFontSources } from "./code-font-inputs"
import { holdHeight } from "./input-probe"
import { PNG } from "pngjs"

let browser: Browser | undefined
afterAll(async () => {
  await browser?.close()
})

const engine = receivingBrowserChoice().engine
/** One layout unit, rounded up (Chromium and WebKit 1/64px, Gecko 1/60px). */
const unit = 0.02
/** The paint clause's device pixel ratio: fractional, where half a pixel shows. */
const dpr = 1.25
const families = [`inter`, `source-serif-4`, `bodoni-moda`, `epilogue`]
const sizes = [11.5, 16, 18.5]
const factors = [0.8, 1.25, 1.6]
const positions = 12

interface History {
  family: string
  size: number
  factor: number
}
interface Measured {
  /** Baselines below the content-box top, CSS px. */
  fixed: number
  held: number
  normal: number
  /** The same baselines as probes measure them, from each input. */
  probeOfFixed: number
  probeOfHeld: number
  /** The old method: a fixed-height clone of the held input. */
  fixedCloneOfHeld: number
  /** Painted ink top, real input minus reference, device rows, per position. */
  probe: number[]
  fixedClone: number[]
}

async function measure(h: History): Promise<Measured> {
  browser ??= await launchReceivingBrowser()
  const page = await browser.newPage({
    deviceScaleFactor: dpr,
    viewport: { width: 600, height: 400 },
  })
  try {
    const face = codeFontSources().find(
      (f) => f.family === h.family && f.weight === 400 && f.style === `normal`
    )!
    await page.setContent(
      `<!doctype html><html lang="en"><body style="margin:0;background:#fff"></body></html>`
    )
    await page.evaluate(`window.holdHeight = ${holdHeight.toString()}`)
    await page.evaluate(
      async (f) => {
        document.fonts.add(
          await new FontFace(
            f.family,
            `url(data:font/woff2;base64,${f.base64})`,
            {
              weight: `400`,
              style: `normal`,
            }
          ).load()
        )
        await document.fonts.ready
      },
      { family: face.family, base64: face.base64 }
    )
    const line = h.size * h.factor,
      content = line + 9
    const font = `font:${h.size}px ${JSON.stringify(h.family)};`
    const layout = await page.evaluate(
      ({ font, line, content }) => {
        // Three real inputs on one line, each with a baseline marker.
        const hold = (
          window as unknown as {
            holdHeight: (p: HTMLElement, i: HTMLElement, h: number) => void
          }
        ).holdHeight
        // An input's baseline below its content-box top, from a marker on
        // its own line; then the same as a probe made from it measures it.
        const lineOf = (el: HTMLElement) => {
          const lane = document.createElement(`div`)
          lane.style.cssText = `position:absolute;left:0;top:0;font-size:0;line-height:0;white-space:nowrap`
          const marker = document.createElement(`span`)
          marker.style.cssText = `display:inline-block;vertical-align:baseline;width:0;height:0`
          lane.append(el, marker)
          document.body.append(lane)
          return {
            lane,
            baseline:
              marker.getBoundingClientRect().top -
              el.getBoundingClientRect().top -
              6,
          }
        }
        const real = (css: string) => {
          const input = document.createElement(`input`)
          input.value = `H`
          input.style.cssText = `display:inline-block;vertical-align:baseline;margin:0;border:0;padding:6px 4px;box-sizing:content-box;width:120px;${font}${css}`
          return input
        }
        const probeOf = (input: HTMLInputElement, held: boolean) => {
          const rect = input.getBoundingClientRect()
          const clone = document.createElement(`input`)
          clone.value = `H`
          clone.style.cssText = `all:initial;display:inline-block;vertical-align:baseline;margin:0;border:0;padding:6px 4px;box-sizing:border-box;width:${rect.width}px;${font}line-height:${input.style.lineHeight};`
          // As the fixtures' probes do: the input's own appearance.
          clone.style.appearance = getComputedStyle(input).appearance
          if (held) hold(clone, input, rect.height)
          else clone.style.height = `${rect.height}px`
          const { lane, baseline } = lineOf(clone)
          lane.remove()
          return baseline
        }
        const measureReal = (css: string) => {
          const input = real(css)
          const { lane, baseline } = lineOf(input)
          const probe = probeOf(input, true),
            fixedClone = probeOf(input, false)
          lane.remove()
          return { baseline, probe, fixedClone }
        }
        const fixed = measureReal(`line-height:${line}px;height:${content}px`)
        const held = measureReal(
          `line-height:${line}px;height:auto;min-height:${content}px;max-height:${content}px`
        )
        const normal = measureReal(
          `line-height:normal;height:auto;min-height:${content}px;max-height:${content}px`
        )
        return {
          fixed: fixed.baseline,
          held: held.baseline,
          normal: normal.baseline,
          probeOfFixed: fixed.probe,
          probeOfHeld: held.probe,
          fixedCloneOfHeld: held.fixedClone,
        }
      },
      { font, line, content }
    )
    const probe: number[] = [],
      fixedClone: number[] = []
    for (let k = 0; k < positions; k++) {
      await page.evaluate(
        ({ font, line, content, top }) => {
          document.body.innerHTML = ``
          // The real input holds its height as the library's editors do.
          const input = document.createElement(`input`)
          input.value = `HHHH`
          input.style.cssText = `position:absolute;left:10px;top:${top}px;width:120px;margin:0;border:0;padding:6px 4px;box-sizing:content-box;background:#fff;color:#000;caret-color:transparent;outline:none;${font}line-height:${line}px;height:auto;min-height:${content}px;max-height:${content}px;`
          document.body.append(input)
          const rect = input.getBoundingClientRect()
          // A probe in an off-screen lane, held either way; a reference text
          // block is placed at each predicted baseline.
          const predict = (held: boolean) => {
            const lane = document.createElement(`div`)
            lane.style.cssText = `position:fixed;left:-20000px;top:0;font-size:0;line-height:0;white-space:nowrap`
            const clone = document.createElement(`input`)
            clone.value = `H`
            clone.style.cssText = `all:initial;display:inline-block;vertical-align:baseline;margin:0;border:0;padding:6px 4px;box-sizing:border-box;${font}line-height:${line}px;`
            clone.style.width = `${rect.width}px`
            if (held)
              (
                window as unknown as {
                  holdHeight: (
                    p: HTMLElement,
                    i: HTMLElement,
                    h: number
                  ) => void
                }
              ).holdHeight(clone, input, rect.height)
            else clone.style.height = `${rect.height}px`
            const marker = document.createElement(`span`)
            marker.style.cssText = `display:inline-block;vertical-align:baseline;width:0;height:0`
            lane.append(clone, marker)
            document.body.append(lane)
            const b =
              marker.getBoundingClientRect().top -
              clone.getBoundingClientRect().top +
              rect.top
            lane.remove()
            return b
          }
          for (const [i, held] of [true, false].entries()) {
            const b = predict(held)
            const ref = document.createElement(`div`)
            ref.style.cssText = `position:absolute;left:${200 + i * 160}px;top:0;white-space:pre;color:#000;line-height:1.5;${font}`
            ref.innerHTML = `HHHH<span style="display:inline-block;vertical-align:baseline;width:0;height:0"></span>`
            document.body.append(ref)
            ref.style.top = `${b - ((ref.lastChild as HTMLElement).getBoundingClientRect().top - ref.getBoundingClientRect().top)}px`
          }
        },
        { font, line, content, top: 40 + k / positions }
      )
      const png = PNG.sync.read(await page.screenshot())
      const inkTop = (x0: number, x1: number) => {
        for (let y = 0; y < png.height; y++)
          for (let x = Math.round(x0 * dpr); x < Math.round(x1 * dpr); x++) {
            const i = (y * png.width + x) * 4
            if (
              png.data[i] < 90 &&
              png.data[i + 1] < 90 &&
              png.data[i + 2] < 90
            )
              return y
          }
        return Number.NaN
      }
      const real = inkTop(10, 130)
      probe.push(real - inkTop(200, 330))
      fixedClone.push(real - inkTop(360, 490))
    }
    return { ...layout, probe, fixedClone }
  } finally {
    await page.close()
  }
}

const law = `input height`
oracleProperty({
  id: `input-height-premise`,
  owns: [`src/typography/native-inputs.ts#normalizeControlInputs`],
  law: {
    statement: `For every face, size and line height of a text input whose content box is taller than its line height: in Chromium and WebKit an input whose height property is that fixed length lays its line out at line-height normal, while an input held at the same height by min/max-height keeps its line-height, within one layout unit (${unit}px); Firefox keeps the line-height either way; a probe made by input-probe.ts#holdHeight from a fixed-height or a min/max-held input measures that input's own baseline within one layout unit; and such a probe predicts where a min/max-held input paints its text within one device row at ${dpr}x at every sub-pixel position tested.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-11: close the blind spot the placement law shared with the library's probe, with a premise that depends on no probe. Blink: TextControlInnerEditorElement::CustomStyleForLayoutObject.`,
    limits: `Four bundled faces at weight 400, sizes 11.5-18.5px, line heights 0.8-1.6em, 9px taller content boxes, ${positions} sub-pixel positions at ${dpr}x, the configured browser on its OS. Percentage heights, textareas and other input types are not covered.`,
  },
  histories: {
    enumerated: families.flatMap((family) =>
      sizes.flatMap((size) =>
        factors.map((factor) => ({ family, size, factor }))
      )
    ),
    states: [`measured`],
  },
  reached: () => [`measured`],
  model: () => ({ engine }),
  label: (h: History) => `${h.family} ${h.size}px × ${h.factor}`,
  driver: async (h, observe) => observe(`measured`, await measure(h)),
  check: (h, trace) => {
    const m = trace.find((t) => t.checkpoint === `measured`)?.value as
      | Measured
      | undefined
    if (!m) return violation(`measured`, `no measurement`, law)
    const where = `${h.family} ${h.size}px × ${h.factor} (${engine})`
    // Chromium and WebKit swap in normal; Firefox does not.
    const swaps = engine !== `firefox`
    const expected = swaps ? m.normal : m.held
    if (!(Math.abs(m.fixed - expected) <= unit))
      return violation(
        `measured`,
        `${where}: fixed-height baseline ${m.fixed.toFixed(3)}px, expected the ${swaps ? `normal` : `held`} one ${expected.toFixed(3)}px (held ${m.held.toFixed(3)}, normal ${m.normal.toFixed(3)})`,
        law,
        { actual: m.fixed, expected }
      )
    for (const [name, probe, real] of [
      [`fixed-height`, m.probeOfFixed, m.fixed],
      [`min/max-held`, m.probeOfHeld, m.held],
    ] as const)
      if (!(Math.abs(probe - real) <= unit))
        return violation(
          `measured`,
          `${where}: the probe of a ${name} input measures ${probe.toFixed(3)}px, the input's own baseline is ${real.toFixed(3)}px`,
          law,
          { actual: probe, expected: real }
        )
    const off = m.probe.find((d) => !(Math.abs(d) <= 1))
    if (off !== undefined)
      return violation(
        `measured`,
        `${where}: the held probe mispredicts the painted ink by ${off} device rows (${JSON.stringify(m.probe)})`,
        law
      )
    return pass
  },
  calibrations: [
    {
      name: `a fixed-height baseline half a pixel low`,
      law,
      history: { enumerated: 4 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: {
                  ...(t.value as Measured),
                  fixed: (t.value as Measured).fixed + 0.5,
                },
              }
            : t
        ),
    },
    // The old method: a probe given a fixed height. It mispredicts only in
    // Chromium, where the fixed height swaps the line box.
    ...(engine === `chromium`
      ? [
          {
            name: `a fixed-height probe`,
            law,
            history: { enumerated: 1 },
            corrupt: (trace: { checkpoint: string; value: unknown }[]) =>
              trace.map((t) =>
                t.checkpoint === `measured`
                  ? {
                      ...t,
                      value: {
                        ...(t.value as Measured),
                        probeOfHeld: (t.value as Measured).fixedCloneOfHeld,
                        probe: (t.value as Measured).fixedClone,
                      },
                    }
                  : t
              ),
          },
        ]
      : []),
  ],
  timeout: 300000,
})
