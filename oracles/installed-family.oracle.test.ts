/**
 * An installed copy of a loaded family is used as each engine uses it. The
 * manifest ships only regular and bold, so italics are styles the page
 * doesn't supply. When the visitor's machine has the family installed with
 * that style, WebKit draws it with the installed face; Chromium and Firefox
 * synthesize it from the loaded upright face. Elsewhere every engine
 * synthesizes from the loaded face.
 *
 * ```ts
 * // macOS ships PT Sans Italic; our @font-face supplies 400 and 700 normal.
 * `font: italic 400 32px "PT Sans"` // WebKit → 221.79px (installed italic)
 * `font: italic 400 32px "PT Sans"` // Chromium, Firefox → loaded upright advances
 * ```
 *
 * Installation is read from evidence on the machine running the test, twice:
 * the system font directories (fontkit, independent of any browser), and a
 * browser probe that renders the family with no @font-face over a serif and
 * a monospace fallback: equal widths mean the family itself drew both. Expected widths come from the face files'
 * own advances. A runner with no installed copy of any manifest family with a
 * missing style leaves the `installed` state unreached: reported, not passed.
 */
import fs from "node:fs"
import { createRequire } from "node:module"
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import type { Browser } from "playwright"
import manifest from "../prototype/dist/manifest.json"
import { launchReceivingBrowser } from "./browser-launch"
import { installedFace, runUnits, type FontkitFont } from "./installed-fonts"
import { enginePremise, textAdvance } from "./platform-text"
import { standardsDocument } from "./standards-document"

const require = createRequire(import.meta.url)
const fontkit = createRequire(require.resolve(`@capsizecss/unpack`))(
  `fontkit`
) as { openSync(file: string): FontkitFont }

const text = `Hamburgefonstiv`
const size = 32
type Engine = `chromium` | `firefox` | `webkit`
// WebKit runs on macOS only, as in the other all-engine oracles: Safari has no
// Linux build, and some Linux hosts can't launch Playwright's Linux WebKit.
const engines: readonly Engine[] =
  process.platform === `linux`
    ? [`chromium`, `firefox`]
    : [`chromium`, `firefox`, `webkit`]
type History = { family: string; id: string; weight: number; engine: Engine }

// Every manifest family with a weight but no italic at that weight.
const missing = manifest.fonts.flatMap((f) =>
  f.faces
    .filter(
      (face) =>
        face.style === `normal` &&
        !f.faces.some((o) => o.style === `italic` && o.weight === face.weight)
    )
    .map((face) => ({
      family: f.family,
      id: f.id,
      weight: face.weight,
      file: `prototype/dist/${face.file}`,
    }))
)
const cases: History[] = missing.flatMap((m) =>
  engines.map((engine) => ({
    family: m.family,
    id: m.id,
    weight: m.weight,
    engine,
  }))
)
const loaded = (h: History) =>
  missing.find((m) => m.id === h.id && m.weight === h.weight)!
const installed = (h: History) => installedFace(h.family, h.weight, `italic`)

const browsers = new Map<Engine, Promise<Browser>>()
afterAll(async () => {
  for (const browser of browsers.values()) await (await browser).close()
})

const run = `font-kerning:none;font-feature-settings:'kern' 0,'liga' 0,'calt' 0;font-variant-ligatures:none;font-optical-sizing:none;white-space:pre;position:absolute`

/** The face the engine draws with, and the width it gives the run. */
function expectation(h: History) {
  const own = installed(h)
  const face =
    h.engine === `webkit` && own
      ? { source: `installed`, font: own.font }
      : { source: `synthesized`, font: fontkit.openSync(loaded(h).file) }
  const units = runUnits(face.font, text)
  const advance = textAdvance(
    size,
    units,
    face.font.unitsPerEm,
    text.length,
    2,
    enginePremise(h.engine)
  )
  // Firefox rounds each glyph's advance to a whole app unit (1/60px).
  const allowance =
    advance.allowance + (h.engine === `firefox` ? text.length / 120 : 0)
  return {
    installed: !!own,
    source: face.source,
    width: advance.expected,
    allowance,
  }
}

const installedCase = cases.findIndex(
  (h) => h.engine === `webkit` && installed(h)
)
const synthesizedCase = cases.findIndex(
  (h) => h.engine === `chromium` && !installed(h)
)

