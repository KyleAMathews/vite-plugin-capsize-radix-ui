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

export { normalizeControlInputs, observeControlInputs } from "./native-inputs"
