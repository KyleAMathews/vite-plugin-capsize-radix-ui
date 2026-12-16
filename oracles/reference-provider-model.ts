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

/**
 * Required reference sizes, in request order: the nine core quarter-step
 * tokens, then typography.js's h1–h6 steps (5/5, 3/5, 2/5, 0, -1/5, -1.5/5),
 * which the default headings use. Each size is requested once. Exact API
 * keys, not interpolated values. Decision by Kyle Mathews (GitHub
 * KyleAMathews), 2026-12-12: the default scale is typography.js's; Radix's
 * token steps apply only with the Radix adapter.
 */
export function coreReferenceSizes(base: number, ratio: number) {
  return [
    ...new Set(
      [
        ...[-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2],
        ...[5 / 5, 3 / 5, 2 / 5, 0 / 5, -1 / 5, -1.5 / 5],
      ].map((step) => base * ratio ** step)
    ),
  ]
}
