import { measureFontEnvelope, type InkBounds } from "./font-envelope"
import type { ProfileBounds } from "./vertical-profile"

/** Finite sample scope. Provider subsets are delivery groups, not languages. */
export interface FontCoverage {
  sets: readonly string[]
  samples?: readonly string[]
}
export interface CoverageSet {
  samples: readonly string[]
  description?: string
}
export interface CoverageFace {
  identity: string
  /** Inter capital height at the requested reference size (size *1490/2048), in the same units as read(); independent of the selected face physical em size. */
  referenceCapHeight: number
  read: (sample: string) => InkBounds | null
}

/** Expand named provider/category sets without intersecting away missing text. */
export function resolveFontCoverage(
  coverage: FontCoverage,
  sets: Readonly<Record<string, CoverageSet>>
) {
  const missingSets = [
    ...new Set(
      coverage.sets.filter(
        (name) => !Object.prototype.hasOwnProperty.call(sets, name)
      )
    ),
  ]
  const samples = [
    ...new Set([
      ...coverage.sets.flatMap((name) =>
        Object.prototype.hasOwnProperty.call(sets, name)
          ? sets[name].samples
          : []
      ),
      ...(coverage.samples ?? []),
    ]),
  ]
  return { samples, missingSets }
}

/** Recommend from ordered profiles; never alter sizing, leading or CSS. */
export function inspectFontCoverage({
  coverage,
  sets,
  faces,
  profiles,
}: {
  coverage: FontCoverage
  sets: Readonly<Record<string, CoverageSet>>
  faces: readonly CoverageFace[]
  /** Candidate profiles in increasing order of exterior capacity. */
  profiles: readonly { name: string; profile: ProfileBounds }[]
}) {
  const scope = resolveFontCoverage(coverage, sets)
  const measured = faces.map((face) => {
    const extents: { sample: string; above: number; below: number }[] = []
    const envelope = measureFontEnvelope(
      {
        identity: face.identity,
        capHeight: face.referenceCapHeight,
        samples: scope.samples,
      },
      (sample) => {
        const bounds = face.read(sample)
        if (bounds)
          extents.push({
            sample,
            above: Math.max(0, bounds.above / face.referenceCapHeight),
            below: Math.max(0, bounds.below / face.referenceCapHeight),
          })
        return bounds
      }
    )
    return { ...envelope, extents }
  })
  const known =
    scope.missingSets.length === 0 &&
    measured.length > 0 &&
    measured.every((face) => face.known)
  const above = Math.max(0, ...measured.map((face) => face.above))
  const below = Math.max(0, ...measured.map((face) => face.below))
  const limiting = measured.flatMap((face) =>
    face.extents
      .filter(
        (extent) =>
          (above > 0 && extent.above === above) ||
          (below > 0 && extent.below === below)
      )
      .map((extent) => ({ identity: face.identity, ...extent }))
  )
  const minimumProfile = known
    ? (profiles.find(
        ({ profile }) => profile.above >= above && profile.below >= below
      )?.name ?? null)
    : null
  return {
    ...scope,
    status: !known
      ? (`unverified` as const)
      : minimumProfile === null
        ? (`requires-larger-profile` as const)
        : (`compatible` as const),
    minimumProfile,
    above,
    below,
    limiting,
    faces: measured,
  }
}
