// Browser fixture for the input line-box law. Each host renders one native
// single-line text input with the library's own generated CSS, at the body
// size. Measurements are taken in the page; the Node driver only supplies the
// font faces and anchors.
import React from "react"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import * as R from "@radix-ui/themes"
import "@radix-ui/themes/styles.css"
import { ThemeProvider, createTheme, TextField } from "@mui/material"
import { Typography } from "../src/typography/typography"
import { createRadixThemeOptions } from "../src/typography/radix"
import { createMuiThemeOptions } from "../src/typography/mui"
import { createShadcnThemeOptions } from "../src/typography/shadcn"
import { createBaseUIThemeOptions } from "../src/typography/base-ui"
import {
  normalizeControlInputs,
  observeControlInputs,
} from "../src/typography/browser"

export interface LineBoxPlan {
  family: string
  base: number
  leading: number
  anchors: unknown[]
}
export interface LineBoxSample {
  host: string
  /** Theme scale step whose --font-size-n matches the input (0 when none). */
  step: number
  /** Computed font size of the input, px. */
  fontSize: number
  /** Selected-face correction, unused by the expectation. */
  fontScale: number
  /** The theme's --type-line-height-n for that step, px. */
  expected: number
  /** Height of the input's content box (border box minus padding and border). */
  content: number
  /** Computed line-height reported by the browser, px. */
  computedLineHeight: number
  /** Editor baseline below the content top, from a fresh lane input. */
  baseline: number
  /** Same font, line-height = expected, in a plain block. */
  blockBaseline: number
  /** Real input's own frame height, px. */
  frame: number
}

const copied = [
  `font-family`,
  `font-size`,
  `font-weight`,
  `font-style`,
  `font-stretch`,
  `font-variation-settings`,
  `font-feature-settings`,
  `font-optical-sizing`,
  `font-size-adjust`,
  `font-synthesis`,
  `letter-spacing`,
]

function metrics(input: HTMLInputElement) {
  const s = getComputedStyle(input)
  const r = input.getBoundingClientRect()
  const insetTop =
    parseFloat(s.paddingTop) + parseFloat(s.borderTopWidth)
  const insetBottom =
    parseFloat(s.paddingBottom) + parseFloat(s.borderBottomWidth)
  const content = r.height - insetTop - insetBottom
  const fontSize = parseFloat(s.fontSize)
  const scale = parseFloat(s.getPropertyValue(`--type-font-scale`)) || 1
  return { s, r, content, insetTop, fontSize, fontScale: scale }
}

function laneBaseline(input: HTMLInputElement, lineHeightPx: string) {
  const s = getComputedStyle(input)
  const r = input.getBoundingClientRect()
  const lane = document.createElement(`div`)
  lane.style.cssText = `position:fixed;left:-5000px;top:0;visibility:hidden;font-size:0;line-height:0;white-space:nowrap;`
  const clone = document.createElement(`input`)
  clone.type = `text`
  clone.value = `H`
  clone.style.cssText = `all:initial;display:inline-block;vertical-align:baseline;margin:0;`
  for (const p of copied) clone.style.setProperty(p, s.getPropertyValue(p))
  clone.style.setProperty(`line-height`, lineHeightPx)
  for (const p of [
    `padding-top`,
    `padding-bottom`,
    `padding-left`,
    `padding-right`,
    `border-top-width`,
    `border-bottom-width`,
    `border-left-width`,
    `border-right-width`,
    `border-style`,
  ])
    clone.style.setProperty(p, s.getPropertyValue(p))
  clone.style.boxSizing = `border-box`
  clone.style.width = `${r.width}px`
  clone.style.height = `${r.height}px`
  const marker = document.createElement(`span`)
  marker.style.cssText = `display:inline-block;vertical-align:baseline;width:0;height:0;`
  lane.append(clone, marker)
  document.body.append(lane)
  try {
    const top = clone.getBoundingClientRect().top +
      parseFloat(s.paddingTop) +
      parseFloat(s.borderTopWidth)
    return marker.getBoundingClientRect().top - top
  } finally {
    lane.remove()
  }
}

function blockBaseline(
  fontSize: number,
  s: CSSStyleDeclaration,
  lineHeight: number
) {
  const block = document.createElement(`div`)
  block.style.cssText = `position:absolute;left:0;top:0;width:240px;white-space:nowrap;margin:0;padding:0;border:0;`
  for (const p of copied) block.style.setProperty(p, s.getPropertyValue(p))
  block.style.fontSize = `${fontSize}px`
  block.style.lineHeight = `${lineHeight}px`
  const marker = document.createElement(`span`)
  marker.style.cssText = `display:inline-block;vertical-align:baseline;width:0;height:0;`
  block.append(marker, `Hgyp`)
  document.body.append(block)
  try {
    return marker.getBoundingClientRect().top - block.getBoundingClientRect().top
  } finally {
    block.remove()
  }
}

let root: ReturnType<typeof createRoot> | undefined
let cleanup: (() => void) | undefined
const hostNames = [`bare`, `radix`, `mui`, `shadcn`] as const

