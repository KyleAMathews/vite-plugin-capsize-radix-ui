/**
 * Private capability keys shared by typography.ts and stylesheet.ts. They live
 * in this leaf module so neither file imports a runtime value from the other:
 * a class's computed method keys are read when the class is defined, so a
 * cycle between the two let a bundle read scalarStylesheet before it was set.
 *
 * Symbol.for keeps them stable across separately bundled public ESM/CJS
 * entries; the versioned keys identify these private capabilities without
 * adding public options.
 */
export const scalarStylesheet = Symbol.for(
  `typography.js.internal.scalar-stylesheet.v1`
)
export const declarationMap = Symbol.for(
  `typography.js.internal.declaration-map.v1`
)
/** The theme's typography.js hook rules (plugins, overrideStyles, overrideThemeStyles). */
export const themeStyleHooks = Symbol.for(
  `typography.js.internal.theme-style-hooks.v1`
)
/**
 * A StylesheetOptions key an adapter sets when its host owns the text color
 * (component libraries with their own palettes and color schemes): the root
 * then keeps `bodyColor` or inherits, never typography.js's default.
 */
export const hostTextColor = Symbol.for(
  `typography.js.internal.host-text-color.v1`
)
/** Keys of the hook entries in the last toJSON() for a scope (scope → keys). */
export const themeStyleHookKeys = Symbol.for(
  `typography.js.internal.theme-style-hook-keys.v1`
)
/**
 * Package-private StylesheetOptions key: also emit the h1–h6 sizes as root
 * custom properties (`--type-hN-size`, `--type-hN-line-height`), for a host
 * whose own heading slots follow the library's hN. Responsive variants carry
 * their own values.
 */
export const headingRoleProperties = Symbol.for(
  `typography.js.internal.heading-role-properties.v1`
)
/**
 * Package-private method key: the h1–h6 tokens an adapter's heading rules use
 * (typography.js's heading steps, Radix's token steps with the Radix adapter).
 */
export const headingRoleTokens = Symbol.for(
  `typography.js.internal.heading-role-tokens.v1`
)
/**
 * Package-private method key: the token at any scale step, for an adapter
 * whose library names more sizes than the nine-step scale has.
 */
export const scaleStepToken = Symbol.for(
  `typography.js.internal.scale-step-token.v1`
)
