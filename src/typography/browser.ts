import type { InterReference } from "./typography"

export interface ReferenceMeasurement {
  status: `ready` | `unverified`
  reference: InterReference
  missingSizes: number[]
  reason?: string
}

/** Measure ordinary, loaded Inter. No trimming or normalization enters the probe. */
export async function measureInterReference(
  sizes: readonly number[],
  { family = `Inter` }: { family?: string } = {}
): Promise<ReferenceMeasurement> {
  const lineHeights: Record<string, number> = {},
    missingSizes = [...new Set(sizes)]
  const reference: InterReference = {
    family,
    context: `${navigator.userAgent}; dpr=${devicePixelRatio}; regular 400; line-height:normal`,
    lineHeights,
  }
  const sample = `Hg`
  const loaded = await document.fonts.load(
    `400 16px ${JSON.stringify(family)}`,
    sample
  )
  if (!loaded.length)
    return {
      status: `unverified`,
      reference,
      missingSizes,
      reason: `The reference font did not load`,
    }
  await document.fonts.ready
  const probe = document.createElement(`div`)
  probe.style.cssText = `all:initial;position:fixed;left:-20000px;top:0;visibility:hidden;display:block;width:max-content;white-space:pre;font-style:normal;font-weight:400;font-stretch:normal;font-variation-settings:normal;font-feature-settings:normal;font-optical-sizing:none;font-size-adjust:none;line-height:normal;text-box:normal;letter-spacing:normal;word-spacing:normal;padding:0;margin:0;border:0;writing-mode:horizontal-tb;contain:layout style paint;`
  probe.style.fontFamily = JSON.stringify(family)
  probe.textContent = `${sample}\n${sample}`
  document.body.append(probe)
  try {
    for (const size of missingSizes) {
      probe.style.fontSize = `${size}px`
      lineHeights[String(size)] = probe.getBoundingClientRect().height / 2
    }
  } finally {
    probe.remove()
  }
  return { status: `ready`, reference, missingSizes: [] }
}

/**
 * Whether this engine applies `@scope` (Firefox before 146 does not). It has
 * no `@supports` test, so parse one rule: an engine without `@scope` drops it.
 * Load `legacyStylesheet(css)` instead of the scoped CSS when this is false.
 */
export function supportsCSSScope(): boolean {
  const style = document.createElement(`style`)
  style.textContent = `@scope (.type-scope-probe) { :scope { color: red } }`
  document.head.append(style)
  try {
    return (style.sheet?.cssRules.length ?? 0) > 0
  } finally {
    style.remove()
  }
}

export function typographySupport() {
  return {
    scope: supportsCSSScope(),
    capHeight: CSS.supports(`font-size-adjust`, `cap-height 1`),
    textBox: CSS.supports(`text-box`, `trim-both ex alphabetic`),
    fontMetrics:
      `ascentOverride` in FontFace.prototype &&
      `descentOverride` in FontFace.prototype &&
      `lineGapOverride` in FontFace.prototype,
  }
}

export interface FontFaceStatus {
  /** The authored family name, not the rendered alias. */
  family: string
  weight: string
  style: string
  status: `unloaded` | `loading` | `loaded` | `failed`
}
const rank = { unloaded: 0, loaded: 1, loading: 2, failed: 3 } as const

/**
 * The load state of every face a theme renders, by authored family. A face
 * that failed (a 404, a bad file) reports `failed`; local fallback faces are
 * not listed. Reads `document.fonts`, so call it after the stylesheet exists.
 *
 * ```ts
 * fontStatus(theme) // → [{ family: `Inter`, weight: `400`, style: `normal`, status: `failed` }, …]
 * ```
 */
