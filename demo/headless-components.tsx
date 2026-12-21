import React, { createContext, useContext, useMemo } from "react"
import type * as R from "@radix-ui/themes"
import { Button as BaseButton } from "@base-ui/react/button"
import { Input as BaseInput } from "@base-ui/react/input"
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox"
import { Switch as BaseSwitch } from "@base-ui/react/switch"
import { Tabs as BaseTabs } from "@base-ui/react/tabs"
import { Separator as BaseSeparator } from "@base-ui/react/separator"
import { Button as ShadButton } from "./shadcn/button"
import { Input as ShadInput } from "./shadcn/input"
import { Checkbox as ShadCheckbox } from "./shadcn/checkbox"
import { Switch as ShadSwitch } from "./shadcn/switch"
import { Badge as ShadBadge } from "./shadcn/badge"
import { Separator as ShadSeparator } from "./shadcn/separator"
import * as ShadTabs from "./shadcn/tabs"
import * as ShadTable from "./shadcn/table"
import type { Typography } from "../src/typography"
import { createFlowTextStyle } from "../src/typography/text-style"
import { createReferenceLayout } from "../src/typography/reference-layout"
import {
  portableBlockQuery,
  portableBlockStyle,
  portableFontFamily,
} from "../src/typography/portable-block"
import { scopeStyles } from "../src/typography/scope-styles"
import { serializeStylesheetRules } from "../src/typography/stylesheet-groups"
import { codeSourceStyle } from "../src/typography/code-styles"
import { headingRoleTokens } from "../src/typography/internal-symbols"
import { createBaseUIThemeOptions } from "../src/typography/base-ui"
import { createShadcnThemeOptions } from "../src/typography/shadcn"

import { space } from "./spacing"

