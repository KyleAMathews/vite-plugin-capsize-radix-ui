import { createHash } from "node:crypto"
import type { StaticFontPreparationResult } from "./static-font-asset"
import { readStaticTables } from "./static-font-asset"
import { ownedWoff2 } from "./woff2-owned"

type OrdinaryFace = Extract<StaticFontPreparationResult, { status: `ready` }>
export type BlockFontAssetResult =
  | { status: `unverified`; reason: string }
  | {
      status: `ready`
      asset: OrdinaryFace[`asset`]
      measurement: OrdinaryFace[`measurement`]
      residualCorrection: number
      provenance: OrdinaryFace[`provenance`]
      byteCounts: { original: number; prepared: number }
      protection: OrdinaryFace[`protection`]
      metrics: { ascent: number; descent: number; lineGap: 0 }
    }
const hash = (b: Uint8Array) =>
  `sha256:${createHash(`sha256`).update(b).digest(`hex`)}`

/** A CSS metrics view of the same physical file, never a second font binary. */
export async function prepareBlockFontAsset(
  input: OrdinaryFace,
  sourceFamily: string
): Promise<BlockFontAssetResult> {
  const bytes = Buffer.from(input.asset.bytes),
    asset = { ...input.asset, bytes },
    measurement = { ...input.measurement }
  const unverified = (reason: string): BlockFontAssetResult => ({
    status: `unverified`,
    reason,
  })
  if (hash(bytes) !== asset.resource)
    return unverified(`Prepared bytes do not match their resource`)
  try {
    const codecName: string = `wawoff2`,
      parserName: string = `fontkit`
    const codec = (await import(codecName)) as {
      decompress(b: Uint8Array): Promise<Uint8Array>
    }
    const parser = (await import(parserName)) as {
      create(b: Uint8Array): { familyName: string; postscriptName: string }
    }
    const decoded = await ownedWoff2(codec.decompress, codec.decompress, bytes),
      tables = readStaticTables(decoded),
      font = parser.create(decoded)
    const upm = tables.get(`head`)!.readUInt16BE(18),
      ascent = tables.get(`hhea`)!.readInt16BE(4) / upm
    if (
      !Number.isFinite(ascent) ||
      ascent <= 0 ||
      upm !== measurement.unitsPerEm
    )
      return unverified(`Positive exact prepared metrics are required`)
    const metrics = { ascent, descent: ascent, lineGap: 0 as const }
    return {
      status: `ready`,
      asset: {
        ...asset,
        descriptors: {
          ...asset.descriptors,
          ascentOverride: ascent * 100,
          descentOverride: ascent * 100,
          lineGapOverride: 0,
        },
      },
      measurement,
      residualCorrection: input.residualCorrection,
      provenance: {
        ...input.provenance,
        family: sourceFamily,
        resource: asset.resource,
        embeddedFamily: font.familyName,
        postscriptName: font.postscriptName,
      },
      byteCounts: { original: bytes.length, prepared: bytes.length },
      protection: input.protection,
      metrics,
    }
  } catch (error) {
    return unverified(`Block metrics view failed: ${String(error)}`)
  }
}
