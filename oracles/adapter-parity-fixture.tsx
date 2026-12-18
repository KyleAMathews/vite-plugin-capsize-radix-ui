// Browser fixture for the adapter parity laws. One theme, rendered through
// every component-library adapter in one document beside the plain css core
// (its prose roles are a member of the comparison). The theme's packets are
// compiled in Node (the oracle's driver); the browser only receives plain
// css/props, so no factory runs here. Measurements are taken in the page.
import React from "react"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import { CacheProvider } from "@emotion/react"
import createCache from "@emotion/cache"
import * as R from "@radix-ui/themes"
import "@radix-ui/themes/styles.css"
import {
  Button as MuiButton,
  TextField as MuiTextField,
  ThemeProvider,
  createTheme,
  Typography as MuiText,
} from "@mui/material"
import {
  Button as MantineButton,
  Code as MantineCode,
  MantineProvider,
  Text as MantineText,
  TextInput,
  Title,
} from "@mantine/core"
// Mantine's variables and the components' CSS. Its baseline is class-scoped,
// so it cannot reach the other sections.
import "@mantine/core/styles/default-css-variables.css"
import "@mantine/core/styles/global.css"
import "@mantine/core/styles/Text.css"
import "@mantine/core/styles/Title.css"
import "@mantine/core/styles/Code.css"
import "@mantine/core/styles/UnstyledButton.css"
import "@mantine/core/styles/Button.css"
import "@mantine/core/styles/Input.css"
import {
  Button as ChakraButton,
  ChakraProvider,
  Code as ChakraCode,
  Heading as ChakraHeading,
  Input as ChakraInput,
  Text as ChakraText,
  createSystem,
  defaultConfig,
} from "@chakra-ui/react"
import { Button as ShadcnButton } from "../demo/shadcn/button"
import { Input as ShadcnInput } from "../demo/shadcn/input"
import { Button as BaseUIButton } from "@base-ui/react/button"
import {
  Button as AntdButton,
  ConfigProvider,
  Input as AntdInput,
  Typography as AntdTypography,
} from "antd"
import { Input as BaseUIInput } from "@base-ui/react/input"

export interface ParityPacket {
  css: string
  rootProps: Record<string, unknown>
  /** MUI's ThemeOptions, with its callbacks restored from captured packets. */
  mui?: Record<string, unknown>
  /** MantineProvider's `theme`. */
  mantine?: Record<string, unknown>
  /** antd's ConfigProvider `theme`. */
  theme?: Record<string, unknown>
  /** The adapter's system config, for Chakra's `createSystem`. */
  chakra?: Record<string, unknown>
  controlProps?: Record<string, unknown>
  frameProps?: Record<string, unknown>
  inputProps?: Record<string, unknown>
  labelProps?: Record<string, unknown>
}
export interface ParityPlan {
  family: string
  base: number
  leading: number
  core: ParityPacket
  radix: ParityPacket
  mui: ParityPacket
  mantine: ParityPacket
  chakra: ParityPacket
  shadcn: ParityPacket
  baseui: ParityPacket
  antd: ParityPacket
}
export interface Box {
  family: string
  size: number
  lineHeight: number
  weight: string
  height: number
  /** First baseline below the box's top; null where the box has no line. */
  baseline: number | null
  /** The reference size the role's binding resolves to (its own em). */
  referenceSize: number | null
}

const css = (packet: ParityPacket) => <style>{packet.css}</style>

/** The zero-size inline marking the first baseline (measured from its top). */
const Mark = (
  <span
    data-parity-baseline
    style={{
      display: `inline`,
      fontSize: 0,
      lineHeight: 0,
      fontSizeAdjust: `none`,
      verticalAlign: `baseline`,
    }}
  />
)

/** One prose role: a block whose first baseline the marker marks. */
function Prose({
  name,
  tag,
  children,
}: {
  name: string
  tag: `p` | `h1` | `h2` | `h3` | `h4` | `h5` | `h6`
  children?: React.ReactNode
}) {
  const Tag = tag
  return (
    <Tag data-parity={name}>
      {Mark}
      {children ?? `Hgyp`}
    </Tag>
  )
}

/** The plain prose roles the core's semantic styles reach in every scope. */
function PlainRoles({ lib }: { lib: `core` | `shadcn` | `baseui` }) {
  return (
    <>
      <Prose name={`${lib}:body`} tag="p">
        Hgyp <code data-parity={`${lib}:code`}>code()</code>
      </Prose>
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <Prose key={n} name={`${lib}:h${n}`} tag={`h${n}` as `h1`} />
      ))}
    </>
  )
}

/** The plain css core: the comparison's reference prose roles. */
function CoreSection({ packet }: { packet: ParityPacket }) {
  return (
    <div {...packet.rootProps}>
      {css(packet)}
      <PlainRoles lib="core" />
    </div>
  )
}

