import type { Typography } from "./typography"
import { splitStylesheet } from "./css-optimizer"

/**
 * Scoped Radix CSS plus props for its Theme and each portalled Content.
 * Radix re-creates its Theme inside portals but does not copy custom classes.
 * Spread portalProps on Dialog.Content, Select.Content, DropdownMenu.Content,
 * Popover.Content, etc. Distinct typography scopes need distinct class names.
 */
export function createRadixThemeOptions(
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
  const css = typography.toString({
    adapter: `radix`,
    scope: `.${className}`,
    density,
  })
  return {
    status: `ready` as const,
    rootProps: { className, "data-typography-scope": `` },
    portalProps: { className, "data-typography-scope": `` },
    css,
    /** `css` split for `<link rel="stylesheet" media>`, in order. */
    stylesheets: splitStylesheet(css),
  }
}
