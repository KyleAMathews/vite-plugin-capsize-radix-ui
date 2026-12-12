import { withMeasurementProbe } from "./measurement-probes"
export interface SourceTextAnchor {
  family: string
  weight: number
  style: string
  capHeight: number
  unitsPerEm: number
  advances: Record<string, number>
  trackedAdvances: Record<string, number>
  unkernedAdvances: Record<string, number>
  trackedUnkernedAdvances: Record<string, number>
  trackedKeepCaltAdvances: Record<string, number>
  trackedKeepCaltUnkernedAdvances: Record<string, number>
  xHeight: number
  resource: string
}

/**
 * The source-shaping table a run's width follows. Under nonzero tracking Blink
 * suppresses liga, clig and calt (trackedAdvances). Gecko suppresses only the
 * optional ligatures and keeps calt (gfxFont.cpp disableOptionalLigatures,
 * mozilla-firefox/firefox@9a2dc53c369c gfx/thebes/gfxFont.cpp#L672-L677, Firefox 159.0). WebKit 26.5 keeps calt as well:
 * Work Sans "Ågypqj" at 11.5px with .02875em tracking is 39.106px wide, its
 * untracked width plus six spacings, and only font-variant-ligatures: none
 * widens it (measured 2026-12-11). Kerning follows font-kerning in each.
 */
export type AdvancePolicy =
  | `advances`
  | `unkernedAdvances`
  | `trackedAdvances`
  | `trackedUnkernedAdvances`
  | `trackedKeepCaltAdvances`
  | `trackedKeepCaltUnkernedAdvances`
export const advancePolicyFor = (
  tracking: number,
  kerning: string,
  engine: string
): AdvancePolicy =>
  tracking === 0
    ? kerning === `none`
      ? `unkernedAdvances`
      : `advances`
    : engine === `chromium`
      ? kerning === `none`
        ? `trackedUnkernedAdvances`
        : `trackedAdvances`
      : kerning === `none`
        ? `trackedKeepCaltUnkernedAdvances`
        : `trackedKeepCaltAdvances`

// Original-size whole-run advances use source shaping, not cap/ex units or a
// magnified probe. Advance and rendered run must share tracking/kerning policy.
// Specimens isolate complete shaped runs: selecting part of a
// same-face shaping context can include kerning across the Range boundary.
// Native editors have no DOM text run: their sidecar observes
// the computed style, and never certifies anonymous editor paint or baselines.
export function observeSourceText(
  node: Element,
  anchors: readonly SourceTextAnchor[]
) {
  const owner = getComputedStyle(node)
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT)
  let run: Text | null = null
  while (walker.nextNode()) {
    const candidate = walker.currentNode as Text
    if (candidate.data.trim()) {
      run = candidate
      break
    }
  }
  const s = run?.parentElement ? getComputedStyle(run.parentElement) : owner,
    family = s.fontFamily.split(`,`)[0].replaceAll(`"`, ``).trim(),
    weight = Number(s.fontWeight)
  const face = anchors.find(
    (a) =>
      a.family.toLowerCase() === family.toLowerCase() &&
      a.weight === weight &&
      a.style === s.fontStyle
  )
  let sample = run?.data ?? `Hgyp`
  if (s.textTransform === `uppercase`) sample = sample.toUpperCase()
  if (s.textTransform === `lowercase`) sample = sample.toLowerCase()
  const probeWidth = (ordinary: boolean) =>
    withMeasurementProbe(`source-width`, (probe) => {
      probe.style.cssText = `all:initial;position:absolute;visibility:hidden;white-space:pre;display:inline-block;`
      for (const property of [
        `font-family`,
        `font-size`,
        `font-weight`,
        `font-style`,
        `font-size-adjust`,
        `font-stretch`,
        `font-kerning`,
        `font-variant-ligatures`,
        `font-feature-settings`,
        `font-variation-settings`,
        `font-optical-sizing`,
        `letter-spacing`,
        `word-spacing`,
        `text-transform`,
        `text-rendering`,
      ])
        probe.style.setProperty(property, s.getPropertyValue(property))
      if (ordinary) probe.style.fontSizeAdjust = `none`
      probe.textContent = run?.data ?? `Hgyp`
      const range = document.createRange()
      range.selectNodeContents(probe)
      return range.getBoundingClientRect().width
    })
  const width = run
    ? (() => {
        const range = document.createRange()
        range.selectNodeContents(run)
        return range.getBoundingClientRect().width
      })()
    : probeWidth(false)
  const ordinaryWidth = probeWidth(true)
  const tracking =
    s.letterSpacing === `normal` ? 0 : parseFloat(s.letterSpacing)
  const context = {
    tracking,
    kerning: s.fontKerning,
    features: s.fontFeatureSettings,
    ligatures: s.fontVariantLigatures,
    variations: s.fontVariationSettings,
    stretch: s.fontStretch,
    wordSpacing: s.wordSpacing,
    textRendering: s.textRendering,
  }
  // The driver names the engine that renders the page (__shapingEngine).
  const advancePolicy = advancePolicyFor(
    tracking,
    s.fontKerning,
    (window as { __shapingEngine?: string }).__shapingEngine ?? `chromium`
  )
  const supportedContext =
    Number.isFinite(tracking) &&
    [`auto`, `normal`, `none`].includes(context.kerning) &&
    context.features === `normal` &&
    // Core prose explicitly enables the default common/contextual features.
    // With ordinary text rendering this has the same source profile as normal;
    // Blink still suppresses liga/clig/calt when tracking is nonzero.
    [`normal`, `common-ligatures contextual`].includes(context.ligatures) &&
    [`auto`, `optimizelegibility`, `geometricprecision`].includes(
      context.textRendering.toLowerCase()
    ) &&
    context.variations === `normal` &&
    [`normal`, `100%`].includes(context.stretch) &&
    [`normal`, `0px`].includes(context.wordSpacing)
  let measurement: {
    status: `ready` | `unverified` | `failed`
    resource: string | null
    lowercase: number | null
    physicalSize?: number
    origin?: `text-run` | `style-probe`
    text?: string
    advance?: number
    advancePolicy?: string
    reason?: string
  } = { status: `unverified`, resource: null, lowercase: null }
  if (face) {
    const advance = face[advancePolicy]?.[sample]
    const origin = run ? (`text-run` as const) : (`style-probe` as const)
    const physicalSize =
      supportedContext && Number.isFinite(advance) && advance > 0
        ? ((width - [...sample].length * tracking) * face.unitsPerEm) / advance
        : NaN
    measurement = {
      status:
        Number.isFinite(physicalSize) && physicalSize > 0 ? `ready` : `failed`,
      resource: face.resource,
      lowercase: Number.isFinite(physicalSize)
        ? (physicalSize * face.xHeight) / face.unitsPerEm
        : null,
      physicalSize,
      origin,
      text: sample,
      advance,
      advancePolicy,
      ...(!supportedContext
        ? { reason: `Unsupported source shaping context` }
        : {}),
    }
  }
  return {
    size: parseFloat(owner.fontSize),
    line: parseFloat(owner.lineHeight),
    family: owner.fontFamily.split(`,`)[0].replaceAll(`"`, ``).trim(),
    weight: Number(owner.fontWeight),
    color: owner.color,
    measurement: {
      ...measurement,
      family,
      weight,
      style: s.fontStyle,
      width,
      ordinaryWidth,
      context,
    },
  }
}
