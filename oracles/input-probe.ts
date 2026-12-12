/**
 * How the oracles' measurement probes hold an input's height: the method the
 * input-height premise validates (input-height-premise.oracle.test.ts).
 * Shared by native-input's and input-line-box's fixtures; the premise runs
 * this same function in its page.
 */
/**
 * Hold a measurement probe at an input's border-box height the way the input
 * holds its own. Chromium replaces an input's line-height with normal when
 * its height property is a fixed length taller than the line-height
 * (Blink TextControlInnerEditorElement; WebKit RenderTextControlSingleLine
 * the same), so a probe given a fixed height where the
 * input's height is auto measures a different baseline: half a CSS pixel off
 * for the library's line-box editors. A fixed height is copied only when the
 * input's own height is a fixed length, which the probe tests on the input.
 */
export function holdHeight(
  probe: HTMLElement,
  input: HTMLElement,
  height: number
) {
  // Whether the input's own height is a fixed length, read without touching
  // the input (a style write would reach mutation observers, the library's
  // own among them). The library's editors hold theirs by min/max-height
  // (MUI) or by stretching in a row flex container (Radix); any other input
  // is taken to have a fixed height. (Chromium's computedStyleMap reports a
  // used length for height: auto, so it cannot tell.) A fixed height equal to
  // the auto one has no taller height to swap on, so it reads either way.
  const style = getComputedStyle(input)
  const held =
    style.minHeight === style.maxHeight && parseFloat(style.minHeight) > 0
  const parent = input.parentElement
  const outer = parent ? getComputedStyle(parent) : null
  const stretched =
    !!outer &&
    /flex/.test(outer.display) &&
    outer.flexDirection.startsWith(`row`) &&
    (style.alignSelf === `stretch` ||
      ((style.alignSelf === `auto` || style.alignSelf === `normal`) &&
        (outer.alignItems === `stretch` || outer.alignItems === `normal`)))
  const fixed = !held && !stretched
  if (fixed) {
    // Chromium and WebKit compare the height property as specified, so the
    // probe takes the input's own box model, width and height.
    probe.style.boxSizing = style.boxSizing
    probe.style.width = style.width
    probe.style.height = style.height
  } else {
    probe.style.height = `auto`
    probe.style.minHeight = `${height}px`
    probe.style.maxHeight = `${height}px`
  }
}
