import { createHash } from "node:crypto"
import { prepareNativeInputSource } from "./native-input-source"
import type { FontSourceAsset } from "./font-source-build"
import type { CodeFontAnchor } from "./code-roles"
import type { NativeInputFamily } from "./native-input-family"

/** Group exact unscaled input assets; ordinary font registration stays separate. */
export async function prepareNativeInputFamily(
  assets: readonly FontSourceAsset[],
  evidence: readonly CodeFontAnchor[]
): Promise<NativeInputFamily> {
  const sourceFamily = assets[0]?.family.toLowerCase() ?? ``
  const unverified = (reason: string): NativeInputFamily => ({
    status: `unverified`,
    sourceFamily,
    css: ``,
    reason,
    requested: assets.map(({ family, weight, style, resource, instance }) => ({
      family,
      weight,
      style,
      resource,
      instance,
    })),
  })
  if (!assets.length) return unverified(`Source family assets are missing`)
  if (assets.some((a) => a.family.toLowerCase() !== sourceFamily))
    return unverified(`Only one original family can be grouped`)
  const keys = assets.map((a) => `${a.weight}/${a.style}`)
  if (new Set(keys).size !== keys.length)
    return unverified(
      `Multiple resources for one weight/style need separate subset matching`
    )
  const sorted = [...assets].sort(
    (a, b) => a.weight - b.weight || a.style.localeCompare(b.style)
  )
  const prepared = await Promise.all(
    sorted.map((a) => prepareNativeInputSource(a, evidence))
  )
  const rejected = prepared.find((p) => p.status !== `ready`)
  if (rejected?.status === `unverified`) return unverified(rejected.reason)
  const ready = prepared.filter((p) => p.status === `ready`)
  const family = `type-input-family-${createHash(`sha256`)
    .update(JSON.stringify(ready.map((f) => [f.provenance, f.resource, f.css])))
    .digest(`hex`)}`
  return {
    status: `ready`,
    sourceFamily,
    family,
    css: ready
      .map((f) =>
        f.css.replace(JSON.stringify(f.family), JSON.stringify(family))
      )
      .join(`\n\n`),
    faces: ready.map(({ resource, provenance, measurement, vertical }) => ({
      resource,
      provenance,
      measurement,
      vertical,
    })),
  }
}