function RadixSection({ packet }: { packet: ParityPacket }) {
  const label = (
    <span className="type-control-label" data-parity="radix:button">
      Hgyp
    </span>
  )
  // Radix's natural mapping: Text size 3 (its default) is the body, size 2
  // the small text, Heading size 7..2 the h1..h6 ranks, Button and TextField
  // size 3 the body-matched controls.
  return (
    <R.Theme {...(packet.rootProps as never)}>
      <div>
        {css(packet)}
        <R.Text as="p" size="3" data-parity="radix:body">
          {Mark}Hgyp{` `}
          <R.Code size="3" data-parity="radix:code">
            code()
          </R.Code>
        </R.Text>
        <R.Text as="p" size="2" data-parity="radix:small">
          {Mark}Hgyp
        </R.Text>
        {([1, 2, 3, 4, 5, 6] as const).map((n) => (
          <R.Heading
            key={n}
            as={`h${n}`}
            size={String(8 - n) as never}
            data-parity={`radix:h${n}`}
          >
            {Mark}Hgyp
          </R.Heading>
        ))}
        <R.Button size="3">{label}</R.Button>
        <R.TextField.Root
          size="3"
          defaultValue="Hgyp"
          data-parity="radix:input"
        />
      </div>
    </R.Theme>
  )
}

function MuiSection({ packet }: { packet: ParityPacket }) {
  const label = (
    <span className="type-control-label" data-parity="mui:button">
      Hgyp
    </span>
  )
  // MUI's natural mapping: body1 the body, body2 the small text, the hN
  // variants the hN ranks, Button its medium size, TextField the body size.
  return (
    <ThemeProvider theme={createTheme(packet.mui as never)}>
      <div {...packet.rootProps}>
        {css(packet)}
        <MuiText component="p" variant="body1" data-parity="mui:body">
          {Mark}Hgyp <code data-parity="mui:code">code()</code>
        </MuiText>
        <MuiText component="p" variant="body2" data-parity="mui:small">
          {Mark}Hgyp
        </MuiText>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <MuiText
            key={n}
            component={`h${n}`}
            variant={`h${n}`}
            data-parity={`mui:h${n}`}
          >
            {Mark}Hgyp
          </MuiText>
        ))}
        <MuiButton>{label}</MuiButton>
        <MuiTextField defaultValue="Hgyp" data-parity="mui:input" />
      </div>
    </ThemeProvider>
  )
}

function MantineSection({ packet }: { packet: ParityPacket }) {
  const label = (
    <span className="type-control-label" data-parity="mantine:button">
      Hgyp
    </span>
  )
  // Mantine's natural mapping: Text (md) the body, Text sm the small text,
  // Title order n the hN rank, Button and TextInput its own sm control size.
  return (
    <MantineProvider theme={packet.mantine as never}>
      <style>{`.parity-mantine *, .parity-mantine *::before, .parity-mantine *::after { box-sizing: border-box; } .parity-mantine :is(input, button) { font: inherit; }`}</style>
      <div {...packet.rootProps}>
        {css(packet)}
        <MantineText data-parity="mantine:body">
          {Mark}Hgyp{` `}
          <MantineCode data-parity="mantine:code">code()</MantineCode>
        </MantineText>
        <MantineText size="sm" data-parity="mantine:small">
          {Mark}Hgyp
        </MantineText>
        {([1, 2, 3, 4, 5, 6] as const).map((order) => (
          <Title key={order} order={order} data-parity={`mantine:h${order}`}>
            {Mark}Hgyp
          </Title>
        ))}
        <MantineButton>{label}</MantineButton>
        <TextInput defaultValue="Hgyp" data-parity="mantine:input" />
      </div>
    </MantineProvider>
  )
}

function AntdSection({ packet }: { packet: ParityPacket }) {
  // antd's natural mapping: Typography.Paragraph the body, Title level n the
  // hN rank, Text's code the inline code, and Button and Input at their middle
  // size. antd has no small text role, so it has no small entry.
  return (
    <ConfigProvider theme={packet.theme as never}>
      <div {...packet.rootProps}>
        {css(packet)}
        <AntdTypography.Paragraph data-parity="antd:body">
          {Mark}Hgyp
        </AntdTypography.Paragraph>
        {([1, 2, 3, 4, 5] as const).map((level) => (
          <AntdTypography.Title
            key={level}
            level={level}
            data-parity={`antd:h${level}`}
          >
            {Mark}Hgyp
          </AntdTypography.Title>
        ))}
        <AntdTypography.Text data-parity="antd:text">
          {Mark}Hgyp{` `}
          <code data-parity="antd:code">code()</code>
        </AntdTypography.Text>
        <AntdButton size="middle">
          <span className="type-control-label" data-parity="antd:button">
            Hgyp
          </span>
        </AntdButton>
        <AntdInput size="middle" defaultValue="Hgyp" data-parity="antd:input" />
      </div>
    </ConfigProvider>
  )
}

