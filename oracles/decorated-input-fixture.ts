import {
  normalizeControlInputs,
  observeControlInputs,
} from "../src/typography/native-inputs"
export interface PaddingPlan {
  font: `Arial` | `Courier New`
  top: number
  bottom: number
  overlap: boolean
  important: boolean
  seed: boolean
  updateKind?: `physical` | `logical` | `shorthand`
}
async function run(h: PaddingPlan, css: string) {
  const style = document.createElement(`style`)
  style.textContent = css
  document.head.append(style)
  const root = document.createElement(`section`)
  root.className = `padding-fixture`
  root.setAttribute(`data-typography-scope`, ``)
  const lane = document.createElement(`div`)
  lane.style.cssText = `font-size:0;line-height:0;white-space:nowrap`
  const input = document.createElement(`input`)
  input.setAttribute(`data-slot`, `input`)
  input.type = `text`
  input.value = `Ågyp`
  input.style.cssText = `display:inline-block;vertical-align:baseline;margin:0;box-sizing:border-box;width:180px;height:36px;border:1px solid transparent;padding-left:0;padding-right:0;line-height:normal;font-size:16px;--type-font-scale:1`
  const priority = h.important ? `important` : ``
  input.style.setProperty(`padding-top`, `${h.top}px`, priority)
  input.style.setProperty(`padding-bottom`, `${h.bottom}px`, priority)
  if (h.seed) {
    input.setAttribute(`data-type-input-alignment`, `app-value`)
    input.setAttribute(`data-type-input-alignment-reason`, `app-reason`)
  }
  const marker = document.createElement(`span`)
  marker.style.cssText = `display:inline-block;vertical-align:baseline;width:0;height:0`
  lane.append(input, marker)
  root.append(lane)
  document.body.append(root)
  const rawLane = document.createElement(`div`)
  rawLane.style.cssText = `position:fixed;left:-20000px;top:0;font-size:0;line-height:0;white-space:nowrap;visibility:hidden`
  const raw = document.createElement(`input`)
  raw.value = `H`
  raw.style.cssText = `all:initial;display:inline-block;vertical-align:baseline;margin:0;box-sizing:border-box;width:180px;height:36px;border:1px solid transparent;padding-left:0;padding-right:0;font-family:${JSON.stringify(h.font)};font-weight:400;font-style:normal;line-height:normal;font-size:16px`
  const rawMarker = document.createElement(`span`)
  rawMarker.style.cssText = marker.style.cssText
  rawLane.append(raw, rawMarker)
  document.body.append(rawLane)
  const Original = window.MutationObserver,
    observers: MutationObserver[] = []
  let callbacks = 0,
    runaway = false,
    stopA: (() => void) | undefined,
    stopB: (() => void) | undefined
  window.MutationObserver = class extends Original {
    constructor(fn: MutationCallback) {
      super((records, observer) => {
        if (++callbacks > 60) {
          runaway = true
          for (const o of observers) o.disconnect()
          return
        }
        fn(records, observer)
      })
      observers.push(this)
    }
  }
  const settle = async () => {
    await new Promise<void>((r) => requestAnimationFrame(() => r()))
    await new Promise<void>((r) => requestAnimationFrame(() => r()))
  }
  const read = () => {
    const r = input.getBoundingClientRect(),
      s = getComputedStyle(input)
    return {
      height: r.height,
      width: r.width,
      x: r.x,
      y: r.y,
      baseline: marker.getBoundingClientRect().top - r.top,
      top: parseFloat(s.paddingTop),
      bottom: parseFloat(s.paddingBottom),
      font: parseFloat(s.fontSize),
      family: s.fontFamily,
      topInline: input.style.getPropertyValue(`padding-top`),
      bottomInline: input.style.getPropertyValue(`padding-bottom`),
      topPriority: input.style.getPropertyPriority(`padding-top`),
      bottomPriority: input.style.getPropertyPriority(`padding-bottom`),
      offset: input.style.getPropertyValue(`--type-input-offset`),
      alignment: input.getAttribute(`data-type-input-alignment`),
      reason: input.getAttribute(`data-type-input-alignment-reason`),
      value: input.value,
    }
  }
  const phases = []
  const phase = async (
    size: number,
    top: number,
    bottom: number,
    external = false
  ) => {
    raw.style.fontSize = `${size}px`
    raw.style.paddingTop = `${top}px`
    raw.style.paddingBottom = `${bottom}px`
    input.style.fontSize = `${size}px`
    if (external) {
      if (h.updateKind === `logical`)
        input.style.setProperty(`padding-block-start`, `${top}px`, priority)
      else if (h.updateKind === `shorthand`)
        input.style.setProperty(`padding`, `${top}px 0px ${bottom}px`, priority)
      else input.style.setProperty(`padding-top`, `${top}px`, priority)
    }
    await settle()
    return {
      size,
      top,
      bottom,
      rawBaseline:
        rawMarker.getBoundingClientRect().top - raw.getBoundingClientRect().top,
      actual: read(),
    }
  }
  const initial = read()
  try {
    normalizeControlInputs(root)
    stopA = observeControlInputs(root)
    if (h.overlap) stopB = observeControlInputs(document.body)
    for (const size of [16, 20, 16])
      phases.push(await phase(size, h.top, h.bottom))
    stopA()
    stopA = undefined
    await settle()
    const remaining = []
    if (h.overlap) {
      remaining.push(await phase(16, h.top + 4.5, h.bottom, true))
      remaining.push(await phase(16, h.top, h.bottom, true))
    }
    stopB?.()
    stopB = undefined
    await settle()
    const stopped = read()
    input.style.fontSize = `19px`
    await settle()
    return {
      initial,
      phases,
      remaining,
      stopped,
      afterStopped: read(),
      callbacks,
      runaway,
    }
  } finally {
    stopB?.()
    stopA?.()
    for (const o of observers) o.disconnect()
    window.MutationObserver = Original
    root.remove()
    rawLane.remove()
    style.remove()
  }
}
window.decoratedInputFixture = { run }
declare global {
  interface Window {
    decoratedInputFixture: { run: typeof run }
  }
}
