// Test-only sidecars. A synchronous collection reuses each connected probe so
// reads do not repeatedly invalidate the body's child list. No measurement is
// cached; every call resets the node's complete style before reading it.
let collecting: Map<string, HTMLSpanElement> | undefined

export function withMeasurementProbes<T>(read: () => T): T {
  if (collecting) return read()
  const probes = new Map<string, HTMLSpanElement>()
  collecting = probes
  try {
    return read()
  } finally {
    collecting = undefined
    for (const probe of probes.values()) probe.remove()
  }
}

/**
 * Baseline, in client coordinates, of an empty inline marker that inherits its
 * line's font and line height. A zero-size box at the baseline would change the
 * line it measures: under tight leading the baseline can fall below the strut
 * (a face whose descent is smaller than its negative half-leading), and the
 * box then grows the line box (Oswald and Literata at line-height .8: +.97px
 * per two lines in Chromium, +1.5px in Firefox, measured 2026-12-11). An empty
 * inline with the line's own font and line height has the strut's box, so it
 * changes nothing. Its client rect is the font's content area, whose top is the
 * baseline less the ascent this engine lays the face out with; the ascent is
 * read on a scratch line with normal line height, which contains the baseline.
 */
export function inlineBaseline(marker: Element): number {
  const s = getComputedStyle(marker)
  const ascent = withMeasurementProbe(`inline-ascent`, (probe) => {
    probe.style.cssText = `position:absolute;visibility:hidden;left:0;top:0;white-space:nowrap;line-height:normal`
    Object.assign(probe.style, {
      fontFamily: s.fontFamily,
      fontSize: s.fontSize,
      fontWeight: s.fontWeight,
      fontStyle: s.fontStyle,
      fontStretch: s.fontStretch,
      fontSizeAdjust: s.fontSizeAdjust,
      fontVariationSettings: s.fontVariationSettings,
      fontOpticalSizing: s.fontOpticalSizing,
    })
    const inline = document.createElement(`span`),
      base = document.createElement(`span`)
    base.style.cssText = `display:inline-block;width:0;height:0;vertical-align:baseline`
    probe.replaceChildren(inline, base)
    return base.getBoundingClientRect().top - inline.getBoundingClientRect().top
  })
  return marker.getBoundingClientRect().top + ascent
}

export function withMeasurementProbe<T>(
  kind: string,
  read: (probe: HTMLSpanElement) => T
): T {
  if (!collecting)
    return withMeasurementProbes(() => withMeasurementProbe(kind, read))
  let probe = collecting.get(kind)
  if (!probe) {
    probe = document.createElement(`span`)
    probe.style.cssText = `position:absolute;visibility:hidden`
    document.body.append(probe)
    collecting.set(kind, probe)
  }
  return read(probe)
}
