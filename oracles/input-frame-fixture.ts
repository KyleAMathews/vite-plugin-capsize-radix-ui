import {
  normalizeControlInputs,
  observeControlInputs,
} from "../src/typography/native-inputs"
export type FramePlan = {
  box: `content-box` | `border-box`
  auto: boolean
  insets: boolean
  overlap: boolean
  foreignFrame?: boolean
}
async function run(h: FramePlan, css: string) {
  const root = document.createElement(`section`)
  root.className = `frame-test`
  root.setAttribute(`data-typography-scope`, ``)
  const style = document.createElement(`style`)
  style.textContent = css
  document.head.append(style)
  const frame = document.createElement(`div`)
  frame.className = `type-control-frame`
  frame.style.cssText = `box-sizing:border-box;width:180px;height:${h.auto ? `auto` : `42.5px`};padding:4.25px;border:1.5px solid transparent;`
  const input = document.createElement(`input`)
  input.className = `type-control type-control-input`
  input.type = `text`
  input.value = `Hgyp`
  input.style.cssText = `box-sizing:${h.box};padding:${h.insets ? 3.25 : 0}px;border:${h.insets ? 1.5 : 0}px solid transparent;min-width:0;width:100%;--type-font-scale:1;`
  if (h.foreignFrame) {
    root.append(input)
    frame.append(root)
    document.body.append(frame)
  } else {
    frame.append(input)
    root.append(frame)
    document.body.append(root)
  }
  const initialBodyChildren = document.body.children.length
  const Original = window.MutationObserver,
    observers: MutationObserver[] = []
  let callbacks = 0,
    runaway = false,
    stopA: (() => void) | undefined,
    stopB: (() => void) | undefined
  window.MutationObserver = class extends Original {
    constructor(callback: MutationCallback) {
      super((records, observer) => {
        callbacks++
        if (callbacks > 20) {
          runaway = true
          for (const o of observers) o.disconnect()
          return
        }
        callback(records, observer)
      })
      observers.push(this)
    }
  }
  const phases = []
  const read = () => {
    const f = frame.getBoundingClientRect(),
      r = input.getBoundingClientRect(),
      s = getComputedStyle(input)
    return {
      frame: f.height,
      input: r.height,
      cssHeight: parseFloat(s.height),
      font: parseFloat(s.fontSize),
      box: s.boxSizing,
      paddingTop: parseFloat(s.paddingTop),
      borderTop: parseFloat(s.borderTopWidth),
      heightVar: input.style.getPropertyValue(`--type-input-editor-height`),
      offsetVar: input.style.getPropertyValue(`--type-input-offset`),
      callbacks,
      runaway,
      extraNodes: document.body.children.length - initialBodyChildren,
    }
  }
  const settle = async () => {
    await new Promise<void>((r) => requestAnimationFrame(() => r()))
    await new Promise<void>((r) => requestAnimationFrame(() => r()))
  }
  try {
    normalizeControlInputs(root)
    stopA = observeControlInputs(root)
    if (h.overlap) stopB = observeControlInputs(document.body)
    for (const size of [16, 20, 16]) {
      root.style.fontSize = `${size}px`
      root.style.setProperty(`--type-line-height-3`, `${size * 1.25}px`)
      await settle()
      phases.push(read())
    }
    stopA()
    stopA = undefined
    await settle()
    const remaining = []
    if (h.overlap)
      for (const size of [20, 16]) {
        root.style.fontSize = `${size}px`
        root.style.setProperty(`--type-line-height-3`, `${size * 1.25}px`)
        // This is an external non-owned style write on the normalized node.
        input.style.color = size === 20 ? `red` : `blue`
        await settle()
        remaining.push(read())
      }
    const inputOnly = []
    if (h.overlap)
      for (const delta of [3.25, 0]) {
        input.style.paddingTop = `${(h.insets ? 3.25 : 0) + delta}px`
        await settle()
        inputOnly.push(read())
      }
    const oneStopped = read()
    stopB?.()
    stopB = undefined
    await settle()
    const stopped = read()
    root.style.fontSize = `22px`
    await settle()
    return {
      phases,
      oneStopped,
      remaining,
      inputOnly,
      stopped,
      afterStopped: read(),
      runaway,
      callbacks,
    }
  } finally {
    stopB?.()
    stopA?.()
    for (const o of observers) o.disconnect()
    window.MutationObserver = Original
    root.remove()
    frame.remove()
    style.remove()
  }
}
window.inputFrameFixture = { run }
declare global {
  interface Window {
    inputFrameFixture: { run: typeof run }
  }
}
