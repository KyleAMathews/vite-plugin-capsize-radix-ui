import {
  measureFontEnvelope,
  createTextStyle,
  assessVerticalProfile,
  assessLineSpacing,
} from "./profile-engine.js"

export const referenceRatio = 1490 / 2048
export const variants = [
  { id: `regular`, weight: 400, style: `normal` },
  { id: `bold`, weight: 700, style: `normal` },
  { id: `italic`, weight: 400, style: `italic` },
  { id: `bold-italic`, weight: 700, style: `italic` },
]
export const profiles = {
  compact: { above: 1.3, below: 0.3, bleed: 2 },
  regular: { above: 1.5, below: 0.45, bleed: 2 },
  extended: { above: 2.4, below: 0.7, bleed: 2 },
}
export class ProfileLab {
  async init() {
    if (
      !CSS.supports(`text-box`, `trim-both cap alphabetic`) ||
      !CSS.supports(`font-size-adjust`, `cap-height 1`)
    )
      throw new Error(
        `Native text-box and cap-height normalization are required`
      )
    ;[this.manifest, this.native] = await Promise.all([
      fetch(`manifest.json`).then((r) => r.json()),
      fetch(`envelopes.json`).then((r) => r.json()),
    ])
    await Promise.all(
      this.manifest.fonts.flatMap((font) =>
        font.faces.map(async (face) => {
          const response = await fetch(face.file)
          if (!response.ok)
            throw new Error(`Font resource failed: ${face.file}`)
          const bytes = await response.arrayBuffer()
          const hash = [
            ...new Uint8Array(await crypto.subtle.digest(`SHA-256`, bytes)),
          ]
            .map((byte) => byte.toString(16).padStart(2, `0`))
            .join(``)
          if (`sha256:${hash}` !== face.resource)
            throw new Error(`Font resource identity mismatch: ${face.file}`)
          const loaded = await new FontFace(`Measured-${font.id}`, bytes, {
            weight: String(face.weight),
            style: face.style,
          }).load()
          document.fonts.add(loaded)
        })
      )
    )
    await document.fonts.ready
    this.ctx = document.createElement(`canvas`).getContext(`2d`)
    this.cache = new Map()
    return this
  }
  measure(fontId, variantId, size, scope = `common`) {
    const key = JSON.stringify([
      fontId,
      variantId,
      size,
      scope,
      devicePixelRatio,
    ])
    if (this.cache.has(key)) return this.cache.get(key)
    const font = this.manifest.fonts.find((f) => f.id === fontId)
    const variant = variants.find((v) => v.id === variantId)
    const face =
      font.faces.find((f) => f.weight === variant.weight) || font.faces[0]
    const synthesis = [
      ...(variant.style !== face.style ? [`style`] : []),
      ...(variant.weight !== face.weight ? [`weight`] : []),
    ]
    const cap = size * referenceRatio
    this.ctx.font = `${variant.style} ${variant.weight} ${cap / face.capRatio}px 'Measured-${fontId}'`
    this.ctx.textBaseline = `alphabetic`
    this.ctx.fontKerning = `normal`
    this.ctx.direction = `ltr`
    const identity = `${face.resource}/face=0/instance=static/request=${variant.weight}:${variant.style}/synthesis=${synthesis.join(`+`) || `none`}/${navigator.userAgent}/canvas/size=${size}/dpr=${devicePixelRatio}/kerning=normal/direction=ltr`
    const readings = []
    const samples =
      scope === `mapped`
        ? face.points.map((cp) => String.fromCodePoint(cp))
        : this.native.repertoires[scope].samples
    const envelope = measureFontEnvelope(
      { identity, capHeight: cap, samples },
      (text) => {
        // Prevent fallback metrics from certifying this resource's coverage.
        if (![...text].every((c) => face.points.includes(c.codePointAt(0))))
          return null
        const m = this.ctx.measureText(text)
        const bounds = {
          above: m.actualBoundingBoxAscent,
          below: m.actualBoundingBoxDescent,
        }
        readings.push({ text, ...bounds })
        return bounds
      }
    )
    const top = readings.reduce((a, b) => (b.above > a.above ? b : a), {
      text: ``,
      above: 0,
    })
    const bottom = readings.reduce((a, b) => (b.below > a.below ? b : a), {
      text: ``,
      below: 0,
    })
    const native = this.native.faces.find(
      (f) => f.fontId === fontId && f.weight === face.weight
    ).envelopes[scope]
    const result = {
      envelope,
      top,
      bottom,
      native,
      font,
      face,
      variant,
      synthesis,
      cap,
      scope,
      readings,
    }
    this.cache.set(key, result)
    return result
  }
  referenceFixture(
    parent,
    text,
    { size, lineHeight = `normal`, variantId = `regular` }
  ) {
    const variant = variants.find((v) => v.id === variantId)
    const box = document.createElement(`div`)
    box.className = `native-inter-text`
    // Only ordinary font selection and caller size/line-height. No text-box,
    // font-size-adjust, profile padding or normalized engine styles.
    Object.assign(box.style, {
      fontFamily: `'Measured-inter'`,
      fontSize: `${size}px`,
      lineHeight: String(lineHeight),
      fontWeight: String(variant.weight),
      fontStyle: variant.style,
      whiteSpace: `pre`,
      width: `max-content`,
      position: `relative`,
    })
    const first = document.createElement(`span`),
      last = document.createElement(`span`),
      content = document.createElement(`span`),
      cap = document.createElement(`span`)
    for (const marker of [first, last])
      marker.style.cssText = `font-size:0;font-size-adjust:none;line-height:0`
    content.textContent = text
    cap.style.cssText = `position:absolute;height:1cap;width:0;visibility:hidden`
    box.append(first, content, last, cap)
    parent.append(box)
    const rect = box.getBoundingClientRect(),
      a = first.getBoundingClientRect().top - rect.top,
      b = last.getBoundingClientRect().top - rect.top
    return {
      box,
      geometry: {
        cap: cap.getBoundingClientRect().height,
        above: a,
        below: rect.height - b,
        advance: text.includes(`\n`)
          ? (b - a) / (text.split(`\n`).length - 1)
          : null,
        height: rect.height,
      },
      remove: () => box.remove(),
    }
  }
  normalLineHeight(size) {
    const stage = document.createElement(`div`)
    stage.style.cssText = `position:absolute;left:-20000px;top:0;visibility:hidden`
    document.body.append(stage)
    try {
      return this.referenceFixture(stage, `Hg\nHg`, { size }).geometry.advance
    } finally {
      stage.remove()
    }
  }
  fixture(
    parent,
    text,
    { fontId, variantId, size, leading, profile },
    clipping = true
  ) {
    const variant = variants.find((v) => v.id === variantId)
    const box = document.createElement(`div`)
    box.className = `measured-text`
    Object.assign(box.style, {
      fontFamily: `'Measured-${fontId}'`,
      fontWeight: String(variant.weight),
      fontStyle: variant.style,
      fontSynthesis: `weight style`,
      whiteSpace: `pre`,
      width: `max-content`,
      paddingInline: `48px`,
      margin: `0`,
      border: `0`,
      boxSizing: `content-box`,
      overflow: clipping ? `hidden` : `visible`,
      position: `relative`,
      fontKerning: `normal`,
      letterSpacing: `0px`,
    })
    const css = createTextStyle({
      fontSize: size,
      lineHeight: leading,
      profile,
    })
    for (const [property, value] of Object.entries(css))
      box.style.setProperty(property, value)
    const first = document.createElement(`span`),
      last = document.createElement(`span`),
      content = document.createElement(`span`),
      cap = document.createElement(`span`)
    for (const marker of [first, last]) {
      marker.className = `baseline`
      marker.style.cssText = `display:inline-block;width:0;height:0;font-size:0;font-size-adjust:none;line-height:0;vertical-align:baseline;padding:0;margin:0;border:0`
    }
    cap.style.cssText = `position:absolute;height:1cap;width:0;visibility:hidden`
    content.textContent = text
    box.append(first, content, last, cap)
    parent.append(box)
    const rect = box.getBoundingClientRect()
    const firstY = first.getBoundingClientRect().top - rect.top,
      lastY = last.getBoundingClientRect().top - rect.top
    return {
      box,
      css,
      geometry: {
        cap: cap.getBoundingClientRect().height,
        above: firstY,
        below: rect.height - lastY,
        advance:
          lastY === firstY
            ? null
            : (lastY - firstY) / (text.split(`\n`).length - 1),
        height: rect.height,
      },
      remove: () => box.remove(),
    }
  }
}

