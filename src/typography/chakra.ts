import { splitStylesheet } from "./css-optimizer"
import type { Typography } from "./typography"
import { headingRoleProperties, hostTextColor } from "./internal-symbols"

/**
 * Scoped CSS for Chakra UI (v3), plus props for its root and each portalled
 * popup. RED stage: the core's CSS only, with no Chakra layer.
 */
export function createChakraThemeOptions(
  typography: Typography,
  {
    className = `typography`,
    density = 1,
  }: { className?: string; density?: number } = {}
) {
  if (typography.referenceStatus.status !== `ready`)
    return {
      status: `unverified` as const,
      missingSizes: typography.referenceStatus.missingSizes,
    }
  const scope = `.${className}`
  const css = typography.toString({
    scope,
    density,
    [hostTextColor]: true,
    [headingRoleProperties]: true,
  })
  return {
    status: `ready` as const,
    system: {} as Record<string, unknown>,
    rootProps: { className, "data-typography-scope": `` },
    portalProps: { className, "data-typography-scope": `` },
    css,
    stylesheets: splitStylesheet(css),
  }
}
