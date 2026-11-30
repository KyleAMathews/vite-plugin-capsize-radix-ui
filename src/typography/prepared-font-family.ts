import type { CodeFontAnchor } from "./code-roles"
import {
  resolveInputSource,
  type NativeInputFace,
  type NativeInputFamily,
} from "./native-input-family"
import { fontScale } from "./font-normalization"

export interface PreparedFontFace {
  source: NativeInputFace[`provenance`]
  /** Exact final served resource, distinct from its original source. */
  resource: string
  measurement: CodeFontAnchor
  /** CSS layout metrics on these same physical bytes, without glyph scaling. */
  metrics?: { ascent: number; descent: number; lineGap: number }
}

/** Portable build metadata; font bytes and parsers stay in the build process. */
export type PreparedFontSet =
  | {
      status: `ready`
      sourceFamily: string
      family: string
      faces: readonly PreparedFontFace[]
    }
  | {
      status: `unverified`
      sourceFamily: string
      reason: string
      requested: readonly NativeInputFace[`provenance`][]
    }

export type PreparedBlockFamily =
  | (Extract<PreparedFontSet, { status: `ready` }> & {
      geometry: `symmetric-block-v1`
    })
  | Extract<PreparedFontSet, { status: `unverified` }>
export type PreparedFontFamily =
  | (Extract<PreparedFontSet, { status: `ready` }> & {
      block?: PreparedBlockFamily
      input?: NativeInputFamily
    })
  | Extract<PreparedFontSet, { status: `unverified` }>

const slot = (face: { weight: number; style: string }) =>
  `${face.weight}/${face.style}`
const name = (family: string) => family.toLowerCase()
const sameMeasurements = (a: CodeFontAnchor, b: CodeFontAnchor) =>
  a.capHeight === b.capHeight &&
  a.xHeight === b.xHeight &&
  a.unitsPerEm === b.unitsPerEm &&
  a.appearance?.metric === b.appearance?.metric &&
  a.appearance?.meanGlyphWidth === b.appearance?.meanGlyphWidth

/** Resolve one source per logical family without changing caller-owned data. */
export function resolvePreparedFontSources(
  original: readonly CodeFontAnchor[],
  sources: readonly PreparedFontFamily[]
) {
  const ordinaryStatus: PreparedFontFamily[] = sources.map((source) => {
    if (source.status !== `ready`) return source
    const unverified = (reason: string): PreparedFontFamily => ({
      status: `unverified`,
      sourceFamily: source.sourceFamily,
      reason,
      requested: source.faces.map((face) => ({ ...face.source })),
    })
    if (
      sources.filter((s) => name(s.sourceFamily) === name(source.sourceFamily))
        .length !== 1
    )
      return unverified(`One prepared binding per authored family is required`)
    if (
      !source.sourceFamily.trim() ||
      !source.family.trim() ||
      !source.faces.length
    )
      return unverified(
        `Named source and registration families with final faces are required`
      )
    const slots = new Set<string>()
    for (const face of source.faces) {
      const p = face.source,
        m = face.measurement
      if (
        name(p.family) !== name(source.sourceFamily) ||
        p.instance !== `static` ||
        !p.resource.trim() ||
        !Number.isFinite(p.weight) ||
        p.weight < 1 ||
        p.weight > 1000 ||
        ![`normal`, `italic`].includes(p.style) ||
        slots.has(slot(p)) ||
        m.weight !== p.weight ||
        m.style !== p.style ||
        m.synthesis !== `none` ||
        name(m.family) !== name(source.family) ||
        !face.resource.trim() ||
        m.resource !== face.resource ||
        fontScale(m) === undefined
      )
        return unverified(
          `Prepared source and final face measurements are inconsistent`
        )
      slots.add(slot(p))
    }
    for (const other of sources) {
      if (
        other === source ||
        other.status !== `ready` ||
        name(other.family) !== name(source.family)
      )
        continue
      if (
        other.faces.some((a) =>
          source.faces.some(
            (b) =>
              slot(a.source) === slot(b.source) &&
              (a.resource !== b.resource ||
                !sameMeasurements(a.measurement, b.measurement))
          )
        )
      )
        return unverified(
          `Registration family has conflicting final resources or measurements for one face`
        )
    }
    return source
  })
  const status: PreparedFontFamily[] = ordinaryStatus.map((source) =>
    source.status === `ready`
      ? {
          ...source,
          ...(source.block
            ? { block: resolvePreparedBlockSource(source, ordinaryStatus) }
            : {}),
          ...(source.input ? { input: resolvePreparedInputView(source) } : {}),
        }
      : source
  )
  const blockStatus = status.map((source): PreparedBlockFamily => {
    if (source.status !== `ready`) return source
    return (
      source.block ?? {
        status: `unverified`,
        sourceFamily: source.sourceFamily,
        reason: `A separate prepared block family was not supplied`,
        requested: source.faces.map((face) => ({
          ...face.source,
          resource: face.resource,
        })),
      }
    )
  })
  const blocks = new Map(
    blockStatus
      .filter((source) => source.status === `ready`)
      .map((source) => [name(source.sourceFamily), source.family])
  )
  const ready = status.filter((source) => source.status === `ready`)
  const families = new Map(
    ready.map((source) => [name(source.sourceFamily), source.family])
  )
  if (!ready.length)
    return { fonts: original, families, status, blocks, blockStatus }
  const fonts = original.filter((font) => !families.has(name(font.family)))
  for (const source of ready) {
    fonts.push(
      ...source.faces.map(({ measurement }) => ({
        ...measurement,
        family: source.sourceFamily,
      }))
    )
    for (const originalFace of original) {
      if (
        name(originalFace.family) !== name(source.sourceFamily) ||
        originalFace.style !== `italic` ||
        originalFace.synthesis !== `oblique`
      )
        continue
      if (
        source.faces.some(
          (face) =>
            face.source.weight === originalFace.weight &&
            face.source.style === `italic`
        )
      )
        continue
      const parent = source.faces.find(
        (face) =>
          face.source.resource === originalFace.resource &&
          face.source.weight === originalFace.weight &&
          face.source.style === `normal`
      )
      if (parent)
        fonts.push({
          ...originalFace,
          family: source.sourceFamily,
          resource: parent.resource,
          unitsPerEm: parent.measurement.unitsPerEm,
        })
    }
  }
  return { fonts, families, status, blocks, blockStatus }
}

