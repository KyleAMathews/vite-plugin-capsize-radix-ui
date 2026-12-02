/**
 * Local fallback faces that hold layout still while web faces load.
 *
 * ```ts
 * fallbackFaces(`Inter`, `sans-serif`, [{ weight: 400, ...measured }])
 * // → { css: `@font-face{font-family:"Inter fallback linux";src:local("Liberation Sans")…}…`,
 * //     families: [`Inter fallback linux`, `Inter fallback apple-microsoft`] }
 * ```
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-01: font loading is
 * an optimization problem. Vertical movement first: blocks trim to x-height,
 * so size-adjust matches the web face's x-height as each OS measures it, and
 * the ascent/descent/line-gap overrides reproduce the metrics the alias uses.
 * Then the mean per-glyph advance error picks the local font. Decision by Kyle
 * Mathews, 2026-12-02: candidates keep the author's generic class.
 *
 * One fallback family per OS group, Linux first: Liberation and DejaVu are not
 * installed on macOS or Windows, so each OS uses the first group it has.
 */
import { fallbackCandidates, fallbackCharacters } from "./fallback-metrics"

export type FallbackGroup = `linux` | `apple-microsoft`
export type FallbackClass = `sans-serif` | `serif` | `monospace`
export interface FallbackCandidate {
  group: FallbackGroup
  generic: FallbackClass
  weight: number
  /** local() names: full name, then PostScript name. */
  local: readonly string[]
  unitsPerEm: number
  /** The `x` outline's top: macOS Chrome's `ex`. */
  outlineXHeight: number
  /** OS/2 sxHeight, when the font has one: Linux Chrome's `ex`. */
  os2XHeight: number | null
  ascent: number
  descent: number
  lineGap: number
  /** Advance of each of `fallbackCharacters`, in font units. */
  advances: readonly number[]
}
/** One web face as the alias renders it. Metrics in its font units. */
export interface FallbackSource {
  weight: number
  unitsPerEm: number
  outlineXHeight: number
  os2XHeight: number | null
  /** The vertical metrics this alias uses (pinned overrides, or the file's hhea). */
  ascent: number
  descent: number
  lineGap: number
  /** Advance of each of `fallbackCharacters`, in font units. */
  advances: readonly number[]
  /**
   * A weight the family does not supply, which browsers synthesize from this
   * face. macOS Chrome's synthetic bold adds 1/64 em to the x-height (scaled
   * by size-adjust, measured 2026-12-02), so the fallback is sized to that.
   * Other groups' emboldening is unmeasured: they keep synthesizing too.
   */
  synthetic?: boolean
}

export const fallbackGroups: readonly FallbackGroup[] = [
  `linux`,
  `apple-microsoft`,
]

/** Character weights for the advance error: English prose frequencies. */
const prose = `The quick brown fox jumps over the lazy dog. Typography sets the rhythm of reading: line length, spacing and the shapes of letters all matter, and readers notice when a page shifts while it loads. Numbers like 2026, 48 and 3.5% appear too, with (parentheses), "quotes" and hyphen-ated words.`
const frequency = [...fallbackCharacters].map(
  (c) => [...prose].filter((p) => p === c).length
)

const xHeight = (
  face: {
    outlineXHeight: number
    os2XHeight: number | null
    unitsPerEm: number
    synthetic?: boolean
  },
  group: FallbackGroup
) =>
  (group === `linux`
    ? (face.os2XHeight ?? face.outlineXHeight)
    : face.outlineXHeight) + (face.synthetic ? face.unitsPerEm / 64 : 0)

/** size-adjust that gives `candidate` the source's x-height in `group`'s browsers. */
export function fallbackScale(
  source: FallbackSource,
  candidate: FallbackCandidate,
  group: FallbackGroup
) {
  return (
    xHeight(source, group) /
    source.unitsPerEm /
    (xHeight(candidate, group) / candidate.unitsPerEm)
  )
}

/** Mean per-glyph advance error at that scale, relative to the source's advances. */
export function advanceError(
  source: FallbackSource,
  candidate: FallbackCandidate,
  scale: number
) {
  let error = 0,
    total = 0
  for (const [i, n] of frequency.entries()) {
    if (!n || !source.advances[i] || !candidate.advances[i]) continue
    const web = source.advances[i] / source.unitsPerEm
    const local = (candidate.advances[i] / candidate.unitsPerEm) * scale
    error += n * Math.abs(local - web)
    total += n * web
  }
  return total ? error / total : Infinity
}

/** Nearest candidate weight: regular below 600, bold from 600. */
const weightClass = (weight: number) => (weight >= 600 ? 700 : 400)

/** The best candidate of `group` for one source, or undefined when none fits the class. */
export function chooseFallback(
  source: FallbackSource,
  generic: FallbackClass,
  group: FallbackGroup,
  candidates: readonly FallbackCandidate[] = fallbackCandidates
) {
  let best:
    | { candidate: FallbackCandidate; scale: number; error: number }
    | undefined
  for (const candidate of candidates) {
    if (
      candidate.group !== group ||
      candidate.generic !== generic ||
      candidate.weight !== weightClass(source.weight)
    )
      continue
    const scale = fallbackScale(source, candidate, group)
    const error = advanceError(source, candidate, scale)
    if (!best || error < best.error) best = { candidate, scale, error }
  }
  return best
}

const percent = (value: number) => `${(value * 100).toFixed(4)}%`

/**
 * Fallback families for `alias`: one per OS group, each with one face per
 * source weight. `families` are in stack order, to follow `alias`.
 */
export function fallbackFaces(
  alias: string,
  generic: FallbackClass,
  sources: readonly FallbackSource[],
  candidates: readonly FallbackCandidate[] = fallbackCandidates
): { css: string; families: string[] } {
  const rules: string[] = []
  const families: string[] = []
  for (const group of fallbackGroups) {
    const name = `${alias} fallback ${group}`
    let any = false
    for (const source of sources) {
      if (source.synthetic && group !== `apple-microsoft`) continue
      const chosen = chooseFallback(source, generic, group, candidates)
      if (!chosen) continue
      any = true
      const { candidate, scale } = chosen
      const em = (units: number) => units / source.unitsPerEm / scale
      rules.push(
        `@font-face{font-family:${JSON.stringify(name)};src:${candidate.local
          .map((l) => `local(${JSON.stringify(l)})`)
          .join(
            `,`
          )};font-weight:${source.weight};font-style:normal;size-adjust:${percent(
          scale
        )};ascent-override:${percent(em(source.ascent))};descent-override:${percent(
          em(source.descent)
        )};line-gap-override:${percent(em(source.lineGap))}}`
      )
    }
    if (any) families.push(name)
  }
  return { css: rules.join(`\n`), families }
}
