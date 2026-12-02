/**
 * Local fallback faces that hold layout still while web faces load.
 *
 * ```ts
 * fallbackFaces(`Inter`, `sans-serif`, [{ weight: 400, ...measured }])
 * // → { css: `@font-face{font-family:"Inter fallback";src:local("Arial"),…,local("Liberation Sans");…}`,
 * //     families: [`Inter fallback`] }
 * ```
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-01: font loading is
 * an optimization problem. Vertical movement first: blocks trim to x-height,
 * so size-adjust matches the web face's x-height, and the ascent/descent/
 * line-gap overrides reproduce the metrics the alias uses. Then the mean
 * per-glyph advance error picks the exact member. Decisions of 2026-12-02:
 * candidates keep the author's generic class, and one face per family lists a
 * well-tested fallback stack as its local() sources, so the face loads
 * wherever any of them is installed. (A face with no installed source fails,
 * and `document.fonts.load()` rejects for any stack that names it.)
 *
 * The overrides are exact for the first source, a core font macOS and
 * Windows both ship, read as macOS Chrome reads `ex` (the `x` outline).
 * Elsewhere (Linux: Noto, then Liberation) the browser uses a later source
 * with the same overrides: close, not exact.
 */
import { fallbackCandidates, fallbackCharacters } from "./fallback-metrics"

export type FallbackClass = `sans-serif` | `serif` | `monospace`
/** A measured exact member: a core font of macOS and Windows. */
export interface FallbackCandidate {
  group: `apple-microsoft`
  generic: FallbackClass
  /** Family name, as the fallback stacks spell it. */
  family: string
  weight: number
  /** local() names: full name, then PostScript name. */
  local: readonly string[]
  unitsPerEm: number
  /** The `x` outline's top: macOS Chrome's `ex`. */
  outlineXHeight: number
  /** OS/2 sxHeight, when the font has one. */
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
   */
  synthetic?: boolean
}

/**
 * The local() sources of each class, in order: Fontaine's default category
 * fallbacks (unjs/fontaine 1.1.0, MIT), the stacks Nuxt Fonts ships for
 * metric-adjusted fallbacks, then Android's system fonts where Fontaine's
 * lists have none (Roboto, Droid Sans Mono; Android's serif is Noto Serif),
 * so the face has an installed source on Android too. iOS ships the first
 * sources (Arial, Helvetica Neue, Times New Roman, Georgia, Courier New).
 */
export const fallbackStacks: Record<FallbackClass, readonly string[]> = {
  "sans-serif": [
    `Segoe UI`,
    `Helvetica Neue`,
    `Arial`,
    `Noto Sans`,
    `Liberation Sans`,
    `Roboto`,
  ],
  serif: [`Times New Roman`, `Georgia`, `Noto Serif`, `Liberation Serif`],
  monospace: [
    `Courier New`,
    `Roboto Mono`,
    `Noto Sans Mono`,
    `Liberation Mono`,
    `Droid Sans Mono`,
  ],
}

/** local() names for a family at a weight, as Fontaine writes them. */
const localNames = (family: string, bold: boolean) => {
  const style = bold ? `Bold` : `Regular`
  return [
    ...(bold ? [] : [family]),
    `${family} ${style}`,
    `${family.replace(/\s+/g, ``)}-${style}`,
  ]
}

/** Character weights for the advance error: English prose frequencies. */
const prose = `The quick brown fox jumps over the lazy dog. Typography sets the rhythm of reading: line length, spacing and the shapes of letters all matter, and readers notice when a page shifts while it loads. Numbers like 2026, 48 and 3.5% appear too, with (parentheses), "quotes" and hyphen-ated words.`
const frequency = [...fallbackCharacters].map(
  (c) => [...prose].filter((p) => p === c).length
)

const xHeight = (face: {
  outlineXHeight: number
  unitsPerEm: number
  synthetic?: boolean
}) => face.outlineXHeight + (face.synthetic ? face.unitsPerEm / 64 : 0)

/** size-adjust that gives `candidate` the source's x-height in macOS Chrome. */
export function fallbackScale(
  source: FallbackSource,
  candidate: FallbackCandidate
) {
  return (
    xHeight(source) /
    source.unitsPerEm /
    (xHeight(candidate) / candidate.unitsPerEm)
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

/** The stack member with the least advance error for one source. */
export function chooseFallback(
  source: FallbackSource,
  generic: FallbackClass,
  candidates: readonly FallbackCandidate[] = fallbackCandidates
) {
  let best:
    | { candidate: FallbackCandidate; scale: number; error: number }
    | undefined
  for (const candidate of candidates) {
    if (
      candidate.generic !== generic ||
      !fallbackStacks[generic].includes(candidate.family) ||
      candidate.weight !== weightClass(source.weight)
    )
      continue
    const scale = fallbackScale(source, candidate)
    const error = advanceError(source, candidate, scale)
    if (!best || error < best.error) best = { candidate, scale, error }
  }
  return best
}

const percent = (value: number) => `${(value * 100).toFixed(4)}%`

/**
 * The fallback family for `alias`: one face per source weight. Its local()
 * sources are the exact member, then the rest of the class's stack.
 */
export function fallbackFaces(
  alias: string,
  generic: FallbackClass,
  sources: readonly FallbackSource[],
  candidates: readonly FallbackCandidate[] = fallbackCandidates
): { css: string; families: string[] } {
  const name = `${alias} fallback`
  const rules: string[] = []
  for (const source of sources) {
    const chosen = chooseFallback(source, generic, candidates)
    if (!chosen) continue
    const { candidate, scale } = chosen
    const bold = weightClass(source.weight) === 700
    const locals = [
      ...new Set([
        ...candidate.local,
        ...localNames(candidate.family, bold),
        ...fallbackStacks[generic]
          .filter((f) => f !== candidate.family)
          .flatMap((f) => localNames(f, bold)),
      ]),
    ]
    const em = (units: number) => units / source.unitsPerEm / scale
    rules.push(
      `@font-face{font-family:${JSON.stringify(name)};src:${locals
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
  return { css: rules.join(`\n`), families: rules.length ? [name] : [] }
}
