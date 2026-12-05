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