oracleProperty({
  id: `installed-family`,
  owns: [`oracles/installed-fonts.ts#installedFace`],
  law: {
    statement: `An installed copy of a loaded family is used as each engine uses it: WebKit draws a style the page doesn't supply with the installed face, Chromium and Firefox synthesize it from the loaded face, and without an installed copy every engine synthesizes from the loaded face.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-08: an installed copy of a loaded family is used as each engine uses it (WebKit fills missing styles from it); visitors needn't download extra fonts, and designers expect their installed fonts to be used.`,
    limits: `Manifest families' missing italic at each loaded weight, one Latin run at 32px without kerning or ligatures, judged by advance width; installation read from the system font directories and a browser probe on the machine running the test. Other missing styles (weights, stretches), fallback chains and installed copies that differ from the loaded version beyond their missing style are not covered.`,
  },
  histories: { enumerated: cases, states: [`installed`, `not-installed`] },
  reached: (h) => [installed(h) ? `installed` : `not-installed`],
  model: (h) => expectation(h),
  driver: async (h, observe) => {
    if (!browsers.has(h.engine))
      browsers.set(h.engine, launchReceivingBrowser(h.engine))
    const page = await (await browsers.get(h.engine)!).newPage()
    try {
      const body = fs.readFileSync(loaded(h).file).toString(`base64`)
      await page.setContent(
        standardsDocument(
          // The page supplies the upright face only, as the library does.
          `<style>@font-face{font-family:"${h.family}";src:url(data:font/woff2;base64,${body});font-weight:${h.weight};font-style:normal}</style>` +
            `<span id="run" style="font:italic ${h.weight} ${size}px '${h.family}';${run}">${text}</span>`
        )
      )
      // The system probe names the family with no @font-face of its own: a
      // separate page, so the loaded rule can't answer for it.
      const probe = await (await browsers.get(h.engine)!).newPage()
      let serifWidth: number, monoWidth: number
      try {
        await probe.setContent(
          standardsDocument(
            `<span id="serif" style="font:italic ${h.weight} ${size}px '${h.family}', serif;${run}">${text}</span><span id="mono" style="font:italic ${h.weight} ${size}px '${h.family}', monospace;${run}">${text}</span>`
          )
        )
        ;[serifWidth, monoWidth] = await probe.evaluate(async () => {
          await document.fonts.ready
          return [`serif`, `mono`].map(
            (id) => document.getElementById(id)!.getBoundingClientRect().width
          )
        })
      } finally {
        await probe.close()
      }
      const width = await page.evaluate(async () => {
        for (const face of [...document.fonts]) await face.load()
        await document.fonts.ready
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        )
        return document.getElementById(`run`)!.getBoundingClientRect().width
      })
      observe(`rendered`, {
        // Installed: the family draws both spans, whatever their fallback.
        browserInstalled: Math.abs(serifWidth - monoWidth) <= 0.01,
        width,
      })
    } finally {
      await page.close()
    }
  },
  check: (h, trace, expected) => {
    const v = trace[0]?.value as
      | { browserInstalled: boolean; width: number }
      | undefined
    const m = expected as ReturnType<typeof expectation>
    if (!v) return violation(`rendered`, `no observation`, `installed family`)
    if (v.browserInstalled !== m.installed)
      return violation(
        `rendered`,
        `${h.family} ${h.weight} italic in ${h.engine}: the browser ${v.browserInstalled ? `finds` : `doesn't find`} an installed copy, the font directories ${m.installed ? `have` : `don't have`} one`,
        `installed family`
      )
    return Math.abs(v.width - m.width) <= m.allowance
      ? pass
      : violation(
          `rendered`,
          `${h.family} ${h.weight} italic in ${h.engine}: width ${v.width} vs ${m.source} ${m.width.toFixed(3)} (±${m.allowance.toFixed(3)})`,
          `installed family`
        )
  },
  calibrations: [
    ...(synthesizedCase >= 0
      ? [
          {
            name: `installed face drawn where the loaded face synthesizes`,
            law: `installed family`,
            history: { enumerated: synthesizedCase },
            corrupt: (trace: readonly { value: unknown }[]) =>
              trace.map((o) => {
                const v = o.value as { width: number }
                return { ...o, value: { ...v, width: v.width * 0.94 } }
              }),
          },
        ]
      : []),
    ...(installedCase >= 0
      ? [
          {
            name: `WebKit synthesizes instead of using the installed face`,
            law: `installed family`,
            history: { enumerated: installedCase },
            corrupt: (trace: readonly { value: unknown }[]) =>
              trace.map((o) => {
                const h = cases[installedCase]
                const synthesized =
                  (runUnits(fontkit.openSync(loaded(h).file), text) * size) /
                  fontkit.openSync(loaded(h).file).unitsPerEm
                return {
                  ...o,
                  value: { ...(o.value as object), width: synthesized },
                }
              }),
          },
          {
            name: `browser misses the installed copy`,
            law: `installed family`,
            history: { enumerated: installedCase },
            corrupt: (trace: readonly { value: unknown }[]) =>
              trace.map((o) => ({
                ...o,
                value: { ...(o.value as object), browserInstalled: false },
              })),
          },
        ]
      : []),
  ],
})
