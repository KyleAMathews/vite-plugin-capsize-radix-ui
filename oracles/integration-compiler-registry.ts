// Factories execute in the oracle's instrumented graph. Only their plain
// packets cross into the browser; receiving code never re-runs production.
import type { Typography } from "../src/typography/typography"
import { createRadixThemeOptions } from "../src/typography/radix"
import { createMuiThemeOptions } from "../src/typography/mui"
import { prepareMuiCallback } from "./mui-callback-preflight"
import { integrationHosts, type IntegrationHost } from "./integration-hosts"
type Request = { className: string; density: number }
export const integrationCompilers = {
  radix: {
    packages: [`@radix-ui/themes`],
    compile(theme: Typography, request: Request) {
      return createRadixThemeOptions(theme, request)
    },
  },
  mui: {
    packages: [`@mui/material`, `@emotion/react`, `@emotion/styled`],
    compile(theme: Typography, request: Request) {
      const result = createMuiThemeOptions(theme, request)
      return result.status === `ready`
        ? { ...result, options: prepareMuiCallback(result.options) }
        : result
    },
  },
} satisfies Record<
  IntegrationHost,
  {
    packages: string[]
    compile: (theme: Typography, request: Request) => unknown
  }
>
type Packets = {
  [Host in IntegrationHost]: ReturnType<
    (typeof integrationCompilers)[Host][`compile`]
  >
}
export function compileRegisteredIntegrations(
  theme: Typography,
  request: Request
): Packets {
  return Object.fromEntries(
    integrationHosts.map((host) => [
      host,
      integrationCompilers[host].compile(theme, request),
    ])
  ) as Packets
}
export const integrationPackages = [
  ...new Set([
    `react`,
    `react-dom`,
    ...integrationHosts.flatMap((host) => integrationCompilers[host].packages),
  ]),
]
