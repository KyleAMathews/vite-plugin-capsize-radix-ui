import { prepareBlockFontAsset } from "./block-font-asset"
import { createHash } from "node:crypto"
import type { FontSourceAsset } from "./font-source-build"
import type { CodeFontAnchor } from "./code-roles"
import type { NativeInputFamily } from "./native-input-family"
import type {
  PreparedFontFamily,
  PreparedBlockFamily,
} from "./prepared-font-family"
import {
  prepareStaticFontAsset,
  type StaticFontPreparationOptions,
  type StaticFontPreparationResult,
} from "./static-font-asset"

type RequestedFace = Pick<
  FontSourceAsset,
  `family` | `weight` | `style` | `resource` | `instance`
>
type ReadyFace = Extract<StaticFontPreparationResult, { status: `ready` }>

export type StaticFontFamilyFace = Omit<ReadyFace, `status` | `strategy`> & {
  /** Private family embedded in this file, distinct from the common CSS alias. */
  embeddedFamily: string
}
export type StaticBlockFontFamily =
  | {
      status: `unverified`
      reason: string
      binding: Extract<PreparedBlockFamily, { status: `unverified` }>
    }
  | {
      status: `ready`
      family: string
      faces: StaticFontFamilyFace[]
      measurements: CodeFontAnchor[]
      binding: Extract<PreparedBlockFamily, { status: `ready` }>
    }
export type StaticFontFamilyPreparationResult =
  | {
      status: `unverified`
      reason: string
      requested: RequestedFace[]
      binding: Extract<PreparedFontFamily, { status: `unverified` }>
    }
  | {
      status: `ready`
      strategy: StaticFontPreparationOptions[`strategy`]
      /** Register each returned file under this CSS alias at its weight/style. */
      family: string
      faces: StaticFontFamilyFace[]
      /** Final-resource anchors for ordinary Typography's fonts context. */
      measurements: CodeFontAnchor[]
      binding: Extract<PreparedFontFamily, { status: `ready` }>
      block: StaticBlockFontFamily
      input: Extract<NativeInputFamily, { status: `ready` }>
    }

/**
 * Optional Node build-only aggregation of one supplied static CSS family.
 * No face is inferred: duplicate slots/subsets are unsupported and a failed
 * member makes the whole group unverified. Callers own serving and registration;
 * register without size-adjust or metric overrides, then pass measurements to
 * ordinary Typography. Each file retains its single-face private internal names.
 */
