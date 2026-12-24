// Browser fixture for the Chakra integration laws. Real Chakra UI (v3)
// components render inside the library's scope beside the library's own
// semantic elements, which are the references. Measurements are taken in the
// page.
import React from "react"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import {
  Badge,
  Box,
  Button,
  ChakraProvider,
  Code,
  Dialog,
  Field,
  Heading,
  Input,
  Link,
  List,
  Menu,
  Popover,
  Portal,
  Tag,
  Text,
  createSystem,
  defaultConfig,
} from "@chakra-ui/react"
import { Typography } from "../src/typography/typography"
import { createChakraThemeOptions } from "../src/typography/chakra"

export interface ChakraPlan {
  family: string
  base: number
  leading: number
  density: number
  anchors: unknown[]
  responsive?: boolean
  scalarBreakpoint?: boolean
  container?: boolean
  width?: number
}
export interface Box {
  fontSize: number
  lineHeight: number
  family: string
  weight: string
  height: number
  padding: number
  paddingTop: number
  paddingBottom: number
  marginStart: number
  marginEnd: number
  marginBottom: number
  display: string
  color: string
  textBoxTrim: string
  marker: string
  top: number
}
/** Chakra's own size names, from the theme's step below step 1 to beyond step 9. */
export const sizes = [
  `2xs`,
  `xs`,
  `sm`,
  `md`,
  `lg`,
  `xl`,
  `2xl`,
  `3xl`,
  `4xl`,
  `5xl`,
  `6xl`,
  `7xl`,
  `8xl`,
  `9xl`,
] as const
/** Chakra's spacing tokens the fixture measures. */
export const spaces = [`0.5`, `1`, `4`, `8`, `16`, `96`] as const
/** Chakra's control sizes. */
export const controlSizes = [`xs`, `sm`, `md`, `lg`, `xl`] as const

/** Chakra components whose recipes use text styles, not blocks of text. */
function Consumers({ out }: { out?: boolean }) {
  const name = (n: string) => `${n}${out ? `-out` : ``}`
  return (
    <div>
      <Badge data-m={name(`badge`)}>Hxy</Badge>
      <Tag.Root data-m={name(`tag-root`)}>
        <Tag.Label data-m={name(`tag-label`)}>Hxy</Tag.Label>
      </Tag.Root>
      <Field.Root>
        <Field.Label data-m={name(`field-label`)}>Hxy</Field.Label>
      </Field.Root>
    </div>
  )
}

let root: ReturnType<typeof createRoot> | undefined
let status: string | undefined

