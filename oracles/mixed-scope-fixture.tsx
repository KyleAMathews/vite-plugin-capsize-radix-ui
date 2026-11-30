import { createElement } from "react"
import { createRoot } from "react-dom/client"
import { createPortal, flushSync } from "react-dom"
import * as R from "@radix-ui/themes"
import "@radix-ui/themes/styles.css"
import {
  ThemeProvider,
  createTheme,
  Typography as MuiText,
  Dialog as MuiDialog,
  Menu as MuiMenu,
} from "@mui/material"
import { Button as BaseButton } from "@base-ui/react/button"
import { Button as ShadcnButton } from "../demo/shadcn/button"
import { restoreMuiCallback } from "./mui-callback-packets"
import type { ScopeHost } from "./mixed-scope-plan"
export interface ScopePacket {
  host: ScopeHost
  css: string
  rootProps: { className: string } & Partial<
    Record<`data-typography-scope`, string>
  >
  portalProps: { className: string } & Partial<
    Record<`data-typography-scope`, string>
  >
  controlProps?: { className: string }
  labelProps?: { className: string }
  options?: Record<string, unknown>
}
type Text = {
  size: number
  line: number
  family: string
  color: string
  weight: number
  geometry: Record<string, string | number>
}
type Area = {
  marked: boolean
  className: string
  rhythm: number
  text: Record<string, Text>
  boundary?: Record<string, string | number>
  control: Record<string, string | number> | null
}
export interface ScopeOutcome {
  ok: boolean
  errors: string[]
  phases: Array<
    Record<
      | `outer`
      | `inner`
      | `neighbor`
      | `portal`
      | `solo-outer`
      | `solo-inner`
      | `solo-neighbor`
      | `solo-portal`
      | `portal-inner`
      | `solo-portal-inner`,
      Area
    >
  >
}
const root = createRoot(document.getElementById(`root`)!)
export function Roles({ packet }: { packet: ScopePacket }) {
  const host = packet.host
  const label = (
    <span {...packet.labelProps} data-control-label>
      Real control label
    </span>
  )
  return (
    <div className="type-prose" data-scope-roles>
      {host === `radix` ? (
        <>
          <R.Text as="p" size="3" data-role="body">
            First line
            <br />
            Second line
          </R.Text>
          <R.Heading as="h1" size="7" data-role="heading">
            Heading
          </R.Heading>
        </>
      ) : host === `mui` ? (
        <>
          <MuiText component="p" variant="body1" data-role="body">
            First line
            <br />
            Second line
          </MuiText>
          <MuiText component="h1" variant="h1" data-role="heading">
            Heading
          </MuiText>
        </>
      ) : (
        <>
          <p data-role="body">
            First line
            <br />
            Second line
          </p>
          <h1 data-role="heading">Heading</h1>
        </>
      )}
      <div>
        <p data-role="deep">Deeper semantic text</p>
      </div>
      <p data-role="plain">Plain paragraph</p>
      <p>
        <span data-role="inline">Normal inline text</span>
      </p>
      <p>
        <strong data-role="bold">Bold x</strong>
      </p>
      <p>
        <em data-role="italic">Italic x</em>
      </p>
      {host === `base-ui` && (
        <BaseButton {...packet.controlProps}>{label}</BaseButton>
      )}
      {host === `shadcn` && <ShadcnButton>{label}</ShadcnButton>}
    </div>
  )
}
export function Scope({
  packet,
  id,
  children,
  popup = `dialog`,
}: {
  popup?: `dialog` | `menu`
  packet: ScopePacket
  id: string
  children?: React.ReactNode
}) {
  const content = (
    <>
      <Roles packet={packet} />
      {children}
    </>
  )
  if (packet.host === `radix`)
    return (
      <R.Theme
        {...(id.endsWith(`portal`) ? packet.portalProps : packet.rootProps)}
        id={id}
        style={{ width: 400 }}
      >
        {content}
      </R.Theme>
    )
  if (packet.host === `mui`)
    return (
      <ThemeProvider
        theme={createTheme(restoreMuiCallback(packet.options!) as never)}
      >
        {id.endsWith(`portal`) ? (
          popup === `dialog` ? (
            <MuiDialog
              open
              hideBackdrop
              disablePortal
              disableAutoFocus
              disableEnforceFocus
              disableRestoreFocus
              disableScrollLock
              transitionDuration={0}
              {...packet.portalProps}
              id={id}
              style={{ width: 400, position: `relative` }}
            >
              {content}
            </MuiDialog>
          ) : (
            <MuiMenu
              open
              hideBackdrop
              disablePortal
              disableAutoFocus
              disableEnforceFocus
              disableRestoreFocus
              disableScrollLock
              transitionDuration={0}
              anchorReference="anchorPosition"
              anchorPosition={{ top: 0, left: 0 }}
              {...packet.portalProps}
              id={id}
              style={{ width: 400, position: `relative` }}
            >
              {content}
            </MuiMenu>
          )
        ) : (
          <div {...packet.rootProps} id={id} style={{ width: 400 }}>
            {content}
          </div>
        )}
      </ThemeProvider>
    )
  return (
    <div
      {...(id.endsWith(`portal`) ? packet.portalProps : packet.rootProps)}
      id={id}
      style={{ width: 400 }}
    >
      {content}
    </div>
  )
}
function geometry(
  node: Element,
  local = true
): Record<string, string | number> {
  const s = getComputedStyle(node)
  return Object.fromEntries([
    ...[
      `padding-top`,
      `padding-bottom`,
      `margin-top`,
      `margin-bottom`,
      `font-size`,
      `line-height`,
      `font-size-adjust`,
      `font-family`,
      `font-weight`,
      `font-style`,
      `color`,
      `--type-profile-above`,
      `--type-profile-below`,
      `--type-profile-bleed`,
      `--type-before-offset`,
      `--type-after-offset`,
    ].map((key) => [key, s.getPropertyValue(key)]),
    [`height`, node.getBoundingClientRect().height],
    ...(local
      ? [
          [
            `relative-top`,
            node.getBoundingClientRect().top -
              node.parentElement!.getBoundingClientRect().top,
          ],
          [
            `relative-bottom`,
            node.parentElement!.getBoundingClientRect().bottom -
              node.getBoundingClientRect().bottom,
          ],
        ]
      : []),
  ])
}
function area(id: string): Area {
  const el = document.getElementById(id)!,
    style = getComputedStyle(el)
  const text = Object.fromEntries(
    [`body`, `heading`, `deep`, `plain`, `inline`, `bold`, `italic`].map(
      (role) => {
        const node = el.querySelector(`[data-role="${role}"]`)!,
          s = getComputedStyle(node)
        return [
          role,
          {
            size: parseFloat(s.fontSize),
            line: parseFloat(s.lineHeight),
            family: s.fontFamily.split(`,`)[0].replaceAll(`"`, ``).trim(),
            color: s.color,
            weight: Number(s.fontWeight),
            geometry: geometry(node),
          },
        ]
      }
    )
  )
  return {
    marked: el.hasAttribute(`data-typography-scope`),
    className: el.className,
    rhythm: parseFloat(style.getPropertyValue(`--type-rhythm`)),
    text,
    boundary:
      id === `outer`
        ? geometry(document.getElementById(`nested-boundary`)!, false)
        : id === `solo-outer`
          ? geometry(document.getElementById(`solo-boundary`)!, false)
          : undefined,
    control: el.querySelector(
      `:scope > [data-scope-roles] [data-control-label]`
    )
      ? geometry(
          el.querySelector(`:scope > [data-scope-roles] [data-control-label]`)!
        )
      : null,
  }
}
async function mount({
  outer,
  inner,
  neighbor,
  outerLast,
  popup,
  portalInside,
  ancestor,
}: {
  outer: ScopePacket
  inner: ScopePacket
  neighbor: ScopePacket
  outerLast: boolean
  popup: `dialog` | `menu`
  portalInside: boolean
  ancestor: `div` | `pre` | `code` | `kbd` | `samp` | `native-code`
}) {
  flushSync(() =>
    root.render(
      <>
        <div data-styles>
          {(outerLast
            ? [inner, neighbor, outer]
            : [outer, neighbor, inner]
          ).map((p, i) => (
            <style key={i}>{p.css}</style>
          ))}
        </div>
        <Scope packet={outer} id="solo-outer" />
        <Scope packet={inner} id="solo-inner" />
        <Scope packet={neighbor} id="solo-neighbor" />
        <Scope packet={outer} id="solo-portal" popup={popup} />
        <Scope packet={inner} id="solo-portal-inner" />
        <p {...inner.rootProps} id="solo-boundary">
          Marked paragraph root
        </p>
        <Scope packet={outer} id="outer">
          <div className="type-prose">
            <p {...inner.rootProps} id="nested-boundary">
              Marked paragraph root
            </p>
            {createElement(
              ancestor === `native-code` ? `span` : ancestor,
              ancestor === `native-code` ? { className: `rt-Code` } : null,
              <Scope packet={inner} id="inner" />
            )}
          </div>
        </Scope>
        <Scope packet={neighbor} id="neighbor">
          <div className="type-prose" id="portal-target" />
        </Scope>
      </>
    )
  )
  const target = portalInside
    ? document.getElementById(`portal-target`)!
    : document.getElementById(`portal-host`)!
  flushSync(() =>
    portalRoot.render(
      createPortal(
        <Scope packet={outer} id="portal" popup={popup}>
          <Scope packet={inner} id="portal-inner" />
        </Scope>,
        target
      )
    )
  )
  await document.fonts.ready
  await new Promise(requestAnimationFrame)
  return Object.fromEntries(
    [
      `outer`,
      `inner`,
      `neighbor`,
      `portal`,
      `solo-outer`,
      `solo-inner`,
      `solo-neighbor`,
      `solo-portal`,
      `portal-inner`,
      `solo-portal-inner`,
    ].map((id) => [id, area(id)])
  )
}
const portalRoot = createRoot(document.getElementById(`portal-root`)!)
function clear() {
  flushSync(() => portalRoot.render(null))
  flushSync(() => root.render(null))
}
Object.assign(window, { mixedScopeFixture: { mount, clear } })