export function mount(plan: LineBoxPlan) {
  const { family, base, leading } = plan
  const opts = {
    baseFontSize: `${base}px` as const,
    baseLineHeight: leading,
    headerLineHeight: leading,
    bodyFontFamily: [family],
    headerFontFamily: [family],
    codeFontFamily: [family],
    bodyColor: `black`,
    headerColor: `black`,
  }
  const theme = (): Typography => new Typography(opts, { fonts: plan.anchors as never })
  const bare = createBaseUIThemeOptions(theme(), { className: `scope-bare` })
  const radix = createRadixThemeOptions(theme(), { className: `scope-radix` })
  const mui = createMuiThemeOptions(theme(), { className: `scope-mui` })
  const shadcn = createShadcnThemeOptions(theme(), { className: `scope-shadcn` })
  const ready = { bare, radix, mui, shadcn }
  const missing = Object.entries(ready)
    .filter(([, v]) => v.status !== `ready`)
    .map(([k]) => k)
  if (missing.length) throw Error(`unverified host reference: ${missing.join(`,`)}`)

  const container = document.getElementById(`root`)!
  root?.unmount()
  cleanup?.()
  container.replaceChildren()
  const host = document.createElement(`div`)
  container.append(host)
  root = createRoot(host)
  flushSync(() =>
    root!.render(
      <React.Fragment>
        <style>{bare.css}</style>
        <section {...bare.rootProps} style={{ width: 280, margin: 12 }}>
          <div {...bare.frameProps}>
            <input
              {...bare.inputProps}
              data-host="bare"
              defaultValue="Hgyp"
              style={{ width: 240 }}
            />
          </div>
        </section>
        <style>{radix.css}</style>
        <section {...radix.rootProps} style={{ width: 280, margin: 12 }}>
          <R.Theme appearance="light" hasBackground={false}>
            <R.TextField.Root
              data-host="radix"
              size="2"
              defaultValue="Hgyp"
              style={{ width: 240 }}
            />
          </R.Theme>
        </section>
        <ThemeProvider theme={createTheme(mui.options)}>
          <style>{mui.css}</style>
          <section {...mui.rootProps} style={{ width: 280, margin: 12 }}>
            <TextField
              variant="outlined"
              size="medium"
              defaultValue="Hgyp"
              slotProps={{ htmlInput: { "data-host": `mui` } as never }}
              sx={{ width: 240 }}
            />
          </section>
        </ThemeProvider>
        <style>{shadcn.css}</style>
        <section {...shadcn.rootProps} style={{ width: 280, margin: 12 }}>
          <input
            data-slot="input"
            data-host="shadcn"
            defaultValue="Hgyp"
            style={{
              width: 240,
              fontSize: `var(--font-size-3)`,
              height: 36,
              boxSizing: `border-box`,
              padding: `4px 12px`,
              border: `1px solid #888`,
              borderRadius: 6,
            }}
          />
        </section>
      </React.Fragment>
    )
  )
  cleanup = observeControlInputs(host)
  normalizeControlInputs(host)
}

export async function settle() {
  for (let i = 0; i < 3; i++)
    await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
  normalizeControlInputs(document.getElementById(`root`)!)
  await document.fonts.ready
}

/**
 * The theme's step for an input: the n whose --font-size-n matches the input's
 * computed size. Its --type-line-height-n is the authored line box.
 */
function themeStep(input: HTMLInputElement): number | undefined {
  const size = parseFloat(getComputedStyle(input).fontSize)
  for (let n = 1; n <= 9; n++) {
    const probe = document.createElement(`span`)
    probe.style.cssText = `position:absolute;visibility:hidden;font-size:var(--font-size-${n});`
    input.parentElement!.append(probe)
    const px = parseFloat(getComputedStyle(probe).fontSize)
    probe.remove()
    if (Math.abs(px - size) < 0.01) return n
  }
  return undefined
}

export function measure(): LineBoxSample[] {
  const out: LineBoxSample[] = []
  for (const host of hostNames) {
    const input = document.querySelector<HTMLInputElement>(
      `[data-host="${host}"]`
    )
    if (!input) continue
    const m = metrics(input)
    const step = themeStep(input)
    const expected =
      step === undefined
        ? Number.NaN
        : parseFloat(
            getComputedStyle(input).getPropertyValue(`--type-line-height-${step}`)
          )
    const baseline = laneBaseline(input, m.s.lineHeight)
    out.push({
      host,
      step: step ?? 0,
      fontSize: m.fontSize,
      fontScale: m.fontScale,
      expected,
      content: m.content,
      computedLineHeight: parseFloat(m.s.lineHeight),
      baseline,
      blockBaseline: blockBaseline(m.fontSize, m.s, expected),
      frame: m.r.height,
    })
  }
  return out
}

declare global {
  interface Window {
    inputLineBox: {
      mount: typeof mount
      settle: typeof settle
      measure: typeof measure
    }
  }
}
window.inputLineBox = { mount, settle, measure }
