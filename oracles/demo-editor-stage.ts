// Browser-only receiving stage: move the real node, retain its scope, restore it before updates.
export interface EditorPacket {
  styles: Record<string, string>
  width: number
  height: number
  left: number
  top: number
  baseline: number
}
export interface EditorMeasurement {
  family: string
  weight: string
  fontStyle: string
  adjust: string
  size: number
  line: string
  frame: { width: number; height: number }
  originalFrame: { width: number; height: number }
  baseline: number
  inputHeight: number
  availableHeight: number
  original: EditorPacket
  staged: EditorPacket
  ink: { left: number; right: number; top: number; bottom: number }
  stage: { x: number; y: number; width: number; height: number }
  nativeCaretManual: boolean
}
export interface EditorStage {
  sample(value: string, placeholder: boolean): EditorMeasurement
  input: HTMLInputElement
  frame: HTMLElement
  style: HTMLStyleElement
  restore(): boolean
}
declare global {
  interface Window {
    __paintStage: EditorStage
    typographyDemo: {
      getState(): {
        ready: boolean
        integration: string
        settings: {
          body: string
          size: number
          leading: number | `normal`
          profile: string
        }
      }
      setIntegration(host: string): void
      setTab(tab: string): void
      setSettings(settings: {
        body: string
        heading: string
        size: number
        leading: number | `normal`
        profile: string
      }): void
    }
  }
}
export function installEditorStage({
  selector,
  family,
  physical,
}: {
  selector: string
  family: string
  physical: number
}) {
  const input = document.querySelector<HTMLInputElement>(selector)!,
    frame =
      input.closest<HTMLElement>(
        `.demo-base-input-frame,.demo-input-with-icon`
      ) || input
  const root = input.closest(`.app-preview`)!,
    parent = frame.parentNode!,
    next = frame.nextSibling,
    cssText = frame.style.cssText
  const saved = {
    value: input.value,
    placeholder: input.placeholder,
    start: input.selectionStart,
    end: input.selectionEnd,
    direction: input.selectionDirection,
    scrollLeft: input.scrollLeft,
    scrollTop: input.scrollTop,
    active: document.activeElement as HTMLElement | null,
  }
  function packet(): EditorPacket {
    const r = input.getBoundingClientRect(),
      f = frame.getBoundingClientRect(),
      s = getComputedStyle(input)
    const styles: Record<string, string> = {}
    for (const prop of [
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
      `letter-spacing`,
      `word-spacing`,
      `font-kerning`,
      `text-transform`,
      `direction`,
      `writing-mode`,
      `white-space`,
      `text-align`,
      `text-overflow`,
      `overflow-x`,
      `overflow-y`,
      `clip`,
      `clip-path`,
      `transform`,
      `line-height`,
      `box-sizing`,
      `padding-top`,
      `padding-bottom`,
      `padding-left`,
      `padding-right`,
      `border-top-width`,
      `border-bottom-width`,
      `border-left-width`,
      `border-right-width`,
      `text-indent`,
      `--type-input-offset`,
      `--type-input-editor-height`,
    ])
      styles[prop] = s.getPropertyValue(prop)
    return {
      styles,
      width: r.width,
      height: r.height,
      left: r.left - f.left,
      top: r.top - f.top,
      baseline: baseline() - f.top,
    }
  }
  const initial = frame.getBoundingClientRect(),
    original = packet()
  const stage = document.createElement(`div`)
  stage.id = `oraclePaintStage`
  stage.style.cssText = `position:fixed;left:12px;top:12px;display:grid;grid-template-columns:280px 280px;gap:20px;padding:24px;background:white;z-index:2147483000;isolation:isolate;`
  const a = document.createElement(`div`),
    b = document.createElement(`div`)
  for (const e of [a, b])
    e.style.cssText = `position:relative;height:96px;min-width:0;`
  a.dataset.actual = ``
  stage.append(a, b)
  frame.style.width = initial.width + `px`
  frame.style.maxWidth = `none`
  frame.style.position = `absolute`
  frame.style.top = `24px`
  frame.style.left = `0`
  frame.style.margin = `0`
  a.append(frame)
  root.append(stage)
  const style = document.createElement(`style`)
  style.textContent = `#oraclePaintStage [data-actual] *{border-color:transparent!important;outline-color:transparent!important;box-shadow:none!important}#oraclePaintStage [data-actual] svg{visibility:hidden!important}#oraclePaintStage [data-actual] input{color:black!important;background:white!important;caret-color:transparent!important}#oraclePaintStage [data-actual] input::placeholder{color:black!important;opacity:1!important}`
  stage.append(style)
  const ref = document.createElement(`span`)
  ref.style.cssText = `position:absolute;display:block;white-space:pre;line-height:1.5;font-family:${JSON.stringify(family)};font-weight:400;font-style:normal;font-size:${physical}px;font-size-adjust:none;color:black;`
  const marker = document.createElement(`i`)
  marker.style.cssText = `display:inline-block;width:0;height:0;font-size:0;line-height:0;vertical-align:baseline;`
  const text = document.createTextNode(``)
  ref.append(marker, text)
  b.append(ref)
  function baseline() {
    const s = getComputedStyle(input),
      r = input.getBoundingClientRect()
    const lane = document.createElement(`div`)
    lane.style.cssText = `position:fixed;left:-10000px;top:0;visibility:hidden;font-size:0;line-height:0;white-space:nowrap;`
    const clone = document.createElement(`input`)
    clone.type = `text`
    clone.value = `H`
    clone.style.cssText = `all:initial;display:inline-block;vertical-align:baseline;margin:0;`
    for (const prop of [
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
      `letter-spacing`,
      `word-spacing`,
      `font-kerning`,
      `text-transform`,
      `direction`,
      `writing-mode`,
      `white-space`,
      `text-align`,
      `text-overflow`,
      `overflow-x`,
      `overflow-y`,
      `clip`,
      `clip-path`,
      `transform`,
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
      clone.style.setProperty(prop, s.getPropertyValue(prop))
    clone.style.width = r.width + `px`
    clone.style.height = r.height + `px`
    clone.style.boxSizing = `border-box`
    const m = document.createElement(`span`)
    m.style.cssText = `display:inline-block;vertical-align:baseline;width:0;height:0;`
    lane.append(clone, m)
    document.body.append(lane)
    try {
      return (
        r.top +
        m.getBoundingClientRect().top -
        clone.getBoundingClientRect().top
      )
    } finally {
      lane.remove()
    }
  }
  function sample(value: string, placeholder: boolean): EditorMeasurement {
    input.value = placeholder ? `` : value
    input.placeholder = placeholder ? value : ``
    input.scrollLeft = 0
    input.blur()
    text.textContent = value
    const s = getComputedStyle(input),
      ir = input.getBoundingClientRect(),
      ar = a.getBoundingClientRect()
    const by = baseline() - ar.top
    const x =
      ir.left -
      ar.left +
      parseFloat(s.borderLeftWidth) +
      parseFloat(s.paddingLeft) +
      parseFloat(s.textIndent)
    ref.style.left = x + `px`
    ref.style.top = `0`
    const localBaseline =
      marker.getBoundingClientRect().top - b.getBoundingClientRect().top
    ref.style.top = by - localBaseline + `px`
    const ctx = document.createElement(`canvas`).getContext(`2d`)!
    ctx.font = `normal 400 ${physical}px ${JSON.stringify(family)}`
    ctx.fontKerning = s.fontKerning as CanvasFontKerning
    const ink = ctx.measureText(value),
      f = frame.getBoundingClientRect()
    return {
      family: s.fontFamily,
      fontStyle: s.fontStyle,
      adjust: s.fontSizeAdjust,
      weight: s.fontWeight,
      size: parseFloat(s.fontSize),
      line: s.lineHeight,
      frame: { width: f.width, height: f.height },
      originalFrame: { width: initial.width, height: initial.height },
      baseline: by - (f.top - ar.top),
      inputHeight: ir.height,
      availableHeight:
        f.height -
        [
          `borderTopWidth`,
          `borderBottomWidth`,
          `paddingTop`,
          `paddingBottom`,
        ].reduce(
          (n, p) =>
            n +
            parseFloat(
              getComputedStyle(frame)[p as keyof CSSStyleDeclaration] as string
            ),
          0
        ),
      original,
      staged: packet(),
      ink: {
        left: x - ink.actualBoundingBoxLeft,
        right: x + ink.actualBoundingBoxRight,
        top: by - ink.actualBoundingBoxAscent,
        bottom: by + ink.actualBoundingBoxDescent,
      },
      stage: {
        x: stage.getBoundingClientRect().x,
        y: stage.getBoundingClientRect().y,
        width: stage.getBoundingClientRect().width,
        height: stage.getBoundingClientRect().height,
      },
      nativeCaretManual: CSS.supports(`caret-animation`, `manual`),
    }
  }
  window.__paintStage = {
    sample,
    input,
    frame,
    style,
    restore() {
      parent.insertBefore(frame, next)
      frame.style.cssText = cssText
      stage.remove()
      input.value = saved.value
      input.placeholder = saved.placeholder
      if (saved.start !== null && saved.end !== null)
        input.setSelectionRange(
          saved.start,
          saved.end,
          saved.direction ?? undefined
        )
      saved.active?.focus({ preventScroll: true })
      input.scrollLeft = saved.scrollLeft
      input.scrollTop = saved.scrollTop
      delete (window as Partial<Window>).__paintStage
      return (
        input.value === saved.value &&
        input.placeholder === saved.placeholder &&
        input.selectionStart === saved.start &&
        input.selectionEnd === saved.end &&
        input.selectionDirection === saved.direction &&
        input.scrollLeft === saved.scrollLeft &&
        input.scrollTop === saved.scrollTop &&
        document.activeElement === saved.active
      )
    },
  }
}