export function fontStatus(theme: {
  renderedFamilies(role?: `body` | `heading` | `code`): readonly {
    family: string
    rendered: readonly string[]
    fallbacks?: readonly string[]
  }[]
}): FontFaceStatus[] {
  const authored = new Map<string, string>()
  for (const role of [`body`, `heading`, `code`] as const)
    for (const { family, rendered } of theme.renderedFamilies(role))
      for (const name of rendered) authored.set(name, family)
  const out = new Map<string, FontFaceStatus>()
  for (const face of document.fonts) {
    const family = authored.get(face.family.replace(/^["']|["']$/g, ``))
    if (!family) continue
    const status = face.status === `error` ? `failed` : face.status
    const key = `${family}\u0000${face.weight}\u0000${face.style}`
    const previous = out.get(key)
    if (!previous || rank[status] > rank[previous.status])
      out.set(key, { family, weight: face.weight, style: face.style, status })
  }
  return [...out.values()]
}

/**
 * Load every web face a theme renders, at 400 and 700 in both styles, and
 * report their status. Its local fallback faces are started first: Firefox
 * does not load a local() fallback face while the web face it stands in for
 * is loading, so without this it shows the generic family instead (measured
 * 2026-12-02 on macOS and Linux). Fallback faces whose font is not installed
 * fail by design and are ignored; `document.fonts.load()` of a whole stack
 * rejects for them.
 *
 * ```ts
 * await loadFonts(theme) // → fontStatus(theme) once every load has settled
 * ```
 */
export async function loadFonts(
  theme: Parameters<typeof fontStatus>[0],
  weights: readonly number[] = [400, 700]
): Promise<FontFaceStatus[]> {
  const local = loadFallbackFonts(theme, weights)
  const names = new Set<string>()
  for (const role of [`body`, `heading`, `code`] as const)
    for (const { rendered } of theme.renderedFamilies(role))
      for (const name of rendered) names.add(name)
  await Promise.allSettled([local, ...loadFamilies(names, weights)])
  return fontStatus(theme)
}

/**
 * Start a theme's local fallback faces and settle once each has loaded or
 * failed (a face whose font this OS lacks fails by design). loadFonts calls
 * it; on its own it is quick, since local faces read installed fonts.
 */
export async function loadFallbackFonts(
  theme: Parameters<typeof fontStatus>[0],
  weights: readonly number[] = [400, 700]
): Promise<void> {
  const names = new Set<string>()
  for (const role of [`body`, `heading`, `code`] as const)
    for (const { fallbacks = [] } of theme.renderedFamilies(role))
      for (const name of fallbacks) names.add(name)
  await Promise.allSettled(loadFamilies(names, weights))
  if (names.size) rematchFonts()
}

/**
 * Make the browser match fonts again, so text laid out before a local
 * fallback face loaded picks it up now. Firefox applies a local() face that
 * finishes loading while the web face it stands in for is downloading only
 * at that web face's font-display timer (for swap, 100 ms after its download
 * starts; Firefox 159, measured 2026-12-09), so until then the text stays in
 * the generic family. Changing the font set makes it re-match at once.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-10: after the local
 * fallbacks load, loadFonts() adds and deletes a placeholder FontFace so
 * Firefox re-matches and applies the sized fallback before the web face's
 * swap timer.
 *
 * Every engine runs it: no feature tells Firefox's timing apart, and in
 * Chromium and WebKit it only re-matches what already matched. The
 * placeholder is never loaded and is removed at once, so no loading events
 * fire and `document.fonts.status`, `size` and `ready` stay as they were
 * (checked in Chromium 151, Firefox 159 and WebKit 26.5); calling it again
 * does the same.
 */
function rematchFonts() {
  try {
    const placeholder = new FontFace(
      `typography rematch`,
      `local("typography rematch")`
    )
    document.fonts.add(placeholder)
    document.fonts.delete(placeholder)
  } catch {
    // No FontFace constructor or font set: nothing to re-match.
  }
}

const loadFamilies = (names: Set<string>, weights: readonly number[]) =>
  [...names].flatMap((name) =>
    weights.flatMap((weight) =>
      [`normal`, `italic`].map((style) =>
        document.fonts.load(`${style} ${weight} 16px ${JSON.stringify(name)}`)
      )
    )
  )

export { normalizeControlInputs, observeControlInputs } from "./native-inputs"
