export const variants = [
  { id: `regular`, weight: 400, style: `normal` },
  { id: `bold`, weight: 700, style: `normal` },
  { id: `italic`, weight: 400, style: `italic` },
  { id: `bold-italic`, weight: 700, style: `italic` },
]
export const samples = [
  { id: `descenders`, text: `Agypqj` },
  { id: `accents`, text: `ÁÉÍÓÚ ÅÄÖ Çgjpqy` },
  { id: `overhangs`, text: `jÁf` },
  { id: `two-lines`, text: `Ágypqj office\nÅgjpqy affine` },
  {
    id: `paragraph`,
    text: `Now changing fonts is as easy as changing colors. Typography brings fragile ideas together.`,
    width: 320,
  },
  {
    id: `ellipsis`,
    text: `Typography: Agypqj ÅÉÇ and a very long heading that must truncate`,
    width: 260,
    truncate: true,
  },
]
const fixtureCSS = `
  :host { display:block; color:black; }
  .radix-themes { color:black; background:transparent; min-height:0; }
  .specimen { margin:0 !important; border:0 !important; box-sizing:content-box;
    display:block; width:var(--test-width); max-width:none; white-space:pre-wrap;
    color:black !important; background:transparent !important; box-shadow:none !important;
    font-weight:var(--weight) !important; font-style:var(--style) !important;
    text-decoration:none !important; }
  .baseline { display:inline-block; width:0; height:0; padding:0; margin:0; border:0; vertical-align:baseline; }
  .cap-probe { position:absolute; width:0; height:1cap; visibility:hidden; }
  .specimen[data-truncate="true"] { white-space:nowrap; text-overflow:ellipsis; }
  .specimen[data-clipping="self"] { overflow:hidden; }
  .clip-parent[data-clipping="ancestor"] { overflow:hidden; }
  .clip-parent { width:max-content; }
`
function sheet(css) {
  const s = new CSSStyleSheet()
  s.replaceSync(css)
  return s
}
const round = (x) => Math.round(x * 10000) / 10000

