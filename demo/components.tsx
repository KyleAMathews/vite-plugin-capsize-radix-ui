import React, { createContext, useContext, useMemo } from "react"
import * as R from "@radix-ui/themes"
import * as M from "@mui/material"
import * as H from "./headless-components"
import type { Typography } from "../src/typography"
import { createMuiThemeOptions } from "../src/typography/mui"
import { codeSourceStyle } from "../src/typography/code-styles"
import { createFlowTextStyle } from "../src/typography/text-style"
import { createReferenceLayout } from "../src/typography/reference-layout"
import { space as spaceValue } from "./spacing"
export type Integration = `radix` | `mui` | `base-ui` | `shadcn`
const Host = createContext<Integration>(`radix`)
const TypographyContext = createContext<Typography | null>(null)
const TabsContext = createContext({
  value: ``,
  onValueChange: (value: string) => {
    void value
  },
})
export function IntegrationProvider({
  host,
  typography,
  children,
}: {
  host: Integration
  typography: Typography
  children: React.ReactNode
}) {
  const resolved = useMemo(
    () => createMuiThemeOptions(typography),
    [typography]
  )
  const theme = useMemo(
    () =>
      resolved.status === `ready` ? M.createTheme(resolved.options) : null,
    [resolved]
  )
  return (
    <TypographyContext.Provider value={typography}>
      <Host.Provider value={host}>
        {host === `mui` && theme ? (
          <M.ThemeProvider theme={theme}>{children}</M.ThemeProvider>
        ) : host === `base-ui` || host === `shadcn` ? (
          <H.HeadlessPreviewProvider host={host} theme={typography}>
            {children}
          </H.HeadlessPreviewProvider>
        ) : (
          children
        )}
      </Host.Provider>
    </TypographyContext.Provider>
  )
}
// Translate only the preview's host props. These wrappers use native components;
// the adapter supplies geometry and each host retains its own decoration.
function attributes(props: object) {
  return Object.fromEntries(
    Object.entries(props).filter(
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
const spacing = (p: { mt?: unknown; my?: unknown }) => ({
  ...(p.mt !== undefined ? { marginTop: spaceValue(p.mt) } : {}),
  ...(p.my !== undefined ? { marginBlock: spaceValue(p.my) } : {}),
})
function textStyle(
  typography: Typography,
  p: {
    size?: unknown
    weight?: unknown
    color?: string
    mt?: unknown
    my?: unknown
  },
  heading = false,
  block = false
) {
  const index = typeof p.size === `string` ? Number(p.size) : heading ? 6 : 3
  const token = typography.tokens[index - 1]
  const leading = (heading ? token.headingLineHeight : token.bodyLineHeight)!
  const text = {
    fontSize: token.fontSize,
    lineHeight: leading / token.fontSize,
    profile: typography.options.profile,
  }
  // Resolve one complete packet at the prop's reference size. Native variant
  // defaults cannot supply its profile margins or inline-code size afterward.
  // A block in the scope's flow is its reference line box (2026-12-16).
  const geometry = block ? createFlowTextStyle(text) : undefined
  const css = {
    ...typography.fontStyle(heading, token.fontSize),
    ...codeSourceStyle(typography, token.fontSize, heading),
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
    "line-height": `${leading}px`,
  }
  const style = Object.fromEntries(
    Object.entries(css).map(([key, value]) => [
      key.startsWith(`--`)
        ? key
        : key.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase()),
      value,
    ])
  )
  return {
    ...style,
    ...(geometry
      ? {
          "&.MuiTypography-root:is(p,h1,h2,h3,h4,h5,h6,div)": {
            ...createReferenceLayout(text),
            textBox: geometry[`text-box`],
            paddingBlockStart: geometry[`padding-block-start`],
            paddingBlockEnd: geometry[`padding-block-end`],
          },
        }
      : {}),
    ...(typeof p.weight === `string`
      ? {
          fontWeight: { light: 300, regular: 400, medium: 500, bold: 700 }[
            p.weight
          ],
        }
      : {}),
    ...(p.color === `gray` ? { color: `var(--demo-text-muted)` } : {}),
    ...spacing(p),
  }
}
export function Text(p: React.ComponentPropsWithoutRef<typeof R.Text>) {
  const typography = useContext(TypographyContext)!
  const host = useContext(Host)
  if (host === `base-ui` || host === `shadcn`) return <H.Text {...p} />
  return host === `radix` ? (
    <R.Text {...p} />
  ) : (
    <M.Typography
      {...attributes(p)}
      component={p.as ?? `span`}
      variant="body1"
      sx={textStyle(typography, p, false, true)}
    >
      {p.children}
    </M.Typography>
  )
}
export function Heading(p: React.ComponentPropsWithoutRef<typeof R.Heading>) {
  const typography = useContext(TypographyContext)!
  const host = useContext(Host)
  if (host === `base-ui` || host === `shadcn`) return <H.Heading {...p} />
  return host === `radix` ? (
    <R.Heading {...p} />
  ) : (
    <M.Typography
      {...attributes(p)}
      component={p.as ?? `h2`}
      variant="h1"
      sx={textStyle(typography, p, true, true)}
    >
      {p.children}
    </M.Typography>
  )
}
export function Button(p: React.ComponentPropsWithoutRef<typeof R.Button>) {
  const typography = useContext(TypographyContext)!
  const host = useContext(Host)
  if (host === `base-ui` || host === `shadcn`) return <H.Button {...p} />
  return host === `radix` ? (
    <R.Button {...p} />
  ) : (
    <M.Button
      {...attributes(p)}
      variant={p.variant === `soft` ? `outlined` : `contained`}
      size={p.size === `1` ? `small` : `medium`}
      sx={textStyle(typography, {
        size: typeof p.size === `string` ? p.size : `2`,
      })}
    >
      {p.children}
    </M.Button>
  )
}
export function Input(
  p: React.ComponentPropsWithoutRef<typeof R.TextField.Root>
) {
  const typography = useContext(TypographyContext)!
  const host = useContext(Host)
  if (host === `base-ui` || host === `shadcn`) return <H.Input {...p} />
  return host === `radix` ? (
    <R.TextField.Root {...p} />
  ) : (
    <M.TextField
      {...attributes(p)}
      size="small"
      slotProps={{
        htmlInput: { "aria-label": p[`aria-label`] },
        input: {
          startAdornment: p.children ? (
            <M.InputAdornment position="start">{p.children}</M.InputAdornment>
          ) : undefined,
        },
      }}
      sx={{
        "& .MuiInputBase-root": textStyle(typography, {
          size: typeof p.size === `string` ? p.size : `2`,
        }),
      }}
    />
  )
}
export function Slot(
  p: React.ComponentPropsWithoutRef<typeof R.TextField.Slot>
) {
  const host = useContext(Host)
  if (host === `base-ui` || host === `shadcn`) return <H.Slot {...p} />
  return host === `radix` ? (
    <R.TextField.Slot {...p} />
  ) : (
    <span {...attributes(p)}>{p.children}</span>
  )
}
export function Checkbox(p: React.ComponentPropsWithoutRef<typeof R.Checkbox>) {
  const host = useContext(Host)
  if (host === `base-ui` || host === `shadcn`) return <H.Checkbox {...p} />
  return host === `radix` ? (
    <R.Checkbox {...p} />
  ) : (
    <M.Checkbox
      {...attributes(p)}
      size="small"
      slotProps={{ input: { "aria-label": p[`aria-label`] } }}
      checked={p.checked === true}
      onChange={(_e, checked) => p.onCheckedChange?.(checked)}
      sx={{ p: 0 }}
    />
  )
}
export function Switch(p: React.ComponentPropsWithoutRef<typeof R.Switch>) {
  const host = useContext(Host)
  if (host === `base-ui` || host === `shadcn`) return <H.Switch {...p} />
  return host === `radix` ? (
    <R.Switch {...p} />
  ) : (
    <M.Switch
      {...attributes(p)}
      size="small"
      slotProps={{ input: { "aria-label": p[`aria-label`] } }}
      checked={p.checked}
      onChange={(_e, checked) => p.onCheckedChange?.(checked)}
    />
  )
}
export function Separator(
  p: React.ComponentPropsWithoutRef<typeof R.Separator>
) {
  const host = useContext(Host)
  if (host === `base-ui` || host === `shadcn`) return <H.Separator {...p} />
  return host === `radix` ? (
    <R.Separator {...p} />
  ) : (
    <M.Divider {...attributes(p)} sx={spacing(p)} />
  )
}
export function TableRoot(
  p: React.ComponentPropsWithoutRef<typeof R.Table.Root>
) {
  const host = useContext(Host)
  if (host === `base-ui` || host === `shadcn`) return <H.TableRoot {...p} />
  return host === `radix` ? (
    <R.Table.Root {...p} />
  ) : (
    <M.Table {...attributes(p)} size="small">
      {p.children}
    </M.Table>
  )
}
export function TableHeader(
  p: React.ComponentPropsWithoutRef<typeof R.Table.Header>
) {
  const host = useContext(Host)
  if (host === `base-ui` || host === `shadcn`) return <H.TableHeader {...p} />
  return host === `radix` ? (
    <R.Table.Header {...p} />
  ) : (
    <M.TableHead {...attributes(p)}>{p.children}</M.TableHead>
  )
}
export function TableBody(
  p: React.ComponentPropsWithoutRef<typeof R.Table.Body>
) {
  const host = useContext(Host)
  if (host === `base-ui` || host === `shadcn`) return <H.TableBody {...p} />
  return host === `radix` ? (
    <R.Table.Body {...p} />
  ) : (
    <M.TableBody {...attributes(p)}>{p.children}</M.TableBody>
  )
}
export function TableRow(
  p: React.ComponentPropsWithoutRef<typeof R.Table.Row>
) {
  const host = useContext(Host)
  if (host === `base-ui` || host === `shadcn`) return <H.TableRow {...p} />
  return host === `radix` ? (
    <R.Table.Row {...p} />
  ) : (
    <M.TableRow {...attributes(p)}>{p.children}</M.TableRow>
  )
}
export function TableCell(
  p: React.ComponentPropsWithoutRef<typeof R.Table.Cell>
) {
  const typography = useContext(TypographyContext)!
  const host = useContext(Host)
  if (host === `base-ui` || host === `shadcn`) return <H.TableCell {...p} />
  return host === `radix` ? (
    <R.Table.Cell {...p} />
  ) : (
    <M.TableCell {...attributes(p)} sx={textStyle(typography, { size: `2` })}>
      {p.children}
    </M.TableCell>
  )
}
export function ColumnHeader(
  p: React.ComponentPropsWithoutRef<typeof R.Table.ColumnHeaderCell>
) {
  const typography = useContext(TypographyContext)!
  const host = useContext(Host)
  if (host === `base-ui` || host === `shadcn`) return <H.ColumnHeader {...p} />
  return host === `radix` ? (
    <R.Table.ColumnHeaderCell {...p} />
  ) : (
    <M.TableCell
      {...attributes(p)}
      component="th"
      scope="col"
      sx={textStyle(typography, { size: `2` })}
    >
      {p.children}
    </M.TableCell>
  )
}
export function RowHeader(
  p: React.ComponentPropsWithoutRef<typeof R.Table.RowHeaderCell>
) {
  const typography = useContext(TypographyContext)!
  const host = useContext(Host)
  if (host === `base-ui` || host === `shadcn`) return <H.RowHeader {...p} />
  return host === `radix` ? (
    <R.Table.RowHeaderCell {...p} />
  ) : (
    <M.TableCell
      {...attributes(p)}
      component="th"
      scope="row"
      sx={textStyle(typography, { size: `2` })}
    >
      {p.children}
    </M.TableCell>
  )
}
export function TabRoot(p: React.ComponentPropsWithoutRef<typeof R.Tabs.Root>) {
  const host = useContext(Host)
  if (host === `base-ui` || host === `shadcn`) return <H.TabRoot {...p} />
  return host === `radix` ? (
    <R.Tabs.Root {...p} />
  ) : (
    <TabsContext.Provider
      value={{
        value: p.value ?? ``,
        onValueChange: p.onValueChange ?? (() => {}),
      }}
    >
      <div {...attributes(p)}>{p.children}</div>
    </TabsContext.Provider>
  )
}
export function TabList(p: React.ComponentPropsWithoutRef<typeof R.Tabs.List>) {
  const typography = useContext(TypographyContext)!
  const host = useContext(Host),
    tabs = useContext(TabsContext)
  if (host === `base-ui` || host === `shadcn`) return <H.TabList {...p} />
  return host === `radix` ? (
    <R.Tabs.List {...p} />
  ) : (
    <M.Tabs
      {...attributes(p)}
      value={tabs.value}
      onChange={(_e, value) => tabs.onValueChange(value)}
      textColor="inherit"
    >
      {React.Children.map(p.children, (child) => {
        if (
          !React.isValidElement<
            React.ComponentPropsWithoutRef<typeof R.Tabs.Trigger>
          >(child)
        )
          return child
        return (
          <M.Tab
            {...attributes(child.props)}
            value={child.props.value}
            label={child.props.children}
            sx={textStyle(typography, { size: `2` })}
          />
        )
      })}
    </M.Tabs>
  )
}
export function TabTrigger(
  p: React.ComponentPropsWithoutRef<typeof R.Tabs.Trigger>
) {
  const typography = useContext(TypographyContext)!
  const host = useContext(Host)
  if (host === `base-ui` || host === `shadcn`) return <H.TabTrigger {...p} />
  return host === `radix` ? (
    <R.Tabs.Trigger {...p} />
  ) : (
    <M.Tab
      {...attributes(p)}
      value={p.value}
      label={p.children}
      sx={textStyle(typography, { size: `2` })}
    />
  )
}
export function TabContent(
  p: React.ComponentPropsWithoutRef<typeof R.Tabs.Content>
) {
  const host = useContext(Host),
    tabs = useContext(TabsContext)
  if (host === `base-ui` || host === `shadcn`) return <H.TabContent {...p} />
  return host === `radix` ? (
    <R.Tabs.Content {...p} />
  ) : tabs.value === p.value ? (
    <div {...attributes(p)} role="tabpanel">
      {p.children}
    </div>
  ) : null
}

export function Badge(p: React.ComponentPropsWithoutRef<typeof R.Badge>) {
  const typography = useContext(TypographyContext)!
  const host = useContext(Host)
  if (host === `base-ui` || host === `shadcn`) return <H.Badge {...p} />
  return host === `radix` ? (
    <R.Badge
      {...p}
      style={
        {
          ...textStyle(typography, { size: p.size ?? `1`, weight: `regular` }),
          ...p.style,
        } as React.CSSProperties
      }
    />
  ) : (
    <M.Chip
      {...attributes(p)}
      size="small"
      label={<span>{p.children}</span>}
      sx={{
        ...textStyle(typography, { size: p.size ?? `1`, weight: `regular` }),
        height: `auto`,
        minHeight: 24,
        "& .MuiChip-label": { paddingBlock: `calc(var(--type-space-1) / 2)` },
      }}
    />
  )
}
