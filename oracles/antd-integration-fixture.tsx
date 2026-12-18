// Browser fixture for the antd integration laws. Real antd components (v5,
// cssVar mode) render inside the library's antd scope beside the library's own
// semantic elements, which are the references. Measurements are taken in the page.
import React from "react"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import {
  Button,
  ConfigProvider,
  Divider,
  Dropdown,
  Input,
  Modal,
  Popover,
  Typography,
} from "antd"
import { Typography as TypographyCore } from "../src/typography/typography"
import { createAntdThemeOptions } from "../src/typography/antd"

export interface AntdPlan {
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
  marginTop: number
  marginBottom: number
}
export const sizes = [`sm`, `md`, `lg`] as const
const antdSize = { sm: `small`, md: `middle`, lg: `large` } as const

let root: ReturnType<typeof createRoot> | undefined
let status: string | undefined

export function mount(plan: AntdPlan) {
  const theme = new TypographyCore(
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
  const antd = createAntdThemeOptions(theme, { className: `scope-antd` })
  status = antd.status
  const container = document.getElementById(`root`)!
  root?.unmount()
  container.replaceChildren()
  const host = document.createElement(`div`)
  container.append(host)
  root = createRoot(host)
  if (antd.status !== `ready`) return
  const portal = antd.portalProps
  flushSync(() =>
    root!.render(
      <ConfigProvider theme={antd.theme as never}>
        <style>{`.scope-antd *, .scope-antd *::before, .scope-antd *::after { box-sizing: border-box; } .scope-antd :is(input, button) { font: inherit; }`}</style>
        <style>{antd.css}</style>
        <section {...antd.rootProps} style={{ width: 640, margin: 12 }}>
          {/* The library's own semantic elements (its prose roles): the references. */}
          <div>
            <p data-ref="p">
              Hxy <code data-ref="code">code()</code>
            </p>
            {[1, 2, 3, 4, 5].map((n) =>
              React.createElement(
                `h${n}`,
                { key: n, "data-ref": `h${n}` },
                `Hxy`
              )
            )}
          </div>
          <Typography.Paragraph data-m="paragraph">Hxy</Typography.Paragraph>
          <Typography.Text data-m="text">Hxy</Typography.Text>
          {([1, 2, 3, 4, 5] as const).map((level) => (
            <Typography.Title
              key={level}
              level={level}
              data-m={`title-${level}`}
            >
              Hxy
            </Typography.Title>
          ))}
          <Typography.Text code data-m="text-code">
            Hxy
          </Typography.Text>
          <Typography.Text data-m="text-emphasis">
            Hxy <strong data-m="strong">bold</strong>
            {` `}
            <em data-m="em">italic</em>
          </Typography.Text>
          <Divider data-m="divider" />
          {sizes.map((size) => (
            <Button key={size} size={antdSize[size]} data-m={`button-${size}`}>
              Hxy
            </Button>
          ))}
          {sizes.map((size) => (
            <Input
              key={size}
              size={antdSize[size]}
              defaultValue="Hxy"
              data-m={`input-${size}`}
            />
          ))}
        </section>
        {/* Portalled content: its root takes the scope through portalProps. */}
        <Modal open closable={false} footer={null} title={null} {...portal}>
          <Typography.Title level={2} data-m="modal-title">
            Hxy
          </Typography.Title>
          <Typography.Paragraph data-m="modal-text">Hxy</Typography.Paragraph>
        </Modal>
        <Popover
          open
          {...portal}
          content={<Typography.Text data-m="popover-text">Hxy</Typography.Text>}
        >
          <span>Trigger</span>
        </Popover>
        <Dropdown
          open
          {...portal}
          dropdownRender={() => (
            <div>
              <Typography.Text data-m="dropdown-text">Hxy</Typography.Text>
            </div>
          )}
        >
          <span>Trigger</span>
        </Dropdown>
      </ConfigProvider>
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
    marginTop: parseFloat(s.marginTop),
    marginBottom: parseFloat(s.marginBottom),
  }
}

/** Every reference and antd element, by its data-ref / data-m name. */
export function measure(): Record<string, Box | null> {
  const out: Record<string, Box | null> = {}
  for (const el of document.querySelectorAll(`[data-ref]`))
    out[`ref:${el.getAttribute(`data-ref`)}`] = box(el)
  for (const el of document.querySelectorAll(`[data-m]`))
    out[el.getAttribute(`data-m`)!] = box(el)
  // antd's `code` prop wraps the text in a <code> inside the Text.
  out.code = box(document.querySelector(`[data-m="text-code"] code`))
  return out
}

declare global {
  interface Window {
    antdIntegration: {
      mount: typeof mount
      measure: typeof measure
      status: () => string | undefined
    }
  }
}
window.antdIntegration = { mount, measure, status: () => status }
