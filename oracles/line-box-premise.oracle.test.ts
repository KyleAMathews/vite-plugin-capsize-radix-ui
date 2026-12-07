/**
 * Receiving premise: each engine's normal line height and where it places the
 * baseline inside a line box, from the font's own ascent and descent.
 *
 * ```ts
 * // Inter at 18.5px (hhea 1984/494/0 of 2048): A 17.92px, D 4.46px
 * // normal:   Chromium 22px, WebKit 22px, Firefox 23px
 * // baseline in a 27.75px line: Chromium 20px, WebKit 20.59px, Firefox 20.37px
 * ```
 *
 * Measured 2026-12-07 on macOS (Chrome 151, Firefox 157, Playwright WebKit),
 * bundled faces at 12-24px. A, D and G are the hhea ascent, descent and line
 * gap scaled to the font size.
 * - Chromium: normal is round(A) + round(D) + round(G). The baseline is
 *   round(A) plus the half-leading (L - round(A) - round(D)) / 2 floored to a
 *   whole px.
 * - WebKit: normal as Chromium. The baseline uses the exact metrics,
 *   A + (L - A - D) / 2, floored to 1/64px.
 * - Firefox: normal is ceil(A) + ceil(D) + G, except that a font with no
 *   leading at that size (that sum at most the font size) gets 1.2em
 *   (Gecko's kNormalLineHeightFactor). The baseline is
 *   ceil(A) + (L - ceil(A) - ceil(D)) / 2, on Firefox's 1/60px layout unit.
 *   Gecko ceils ascent and descent in gfxFont::CalculateDerivedMetrics.
 * Windows, measured the same day on the ARM64 VM: Chromium is as on macOS;
 * Firefox rounds ascent and descent instead of ceiling them.
 * The engines can disagree by up to about 0.9px on where the same text sits
 * in the same box. Linux is not yet measured, and this oracle says so
 * instead of guessing.
 * Part of the Firefox premise pass (decision by Kyle Mathews, 2026-12-07).
 */
import { afterAll } from "vitest"
import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import type { Browser } from "playwright"
import manifest from "../prototype/dist/manifest.json"
import { launchReceivingBrowser, receivingBrowserChoice } from "./browser-launch"

const require = createRequire(import.meta.url)
const fontkit = createRequire(require.resolve(`@capsizecss/unpack`))(`fontkit`)

let browser: Browser | undefined
afterAll(async () => {
  await browser?.close()
})

const engine = receivingBrowserChoice().engine
// LINE_BOX_PREMISE_AS=darwin judges this platform against another
// platform's model: the way to measure whether a model carries over before
// recording it for this platform.
const platform = process.env.LINE_BOX_PREMISE_AS ?? process.platform
/** One layout unit, rounded up (Chromium and WebKit 1/64px, Gecko 1/60px). */
const unit = 0.02
const sizes = [12, 13.3, 16, 18.5, 24]
const factors = [1, 1.25, 1.5, 2]
const families = [
  `inter`,
  `source-serif-4`,
  `bodoni-moda`,
  `epilogue`,
  `space-mono`,
  `josefin-sans`,
  `outfit`,
]

interface Face {
  family: string
  file: string
  unitsPerEm: number
  ascent: number
  descent: number
  lineGap: number
}
function face(family: string): Face {
  const entry = (
    manifest as { fonts: { id: string; faces: { weight: number; file: string }[] }[] }
  ).fonts.find((f) => f.id === family)
  const record = entry?.faces.find((f) => f.weight === 400)
  if (!record) throw Error(`no 400 face for ${family}`)
  const file = path.resolve(`prototype/dist`, record.file)
  const font = fontkit.openSync(file)
  return {
    family,
    file,
    unitsPerEm: font.unitsPerEm,
    ascent: font.hhea.ascent,
    descent: -font.hhea.descent,
    lineGap: font.hhea.lineGap,
  }
}

interface Sample {
  size: number
  /** null: line-height normal. */
  line: number | null
  height: number
  baseline: number
}

async function measure(f: Face): Promise<Sample[]> {
  browser ??= await launchReceivingBrowser()
  const page = await browser.newPage()
  try {
    await page.setContent(`<!doctype html><body style="margin:0"></body>`)
    return await page.evaluate(
      async ({ family, base64, sizes, factors }) => {
        document.fonts.add(
          await new FontFace(family, `url(data:font/woff2;base64,${base64})`, {
            weight: `400`,
            style: `normal`,
          }).load()
        )
        await document.fonts.ready
        const out = []
        for (const size of sizes)
          for (const line of [null, ...factors.map((k) => size * k)]) {
            const block = document.createElement(`div`)
            block.style.cssText = `font-family:${JSON.stringify(family)};font-size:${size}px;font-weight:400;line-height:${line === null ? `normal` : `${line}px`};width:max-content`
            // A trailing zero-size marker on the baseline: a leading one
            // inflates tight line boxes (measured in both engines).
            block.innerHTML = `Hgyp<span style="display:inline-block;width:0;height:0;vertical-align:baseline"></span>`
            document.body.append(block)
            const box = block.getBoundingClientRect()
            const marker = (block.lastChild as HTMLElement).getBoundingClientRect()
            out.push({ size, line, height: box.height, baseline: marker.top - box.top })
            block.remove()
          }
        return out
      },
      {
        family: f.family,
        base64: fs.readFileSync(f.file).toString(`base64`),
        sizes,
        factors,
      }
    )
  } finally {
    await page.close()
  }
}

