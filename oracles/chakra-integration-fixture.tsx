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
      baseFontSize: `${plan.base}px` as const,
      baseLineHeight: plan.leading,
      headerLineHeight: plan.leading,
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
