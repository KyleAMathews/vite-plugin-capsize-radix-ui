/**
 * Local fallback faces that hold layout still while web faces load.
 *
 * ```ts
 * fallbackFaces(`Inter`, `sans-serif`, [{ weight: 400, ...measured }])
 * // → { css: `@font-face{font-family:"Inter fallback";src:local("Roboto")…}…@font-face{font-family:"Inter fallback";src:local("Arial")…}`,
 * //     families: [`Inter fallback`] }
 * ```
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-01: font loading is
 * an optimization problem. Vertical movement first: blocks trim to x-height,
 * so size-adjust matches the web face's x-height as the browsers of each
 * font's OS read it, and the ascent/descent/line-gap overrides reproduce the
 * metrics the alias uses. Then the mean per-glyph advance error ranks the
 * fonts. Decisions of 2026-12-02: candidates keep the author's generic class;
 * the local fonts are a well-tested stack (Fontaine's category defaults, plus
 * Android's system fonts); each gets its own exact face under one family name,
 * written least preferred first (Fontaine's structure), so every OS uses its
 * best installed font.
 *
 * A face whose font is not installed fails, so `document.fonts.load()` of a
 * stack naming this family rejects in Chromium and Firefox. `loadFonts(theme)`
 * (typography/browser) loads a theme's web faces without its fallbacks.
 */
import { fallbackCandidates, fallbackCharacters } from "./fallback-metrics"

export type FallbackClass = `sans-serif` | `serif` | `monospace`
/** A local font a fallback face can name, with the metrics to size it exactly. */
export interface FallbackCandidate {
  /** Family name, as the fallback stacks spell it. */
  family: string
  generic: FallbackClass
  weight: number
  /** local() names: full name, then PostScript name. */
  local: readonly string[]
  unitsPerEm: number
  /**
   * How the browsers of the OS that installs this font read `ex`: `outline`
   * (macOS Chrome: the `x` outline; the Apple and Microsoft core fonts) or
   * `os2` (Linux Chrome: OS/2 sxHeight; assumed for Windows and Android).
   */
  reading: `outline` | `os2`
  /** x-height in that reading, font units. */
  xHeight: number
  ascent: number
  descent: number
  lineGap: number
  /** Advance of each of `fallbackCharacters`, or null (Capsize metrics only). */
  advances: readonly number[] | null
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
   * face. In the `outline` reading (macOS Chromium), synthetic bold adds
   * 1/64 em to the x-height (scaled by size-adjust, measured 2026-12-02);
   * Firefox and WebKit keep it (see syntheticXHeightKept), and the `os2`
   * reading (Linux Chromium) is the OS/2 sxHeight, which it leaves (Chrome
   * 156 on Linux, 2026-12-09: 0.510 em at 400 and 700 for Instrument
   * Serif). The unconditional faces are sized for Chromium, and an
   * `@supports` block resizes them for Firefox and WebKit.
   */
  synthetic?: boolean
}

/**
 * The local() sources of each class, in order: Fontaine's default category
 * fallbacks (unjs/fontaine 1.1.0, MIT), the stacks Nuxt Fonts ships for
 * metric-adjusted fallbacks, then Android's system fonts where Fontaine's
 * lists have none (Roboto, Droid Sans Mono; Android's serif is Noto Serif),
 * and the Ubuntu and GNOME UI fonts (Ubuntu, Cantarell; decision 2026-12-03),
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
    `Ubuntu`,
    `Cantarell`,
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

/** The web face's x-height in a reading; synthetic bold adds 1/64 em to the outline reading in Chromium. */
const sourceXHeight = (source: FallbackSource, reading: `outline` | `os2`) =>
  reading === `outline`
    ? source.outlineXHeight + (source.synthetic ? source.unitsPerEm / 64 : 0)
    : (source.os2XHeight ?? source.outlineXHeight)

/** size-adjust that gives `candidate` the source's x-height where it is installed. */
export function fallbackScale(
  source: FallbackSource,
  candidate: FallbackCandidate
) {
  return (
    sourceXHeight(source, candidate.reading) /
    source.unitsPerEm /
    (candidate.xHeight / candidate.unitsPerEm)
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
    const advance = candidate.advances?.[i]
    if (!n || !source.advances[i] || !advance) continue
    const web = source.advances[i] / source.unitsPerEm
    const local = (advance / candidate.unitsPerEm) * scale
    error += n * Math.abs(local - web)
    total += n * web
  }
  return total ? error / total : Infinity
}

