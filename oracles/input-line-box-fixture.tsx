// Browser fixture for the input line-box law. Each host renders one native
// single-line text input with the library's own generated CSS, at the body
// size. Measurements are taken in the page; the Node driver only supplies the
// font faces and anchors.
import React from "react"
import { holdHeight } from "./input-probe"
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
import { createMantineThemeOptions } from "../src/typography/mantine"
import { createAntdThemeOptions } from "../src/typography/antd"
import { ConfigProvider, Input as AntdInput } from "antd"
import { MantineProvider, TextInput } from "@mantine/core"
import { createChakraThemeOptions } from "../src/typography/chakra"
import {
  ChakraProvider,
  Input as ChakraInput,
  createSystem,
  defaultConfig,
} from "@chakra-ui/react"
// Mantine's variables, global helpers and component CSS. Its baseline (the
// global box-sizing and font resets) is applied to the Mantine section only,
// below, so it cannot reach the other hosts on this page.
import "@mantine/core/styles/default-css-variables.css"
import "@mantine/core/styles/global.css"
import "@mantine/core/styles/Input.css"
import {
  normalizeControlInputs,
  observeControlInputs,
} from "../src/typography/browser"

export interface LineBoxPlan {
  family: string
  base: number
  leading: number
  anchors: unknown[]
  /** Prepared input families (NativeInputFamily), when the history uses one. */
  inputSources?: unknown[]
  /** Drop the faces' vertical metrics: the input line box is then unverified. */
  stripVertical?: boolean
}
export interface LineBoxSample {
  host: string
  /** Theme scale step whose --font-size-n matches the input (0 when none). */
  step: number
  /** Computed font size of the input, px. */
  fontSize: number
  /** The theme's --type-line-height-n for that step, px. */
  themeLine: number
  /** Computed line-height reported by the browser, px. */
  computedLineHeight: number
  /** Computed font-family of the input. */
  family: string
  /** The same probe with line-height normal: the engine's own line box. */
  normalBox: number
  /**
   * The editor's line box: content height of a fresh auto-height input with
   * the real input's font and computed line-height, no padding or border.
   */
  lineBox: number
  /** Height of the real input's content box (border box minus padding and border). */
  content: number
  /** Real input's own border-box height, px. */
  frame: number
  /** The host frame's content height (Radix root), px; NaN without one. */
  hostContent: number
  /**
   * Editor baseline below the content-box center: a fresh input with the real
   * input's font, line-height, padding, border and height (placement offset
   * excluded).
   */
  baseline: number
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
  const insetTop = parseFloat(s.paddingTop) + parseFloat(s.borderTopWidth)
  const insetBottom =
    parseFloat(s.paddingBottom) + parseFloat(s.borderBottomWidth)
  const content = r.height - insetTop - insetBottom
  const fontSize = parseFloat(s.fontSize)
  const scale = parseFloat(s.getPropertyValue(`--type-font-scale`)) || 1
  return { s, r, content, insetTop, fontSize, fontScale: scale }
}

/**
 * A fresh, library-free input in an off-screen lane: the real input's font,
 * the given line-height and box. Returns its content height and its baseline
 * below the content-box center.
 */