/** Native protection is already in the primary file: no extra registration. */
export function resolvePreparedInputView(
  source: Extract<PreparedFontFamily, { status: `ready` }>
): NativeInputFamily {
  const input = source.input!
  if (input.status === `unverified`)
    return { ...input, sourceFamily: source.sourceFamily }
  const exact = resolveInputSource(
    source.sourceFamily,
    [input],
    source.faces.map((f) => ({ ...f.measurement, family: source.sourceFamily }))
  )
  if (
    exact.status === `ready` &&
    input.family === source.family &&
    input.css.trim() === `` &&
    input.faces.every((f) => f.resource === f.provenance.resource)
  )
    return input
  return {
    status: `unverified`,
    sourceFamily: source.sourceFamily,
    css: ``,
    reason: `Prepared inputs must reuse the exact primary resource and registration`,
    requested: input.faces.map((f) => ({
      ...f.provenance,
      resource: f.resource,
    })),
  }
}

/** A block alias must be a complete, metrics-only child of its ordinary family. */
function resolvePreparedBlockSource(
  source: Extract<PreparedFontFamily, { status: `ready` }>,
  sources: readonly PreparedFontFamily[]
): PreparedBlockFamily {
  const block = source.block!
  const unverified = (reason: string): PreparedBlockFamily => ({
    status: `unverified`,
    sourceFamily: source.sourceFamily,
    reason,
    requested: source.faces.map((face) => ({
      ...face.source,
      resource: face.resource,
    })),
  })
  if (block.status !== `ready`)
    return { ...block, sourceFamily: source.sourceFamily }
  if (
    block.geometry !== `symmetric-block-v1` ||
    name(block.sourceFamily) !== name(source.sourceFamily) ||
    !block.family.trim() ||
    sources.some(
      (other) =>
        other.status === `ready` && name(other.family) === name(block.family)
    ) ||
    block.faces.length !== source.faces.length
  )
    return unverified(
      `Block family identity or ordinary face inventory differs`
    )
  const seen = new Set<string>()
  for (const face of block.faces) {
    const parent = source.faces.find(
        (parent) => slot(parent.source) === slot(face.source)
      ),
      m = face.measurement,
      p = face.source
    if (
      !parent ||
      seen.has(slot(p)) ||
      name(p.family) !== name(source.sourceFamily) ||
      p.instance !== `static` ||
      p.resource !== parent.resource ||
      m.weight !== p.weight ||
      m.style !== p.style ||
      m.synthesis !== `none` ||
      name(m.family) !== name(block.family) ||
      !face.resource.trim() ||
      m.resource !== face.resource ||
      face.resource !== parent.resource ||
      !face.metrics ||
      !Number.isFinite(face.metrics.ascent) ||
      face.metrics.ascent <= 0 ||
      face.metrics.ascent !== face.metrics.descent ||
      face.metrics.lineGap !== 0 ||
      !sameMeasurements(m, parent.measurement)
    )
      return unverified(
        `Block faces must retain exact ordinary parents and sizing`
      )
    seen.add(slot(p))
  }
  for (const other of sources) {
    const candidate = other.status === `ready` ? other.block : undefined
    if (
      other === source ||
      candidate?.status !== `ready` ||
      name(candidate.family) !== name(block.family)
    )
      continue
    if (
      candidate.faces.some((a) =>
        block.faces.some(
          (b) =>
            slot(a.source) === slot(b.source) &&
            (a.resource !== b.resource ||
              !sameMeasurements(a.measurement, b.measurement) ||
              a.metrics?.ascent !== b.metrics?.ascent ||
              a.metrics?.descent !== b.metrics?.descent ||
              a.metrics?.lineGap !== b.metrics?.lineGap)
        )
      )
    )
      return unverified(
        `Block registration has conflicting face resources or sizing`
      )
  }
  return block
}