function ChakraSection({ packet }: { packet: ParityPacket }) {
  const label = (
    <span className="type-control-label" data-parity="chakra:button">
      Hgyp
    </span>
  )
  // Chakra's natural mapping: its Text has no stable class, so a Text takes
  // its text style (md the body, sm the small text); Heading size 3xl..sm the
  // h1..h6 ranks (steps 1..-0.25), Button and Input their default (md) size,
  // whose recipes take text style sm.
  return (
    <ChakraProvider
      value={createSystem(
        defaultConfig,
        {
          // Chakra's baseline is scoped to its section; its page-wide global
          // styles are neutralized so none reaches the other sections.
          preflight: { scope: `.parity-chakra` },
          globalCss: {
            "*": { fontFeatureSettings: `normal` },
            html: { lineHeight: `normal`, color: `inherit`, bg: `transparent` },
          },
        },
        packet.chakra as never
      )}
    >
      <div {...packet.rootProps}>
        {css(packet)}
        <ChakraText textStyle="md" data-parity="chakra:body">
          {Mark}Hgyp{` `}
          <ChakraCode data-parity="chakra:code">code()</ChakraCode>
        </ChakraText>
        <ChakraText textStyle="sm" data-parity="chakra:small">
          {Mark}Hgyp
        </ChakraText>
        {(
          [
            [1, `3xl`],
            [2, `2xl`],
            [3, `xl`],
            [4, `lg`],
            [5, `md`],
            [6, `sm`],
          ] as const
        ).map(([n, size]) => (
          <ChakraHeading
            key={n}
            as={`h${n}`}
            size={size}
            data-parity={`chakra:h${n}`}
          >
            {Mark}Hgyp
          </ChakraHeading>
        ))}
        <ChakraButton>{label}</ChakraButton>
        <ChakraInput defaultValue="Hgyp" data-parity="chakra:input" />
      </div>
    </ChakraProvider>
  )
}

function ShadcnSection({ packet }: { packet: ParityPacket }) {
  // shadcn/ui's natural mapping: the plain semantic elements carry the core's
  // roles, the Button its own text-sm utility, the Input its text-base
  // utility below Tailwind's md breakpoint.
  return (
    <div {...packet.rootProps}>
      {css(packet)}
      <PlainRoles lib="shadcn" />
      <ShadcnButton>
        <span className="type-control-label" data-parity="shadcn:button">
          Hgyp
        </span>
      </ShadcnButton>
      <ShadcnInput
        data-parity="shadcn:input"
        aria-label="Parity input"
        defaultValue="Hgyp"
      />
    </div>
  )
}

function BaseUISection({ packet }: { packet: ParityPacket }) {
  // Base UI supplies behavior, not typography: its components render the
  // plain roles through the packet's generic props.
  return (
    <div {...packet.rootProps}>
      {css(packet)}
      <PlainRoles lib="baseui" />
      <BaseUIButton {...(packet.controlProps as never)}>
        <span {...(packet.labelProps as never)} data-parity="baseui:button">
          Hgyp
        </span>
      </BaseUIButton>
      <div {...(packet.frameProps as never)} style={{ width: 240 }}>
        <BaseUIInput
          {...(packet.inputProps as never)}
          data-parity="baseui:input"
          aria-label="Parity input"
          defaultValue="Hgyp"
          style={{ width: `100%`, padding: 0, border: 0 }}
        />
      </div>
    </div>
  )
}

const cache = createCache({ key: `adapter-parity` })
let root: ReturnType<typeof createRoot> | undefined

export function mount(plan: ParityPlan) {
  const container = document.getElementById(`root`)!
  root?.unmount()
  container.replaceChildren()
  const host = document.createElement(`div`)
  container.append(host)
  root = createRoot(host)
  flushSync(() =>
    root!.render(
      <CacheProvider value={cache}>
        <CoreSection packet={plan.core} />
        <RadixSection packet={plan.radix} />
        <MuiSection packet={plan.mui} />
        <MantineSection packet={plan.mantine} />
        <ChakraSection packet={plan.chakra} />
        <ShadcnSection packet={plan.shadcn} />
        <AntdSection packet={plan.antd} />
        <BaseUISection packet={plan.baseui} />
      </CacheProvider>
    )
  )
}

function box(el: Element): Box | null {
  // An input role is the editor inside its marked wrapper (or the marked
  // element itself when the library renders the input directly).
  const editor =
    el.tagName === `INPUT` ? el : (el.querySelector(`input`) as Element | null)
  const target = editor ?? el
  const s = getComputedStyle(target),
    r = target.getBoundingClientRect(),
    marker = el.querySelector(`:scope > [data-parity-baseline]`)
  const reference = parseFloat(s.getPropertyValue(`--type-reference-size`))
  return {
    family: s.fontFamily,
    size: parseFloat(s.fontSize),
    lineHeight: parseFloat(s.lineHeight),
    weight: s.fontWeight,
    height: r.height,
    baseline:
      marker === null ? null : marker.getBoundingClientRect().top - r.top,
    referenceSize: Number.isFinite(reference) ? reference : null,
  }
}

/** Every rendered role, by its library:role name. */
export function measure(): Record<string, Box | null> {
  const out: Record<string, Box | null> = {}
  for (const el of document.querySelectorAll(`[data-parity]`))
    out[el.getAttribute(`data-parity`)!] = box(el)
  return out
}

declare global {
  interface Window {
    adapterParity: {
      mount: typeof mount
      measure: typeof measure
    }
  }
}
window.adapterParity = { mount, measure }
