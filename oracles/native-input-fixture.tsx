import { physical as appearancePhysical } from "./apparent-size-model"
import { literalSize } from "./font-size-grid-model"
import {
  normalizeControlInputs,
  observeControlInputs,
} from "../src/typography/browser"
import React from "react"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import * as R from "@radix-ui/themes"
import "@radix-ui/themes/styles.css"
import {
  ThemeProvider,
  createTheme,
  TextField,
  Select,
  MenuItem,
} from "@mui/material"
import { restoreMuiCallback } from "./mui-callback-packets"
import type { CompiledThemes } from "./integration-compiler"

const root = createRoot(document.getElementById(`root`)!)
export type InputPlan = {
  font: string
  base: number
  leading: number
  weight: number
  profile: `compact` | `regular` | `extended`
  override: number
  update: boolean
}
// Independent provider inputs, never generated engine adjustment ratios.
type Anchor = {
  family: string
  weight: number
  style: string
  capHeight: number
  xHeight: number
  resource: string
  unitsPerEm: number
  appearance?: { metric: string; meanGlyphWidth: number }
}
const anchors = (window as unknown as { __nativeInputAnchors: Anchor[] })
  .__nativeInputAnchors
function selectedAnchor(family: string, weight: number, style: string) {
  const matches = anchors.filter(
    (a) => a.family === family && a.weight === weight && a.style === style
  )
  return matches.length === 1 ? matches[0] : undefined
}
// Magnify the font size, not the cap-unit count: Firefox quantizes small font
// metrics before resolving cap units. This verifies ideal normalized outline
// scale for these static faces; the original-size estimate remains diagnostic.
// Real-size clipping is judged separately from actual native/span paint.
function lowercase(input: HTMLInputElement) {
  const s = getComputedStyle(input)
  const family = s.fontFamily.split(`,`)[0].replaceAll(`"`, ``).trim()
  const face = selectedAnchor(family, Number(s.fontWeight), s.fontStyle)
  if (!face)
    return {
      status: `unverified`,
      resource: null,
      lowercase: null,
      atSizeLowercase: null,
    }
  const probe = document.createElement(`span`)
  Object.assign(probe.style, {
    position: `absolute`,
    visibility: `hidden`,
    width: `1cap`,
    height: `0px`,
    fontFamily: s.fontFamily,
    fontSize: `${64 * parseFloat(s.fontSize)}px`,
    fontWeight: s.fontWeight,
    fontStyle: s.fontStyle,
    fontSizeAdjust: s.fontSizeAdjust,
  })
  document.body.append(probe)
  try {
    const lowercase =
      ((probe.getBoundingClientRect().width / 64) * face.xHeight) /
      face.capHeight
    probe.style.fontSize = s.fontSize
    const atSizeLowercase =
      (probe.getBoundingClientRect().width * face.xHeight) / face.capHeight
    return {
      status: `ready`,
      resource: face.resource,
      lowercase,
      atSizeLowercase,
    }
  } finally {
    probe.remove()
  }
}
export function App({ h, themes }: { h: InputPlan; themes: CompiledThemes }) {
  return (
    <React.Fragment>
      <div data-unscoped style={{ width: 180, height: 42 }}>
        <input
          className="type-control-input"
          defaultValue="Hgyp"
          style={{
            fontFamily: h.font,
            fontSize: h.base + 3.25,
            fontWeight: h.weight,
            fontSizeAdjust: `none`,
            lineHeight: `normal`,
            boxSizing: `border-box`,
            width: `100%`,
            height: `100%`,
            padding: 0,
            border: 0,
            position: `relative`,
            top: `var(--type-input-offset, 0px)`,
          }}
        />
      </div>
      {([`radix`, `mui`] as const).map((host) => {
        const c = themes[`${host}-main`]
        const rows = (
          <section className={`scope-${host}-main`}>
            <style>
              {host === `radix` && c.radix.status === `ready`
                ? c.radix.css
                : c.css}
            </style>
            {([1, 2, 3] as const).map((size) => (
              <div
                className="input-row"
                key={size}
                data-key={`${host}-${size}`}
              >
                <div data-actual>
                  {host === `radix` ? (
                    <R.TextField.Root
                      size={String(size) as `1` | `2` | `3`}
                      defaultValue="Ågypqj"
                      aria-label={`${host}-${size}`}
                      style={h.override ? { fontSize: h.override } : undefined}
                    />
                  ) : (
                    <TextField
                      variant="outlined"
                      size={size === 1 ? `small` : `medium`}
                      defaultValue="Ågypqj"
                      slotProps={{
                        htmlInput: {
                          "aria-label": `${host}-${size}`,
                          style: h.override
                            ? { fontSize: h.override }
                            : undefined,
                        },
                      }}
                    />
                  )}
                </div>
                <div data-reference>
                  <span data-reference-text>
                    <i data-baseline />
                    Ågypqj
                  </span>
                </div>
              </div>
            ))}
            {host === `mui` && (
              <div data-non-input>
                <Select value="one">
                  <MenuItem value="one">Ordinary select</MenuItem>
                </Select>
                <TextField multiline defaultValue="Two lines" />
              </div>
            )}
          </section>
        )
        return host === `radix` ? (
          <R.Theme appearance="light" key={host}>
            {rows}
          </R.Theme>
        ) : c.mui.status === `ready` ? (
          <ThemeProvider
            key={host}
            theme={createTheme(restoreMuiCallback(c.mui.options))}
          >
            {rows}
          </ThemeProvider>
        ) : null
      })}
    </React.Fragment>
  )
}
function elements() {
  return [...document.querySelectorAll<HTMLElement>(`.input-row`)].map(
    (row) => ({
      row,
      input: row.querySelector(`input`)!,
      frame: row.querySelector<HTMLElement>(
        `.rt-TextFieldRoot,.MuiInputBase-root`
      )!,
    })
  )
}
// A fresh native input is an independent browser collaborator for the exposed
// baseline. It does not choose the target baseline, font size or correction.
function geometry(includeUnscoped = false) {
  const unscoped = document.querySelector<HTMLElement>(`[data-unscoped]`)!
  return [
    ...elements(),
    ...(includeUnscoped
      ? [
          {
            row: unscoped,
            frame: unscoped,
            input: unscoped.querySelector(`input`)!,
          },
        ]
      : []),
  ].map(({ row, input, frame }) => {
    const s = getComputedStyle(input),
      f = frame.getBoundingClientRect(),
      r = input.getBoundingClientRect()
    const lane = document.createElement(`div`)
    lane.style.cssText = `position:fixed;left:-5000px;top:0;visibility:hidden;font-size:0;line-height:0;white-space:nowrap;`
    const clone = document.createElement(`input`)
    clone.type = `text`
    clone.value = `H`
    clone.style.cssText = `all:initial;display:inline-block;vertical-align:baseline;margin:0;`
    for (const property of [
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
      `line-height`,
      `padding-top`,
      `padding-bottom`,
      `padding-left`,
      `padding-right`,
      `border-top-width`,
      `border-bottom-width`,
      `border-left-width`,
      `border-right-width`,
      `border-style`,
      `box-sizing`,
      `appearance`,
    ])
      clone.style.setProperty(property, s.getPropertyValue(property))
    clone.style.boxSizing = `border-box`
    clone.style.width = `${r.width}px`
    holdHeight(clone, input, r.height)
    const marker = document.createElement(`span`)
    marker.style.cssText = `display:inline-block;vertical-align:baseline;width:0;height:0;`
    lane.append(clone, marker)
    document.body.append(lane)
    const baseline =
      marker.getBoundingClientRect().top -
      clone.getBoundingClientRect().top +
      r.top -
      f.top
    lane.remove()
    // Original-source canvas bounds define one padded mass rectangle for both
    // lanes. Its region does not depend on which pixels cross a dark threshold.
    const reference = row.querySelector<HTMLElement>(`[data-reference-text]`)
    let paintRect: {
      left: number
      right: number
      top: number
      bottom: number
    } | null = null
    // The font's ascent and descent lines (its metrics, which also bound the
    // browser's input editor) around the reference baseline, in row
    // coordinates.
    let metricLines: { ascent: number; descent: number } | null = null
    if (reference) {
      const style = getComputedStyle(reference),
        text = reference.getBoundingClientRect()
      const marker = reference
        .querySelector<HTMLElement>(`[data-baseline]`)!
        .getBoundingClientRect()
      const context = document.createElement(`canvas`).getContext(`2d`)!
      context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      context.fontKerning = style.fontKerning as CanvasFontKerning
      const ink = context.measureText(reference.lastChild?.textContent ?? ``)
      const lane = row
        .querySelector<HTMLElement>(`[data-reference]`)!
        .getBoundingClientRect()
      const rowRect = row.getBoundingClientRect()
      metricLines = {
        ascent: marker.top - rowRect.top - ink.fontBoundingBoxAscent,
        descent: marker.top - rowRect.top + ink.fontBoundingBoxDescent,
      }
      paintRect = {
        left: text.left - lane.left - ink.actualBoundingBoxLeft,
        right: text.left - lane.left + ink.actualBoundingBoxRight,
        top: marker.top - rowRect.top - ink.actualBoundingBoxAscent,
        bottom: marker.top - rowRect.top + ink.actualBoundingBoxDescent,
      }
    }
    return {
      paintRect,
      metricLines,
      key: row.dataset.key || `unscoped`,
      nativeBaseline: baseline - r.top + f.top,
      inputHeight: r.height,
      /** The input's block margins: its margin box is the editor's frame. */
      marginTop: parseFloat(s.marginTop) || 0,
      marginBottom: parseFloat(s.marginBottom) || 0,
      rowTop: row.getBoundingClientRect().top + window.scrollY,
      rowHeight: row.getBoundingClientRect().height,
      height: f.height,
      width: f.width,
      baseline,
      size: parseFloat(s.fontSize),
      family: s.fontFamily,
      weight: s.fontWeight,
      adjust: s.fontSizeAdjust,
      measurement: lowercase(input),
      line: s.lineHeight,
      paddingLeft: s.paddingLeft,
      paddingRight: s.paddingRight,
      indent: s.textIndent,
      inputTop: r.top - f.top,
      offset: parseFloat(s.getPropertyValue(`--type-input-offset`)) || 0,
      value: input.value,
      selection: [input.selectionStart, input.selectionEnd],
      type: input.type,
    }
  })
}
/**
 * Hold a measurement probe at an input's border-box height the way the input
 * holds its own. Chromium replaces an input's line-height with normal when
 * its height property is a fixed length taller than the line-height
 * (TextControlInnerEditorElement), so a probe given a fixed height where the
 * input's height is auto measures a different baseline: half a CSS pixel off
 * for the library's line-box editors. A fixed height is copied only when the
 * input's own computed height is a fixed length (Typed OM; engines without it
 * don't make that substitution).
 */
