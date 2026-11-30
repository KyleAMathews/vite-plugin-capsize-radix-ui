const fs = require(`node:fs`)
const path = require(`node:path`)
const os = require(`node:os`)
const assert = require(`node:assert/strict`)
const { chromium, firefox, webkit } = require(`playwright`)
const { PNG } = require(`pngjs`)
const { selectValue } = require(`./select-helpers.cjs`)
const root = path.resolve(__dirname, `../prototype/dist/demo`)
const output = path.join(root, `results`)
fs.mkdirSync(output, { recursive: true })
const url = new URL(
  `demo/index.html`,
  `${process.env.PROTOTYPE_URL || `http://127.0.0.1:4175`}/`
).href
const inventory = JSON.parse(
  fs.readFileSync(path.join(root, `manifest.json`), `utf8`)
)
const selectedFonts = inventory.fonts.filter(
  (f) =>
    !process.env.DEMO_FONTS || process.env.DEMO_FONTS.split(`,`).includes(f.id)
)
assert.ok(selectedFonts.length, `No demo fonts selected`)
const report = {
  date: new Date().toISOString(),
  integration: process.env.DEMO_INTEGRATION || `radix`,
  url,
  browsers: [],
  rows: [],
  paint: [],
  interactions: [],
  errors: [],
  sourceMetricDeviations: [],
  limits: [
    `Control paint compares outer-frame stress at extended profiles/DPR1. Native editor internal paint remains unverified because reference/candidate retain its inner viewport; no universal glyph guarantee.`,
    `Source cap and physical-em probes compare each selected face at the independently predicted apparent size; line height uses deterministic Inter-reference geometry.`,
  ],
}
const ratio = 1490 / 2048
function near(actual, expected, label, tolerance = 0.11) {
  assert.ok(
    Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance,
    `${label}: ${actual} vs ${expected}`
  )
}
function firefoxPath() {
  if (process.env.FIREFOX_PATH) return process.env.FIREFOX_PATH
  if (fs.existsSync(firefox.executablePath())) return undefined
  const cache = path.join(os.homedir(), `Library/Caches/ms-playwright`)
  if (!fs.existsSync(cache)) return undefined
  return fs
    .readdirSync(cache)
    .filter((n) => /^firefox-\d+$/.test(n))
    .sort((a, b) => Number(b.split(`-`)[1]) - Number(a.split(`-`)[1]))
    .map((n) =>
      path.join(cache, n, `firefox/Nightly.app/Contents/MacOS/firefox`)
    )
    .find((file) => fs.existsSync(file))
}
async function ready(page, expected = {}) {
  await page.waitForFunction(
    (expected) => {
      const s = window.typographyDemo?.getState()
      return (
        s?.ready &&
        Object.entries(expected).every(
          ([key, value]) => s.settings[key] === value
        )
      )
    },
    expected,
    { timeout: 30000 }
  )
}
async function change(page, settings) {
  await page.evaluate(
    (settings) => window.typographyDemo.setSettings(settings),
    settings
  )
  await ready(page, settings)
}
async function measurements(page) {
  return page.evaluate((inventory) => {
    const app = document.querySelector(`.typography`),
      state = window.typographyDemo.getState(),
      tokens = state.tokens
    const stage = document.createElement(`div`)
    stage.style.cssText = `position:fixed;left:-15000px;top:0;width:max-content;visibility:hidden;`
    document.body.append(stage)
    const native = (size, leading, weight = 400, family = `Inter`) => {
      const face = inventory.fonts
        .find((f) => f.family === family)
        ?.faces.find((f) => f.weight === weight && f.style === `normal`)
      const target = (1118 / 2048) ** (5 / 8) * (214949 / 238 / 2048) ** (3 / 8)
      const physical = face
        ? (size * target) /
          ((face.xHeight / face.unitsPerEm) ** (5 / 8) *
            (face.appearance.meanGlyphWidth / face.unitsPerEm) ** (3 / 8))
        : size
      const line =
        leading === `normal` ? (size * (1984 + 494)) / 2048 : size * leading
      const box = document.createElement(`div`)
      box.style.cssText = `all:initial;display:block;white-space:pre;width:max-content;padding:0;margin:0;border:0;font-family:${JSON.stringify(family)};font-size:${physical}px;font-weight:${weight};font-size-adjust:none;line-height:${line}px;`
      const first = document.createElement(`span`),
        last = document.createElement(`span`),
        cap = document.createElement(`span`)
      for (const marker of [first, last])
        marker.style.cssText = `display:inline-block;width:0;height:0;font-size:0;line-height:0;font-size-adjust:none;vertical-align:baseline;`
      cap.style.cssText = `position:absolute;width:0;height:1cap;`
      box.append(
        first,
        document.createTextNode(`Hg\n`),
        last,
        document.createTextNode(`Hg`),
        cap
      )
      stage.append(box)
      return {
        cap: cap.getBoundingClientRect().height,
        physical: parseFloat(getComputedStyle(box).fontSize),
        idealPhysical: physical,
        normalization: face ? `ready` : `unverified`,
        resource: face?.resource ?? null,
        lineHeight:
          last.getBoundingClientRect().top - first.getBoundingClientRect().top,
      }
    }
    const capOf = (element) => {
      const cap = document.createElement(`span`)
      cap.style.cssText = `position:absolute;width:0;height:1cap;visibility:hidden;`
      element.append(cap)
      const height = cap.getBoundingClientRect().height
      cap.remove()
      return height
    }
    try {
      const headingRows = tokens.map((token, index) => {
        const element = document.querySelector(
          `[data-testid="specimen-heading-${index + 1}"]`
        )
        const style = getComputedStyle(element),
          clone = element.cloneNode(false)
        clone.removeAttribute(`data-testid`)
        Object.assign(clone.style, {
          position: `fixed`, left: `-12000px`, top: `0`,
          width: `max-content`, whiteSpace: `pre`, visibility: `hidden`,
        })
        const first = document.createElement(`span`),
          last = document.createElement(`span`)
        for (const marker of [first, last])
          marker.style.cssText = `display:inline-block;width:0;height:0;font-size:0;line-height:0;font-size-adjust:none;vertical-align:baseline;`
        clone.append(
          first,
          document.createTextNode(`Hg\n`),
          last,
          document.createTextNode(`Hg`)
        )
        element.parentElement.append(clone)
        const bounds = clone.getBoundingClientRect(),
          a = first.getBoundingClientRect().top,
          b = last.getBoundingClientRect().top
        const result = {
          size: token.fontSize,
          cap: capOf(element),
          physical: parseFloat(style.fontSize),
          lineHeight: b - a,
          computedLineHeight: Number.parseFloat(style.lineHeight),
          above: a - bounds.top,
          below: bounds.bottom - b,
          family: style.fontFamily,
          weight: style.fontWeight,
          native: native(
            token.fontSize,
            state.settings.headingLeading,
            Number(style.fontWeight),
            state.settings.heading
          ),
        }
        clone.remove()
        return result
      })
      const host = document.createElement(`div`),
        p = document.createElement(`p`),
        first = document.createElement(`span`),
        last = document.createElement(`span`)
      host.className = `type-prose`
      host.style.cssText = `position:fixed;left:-12000px;top:0;width:max-content;visibility:hidden;`
      p.style.whiteSpace = `pre`
      for (const marker of [first, last])
        marker.style.cssText = `display:inline-block;width:0;height:0;font-size:0;line-height:0;font-size-adjust:none;vertical-align:baseline;`
      p.append(
        first,
        document.createTextNode(`Hg\n`),
        last,
        document.createTextNode(`Hg`)
      )
      host.append(p)
      app.append(host)
      const rect = p.getBoundingClientRect(),
        a = first.getBoundingClientRect().top,
        b = last.getBoundingClientRect().top
      const body = {
        family: getComputedStyle(p).fontFamily,
        cap: capOf(p),
        physical: parseFloat(getComputedStyle(p).fontSize),
        lineHeight: b - a,
        above: a - rect.top,
        below: rect.bottom - b,
        native: native(
          tokens[2].fontSize,
          state.settings.leading,
          400,
          state.settings.body
        ),
      }
      host.remove()
      return {
        family: state.settings.body,
        headingFamily: state.settings.heading,
        loaded: [...document.fonts]
          .filter((f) => f.status === `loaded`)
          .map((f) => ({ family: f.family, weight: f.weight, style: f.style })),
        size: tokens[2].fontSize,
        leading: state.settings.leading,
        headingLeading: state.settings.headingLeading,
        profile: state.options.profile,
        headingRows,
        body,
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
      }
    } finally {
      stage.remove()
    }
  }, inventory)
}
function judge(row) {
  const label = `${row.browser}/${row.family}/${row.size}/${row.leading}`
  const capTolerance = 0.06
  // Firefox's Q10 font-size stages are independently documented by the code
  // receiver (specified/font.rs); keep this CSS-em sanity bound separate from
  // the unchanged0.06px source-cap and line-height comparisons.
  const emBound = (expected) =>
    row.browser === `firefox`
      ? 2 ** (Math.floor(Math.log2(expected)) - 10) +
        1 / 120 +
        expected / 2 ** 24
      : 0.06
  const checkCap = (actual, expected, role) => {
    if (Math.abs(actual - expected) > 0.06)
      report.sourceMetricDeviations.push({
        browser: row.browser,
        family: row.family,
        size: row.size,
        leading: row.leading,
        role,
        actual,
        expected,
        delta: actual - expected,
      })
    near(actual, expected, `${label} ${role} cap`, capTolerance)
  }
  for (const [i, h] of row.headingRows.entries()) {
    checkCap(h.cap, h.native.cap, `heading${i + 1}`)
    near(
      h.physical,
      h.native.physical,
      `${label} heading${i + 1} physical em`,
      emBound(h.native.idealPhysical)
    )
    near(
      h.lineHeight,
      h.native.lineHeight,
      `${label} heading${i + 1} line height`,
      0.06
    )
    near(
      h.computedLineHeight,
      h.native.lineHeight,
      `${label} heading${i + 1} computed line height`,
      0.06
    )
    near(
      h.above,
      row.profile.above * h.size * ratio + row.profile.bleed,
      `${label} heading${i + 1} top`,
      0.16
    )
    near(
      h.below,
      row.profile.below * h.size * ratio + row.profile.bleed,
      `${label} heading${i + 1} bottom`,
      0.16
    )
    assert.equal(
      h.family.replaceAll(`"`, ``),
      row.headingFamily,
      `${label} selected heading family`
    )
  }
  assert.equal(
    row.body.family.replaceAll(`"`, ``),
    row.family,
    `${label} selected body family`
  )
  assert.ok(
    row.loaded.some(
      (f) => f.family.replaceAll(`"`, ``) === row.family && f.style === `normal`
    ),
    `${label} selected face loaded`
  )
  checkCap(row.body.cap, row.body.native.cap, `body`)
  near(
    row.body.physical,
    row.body.native.physical,
    `${label} body physical em`,
    emBound(row.body.native.idealPhysical)
  )
  near(
    row.body.lineHeight,
    row.body.native.lineHeight,
    `${label} body line height`,
    0.06
  )
  near(
    row.body.above,
    row.profile.above * row.size * ratio + row.profile.bleed,
    `${label} first-line exterior`
  )
  near(
    row.body.below,
    row.profile.below * row.size * ratio + row.profile.bleed,
    `${label} last-line exterior`
  )
  assert.ok(!row.overflow, `${label} page overflows`)
}
function paintDifference(reference, candidate) {
  const a = PNG.sync.read(reference),
    b = PNG.sync.read(candidate)
  assert.equal(a.width, b.width)
  assert.equal(a.height, b.height)
  let ink = 0,
    missing = 0,
    changed = 0
  for (let i = 0; i < a.data.length; i += 4) {
    const dark = 255 - Math.min(a.data[i], a.data[i + 1], a.data[i + 2])
    if (dark >= 32) ink++
    const other = 255 - Math.min(b.data[i], b.data[i + 1], b.data[i + 2])
    if (dark >= 32 && other < 32) missing++
    if (
      Math.max(
        ...[0, 1, 2].map((c) => Math.abs(a.data[i + c] - b.data[i + c]))
      ) > 16
    )
      changed++
  }
  return { ink, missing, changed }
}
// A receiver that adds ink must fail just as one that loses ink does.
{
  const white = new PNG({ width: 1, height: 1 }),
    black = new PNG({ width: 1, height: 1 })
  white.data.fill(255)
  black.data.fill(0)
  black.data[3] = 255
  assert.equal(
    paintDifference(PNG.sync.write(white), PNG.sync.write(black)).changed,
    1
  )
  assert.equal(
    paintDifference(PNG.sync.write(black), PNG.sync.write(white)).missing,
    1
  )
}
async function controlPaint(page, kind, positive = false) {
  const original = await page.evaluate(
    ({ kind }) => {
      const source = document.querySelector(
        kind === `input`
          ? `.component-sampler :is(.rt-TextFieldRoot, .MuiInputBase-root, .demo-base-input-frame)`
          : `.component-sampler :is(.rt-Button, .MuiButton-root, .demo-base-button)`
      )
      const theme = document.querySelector(`.typography`),
        frame = document.createElement(`div`),
        clone = source.cloneNode(true)
      frame.id = `paint-fixture`
      frame.className = theme.className
      if (theme.hasAttribute(`data-typography-scope`))
        frame.setAttribute(`data-typography-scope`, ``)
      frame.style.cssText = `position:fixed;left:32px;top:32px;width:660px;height:256px;min-height:0;background:white;color:black;z-index:2147483647;isolation:isolate;border:0;margin:0;padding:0;overflow:hidden;border-radius:0;`
      clone.id = `paint-control`
      clone.style.cssText = `position:absolute;left:25px;width:610px;margin:0;border:0;border-radius:0;background:white;box-shadow:none;color:black;outline:0;caret-color:transparent;transition:none;overflow:hidden;`
      // Compare glyph paint; MUI's outline is a separate child fieldset.
      clone.querySelector(`.MuiOutlinedInput-notchedOutline`)?.remove()
      const input = clone.querySelector(`input`)
      if (input) {
        input.value = `ÁÉÍÓÚ ÅÄÖ Çgjpqy`
        input.style.color = `black`
        input.style.caretColor = `transparent`
        input.style.background = `white`
      }
      frame.append(clone)
      document.body.append(frame)
      const sourceInput = source.querySelector(`input`)
      const binding = sourceInput ? (() => {
        const style = getComputedStyle(sourceInput)
        return { family: style.fontFamily, weight: style.fontWeight,
          style: style.fontStyle, fontSize: style.fontSize, lineHeight: style.lineHeight }
      })() : null
      const height = clone.getBoundingClientRect().height
      clone.style.minHeight = `0`
      clone.style.height = `${height + 128}px`
      clone.style.top = `${(256 - height - 128) / 2}px`
      return { height, binding }
    },
    { kind }
  )
  const cloneBinding = () => page.locator(`#paint-control`).evaluate((control) => {
    const input = control.querySelector(`input`)
    if (!input) return null
    const style = getComputedStyle(input)
    return { family: style.fontFamily, weight: style.fontWeight,
      style: style.fontStyle, fontSize: style.fontSize, lineHeight: style.lineHeight }
  })
  try {
    const referenceBinding = await cloneBinding()
    assert.deepEqual(referenceBinding, original.binding, `Paint clone must retain source input face/physical size`)
    if (referenceBinding && report.integration === `base-ui`) {
      await page.waitForFunction(({ family, weight }) => [...document.fonts].some((f) =>
        f.family.replaceAll(`"`, ``) === family.replaceAll(`"`, ``).split(`,`)[0].trim() &&
        f.weight === weight && f.style === `normal` && f.status === `loaded`
      ), referenceBinding)
    }
    const clip = { x: 32, y: 32, width: 660, height: 256 }
    const reference = await page.screenshot({ clip, animations: `disabled` })
    await page.evaluate(
      ({ height }) => {
        const control = document.querySelector(`#paint-control`)
        control.style.height = `${height}px`
        control.style.top = `${(256 - height) / 2}px`
      },
      { height: positive ? 2 : original.height }
    )
    const candidateBinding = await cloneBinding()
    assert.deepEqual(candidateBinding, original.binding, `Paint candidate must retain source input face/physical size`)
    const candidate = await page.screenshot({ clip, animations: `disabled` })
    const difference = paintDifference(reference, candidate)
    if (difference.missing || difference.changed || process.env.DEMO_SAVE_PAINT) {
      const stem = `${process.env.DEMO_INTEGRATION || `radix`}-${kind}-${Date.now()}`
      fs.writeFileSync(path.join(output, `${stem}-reference.png`), reference)
      fs.writeFileSync(path.join(output, `${stem}-candidate.png`), candidate)
      fs.writeFileSync(path.join(output, `${stem}.json`), JSON.stringify({
        difference, original, positive,
        state: await page.evaluate(() => window.typographyDemo.getState().settings),
        geometry: await page.locator(`#paint-control`).evaluate((control) => ({
          outer: control.getBoundingClientRect().toJSON(),
          children: [...control.querySelectorAll(`*`)].map((e) => ({
            tag: e.tagName, className: e.className,
            rect: e.getBoundingClientRect().toJSON(),
            lineHeight: getComputedStyle(e).lineHeight,
            fontSize: getComputedStyle(e).fontSize,
          })),
        })),
      }, null, 2))
    }
    return {
      ...difference, height: original.height,
      inputPremise: original.binding ? {
        source: original.binding, reference: referenceBinding, candidate: candidateBinding,
        internalPaint: `unverified: comparison opens outer frame only`,
      } : null,
    }
  } finally {
    await page.evaluate(() =>
      document.querySelector(`#paint-fixture`)?.remove()
    )
  }
}
async function referenceAndInjection(page) {
  return page.evaluate(async () => {
    const { Typography } = await import(`./engine.js`),
      { measureInterReference } = await import(`./browser.js`)
    const sizes = [16, 31, 32, 16, 18.5],
      result = await measureInterReference(sizes),
      missing = await measureInterReference([16, 31], {
        family: `Unavailable-Inter-Reference`,
      })
    const host = document.createElement(`div`)
    host.id = `generic-test`
    host.className = `radix-themes`
    host.innerHTML = `<h1 id="receiving-heading" class="rt-Heading rt-r-size-3">Heading</h1><span id="receiving-bold-text" class="rt-Text rt-r-weight-bold">Bold interface text</span><strong id="receiving-strong" class="rt-Strong">Bold</strong><div class="type-prose"><code id="thin-letters">iiii</code><br/><code id="wide-letters">WWWW</code></div>`
    host.style.cssText = `position:fixed;left:-10000px;top:0;width:max-content;`
    document.body.append(host)
    try {
      const t = new Typography({
        codeFontFamily: [`monospace`],
        headerWeight: 400,
        boldWeight: 700,
        bodyColor: `#332211`,
        headerColor: `#224433`,
      })
      t.injectStyles(
        { adapter: `radix`, scope: `#generic-test` },
        `generic-test-style`
      )
      t.injectStyles(
        { adapter: `radix`, scope: `#generic-test` },
        `generic-test-style`
      )
      const widths = [
        document.querySelector(`#thin-letters`).getBoundingClientRect().width,
        document.querySelector(`#wide-letters`).getBoundingClientRect().width,
      ]
      return {
        reference: result,
        receiving: {
          boldTextWeight: getComputedStyle(
            document.querySelector(`#receiving-bold-text`)
          ).fontWeight,
          strongWeight: getComputedStyle(
            document.querySelector(`#receiving-strong`)
          ).fontWeight,
          headingColor: getComputedStyle(
            document.querySelector(`#receiving-heading`)
          ).color,
        },
        missing,
        widths,
        styleNodes: document.querySelectorAll(`[id="generic-test-style"]`)
          .length,
      }
    } finally {
      host.remove()
      document.getElementById(`generic-test-style`)?.remove()
    }
  })
}
async function interactions(page, name) {
  await page.getByRole(`tab`, { name: `Workspace`, exact: true }).click()
  await page.getByRole(`button`, { name: `New project`, exact: true }).click()
  await page
    .getByRole(`textbox`, { name: `Project name` })
    .fill(`A measured beginning`)
  await page
    .getByRole(`button`, { name: `Create project`, exact: true })
    .click()
  await page
    .getByRole(`textbox`, { name: `Search projects` })
    .fill(`A measured beginning`)
  assert.equal(await page.locator(`tbody tr`).count(), 1)
  await page
    .getByRole(`checkbox`, { name: `Select A measured beginning`, exact: true })
    .check()
  assert.ok(
    (await page.locator(`.section-heading`).first().innerText()).includes(
      `1 selected`
    )
  )
  await page.getByRole(`textbox`, { name: `Search projects` }).fill(``)
  const download = page.waitForEvent(`download`)
  await page
    .getByRole(`button`, { name: `Export theme CSS`, exact: true })
    .click()
  const saved = await download,
    downloadPath = await saved.path()
  assert.ok(
    fs
      .readFileSync(downloadPath, `utf8`)
      .includes(
        process.env.DEMO_INTEGRATION && process.env.DEMO_INTEGRATION !== `radix`
          ? `--type-heading-line-height-9`
          : `--heading-line-height-9`
      )
  )
  await page.getByRole(`tab`, { name: `Journal`, exact: true }).click()
  assert.equal(
    await page.locator(`.journal-view article.type-prose h1`).count(),
    1
  )
  report.interactions.push({
    browser: name,
    projectCreate: true,
    search: true,
    selection: true,
    cssExport: true,
    journal: true,
  })
}
async function main() {
  const wanted = (process.env.BROWSERS || `chromium,firefox,webkit`).split(`,`)
  for (const name of wanted) {
    const type = { chromium, firefox, webkit }[name]
    assert.ok(type, `Unknown browser ${name}`)
    const executablePath =
      name === `chromium`
        ? process.env.CHROME_PATH ||
          (process.platform === `darwin`
            ? `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`
            : undefined)
        : name === `firefox`
          ? firefoxPath()
          : undefined
    const browser = await type.launch({
      headless: true,
      ...(executablePath ? { executablePath } : {}),
    })
    try {
      const page = await browser.newPage({
        viewport: { width: 1440, height: 1100 },
        deviceScaleFactor: 1,
        reducedMotion: `reduce`,
      })
      page.on(`pageerror`, (e) =>
        report.errors.push({ browser: name, error: e.message })
      )
      await page.goto(url)
      await ready(page)
      if (process.env.DEMO_INTEGRATION)
        await selectValue(
          page,
          page.getByRole(`combobox`, { name: `Component library` }),
          process.env.DEMO_INTEGRATION
        )
      report.browsers.push({
        name,
        version: browser.version(),
        support: await page.evaluate(() => ({
          capHeight: CSS.supports(`font-size-adjust`, `cap-height 1`),
          textBox: CSS.supports(`text-box`, `trim-both cap alphabetic`),
        })),
      })
      await interactions(page, name)
      const handoff = await referenceAndInjection(page)
      assert.equal(handoff.reference.status, `ready`)
      assert.equal(handoff.missing.status, `unverified`)
      assert.deepEqual(handoff.missing.missingSizes, [16, 31])
      assert.equal(handoff.styleNodes, 1)
      assert.equal(handoff.receiving.boldTextWeight, `700`)
      assert.equal(handoff.receiving.strongWeight, `700`)
      assert.equal(handoff.receiving.headingColor, `rgb(34, 68, 51)`)
      near(
        handoff.widths[0],
        handoff.widths[1],
        `${name} generic monospace`,
        0.01
      )
      report.browsers.at(-1).handoff = handoff
      await page
        .getByRole(`tab`, { name: `Type specimen`, exact: true })
        .click()
      for (const font of selectedFonts) {
        for (const size of [16, 18.5])
          for (const leading of [`normal`, 1.37]) {
            await change(page, {
              body: font.family,
              heading: font.family,
              size,
              leading,
              headingLeading: leading === `normal` ? `normal` : 1.09,
              profile: `extended`,
            })
            const row = { browser: name, ...(await measurements(page)) }
            report.rows.push(row)
            if (report.integration === `base-ui`) {
              const prepared = JSON.parse(
                fs.readFileSync(path.join(root, `input-sources.json`), `utf8`)
              ).find((source) => source.sourceFamily === font.family.toLowerCase())
              row.preparedInput = prepared ? { status: prepared.status, family: prepared.family, sourceFamily: prepared.sourceFamily } : null
              assert.equal(prepared?.status, `ready`, `Missing prepared ${font.family}`)
              row.inputBinding = await page.locator(`.component-sampler .demo-base-input-frame input`).evaluate((input) => ({
                family: getComputedStyle(input).fontFamily, weight: getComputedStyle(input).fontWeight,
                style: getComputedStyle(input).fontStyle, fontSize: getComputedStyle(input).fontSize,
              }))
              await page.waitForFunction((family) => {
                const input = document.querySelector(`.component-sampler .demo-base-input-frame input`)
                if (!input) return false
                const selected = getComputedStyle(input).fontFamily.replaceAll(`"`, ``).split(`,`)[0].trim()
                return selected === family && [...document.fonts].some((face) =>
                  face.family.replaceAll(`"`, ``) === family && face.weight === `400` && face.style === `normal` && face.status === `loaded`
                )
              }, prepared.family)
              row.inputBinding = await page.locator(`.component-sampler .demo-base-input-frame input`).evaluate((input) => ({
                family: getComputedStyle(input).fontFamily,
                weight: getComputedStyle(input).fontWeight,
                style: getComputedStyle(input).fontStyle,
                fontSize: getComputedStyle(input).fontSize,
              }))
              assert.equal(row.inputBinding.family.replaceAll(`"`, ``).split(`,`)[0].trim(), prepared.family)
              assert.equal(row.inputBinding.weight, `400`)
              assert.equal(row.inputBinding.style, `normal`)
              const emTolerance = name === `firefox`
                ? 2 ** (Math.floor(Math.log2(row.body.native.idealPhysical)) - 10) + 0.003
                : 0.003
              near(parseFloat(row.inputBinding.fontSize), row.body.native.physical,
                `${name}/${font.family}/Base UI input physical em`, emTolerance)
            }
            judge(row)
            const paints = []
            for (const kind of [`input`, `button`]) {
              const result = await controlPaint(page, kind)
              assert.ok(
                result.ink > 20,
                `${name}/${font.family}/${kind}: no reference ink`
              )
              paints.push({
                browser: name,
                family: font.family,
                size,
                leading,
                kind,
                ...result,
              })
            }
            for (const paint of paints) {
              report.paint.push(paint)
              assert.equal(
                paint.missing,
                0,
                `${name}/${font.family}/${paint.kind}: clipped ink`
              )
              assert.equal(
                paint.changed,
                0,
                `${name}/${font.family}/${paint.kind}: changed ink`
              )
            }
          }
      }
      for (const kind of [`input`, `button`]) {
        const result = await controlPaint(page, kind, true)
        assert.ok(
          result.missing > 0,
          `${name}/${kind}: undersized control must lose ink`
        )
        report.browsers.at(-1)[`${kind}PositiveControl`] = result
      }
      for (const width of [390, 780]) {
        await page.setViewportSize({ width, height: 1000 })
        await page.getByRole(`tab`, { name: `Workspace`, exact: true }).click()
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1
          ),
          `${name}/${width}: workspace overflow`
        )
        await page.getByRole(`tab`, { name: `Journal`, exact: true }).click()
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1
          ),
          `${name}/${width}: journal overflow`
        )
      }
      console.log(
        `${name} ${browser.version()}: ${selectedFonts.length * 4} geometry rows, ${selectedFonts.length * 8} outer-frame paint pairs (native internal input paint remains unverified); interactions and mobile checks pass`
      )
    } finally {
      await browser.close()
    }
  }
  assert.deepEqual(report.errors, [])
}
main()
  .catch((error) => {
    report.failure = { message: error.message, stack: error.stack }
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => {
    fs.writeFileSync(
      path.join(
        output,
        process.env.DEMO_INTEGRATION
          ? `demo-${process.env.DEMO_INTEGRATION}.json`
          : `demo.json`
      ),
      JSON.stringify(report, null, 2)
    )
    console.log(
      `Saved ${path.join(output, process.env.DEMO_INTEGRATION ? `demo-${process.env.DEMO_INTEGRATION}.json` : `demo.json`)}`
    )
  })
