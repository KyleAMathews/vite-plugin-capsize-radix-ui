import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import {
  createTheme,
  ThemeProvider,
  Typography as NativeTypography,
  type Theme,
  type SxProps,
  type ThemeOptions,
} from "@mui/material"
import { Typography } from "../src/typography/typography"
import { createMuiThemeOptions } from "../src/typography/mui"
import type { CodeFontAnchor } from "../src/typography/code-roles"
import {
  actions,
  hostScalar,
  recipe,
  sample,
  type NativeSxPlan,
  type NativeSxAction,
} from "./native-sx-plan"
import type { NeighborRole } from "./native-sx-model"

export interface NativeSxRect {
  x: number
  y: number
  width: number
  height: number
  top: number
  bottom: number
}
export interface NativeSxPlatformFont {
  familyName: string
  postScriptName: string
  isCustomFont: boolean
  glyphCount: number
  resources: string[]
}
export interface NativeSxText {
  tag: string
  size: number
  line: string
  family: string
  weight: number
  style: string
  adjust: string
  range: NativeSxRect
  shaping: Record<string, string>
  platformFonts: NativeSxPlatformFont[]
}
export interface NativeSxCallbackInput {
  gutterBottom: boolean
  component: string | null
  variant: string | null
  hasSx: boolean
}
export interface NativeSxDOMFrame {
  index: number
  viewport: number
  rootSize: number
  sameTarget: boolean
  callbackInputs: NativeSxCallbackInput[]
  target: NativeSxText
  twin: NativeSxText
  neighbors: Record<
    NeighborRole,
    NativeSxText & { advance: number; lineDistance: number }
  >
  packetStatus: `ready`
  factory: { revision: 0 | 1; constructed: boolean; calls: string[] }
}
export interface NativeSxClient {
  mount(input: {
    h: NativeSxPlan
    index: number
    fonts: CodeFontAnchor[]
  }): Promise<NativeSxDOMFrame>
  clear(): void
}
declare global {
  interface Window {
    nativeSx: NativeSxClient
  }
}
export type NativeSxClientWindow = Window
type ReadyPacket = Extract<
  ReturnType<typeof createMuiThemeOptions>,
  { status: `ready` }