function holdHeight(probe: HTMLElement, input: HTMLElement, height: number) {
  let fixed = false
  try {
    const value = (
      input as HTMLElement & {
        computedStyleMap?: () => { get(property: string): unknown }
      }
    )
      .computedStyleMap?.()
      .get(`height`)
    fixed = typeof CSSUnitValue !== `undefined` && value instanceof CSSUnitValue
  } catch {
    fixed = false
  }
  if (fixed) {
    // Chromium compares the height property as specified, so the probe
    // takes the input's own box model, width and height.
    const style = getComputedStyle(input)
    probe.style.boxSizing = style.boxSizing
    probe.style.width = style.width
    probe.style.height = style.height
  } else {
    probe.style.height = `auto`
    probe.style.minHeight = `${height}px`
    probe.style.maxHeight = `${height}px`
  }
}

function reference(h: InputPlan) {
  const baselines = geometry()
  for (const { row, input, frame } of elements()) {
    const [host, id] = row.dataset.key!.split(`-`),
      size = Number(id)
    const S =
      h.override ||
      (host === `radix`
        ? h.base * Math.exp([-0.5, -0.25, 0][size - 1] * Math.log(2))
        : h.base)
    const ref = row.querySelector<HTMLElement>(`[data-reference]`)!,
      text = ref.firstElementChild as HTMLElement
    const r = input.getBoundingClientRect(),
      f = frame.getBoundingClientRect(),
      s = getComputedStyle(input)
    ref.style.height = `${f.height}px`
    const face = selectedAnchor(
      h.font,
      host === `radix` ? 400 : h.weight,
      `normal`
    )
    // The control's base size is a library literal (snapFontSize of the role size),
    // scaled by the exact outline ratio in CSS; the reference follows that base.
    const physical =
      h.override ||
      (face ? appearancePhysical(literalSize(S), face) : literalSize(S))
    text.style.cssText = `position:absolute;white-space:pre;display:block;line-height:1.5;font-family:${JSON.stringify(h.font)};font-weight:${host === `radix` ? 400 : h.weight};font-size:${physical}px;font-size-adjust:none;color:black;`
    text.style.left = `${r.left - f.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft) + parseFloat(s.textIndent)}px`
    text.style.letterSpacing = s.letterSpacing
    text.style.fontKerning = s.fontKerning
    text.style.fontFeatureSettings = s.fontFeatureSettings
    const marker = text.querySelector<HTMLElement>(`[data-baseline]`)!
    const b =
      marker.getBoundingClientRect().top - ref.getBoundingClientRect().top
    // Paint is compared at the actual editor baseline; the independent
    // placement law separately decides whether that baseline is correct.
    const baseline = baselines.find((g) => g.key === row.dataset.key)!.baseline
    text.style.top = `${baseline - b}px`
  }
}
async function mount({ h, themes }: { h: InputPlan; themes: CompiledThemes }) {
  flushSync(() => root.render(<App h={h} themes={themes} />))
  await document.fonts.ready
  for (const input of document.querySelectorAll<HTMLInputElement>(
    `#root input`
  )) {
    input.style.removeProperty(`--type-input-offset`)
    input.value = `Ågypqj`
    input.placeholder = ``
    input.scrollLeft = 0
    input.setSelectionRange(0, 0)
    input.blur()
  }
  sample(`Ågypqj`)
  reference(h)
  return geometry()
}
function apply(offsets: { key: string; offset: number }[]) {
  for (const { row, input } of elements())
    input.style.setProperty(
      `--type-input-offset`,
      `${offsets.find((o) => o.key === row.dataset.key)!.offset}px`
    )
  return geometry()
}
function sample(value: string, placeholder = false) {
  for (const { row, input } of elements()) {
    input.value = placeholder ? `` : value
    input.placeholder = placeholder ? value : ``
    row.querySelector(`[data-reference-text]`)!.lastChild!.textContent = value
  }
}
function resetOffsets() {
  for (const { input } of elements())
    input.style.removeProperty(`--type-input-offset`)
}
function auxiliary() {
  const select = document.querySelector<HTMLElement>(
      `[data-non-input] .MuiSelect-select`
    )!,
    textarea = document.querySelector<HTMLTextAreaElement>(
      `[data-non-input] textarea`
    )!
  return {
    nonInputOffsets: [
      ...document.querySelectorAll<HTMLElement>(
        `.MuiInputBase-input:not(input)`
      ),
    ].map((e) => e.style.getPropertyValue(`--type-input-offset`)),
    selectLine: getComputedStyle(select).lineHeight,
    textareaLine: getComputedStyle(textarea).lineHeight,
  }
}
async function lifecycle() {
  const Original = window.MutationObserver,
    created: MutationObserver[] = []
  let refreshes = 0,
    runaway = false,
    cleanup: (() => void) | undefined,
    cleanupOverlap: (() => void) | undefined
  window.MutationObserver = class extends Original {
    constructor(callback: MutationCallback) {
      super((records, observer) => {
        refreshes++
        if (refreshes > 20) {
          runaway = true
          for (const o of created) o.disconnect()
          return
        }
        callback(records, observer)
      })
      created.push(this)
    }
  }
  try {
    cleanup = observeControlInputs(document.body)
    cleanupOverlap = observeControlInputs(document.documentElement)
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
    return { refreshes, runaway }
  } finally {
    cleanupOverlap?.()
    cleanup?.()
    for (const o of created) o.disconnect()
    window.MutationObserver = Original
  }
}
// A fixed root deliberately cannot notify ResizeObserver about descendant-only
// media changes. Real viewport and late-font events must invalidate the offset.
let stopWatching: (() => void) | undefined
let responsiveStyle: HTMLStyleElement | undefined
let lateFace: FontFace | undefined
let savedRootStyle: string | null = null
let savedEditorStyles: {
  input: HTMLInputElement
  size: string
  family: string
}[] = []
function startResponsive() {
  const scope = document.getElementById(`root`)!
  savedRootStyle = scope.getAttribute(`style`)
  savedEditorStyles = elements().map(({ input }) => ({
    input,
    size: input.style.fontSize,
    family: input.style.fontFamily,
  }))
  scope.style.cssText = `width:650px;height:1200px;`
  responsiveStyle = document.createElement(`style`)
  responsiveStyle.textContent = `@media(max-width:600px){.input-row input{font-size:22px!important;font-family:"source-code-pro"!important;}}`
  document.head.append(responsiveStyle)
  stopWatching = observeControlInputs(scope)
}
const settle = async () => {
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
}
async function lifecycleGeometry() {
  await settle()
  return geometry()
}
async function lateFont(base64: string) {
  // Each history installs a fresh face and keeps it through the follow-up read.
  const family = `oracle-late`
  if (lateFace) document.fonts.delete(lateFace)
  const face = new FontFace(family, `url(data:font/woff2;base64,${base64})`)
  lateFace = face
  for (const { input } of elements())
    input.style.fontFamily = `"${family}", monospace`
  await settle()
  document.fonts.add(face)
  await document.fonts.load(`16px "${family}"`)
  await document.fonts.ready
  await settle()
  return geometry()
}
async function stopResponsive() {
  stopWatching?.()
  stopWatching = undefined
  // Pending callbacks and later style/resize/font events must not resurrect a
  // removed correction. The root remains mounted at this checkpoint.
  for (const { input } of elements()) input.style.fontSize = `17px`
  window.dispatchEvent(new Event(`resize`))
  document.fonts.dispatchEvent(new Event(`loadingdone`))
  await settle()
  const offsets = elements().map(({ input }) =>
    input.style.getPropertyValue(`--type-input-offset`)
  )
  responsiveStyle?.remove()
  responsiveStyle = undefined
  const scope = document.getElementById(`root`)!
  if (savedRootStyle === null) scope.removeAttribute(`style`)
  else scope.setAttribute(`style`, savedRootStyle)
  for (const { input, size, family } of savedEditorStyles) {
    input.style.fontFamily = family
    input.style.fontSize = size
  }
  savedEditorStyles = []
  if (lateFace) document.fonts.delete(lateFace)
  lateFace = undefined
  return offsets
}
function synchronize() {
  normalizeControlInputs(document.getElementById(`root`)!)
  return geometry()
}
export type InputGeometry = ReturnType<typeof geometry>[number]
const nativeInputFixture = {
  mount,
  geometry,
  placementGeometry: () => geometry(true),
  apply,
  sample,
  synchronize,
  resetOffsets,
  reference,
  auxiliary,
  lifecycle,
  startResponsive,
  lifecycleGeometry,
  lateFont,
  lateFaceState: () => ({ family: lateFace?.family, status: lateFace?.status }),
  stopResponsive,
}
declare global {
  interface Window {
    nativeInputFixture: typeof nativeInputFixture
  }
}
Object.assign(window, { nativeInputFixture })