export class Lab {
  async init() {
    if (
      !CSS.supports(`text-box`, `trim-both cap alphabetic`) ||
      !CSS.supports(`font-size-adjust`, `cap-height 1`)
    ) {
      throw new Error(
        `This prototype requires native text-box and cap-height font-size-adjust support.`
      )
    }
    const [manifest, radix, candidate] = await Promise.all([
      fetch(`manifest.json`).then((r) => r.json()),
      fetch(`radix.css`).then((r) => r.text()),
      fetch(`candidate.css`).then((r) => r.text()),
    ])
    this.manifest = manifest
    this.radix = sheet(radix)
    this.candidate = sheet(candidate)
    this.fixtureSheet = sheet(fixtureCSS)
    this.themeSheets = new Map()
    await Promise.all(
      manifest.themes.map(async (theme) => {
        this.themeSheets.set(
          theme.id,
          sheet(await fetch(`legacy/${theme.file}`).then((r) => r.text()))
        )
      })
    )
    this.fontLoads = await Promise.all(
      manifest.fonts.flatMap((font) =>
        font.faces.map(async (face) => {
          const loaded = await document.fonts.load(
            `${face.weight} 64px '${font.family}'`
          )
          if (!loaded.length)
            throw new Error(
              `Font failed to register: ${font.family} ${face.weight}`
            )
          return {
            family: font.family,
            weight: face.weight,
            loaded: loaded.length,
          }
        })
      )
    )
    await document.fonts.ready
    this.canvas = document.createElement(`canvas`)
    this.ctx = this.canvas.getContext(`2d`)
    this.stage = document.createElement(`div`)
    Object.assign(this.stage.style, {
      position: `absolute`,
      left: `-20000px`,
      top: `0`,
    })
    document.body.append(this.stage)
    this.envelopes = {
      preserve: { over: 1.4, under: 0.5, bleed: 2 },
      cap: { over: 1.4, under: 0.5, bleed: 2 },
    }
    return this
  }
  themes() {
    return this.manifest.themes.filter((t) => t.active)
  }
  cases({ sizes = [1, 2, 3, 4, 5, 6, 7, 8, 9], allVariants = true } = {}) {
    return this.themes().flatMap((theme) =>
      Object.keys(theme.roles).flatMap((role) =>
        sizes.flatMap((size) =>
          (allVariants ? variants : variants.slice(0, 1)).map((variant) => ({
            theme: theme.id,
            role,
            size,
            variant: variant.id,
          }))
        )
      )
    )
  }
  fixture(
    config,
    mode = `current`,
    specimen = samples[0],
    parent = this.stage,
    clipping = `self`,
    safeLeading = false
  ) {
    const theme = this.manifest.themes.find((t) => t.id === config.theme)
    const variant = variants.find((v) => v.id === config.variant) || variants[0]
    const host = document.createElement(`div`)
    const shadow = host.attachShadow({ mode: `open` })
    shadow.adoptedStyleSheets = [
      this.radix,
      this.themeSheets.get(theme.id),
      this.fixtureSheet,
      this.candidate,
    ]
    const root = document.createElement(`div`)
    root.className = `radix-themes`
    const clipParent = document.createElement(`div`)
    clipParent.className = `clip-parent`
    clipParent.dataset.clipping = clipping
    const sample = document.createElement(
      config.role === `heading` ? `h2` : config.role === `code` ? `code` : `p`
    )
    sample.className = `specimen ${config.role === `heading` ? `rt-Heading` : config.role === `code` ? `rt-Code` : `rt-Text`} rt-r-size-${config.size}`
    sample.dataset.mode = `current`
    sample.dataset.clipping = clipping
    sample.dataset.truncate = String(!!specimen.truncate)
    sample.dataset.safeLeading = `false`
    const unit =
      theme.textStyles[config.size - 1].fontSize *
      (config.role === `code` && innerWidth < 768 ? 0.95 : 1)
    const envelope = this.envelopes[mode] || this.envelopes.preserve
    sample.style.cssText = `--unit:${unit}px;--over:${envelope.over};--under:${envelope.under};--left:${envelope.left || 0};--right:${envelope.right || 0};--bleed:${envelope.bleed}px;--test-width:${specimen.width || 620}px;--weight:${variant.weight};--style:${variant.style};`
    const first = document.createElement(`span`),
      last = document.createElement(`span`),
      content = document.createElement(`span`)
    first.className = last.className = `baseline`
    content.className = `content`
    content.textContent = specimen.text
    const capProbe = document.createElement(`span`)
    capProbe.className = `cap-probe`
    sample.append(first, content, last, capProbe)
    clipParent.append(sample)
    root.append(clipParent)
    shadow.append(root)
    parent.append(host)
    const cs = getComputedStyle(sample)
    sample.style.setProperty(`--original-leading`, cs.lineHeight)
    sample.style.setProperty(`--original-inline-start`, cs.paddingInlineStart)
    sample.style.setProperty(`--original-inline-end`, cs.paddingInlineEnd)
    sample.dataset.mode = mode
    sample.dataset.safeLeading = String(safeLeading)
    return {
      host,
      shadow,
      root,
      sample,
      clipParent,
      first,
      last,
      content,
      capProbe,
      unit,
      mode,
      config,
      specimen,
      remove: () => host.remove(),
    }
  }
  fontInfo(f) {
    const cs = getComputedStyle(f.sample)
    const font = this.manifest.fonts.find((font) =>
      cs.fontFamily
        .split(`,`)
        .some((part) => part.trim().replace(/^['"]|['"]$/g, ``) === font.family)
    )
    const weight = Number(cs.fontWeight)
    const face =
      font &&
      (font.faces.find((face) => face.weight === weight) || font.faces[0])
    let ratio = face?.capRatio
    if (!ratio) {
      const probe = document.createElement(`div`)
      probe.style.cssText = `position:absolute;visibility:hidden;font: ${cs.fontStyle} ${cs.fontWeight} 1000px ${cs.fontFamily};height:1cap;`
      f.shadow.append(probe)
      ratio = probe.getBoundingClientRect().height / 1000
      probe.remove()
    }
    const em =
      parseFloat(cs.fontSize) *
      (cs.fontSizeAdjust === `cap-height 1` ? 1 / ratio : 1)
    this.ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${em}px ${cs.fontFamily}`
    this.ctx.fontKerning = cs.fontKerning
    this.ctx.letterSpacing =
      cs.letterSpacing === `normal` ? `0px` : cs.letterSpacing
    return { cs, font, face, ratio, em }
  }
  measure(f) {
    const { cs, font, face, ratio, em } = this.fontInfo(f)
    const rect = f.sample.getBoundingClientRect()
    const first = f.first.getBoundingClientRect().top - rect.top
    const last = f.last.getBoundingClientRect().top - rect.top
    const lines = f.specimen.text
      .split(`\n`)
      .map((text) => this.ctx.measureText(text))
    const ascent = Math.max(...lines.map((m) => m.actualBoundingBoxAscent))
    const descent = Math.max(...lines.map((m) => m.actualBoundingBoxDescent))
    const range = new Range()
    range.selectNodeContents(f.content)
    const widths = [...range.getClientRects()].map((r) => r.width)
    const leading = parseFloat(cs.lineHeight)
    return {
      font: font?.family || cs.fontFamily,
      mode: f.mode,
      unit: f.unit,
      height: round(rect.height),
      baseline: round(first),
      lastBaseline: round(last),
      inlineOrigin: round(f.first.getBoundingClientRect().left - rect.left),
      lineHeight: leading,
      lines: Math.round((last - first) / leading) + 1,
      capHeight: round(f.capProbe.getBoundingClientRect().height),
      fontSize: parseFloat(cs.fontSize),
      usedEm: round(em),
      width: round(Math.max(0, ...widths)),
      ascent: round(ascent),
      descent: round(descent),
      clippedTop: round(Math.max(0, ascent - first)),
      clippedBottom: round(Math.max(0, last + descent - rect.height)),
      internalOverlap:
        last > first ? round(Math.max(0, ascent + descent - leading)) : 0,
      syntheticItalic:
        cs.fontStyle === `italic` &&
        !font?.faces.some((face) => face.style === `italic`),
      syntheticBold:
        !!font &&
        !font.faces.some((face) => face.weight === Number(cs.fontWeight)),
      missingCharacters: face
        ? [...new Set(f.specimen.text.replace(/\s/g, ``))]
            .filter((c) => !face.points.includes(c.codePointAt(0)))
            .join(``)
        : null,
    }
  }
  async calibrate() {
    const extremes = { preserve: [], cap: [] }
    for (const config of this.cases({ sizes: [9] })) {
      const f = this.fixture(config, `current`, samples[0], this.stage, `none`)
      const { cs, font, face, ratio, em } = this.fontInfo(f)
      const charset = face
        ? String.fromCodePoint(...face.points)
        : Array.from({ length: 224 }, (_, i) =>
            String.fromCodePoint(i + 32)
          ).join(``)
      // Measure mapped characters separately: concatenating a font's cmap
      // invents sequences of combining marks and gives meaningless extremes.
      const ink = [...charset].map((char) => ({
        char,
        m: this.ctx.measureText(/\p{Mark}/u.test(char) ? `A${char}` : char),
      }))
      for (const sample of samples)
        for (const line of sample.text.split(`\n`))
          ink.push({ char: line, m: this.ctx.measureText(line) })
      const top = ink.reduce((a, b) =>
        a.m.actualBoundingBoxAscent > b.m.actualBoundingBoxAscent ? a : b
      )
      const bottom = ink.reduce((a, b) =>
        a.m.actualBoundingBoxDescent > b.m.actualBoundingBoxDescent ? a : b
      )
      const current = {
        config,
        font: font?.family || cs.fontFamily,
        over: top.m.actualBoundingBoxAscent / f.unit,
        under: bottom.m.actualBoundingBoxDescent / f.unit,
        left:
          Math.max(0, ...ink.map((x) => x.m.actualBoundingBoxLeft)) / f.unit,
        right:
          Math.max(
            0,
            ...ink.map((x) => x.m.actualBoundingBoxRight - x.m.width)
          ) / f.unit,
        topGlyph: top.char,
        bottomGlyph: bottom.char,
      }
      extremes.preserve.push(current)
      const scale = f.unit / ratio / em
      extremes.cap.push({
        ...current,
        over: current.over * scale,
        under: current.under * scale,
        left: current.left * scale,
        right: current.right * scale,
      })
      f.remove()
    }
    for (const mode of [`preserve`, `cap`]) {
      const rows = extremes[mode]
      this.envelopes[mode] = {
        over: Math.ceil(Math.max(1, ...rows.map((r) => r.over)) * 100) / 100,
        under: Math.ceil(Math.max(0, ...rows.map((r) => r.under)) * 100) / 100,
        left: Math.ceil(Math.max(0, ...rows.map((r) => r.left)) * 100) / 100,
        right: Math.ceil(Math.max(0, ...rows.map((r) => r.right)) * 100) / 100,
        bleed: 2,
        tallest: [...rows].sort((a, b) => b.over - a.over).slice(0, 8),
        deepest: [...rows].sort((a, b) => b.under - a.under).slice(0, 8),
      }
    }
    this.extremes = extremes
    return this.envelopes
  }
  async suite({ sizes, allVariants = true } = {}) {
    const rows = []
    for (const config of this.cases({ sizes, allVariants })) {
      for (const specimen of samples) {
        const modes = {}
        for (const mode of [`current`, `preserve`, `cap`]) {
          const f = this.fixture(config, mode, specimen)
          modes[mode] = this.measure(f)
          f.remove()
        }
        rows.push({ ...config, sample: specimen.id, modes })
      }
    }
    return rows
  }
}