export async function prepareStaticFontFamily(
  input: readonly FontSourceAsset[],
  options: StaticFontPreparationOptions
): Promise<StaticFontFamilyPreparationResult> {
  // Capture the entire group before any per-face preparation can suspend.
  const assets = input.map((asset) => ({
    ...asset,
    bytes: asset.bytes ? Buffer.from(asset.bytes) : undefined,
    descriptors: asset.descriptors
      ? {
          ...asset.descriptors,
          unicodeRanges: asset.descriptors.unicodeRanges?.map((r) => ({
            ...r,
          })),
        }
      : undefined,
  }))
  options = { ...options }
  const requested = assets.map(
    ({ family, weight, style, resource, instance }) => ({
      family,
      weight,
      style,
      resource,
      instance,
    })
  )
  const unverified = (reason: string): StaticFontFamilyPreparationResult => ({
    status: `unverified`,
    reason,
    requested,
    binding: {
      status: `unverified`,
      sourceFamily: assets[0]?.family ?? ``,
      reason,
      requested,
    },
  })
  if (
    ![`experimental-upm-v1`, `css-normalization-v1`].includes(options.strategy)
  )
    return unverified(
      `Explicit experimental-upm-v1 strategy selection is required`
    )
  if (!assets.length) return unverified(`Source family assets are missing`)
  const sourceFamily = assets[0].family.toLowerCase()
  if (
    !sourceFamily.trim() ||
    assets.some((a) => a.family.toLowerCase() !== sourceFamily)
  )
    return unverified(`One named authored CSS family is required`)
  const slots = assets.map((a) => `${a.weight}/${a.style}`)
  if (new Set(slots).size !== slots.length)
    return unverified(
      `Multiple resources/subsets for one weight/style are unsupported`
    )
  const sorted = assets.sort(
    (a, b) => a.weight - b.weight || a.style.localeCompare(b.style, `en`)
  )
  const ready: ReadyFace[] = []
  // The WOFF2 codec has shared working storage; do not overlap face preparation.
  for (const asset of sorted) {
    const face = await prepareStaticFontAsset(asset, options)
    if (face.status !== `ready`) return unverified(face.reason)
    ready.push(face)
  }
  // Authored aliases and order cannot split one exact resource/face set.
  const family = `TypeAssetFamily-${createHash(`sha256`)
    .update(
      JSON.stringify([
        ready.map((f) => [
          f.provenance.resource,
          f.asset.resource,
          f.asset.weight,
          f.asset.style,
        ]),
      ])
    )
    .digest(`hex`)}`
  const faces = ready.map((face) => ({
    embeddedFamily: face.asset.family,
    asset: { ...face.asset, family },
    measurement: { ...face.measurement, family },
    residualCorrection: face.residualCorrection,
    provenance: face.provenance,
    byteCounts: face.byteCounts,
    protection: face.protection,
  }))
  // Build a distinct variant from final ordinary bytes. It never replaces the
  // ordinary/input source and cannot apply appearance normalization a second time.
  const blockResults = []
  for (const face of ready)
    blockResults.push(await prepareBlockFontAsset(face, assets[0].family))
  let block: StaticBlockFontFamily
  const failed = blockResults.find((face) => face.status !== `ready`)
  if (failed?.status === `unverified`) {
    const reason = failed.reason
    block = {
      status: `unverified`,
      reason,
      binding: {
        status: `unverified`,
        sourceFamily: assets[0].family,
        reason,
        requested: ready.map((face) => ({
          family: assets[0].family,
          weight: face.asset.weight,
          style: face.asset.style,
          resource: face.asset.resource,
          instance: `static`,
        })),
      },
    }
  } else {
    const members = blockResults.filter((face) => face.status === `ready`)
    const blockFamily = `TypeBlockFamily-${createHash(`sha256`)
      .update(
        JSON.stringify(
          members.map((face) => [
            face.provenance.resource,
            face.asset.resource,
            face.asset.weight,
            face.asset.style,
          ])
        )
      )
      .digest(`hex`)}`
    const blockFaces = members.map((face) => ({
      embeddedFamily: face.asset.family,
      asset: { ...face.asset, family: blockFamily },
      measurement: { ...face.measurement, family: blockFamily },
      residualCorrection: face.residualCorrection,
      provenance: face.provenance,
      byteCounts: face.byteCounts,
      protection: face.protection,
      metrics: face.metrics,
    }))
    block = {
      status: `ready`,
      family: blockFamily,
      faces: blockFaces,
      measurements: blockFaces.map((face) => face.measurement),
      binding: {
        status: `ready`,
        geometry: `symmetric-block-v1`,
        sourceFamily: assets[0].family,
        family: blockFamily,
        faces: blockFaces.map((face) => ({
          source: {
            family: assets[0].family,
            weight: face.asset.weight,
            style: face.asset.style,
            resource: face.provenance.resource,
            instance: `static`,
          },
          resource: face.asset.resource,
          measurement: face.measurement,
          metrics: face.metrics,
        })),
      },
    }
  }
  const sharedInput: Extract<NativeInputFamily, { status: `ready` }> = {
    status: `ready`,
    sourceFamily: assets[0].family.toLowerCase(),
    family,
    css: ``,
    faces: faces.map((f) => ({
      resource: f.asset.resource,
      provenance: {
        family: assets[0].family,
        weight: f.asset.weight,
        style: f.asset.style,
        instance: `static`,
        resource: f.asset.resource,
      },
      measurement: { ...f.measurement, family: assets[0].family },
    })),
  }
  return {
    status: `ready`,
    strategy: options.strategy,
    family,
    block,
    input: sharedInput,
    faces,
    measurements: faces.map((f) => f.measurement),
    binding: {
      status: `ready`,
      sourceFamily: assets[0].family,
      family,
      block: block.binding,
      input: sharedInput,
      faces: ready.map((face) => ({
        source: {
          family: face.provenance.family,
          weight: face.provenance.weight,
          style: face.provenance.style,
          instance: face.provenance.instance,
          resource: face.provenance.resource,
        },
        resource: face.asset.resource,
        measurement: { ...face.measurement, family },
      })),
    },
  }
}
