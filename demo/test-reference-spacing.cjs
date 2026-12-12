const assert = require(`node:assert/strict`)
const fs = require(`node:fs`)
const path = require(`node:path`)
const { chromium, firefox, webkit } = require(`playwright`)
const report = {
  date: new Date().toISOString(),
  rows: [],
  limits: [
    `39 local demo fonts, three profiles, Inter16/20, explicit Latin lines, DPR1. Reference geometry, not universal glyph paint.`,
  ],
}
const near = (a, b, message) =>
  assert.ok(
    Number.isFinite(a) && Math.abs(a - b) < 0.08,
    `${message}: ${a} vs ${b}`
  )
async function main() {
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
    const executablePath =
      name === `chromium`
        ? process.env.CHROME_PATH ||
          `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`
        : name === `firefox`
          ? process.env.FIREFOX_PATH ||
            `${require('os').homedir()}/Library/Caches/ms-playwright/firefox-1555/firefox/Nightly.app/Contents/MacOS/firefox`
          : undefined
    const browser = await engine.launch({
      headless: true,
      ...(executablePath ? { executablePath } : {}),
    })
    try {
      const page = await browser.newPage({
        viewport: { width: 1280, height: 1000 },
      })
      await page.goto(
        `${process.env.PROTOTYPE_URL || `http://127.0.0.1:4175`}/demo/index.html`
      )
      await page.waitForFunction(() => window.typographyDemo?.getState().ready)
      const rows = await page.evaluate(async () => {
        const { Typography, verticalProfiles } = await import(`/demo/engine.js`)
        const { fonts } = await (await fetch(`/demo/manifest.json`)).json()
        const style = document.createElement(`style`),
          root = document.createElement(`div`)
        root.id = `reference-spacing-fixture`
        root.style.cssText = `position:absolute;left:-10000px;top:0;width:600px`
        const marker = `<span data-baseline style="display:inline;font-size:0;line-height:0;font-size-adjust:none;vertical-align:baseline"></span>`
        root.innerHTML = `<article class="type-prose" style="padding:24px;white-space:nowrap"><p>${marker}Agypqj Åë<br>${marker}Second line</p><p>${marker}Next paragraph<br>${marker}Last line</p></article>`
        document.head.append(style)
        document.body.append(root)
        const rows = []
        try {
          for (const font of fonts) {
            const loaded = await document.fonts.load(
              `400 16px "${font.family}"`,
              `Agypqj`
            )
            if (!loaded.length)
              throw new Error(`Missing local font ${font.family}`)
            for (const [profile, geometry] of Object.entries(
              verticalProfiles
            )) {
              const theme = new Typography({
                baseFontSize: `16px`,
                baseLineHeight: 1.25,
                bodyFontFamily: [font.family],
                profile: geometry,
              })
              style.textContent = theme.toString({
                scope: `#reference-spacing-fixture`,
              })
              const article = root.firstElementChild,
                rect = article.getBoundingClientRect(),
                baselines = [
                  ...article.querySelectorAll(`[data-baseline]`),
                ].map((e) => e.getBoundingClientRect().top - rect.top)
              rows.push({
                font: font.family,
                profile,
                first: baselines[0],
                gap: baselines[2] - baselines[1],
                line: baselines[1] - baselines[0],
                height: rect.height,
              })
            }
          }
        } finally {
          style.remove()
          root.remove()
        }
        return rows
      })
      for (const row of rows) {
        near(
          row.gap,
          40,
          `${name} ${row.font}/${row.profile} paragraph separation`
        )
        near(row.line, 20, `${name} ${row.font}/${row.profile} line height`)
        near(
          row.height,
          148,
          `${name} ${row.font}/${row.profile} reference height`
        )
        near(
          row.first,
          24 + (20 + (16 * 1490) / 2048) / 2,
          `${name} ${row.font}/${row.profile} first inset`
        )
        report.rows.push({ browser: name, version: browser.version(), ...row })
      }
      console.log(
        `${name}: ${rows.length} font/profile reference-spacing checks pass`
      )
    } finally {
      await browser.close()
    }
  }
  const out =
    process.env.REFERENCE_SPACING_REPORT ||
    path.resolve(
      __dirname,
      `../prototype/dist/demo/results/reference-spacing.json`
    )
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, JSON.stringify(report, null, 2) + `\n`)
}
main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