export function probeInput(
  s: CSSStyleDeclaration,
  lineHeight: string,
  box?: { height: number; width: number; insets: boolean },
  /** The input whose height mechanism the probe copies; none: min/max-held. */
  like?: HTMLElement
) {
  const lane = document.createElement(`div`)
  lane.style.cssText = `position:fixed;left:-5000px;top:0;visibility:hidden;font-size:0;line-height:0;white-space:nowrap;`
  const clone = document.createElement(`input`)
  clone.type = `text`
  clone.value = `H`
  clone.style.cssText = `all:initial;display:inline-block;vertical-align:baseline;margin:0;box-sizing:border-box;`
  for (const p of copied) clone.style.setProperty(p, s.getPropertyValue(p))
  clone.style.setProperty(`line-height`, lineHeight)
  const insets = [
    `padding-top`,
    `padding-bottom`,
    `padding-left`,
    `padding-right`,
    `border-top-width`,
    `border-bottom-width`,
    `border-left-width`,
    `border-right-width`,
    `border-style`,
  ]
  if (box) {
    if (box.insets)
      for (const p of insets) clone.style.setProperty(p, s.getPropertyValue(p))
    clone.style.width = `${box.width}px`
    if (like) holdHeight(clone, like, box.height)
    else {
      clone.style.minHeight = `${box.height}px`
      clone.style.maxHeight = `${box.height}px`
    }
  } else clone.style.width = `240px`
  const marker = document.createElement(`span`)
  marker.style.cssText = `display:inline-block;vertical-align:baseline;width:0;height:0;`
  lane.append(clone, marker)
  document.body.append(lane)
  try {
    const c = getComputedStyle(clone)
    const r = clone.getBoundingClientRect()
    const top = r.top + parseFloat(c.paddingTop) + parseFloat(c.borderTopWidth)
    const content =
      r.height -
      parseFloat(c.paddingTop) -
      parseFloat(c.borderTopWidth) -
      parseFloat(c.paddingBottom) -
      parseFloat(c.borderBottomWidth)
    return {
      content,
      baseline: marker.getBoundingClientRect().top - top - content / 2,
    }
  } finally {
    lane.remove()
  }
}

