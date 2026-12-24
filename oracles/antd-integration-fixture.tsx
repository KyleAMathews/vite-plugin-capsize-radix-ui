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
  Select,
  Table,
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
  marginLeft: number
  paddingTop: number
  paddingBottom: number
  paddingLeft: number
  listStyleType: string
  overflow: string
  textOverflow: string
  scrollWidth: number
  clientWidth: number
  lineClamp: string
  scrollHeight: number
  clientHeight: number
}
export type WidgetLayout = Pick<
  Box,
  | `marginTop`
  | `marginBottom`
  | `marginLeft`
  | `paddingTop`
  | `paddingBottom`
  | `paddingLeft`
  | `listStyleType`
>
export const sizes = [`sm`, `md`, `lg`] as const
const antdSize = { sm: `small`, md: `middle`, lg: `large` } as const

let root: ReturnType<typeof createRoot> | undefined
let status: string | undefined
let copies = 0
let combinedEllipsis = { text: false, paragraph: false, title: false }

export function mount(plan: AntdPlan) {
  copies = 0
  combinedEllipsis = { text: false, paragraph: false, title: false }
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
  const popupHost = document.createElement(`div`)
  container.append(host, popupHost)
  root = createRoot(host)
  if (antd.status !== `ready`) return
  const portal = antd.portalProps
  flushSync(() =>
    root!.render(
      <ConfigProvider
        theme={antd.theme as never}
        getPopupContainer={() => popupHost}
      >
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
          <Typography.Text ellipsis data-m="ellipsis" style={{ width: 80 }}>
            A long label that must be truncated
          </Typography.Text>
          <Typography.Text
            copyable={{ onCopy: () => copies++ }}
            data-m="copyable-text"
          >
            Copyable inline text
          </Typography.Text>
          <Typography.Paragraph
            copyable={{ onCopy: () => copies++ }}
            data-m="copyable"
          >
            Copyable text
          </Typography.Paragraph>
          <Typography.Paragraph
            ellipsis={{ rows: 2 }}
            data-m="ellipsis-paragraph"
            style={{ width: 80 }}
          >
            A long paragraph that wraps and truncates after two lines of text
          </Typography.Paragraph>
          <Typography.Text
            ellipsis={{
              onEllipsis: (value) => {
                combinedEllipsis.text = value
              },
            }}
            copyable={{ onCopy: () => copies++ }}
            data-m="combined-text"
            style={{ width: 120 }}
          >
            A long copyable label that must be truncated
          </Typography.Text>
          <Typography.Paragraph
            ellipsis={{
              rows: 2,
              onEllipsis: (value) => {
                combinedEllipsis.paragraph = value
              },
            }}
            copyable={{ onCopy: () => copies++ }}
            data-m="combined-paragraph"
            style={{ width: 120 }}
          >
            A long copyable paragraph that wraps and truncates after two lines
          </Typography.Paragraph>
          <Typography.Title
            level={2}
            ellipsis={{
              onEllipsis: (value) => {
                combinedEllipsis.title = value
              },
            }}
            copyable={{ onCopy: () => copies++ }}
            data-m="combined-title"
            style={{ width: 150 }}
          >
            A long copyable heading that must be truncated
          </Typography.Title>
          <div data-m="select-host">
            {sizes.map((size) => (
              <Select
                key={size}
                size={antdSize[size]}
                value="first"
                open={size === `md`}
                rootClassName={size === `md` ? portal.rootClassName : undefined}
                options={[
                  { value: `first`, label: `First option` },
                  { value: `second`, label: `Second option` },
                ]}
              />
            ))}
          </div>
          <div data-m="table">
            <Table
              rowKey="key"
              columns={[
                {
                  title: `Heading`,
                  dataIndex: `text`,
                  render: (text: string) => (
                    <>
                      <p data-m="table-paragraph">{text}</p>
                      <p data-m="table-paragraph-second">More text</p>
                      <Typography.Paragraph data-m="table-typography">
                        Cell text
                      </Typography.Paragraph>
                    </>
                  ),
                },
              ]}
              dataSource={[{ key: `1`, text: `Body` }]}
              pagination={{
                pageSize: 1,
                total: 3,
                showSizeChanger: false,
                showTotal: (total) => `Total ${total}`,
              }}
            />
          </div>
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
        {/* Same native list outside the scope, for widget layout comparison. */}
        <Select
          open
          value="first"
          className="native-select"
          rootClassName="native-popup"
          options={[
            { value: `first`, label: `First option` },
            { value: `second`, label: `Second option` },
          ]}
        />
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
    marginLeft: parseFloat(s.marginLeft),
    paddingTop: parseFloat(s.paddingTop),
    paddingBottom: parseFloat(s.paddingBottom),
    paddingLeft: parseFloat(s.paddingLeft),
    listStyleType: s.listStyleType,
    overflow: s.overflow,
    textOverflow: s.textOverflow,
    scrollWidth: el.scrollWidth,
    clientWidth: el.clientWidth,
    lineClamp: s.getPropertyValue(`-webkit-line-clamp`),
    scrollHeight: el.scrollHeight,
    clientHeight: el.clientHeight,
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
  for (const [index, size] of sizes.entries()) {
    const select = document.querySelectorAll(
      `[data-m="select-host"] .ant-select`
    )[index]
    out[`select-${size}`] = box(select)
    out[`select-label-${size}`] = box(
      select?.querySelector(`.ant-select-selection-item`) ?? null
    )
    out[`select-search-${size}`] = box(
      select?.querySelector(`.ant-select-selection-search-input`) ?? null
    )
  }
  const selectors: Record<string, string> = {
    "select-option": `.scope-antd.ant-select-dropdown .ant-select-item-option-content`,
    "table-header": `[data-m="table"] th`,
    "table-cell": `[data-m="table"] td`,
    "table-total": `[data-m="table"] .ant-pagination-total-text`,
    "table-page": `[data-m="table"] .ant-pagination-item a`,
    "table-page-frame": `[data-m="table"] .ant-pagination-item`,
    "copy-button": `[data-m="copyable"] .ant-typography-copy`,
    "copy-text-button": `[data-m="copyable-text"] .ant-typography-copy`,
    "combined-text-button": `[data-m="combined-text"] .ant-typography-copy`,
    "combined-paragraph-button": `[data-m="combined-paragraph"] .ant-typography-copy`,
    "combined-title-button": `[data-m="combined-title"] .ant-typography-copy`,
  }
  for (const [name, selector] of Object.entries(selectors))
    out[name] = box(document.querySelector(selector))
  return out
}

export function layouts(): Record<string, WidgetLayout | null> {
  const selectors: Record<string, string> = {
    option: `.scope-antd.ant-select-dropdown .ant-select-item-option`,
    nativeOption: `.native-popup.ant-select-dropdown .ant-select-item-option`,
    list: `.scope-antd.ant-select-dropdown .rc-virtual-list-holder-inner`,
    nativeList: `.native-popup.ant-select-dropdown .rc-virtual-list-holder-inner`,
  }
  return Object.fromEntries(
    Object.entries(selectors).map(([name, selector]) => {
      const measured = box(document.querySelector(selector))
      if (!measured) return [name, null]
      const {
        marginTop,
        marginBottom,
        marginLeft,
        paddingTop,
        paddingBottom,
        paddingLeft,
        listStyleType,
      } = measured
      return [
        name,
        {
          marginTop,
          marginBottom,
          marginLeft,
          paddingTop,
          paddingBottom,
          paddingLeft,
          listStyleType,
        },
      ]
    })
  )
}

declare global {
  interface Window {
    antdIntegration: {
      mount: typeof mount
      measure: typeof measure
      layouts: typeof layouts
      status: () => string | undefined
      copies: () => number
      combinedEllipsis: () => {
        text: boolean
        paragraph: boolean
        title: boolean
      }
    }
  }
}
window.antdIntegration = {
  mount,
  measure,
  layouts,
  status: () => status,
  copies: () => copies,
  combinedEllipsis: () => combinedEllipsis,
}
