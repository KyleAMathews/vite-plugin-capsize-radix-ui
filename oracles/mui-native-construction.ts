// Native components consume palette colors after createTheme has returned.
// Button's state styles exercise that collaborator boundary even without a DOM.
import { createRequire } from "node:module"
import type * as ReactTypes from "react"
import type * as ServerTypes from "react-dom/server"
import type * as MuiTypes from "@mui/material"
const require = createRequire(
  new URL(`../example/package.json`, import.meta.url)
)
const React: typeof ReactTypes = require(`react`)
const { renderToStaticMarkup }: typeof ServerTypes = require(`react-dom/server`)
const { createTheme, ThemeProvider, Button }: typeof MuiTypes = require(
  `@mui/material`
)
export function renderMuiNativeControl(
  options: Record<string, unknown>
): string {
  return renderToStaticMarkup(
    React.createElement(
      ThemeProvider,
      { theme: createTheme(options) },
      React.createElement(Button, { variant: `text` }, `Native control`)
    )
  )
}