export async function mount(plan: ChakraPlan) {
  const theme = new Typography(
    {
      baseFontSize: `${plan.scalarBreakpoint ? 20 : plan.base}px` as const,
      baseLineHeight: plan.scalarBreakpoint ? 1.6 : plan.leading,
      headerLineHeight: plan.scalarBreakpoint ? 1.35 : plan.leading,
      ...(plan.scalarBreakpoint ? { scaleRatio: 1.5 } : {}),
      ...(plan.responsive
        ? {
            responsive: {
              ...(plan.container ? { container: `article` } : {}),
              breakpoints: [
                {
                  minWidth: 700,
                  options: {
                    baseFontSize: `20px` as const,
                    baseLineHeight: 1.6,
                    headerLineHeight: 1.35,
                    scaleRatio: 1.5,
                  },
                },
              ],
            },
          }
        : {}),
      bodyFontFamily: [plan.family],
      headerFontFamily: [plan.family],
      codeFontFamily: [plan.family],
      bodyColor: `black`,
      headerColor: `black`,
    },
    { fonts: plan.anchors as never }
  )
  const chakra = createChakraThemeOptions(theme, {
    className: `scope-chakra`,
    density: plan.density,
  })
  status = chakra.status
  const container = document.getElementById(`root`)!
  root?.unmount()
  container.replaceChildren()
  const host = document.createElement(`div`)
  if (plan.container) {
    host.style.containerName = `article`
    host.style.containerType = `inline-size`
    host.style.width = `${plan.width}px`
  }
  container.append(host)
  root = createRoot(host)
  if (chakra.status !== `ready`) return
  // Chakra's own baseline (its CSS reset and global styles) applies inside
  // the scope only, through its own `preflight.scope`.
  const system = createSystem(
    defaultConfig,
    { preflight: { scope: `.scope-chakra` } },
    chakra.system
  )
  flushSync(() =>
    root!.render(
      <ChakraProvider value={system}>
        <style>{chakra.css}</style>
        <section {...chakra.rootProps} style={{ width: 640, margin: 12 }}>
          {/* The library's own semantic elements (its prose roles): the references. */}
          <div>
            <p data-ref="p">
              Hxy <code data-ref="code">code()</code>
            </p>
            {[1, 2, 3, 4, 5, 6].map((n) =>
              React.createElement(
                `h${n}`,
                { key: n, "data-ref": `h${n}` },
                `Hxy`
              )
            )}
          </div>
          <Text data-m="text">Hxy</Text>
          <Text textStyle="lg" color="red.700" data-m="link-parent">
            Hxy{" "}
            <Link href="#test" data-m="link">
              link
            </Link>
            <Link href="#test" variant="underline" data-m="link-underline">
              underline
            </Link>
            <Link href="#test" color="blue.600" data-m="link-colored">
              colored
            </Link>
            <Box as="span" color="blue.600" data-m="link-colored-ref">
              colored
            </Box>
          </Text>
          <ul data-m="list-ref">
            <li data-m="list-ref-first">First</li>
            <li data-m="list-ref-last">Last</li>
          </ul>
          <List.Root data-m="list">
            <List.Item data-m="list-first">First</List.Item>
            <List.Item data-m="list-last">Last</List.Item>
          </List.Root>
          <List.Root
            variant="plain"
            data-m="plain-list"
            style={{ listStyleType: `disc` }}
          >
            <List.Item data-m="plain-first">First</List.Item>
            <List.Item data-m="plain-last">Last</List.Item>
          </List.Root>
          <List.Root variant="plain" role="menu">
            <List.Item role="menuitem" data-m="widget-item">
              Widget
            </List.Item>
          </List.Root>
          <ol data-m="ordered-ref">
            <li>
              First
              <ul data-m="nested-ref">
                <li data-m="nested-ref-first">Nested</li>
                <li data-m="nested-ref-last">Last</li>
              </ul>
            </li>
            <li>Last</li>
          </ol>
          <List.Root as="ol" data-m="ordered">
            <List.Item>
              First
              <List.Root data-m="nested">
                <List.Item data-m="nested-first">Nested</List.Item>
                <List.Item data-m="nested-last">Last</List.Item>
              </List.Root>
            </List.Item>
            <List.Item>Last</List.Item>
          </List.Root>
          <Heading size={{ base: `sm`, md: `lg` }} data-m="responsive-heading">
            Hxy
          </Heading>
          <Box p={{ base: `4`, md: `8` }} data-m="responsive-space">
            Hxy
          </Box>
          <Text textStyle={{ base: `sm`, md: `lg` }} data-m="responsive-text">
            Hxy
          </Text>
          {sizes.map((size) => (
            <Text key={size} textStyle={size} data-m={`text-${size}`}>
              Hxy
            </Text>
          ))}
          {sizes.map((size) => (
            <Heading key={size} size={size} data-m={`heading-${size}`}>
              Hxy
            </Heading>
          ))}
          <Heading data-m="heading">Hxy</Heading>
          <Text data-m="text-code">
            Hxy <Code data-m="code">code()</Code>
          </Text>
          <Text data-m="text-emphasis">
            Hxy <strong data-m="strong">bold</strong>{" "}
            <em data-m="em">italic</em>
          </Text>
          <Text textStyle="lg" data-m="text-emphasis-lg">
            Hxy <strong data-m="strong-lg">bold</strong>{" "}
            <em data-m="em-lg">italic</em>
          </Text>
          {/* Chakra's own weight tokens, and its spacing tokens. */}
          <Text fontWeight="semibold" data-m="weight-semibold">
            Hxy
          </Text>
          <Text fontWeight="normal" data-m="weight-normal">
            Hxy
          </Text>
          <Heading as="div" data-m="heading-div">
            Hxy
          </Heading>
          {spaces.map((space) => (
            <Box key={space} p={space} data-m={`space-${space}`}>
              Hxy
            </Box>
          ))}
          <Consumers />
          {controlSizes.map((size) => (
            <Button key={size} size={size} data-m={`button-${size}`}>
              Hxy
            </Button>
          ))}
          {controlSizes.map((size) => (
            <Input
              key={size}
              size={size}
              defaultValue="Hxy"
              data-m={`input-${size}`}
            />
          ))}
          {/* Portalled content: each popup root carries the portal props. */}
          <Dialog.Root defaultOpen>
            <Portal>
              <Dialog.Positioner {...chakra.portalProps}>
                <Dialog.Content>
                  <Dialog.Body>
                    <Text data-m="dialog-text">Hxy</Text>
                    <Text textStyle="sm" data-m="dialog-text-sm">
                      Hxy
                    </Text>
                    <Heading size="lg" data-m="dialog-heading-lg">
                      Hxy
                    </Heading>
                    <Button size="md" data-m="dialog-button-md">
                      Hxy
                    </Button>
                  </Dialog.Body>
                </Dialog.Content>
              </Dialog.Positioner>
            </Portal>
          </Dialog.Root>
          <Popover.Root defaultOpen>
            <Popover.Trigger asChild>
              <Button size="md" data-m="popover-trigger">
                Hxy
              </Button>
            </Popover.Trigger>
            <Portal>
              <Popover.Positioner {...chakra.portalProps}>
                <Popover.Content>
                  <Popover.Body>
                    <Text data-m="popover-text">Hxy</Text>
                    <Text textStyle="sm" data-m="popover-text-sm">
                      Hxy
                    </Text>
                    <Heading size="lg" data-m="popover-heading-lg">
                      Hxy
                    </Heading>
                  </Popover.Body>
                </Popover.Content>
              </Popover.Positioner>
            </Portal>
          </Popover.Root>
          <Menu.Root defaultOpen>
            <Menu.Trigger asChild>
              <Button size="md" data-m="menu-trigger">
                Hxy
              </Button>
            </Menu.Trigger>
            <Portal>
              <Menu.Positioner {...chakra.portalProps}>
                <Menu.Content>
                  <Text data-m="menu-text">Hxy</Text>
                  <Text textStyle="sm" data-m="menu-text-sm">
                    Hxy
                  </Text>
                  <Heading size="lg" data-m="menu-heading-lg">
                    Hxy
                  </Heading>
                </Menu.Content>
              </Menu.Positioner>
            </Portal>
          </Menu.Root>
        </section>
        {/* The same components outside the scope: Chakra's own. */}
        <section style={{ width: 640, margin: 12 }}>
          <Consumers out />
          <List.Root variant="plain" role="menu">
            <List.Item role="menuitem" data-m="widget-item-out">
              Widget
            </List.Item>
          </List.Root>
        </section>
      </ChakraProvider>
    )
  )
  // Portals mount after the first commit: wait for the last popup's content.
  for (let i = 0; i < 120; i++) {
    if (document.querySelector(`[data-m="menu-heading-lg"]`)) break
    await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
  }
}

