import {
  observeSourceText,
  type SourceTextAnchor,
} from "./source-text-observation"
import { createRoot } from "react-dom/client"
import { flushSync, createPortal } from "react-dom"
import { Button } from "../demo/shadcn/button"
import { buttonVariants } from "../demo/shadcn/button-variants"
import { Input } from "../demo/shadcn/input"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "../demo/shadcn/dialog"
import type { createShadcnThemeOptions } from "../src/typography/shadcn"
import type { UtilityPlan } from "./utility-integration-plan"
import { isLibraryHost } from "./headless-library-names"
import {
  UtilityLibraryButton,
  UtilityLibraryDescription,
  UtilityLibraryDialog,
  UtilityLibraryInput,
  UtilityLibraryTitle,
} from "./utility-library-hosts"

type Packet = Extract<
  ReturnType<typeof createShadcnThemeOptions>,
  { status: `ready` }
>

const root = createRoot(document.getElementById(`root`)!)
let anchors: readonly SourceTextAnchor[] = []
export function Roles({
  host,
  packet,
  h,
}: {
  host: string
  packet: Packet
  h: UtilityPlan
}) {
  const buttonStyle = h.overrides
    ? { height: 42, fontSize: 18.5, lineHeight: 1.2, padding: 0 }
    : undefined
  const inputStyle = h.overrides
    ? { height: 42, fontSize: 18.5, lineHeight: 1.2, padding: 0 }
    : undefined
  const utilities = [
    `text-xs`,
    `text-sm`,
    `text-base`,
    `text-lg`,
    `text-xl`,
    `text-2xl`,
    `text-3xl`,
    `text-4xl`,
    `text-5xl`,
    `text-6xl`,
    `text-7xl`,
    `text-8xl`,
    `text-9xl`,
    `2xl:text-xs`,
    `2xl:text-sm`,
    `2xl:text-base`,
    `2xl:text-lg`,
    `2xl:text-xl`,
    `2xl:text-2xl`,
    `2xl:text-3xl`,
    `2xl:text-4xl`,
    `2xl:text-5xl`,
    `2xl:text-6xl`,
    `2xl:text-7xl`,
    `2xl:text-8xl`,
    `2xl:text-9xl`,
  ]
  const label = (
    <span {...packet.labelProps}>
      <span
        data-baseline
        style={{ fontSize: 0, lineHeight: 0, fontSizeAdjust: `none` }}
      />
      Hgyp
    </span>
  )
  return (
    <>
      <div className="type-flow gap-4" data-flow>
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
      <div
        style={{
          position: `absolute`,
          left: -10000,
          height: 0,
          overflow: `hidden`,
        }}
      >
        {utilities.map((name) => (
          <span key={name} className={name} data-utility={name}>
            Hgyp
            <strong data-utility-strong style={{ display: `inline-block` }}>
              Hgyp
            </strong>
          </span>
        ))}
      </div>
      <span
        data-explicit-leading
        className="text-lg leading-loose"
        style={h.overrides ? { lineHeight: 1.23 } : undefined}
      >
        Explicit leading
      </span>
      <div data-spacing className="flex gap-3 p-2">
        <span>Spacing</span>
        <span>Sibling</span>
      </div>
      {isLibraryHost(host) ? (
        <UtilityLibraryButton
          host={host}
          size={h.nativeSize}
          style={buttonStyle}
        >
          {label}
        </UtilityLibraryButton>
      ) : host === `shadcn` ? (
        <Button data-role="button" size={h.nativeSize} style={buttonStyle}>
          {label}
        </Button>
      ) : (
        <button
          data-slot="button"
          data-size={h.nativeSize}
          data-role="button"
          className={buttonVariants({ size: h.nativeSize })}
          style={buttonStyle}
        >
          {label}
        </button>
      )}
      {isLibraryHost(host) ? (
        <UtilityLibraryInput host={host} style={inputStyle} />
      ) : host === `shadcn` ? (
        <Input
          data-role="input"
          aria-label="Utility input"
          defaultValue="Hgyp"
          style={inputStyle}
        />
      ) : (
        <input
          data-slot="input"
          data-role="input"
          aria-label="Utility input"
          defaultValue="Hgyp"
          className="h-9 w-full min-w-0 border px-3 py-1 text-base md:text-sm"
          style={inputStyle}
        />
      )}
    </>
  )
}
export function Scope({
  host,
  packet,
  nested,
  foreign,
  id,
  h,
}: {
  host: string
  packet: Packet
  nested?: Packet
  foreign?: Packet
  id: string
  h: UtilityPlan
}) {
  const title = isLibraryHost(host) ? (
    <UtilityLibraryTitle host={host} />
  ) : host === `shadcn` ? (
    <DialogTitle data-role="dialog-title">Dialog title</DialogTitle>
  ) : (
    <h2
      data-slot="dialog-title"
      data-role="dialog-title"
      className="text-lg leading-none font-semibold"
    >
      Dialog title
    </h2>
  )
  const description = isLibraryHost(host) ? (
    <UtilityLibraryDescription host={host} />
  ) : host === `shadcn` ? (
    <DialogDescription data-role="description">Description</DialogDescription>
  ) : (
    <p
      data-slot="dialog-description"
      data-role="description"
      className="text-sm"
    >
      Description
    </p>
  )
  const popup = (
    <>
      {title}
      {description}
      <Roles host={host} packet={packet} h={h} />
      <p data-role="unmanaged">A portal paragraph</p>
    </>
  )
  return (
    <div {...packet.rootProps} id={id}>
      <style>{packet.css}</style>
      <Roles host={host} packet={packet} h={h} />
      {nested && (
        <div className="type-prose">
          <Scope
            host={host}
            packet={nested}
            id="nested"
            h={{ ...h, overrides: false, updates: false }}
          />
        </div>
      )}
      {foreign && (
        <div {...foreign.rootProps} id="foreign">
          <style>{foreign.css}</style>
          <span data-slot="dialog-title">Foreign inherited title</span>
        </div>
      )}
      {id === `nested` && <p data-role="unmanaged">A nested paragraph</p>}
      {id === `main` && isLibraryHost(host) && (
        <UtilityLibraryDialog host={host} portalProps={packet.portalProps}>
          {popup}
        </UtilityLibraryDialog>
      )}
      {id === `main` &&
        !isLibraryHost(host) &&
        (host === `shadcn` ? (
          <Dialog open modal={false}>
            <DialogContent
              {...packet.portalProps}
              id="portal"
              showCloseButton={false}
              onOpenAutoFocus={(e) => e.preventDefault()}
              style={{
                position: `absolute`,
                top: 500,
                left: 0,
                transform: `none`,
              }}
            >
              {popup}
            </DialogContent>
          </Dialog>
        ) : (
          createPortal(
            <div {...packet.portalProps} id="portal">
              {popup}
            </div>,
            document.body
          )
        ))}
    </div>
  )
}
const text = (node: Element) => observeSourceText(node, anchors)

