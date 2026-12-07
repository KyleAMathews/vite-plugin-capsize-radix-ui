/**
 * The size a native control renders at. The library sizes Radix and MUI
 * inputs as calc(size token × the face's exact scale), and each token is a
 * literal on Firefox's size grid. The browser computes the product, and
 * Firefox stores that on its grid too, from a float32 product: the model
 * rounds where the browser rounds (decision by Kyle Mathews, 2026-12-06: model Firefox's second
 * rounding, as for nested em, rather than write off-grid tokens).
 */
import { physical, scale } from "./apparent-size-model"
import { computedProduct, literalSize } from "./font-size-grid-model"
import { receivingBrowserChoice } from "./browser-launch"

const engine = receivingBrowserChoice().engine

export const controlPhysical = (
  token: number,
  face: Parameters<typeof scale>[0]
) => computedProduct(literalSize(token), physical(1, face), engine)
