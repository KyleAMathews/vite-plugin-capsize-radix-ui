import { createRequire } from "node:module"
import type * as ReactTypes from "react"
import type * as ReactDomTypes from "react-dom/server"
import type * as MuiTypes from "@mui/material"
import {
  describeMuiInput,
  type MuiCallbackInput,
  type MuiPacket,
} from "./mui-callback-packets"
// These are the actual installed native constructors, not copies of their
// ownerState/default/sx behavior. The instrumented callback never leaves Node.
const nativeRequire = createRequire(
  new URL(`../example/package.json`, import.meta.url)
)
const React: typeof ReactTypes = nativeRequire(`react`)
const { renderToStaticMarkup }: typeof ReactDomTypes =
  nativeRequire(`react-dom/server`)
const { createTheme, ThemeProvider, Typography }: typeof MuiTypes =
  nativeRequire(`@mui/material`)
export function prepareMuiCallback<T extends Record<string, unknown>>(
  options: T,
  cases: Record<string, unknown>[] = [{}, { gutterBottom: true }]
): T {
  const components = options.components as
    | { MuiTypography?: { styleOverrides?: Record<string, unknown> } }
    | undefined
  const typography = components?.MuiTypography
  const styles = typography?.styleOverrides
  const callback = styles?.root
  if (typeof callback !== `function`) return options
  const packets = new Map<string, MuiPacket>()
  const capture = (props: MuiCallbackInput) => {
    const packet = { input: describeMuiInput(props), output: callback(props) }
    const encoded = JSON.stringify(packet, (_key, value) => {
      if (typeof value === `function` || typeof value === `symbol`)
        throw new Error(`Non-data MUI callback packet`)
      return value
    })
    const key = JSON.stringify(packet.input)
    if (packets.has(key) && JSON.stringify(packets.get(key)) !== encoded)
      throw new Error(
        `MUI callback depends on an undeclared native input: ${key}`
      )
    packets.set(key, JSON.parse(encoded) as MuiPacket)
    return packet.output
  }
  const theme = createTheme({
    ...options,
    components: {
      ...components,
      MuiTypography: {
        ...typography,
        styleOverrides: { ...styles, root: capture },
      },
    },
  } as Parameters<typeof createTheme>[0])
  renderToStaticMarkup(
    React.createElement(
      ThemeProvider,
      { theme },
      cases.map((props, key) =>
        React.createElement(Typography, { ...props, key }, `Hgyp`)
      )
    )
  )
  const staticStyles = { ...styles }
  delete staticStyles.root
  return {
    ...options,
    components: {
      ...components,
      MuiTypography: { ...typography, styleOverrides: staticStyles },
    },
    __oracleMuiPackets: [...packets.values()],
  } as unknown as T
}