/** Nearest candidate weight: regular below 600, bold from 600. */
const weightClass = (weight: number) => (weight >= 600 ? 700 : 400)

/**
 * The stack's members for one source, most preferred first: measured members
 * by advance error, then Capsize-only members in stack order, then members
 * without metrics (named for coverage, not sized).
 */
export function rankFallbacks(
  source: FallbackSource,
  generic: FallbackClass,
  candidates: readonly FallbackCandidate[] = fallbackCandidates
) {
  const sized: {
    candidate: FallbackCandidate
    scale: number
    error: number
  }[] = []
  const unsized: string[] = []
  for (const [order, family] of fallbackStacks[generic].entries()) {
    const candidate = candidates.find(
      (c) =>
        c.family === family &&
        c.generic === generic &&
        c.weight === weightClass(source.weight)
    )
    if (!candidate) {
      unsized.push(family)
      continue
    }
    const scale = fallbackScale(source, candidate)
    sized.push({
      candidate,
      scale,
      error: candidate.advances
        ? advanceError(source, candidate, scale)
        : Infinity + order,
    })
  }
  // Liberation ranks first: it is installed only on Linux, where WebKit
  // resolves local("Arial"), "Times New Roman" and "Courier New" to it
  // through fontconfig aliases (measured 2026-12-02), so a more preferred
  // core-font face would render Liberation with the core font's sizing.
  const linuxOnly = (c: FallbackCandidate) => c.family.startsWith(`Liberation `)
  sized.sort(
    (a, b) =>
      Number(linuxOnly(b.candidate)) - Number(linuxOnly(a.candidate)) ||
      (a.error === b.error
        ? fallbackStacks[generic].indexOf(a.candidate.family) -
          fallbackStacks[generic].indexOf(b.candidate.family)
        : a.error - b.error)
  )
  return { sized, unsized }
}

const percent = (value: number) => `${(value * 100).toFixed(4)}%`
const source = (names: readonly string[]) =>
  names.map((l) => `local(${JSON.stringify(l)})`).join(`,`)

/**
 * Engines whose synthetic bold keeps the face's x-height: Firefox and WebKit.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-09: synthetic-bold
 * fallback faces are sized per engine; Firefox and WebKit receive an
 * @supports-conditional face without Chromium's synthetic x-height rounding.
 * Measured 2026-12-09 on macOS at 1000px, Instrument Serif 400 drawn at 700:
 * 1ex is 0.525625 em in Chromium 151 and Chrome 158, 0.510 em in Firefox 159
 * and WebKit 26.5 (0.510 at 400 in all). The conditions are vendor-specific,
 * so no Chromium matches them: `-moz-orient` and `-moz-appearance` match
 * Firefox 159 only, `font: -apple-system-body` WebKit 26.5 only (Chromium
 * 151, Chrome 158 match none). Windows Chromium also keeps the x-height but
 * cannot be told apart in CSS (the recorded 2026-12-04 exception).
 */
export const syntheticXHeightKept = `(-moz-orient:inline) or (-moz-appearance:none) or (font:-apple-system-body)`

/**
 * The fallback family for `alias`: for each source weight, one face per stack
 * member under the same family name, each sized exactly for its own font.
 * Faces are written least preferred first: browsers use the last-defined
 * face that loads, so each OS gets its best installed member (Fontaine's
 * structure). A synthetic weight's faces are written again inside
 * `@supports syntheticXHeightKept`, whole and in the same order, sized for
 * the kept x-height: being later, they win in the engines that match.
 */
