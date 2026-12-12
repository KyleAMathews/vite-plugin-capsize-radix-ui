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
  // Whether the input's own height is a fixed length: set it to auto for a
  // moment and see whether the box changes. (Chromium's computedStyleMap
  // reports a used length for height: auto, so it cannot tell.) An input
  // whose fixed height equals its auto height has no taller fixed height to
  // swap on, so both read as auto.
  const before = input.style.getPropertyValue(`height`),
    priority = input.style.getPropertyPriority(`height`)
  input.style.setProperty(`height`, `auto`, `important`)
  const auto = input.getBoundingClientRect().height
  if (before) input.style.setProperty(`height`, before, priority)
  else input.style.removeProperty(`height`)
  const fixed = Math.abs(auto - height) > 0.01
  if (fixed) {
    // Chromium and WebKit compare the height property as specified, so the
    // probe takes the input's own box model, width and height.
    const style = getComputedStyle(input)
    probe.style.boxSizing = style.boxSizing
    probe.style.width = style.width
    probe.style.height = style.height
  } else {
    probe.style.height = `auto`
    probe.style.minHeight = `${height}px`
    probe.style.maxHeight = `${height}px`
  }
}