let root: ReturnType<typeof createRoot> | undefined
let status: unknown
let cleanup: (() => void) | undefined
const hostNames = [
  `bare`,
  `bare-small`,
  `radix`,
  `mui`,
  `shadcn`,
  `mantine`,
  `antd`,
  `chakra`,
] as const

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
  const anchors = plan.stripVertical
    ? (plan.anchors as Record<string, unknown>[]).map((a) => {
        const copy = { ...a }
        delete copy.vertical
        return copy
      })
    : plan.anchors
  const theme = (): Typography =>
    new Typography(opts, {
      fonts: anchors as never,
      inputSources: (plan.inputSources ?? []) as never,
    })
  status = theme().inputLineBoxStatus
  const bare = createBaseUIThemeOptions(theme(), { className: `scope-bare` })
  const radix = createRadixThemeOptions(theme(), { className: `scope-radix` })
  const mui = createMuiThemeOptions(theme(), { className: `scope-mui` })
  const shadcn = createShadcnThemeOptions(theme(), {
    className: `scope-shadcn`,
  })
  const mantine = createMantineThemeOptions(theme(), {
    className: `scope-mantine`,
  })
  const antd = createAntdThemeOptions(theme(), { className: `scope-antd` })
  const chakra = createChakraThemeOptions(theme(), {
    className: `scope-chakra`,
  })
  const ready = { bare, radix, mui, shadcn, mantine, antd, chakra }
  const missing = Object.entries(ready)
    .filter(([, v]) => v.status !== `ready`)
    .map(([k]) => k)
  if (missing.length)
    throw Error(`unverified host reference: ${missing.join(`,`)}`)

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
          {/* Raw CSS makes this input's font smaller than its step. */}
          <div {...bare.frameProps}>
            <input
              {...bare.inputProps}
              data-host="bare-small"
              defaultValue="Hgyp"
              style={{
                width: 240,
                fontSize: `calc(0.75 * var(--font-size-3))`,
              }}
            />
          </div>
        </section>
        <style>{radix.css}</style>
        <R.Theme appearance="light" hasBackground={false}>
          <section {...radix.rootProps} style={{ width: 280, margin: 12 }}>
            <R.TextField.Root
              data-host="radix"
              size="2"
              defaultValue="Hgyp"
              style={{ width: 240 }}
            />
          </section>
        </R.Theme>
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
        <MantineProvider>
          <style>{`.scope-mantine *, .scope-mantine *::before, .scope-mantine *::after { box-sizing: border-box; } .scope-mantine input { font: inherit; }`}</style>
          <style>{mantine.status === `ready` ? mantine.css : ``}</style>
          <section
            {...(mantine.status === `ready` ? mantine.rootProps : {})}
            style={{ width: 280, margin: 12 }}
          >
            <TextInput
              defaultValue="Hgyp"
              style={{ width: 240 }}
              data-host="mantine"
            />
          </section>
        </MantineProvider>
        <ConfigProvider
          theme={antd.status === `ready` ? (antd.theme as never) : undefined}
        >
          <style>{antd.status === `ready` ? antd.css : ``}</style>
          <section
            {...(antd.status === `ready` ? antd.rootProps : {})}
            style={{ width: 280, margin: 12 }}
          >
            <AntdInput
              defaultValue="Hgyp"
              style={{ width: 240 }}
              data-host="antd"
            />
          </section>
        </ConfigProvider>
        {chakra.status === `ready` && (
          // Chakra's own baseline (its CSS reset) is scoped to this section
          // through its `preflight.scope`; its page-wide global styles (the
          // font features, the html text color and line height) are
          // neutralized, so none of it reaches the other hosts on this page.
          <ChakraProvider
            value={createSystem(
              defaultConfig,
              {
                preflight: { scope: `.scope-chakra` },
                globalCss: {
                  "*": { fontFeatureSettings: `normal` },
                  html: {
                    lineHeight: `normal`,
                    color: `inherit`,
                    bg: `transparent`,
                  },
                },
              },
              chakra.system
            )}
          >
            <style>{chakra.css}</style>
            <section {...chakra.rootProps} style={{ width: 280, margin: 12 }}>
              <ChakraInput
                defaultValue="Hgyp"
                style={{ width: 240 }}
                data-host="chakra"
              />
            </section>
          </ChakraProvider>
        )}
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
    const themeLine =
      step === undefined
        ? Number.NaN
        : parseFloat(
            getComputedStyle(input).getPropertyValue(
              `--type-line-height-${step}`
            )
          )
    out.push({
      host,
      step: step ?? 0,
      fontSize: m.fontSize,
      themeLine,
      computedLineHeight: parseFloat(m.s.lineHeight),
      family: m.s.fontFamily,
      normalBox: probeInput(m.s, `normal`).content,
      lineBox: probeInput(m.s, m.s.lineHeight).content,
      content: m.content,
      frame: m.r.height,
      hostContent: (() => {
        const root = input.closest<HTMLElement>(`.rt-TextFieldRoot`)
        if (!root) return Number.NaN
        const c = getComputedStyle(root)
        return (
          root.getBoundingClientRect().height -
          parseFloat(c.paddingTop) -
          parseFloat(c.paddingBottom) -
          parseFloat(c.borderTopWidth) -
          parseFloat(c.borderBottomWidth)
        )
      })(),
      baseline: probeInput(
        m.s,
        m.s.lineHeight,
        { height: m.r.height, width: m.r.width, insets: true },
        input
      ).baseline,
    })
  }
  return out
}

/**
 * A library-free reference input: this font and the real input's padding and
 * border, line-height `line` and a content box of height `line`. (Chromium
 * moves an input's baseline by half a pixel with its insets alone, so the
 * reference keeps them.)
 */
export function reference(host: string, line: number) {
  const input = document.querySelector<HTMLInputElement>(
    `[data-host="${host}"]`
  )!
  const s = getComputedStyle(input)
  const insets = [
    s.paddingTop,
    s.paddingBottom,
    s.borderTopWidth,
    s.borderBottomWidth,
  ].reduce((sum, v) => sum + parseFloat(v), 0)
  return probeInput(
    s,
    `${line}px`,
    {
      height: line + insets,
      width: input.getBoundingClientRect().width,
      insets: true,
    },
    // The reference holds its height as the real input does (a fixed height
    // or an auto one), so Chromium treats both line-heights alike.
    input
  )
}

declare global {
  interface Window {
    inputLineBox: {
      mount: typeof mount
      settle: typeof settle
      measure: typeof measure
      reference: typeof reference
      status: () => unknown
    }
  }
}
window.inputLineBox = {
  mount,
  settle,
  measure,
  reference,
  status: () => status,
}
