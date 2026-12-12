import { createControlInputStyle } from "./control-layout"
import { fitInputPadding } from "./input-padding"

// Removed nodes remain recognizable when overlapping scopes receive the same
// mutation. Weak membership also lets detached measurement nodes be collected.
const measurementNodes = new WeakSet<Node>()
// A receipt identifies our completed writes, not measured geometry. Other
// observers can ignore those writes while still seeing external style changes.
const normalizedStyles = new WeakMap<HTMLElement, string>()
const geometryProperties = [`--type-input-offset`, `--type-input-editor-height`]
const paddingProperties = [`padding-top`, `padding-bottom`] as const
const alignmentAttributes = [
  `data-type-input-alignment`,
  `data-type-input-alignment-reason`,
] as const
type Declaration = { value: string; priority: string }
type DecoratedState = {
  authored: CSSStyleDeclaration
  applied: CSSStyleDeclaration
  attributes: (string | null)[]
}
const decoratedStates = new WeakMap<HTMLInputElement, DecoratedState>()
const owners = new Set<{ root: Element; inputs: Set<HTMLInputElement> }>()
const inputSelector = `input.rt-TextFieldInput:is(:not([type]),[type="text"]), input.MuiInputBase-input:is(:not([type]),[type="text"]), input.type-control-input:is(:not([type]),[type="text"]), input[data-slot="input"]:is(:not([type]),[type="text"])`
const declaration = (
  style: CSSStyleDeclaration,
  name: string
): Declaration => ({
  value: style.getPropertyValue(name),
  priority: style.getPropertyPriority(name),
})
const sameDeclaration = (a: Declaration, b: Declaration) =>
  a.value === b.value && a.priority === b.priority
function paddingStyle(input: HTMLInputElement): CSSStyleDeclaration {
  const style = input.ownerDocument.createElement(`div`).style
  for (const p of input.style)
    if (p.startsWith(`padding-`))
      style.setProperty(
        p,
        input.style.getPropertyValue(p),
        input.style.getPropertyPriority(p)
      )
  return style
}
function putPadding(input: HTMLInputElement, style: CSSStyleDeclaration) {
  for (const p of [...input.style])
    if (p.startsWith(`padding-`)) input.style.removeProperty(p)
  for (const p of style)
    input.style.setProperty(
      p,
      style.getPropertyValue(p),
      style.getPropertyPriority(p)
    )
}
// Capture all padding declarations in CSSOM order. Logical additions must stay
// after their original physical declarations when the authored budget is read.
function restoreDecoratedPadding(input: HTMLInputElement): DecoratedState {
  let state = decoratedStates.get(input)
  if (!state) {
    state = {
      authored: paddingStyle(input),
      applied: paddingStyle(input),
      attributes: alignmentAttributes.map((p) => input.getAttribute(p)),
    }
    decoratedStates.set(input, state)
  }
  const current = paddingStyle(input)
  for (const p of new Set([...state.applied, ...current])) {
    const value = declaration(current, p)
    if (!sameDeclaration(value, declaration(state.applied, p))) {
      if (value.value)
        state.authored.setProperty(p, value.value, value.priority)
      else state.authored.removeProperty(p)
    }
  }
  putPadding(input, state.authored)
  return state
}
function releaseInput(input: HTMLInputElement) {
  if ([...owners].some((owner) => owner.inputs.has(input))) return
  const state = decoratedStates.get(input)
  if (state) {
    restoreDecoratedPadding(input)
    for (const [i, p] of alignmentAttributes.entries()) {
      const value = state.attributes[i]
      if (value === null) input.removeAttribute(p)
      else input.setAttribute(p, value)
    }
    decoratedStates.delete(input)
  }
  normalizedStyles.delete(input)
  for (const property of geometryProperties)
    input.style.removeProperty(property)
}
function internalStyleWrite(record: MutationRecord): boolean {
  if (record.type !== `attributes` || record.attributeName !== `style`)
    return false
  const input = record.target as HTMLElement
  if (normalizedStyles.get(input) !== input.style.cssText) return false
  const before = input.ownerDocument.createElement(`div`).style
  const after = input.ownerDocument.createElement(`div`).style
  before.cssText = record.oldValue ?? ``
  after.cssText = input.style.cssText
  for (const property of new Set(
    [...geometryProperties, ...before, ...after].filter(
      (p) => geometryProperties.includes(p) || p.startsWith(`padding-`)
    )
  )) {
    before.removeProperty(property)
    after.removeProperty(property)
  }
  // CSSOM can reorder remaining longhands while expanding padding shorthands.
  // Compare declarations, not their serialization order.
  return (
    before.length === after.length &&
    [...before].every(
      (property) =>
        before.getPropertyValue(property) ===
          after.getPropertyValue(property) &&
        before.getPropertyPriority(property) ===
          after.getPropertyPriority(property)
    )
  )
}

