import { createHash } from "node:crypto"
import { fontScale } from "./font-normalization"
import type { CodeFontAnchor } from "./code-roles"

export interface FontSourceDescriptors {
  display?: `auto` | `block` | `swap` | `fallback` | `optional`
  unicodeRanges?: readonly { start: number; end: number }[]
  /** Source percentages, before the uniform source scale. */
  ascentOverride?: number
  descentOverride?: number
  lineGapOverride?: number
  /** Existing adjusted sources need separate measurement composition. */
  sizeAdjust?: number
}

/** Build input only; this helper neither fetches nor registers fonts. */
export interface FontSourceAsset {
  family: string
  weight: number
  style: `normal` | `italic`
  resource: string
  bytes?: Uint8Array
  /** Current outline anchors identify static, non-synthetic source faces. */
  instance: `static` | `variable` | `collection`
  descriptors?: FontSourceDescriptors
}
type RequestedSource = Pick<
  FontSourceAsset,
  `family` | `weight` | `style` | `resource` | `instance`
>
export type FontSourceResult =
  | {
      status: `ready`
      family: string
      css: string
      scale: number
      /** Apply with this alias so CSS does not normalize its glyphs twice. */
      fontSizeAdjust: `none`
      provenance: RequestedSource
    }
  | {
      status: `unverified`
      css: ``
      reason: string
      requested: RequestedSource
    }

/**
 * Emit one isolated static WOFF2 face using exact outline evidence. Ready means
 * the descriptor artifact is complete, not that a browser has loaded/painted it.
 * Bytes are embedded unchanged. Family aggregation and theme usage are separate
 * consumers; existing CSS-only Typography settings continue to work unchanged.
 */
export function compileFontSource(
  asset: FontSourceAsset,
  evidence: readonly CodeFontAnchor[]
): FontSourceResult {
  const requested: RequestedSource = {
    family: asset.family,
    weight: asset.weight,
    style: asset.style,
    resource: asset.resource,
    instance: asset.instance,
  }
  const unverified = (reason: string): FontSourceResult => ({
    status: `unverified`,
    css: ``,
    reason,
    requested,
  })
  if (asset.instance !== `static`)
    return unverified(
      `Exact static instance required; variable/collection evidence is not available`
    )
  if (
    !asset.family.trim() ||
    !Number.isFinite(asset.weight) ||
    asset.weight < 1 ||
    asset.weight > 1000
  )
    return unverified(`A named face and weight from 1 to 1000 are required`)
  if (!asset.bytes?.length) return unverified(`Source bytes are missing`)
  const hash = (value: string | Uint8Array) =>
    createHash(`sha256`).update(value).digest(`hex`)
  if (asset.resource !== `sha256:${hash(asset.bytes)}`)
    return unverified(`Source bytes do not match the requested resource`)
  const matches = evidence.filter(
    (face) =>
      face.family.toLowerCase() === asset.family.toLowerCase() &&
      face.weight === asset.weight &&
      face.style === asset.style &&
      face.resource === asset.resource
  )
  if (matches.length !== 1)
    return unverified(`One exact source/face measurement is required`)
  const face = matches[0]
  if (
    face.synthesis !== `none` ||
    ![face.capHeight, face.xHeight, face.unitsPerEm].every(
      (n) => Number.isFinite(n) && n > 0
    )
  )
    return unverified(
      `Positive finite static outline measurements without synthesis are required`
    )
  const scale = fontScale(face)
  if (scale === undefined)
    return unverified(
      `Complete versioned apparent-size measurements are required`
    )
  const percentage = scale * 100
  if (!Number.isFinite(percentage) || percentage <= 0)
    return unverified(`The measured source correction cannot be represented`)
  const descriptors = asset.descriptors ?? {}
  if (descriptors.sizeAdjust !== undefined && descriptors.sizeAdjust !== 1)
    return unverified(
      `A pre-adjusted source needs explicit measurement composition`
    )
  const overrides = [
    descriptors.ascentOverride,
    descriptors.descentOverride,
    descriptors.lineGapOverride,
  ]
  if (
    !overrides.every((n) => n === undefined || (Number.isFinite(n) && n >= 0))
  )
    return unverified(
      `Source metric overrides must be finite nonnegative percentages`
    )
  const ranges = descriptors.unicodeRanges
  if (
    ranges &&
    (!ranges.length ||
      !ranges.every(
        (r) =>
          Number.isInteger(r.start) &&
          Number.isInteger(r.end) &&
          r.start >= 0 &&
          r.end <= 0x10ffff &&
          r.start <= r.end
      ))
  )
    return unverified(
      `Source Unicode ranges must be nonempty ordered scalar ranges`
    )
  const declarations: Array<readonly [string, string]> = [
    [`font-weight`, String(asset.weight)],
    [`font-style`, asset.style],
    [`size-adjust`, `${percentage}%`],
  ]
  if (descriptors.display !== undefined)
    declarations.push([`font-display`, descriptors.display])
  if (ranges)
    declarations.push([
      `unicode-range`,
      ranges
        .map(
          (r) =>
            `U+${r.start.toString(16).toUpperCase()}-${r.end.toString(16).toUpperCase()}`
        )
        .join(`, `),
    ])
  for (const [i, name] of [
    `ascent-override`,
    `descent-override`,
    `line-gap-override`,
  ].entries())
    if (overrides[i] !== undefined)
      declarations.push([name, `${overrides[i]}%`])
  // Alias identity uses effective descriptors and exact bytes/face only. Theme
  // size, line height, spacing and profile are not inputs to this build artifact.
  const family = `type-source-${hash(JSON.stringify([asset.resource, declarations]))}`
  const source = `url("data:font/woff2;base64,${Buffer.from(asset.bytes).toString(`base64`)}") format("woff2")`
  const css = `@font-face {\n${[
    [`font-family`, JSON.stringify(family)],
    [`src`, source],
    ...declarations,
  ]
    .map(([name, value]) => `  ${name}: ${value};`)
    .join(`\n`)}\n}`
  return {
    status: `ready`,
    family,
    css,
    scale,
    fontSizeAdjust: `none`,
    provenance: requested,
  }
}

export { prepareNativeInputSource } from "./native-input-source"
export type { NativeInputSourceResult } from "./native-input-source"

export { prepareNativeInputFamily } from "./native-input-family-build"
export type { NativeInputFamily, NativeInputFace } from "./native-input-family"

export { measureFontSource } from "./font-source-measure"

export { prepareStaticFontAsset } from "./static-font-asset"
export type {
  StaticFontPreparationOptions,
  StaticFontPreparationResult,
} from "./static-font-asset"

export { prepareStaticFontFamily } from "./static-font-family"
export type {
  StaticFontFamilyFace,
  StaticFontFamilyPreparationResult,
  StaticBlockFontFamily,
} from "./static-font-family"
