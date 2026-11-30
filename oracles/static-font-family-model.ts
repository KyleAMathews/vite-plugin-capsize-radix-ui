import type { FontSourceAsset } from "../src/typography/font-source-build"
import { digest, outlines, sourceInputs } from "./static-font-asset-model"

export type Input = Omit<FontSourceAsset, `bytes`> & { base64?: string }
export type Plan = {
  assets: Input[]
  strategy: string
  mutate: boolean
}
export const original = (asset: Input) => ({
  family: asset.family,
  weight: asset.weight,
  style: asset.style,
  resource: asset.resource,
  instance: asset.instance,
})
export const slot = (asset: { weight: number; style: string }) =>
  `${asset.weight}/${asset.style}`

// This model is a relation over supplied fixture bytes, independent of the
// aggregator. The fixture manifest gives the exact static face in each file;
// fontkit separately measures its outlines and embedded names.
export function model(plan: Plan) {
  const faces = plan.assets.map((asset) => {
    const bytes = Buffer.from(asset.base64 ?? ``, `base64`)
    const source = sourceInputs.find((f) => f.resource === digest(bytes))
    const metrics = source ? outlines(bytes) : undefined
    return {
      requested: original(asset),
      descriptors: asset.descriptors,
      size: bytes.length,
      source,
      metrics,
      upm: metrics
        ? Math.round(metrics.unitsPerEm / metrics.correction)
        : undefined,
    }
  })
  return {
    faces,
    ready:
      plan.strategy === `experimental-upm-v1` &&
      faces.length > 0 &&
      new Set(faces.map((f) => slot(f.requested))).size === faces.length &&
      faces.every(
        (f) =>
          f.requested.family.trim().length > 0 &&
          f.requested.family.toLowerCase() ===
            faces[0].requested.family.toLowerCase() &&
          f.requested.instance === `static` &&
          f.source?.resource === f.requested.resource &&
          f.source?.weight === f.requested.weight &&
          f.source?.style === f.requested.style
      ),
  }
}

export const validPlans: Plan[] = [
  `inter`,
  `josefin-sans`,
  `source-serif-4`,
].flatMap((family) => {
  const all = sourceInputs
    .filter((f) => f.family === family)
    .map((f) => ({
      ...f,
      family: `Authored Family`,
      descriptors: {
        display: `swap` as const,
        unicodeRanges: [{ start: 32, end: 126 }],
      },
    }))
  return [all.slice(0, 1), all].flatMap((assets) =>
    [false, true].map((mutate) => ({
      assets: assets.map((a, i) => ({
        ...a,
        family: i % 2 ? a.family.toUpperCase() : a.family,
      })),
      strategy: `experimental-upm-v1`,
      mutate,
    }))
  )
})
// Both optional descriptor boundaries are valid inputs. In particular, a
// descriptor object need not contain a Unicode-range array to be captured.
validPlans.push(
  {
    ...validPlans[0],
    assets: validPlans[0].assets.map((a) => ({ ...a, descriptors: undefined })),
  },
  {
    ...validPlans[0],
    assets: validPlans[0].assets.map((a) => ({
      ...a,
      descriptors: { display: `swap` },
    })),
  }
)
const full = validPlans.find((h) => h.assets.length === 4)!
export const invalidPlans: Plan[] = [
  { ...full, assets: [] },
  { ...full, strategy: `automatic` },
  { ...full, assets: [...full.assets, { ...full.assets[0] }] },
  ...[
    { family: `Different Family` },
    { family: ` ` },
    { base64: undefined },
    { resource: `sha256:wrong` },
    { weight: 300 },
    { instance: `variable` as const },
    { instance: `collection` as const },
  ].map((change) => ({
    ...full,
    assets: full.assets.map((a, i) => (i === 3 ? { ...a, ...change } : a)),
  })),
]