function box(el: Element | null): Box | null {
  if (!el) return null
  const s = getComputedStyle(el)
  return {
    fontSize: parseFloat(s.fontSize),
    lineHeight: parseFloat(s.lineHeight),
    family: s.fontFamily,
    weight: s.fontWeight,
    height: el.getBoundingClientRect().height,
    padding: parseFloat(s.paddingLeft),
    paddingTop: parseFloat(s.paddingTop),
    paddingBottom: parseFloat(s.paddingBottom),
    marginStart: parseFloat(s.marginInlineStart),
    marginEnd: parseFloat(s.marginInlineEnd),
    marginBottom: parseFloat(s.marginBottom),
    display: s.display,
    color: s.color,
    textBoxTrim: s.getPropertyValue(`text-box-trim`),
    marker: s.listStyleType,
    top: el.getBoundingClientRect().top,
  }
}

/** Every reference and Chakra element, by its data-ref / data-m name. */
export function measure(): Record<string, Box | null> {
  const out: Record<string, Box | null> = {}
  for (const el of document.querySelectorAll(`[data-ref]`))
    out[`ref:${el.getAttribute(`data-ref`)}`] = box(el)
  for (const el of document.querySelectorAll(`[data-m]`))
    out[el.getAttribute(`data-m`)!] = box(el)
  return out
}

declare global {
  interface Window {
    chakraIntegration: {
      mount: typeof mount
      measure: typeof measure
      status: () => string | undefined
    }
  }
}
window.chakraIntegration = { mount, measure, status: () => status }
