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
/**
 * Package-private: the largest native margin token magnitude an adapter's
 * host can place in managed prose, in px (block-flow.ts carry bound).
 */
export const flowNativeMargin = Symbol.for(
  `typography.js.internal.flow-native-margin.v1`
)
/** Keys of the hook entries in the last toJSON() for a scope (scope → keys). */
export const themeStyleHookKeys = Symbol.for(
  `typography.js.internal.theme-style-hook-keys.v1`
)
