import { baseUIThemePacket } from "./base-ui-packet"
import { splitStylesheet } from "./css-optimizer"
import type { Typography } from "./typography"

/**
 * Base UI supplies behavior without a typography or spacing scale. Spread
 * rootProps on a wrapper and portalProps on each portalled popup. Use the
 * opt-in control/label props on buttons and select triggers; wrap Input in
 * frameProps and spread inputProps on its editor. The app owns frame sizes,
 * decoration and icon placement. Layouts can consume --space-1 through --space-9
 * (the Radix scale, with native 16px anchored to one body rhythm times density).
 * Shared --type-space-N tokens are emitted by every adapter.
 * --type-rhythm and --type-block-gap expose context prose spacing independently
 * of density; --type-size-3 is the body reference size. Regenerate css when the
 * selected context or DevTools theme settings change.
 * Distinct themes need distinct CSS class identifiers. inputProps targets native
 * text inputs. The stylesheet requires CSS @scope; scope markers stop outer rules
 * at nested typography roots, independent of stylesheet order.
 * Attach observeControlInputs from the browser entry to mounted scopes.
 */
export function createBaseUIThemeOptions(
  typography: Typography,
  options: { className?: string; density?: number } = {}
) {
  const packet = baseUIThemePacket(typography, options, (options) =>
    typography.toString(options)
  )
  return packet.status === `ready`
    ? { ...packet, stylesheets: splitStylesheet(packet.css) }
    : packet
}
