// Real unstyled React libraries as receiving hosts for the headless integration
// oracle. Each renders its own primitives with the Base UI packet's generic
// props, exactly as an app would (docs/component-integrations.md, "Unstyled
// libraries"): rootProps/portalProps on the scope and popup, controlProps on
// every element that renders a native <button>, frameProps on the field that
// wraps an input, inputProps on the input, labelProps on control labels.
// Nothing here is library-specific CSS; the stylesheet is packet.css.
import { useRef, type ReactNode, type CSSProperties } from "react"
import * as Aria from "react-aria-components"
import * as HUI from "@headlessui/react"
import { ark } from "@ark-ui/react/factory"
import { Field as ArkField } from "@ark-ui/react/field"
import { Dialog as ArkDialog } from "@ark-ui/react/dialog"
import { Portal as ArkPortal } from "@ark-ui/react/portal"
import { Tabs as ArkTabs } from "@ark-ui/react/tabs"
import { Checkbox as ArkCheckbox } from "@ark-ui/react/checkbox"
import { Menu as ArkMenu } from "@ark-ui/react/menu"
import { Select as ArkSelect, createListCollection } from "@ark-ui/react/select"
import type { LibraryHost } from "./headless-library-names"

interface Props {
  className: string
}
interface Packet {
  controlProps: Props
  frameProps: Props
  inputProps: Props
  labelProps: Props
}
type ButtonProps = {
  packet: Packet
  style: CSSProperties
  children: ReactNode
}
type InputProps = {
  packet: Packet
  frameStyle: CSSProperties
  inputStyle: CSSProperties
}

export function LibraryButton({
  host,
  packet,
  style,
  children,
}: ButtonProps & { host: LibraryHost }) {
  const props = { ...packet.controlProps, "data-role": `button`, style }
  if (host === `react-aria`)
    return <Aria.Button {...props}>{children}</Aria.Button>
  if (host === `headless-ui`)
    return <HUI.Button {...props}>{children}</HUI.Button>
  return <ark.button {...props}>{children}</ark.button>
}

export function LibraryInput({
  host,
  packet,
  frameStyle,
  inputStyle,
}: InputProps & { host: LibraryHost }) {
  const frame = {
    ...packet.frameProps,
    "data-input-frame": ``,
    style: frameStyle,
  }
  const input = {
    ...packet.inputProps,
    "data-role": `input`,
    defaultValue: `Hgyp`,
    style: inputStyle,
  }
  if (host === `react-aria`)
    return (
      <Aria.TextField {...frame} aria-label="Library input">
        <Aria.Input {...input} />
      </Aria.TextField>
    )
  if (host === `headless-ui`)
    return (
      <HUI.Field {...frame}>
        <HUI.Input {...input} aria-label="Library input" />
      </HUI.Field>
    )
  return (
    <ArkField.Root {...frame}>
      <ArkField.Input {...input} aria-label="Library input" />
    </ArkField.Root>
  )
}

const arkItems = createListCollection({ items: [`Hgyp`, `Second`] })