function area(id: string) {
  const el = document.getElementById(id)!,
    get = (key: string) => el.querySelector(`[data-role="${key}"]`)!,
    button = get(`button`),
    input = get(`input`) as HTMLInputElement,
    flow = el.querySelector(`[data-flow]`)!,
    spacing = getComputedStyle(el.querySelector(`[data-spacing]`)!)
  input.focus()
  input.value = `native editing`
  input.setSelectionRange(1, 2)
  // Focus may scroll the page; measure all frame-relative geometry afterward.
  const frame = button.getBoundingClientRect()
  return {
    utilities: [...el.querySelectorAll(`[data-utility]`)]
      .filter((node) => node.closest(`[data-typography-scope]`) === el)
      .map((node) => ({
        name: node.getAttribute(`data-utility`)!,
        ...text(node),
        strong: text(node.querySelector(`[data-utility-strong]`)!),
      })),
    className: el.className,
    body: text(get(`body`)),
    explicitLeading: text(el.querySelector(`[data-explicit-leading]`)!),
    heading: text(get(`heading`)),
    button: text(button),
    input: {
      ...text(input),
      rawLineHeight: getComputedStyle(input).lineHeight,
      referenceLineHeight: parseFloat(
        getComputedStyle(input).getPropertyValue(
          `--type-code-source-line-height`
        )
      ),
    },
    title: id === `portal` ? text(get(`dialog-title`)) : null,
    description: id === `portal` ? text(get(`description`)) : null,
    unmanaged:
      id === `nested` || id === `portal` ? text(get(`unmanaged`)) : null,
    flow: flow.getBoundingClientRect().height,
    gap: parseFloat(getComputedStyle(flow).gap),
    spacingGap: parseFloat(spacing.gap),
    spacingPadding: parseFloat(spacing.paddingTop),
    height: frame.height,
    inputHeight: input.getBoundingClientRect().height,
    baseline:
      el.querySelector(`[data-baseline]`)!.getBoundingClientRect().top -
      frame.top,
    editing: {
      active: document.activeElement === input,
      tag: input.tagName,
      value: input.value,
      start: input.selectionStart,
      end: input.selectionEnd,
    },
    offset: input.style.getPropertyValue(`--type-input-offset`),
  }
}
async function mount({
  host,
  main,
  nested,
  foreign,
  neighbor,
  h,
  anchors: provided,
}: {
  host: string
  main: Packet
  nested: Packet
  foreign: Packet
  neighbor: Packet
  h: UtilityPlan
  anchors: readonly SourceTextAnchor[]
}) {
  anchors = provided
  flushSync(() =>
    root.render(
      <>
        <Scope
          host={host}
          packet={main}
          nested={nested}
          foreign={foreign}
          id="main"
          h={h}
        />

        <Scope
          host={host}
          packet={neighbor}
          id="neighbor"
          h={{ ...h, overrides: false, updates: false }}
        />
      </>
    )
  )
  document.documentElement.className = h.portalInside
    ? neighbor.rootProps.className
    : ``
  document.documentElement.toggleAttribute(
    `data-typography-scope`,
    h.portalInside
  )
  document.body.className = h.portalInside ? `type-prose` : ``
  if (h.outerLast) {
    const main = document.getElementById(`main`)!
    main.append(main.querySelector(`:scope >style`)!)
  }
  // Some libraries mount their portal after an effect (Headless UI, React
  // Aria's Popover): wait, a bounded number of frames, for the popup.
  for (let i = 0; i < 60 && !document.getElementById(`portal`); i++)
    await new Promise(requestAnimationFrame)
  await document.fonts.ready
  // Native transition-all animates font/height updates. The mounted checkpoint
  // is settled rendering, so await the actual finite animations, not a timer.
  document.body.getBoundingClientRect()
  await Promise.all(
    document.getAnimations().map((animation) => animation.finished)
  )
  return {
    status: `ready` as const,
    inputGeometry: main.nativeInputGeometry,
    foreign: text(
      document.querySelector(`#foreign [data-slot="dialog-title"]`)!
    ),
    root: area(`main`),
    portal: area(`portal`),
    nested: area(`nested`),
    neighbor: area(`neighbor`),
  }
}
function clear() {
  flushSync(() => root.render(null))
  document.body.className = ``
  document.documentElement.className = ``
  document.documentElement.removeAttribute(`data-typography-scope`)
}
Object.assign(window, { utilityFixture: { mount, clear } })
export type UtilityArea = ReturnType<typeof area>
export type UtilityObservation = Awaited<ReturnType<typeof mount>>
