import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import { Select } from "@base-ui/react/select"
import type { createBaseUIThemeOptions } from "../src/typography/base-ui"

type Packet = Extract<
  ReturnType<typeof createBaseUIThemeOptions>,
  { status: `ready` }
>
type Input = {
  packet: Packet
  semantic: boolean
  nested: boolean
  neighbor: Packet
  fault?: `portal` | `control` | `label` | `list` | `frame`
}
const root = createRoot(document.getElementById(`root`)!)

function Widget({
  packet,
  scoped,
  semantic,
  nested,
  fault,
}: Input & { scoped: boolean }) {
  const popupProps = scoped && fault !== `portal` ? packet.portalProps : {}
  return (
    <Select.Root open modal={false} defaultValue="one">
      <Select.Trigger
        {...(scoped && fault !== `control` ? packet.controlProps : {})}
        data-trigger={scoped ? `scoped` : `control`}
        style={{
          display: `inline-flex`,
          alignItems: `center`,
          boxSizing: `border-box`,
          width: 186,
          height: 44,
          border: `3px solid`,
          padding: `5px`,
        }}
      >
        <span
          {...(scoped && fault !== `control` && fault !== `label`
            ? packet.labelProps
            : {})}
        >
          <span
            data-baseline
            style={{ fontSize: 0, lineHeight: 0, fontSizeAdjust: `none` }}
          />
          <Select.Value />
        </span>
      </Select.Trigger>
      <Select.Portal
        container={
          scoped && nested
            ? document.getElementById(`portal-target`)
            : undefined
        }
      >
        <Select.Positioner alignItemWithTrigger={false}>
          <Select.Popup
            {...popupProps}
            data-popup={scoped ? `scoped` : `control`}
            style={{
              boxSizing: `border-box`,
              width: 260,
              height: 150,
              border: `4px solid`,
              padding: `7px`,
            }}
          >
            <Select.List render={semantic ? <ul /> : <div />} data-list="">
              <Select.Item render={semantic ? <li /> : <div />} value="one">
                <Select.ItemText data-option-text="">
                  First item
                </Select.ItemText>
              </Select.Item>
              <Select.Item render={semantic ? <li /> : <div />} value="two">
                <Select.ItemText data-option-text="">
                  Second item
                </Select.ItemText>
              </Select.Item>
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  )
}
const text = (element: Element) => {
  const s = getComputedStyle(element)
  return {
    family: s.fontFamily.split(`,`)[0].replaceAll(`"`, ``).trim(),
    size: parseFloat(s.fontSize),
    line: parseFloat(s.lineHeight),
    weight: Number(s.fontWeight),
    color: s.color,
    referenceSize: parseFloat(s.getPropertyValue(`--type-reference-size`)),
  }
}
const keys = [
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
const layout = (list: Element) =>
  [list, ...list.children].map((el) =>
    Object.fromEntries(
      keys.map((k) => [k, getComputedStyle(el).getPropertyValue(k)])
    )
  )
async function mount(input: Input) {
  const { packet, neighbor, fault } = input
  const target = document.getElementById(`portal-target`)!
  target.className = neighbor.rootProps.className
  target.setAttribute(`data-typography-scope`, ``)
  flushSync(() =>
    root.render(
      <>
        <style>
          {packet.css}
          {neighbor.css}
          {fault === `list`
            ? `\n.${packet.rootProps.className} ul[role="listbox"] { padding-left: 45px; list-style-type: disc }\n.${packet.rootProps.className} li[role="option"] { margin-bottom: 20px }`
            : ``}
          {fault === `frame`
            ? `\n.${packet.rootProps.className} [data-trigger="scoped"] { width: 190px !important }`
            : ``}
        </style>
        <div {...packet.rootProps} id="scoped">
          <p data-reference="">Reference</p>
          <Widget {...input} scoped />
        </div>
        <div id="control">
          <Widget {...input} scoped={false} />
        </div>
      </>
    )
  )
  for (
    let i = 0;
    i < 60 && document.querySelectorAll(`[data-popup]`).length < 2;
    i++
  )
    await new Promise(requestAnimationFrame)
  await document.fonts.ready
  await new Promise(requestAnimationFrame)
  const reference = document.querySelector(`[data-reference]`)!
  const rs = getComputedStyle(reference)
  const controlPopup = document.querySelector(
    `[data-popup="control"]`
  ) as HTMLElement
  // Match inherited text, leaving the control popup outside every scope.
  for (const k of [
    `font-family`,
    `font-size`,
    `line-height`,
    `font-weight`,
    `color`,
    `font-size-adjust`,
  ])
    controlPopup.style.setProperty(k, rs.getPropertyValue(k))
  const popup = document.querySelector(`[data-popup="scoped"]`)!
  const list = popup.querySelector(`[data-list]`)!
  const controlList = controlPopup.querySelector(`[data-list]`)!
  const trigger = document.querySelector(`[data-trigger="scoped"]`)!
  const rect = (el: Element) => {
    const r = el.getBoundingClientRect()
    const s = getComputedStyle(el)
    return {
      width: r.width,
      height: r.height,
      padding: s.padding,
      border: s.borderTopWidth,
    }
  }
  return {
    reference: text(reference),
    trigger: text(trigger),
    label: text(trigger.querySelector(`span`)!),
    baseline:
      trigger.querySelector(`[data-baseline]`)!.getBoundingClientRect().top -
      trigger.getBoundingClientRect().top,
    triggerFrame: rect(trigger),
    popupFrame: rect(popup),
    popupScope: popup.hasAttribute(`data-typography-scope`),
    popupClass: popup.className,
    portalled: !document.getElementById(`scoped`)!.contains(popup),
    insideNeighbor: target.contains(popup),
    listRole: list.getAttribute(`role`),
    options: [...list.querySelectorAll(`[role="option"]`)].map(text),
    optionText: [...list.querySelectorAll(`[data-option-text]`)].map(text),
    layout: { scoped: layout(list), control: layout(controlList) },
  }
}
function clear() {
  flushSync(() => root.render(null))
}
Object.assign(window, { baseUISelectFixture: { mount, clear } })