type Host = `base-ui` | `shadcn`
type PreviewValue = {
  host: Host
  theme: Typography
  packet:
    | Extract<ReturnType<typeof createShadcnThemeOptions>, { status: `ready` }>
    | Extract<ReturnType<typeof createBaseUIThemeOptions>, { status: `ready` }>
  portableCSS: string
}
const Context = createContext<PreviewValue | null>(null)
export function HeadlessPreviewProvider({
  host,
  theme,
  children,
}: {
  host: Host
  theme: Typography
  children: React.ReactNode
}) {
  const value = useMemo(() => {
    const packet =
      host === `base-ui`
        ? createBaseUIThemeOptions(theme)
        : createShadcnThemeOptions(theme)
    if (packet.status !== `ready`)
      throw Error(`Missing preview reference measurements`)
    return {
      host,
      theme,
      packet,
      // These custom demo roles use the same fallback block packet as the
      // generated semantic/native roles, without baking another font family.
      portableCSS: scopeStyles(
        `.${packet.rootProps.className}`,
        `${portableBlockQuery} {${serializeStylesheetRules({
          [`:scope .demo-headless-text:is(p,div,h1,h2,h3,h4,h5,h6)`]:
            portableBlockStyle(theme),
        })}}`
      ),
    }
  }, [host, theme])
  return (
    <Context.Provider value={value}>
      <style>{value.portableCSS}</style>
      {children}
    </Context.Provider>
  )
}
function usePreview() {
  const context = useContext(Context)
  if (!context) throw Error(`Missing preview provider`)
  return context
}
function attributes(p: object) {
  return Object.fromEntries(
    Object.entries(p).filter(
      ([key]) =>
        [
          `id`,
          `className`,
          `style`,
          `title`,
          `role`,
          `tabIndex`,
          `onClick`,
          `onChange`,
          `type`,
          `name`,
          `value`,
          `defaultValue`,
          `placeholder`,
          `required`,
          `autoFocus`,
          `disabled`,
        ].includes(key) ||
        key.startsWith(`aria-`) ||
        key.startsWith(`data-`)
    )
  )
}
function textStyle(
  p: {
    size?: unknown
    as?: unknown
    weight?: unknown
    color?: unknown
    mt?: unknown
    my?: unknown
  },
  preview: PreviewValue,
  heading = false
): React.CSSProperties {
  const { theme } = preview
  // A Heading without a size is the library's heading for its element (the
  // host has no scale of its own); a Radix size picks that token step.
  // Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the default
  // scale is typography.js's; Radix's token steps apply only with Radix.
  const level = /^h([1-6])$/.exec(String(p.as ?? `h2`))?.[1]
  const token =
    typeof p.size === `string`
      ? theme.tokens[Number(p.size) - 1]
      : heading && level
        ? theme[headingRoleTokens]()[Number(level) - 1]
        : theme.tokens[heading ? 5 : 2]
  const leading = (heading ? token.headingLineHeight : token.bodyLineHeight)!
  const text = {
    fontSize: token.fontSize,
    lineHeight: leading / token.fontSize,
    profile: theme.options.profile,
  }
  const block = [`p`, `div`, `h1`, `h2`, `h3`, `h4`, `h5`, `h6`].includes(
    String(p.as ?? (heading ? `h2` : `span`))
  )
  // A block in the scope's flow is its reference line box (2026-12-16).
  const geometry = block ? createFlowTextStyle(text) : undefined
  const weight =
    typeof p.weight === `string`
      ? (
          { light: 300, regular: 400, medium: 500, bold: 700 } as Record<
            string,
            number
          >
        )[p.weight]
      : heading
        ? theme.options.headerWeight
        : theme.options.bodyWeight
  const style = {
    ...theme.fontStyle(heading, token.fontSize),
    ...codeSourceStyle(theme, token.fontSize, heading),
    ...(geometry
      ? {
          ...createReferenceLayout(text),
          "text-box": geometry[`text-box`],
          "padding-block-start": geometry[`padding-block-start`],
          "padding-block-end": geometry[`padding-block-end`],
        }
      : {}),
    ...(typeof p.weight === `string`
      ? {
          "--type-font-is-bold": `0`,
          "--type-font-normal-ratio": `var(--type-font-${p.weight}-ratio)`,
          "--type-font-italic-ratio": `var(--type-font-${p.weight}-italic-ratio)`,
          "--type-code-normal-size": `var(--type-code-${p.weight}-size)`,
          "--type-code-italic-size": `var(--type-code-${p.weight}-italic-size)`,
          "--type-source-code-normal-ratio": `var(--type-source-code-${p.weight}-ratio)`,
          "--type-source-code-italic-ratio": `var(--type-source-code-${p.weight}-italic-ratio)`,
        }
      : {}),
    fontFamily: portableFontFamily(theme, heading ? `heading` : `body`),
    lineHeight: `${leading}px`,
    fontWeight: weight,
    color:
      p.color === `gray`
        ? `var(--demo-text-muted)`
        : heading
          ? theme.options.headerColor
          : undefined,
    ...(p.mt !== undefined ? { marginTop: space(p.mt) } : {}),
    ...(p.my !== undefined ? { marginBlock: space(p.my) } : {}),
  }
  // JSX styles use camelCase; custom font-source properties keep their CSS names.
  return Object.fromEntries(
    Object.entries(style).map(([key, value]) => [
      key.startsWith(`--`)
        ? key
        : key.replace(/-([a-z])/g, (_m, c) => c.toUpperCase()),
      value,
    ])
  ) as React.CSSProperties
}
export function Text(p: React.ComponentPropsWithoutRef<typeof R.Text>) {
  const preview = usePreview()
  return React.createElement(
    p.as ?? `span`,
    {
      ...attributes(p),
      className: `demo-headless-text ${p.className ?? ``}`,
      style: { ...textStyle(p, preview), ...p.style },
    },
    p.children
  )
}
export function Heading(p: React.ComponentPropsWithoutRef<typeof R.Heading>) {
  const preview = usePreview()
  return React.createElement(
    p.as ?? `h2`,
    {
      ...attributes(p),
      className: `demo-headless-text ${p.className ?? ``}`,
      style: { ...textStyle(p, preview, true), ...p.style },
    },
    p.children
  )
}
export function Button(p: React.ComponentPropsWithoutRef<typeof R.Button>) {
  const { host, packet } = usePreview()
  const label = React.Children.map(p.children, (child) =>
    typeof child === `string` || typeof child === `number` ? (
      <span {...packet.labelProps}>{child}</span>
    ) : (
      child
    )
  )
  return host === `shadcn` ? (
    <ShadButton
      {...attributes(p)}
      variant={p.variant === `soft` ? `outline` : `default`}
      size={p.size === `1` ? `sm` : `default`}
    >
      {label}
    </ShadButton>
  ) : (
    <BaseButton
      {...attributes(p)}
      className={`demo-base-button type-control ${p.className ?? ``}`}
      data-variant={p.variant}
    >
      {label}
    </BaseButton>
  )
}
export function Input(
  p: React.ComponentPropsWithoutRef<typeof R.TextField.Root>
) {
  const { host } = usePreview()
  const { children, ...props } = p
  return host === `shadcn` ? (
    <span className="demo-input-with-icon">
      {children}
      <ShadInput {...attributes(props)} />
    </span>
  ) : (
    <span
      className={`demo-base-input-frame type-control-frame ${p.className ?? ``}`}
    >
      {children}
      <BaseInput
        {...attributes({
          ...props,
          className: `type-control type-control-input`,
        })}
      />
    </span>
  )
}
export function Slot(
  p: React.ComponentPropsWithoutRef<typeof R.TextField.Slot>
) {
  return (
    <span {...attributes(p)} className={`demo-input-icon ${p.className ?? ``}`}>
      {p.children}
    </span>
  )
}
export function Checkbox(p: React.ComponentPropsWithoutRef<typeof R.Checkbox>) {
  const { host } = usePreview()
  return host === `shadcn` ? (
    <ShadCheckbox
      {...attributes(p)}
      checked={p.checked}
      onCheckedChange={p.onCheckedChange}
    />
  ) : (
    <BaseCheckbox.Root
      {...attributes(p)}
      className={`demo-base-checkbox ${p.className ?? ``}`}
      checked={p.checked === true}
      indeterminate={p.checked === `indeterminate`}
      onCheckedChange={(value) => p.onCheckedChange?.(value)}
    >
      <BaseCheckbox.Indicator>✓</BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  )
}
export function Switch(p: React.ComponentPropsWithoutRef<typeof R.Switch>) {
  const { host } = usePreview()
  return host === `shadcn` ? (
    <ShadSwitch
      {...attributes(p)}
      checked={p.checked}
      onCheckedChange={p.onCheckedChange}
    />
  ) : (
    <BaseSwitch.Root
      {...attributes(p)}
      className={`demo-base-switch ${p.className ?? ``}`}
      checked={p.checked}
      onCheckedChange={(value) => p.onCheckedChange?.(value)}
    >
      <BaseSwitch.Thumb className="demo-base-thumb" />
    </BaseSwitch.Root>
  )
}
export function Badge(p: React.ComponentPropsWithoutRef<typeof R.Badge>) {
  const preview = usePreview()
  const { host } = preview
  return host === `shadcn` ? (
    <ShadBadge {...attributes(p)} variant="secondary">
      {p.children}
    </ShadBadge>
  ) : (
    <span
      {...attributes(p)}
      className={`demo-base-badge ${p.className ?? ``}`}
      style={{
        ...textStyle({ size: p.size ?? `1`, weight: `regular` }, preview),
        alignItems: `center`,
        gap: space(1),
        ...p.style,
      }}
    >
      {p.children}
    </span>
  )
}
export function Separator(
  p: React.ComponentPropsWithoutRef<typeof R.Separator>
) {
  const { host } = usePreview()
  const props = {
    ...attributes(p),
    style: {
      marginBlock: p.my !== undefined ? space(p.my) : undefined,
      ...p.style,
    },
  }
  return host === `shadcn` ? (
    <ShadSeparator {...props} />
  ) : (
    <BaseSeparator {...props} className="demo-base-separator" />
  )
}
export function TabRoot(p: React.ComponentPropsWithoutRef<typeof R.Tabs.Root>) {
  const { host } = usePreview()
  return host === `shadcn` ? (
    <ShadTabs.Tabs
      {...attributes(p)}
      value={p.value}
      onValueChange={p.onValueChange}
    >
      {p.children}
    </ShadTabs.Tabs>
  ) : (
    <BaseTabs.Root
      {...attributes(p)}
      value={p.value}
      onValueChange={(value) => p.onValueChange?.(String(value))}
    >
      {p.children}
    </BaseTabs.Root>
  )
}
export function TabList(p: React.ComponentPropsWithoutRef<typeof R.Tabs.List>) {
  const { host } = usePreview()
  return host === `shadcn` ? (
    <ShadTabs.TabsList {...attributes(p)} variant="line">
      {p.children}
    </ShadTabs.TabsList>
  ) : (
    <BaseTabs.List
      {...attributes(p)}
      className={`demo-base-tabs ${p.className ?? ``}`}
    >
      {p.children}
    </BaseTabs.List>
  )
}
export function TabTrigger(
  p: React.ComponentPropsWithoutRef<typeof R.Tabs.Trigger>
) {
  const { host, packet } = usePreview()
  const label = <span {...packet.labelProps}>{p.children}</span>
  return host === `shadcn` ? (
    <ShadTabs.TabsTrigger {...attributes(p)} value={p.value}>
      {label}
    </ShadTabs.TabsTrigger>
  ) : (
    <BaseTabs.Tab
      {...attributes(p)}
      className="demo-base-tab type-control"
      value={p.value}
    >
      {label}
    </BaseTabs.Tab>
  )
}
export function TabContent(
  p: React.ComponentPropsWithoutRef<typeof R.Tabs.Content>
) {
  const { host } = usePreview()
  return host === `shadcn` ? (
    <ShadTabs.TabsContent {...attributes(p)} value={p.value}>
      {p.children}
    </ShadTabs.TabsContent>
  ) : (
    <BaseTabs.Panel {...attributes(p)} value={p.value}>
      {p.children}
    </BaseTabs.Panel>
  )
}
export function TableRoot(
  p: React.ComponentPropsWithoutRef<typeof R.Table.Root>
) {
  const preview = usePreview()
  const { host } = preview
  return host === `shadcn` ? (
    <ShadTable.Table {...attributes(p)}>{p.children}</ShadTable.Table>
  ) : (
    <div className="demo-table-scroll">
      <table
        {...attributes(p)}
        className={`demo-base-table ${p.className ?? ``}`}
        style={{ ...textStyle({ size: `2` }, preview), ...p.style }}
      >
        {p.children}
      </table>
    </div>
  )
}
export function TableHeader(
  p: React.ComponentPropsWithoutRef<typeof R.Table.Header>
) {
  const { host } = usePreview()
  return host === `shadcn` ? (
    <ShadTable.TableHeader {...attributes(p)}>
      {p.children}
    </ShadTable.TableHeader>
  ) : (
    <thead {...attributes(p)}>{p.children}</thead>
  )
}
export function TableBody(
  p: React.ComponentPropsWithoutRef<typeof R.Table.Body>
) {
  const { host } = usePreview()
  return host === `shadcn` ? (
    <ShadTable.TableBody {...attributes(p)}>{p.children}</ShadTable.TableBody>
  ) : (
    <tbody {...attributes(p)}>{p.children}</tbody>
  )
}
export function TableRow(
  p: React.ComponentPropsWithoutRef<typeof R.Table.Row>
) {
  const { host } = usePreview()
  return host === `shadcn` ? (
    <ShadTable.TableRow {...attributes(p)}>{p.children}</ShadTable.TableRow>
  ) : (
    <tr {...attributes(p)}>{p.children}</tr>
  )
}
export function TableCell(
  p: React.ComponentPropsWithoutRef<typeof R.Table.Cell>
) {
  const { host } = usePreview()
  return host === `shadcn` ? (
    <ShadTable.TableCell {...attributes(p)}>{p.children}</ShadTable.TableCell>
  ) : (
    <td {...attributes(p)}>{p.children}</td>
  )
}
export function ColumnHeader(
  p: React.ComponentPropsWithoutRef<typeof R.Table.ColumnHeaderCell>
) {
  const { host } = usePreview()
  return host === `shadcn` ? (
    <ShadTable.TableHead {...attributes(p)} scope="col">
      {p.children}
    </ShadTable.TableHead>
  ) : (
    <th {...attributes(p)} scope="col">
      {p.children}
    </th>
  )
}
export function RowHeader(
  p: React.ComponentPropsWithoutRef<typeof R.Table.RowHeaderCell>
) {
  const { host } = usePreview()
  return host === `shadcn` ? (
    <ShadTable.TableHead
      {...attributes(p)}
      scope="row"
      className={`h-auto p-2 ${p.className ?? ``}`}
    >
      {p.children}
    </ShadTable.TableHead>
  ) : (
    <th {...attributes(p)} scope="row">
      {p.children}
    </th>
  )
}
