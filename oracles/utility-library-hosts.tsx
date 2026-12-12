// Real unstyled React libraries as Tailwind hosts for the utility integration
// oracle: shadcn-style components an app builds on React Aria Components,
// Headless UI or Ark UI. Each carries shadcn's Tailwind classes and data-slot
// hooks (button, input, dialog-title, dialog-description), copied from the
// new-york-v4 registry sources in demo/shadcn/ (which stay verbatim), so the
// shadcn adapter receives them exactly as it receives shadcn's own components.
import type { CSSProperties, ReactNode } from "react"
import * as Aria from "react-aria-components"
import * as HUI from "@headlessui/react"
import { ark } from "@ark-ui/react/factory"
import { Field as ArkField } from "@ark-ui/react/field"
import { Dialog as ArkDialog } from "@ark-ui/react/dialog"
import { Portal as ArkPortal } from "@ark-ui/react/portal"
import { buttonVariants } from "../demo/shadcn/button-variants"
import type { LibraryHost } from "./headless-library-names"

// demo/shadcn/input.tsx, new-york-v4.
const inputClass = `h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40`
// demo/shadcn/dialog.tsx, new-york-v4.
const contentClass = `fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border bg-background p-6 shadow-lg duration-200 outline-none sm:max-w-lg`
const titleClass = `text-lg leading-none font-semibold`
const descriptionClass = `text-sm text-muted-foreground`

type Size = Parameters<typeof buttonVariants>[0] extends infer P
  ? P extends { size?: infer S }
    ? S
    : never
  : never

export function UtilityLibraryButton({
  host,
  size,
  style,
  children,
}: {
  host: LibraryHost
  size: Size
  style?: CSSProperties
  children: ReactNode
}) {
  const props = {
    "data-slot": `button`,
    "data-variant": `default`,
    "data-size": size ?? `default`,
    "data-role": `button`,
    className: buttonVariants({ size }),
    style,
  }
  if (host === `react-aria`)
    return <Aria.Button {...props}>{children}</Aria.Button>
  if (host === `headless-ui`)
    return <HUI.Button {...props}>{children}</HUI.Button>
  return <ark.button {...props}>{children}</ark.button>
}

export function UtilityLibraryInput({
  host,
  style,
}: {
  host: LibraryHost
  style?: CSSProperties
}) {
  const props = {
    "data-slot": `input`,
    "data-role": `input`,
    "aria-label": `Utility input`,
    defaultValue: `Hgyp`,
    className: inputClass,
    style,
  }
  if (host === `react-aria`) return <Aria.Input {...props} />
  if (host === `headless-ui`) return <HUI.Input {...props} />
  return (
    <ArkField.Root style={{ display: `contents` }}>
      <ArkField.Input {...props} />
    </ArkField.Root>
  )
}

export function UtilityLibraryTitle({ host }: { host: LibraryHost }) {
  const props = {
    "data-slot": `dialog-title`,
    "data-role": `dialog-title`,
    className: titleClass,
  }
  if (host === `react-aria`)
    return (
      <Aria.Heading slot="title" {...props}>
        Dialog title
      </Aria.Heading>
    )
  if (host === `headless-ui`) return <h2 {...props}>Dialog title</h2>
  return <ArkDialog.Title {...props}>Dialog title</ArkDialog.Title>
}

export function UtilityLibraryDescription({ host }: { host: LibraryHost }) {
  const props = {
    "data-slot": `dialog-description`,
    "data-role": `description`,
    className: descriptionClass,
  }
  if (host === `react-aria`) return <p {...props}>Description</p>
  if (host === `headless-ui`) return <p {...props}>Description</p>
  return <ArkDialog.Description {...props}>Description</ArkDialog.Description>
}

// The library's own popup, portalled to <body> as each library does by
// default, with portalProps and shadcn's content classes on it.
export function UtilityLibraryDialog({
  host,
  portalProps,
  children,
}: {
  host: LibraryHost
  portalProps: Record<string, string>
  children: ReactNode
}) {
  const props = {
    ...portalProps,
    "data-slot": `dialog-content`,
    id: `portal`,
    className: `${contentClass} ${portalProps.className ?? ``}`,
    style: {
      position: `absolute`,
      top: 500,
      left: 0,
      transform: `none`,
    } as CSSProperties,
  }
  // Non-modal, as the shadcn host's Dialog is (modal={false}): a modal would
  // trap focus away from the page's input, which the control laws edit.
  // React Aria: a non-modal Popover. A React Aria Dialog mounted inside it
  // kept the page's input from taking focus, and the Popover drops id, so
  // the portal props go on a plain dialog element inside the Popover. The
  // Popover's own box is display: contents: as an absolute, shrink-to-fit box it
  // would narrow the popup's w-full width, which the shadcn host sizes against
  // the page.
  // Headless UI's Dialog is always modal; its non-modal portal is a
  // PopoverPanel.
  if (host === `react-aria`)
    return (
      <Aria.Popover
        isOpen
        isNonModal
        triggerRef={{ current: document.body }}
        style={{ display: `contents` }}
      >
        <div {...props} role="dialog" aria-label="Library dialog">
          {children}
        </div>
      </Aria.Popover>
    )
  if (host === `headless-ui`)
    return (
      <HUI.Popover>
        <HUI.PopoverPanel static portal {...props}>
          {children}
        </HUI.PopoverPanel>
      </HUI.Popover>
    )
  return (
    <ArkDialog.Root open modal={false}>
      <ArkPortal>
        <ArkDialog.Positioner>
          <ArkDialog.Content {...props}>{children}</ArkDialog.Content>
        </ArkDialog.Positioner>
      </ArkPortal>
    </ArkDialog.Root>
  )
}
