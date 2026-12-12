import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import { createPortal } from "react-dom"
import { Button } from "@base-ui/react/button"
import { Input } from "@base-ui/react/input"
import { Dialog } from "@base-ui/react/dialog"
import { normalizeControlInputs } from "../src/typography/native-inputs"
import type { createBaseUIThemeOptions } from "../src/typography/base-ui"
import { isLibraryHost } from "./headless-library-names"
import {
  LibraryButton,
  LibraryDialog,
  LibraryInput,
  LibraryWidgets,
} from "./headless-library-hosts"

type Packet = Extract<
  ReturnType<typeof createBaseUIThemeOptions>,
  { status: `ready` }
>
const root = createRoot(document.getElementById(`root`)!)
export function Roles({ packet, host }: { packet: Packet; host: string }) {
  const ButtonComponent = host === `base-ui` ? Button : `button`
  const buttonStyle = {
    display: `inline-flex`,
    alignItems: `center`,
    width: 180,
    height: 42,
    padding: 0,
    border: 0,
  } as const
  const libraryLabel = (
    <span {...packet.labelProps}>
      <span
        data-baseline
        style={{ fontSize: 0, lineHeight: 0, fontSizeAdjust: `none` }}
      />
      Hgyp
    </span>
  )
  const InputComponent = host === `base-ui` ? Input : `input`
  return (
    <>
      <div
        className="type-flow"
        data-flow
        style={{ gap: `var(--type-rhythm)` }}
      >
        <p data-role="body">
          Agypqj
          <br />
          Another line
        </p>
        <h1 data-role="heading">
          Agypqj
          <br />
          Another line
        </h1>
      </div>
      {isLibraryHost(host) ? (
        <>
          <LibraryButton host={host} packet={packet} style={buttonStyle}>
            {libraryLabel}
          </LibraryButton>
          <LibraryInput
            host={host}
            packet={packet}
            frameStyle={{ width: 180, height: 42 }}
            inputStyle={{ width: `100%`, padding: 0, border: 0 }}
          />
          <LibraryWidgets host={host} packet={packet} />
        </>
      ) : (
        <>
          <ButtonComponent
            {...packet.controlProps}
            data-role="button"
            style={{
              display: `inline-flex`,
              alignItems: `center`,
              width: 180,
              height: 42,
              padding: 0,
              border: 0,
            }}
          >
            <span {...packet.labelProps}>
              <span
                data-baseline
                style={{ fontSize: 0, lineHeight: 0, fontSizeAdjust: `none` }}
              />
              Hgyp
            </span>
          </ButtonComponent>
          <div
            {...packet.frameProps}
            data-input-frame
            style={{
              width: 180,
              height: 42,
            }}
          >
            <InputComponent
              {...packet.inputProps}
              data-role="input"
              defaultValue="Hgyp"
              style={{ width: `100%`, padding: 0, border: 0 }}
            />
          </div>
        </>
      )}
    </>
  )
}
export function Scope({
  host,
  packet,
  id,
  nested,
  portalInside = false,
}: {
  host: string
  packet: Packet
  id: string
  nested?: Packet
  portalInside?: boolean
}) {
  const content = <Roles packet={packet} host={host} />
  return (
    <div {...packet.rootProps} id={id}>
      <style>{packet.css}</style>
      {content}
      {nested && (
        <div className="type-prose">
          <Scope host={host} packet={nested} id="nested" />
        </div>
      )}
      {id === `nested` && (
        <p data-role="unmanaged">Unmanaged inner paragraph</p>
      )}
      {id === `main` && isLibraryHost(host) && (
        <LibraryDialog
          host={host}
          portalProps={packet.portalProps}
          container={
            portalInside
              ? (document.getElementById(`portal-target`) ?? undefined)
              : undefined
          }
        >
          {content}
          <p data-role="unmanaged">Unmanaged portal paragraph</p>
        </LibraryDialog>
      )}
      {id === `main` &&
        !isLibraryHost(host) &&
        (host === `base-ui` ? (
          <Dialog.Root open modal={false}>
            <Dialog.Portal
              container={
                portalInside
                  ? document.getElementById(`portal-target`)
                  : undefined
              }
            >
              <Dialog.Popup
                {...packet.portalProps}
                id="portal"
                style={{ position: `absolute`, top: 500, left: 0 }}
                initialFocus={false}
              >
                <Dialog.Title style={{ display: `none` }}>
                  Typography receiving fixture
                </Dialog.Title>
                {content}
                <p data-role="unmanaged">Unmanaged portal paragraph</p>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
        ) : (
          createPortal(
            <div {...packet.portalProps} id="portal">
              {content}
              <p data-role="unmanaged">Unmanaged portal paragraph</p>
            </div>,
            portalInside
              ? document.getElementById(`portal-target`)!
              : document.body
          )
        ))}
    </div>
  )
}
// Read the browser's native editor baseline independently of its correction.
// Copy the fully computed face/box into a zero-leading inline lane, neutralizing
// the engine's relative positioning. The marker exposes the browser baseline.
function inputBaseline(input: HTMLInputElement, frame: Element) {
  const lane = document.createElement(`div`)
  lane.style.cssText = `position:absolute;left:-10000px;font-size:0;line-height:0;white-space:nowrap;visibility:hidden`
  const clone = document.createElement(`input`)
  const style = getComputedStyle(input)
  for (const property of style)
    clone.style.setProperty(property, style.getPropertyValue(property))
  const bounds = input.getBoundingClientRect()
  Object.assign(clone.style, {
    position: `static`,
    top: `auto`,
    left: `auto`,
    transform: `none`,
    margin: `0px`,
    display: `inline-block`,
    verticalAlign: `baseline`,
    boxSizing: `border-box`,
    width: `${bounds.width}px`,
    height: `${bounds.height}px`,
  })
  clone.value = `H`
  const marker = document.createElement(`span`)
  marker.style.cssText = `display:inline-block;vertical-align:baseline;width:0;height:0`
  lane.append(clone, marker)
  document.body.append(lane)
  try {
    return (
      bounds.top -
      frame.getBoundingClientRect().top +
      marker.getBoundingClientRect().top -
      clone.getBoundingClientRect().top
    )
  } finally {
    lane.remove()
  }
}
type Anchor = {
  family: string
  weight: number
  style: string
  capHeight: number
  xHeight: number
  resource: string
}
let anchors: readonly Anchor[] = []
function area(id: string) {
  const el = document.getElementById(id)!
  const text = (key: string, found?: Element) => {
    const node = found ?? el.querySelector(`[data-role="${key}"]`)!
    const s = getComputedStyle(node)
    const family = s.fontFamily.split(`,`)[0].replaceAll(`"`, ``).trim()
    const face = anchors.find(
      (a) =>
        a.family === family &&
        a.weight === Number(s.fontWeight) &&
        a.style === s.fontStyle
    )
    const capProbe = document.createElement(`span`)
    Object.assign(capProbe.style, {
      position: `absolute`,
      visibility: `hidden`,
      height: `0px`,
      width: `64cap`,
      fontFamily: s.fontFamily,
      fontSize: s.fontSize,
      fontWeight: s.fontWeight,
      fontStyle: s.fontStyle,
      fontSizeAdjust: s.fontSizeAdjust,
    })
    document.body.append(capProbe)
    const cap = capProbe.getBoundingClientRect().width / 64
    capProbe.remove()
    return {
      lowercase: face ? (cap * face.xHeight) / face.capHeight : NaN,
      color: s.color,
      size: parseFloat(s.fontSize),
      referenceSize: parseFloat(s.getPropertyValue(`--type-reference-size`)),
      resource: face?.resource,
      line: parseFloat(
        key === `input`
          ? getComputedStyle(node.parentElement!).lineHeight
          : s.lineHeight
      ),
      family: s.fontFamily.split(`,`)[0].replaceAll(`"`, ``).trim(),
      weight: Number(s.fontWeight),
    }
  }
  const flow = el.querySelector(`[data-flow]`)!,
    frame = el.querySelector(`[data-role="button"]`)!,
    r = frame.getBoundingClientRect()
  return {
    inputBaseline: inputBaseline(
      el.querySelector(`input[data-role="input"]`)!,
      el.querySelector(`[data-input-frame]`)!
    ),
    inputFrameHeight: el
      .querySelector(`[data-input-frame]`)!
      .getBoundingClientRect().height,
    className: el.className,
    scopeMarker: el.hasAttribute(`data-typography-scope`),
    body: text(`body`),
    heading: text(`heading`),
    unmanaged: id === `nested` || id === `portal` ? text(`unmanaged`) : null,
    button: text(`button`),
    input: text(`input`),
    // Library hosts' widgets, by data-widget (oracles/headless-library-hosts.tsx).
    widgets: Object.fromEntries(
      [...el.querySelectorAll(`[data-widget]`)]
        .filter(
          (node) =>
            node.closest(`[data-typography-scope]`) === el ||
            (id === `portal` && el.contains(node))
        )
        .map((node) => [node.getAttribute(`data-widget`), text(``, node)])
    ),
    flow: flow.getBoundingClientRect().height,
    gap: parseFloat(getComputedStyle(flow).gap),
    frameHeight: r.height,
    frameWidth: r.width,
    baseline:
      el.querySelector(`[data-baseline]`)!.getBoundingClientRect().top - r.top,
  }
}
async function mount({
  host,
  main,
  neighbor,
  nested,
  anchors: suppliedAnchors,
  outerLast,
  portalInside,
}: {
  host: string
  main: Packet
  neighbor: Packet
  nested: Packet
  anchors: readonly Anchor[]
  outerLast: boolean
  portalInside: boolean
}) {
  const portalHost = document.getElementById(`portal-host`)!
  portalHost.className = neighbor.rootProps.className
  portalHost.setAttribute(`data-typography-scope`, ``)
  anchors = suppliedAnchors
  flushSync(() =>
    root.render(
      <>
        <Scope
          host={host}
          packet={main}
          id="main"
          nested={nested}
          portalInside={portalInside}
        />
        <Scope host={host} packet={neighbor} id="neighbor" />
      </>
    )
  )
  if (outerLast) {
    const main = document.getElementById(`main`)!
    main.append(main.querySelector(`:scope >style`)!)
  }
  await document.fonts.ready
  await new Promise(requestAnimationFrame)
  // Some libraries mount their portal after hydration-like effects (Headless
  // UI's Dialog does): wait, a bounded number of frames, for the popup.
  for (let i = 0; i < 60 && !document.getElementById(`portal`); i++)
    await new Promise(requestAnimationFrame)
  await document.fonts.ready
  normalizeControlInputs(document)
  return {
    status: `ready`,
    root: area(`main`),
    portal: area(`portal`),
    neighbor: area(`neighbor`),
    nested: area(`nested`),
  }
}
function clear() {
  flushSync(() => root.render(null))
}
Object.assign(window, { headlessFixture: { mount, clear } })
