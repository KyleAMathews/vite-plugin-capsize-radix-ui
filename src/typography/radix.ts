import type { Typography } from "./typography"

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
  return {
    status: `ready` as const,
    rootProps: { className, "data-typography-scope": `` },
    portalProps: { className, "data-typography-scope": `` },
    css: typography.toString({
      adapter: `radix`,
      scope: `.${className}`,
      density,
    }),
  }
}
