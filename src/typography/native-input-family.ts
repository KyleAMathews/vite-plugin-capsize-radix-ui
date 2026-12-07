import type { CodeFontAnchor, VerticalMetrics } from "./code-roles"

export interface NativeInputFace {
  /** Hash of the prepared bytes; provenance retains the original resource. */
  resource: string
  provenance: {
    family: string
    weight: number
    style: `normal` | `italic`
    resource: string
    instance: `static` | `variable` | `collection`
  }
  measurement: CodeFontAnchor
  /** The prepared bytes' own vertical metrics (with the written line gaps). */
  vertical?: VerticalMetrics
}
/** Serializable build metadata: no parser, Node imports or font bytes at runtime. */
export type NativeInputFamily =
  | {
      status: `ready`
      sourceFamily: string
      family: string
      css: string
      faces: readonly NativeInputFace[]
    }
  | {
      status: `unverified`
      sourceFamily: string
      css: ``
      reason: string
      requested: readonly NativeInputFace[`provenance`][]
    }

export type InputSourceBinding =
  | Extract<NativeInputFamily, { status: `ready` }>
  | {
      status: `unverified`
      sourceFamily: string
      reason: string
      missing: readonly CodeFontAnchor[]
    }

/** Binding is complete only for the real faces in this exact measurement context. */
export function resolveInputSource(
  family: string,
  sources: readonly NativeInputFamily[],
  fonts: readonly CodeFontAnchor[]
): InputSourceBinding {
  const name = family.toLowerCase()
  const known = fonts.filter(
    (f) => f.family.toLowerCase() === name && f.synthesis === `none`
  )
  const matches = sources.filter((s) => s.sourceFamily.toLowerCase() === name)
  const unverified = (
    reason: string,
    missing: readonly CodeFontAnchor[] = known
  ): InputSourceBinding => ({
    status: `unverified`,
    sourceFamily: family,
    reason,
    missing,
  })
  if (matches.length !== 1)
    return unverified(`One prepared source family is required`)
  const source = matches[0]
  if (source.status !== `ready`) return unverified(source.reason)
  if (!known.length)
    return unverified(`Exact original face measurements are missing`)
  const exact = (face: NativeInputFace, anchor: CodeFontAnchor) => {
    const p = face.provenance,
      a = face.measurement
    return (
      p.instance === `static` &&
      p.family.toLowerCase() === name &&
      p.weight === anchor.weight &&
      p.style === anchor.style &&
      p.resource === anchor.resource &&
      a.family.toLowerCase() === name &&
      a.weight === anchor.weight &&
      a.style === anchor.style &&
      a.synthesis === `none` &&
      a.resource === anchor.resource &&
      [a.capHeight, a.xHeight, a.unitsPerEm].every(
        (n) => Number.isFinite(n) && n > 0
      ) &&
      a.capHeight === anchor.capHeight &&
      a.xHeight === anchor.xHeight &&
      a.unitsPerEm === anchor.unitsPerEm &&
      a.appearance?.metric === anchor.appearance?.metric &&
      a.appearance?.meanGlyphWidth === anchor.appearance?.meanGlyphWidth
    )
  }
  const missing = known.filter(
    (anchor) => source.faces.filter((f) => exact(f, anchor)).length !== 1
  )
  if (
    missing.length ||
    source.faces.length !== known.length ||
    source.faces.some((f) => known.filter((a) => exact(f, a)).length !== 1)
  )
    return unverified(
      `Prepared family does not match every known real face`,
      missing
    )
  return source
}
