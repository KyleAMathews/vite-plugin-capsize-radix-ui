const fs = require(`node:fs`)
const path = require(`node:path`)
const assert = require(`node:assert/strict`)
const { chromium } = require(`playwright`)
const { PNG } = require(`pngjs`)
const output = path.resolve(
  process.env.PROTOTYPE_OUTPUT || path.join(__dirname, `dist`)
)
const target = process.env.PROTOTYPE_URL || `http://127.0.0.1:4175`
const resultsDir = path.join(output, `results`)
fs.mkdirSync(resultsDir, { recursive: true })
const macChrome = `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`
const executablePath =
  process.env.CHROME_PATH || (fs.existsSync(macChrome) ? macChrome : undefined)
const clip = (m) => Math.max(m.clippedTop, m.clippedBottom)
const csv = (value) => `"${String(value ?? ``).replaceAll(`"`, `""`)}"`
const summary = {
  geometryRows: 0,
  currentClipped: 0,
  preserveClipped: 0,
  capClipped: 0,
  widthFailures: 0,
  lineCountFailures: 0,
  fontSizeFailures: 0,
  baselineSpacingFailures: 0,
  capSizeFailures: 0,
  safeLeadingFailures: 0,
  currentOverlap: 0,
  preserveOverlap: 0,
  capOverlap: 0,
  missingGlyphRows: 0,
}

function pixels(
  png,
  refX,
  refY,
  testX,
  testY,
  width,
  height,
  scale = 1,
  testPNG = png
) {
  let ink = 0,
    missing = 0,
    changed = 0,
    absError = 0
  const w = Math.round(width * scale),
    h = Math.round(height * scale)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const a =
        ((Math.round(refY * scale) + y) * png.width +
          Math.round(refX * scale) +
          x) *
        4
      const b =
        ((Math.round(testY * scale) + y) * testPNG.width +
          Math.round(testX * scale) +
          x) *
        4
      const ai = 255 - png.data[a],
        bi = 255 - testPNG.data[b]
      if (ai > 32) ink++
      if (ai > 32 && ai - bi > 16) missing++
      if (Math.abs(ai - bi) > 16) changed++
      absError += Math.abs(ai - bi)
    }
  return {
    inkPixels: ink,
    missingPixels: missing,
    changedPixels: changed,
    absoluteError: absError,
    exact: absError === 0,
  }
}

async function main() {
  const browser = await chromium.launch({ executablePath, headless: true })
  const page = await browser.newPage({
    viewport: { width: 1200, height: 1100 },
  })
  const errors = []
  page.on(`pageerror`, (e) => errors.push(e.message))
  await page.goto(target)
  await page.waitForFunction(() => window.labReady, null, { timeout: 60000 })
  const manifest = await page.evaluate(() => lab.manifest)
  const envelopes = await page.evaluate(() => lab.envelopes)
  const browserVersion = browser.version()
  const retained = []
  const failures = []
  const groups = new Map()
  const csvFile = fs.createWriteStream(
    path.join(resultsDir, `measurements.csv`)
  )
  csvFile.write(
    [
      `viewport`,
      `theme`,
      `role`,
      `size`,
      `variant`,
      `sample`,
      `mode`,
      `font`,
      `capHeight`,
      `height`,
      `baseline`,
      `lineHeight`,
      `lines`,
      `width`,
      `clippedTop`,
      `clippedBottom`,
      `potentialLineOverlap`,
      `missingCharacters`,
    ].join(`,`) + `\n`
  )
  for (const viewport of [1200, 390]) {
    await page.setViewportSize({ width: viewport, height: 1100 })
    // Chunk by theme so the browser stays responsive and failures stay localized.
    const themes = await page.evaluate(() => lab.themes().map((t) => t.id))
    for (const theme of themes) {
      const chunk = await page.evaluate(async (theme) => {
        const { samples } = await import(`./engine.js`)
        const rows = []
        for (const config of lab.cases().filter((c) => c.theme === theme))
          for (const specimen of samples) {
            const modes = {}
            for (const mode of [`current`, `preserve`, `cap`]) {
              const f = lab.fixture(config, mode, specimen)
              modes[mode] = lab.measure(f)
              f.remove()
            }
            let safe
            if (specimen.id === `two-lines`) {
              safe = {}
              for (const mode of [`preserve`, `cap`]) {
                const f = lab.fixture(
                  config,
                  mode,
                  specimen,
                  lab.stage,
                  `ancestor`,
                  true
                )
                safe[mode] = lab.measure(f)
                f.remove()
              }
            }
            rows.push({ ...config, sample: specimen.id, modes, safe })
          }
        return rows
      }, theme)
      for (const row of chunk) {
        row.viewport = viewport
        summary.geometryRows++
        for (const mode of [`current`, `preserve`, `cap`]) {
          const m = row.modes[mode]
          if (clip(m) > 0.5) summary[`${mode}Clipped`]++
          if (m.internalOverlap > 0.5) summary[`${mode}Overlap`]++
          csvFile.write(
            [
              viewport,
              row.theme,
              row.role,
              row.size,
              row.variant,
              row.sample,
              mode,
              m.font,
              m.capHeight,
              m.height,
              m.baseline,
              m.lineHeight,
              m.lines,
              m.width,
              m.clippedTop,
              m.clippedBottom,
              m.internalOverlap,
              m.missingCharacters,
            ]
              .map(csv)
              .join(`,`) + `\n`
          )
        }
        const a = row.modes.current,
          b = row.modes.preserve,
          c = row.modes.cap
        if (Math.abs(a.width - b.width) > 0.05) {
          summary.widthFailures++
          failures.push({ ...row, reason: `preserved width` })
        }
        if (a.lines !== b.lines) {
          summary.lineCountFailures++
          failures.push({ ...row, reason: `preserved wrapping` })
        }
        if (a.lineHeight !== b.lineHeight) {
          summary.baselineSpacingFailures++
          failures.push({ ...row, reason: `preserved baseline spacing` })
        }
        if (a.fontSize !== b.fontSize) {
          summary.fontSizeFailures++
          failures.push({ ...row, reason: `preserved font size` })
        }
        if (Math.abs(c.capHeight - c.unit) > 0.12) {
          summary.capSizeFailures++
          failures.push({ ...row, reason: `normalized cap height` })
        }
        if (b.missingCharacters || c.missingCharacters)
          summary.missingGlyphRows++
        if (clip(b) > 0.5 || clip(c) > 0.5)
          failures.push({ ...row, reason: `candidate clipping` })
        if (row.safe)
          for (const m of Object.values(row.safe))
            if (clip(m) > 0.5 || m.internalOverlap > 0.5) {
              summary.safeLeadingFailures++
              failures.push({ ...row, reason: `safe leading` })
            }
        if (row.sample === `descenders`) {
          for (const mode of [`preserve`, `cap`]) {
            const key = `${viewport}:${row.role}:${row.size}:${mode}`
            if (!groups.has(key)) groups.set(key, [])
            groups.get(key).push({
              height: row.modes[mode].height,
              baseline: row.modes[mode].baseline,
            })
          }
        }
        if (row.size === 9 && row.sample === `accents`) retained.push(row)
      }
      console.log(
        `Geometry ${viewport}px: ${theme}; ${summary.geometryRows} cases`
      )
    }
  }
  await new Promise((resolve) => csvFile.end(resolve))
  const spreads = [...groups].map(([key, rows]) => ({
    key,
    height:
      Math.max(...rows.map((r) => r.height)) -
      Math.min(...rows.map((r) => r.height)),
    baseline:
      Math.max(...rows.map((r) => r.baseline)) -
      Math.min(...rows.map((r) => r.baseline)),
  }))
  summary.maxSharedHeightSpread = Math.max(...spreads.map((r) => r.height))
  summary.maxSharedBaselineSpread = Math.max(...spreads.map((r) => r.baseline))

  // Independent raster oracle: align actual DOM baselines, then compare paint.
  // Every active theme/role/face is included, at the largest scale.
  const raster = []
  for (const dpr of [1, 2]) {
    const pixelPage = await browser.newPage({
      viewport: { width: 2700, height: 840 },
      deviceScaleFactor: dpr,
    })
    pixelPage.on(`pageerror`, (e) => errors.push(e.message))
    await pixelPage.goto(target)
    await pixelPage.waitForFunction(() => window.labReady, null, {
      timeout: 60000,
    })
    const configs = await pixelPage.evaluate(() => lab.cases({ sizes: [9] }))
    const selected =
      dpr === 1
        ? configs
        : configs.filter(
            (c) =>
              [
                `playfair`,
                `rosario-crimson`,
                `alegreya`,
                `system`,
                `bodoni`,
                `merriweather`,
              ].includes(c.theme) && c.role === `heading`
          )
    await pixelPage.evaluate(() => {
      document.querySelector(`main`).style.display = `none`
      document.body.style.cssText = `margin:0;background:white`
      const stage = document.createElement(`div`)
      stage.id = `raster-stage`
      stage.style.cssText = `position:absolute;left:0;top:0;width:2700px;height:840px;background:white`
      document.body.append(stage)
    })
    for (const config of selected)
      for (const specimen of [
        { id: `accents-descenders`, text: `Ágypqj fi` },
        { id: `inline-overhangs`, text: `jÁf` },
      ]) {
        const geo = await pixelPage.evaluate(
          ({ config, specimen }) => {
            const stage = document.getElementById(`raster-stage`)
            stage.replaceChildren()
            const measurements = []
            for (const [row, clipping] of [
              `none`,
              `self`,
              `ancestor`,
            ].entries())
              for (const [col, mode] of [
                `current`,
                `preserve`,
                `cap`,
              ].entries()) {
                const f = lab.fixture(
                  config,
                  mode,
                  { ...specimen, width: 620 },
                  stage,
                  clipping
                )
                // Use unrounded layout coordinates. Rounding by even 0.0001px can
                // cross a 1/64px layout boundary and change antialiasing.
                const origin = f.first.getBoundingClientRect(),
                  box = f.sample.getBoundingClientRect()
                Object.assign(f.host.style, {
                  position: `absolute`,
                  left: `${col * 900 + 200 - (origin.left - box.left)}px`,
                  top: `${row * 280 + 180 - (origin.top - box.top)}px`,
                  width: `620px`,
                })
                measurements.push({ mode, clipping, ...lab.measure(f) })
              }
            return measurements
          },
          { config, specimen }
        )
        const buffer = await pixelPage.screenshot({ animations: `disabled` })
        const png = PNG.sync.read(buffer)
        const row = { ...config, sample: specimen.id, dpr, geometry: geo }
        for (const [col, mode] of [`current`, `preserve`, `cap`].entries()) {
          for (const [index, kind] of [`self`, `ancestor`].entries())
            row[`${mode}_${kind}`] = pixels(
              png,
              col * 900,
              0,
              col * 900,
              (index + 1) * 280,
              900,
              280,
              dpr
            )
        }
        // Compare appearance at the SAME screen coordinates. Even a 900px
        // translation can change Chrome's glyph-position float rounding.
        // Keep the three-column image above for clipping and contact sheets.
        await pixelPage.evaluate(() => {
          const stage = document.getElementById(`raster-stage`)
          stage.children[0].style.visibility = `hidden`
          const preserved = stage.children[1]
          preserved.style.left = `${preserved.getBoundingClientRect().left - 900}px`
        })
        const registered = PNG.sync.read(
          await pixelPage.screenshot({
            animations: `disabled`,
            clip: { x: 0, y: 0, width: 900, height: 280 },
          })
        )
        row.preservedAppearance = pixels(
          png,
          0,
          0,
          0,
          0,
          900,
          280,
          dpr,
          registered
        )
        raster.push(row)
        if (
          dpr === 1 &&
          specimen.id === `accents-descenders` &&
          config.role === `heading` &&
          config.variant === `bold` &&
          [`playfair`, `rosario-crimson`, `alegreya`, `bodoni`].includes(
            config.theme
          )
        )
          fs.writeFileSync(
            path.join(resultsDir, `${config.theme}-raster.png`),
            buffer
          )
        if (raster.length % 40 === 0)
          console.log(`Raster: ${raster.length} theme/role/face combinations`)
      }
    await pixelPage.close()
  }
  summary.rasterCases = raster.length
  summary.rasterPreserveExact = raster.filter(
    (r) => r.preservedAppearance.exact
  ).length
  summary.rasterAppearanceFailures = raster.filter(
    (r) => r.preservedAppearance.changedPixels > 0
  ).length
  summary.rasterCurrentClip = raster.filter(
    (r) =>
      r.current_self.missingPixels > 0 || r.current_ancestor.missingPixels > 0
  ).length
  summary.rasterPreserveClip = raster.filter(
    (r) =>
      r.preserve_self.missingPixels > 0 || r.preserve_ancestor.missingPixels > 0
  ).length
  summary.rasterCapClip = raster.filter(
    (r) => r.cap_self.missingPixels > 0 || r.cap_ancestor.missingPixels > 0
  ).length
  fs.writeFileSync(
    path.join(resultsDir, `raster.json`),
    JSON.stringify(raster, null, 2)
  )
  fs.writeFileSync(
    path.join(resultsDir, `failures.json`),
    JSON.stringify(failures.slice(0, 100), null, 2)
  )
  await page.setViewportSize({ width: 390, height: 1100 })
  await page.waitForTimeout(250)
  summary.mobileOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > innerWidth
  )
  const summaryText = `${summary.geometryRows.toLocaleString()} layout cases; ${manifest.fonts.length} imported font families; current clipping in ${summary.currentClipped.toLocaleString()} cases, preserved candidate ${summary.preserveClipped}, cap-normalized candidate ${summary.capClipped}. ${summary.rasterCases} independent raster cases.`
  const results = {
    browserVersion,
    date: new Date().toISOString(),
    manifestNotes: manifest.notes,
    envelopes,
    summary,
    summaryText,
    rows: retained,
    errors,
  }
  fs.writeFileSync(
    path.join(resultsDir, `results.json`),
    JSON.stringify(results, null, 2)
  )
  fs.writeFileSync(path.join(resultsDir, `report.md`), report(results, raster))
  await page.setViewportSize({ width: 1440, height: 1100 })
  await page.reload()
  await page.waitForFunction(() => window.labReady, null, { timeout: 60000 })
  await page.screenshot({
    path: path.join(output, `preview.png`),
    fullPage: true,
  })
  console.log(JSON.stringify({ summary, errors, output }, null, 2))
  await browser.close()
  assert.equal(errors.length, 0, `Browser exceptions`)
  assert.equal(summary.preserveClipped, 0, `Preserving candidate clips`)
  assert.equal(summary.capClipped, 0, `Cap-normalized candidate clips`)
  assert.equal(summary.widthFailures, 0, `Preserved widths differ`)
  assert.equal(summary.lineCountFailures, 0, `Preserved wraps differ`)
  assert.equal(summary.fontSizeFailures, 0, `Preserved font sizes differ`)
  assert.equal(
    summary.baselineSpacingFailures,
    0,
    `Preserved baseline spacing differs`
  )
  assert.equal(summary.missingGlyphRows, 0, `Corpus contains missing glyphs`)
  assert.equal(
    summary.rasterAppearanceFailures,
    0,
    `Preserved raster appearance differs beyond antialias tolerance`
  )
  assert.equal(summary.capSizeFailures, 0, `Cap sizes differ from targets`)
  assert.equal(
    summary.safeLeadingFailures,
    0,
    `Safe leading violates ink envelope`
  )
  assert(summary.maxSharedHeightSpread < 0.15, `Shared box heights vary`)
  assert(summary.maxSharedBaselineSpread < 0.15, `Shared baselines vary`)
  assert.equal(
    summary.rasterPreserveClip,
    0,
    `Preserving candidate loses raster ink to clipping`
  )
  assert.equal(
    summary.rasterCapClip,
    0,
    `Cap-normalized candidate loses raster ink to clipping`
  )
  assert.equal(summary.mobileOverflow, false, `Page overflows at mobile width`)
}

function report(r, raster) {
  const s = r.summary
  const changed = raster.filter((x) => !x.preservedAppearance.exact)
  return `# Font normalization prototype — browser results\n\n${r.summaryText}\n\nBrowser: Chrome ${r.browserVersion}. Source and fonts are local; baseline CSS is generated by the actual, unmodified plugin.\n\n## Scope\n\n23 selectable demo themes, all 39 imported font families (including the extra Crimson Pro import), body/heading/code roles, 9 sizes, regular/bold/synthesized italic/bold italic, desktop 1200px and mobile 390px, and six specimens covering descenders, accents, horizontal overhangs, two explicit lines, wrapping paragraphs, and ellipsis. Inactive Caveat Brush configuration is recorded in manifest.json; it is not loaded by the demo. System fonts are specific to this macOS machine.\n\n## Results\n\n| Check | Result |\n|---|---:|\n| Layout comparison cases | ${s.geometryRows} |\n| Current generator cases with vertical ink outside clipping bounds | ${s.currentClipped} |\n| Preserve appearance candidate clipping cases | ${s.preserveClipped} |\n| Normalize cap size candidate clipping cases | ${s.capClipped} |\n| Preserved width differences >0.05px | ${s.widthFailures} |\n| Preserved wrapping differences | ${s.lineCountFailures} |\n| Preserved font-size differences | ${s.fontSizeFailures} |\n| Preserved baseline-spacing differences | ${s.baselineSpacingFailures} |\n| Normalized cap metric errors >0.12px | ${s.capSizeFailures} |\n| Maximum shared height spread | ${s.maxSharedHeightSpread.toFixed(4)}px |\n| Maximum shared baseline spread | ${s.maxSharedBaselineSpread.toFixed(4)}px |\n| Independent pixel comparisons | ${s.rasterCases} |\n| Pixel-identical preserved rendering after baseline alignment | ${s.rasterPreserveExact} / ${s.rasterCases} |\n| Preserved raster comparisons with any pixel difference >16/255 | ${s.rasterAppearanceFailures} |\n| Current generator raster clipping | ${s.rasterCurrentClip} |\n| Preserve appearance raster clipping | ${s.rasterPreserveClip} |\n| Normalize cap size raster clipping | ${s.rasterCapClip} |\n| Safe-leading failures | ${s.safeLeadingFailures} |\n\n## Method\n\nThe geometry oracle combines DOM baselines/line boxes and a CSS 1cap probe with independently shaped Canvas TextMetrics ink extents. It flags vertical overflow, not intended horizontal ellipsis. The raster oracle aligns actual DOM baselines and horizontal text origins on integer device-pixel phases, renders unclipped/self-clipped/ancestor-clipped specimens into a screenshot, and compares pixels. Clipping is counted when an ink pixel above 32/255 loses more than 16/255 intensity against its unclipped reference; exact pixel equality is reported separately. It tests both accented/descending text and an italic-overhang specimen. All theme/role/face combinations run at DPR1; selected demanding heading faces also run at DPR2. Preserved appearance is captured again at the original's exact screen location to avoid Chrome's coordinate-dependent glyph raster rounding. Raster captures use the unstyled black text fixtures rather than the UI's decorative guides.\n\nThe shared allowances were calibrated against individual mapped characters in the loaded font files plus the specimen runs. Combining marks are measured one at a time on A; Unicode noncharacters are excluded. The original implementation, file metadata, Canvas shaping metrics, DOM geometry, and screenshots provide distinct checks. A 2px raster allowance covers antialiasing and small-size hinting.\n\n## What stays identical, and what changes\n\nThe preserve candidate keeps the original glyph sizing, tracking, wrapping and baseline spacing at the same content width. Its outside box grows to reserve accents, descenders, and horizontal side bearings. If the outside width must stay fixed, subtract these padding allowances from the content width; wrapping may then change. An unchanged outer box cannot contain ink that previously protruded outside it. Cap normalization additionally changes fonts whose current actual cap size differs from the requested token, so matching those glyph sizes and matching normalized cap size are different goals.\n\nPixel differences in preserved rendering: ${changed.length}. Details, including exact pixel counts, are in raster.json. Differences after baseline registration can include subpixel rasterization and native trim behavior; an exact match is reported separately rather than assumed from equal width.\n\nOriginal line spacing can still allow adjacent lines' vertical ink ranges to overlap: ${s.preserveOverlap} preserved-layout cases and ${s.capOverlap} normalized-layout cases flag this potential. This is a conservative vertical-range test, not proof that two actual glyph outlines intersect. The safe-leading switch adds a minimum line-height from the shared envelope. It changes baseline spacing intentionally.\n\n## Shared allowances\n\nPreserve: ascent-side ${r.envelopes.preserve.over} × target cap; descent-side ${r.envelopes.preserve.under} × cap; inline start ${r.envelopes.preserve.left} × cap, inline end ${r.envelopes.preserve.right} × cap; plus 2px on each side.\n\nCap-normalized: ascent-side ${r.envelopes.cap.over} × cap; descent-side ${r.envelopes.cap.under} × cap; inline start ${r.envelopes.cap.left} × cap, inline end ${r.envelopes.cap.right} × cap; plus 2px on each side.\n\nThese are deliberately conservative because calibration includes the loaded fonts’ entire mapped character sets. They are global across the tested collection. No fonts were silently screened out. Deepest normalized cases:\n\n${r.envelopes.cap.deepest
    .slice(0, 5)
    .map(
      (x) =>
        `- ${x.font}, ${x.config.variant}: ${x.under.toFixed(3)} cap; glyph ${JSON.stringify(x.bottomGlyph)}`
    )
    .join(
      `\n`
    )}\n\n## Limits\n\nThis is a finite font/style/corpus/platform result, not an arbitrary Unicode guarantee. The demo imports static normal font files; italic and unavailable bold weights are synthesized, matching its behavior. Variable axes, true italic font files not imported by the demo, other scripts, font-loading fallback periods, other operating systems, and other browser engines require additional runs. Nested inline components and fractional device scales need additional coverage; fixtures isolate block text and code. Native text-box support is required; the prototype intentionally does not layer a legacy fallback over it.\n\n## Files\n\n- measurements.csv: all layout measurements for all three modes.\n- results.json: summary plus size-9 accent cases used by the UI.\n- raster.json: per-case paint comparisons.\n- failures.json: first 100 failed checks for diagnosis.\n- *-raster.png: selected contact sheets, columns current/preserved/cap-normalized; rows unclipped/self-clipped/ancestor-clipped.\n`
}
main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
