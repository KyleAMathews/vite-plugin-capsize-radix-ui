import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import {
  ThemeProvider,
  createTheme,
  Typography as MuiText,
  Menu as MuiMenu,
  MenuItem as MuiMenuItem,
} from "@mui/material"
import { restoreMuiCallback } from "./mui-callback-packets"

export interface WidgetInput {
  host: `mui` | `aria`
  role: string
  item: string
  css: string
  nestedCss: string
  /** Extra CSS after the library's (the calibration's prose list styles). */
  inject: string
  options?: Record<string, unknown>
}
export type Box = Record<string, string | number>
export interface WidgetReading {
  /** The reference role text in the scope: body `p`, or MUI's body1. */
  reference: Box
  /** Each item's text, in the scope. */
  items: Box[]
  /** Layout of the list and its items, in the scope and outside any. */
  layout: { scoped: Box[]; control: Box[] }
  /** A nested scope's root as the list's last line, and rendered alone. */
  nested: { scoped: number; solo: number }
}

const root = createRoot(document.getElementById(`root`)!)
const text = (el: Element): Box => {
  const s = getComputedStyle(el)
  return {
    family: s.fontFamily,
    size: parseFloat(s.fontSize),
    line: parseFloat(s.lineHeight),
  }
}
const layoutKeys = [
  `display`,
  `margin-top`,
  `margin-bottom`,
  `margin-left`,
  `margin-right`,
  `padding-top`,
  `padding-bottom`,
  `padding-left`,
  `padding-right`,
  `list-style-type`,
  `list-style-position`,
  `list-style-image`,
  `text-box-trim`,
]
const layout = (list: Element): Box[] =>
  [list, ...list.children].map((el) => {
    const s = getComputedStyle(el)
    return Object.fromEntries(layoutKeys.map((k) => [k, s.getPropertyValue(k)]))
  })
const nestedContent = (
  <div className="scope-nested" data-typography-scope="">
    <p>Nested paragraph</p>
    <button type="button">Nested button</button>
  </div>
)

function Widget({ input }: { input: WidgetInput }) {
  if (input.host === `mui`)
    return (
      <MuiMenu
        open
        hideBackdrop
        disablePortal
        disableAutoFocus
        disableAutoFocusItem
        disableEnforceFocus
        disableRestoreFocus
        disableScrollLock
        transitionDuration={0}
        anchorReference="anchorPosition"
        anchorPosition={{ top: 0, left: 0 }}
        style={{ position: `relative` }}
      >
        <MuiMenuItem data-item="">First item</MuiMenuItem>
        <MuiMenuItem data-item="">Second item</MuiMenuItem>
        <li role="none" data-nested-host="">
          {nestedContent}
        </li>
      </MuiMenu>
    )
  return (
    <ul role={input.role} data-widget="">
      <li role={input.item} data-item="">
        First item
      </li>
      <li role={input.item} data-item="">
        Second item
      </li>
      <li role="none" data-nested-host="">
        {nestedContent}
      </li>
    </ul>
  )
}

async function mount(input: WidgetInput): Promise<WidgetReading> {
  const page = (
    <>
      <style>{`${input.css}\n${input.nestedCss}\n${input.inject}`}</style>
      <div
        className="scope-outer"
        data-typography-scope=""
        id="scoped"
        style={{ width: 400 }}
      >
        <p data-ref="body">Reference paragraph</p>
        {input.host === `mui` && (
          <MuiText variant="body1" data-ref="variant">
            Reference body1
          </MuiText>
        )}
        <Widget input={input} />
      </div>
      <div id="control" style={{ width: 400 }}>
        <Widget input={input} />
      </div>
      <div id="solo" style={{ width: 400 }}>
        {nestedContent}
      </div>
    </>
  )
  flushSync(() =>
    root.render(
      input.host === `mui` ? (
        <ThemeProvider
          theme={createTheme(restoreMuiCallback(input.options!) as never)}
        >
          {page}
        </ThemeProvider>
      ) : (
        page
      )
    )
  )
  // MUI's list slot takes no data attribute across versions; mark it here.
  for (const el of document.querySelectorAll(`ul.MuiList-root`))
    el.setAttribute(`data-widget`, ``)
  // The control receives the scope's inherited text, so em-based native
  // layout compares like for like; only the prose rules are absent.
  const scopeStyle = getComputedStyle(document.getElementById(`scoped`)!),
    controlEl = document.getElementById(`control`)!
  for (const k of [`font-family`, `font-size`, `line-height`, `font-weight`])
    controlEl.style.setProperty(k, scopeStyle.getPropertyValue(k))
  await document.fonts.ready
  await new Promise(requestAnimationFrame)
  const scoped = document.getElementById(`scoped`)!,
    control = document.getElementById(`control`)!,
    list = (el: Element) => el.querySelector(`[data-widget]`)!,
    nestedHeight = (el: Element) =>
      el.querySelector(`.scope-nested`)!.getBoundingClientRect().height
  return {
    reference: text(
      scoped.querySelector(
        input.host === `mui` ? `[data-ref="variant"]` : `[data-ref="body"]`
      )!
    ),
    items: [...list(scoped).querySelectorAll(`[data-item]`)].map(text),
    layout: { scoped: layout(list(scoped)), control: layout(list(control)) },
    nested: {
      scoped: nestedHeight(list(scoped)),
      solo: nestedHeight(document.getElementById(`solo`)!),
    },
  }
}
function clear() {
  flushSync(() => root.render(null))
}
Object.assign(window, { widgetListFixture: { mount, clear } })
