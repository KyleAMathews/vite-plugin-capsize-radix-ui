import type { FaceBounds } from "./vertical-profile"

export interface InkBounds {
  /** Signed ink extent above the baseline, in the provider's units. */
  above: number
  /** Signed ink extent below the baseline, in the provider's units. */
  below: number
}

export interface FontEnvelopeRequest {
  /** Resource hash, face/variation/style/synthesis and measurement context. */
  identity: string
  /** Positive capital height in the same units as the measurements. */
  capHeight: number
  /** Individual scalars and explicitly shaped sequences; not arbitrary text. */
  samples: readonly string[]
}

export interface FontEnvelope extends FaceBounds {
  identity: string
  samples: string[]
  missing: string[]
}

/** Measure a finite sample scope; null means unsupported or unavailable. */
export function measureFontEnvelope(
  { identity, capHeight, samples }: FontEnvelopeRequest,
  read: (text: string) => InkBounds | null
): FontEnvelope {
  let above = 0
  let below = 0
  const missing: string[] = []
  for (const text of samples) {
    const bounds = read(text)
    if (bounds === null) {
      missing.push(text)
      continue
    }
    above = Math.max(above, bounds.above / capHeight)
    below = Math.max(below, bounds.below / capHeight)
  }
  return {
    identity,
    above,
    below,
    known: samples.length > 0 && missing.length === 0,
    samples: [...samples],
    missing,
  }
}