async function start() {
  const $ = (id) => document.getElementById(id)
  const lab = await new ProfileLab().init()
  window.profileLab = lab
  for (const key of [`a`, `b`]) {
    for (const font of lab.manifest.fonts)
      $(`font-${key}`).add(new Option(font.family, font.id))
    for (const variant of variants)
      $(`variant-${key}`).add(new Option(variant.id, variant.id))
  }
  $(`font-a`).value = `inter`
  $(`font-b`).value = `instrument-serif`
  for (const [key, value] of Object.entries(lab.native.repertoires))
    $(`repertoire`).add(new Option(value.label, key))
  const fmt = (n) => `${n.toFixed(2)}px`
  function render() {
    const size = Number($(`reference-size`).value),
      leading = Number($(`baseline-ratio`).value),
      profile = profiles[$(`profile`).value],
      scope = $(`repertoire`).value
    const useNormal = $(`line-height-mode`).value === `normal`
    const normalHeight = lab.normalLineHeight(size)
    const actualLineHeight = useNormal ? normalHeight : size * leading
    const resolvedLeading = actualLineHeight / size
    $(`baseline-ratio`).disabled = useNormal
    $(`custom-line-height-control`).hidden = useNormal
    $(`size-label`).textContent = `${size}px`
    $(`leading-label`).textContent = useNormal
      ? `Inter normal · ${fmt(actualLineHeight)}`
      : `${leading.toFixed(2)} · ${fmt(actualLineHeight)}`
    const texts = {
      standard: `ÁÉÍÓÚ ÅÄÖ Çgjpqy\nTypography brings ideas together.`,
      decomposed: `A\u0301 gypqj\nA\u030A\u0301 gypqj`,
      stacked: `a\u0301\u0301\u0301 gypqj\na\u0323\u0302 gypqj`,
    }
    const text = texts[$(`specimen`).value]
    const referenceHost = $(`render-reference`)
    referenceHost.replaceChildren()
    const native = lab.referenceFixture(referenceHost, text, {
      size,
      lineHeight: useNormal ? `normal` : leading,
    })
    $(`reference-details`).textContent =
      `Inter · ${size}px · line-height: ${useNormal ? `normal` : leading}. Measured line height ${fmt(native.geometry.advance)}; capital height ${fmt(native.geometry.cap)}. No normalization or trimming.`
    for (const key of [`a`, `b`]) {
      const fontId = $(`font-${key}`).value,
        variantId = $(`variant-${key}`).value
      const m = lab.measure(fontId, variantId, size, scope)
      lab.ctx.font = `${m.variant.style} ${m.variant.weight} ${m.cap / m.face.capRatio}px 'Measured-${fontId}'`
      const sample = measureFontEnvelope(
        {
          identity: m.envelope.identity,
          capHeight: m.cap,
          samples: texts[$(`specimen`).value].split(`\n`),
        },
        (text) => {
          if (![...text].every((c) => m.face.points.includes(c.codePointAt(0))))
            return null
          const bounds = lab.ctx.measureText(text)
          return {
            above: bounds.actualBoundingBoxAscent,
            below: bounds.actualBoundingBoxDescent,
          }
        }
      )
      const sampleFit = assessVerticalProfile([sample], profile)
      const fit = assessVerticalProfile([m.envelope], profile)
      const spacing = assessLineSpacing({
        measure: { fontSize: size, lineHeight: actualLineHeight },
        faces: [m.envelope],
        multiline: true,
      })
      const sampleSpacing = assessLineSpacing({
        measure: { fontSize: size, lineHeight: actualLineHeight },
        faces: [sample],
        multiline: true,
      })
      const host = $(`render-${key}`)
      host.replaceChildren()
      const f = lab.fixture(host, texts[$(`specimen`).value], {
        fontId,
        variantId,
        size,
        leading: resolvedLeading,
        profile,
      })
      const details = $(`details-${key}`)
      details.replaceChildren()
      const diagnostic = document.createElement(`p`)
      diagnostic.className = `diagnostic ${fit.status === `compatible` && sampleFit.status === `compatible` && spacing.status !== `potential-overlap` && sampleSpacing.status !== `potential-overlap` ? `good` : `bad`}`
      diagnostic.textContent = `Scope: ${fit.status}. Scope line height: ${spacing.status}${`clearance` in spacing ? ` (${fmt(spacing.clearance)} clearance)` : ``}. Current specimen: ${sampleFit.status}; line height ${sampleSpacing.status}.${m.synthesis.length ? ` Browser synthesis: ${m.synthesis.join(` + `)}.` : ``}`
      const providerDifference =
        Math.max(
          Math.abs(m.envelope.above - m.native.above),
          Math.abs(m.envelope.below - m.native.below)
        ) * m.cap
      if (!m.synthesis.length && providerDifference > profile.bleed)
        diagnostic.textContent += ` Native parser and browser disagree (${fmt(providerDifference)}); this view uses the browser envelope.`
      const dl = document.createElement(`dl`)
      dl.className = `measurements`
      for (const [name, value] of [
        [`Capital height`, fmt(f.geometry.cap)],
        [`Line height`, fmt(f.geometry.advance)],
        [
          `Exterior above / below`,
          `${fmt(f.geometry.above)} / ${fmt(f.geometry.below)}`,
        ],
        [
          `Browser ink above / below`,
          `${fmt(m.envelope.above * m.cap)} / ${fmt(m.envelope.below * m.cap)}`,
        ],
        [
          `Native source ink above / below`,
          `${fmt(m.native.above * m.cap)} / ${fmt(m.native.below * m.cap)}`,
        ],
        [`Missing scope samples`, String(m.envelope.missing.length)],
      ]) {
        const dt = document.createElement(`dt`),
          dd = document.createElement(`dd`)
        dt.textContent = name
        dd.textContent = value
        dl.append(dt, dd)
      }
      const code = document.createElement(`pre`)
      code.textContent = Object.entries(f.css)
        .map(([k, v]) => `${k}: ${v};`)
        .join(`\n`)
      details.append(diagnostic, dl, code)
    }
    $(`profile-context`).textContent =
      `${useNormal ? `Using untouched Inter’s browser-default line height. ` : ``}${lab.manifest.fonts.length} families · all four requested styles · ${profile.bleed}px raster allowance at each outside edge. Settings are never changed by diagnostics.`
    $(`scope-description`).textContent =
      lab.native.repertoires[scope].description
  }
  for (const input of document.querySelectorAll(`input,select`))
    input.addEventListener(`input`, render)
  render()
  window.profileLabReady = true
}
if (document.getElementById(`font-a`))
  start().catch((error) => {
    document.getElementById(`profile-context`).textContent = String(error)
    throw error
  })
