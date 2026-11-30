import type { ResponsiveRecipe } from "./responsive"
import type { TypographyOptions } from "./typography"

/** Shared authored settings with independently selected, one-level recipes. */
export interface TypographyRecipe extends TypographyOptions {
  responsive?: ResponsiveRecipe
}
export interface TypographyConfig extends TypographyRecipe {
  contexts?: Readonly<Record<string, TypographyRecipe>>
}

/** Merge authored values before Typography applies dependent defaults. */
export function selectContext(
  config: TypographyConfig,
  name: string
): TypographyRecipe {
  const { contexts, ...shared } = config
  if (!contexts || !Object.prototype.hasOwnProperty.call(contexts, name))
    throw new RangeError(`Unknown typography context: ` + name)
  return Object.fromEntries(
    [...Object.entries(shared), ...Object.entries(contexts[name])].filter(
      ([, value]) => value !== undefined
    )
  )
}