>
type Presence = NativeSxAction[`request`]
const root = createRoot(document.getElementById(`root`)!)
const sheet = document.createElement(`style`)
document.head.append(sheet)
const shape = {
  fontKerning: `none`,
  fontVariantLigatures: `none`,
  fontFeatureSettings: `"kern" 0, "liga" 0, "clig" 0, "calt" 0`,
  fontOpticalSizing: `none`,
  fontStretch: `normal`,
  letterSpacing: 0,
  wordSpacing: 0,
  textTransform: `none`,
} as const
const targetStyle = {
  ...shape,
  fontWeight: 400,
  fontStyle: `normal`,
  display: `block`,
} as const
let previous: Element | null = null
const receivedProps: NativeSxCallbackInput[] = []
function request(h: NativeSxPlan, presence: Presence): SxProps<Theme> {
  const fixed = { ...targetStyle }
  if (presence === `omitted`) return fixed
  if (presence === `undefined`) return { ...fixed, fontSize: undefined }
  switch (h.form) {
    case `number`:
      return { ...fixed, fontSize: h.value }
    case `px`:
      return { ...fixed, fontSize: `${h.value}px` }
    case `rem`:
      return { ...fixed, fontSize: `${h.value / 16}rem` }
    case `object`:
      return {
        ...fixed,
        fontSize: { xs: h.value, sm: h.value + 2.25, md: h.value + 4.5 },
      }
    case `responsive-array`:
      return { ...fixed, fontSize: [h.value, null, h.value + 4.5] }
    case `sx-array`:
      return [
        fixed,
        { fontSize: h.value },
        false,
        { "@media (min-width:700px)": { fontSize: h.value + 1.5 } },
      ]
    case `callback`:
      return (theme) => ({
        ...fixed,
        fontSize: (theme as Theme & { rawNativeSize: number }).rawNativeSize,
      })
  }
}
export function Scene({
  h,
  packet,
  theme,
  presence,
}: {
  h: NativeSxPlan
  packet: ReadyPacket
  theme: Theme
  presence: Presence
}) {
  return (
    <ThemeProvider theme={theme}>
      <div {...packet.rootProps}>
        <section className="type-prose">
          <NativeTypography
            component={h.tag}
            variant="body1"
            sx={request(h, presence)}
            data-native-target="actual"
          >
            {sample}
          </NativeTypography>
          <NativeTypography
            component={h.tag}
            variant="body1"
            sx={request(h, `omitted`)}
            data-native-target="default"
          >
            {sample}
          </NativeTypography>
          {([`body`, `heading`] as const).map((role) => (
            <NativeTypography
              key={role}
              component="div"
              variant={role === `body` ? `body1` : `h1`}
              sx={shape}
              data-neighbor={role}
            >
              <span data-line="0">{sample}</span>
              <br />
              <span data-line="1">{sample}</span>
            </NativeTypography>
          ))}
        </section>
      </div>
    </ThemeProvider>
  )
}
const rect = (r: DOMRect): NativeSxRect => ({
  x: r.x,
  y: r.y,
  width: r.width,
  height: r.height,
  top: r.top,
  bottom: r.bottom,
})
const textRect = (node: Element) => {
  const r = document.createRange()
  r.selectNodeContents(node)
  return rect(r.getBoundingClientRect())
}
const observe = (node: Element): NativeSxText => {
  const s = getComputedStyle(node)
  const keys = [
    `fontKerning`,
    `fontVariantLigatures`,
    `fontFeatureSettings`,
    `fontVariationSettings`,
    `fontOpticalSizing`,
    `fontStretch`,
    `letterSpacing`,
    `wordSpacing`,
    `textTransform`,
  ] as const
  return {
    tag: node.tagName.toLowerCase(),
    size: parseFloat(s.fontSize),
    line: s.lineHeight,
    family: s.fontFamily,
    weight: Number(s.fontWeight),
    style: s.fontStyle,
    adjust: s.fontSizeAdjust,
    range: textRect(node),
    shaping: Object.fromEntries(keys.map((k) => [k, s[k]])),
    platformFonts: [],
  }
}
const revisionCache = new Map<0 | 1, { packet: ReadyPacket; theme: Theme }>()
function createRevision(
  h: NativeSxPlan,
  fonts: CodeFontAnchor[],
  revision: 0 | 1
) {
  const typography = new Typography(recipe(revision), { fonts }),
    packet = createMuiThemeOptions(typography, {
      className: `native-sx-scope`,
    })
  if (packet.status !== `ready`) throw Error(`Native sx packet not ready`)
  const original = packet.options.components.MuiTypography.styleOverrides.root
  const options = {
    ...packet.options,
    rawNativeSize: hostScalar(h),
    components: {
      ...packet.options.components,
      MuiTypography: {
        ...packet.options.components.MuiTypography,
        styleOverrides: {
          ...packet.options.components.MuiTypography.styleOverrides,
          root: (arg: Parameters<typeof original>[0]) => {
            const owner = arg.ownerState as typeof arg.ownerState & {
              component?: unknown
              variant?: unknown
            }
            receivedProps.push({
              gutterBottom: !!owner.gutterBottom,
              component:
                typeof owner.component === `string` ? owner.component : null,
              variant: typeof owner.variant === `string` ? owner.variant : null,
              hasSx: owner.sx !== undefined,
            })
            return original(arg)
          },
        },
      },
    },
  }
  const theme = createTheme(options as ThemeOptions)
  return { packet, theme }
}
;(window as NativeSxClientWindow).nativeSx = {
  async mount({ h, index, fonts }) {
    const action = actions[index]
    let compiled = revisionCache.get(action.revision)
    const constructed = !compiled
    if (!compiled) {
      compiled = createRevision(h, fonts, action.revision)
      revisionCache.set(action.revision, compiled)
    }
    const { packet, theme } = compiled
    sheet.textContent = packet.css
    flushSync(() =>
      root.render(
        <Scene h={h} packet={packet} theme={theme} presence={action.request} />
      )
    )
    await document.fonts.ready
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    )
    const target = document.querySelector(`[data-native-target="actual"]`)!,
      twin = document.querySelector(`[data-native-target="default"]`)!
    const sameTarget = index === 0 || previous === target
    previous = target
    const neighbors = Object.fromEntries(
      [...document.querySelectorAll<HTMLElement>(`[data-neighbor]`)].map(
        (node) => {
          const [a, b] = [...node.querySelectorAll(`[data-line]`)],
            r0 = textRect(a),
            r1 = textRect(b)
          return [
            node.dataset.neighbor,
            {
              ...observe(node),
              advance: r0.width,
              lineDistance: r1.top - r0.top,
            },
          ]
        }
      )
    ) as NativeSxDOMFrame[`neighbors`]
    return {
      index,
      viewport: innerWidth,
      rootSize: parseFloat(getComputedStyle(document.documentElement).fontSize),
      sameTarget,
      callbackInputs: receivedProps.splice(0),
      target: observe(target),
      twin: observe(twin),
      neighbors,
      packetStatus: packet.status,
      factory: {
        revision: action.revision,
        constructed,
        calls: constructed
          ? [`Typography`, `createMuiThemeOptions`, `createTheme`]
          : [],
      },
    }
  },
  clear() {
    flushSync(() => root.render(null))
    previous = null
    revisionCache.clear()
  },
}