/** Use an existing headless frame's content area as the editor viewport.
 * Clear the previous value before measuring: auto-height frames must still
 * follow a new theme's reference leading rather than retaining an old height.
 */
function fitInputFrame(input: HTMLInputElement): void {
  if (!input.classList.contains(`type-control-input`)) return
  input.style.removeProperty(`--type-input-editor-height`)
  const frame = input.closest<HTMLElement>(`.type-control-frame`)
  if (
    !frame ||
    frame === input ||
    frame.closest(`[data-typography-scope]`) !==
      input.closest(`[data-typography-scope]`)
  )
    return
  const style = getComputedStyle(frame)
  const height =
    frame.getBoundingClientRect().height -
    Number.parseFloat(style.borderTopWidth) -
    Number.parseFloat(style.borderBottomWidth) -
    Number.parseFloat(style.paddingTop) -
    Number.parseFloat(style.paddingBottom)
  const editor = getComputedStyle(input)
  const ownInsets =
    editor.boxSizing === `border-box`
      ? 0
      : Number.parseFloat(editor.paddingTop) +
        Number.parseFloat(editor.paddingBottom) +
        Number.parseFloat(editor.borderTopWidth) +
        Number.parseFloat(editor.borderBottomWidth)
  if (height > 0 && Number.isFinite(height))
    input.style.setProperty(
      `--type-input-editor-height`,
      `${Math.max(0, height - ownInsets)}px`
    )
}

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
function holdHeight(probe: HTMLElement, input: HTMLElement, height: number) {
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

// The decorated frame belongs to the host. Move the native editor as a whole:
// its glyphs, placeholder, selection and caret share the same correction.
// Font metrics are left intact, retaining the browser's internal ink protection.
export function normalizeControlInputs(root: ParentNode): void {
  for (const input of root.querySelectorAll<HTMLInputElement>(inputSelector)) {
    const decorated =
      input.matches(`input[data-slot="input"]`) &&
      !input.classList.contains(`type-control-input`)
    const paddingState = decorated ? restoreDecoratedPadding(input) : undefined
    fitInputFrame(input)
    const style = getComputedStyle(input)
    const inputRect = input.getBoundingClientRect()
    const lane = document.createElement(`div`)
    measurementNodes.add(lane)
    lane.style.cssText = `position:fixed;left:-20000px;top:0;visibility:hidden;font-size:0;line-height:0;white-space:nowrap;`
    const probe = document.createElement(`input`)
    probe.type = `text`
    // Force the selected face to participate in the native editor baseline.
    // WebKit can retain empty-editor metrics after a late font loads.
    probe.value = `H`
    probe.tabIndex = -1
    probe.style.cssText = `all:initial;display:inline-block;vertical-align:baseline;margin:0;`
    for (const property of [
      `font-family`,
      `font-size`,
      `font-weight`,
      `font-style`,
      `font-stretch`,
      `font-variation-settings`,
      `font-feature-settings`,
      `font-optical-sizing`,
      `font-size-adjust`,
      `font-synthesis`,
      `line-height`,
      `padding-top`,
      `padding-bottom`,
      `padding-left`,
      `padding-right`,
      `border-top-width`,
      `border-bottom-width`,
      `border-left-width`,
      `border-right-width`,
      `border-style`,
      `appearance`,
    ])
      probe.style.setProperty(property, style.getPropertyValue(property))
    // Resolve the active face correction as a number with ordinary CSS math.
    // This input is not a flex item, so flex-grow cannot change its baseline
    // or dimensions. Reuse the existing probe instead of adding a resolver.
    probe.style.flexGrow = style.getPropertyValue(`--type-font-scale`) || `1`
    probe.style.boxSizing = `border-box`
    probe.style.width = `${inputRect.width}px`
    holdHeight(probe, input, inputRect.height)
    const marker = document.createElement(`span`)
    marker.style.cssText = `display:inline-block;vertical-align:baseline;width:0;height:0;`
    lane.append(probe, marker)
    document.body.append(lane)
    try {
      // The frame is the input's margin box: its block margins center the
      // editor in its host frame.
      const before = Number.parseFloat(style.marginTop) || 0,
        after = Number.parseFloat(style.marginBottom) || 0
      const { offset } = createControlInputStyle({
        baseline:
          before +
          marker.getBoundingClientRect().top -
          probe.getBoundingClientRect().top,
        frame: before + inputRect.height + after,
        // A native size prop can select a smaller role than inherited body
        // metadata. Remove the selected face's physical-em correction to get
        // that role's reference size; unscoped inputs use ordinary CSS pixels.
        size:
          Number.parseFloat(style.fontSize) /
          Number.parseFloat(getComputedStyle(probe).flexGrow),
      })
      if (paddingState) {
        const fit = fitInputPadding({
          top: Number.parseFloat(style.paddingTop),
          bottom: Number.parseFloat(style.paddingBottom),
          offset,
        })
        input.style.removeProperty(`--type-input-offset`)
        input.setAttribute(
          `data-type-input-alignment`,
          fit.status === `ready` ? `aligned` : `unverified`
        )
        if (fit.status === `ready`) {
          input.removeAttribute(`data-type-input-alignment-reason`)
          for (const [i, value] of [fit.top, fit.bottom].entries())
            input.style.setProperty(
              paddingProperties[i],
              `${value}px`,
              `important`
            )
        } else
          input.setAttribute(`data-type-input-alignment-reason`, fit.reason)
        paddingState.applied = paddingStyle(input)
      } else {
        const value = `${offset}px`
        if (input.style.getPropertyValue(`--type-input-offset`) !== value)
          input.style.setProperty(`--type-input-offset`, value)
      }
    } finally {
      lane.remove()
    }
    normalizedStyles.set(input, input.style.cssText)
  }
}

/** Attach the browser collaborator to a scope after its component tree mounts. */
export function observeControlInputs(root: Element): () => void {
  let active = true
  const owner = { root, inputs: new Set<HTMLInputElement>() }
  owners.add(owner)
  const observer = new MutationObserver((records) => {
    if (
      records.some(
        (record) =>
          !internalStyleWrite(record) &&
          (record.type !== `childList` ||
            [...record.addedNodes, ...record.removedNodes].some(
              (node) => !measurementNodes.has(node)
            ))
      )
    )
      refresh()
  })
  const resize = new ResizeObserver(refresh)
  const doc = root.ownerDocument
  const view = doc.defaultView!
  let fontFrame: number | undefined
  let fontChanged = false
  let fontsReady: Promise<FontFaceSet> | undefined
  const watchedFaces = new WeakSet<FontFace>()
  for (const face of doc.fonts)
    if (face.status === `loaded` || face.status === `error`)
      watchedFaces.add(face)
  function queueFontFrame() {
    if (active && fontFrame === undefined)
      fontFrame = view.requestAnimationFrame(() => {
        fontFrame = undefined
        if (!active) return
        inspectFontLoads()
        if (fontChanged) {
          fontChanged = false
          refresh()
        }
      })
  }
  function fontSettled() {
    if (!active) return
    fontChanged = true
    queueFontFrame()
  }
  function inspectFontLoads() {
    if (!active) return
    // One selected face can finish while unrelated faces keep ready pending.
    // Reading loaded observes that face without starting another font request.
    for (const face of doc.fonts) {
      if (watchedFaces.has(face)) continue
      if (face.status === `loading`) {
        watchedFaces.add(face)
        void face.loaded.then(fontSettled, fontSettled)
      } else if (face.status === `loaded` || face.status === `error`) {
        // A newly registered face can settle between inventory frames.
        watchedFaces.add(face)
        fontSettled()
      }
    }
    if (doc.fonts.status === `loading`) {
      // A face added during an existing cycle gets no new loading event.
      // Inventory only while that cycle is active; measurements run on change.
      queueFontFrame()
      const ready = doc.fonts.ready
      if (ready !== fontsReady) {
        fontsReady = ready
        // WebKit can finish a cycle without firing loadingdone. Keep the
        // global completion plus a rendering opportunity as a catch-up path.
        void ready.then(fontSettled)
      }
    }
  }
  function watch() {
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [`class`, `style`],
      attributeOldValue: true,
    })
    observer.observe(doc.head, {
      subtree: true,
      childList: true,
      characterData: true,
    })
    for (let parent = root.parentElement; parent; parent = parent.parentElement)
      observer.observe(parent, {
        attributes: true,
        attributeFilter: [`class`, `style`],
        attributeOldValue: true,
      })
  }
  function refresh() {
    if (!active) return
    // The measurement lane can be inside the scope (including document.body).
    // Its append/remove operations and our writes must not schedule themselves.
    observer.disconnect()
    try {
      const current = new Set(
        root.querySelectorAll<HTMLInputElement>(inputSelector)
      )
      const removed = [...owner.inputs].filter((input) => !current.has(input))
      owner.inputs = current
      for (const input of removed) releaseInput(input)
      normalizeControlInputs(root)
    } finally {
      watch()
      inspectFontLoads()
    }
  }
  resize.observe(root)
  view.addEventListener(`resize`, refresh)
  doc.fonts.addEventListener(`loading`, inspectFontLoads)
  doc.fonts.addEventListener(`loadingdone`, fontSettled)
  doc.fonts.addEventListener(`loadingerror`, fontSettled)
  refresh()
  return () => {
    if (!active) return
    active = false
    owners.delete(owner)
    observer.disconnect()
    resize.disconnect()
    view.removeEventListener(`resize`, refresh)
    doc.fonts.removeEventListener(`loading`, inspectFontLoads)
    if (fontFrame !== undefined) view.cancelAnimationFrame(fontFrame)
    doc.fonts.removeEventListener(`loadingdone`, fontSettled)
    doc.fonts.removeEventListener(`loadingerror`, fontSettled)
    for (const input of owner.inputs) releaseInput(input)
    owner.inputs.clear()
  }
}
