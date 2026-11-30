import { Lab, variants, samples } from "./engine.js"
const $ = (id) => document.getElementById(id)
const lab = await new Lab().init()
window.lab = lab
window.labReady = false
await lab.calibrate()
const themeSelect = $(`theme`)
for (const theme of lab.themes()) {
  const option = new Option(
    `${theme.extra ? `Extra import: ` : ``}${theme.roles.heading || theme.roles.body} / ${theme.roles.body}`,
    theme.id
  )
  themeSelect.add(option)
}
for (let i = 1; i <= 9; i++)
  $(`size`).add(
    new Option(
      `${i} · ${lab.themes()[0].textStyles[i - 1].fontSize}px cap`,
      String(i)
    )
  )
for (const variant of variants)
  $(`variant`).add(new Option(variant.id, variant.id))
for (const sample of samples) $(`sample`).add(new Option(sample.id, sample.id))
$(`theme`).value = `playfair`
$(`size`).value = `9`
$(`variant`).value = `bold`
const clipAmount = (m) => Math.max(m.clippedTop, m.clippedBottom)
const fmt = (n) => `${n.toFixed(2)}px`
function render() {
  const theme = lab.themes().find((t) => t.id === themeSelect.value)
  if (!theme.roles[$(`role`).value]) $(`role`).value = `body`
  const config = {
    theme: theme.id,
    role: $(`role`).value,
    size: Number($(`size`).value),
    variant: $(`variant`).value,
  }
  const specimen = samples.find((s) => s.id === $(`sample`).value)
  const comparison = $(`comparison`)
  comparison.replaceChildren()
  const measurements = []
  for (const [mode, title] of [
    [`current`, `Current generator`],
    [`preserve`, `Preserve appearance`],
    [`cap`, `Normalize cap size`],
  ]) {
    const column = document.createElement(`article`)
    column.className = `column`
    const label = document.createElement(`div`)
    label.className = `label`
    label.textContent = title
    const well = document.createElement(`div`)
    well.className = `well`
    column.append(label, well)
    comparison.append(column)
    const width = Math.max(80, Math.floor(well.clientWidth - 24))
    const f = lab.fixture(
      config,
      mode,
      { ...specimen, width: Math.min(specimen.width || 620, width) },
      well,
      $(`clipping`).value,
      mode !== `current` && $(`leading`).checked
    )
    const guard =
      Math.max(
        ...Object.values(lab.envelopes).map(
          (e) => (e.left + e.right) * f.unit + 2 * e.bleed
        )
      ) +
      parseFloat(f.sample.style.getPropertyValue(`--original-inline-start`)) +
      parseFloat(f.sample.style.getPropertyValue(`--original-inline-end`))
    // All columns receive the same content width and enough outside room for
    // the candidate's inline guards, so scrolling does not hide the box edge.
    f.sample.style.setProperty(
      `--test-width`,
      `${Math.min(specimen.width || 620, Math.max(80, width - guard))}px`
    )
    f.shadow.adoptedStyleSheets = [
      ...f.shadow.adoptedStyleSheets,
      (() => {
        const s = new CSSStyleSheet()
        s.replaceSync(
          `.specimen{background:#eef0df !important;outline:1px solid #b5beab}.baseline{position:relative}.baseline::after{content:'';position:absolute;left:0;top:0;width:12px;border-top:1px solid #a83e2e}`
        )
        return s
      })(),
    ]
    const m = lab.measure(f)
    measurements.push(m)
    const dl = document.createElement(`dl`)
    dl.className = `measurements`
    const values = [
      ["Cap height", fmt(m.capHeight)],
      ["Box height", fmt(m.height)],
      ["First baseline", fmt(m.baseline)],
      ["Baseline spacing", fmt(m.lineHeight)],
      ["Lines", String(m.lines)],
      [
        "Clipped above / below",
        `${fmt(m.clippedTop)} / ${fmt(m.clippedBottom)}`,
      ],
      ["Potential line overlap", fmt(m.internalOverlap)],
    ]
    for (const [name, value] of values) {
      const dt = document.createElement(`dt`),
        dd = document.createElement(`dd`)
      dt.textContent = name
      dd.textContent = value
      if (name.startsWith(`Clipped`))
        dd.className = clipAmount(m) > 0.5 ? `bad` : `good`
      dl.append(dt, dd)
    }
    column.append(dl)
  }
  $(`context`).textContent =
    `${theme.roles[config.role]} · ${config.role} · ${config.variant} · ${measurements[0].syntheticItalic ? `browser-synthesized italic · ` : ``}preserved width delta ${fmt(measurements[1].width - measurements[0].width)}; cap-normalized width delta ${fmt(measurements[2].width - measurements[0].width)}.`
}
for (const id of [
  `theme`,
  `role`,
  `size`,
  `variant`,
  `sample`,
  `clipping`,
  `leading`,
])
  $(id).addEventListener(`change`, render)
$(`coverage`).textContent =
  `${lab.manifest.fonts.length} imported families · ${lab.themes().filter((t) => !t.extra).length} demo themes`
$(`envelope`).textContent =
  `Shared cap envelope: +${lab.envelopes.cap.over.toFixed(2)} above baseline / ${lab.envelopes.cap.under.toFixed(2)} below; 2px raster allowance.`
render()
let resizeTimer
addEventListener(`resize`, () => {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(render, 150)
})
try {
  const response = await fetch(`results/results.json`)
  if (response.ok) {
    const results = await response.json()
    lab.savedResults = results
    $(`summary`).textContent = results.summaryText
    const audit = $(`audit`)
    for (const row of results.rows.filter(
      (r) => r.size === 9 && r.sample === `accents` && r.viewport === 1200
    )) {
      const tr = document.createElement(`tr`)
      const vals = [
        row.theme,
        row.role,
        row.variant,
        ...[`current`, `preserve`, `cap`].map(
          (mode) => `${clipAmount(row.modes[mode]).toFixed(2)}px`
        ),
      ]
      vals.forEach((v, i) => {
        const td = document.createElement(`td`)
        td.textContent = v
        if (i > 2) td.className = parseFloat(v) > 0.5 ? `bad` : `good`
        tr.append(td)
      })
      audit.append(tr)
    }
  }
} catch {}
window.labReady = true
