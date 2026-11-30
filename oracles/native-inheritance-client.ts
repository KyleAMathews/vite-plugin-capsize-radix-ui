import React from "react"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import { ThemeProvider, createTheme, Typography as MText } from "@mui/material"
import { Code, Em } from "@radix-ui/themes"
import { CacheProvider } from "@emotion/react"
import createCache from "@emotion/cache"
import { restoreMuiCallback } from "./mui-callback-packets"
import type { NativeInheritanceHistory } from "./native-inheritance-plan"
import type { MuiPacket } from "./mui-callback-packets"
import { inheritanceScene } from "./native-inheritance-scene"

export type InheritanceSpacingArguments = [factor?: number | string]
export type InheritanceSpacingCall = {
  input: InheritanceSpacingArguments
  output: string
}
export type InheritanceOptionsPacket = Record<string, unknown> & {
  __inheritanceSpacing?: InheritanceSpacingCall[]
  __oracleMuiPackets?: MuiPacket[]
}
export type InheritanceClientInput = {
  history: NativeInheritanceHistory
  rootProps: Record<string, unknown>
  options: InheritanceOptionsPacket
}
export interface InheritanceClientWindow extends Window {
  nativeInheritanceClient?: {
    render(input: InheritanceClientInput): { mount: number }
    clear(): void
  }
  __nativeInheritanceCache?: ReturnType<typeof createCache>
  __inheritanceInitial?: HTMLElement[]
  __inheritancePrevious?: {
    leaves: HTMLElement[]
    root: Element | null
    cache: ReturnType<typeof createCache> | undefined
  }
}
let root: ReturnType<typeof createRoot> | undefined
let cache: ReturnType<typeof createCache> | undefined
let mount = 0
const host = { React, MText, Code, Em }
const restore = (packet: InheritanceOptionsPacket) => {
  const { __inheritanceSpacing, ...data } = packet
  if (__inheritanceSpacing) {
    const table = new Map(
      __inheritanceSpacing.map((p) => [JSON.stringify(p.input), p.output])
    )
    data.spacing = (...args: InheritanceSpacingArguments) => {
      const key = JSON.stringify(args)
      if (!table.has(key))
        throw Error(`Uncaptured actual MUI spacing request:` + key)
      return table.get(key)
    }
  }
  return restoreMuiCallback(data)
}
;(window as InheritanceClientWindow).nativeInheritanceClient = {
  render(input: InheritanceClientInput) {
    if (!root) {
      root = createRoot(document.querySelector(`#fixture`)!)
      cache = createCache({ key: `inheritance` })
      mount++
    }
    const theme = createTheme(
      restore(input.options) as Parameters<typeof createTheme>[0]
    )
    flushSync(() =>
      root!.render(
        React.createElement(
          CacheProvider,
          { value: cache! },
          React.createElement(
            ThemeProvider,
            { theme },
            inheritanceScene(host, input.history, input.rootProps)
          )
        )
      )
    )
    ;(window as InheritanceClientWindow).__nativeInheritanceCache = cache
    return { mount }
  },
  clear() {
    if (root) flushSync(() => root!.unmount())
    root = undefined
    cache = undefined
  },
}
