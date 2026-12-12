// Browser fixture for the Mantine integration laws. Real Mantine components
// (v8) render inside the library's scope beside the library's own semantic
// elements, which are the references. Measurements are taken in the page.
import React from "react"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import {
  Button,
  Code,
  List,
  MantineProvider,
  Text,
  TextInput,
  Title,
} from "@mantine/core"
// Mantine's variables, global helpers and the components' CSS. Its baseline
// (global box-sizing and font resets) applies inside the Mantine scope only.
import "@mantine/core/styles/default-css-variables.css"
import "@mantine/core/styles/global.css"
import "@mantine/core/styles/Text.css"
import "@mantine/core/styles/Title.css"
import "@mantine/core/styles/List.css"
import "@mantine/core/styles/Code.css"
import "@mantine/core/styles/UnstyledButton.css"
import "@mantine/core/styles/Button.css"
import "@mantine/core/styles/Input.css"
import { Typography } from "../src/typography/typography"
import { createMantineThemeOptions } from "../src/typography/mantine"

export interface MantinePlan {
  family: string
  base: number
  leading: number
  anchors: unknown[]
}
export interface Box {
  fontSize: number
  lineHeight: number
  family: string
  weight: string
  height: number
}
export const sizes = [`xs`, `sm`, `md`, `lg`, `xl`] as const

let root: ReturnType<typeof createRoot> | undefined
let status: string | undefined

export function mount(plan: MantinePlan) {
  const theme = new Typography(
    {
      baseFontSize: `${plan.base}px` as const,
      baseLineHeight: plan.leading,
      headerLineHeight: plan.leading,
      bodyFontFamily: [plan.family],
      headerFontFamily: [plan.family],
      codeFontFamily: [plan.family],
      bodyColor: `black`,
      headerColor: `black`,
    },
    { fonts: plan.anchors as never }
  )
  const mantine = createMantineThemeOptions(theme, {
    className: `scope-mantine`,
  })
  status = mantine.status
  const container = document.getElementById(`root`)!
  root?.unmount()
  container.replaceChildren()
  const host = document.createElement(`div`)
  container.append(host)
  root = createRoot(host)
  if (mantine.status !== `ready`) return
  flushSync(() =>
    root!.render(
      <MantineProvider theme={mantine.theme}>
        <style>{`.scope-mantine *, .scope-mantine *::before, .scope-mantine *::after { box-sizing: border-box; } .scope-mantine :is(input, button) { font: inherit; }`}</style>
        <style>{mantine.css}</style>
        <section {...mantine.rootProps} style={{ width: 640, margin: 12 }}>
          {/* The library's own semantic elements (its prose roles): the references. */}
          <div className="type-prose">
            <p data-ref="p">
              Hxy <code data-ref="code">code()</code>
            </p>
            {[1, 2, 3, 4, 5, 6].map((n) =>
              React.createElement(
                `h${n}`,
                { key: n, "data-ref": `h${n}` },
                `Hxy`
              )
            )}
          </div>
          <Text data-m="text">Hxy</Text>
          {sizes.map((size) => (
            <Text key={size} size={size} data-m={`text-${size}`}>
              Hxy
            </Text>
          ))}
          {([1, 2, 3, 4, 5, 6] as const).map((order) => (
            <Title key={order} order={order} data-m={`title-${order}`}>
              Hxy
            </Title>
          ))}
          <List data-m="list">
            <List.Item>Hxy</List.Item>
          </List>
          <Text data-m="text-code">
            Hxy <Code data-m="code">code()</Code>
          </Text>
          <Text data-m="text-emphasis">
            Hxy <strong data-m="strong">bold</strong>{" "}
            <em data-m="em">italic</em>
          </Text>
          {sizes.map((size) => (
            <Button key={size} size={size} data-m={`button-${size}`}>
              Hxy
            </Button>
          ))}
          {sizes.map((size) => (
            <TextInput
              key={size}
              size={size}
              defaultValue="Hxy"
              data-m={`input-${size}`}
            />
          ))}
        </section>
      </MantineProvider>
    )
  )
}

function box(el: Element | null): Box | null {
  if (!el) return null
  const s = getComputedStyle(el)
  return {
    fontSize: parseFloat(s.fontSize),
    lineHeight: parseFloat(s.lineHeight),
    family: s.fontFamily,
    weight: s.fontWeight,
    height: el.getBoundingClientRect().height,
  }
}

/** Every reference and Mantine element, by its data-ref / data-m name. */
export function measure(): Record<string, Box | null> {
  const out: Record<string, Box | null> = {}
  for (const el of document.querySelectorAll(`[data-ref]`))
    out[`ref:${el.getAttribute(`data-ref`)}`] = box(el)
  for (const el of document.querySelectorAll(`[data-m]`))
    out[el.getAttribute(`data-m`)!] = box(el)
  return out
}

declare global {
  interface Window {
    mantineIntegration: {
      mount: typeof mount
      measure: typeof measure
      status: () => string | undefined
    }
  }
}
window.mantineIntegration = { mount, measure, status: () => status }