export function fallbackFaces(
  alias: string,
  generic: FallbackClass,
  sources: readonly FallbackSource[],
  candidates: readonly FallbackCandidate[] = fallbackCandidates
): { css: string; families: string[] } {
  const name = `${alias} fallback`
  const faces = (s: FallbackSource) => {
    const { sized, unsized } = rankFallbacks(s, generic, candidates)
    const bold = weightClass(s.weight) === 700
    const out: string[] = unsized.map(
      (family) =>
        `@font-face{font-family:${JSON.stringify(name)};src:${source(
          localNames(family, bold)
        )};font-weight:${s.weight};font-style:normal}`
    )
    for (const { candidate, scale } of [...sized].reverse()) {
      const em = (units: number) => units / s.unitsPerEm / scale
      out.push(
        `@font-face{font-family:${JSON.stringify(name)};src:${source([
          ...new Set([
            ...candidate.local,
            ...localNames(candidate.family, bold),
          ]),
        ])};font-weight:${s.weight};font-style:normal;size-adjust:${percent(
          scale
        )};ascent-override:${percent(em(s.ascent))};descent-override:${percent(
          em(s.descent)
        )};line-gap-override:${percent(em(s.lineGap))}}`
      )
    }
    return out
  }
  const rules = sources.flatMap(faces)
  const kept = sources
    .filter((s) => s.synthetic)
    .flatMap((s) => faces({ ...s, synthetic: false }))
  if (kept.length)
    rules.push(`@supports ${syntheticXHeightKept}{\n${kept.join(`\n`)}\n}`)
  return { css: rules.join(`\n`), families: rules.length ? [name] : [] }
}

/** Inter as the library pins it, every weight: what system faces are sized to. */
const interSource = (weight: number): FallbackSource => ({
  weight,
  unitsPerEm: 2048,
  outlineXHeight: 1118,
  os2XHeight: 1118,
  ascent: 1984,
  descent: 494,
  lineGap: 0,
  advances: [],
})

/** The family of the system stack's exact faces. */
export const systemFaceFamily = `Typography system`
/** The system stack's measured members, least preferred first (stack order reversed). */
const systemMembers = [
  `Arial`,
  `Liberation Sans`,
  `Helvetica Neue`,
  `Cantarell`,
  `Ubuntu`,
  `Noto Sans`,
  `Roboto`,
  `Segoe UI`,
]
/** local() names of a family's italic cuts (italics are assumed to share its metrics). */
const italicNames = (family: string, bold: boolean) => {
  const flat = family.replace(/\s+/g, ``)
  const style = bold ? `BoldItalic` : `Italic`
  return [
    `${family} ${bold ? `Bold Italic` : `Italic`}`,
    `${flat}-${style}`,
    ...(family === `Arial` ? [`Arial-${style}MT`] : []),
  ]
}

/**
 * One exact face per installed system-stack font, sized to Inter: size-adjust
 * gives it Inter's x-height as its OS's browsers read it, and the overrides
 * give it Inter's ascent, descent and line gap. size-adjust is exact in every
 * engine (font-size-adjust is not in Firefox, which rounds the adjusted size
 * to a whole pixel; measured 2026-12-03). Regular serves weights 1–549, bold
 * 550–1000; italics name the italic cuts with the upright metrics.
 */
export function systemFaces(
  candidates: readonly FallbackCandidate[] = fallbackCandidates
): string {
  const rules: string[] = []
  for (const [range, weight] of [
    [`1 549`, 400],
    [`550 1000`, 700],
  ] as const)
    for (const style of [`normal`, `italic`] as const)
      for (const family of systemMembers) {
        const candidate = candidates.find(
          (c) =>
            c.family === family &&
            c.weight === weight &&
            c.generic === `sans-serif`
        )
        if (!candidate) continue
        const s = interSource(weight)
        const scale = fallbackScale(s, candidate)
        const em = (units: number) => units / s.unitsPerEm / scale
        const bold = weight === 700
        const names =
          style === `normal`
            ? [...candidate.local, ...localNames(family, bold)]
            : italicNames(family, bold)
        rules.push(
          `@font-face{font-family:${JSON.stringify(systemFaceFamily)};src:${source(
            [...new Set(names)]
          )};font-weight:${range};font-style:${style};size-adjust:${percent(
            scale
          )};ascent-override:${percent(em(s.ascent))};descent-override:${percent(
            em(s.descent)
          )};line-gap-override:${percent(em(s.lineGap))}}`
        )
      }
  return rules.join(`\n`)
}