// Select trigger, tab, checkbox label and menu item, each tagged data-widget.
export function LibraryWidgets({
  host,
  packet,
}: {
  host: LibraryHost
  packet: Packet
}) {
  const control = packet.controlProps
  if (host === `react-aria`)
    return (
      <div data-widgets>
        <Aria.Select aria-label="Library select" defaultSelectedKey="a">
          <Aria.Button {...control} data-widget="select-trigger">
            <Aria.SelectValue />
          </Aria.Button>
          <Aria.Popover>
            <Aria.ListBox>
              <Aria.ListBoxItem id="a">Hgyp</Aria.ListBoxItem>
            </Aria.ListBox>
          </Aria.Popover>
        </Aria.Select>
        <Aria.Tabs>
          <Aria.TabList aria-label="Library tabs">
            <Aria.Tab id="one" data-widget="tab">
              Hgyp
            </Aria.Tab>
          </Aria.TabList>
          <Aria.TabPanel id="one" />
        </Aria.Tabs>
        <Aria.Checkbox>
          <span data-widget="checkbox-label">Hgyp</span>
        </Aria.Checkbox>
        <Aria.Menu aria-label="Library menu">
          <Aria.MenuItem data-widget="menu-item">Hgyp</Aria.MenuItem>
        </Aria.Menu>
      </div>
    )
  if (host === `headless-ui`)
    return (
      <div data-widgets>
        <HUI.Listbox value="Hgyp" onChange={() => {}}>
          <HUI.ListboxButton {...control} data-widget="select-trigger">
            Hgyp
          </HUI.ListboxButton>
        </HUI.Listbox>
        <HUI.TabGroup>
          <HUI.TabList>
            <HUI.Tab {...control} data-widget="tab">
              Hgyp
            </HUI.Tab>
          </HUI.TabList>
          <HUI.TabPanels>
            <HUI.TabPanel />
          </HUI.TabPanels>
        </HUI.TabGroup>
        <HUI.Field>
          <HUI.Checkbox aria-label="Library checkbox" />
          <HUI.Label data-widget="checkbox-label">Hgyp</HUI.Label>
        </HUI.Field>
        <HUI.Menu>
          <HUI.MenuItems static>
            <HUI.MenuItem>
              <button {...control} data-widget="menu-item">
                Hgyp
              </button>
            </HUI.MenuItem>
          </HUI.MenuItems>
        </HUI.Menu>
      </div>
    )
  return (
    <div data-widgets>
      <ArkSelect.Root collection={arkItems} defaultValue={[`Hgyp`]}>
        <ArkSelect.Control>
          <ArkSelect.Trigger {...control} data-widget="select-trigger">
            <ArkSelect.ValueText />
          </ArkSelect.Trigger>
        </ArkSelect.Control>
      </ArkSelect.Root>
      <ArkTabs.Root defaultValue="one">
        <ArkTabs.List>
          <ArkTabs.Trigger {...control} value="one" data-widget="tab">
            Hgyp
          </ArkTabs.Trigger>
        </ArkTabs.List>
        <ArkTabs.Content value="one" />
      </ArkTabs.Root>
      <ArkCheckbox.Root>
        <ArkCheckbox.Control />
        <ArkCheckbox.Label data-widget="checkbox-label">Hgyp</ArkCheckbox.Label>
        <ArkCheckbox.HiddenInput />
      </ArkCheckbox.Root>
      <ArkMenu.Root open>
        <ArkMenu.Positioner>
          <ArkMenu.Content>
            <ArkMenu.Item value="one" data-widget="menu-item">
              Hgyp
            </ArkMenu.Item>
          </ArkMenu.Content>
        </ArkMenu.Positioner>
      </ArkMenu.Root>
    </div>
  )
}

// The library's own modal/dialog, portalled, carrying portalProps. As in any
// app, its title and body sit in a .type-prose container, where headings take
// the heading role (outside prose or flow, an h1 keeps the browser's styles).
// Headless UI
// always portals to its own root under <body>, so it cannot portal into a
// neighboring scope (portalInside); the oracle records that as a limit.
export function LibraryDialog({
  host,
  portalProps,
  container,
  children,
}: {
  host: LibraryHost
  portalProps: { className: string; "data-typography-scope": string }
  container: HTMLElement | undefined
  children: ReactNode
}) {
  const style: CSSProperties = { position: `absolute`, top: 500, left: 0 }
  const ref = useRef<HTMLElement | null>(container ?? null)
  ref.current = container ?? null
  const title = <span data-widget="dialog-title">Dialog title</span>
  const body = <span data-widget="dialog-body">Dialog body</span>
  if (host === `react-aria`)
    return (
      <Aria.Modal isOpen UNSTABLE_portalContainer={container}>
        <Aria.Dialog
          {...portalProps}
          id="portal"
          style={style}
          aria-label="Library dialog"
        >
          <div className="type-prose">
            <Aria.Heading slot="title" level={1}>
              {title}
            </Aria.Heading>
            <p>{body}</p>
          </div>
          {children}
        </Aria.Dialog>
      </Aria.Modal>
    )
  if (host === `headless-ui`)
    return (
      <HUI.Dialog open onClose={() => {}}>
        <HUI.DialogPanel {...portalProps} id="portal" style={style}>
          <div className="type-prose">
            <HUI.DialogTitle as="h1">{title}</HUI.DialogTitle>
            <HUI.DialogDescription>{body}</HUI.DialogDescription>
          </div>
          {children}
        </HUI.DialogPanel>
      </HUI.Dialog>
    )
  return (
    <ArkDialog.Root open modal={false}>
      <ArkPortal container={container ? ref : undefined}>
        <ArkDialog.Positioner>
          <ArkDialog.Content {...portalProps} id="portal" style={style}>
            <div className="type-prose">
              <ArkDialog.Title asChild>
                <h1>{title}</h1>
              </ArkDialog.Title>
              <ArkDialog.Description>{body}</ArkDialog.Description>
            </div>
            {children}
          </ArkDialog.Content>
        </ArkDialog.Positioner>
      </ArkPortal>
    </ArkDialog.Root>
  )
}
