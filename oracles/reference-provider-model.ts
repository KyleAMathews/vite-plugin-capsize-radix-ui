import type { ReferenceMode } from "./integration-plan"

/** Independent provider interpretation from the adopted SSR reference law. */
export function referenceLineHeight(
  settings: { normal: boolean; leading: number; referenceMode: ReferenceMode },
  size: number,
  supplied: Readonly<Record<string, number>>
): number {
  if (!settings.normal) return size * settings.leading
  if (settings.referenceMode === `default`) return (size * 2478) / 2048
  return supplied[String(size)] ?? Number.NaN
}

/** Required core quarter-step roles; exact API keys, not interpolated values. */
export function coreReferenceSizes(base: number, ratio: number) {
  return [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2].map(
    (step) => base * ratio ** step
  )
}