type Model = (f: Face, size: number, line: number | null) => { height: number; baseline: number }

/** The measured macOS models; other platforms are not established. */
const models: Record<string, Model> = {
  "darwin/chromium": (f, size, line) => {
    const k = size / f.unitsPerEm
    const a = Math.round(f.ascent * k),
      d = Math.round(f.descent * k)
    const height = line ?? a + d + Math.round(f.lineGap * k)
    return { height, baseline: a + Math.floor((height - a - d) / 2) }
  },
  "darwin/webkit": (f, size, line) => {
    const k = size / f.unitsPerEm
    const a = f.ascent * k,
      d = f.descent * k
    const height =
      line ?? Math.round(a) + Math.round(d) + Math.round(f.lineGap * k)
    return { height, baseline: Math.floor((a + (height - a - d) / 2) * 64) / 64 }
  },
  "darwin/firefox": (f, size, line) => gecko(f, size, line, Math.ceil),
  // Windows Chromium matches macOS (measured 2026-12-07, Chrome on the ARM64 VM).
  "win32/chromium": (f, size, line) => models[`darwin/chromium`](f, size, line),
  // Windows Firefox rounds ascent and descent instead of ceiling them.
  "win32/firefox": (f, size, line) => gecko(f, size, line, Math.round),
}
/**
 * Gecko: ascent and descent are made whole (ceil on macOS, round on Windows);
 * a font whose ascent, descent and line gap leave no leading (sum at most the
 * font size) gets 1.2em for normal; the baseline centers the whole metrics.
 */
function gecko(
  f: Face,
  size: number,
  line: number | null,
  whole: (x: number) => number
) {
  const k = size / f.unitsPerEm
  const a = whole(f.ascent * k),
    d = whole(f.descent * k),
    g = f.lineGap * k
  const height = line ?? (a + d + g <= size ? 1.2 * size : a + d + g)
  return { height, baseline: a + (height - a - d) / 2 }
}

const law = `line box`
oracleProperty({
  id: `line-box-premise`,
  owns: [`src/typography/text-style.ts#createTextStyle`],
  law: {
    statement: `For every face, size and line height, the engine's normal line height and the baseline's offset inside a line box follow that engine's measured model from the font's hhea ascent, descent and line gap, within one layout unit (${unit}px): Chromium rounds each metric and floors the half-leading to whole px; WebKit rounds each metric for normal and centers the exact metrics, floored to 1/64px; Firefox makes ascent and descent whole (ceil on macOS, round on Windows), gives a leadingless font 1.2em, and centers the whole metrics.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-07: measure each engine primitive the models rely on (the Firefox premise pass), then model it.`,
    limits: `Measured on macOS (Chromium, Firefox, WebKit) and Windows (Chromium, Firefox); on Linux the oracle reports the premise as not established. Seven bundled faces at weight 400 (hhea metrics; none sets USE_TYPO_METRICS), sizes 12-24px, normal and 1-2em line heights, one line, DPR 1. Inline boxes, mixed fonts, fallback glyphs and ascent/descent overrides are not covered.`,
  },
  histories: {
    enumerated: families.map((family) => ({ family })),
    states: [`measured`],
  },
  reached: () => [`measured`],
  model: () => ({ key: `${platform}/${engine}` }),
  label: (h: { family: string }) => h.family,
  driver: async (h, observe) => observe(`measured`, await measure(face(h.family))),
  check: (h, trace) => {
    const model = models[`${platform}/${engine}`]
    if (!model)
      return violation(
        `measured`,
        `premise not established for ${platform}/${engine}`,
        law
      )
    const samples = trace.find((t) => t.checkpoint === `measured`)?.value as
      | Sample[]
      | undefined
    if (!samples?.length) return violation(`measured`, `no samples`, law)
    const f = face(h.family)
    for (const s of samples) {
      const e = model(f, s.size, s.line)
      const where = `${h.family} ${s.size}px, line-height ${s.line === null ? `normal` : `${s.line.toFixed(3)}px`}`
      if (Math.abs(s.height - e.height) > unit)
        return violation(
          `measured`,
          `${where}: line box ${s.height.toFixed(3)}px, model ${e.height.toFixed(3)}px (${platform}/${engine})`,
          law,
          { actual: s.height, expected: e.height }
        )
      if (Math.abs(s.baseline - e.baseline) > unit)
        return violation(
          `measured`,
          `${where}: baseline ${s.baseline.toFixed(3)}px, model ${e.baseline.toFixed(3)}px (${platform}/${engine})`,
          law,
          { actual: s.baseline, expected: e.baseline }
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `a baseline half a pixel low`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: (t.value as Sample[]).map((s) => ({
                  ...s,
                  baseline: s.baseline + 0.5,
                })),
              }
            : t
        ),
    },
    {
      name: `a normal line one pixel taller`,
      law,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `measured`
            ? {
                ...t,
                value: (t.value as Sample[]).map((s) =>
                  s.line === null ? { ...s, height: s.height + 1 } : s
                ),
              }
            : t
        ),
    },
  ],
  timeout: 120000,
})
