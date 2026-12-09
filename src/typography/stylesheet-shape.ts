import type { Stylesheet, StyleRules } from "./typography"

/**
 * Whether a toJSON() key holds nested rules: an at-rule such as `@supports …`
 * or `@media …`, other than a face (`@font-face N`) or a registration
 * (`@property --name`), whose values are declarations.
 */
export const isNestedRuleKey = (key: string) =>
  key.startsWith(`@`) &&
  !key.startsWith(`@font-face`) &&
  !key.startsWith(`@property`)

/** A toJSON() map without its nested at-rule keys: selectors, faces and registrations. */
export const unnestedRules = (sheet: Stylesheet): StyleRules =>
  Object.fromEntries(
    Object.entries(sheet).filter(([key]) => !isNestedRuleKey(key))
  ) as StyleRules
