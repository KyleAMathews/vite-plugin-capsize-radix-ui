const fs = require(`node:fs`)
const path = require(`node:path`)
const assert = require(`node:assert/strict`)
const { chromium, firefox, webkit } = require(`playwright`)
const { selectValue, selectValues } = require(`./select-helpers.cjs`)
const report = {
  date: new Date().toISOString(),
  rows: [],
  errors: [],
  limits: [
    `Finite Latin text, DPR1, all twelve presets and four integrations, 16/20px, 390/1440px viewports. Flow and declarations, not universal glyph paint.`,
  ],
}
const output =
  process.env.PROSE_REPORT ||
  path.resolve(__dirname, `../prototype/dist/demo/results/prose.json`)
const near = (a, b, label) =>
  assert.ok(
    Number.isFinite(a) && Math.abs(a - b) < 0.07,
    `${label}: ${a} vs ${b}`
  )
async function main() {
  for (const [name, type] of Object.entries({ chromium, firefox, webkit })) {
    const executablePath =
      name === `chromium`
        ? process.env.CHROME_PATH ||
          `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`
        : name === `firefox`
          ? process.env.FIREFOX_PATH ||
            `${require('os').homedir()}/Library/Caches/ms-playwright/firefox-1555/firefox/Nightly.app/Contents/MacOS/firefox`
          : undefined
    const browser = await type.launch({
      headless: true,
      ...(executablePath ? { executablePath } : {}),
    })
    try {
      for (const width of [1440, 390]) {
        const page = await browser.newPage({
          viewport: { width, height: 1100 },
        })
        await page.goto(
          `${process.env.PROTOTYPE_URL || `http://127.0.0.1:4175`}/demo/index.html`
        )
        const ready = (expected = {}) =>
          page.waitForFunction((expected) => {
            const state = window.typographyDemo?.getState()
            return (
              state?.ready &&
              Object.entries(expected).every(
                ([key, value]) =>
                  (key === `preset`
                    ? state.settings.preset.id
                    : key === `integration`
                      ? state.integration
                      : state.settings[key]) === value
              )
            )
          }, expected)
        await ready()
        await page.getByRole(`tab`, { name: `Journal`, exact: true }).click()
        const toggle = page.getByRole(`button`, {
          name: `Toggle typography controls`,
          exact: true,
        })
        if ((await toggle.getAttribute(`aria-expanded`)) === `false`)
          await toggle.click()
        const themes = await selectValues(page, page.locator(`#theme-preset`))
        for (const integration of (
          process.env.PROSE_INTEGRATIONS || `radix,mui,base-ui,shadcn`
        ).split(`,`)) {
          await page.evaluate(
            (integration) => window.typographyDemo.setIntegration(integration),
            integration
          )
          await ready({ integration })
          for (const preset of themes) {
            await selectValue(page, page.locator(`#theme-preset`), preset)
            await ready({ preset })
            for (const size of [16, 20]) {
              await page.evaluate(
                (size) => window.typographyDemo.setSettings({ size }),
                size
              )
              await ready({ size })
              const journal = await page.evaluate(() => {
                const ul = document.querySelector(`.journal-view ul`),
                  before = ul.previousElementSibling,
                  after = ul.nextElementSibling,
                  quote = document.querySelector(`.journal-view blockquote`),
                  quoteStyle = getComputedStyle(quote)
                const marker = () => {
                  const m = document.createElement("span")
                  m.style.cssText =
                    "display:inline;font-size:0;line-height:0;font-size-adjust:none;vertical-align:baseline"
                  return m
                }
                const a = marker(),
                  b = marker(),
                  c = marker(),
                  d = marker()
                before.append(a)
                ul.firstElementChild.prepend(b)
                ul.lastElementChild.append(c)
                after.prepend(d)
                const refs = (e) => {
                  const s = getComputedStyle(e),
                    size = parseFloat(
                      s.getPropertyValue(`--type-reference-size`)
                    ),
                    line = parseFloat(s.lineHeight)
                  return {
                    before: (line + (size * 1490) / 2048) / 2,
                    after: (line - (size * 1490) / 2048) / 2,
                  }
                }
                const observed = {
                  above:
                    b.getBoundingClientRect().top -
                    a.getBoundingClientRect().top,
                  below:
                    d.getBoundingClientRect().top -
                    c.getBoundingClientRect().top,
                  aboveInsets: refs(before).after + refs(ul).before,
                  belowInsets: refs(ul).after + refs(after).before,
                  rhythm: parseFloat(
                    getComputedStyle(
                      ul.closest(`.typography`)
                    ).getPropertyValue(`--type-rhythm`)
                  ),
                  quotePadding: parseFloat(quoteStyle.paddingInlineStart),
                  quoteTextInset:
                    quote.querySelector(`p`).getBoundingClientRect().left -
                    quote.getBoundingClientRect().left -
                    parseFloat(quoteStyle.borderLeftWidth),
                  overflow:
                    document.documentElement.scrollWidth > innerWidth + 1,
                }
                for (const m of [a, b, c, d]) m.remove()
                return observed
              })
              near(
                journal.above,
                journal.rhythm + journal.aboveInsets,
                `${name} ${preset} journal before list`
              )
              near(
                journal.below,
                journal.rhythm + journal.belowInsets,
                `${name} ${preset} journal after list`
              )
              near(journal.quotePadding, 0, `${name} ${preset} quote padding`)
              near(
                journal.quoteTextInset,
                0,
                `${name} ${preset} quote text inset`
              )
              assert.ok(
                !journal.overflow,
                `${name}/${preset}/${width}/${size}: page overflow`
              )
              for (const spacing of [0, 0.75, 1]) {
                const metrics = await page.evaluate(async (spacing) => {
                  const { Typography } = await import(`/demo/engine.js`)
                  const state = window.typographyDemo.getState()
                  const source = document.querySelector(`.journal-view ul`),
                    sourceStyle = getComputedStyle(source)
                  const root = document.createElement(`div`)
                  root.id = `prose-receiving-fixture`
                  root.style.cssText = `position:absolute;top:0;left:-10000px;width:${Math.max(250, Math.min(600, innerWidth - 80))}px;`
                  const lineHeight = parseFloat(sourceStyle.lineHeight)
                  const inventory = await (
                    await fetch(`/demo/manifest.json`)
                  ).json()
                  const anchors = inventory.fonts.flatMap((font) =>
                    font.faces.flatMap((face) =>
                      [`normal`, `italic`].map((style) => ({
                        family: font.family,
                        ...face,
                        style,
                        synthesis: style === `italic` ? `oblique` : `none`,
                      }))
                    )
                  )
                  const codeFace = inventory.fonts
                    .find((f) => f.family === `Source Code Pro`)
                    .faces.find((f) => f.weight === 400)
                  const theme = new Typography(
                    {
                      baseFontSize: `${state.settings.size}px`,
                      baseLineHeight: lineHeight / state.settings.size,
                      bodyFontFamily: [state.settings.body],
                      headerFontFamily: [state.settings.heading],
                      blockMarginBottom: spacing,
                      codeFontFamily: [`Source Code Pro`],
                    },
                    { fonts: anchors }
                  )
                  const style = document.createElement(`style`)
                  style.textContent = theme.toString({
                    scope: `#prose-receiving-fixture`,
                  })
                  const marker = `<span data-baseline style="display:inline;font-size:0;line-height:0;font-size-adjust:none;vertical-align:baseline"></span>`
                  root.innerHTML = `<article class="type-prose"><p id="before">${marker}Before the list.</p><ul id="simple"><li>${marker}First item, Zürich and São Paulo. A longer item that can wrap.<span data-baseline-end style="display:inline;font-size:0;line-height:0;font-size-adjust:none;vertical-align:baseline"></span></li><li>${marker}Second item.<span data-baseline-end style="display:inline;font-size:0;line-height:0;font-size-adjust:none;vertical-align:baseline"></span></li><li>${marker}Final item.</li></ul><p id="after">${marker}After the list.</p><ol id="nested"><li><p>Paragraph inside an item.</p><p>Another paragraph.</p><ul><li>Nested one.</li><li>Nested two.</li></ul><p>Text after the nested list.</p></li><li><p>Last paragraph in a list.</p></li></ol><blockquote><p>First quote paragraph.</p><p>Last quote paragraph.</p></blockquote><p id="plain" style="white-space:nowrap">${marker}Plain text<br>${marker}Second line</p><p id="inline" style="white-space:nowrap">${marker}Text with <code>baseFontSize</code> and H<sub>2</sub>O<br>${marker}A second line with x<sup>2</sup>.</p><pre><code>const font = 'Inter'\nconst rhythm = 1.45</code></pre><hr><table><thead><tr><th>Item</th><th>Count</th><th>Total</th></tr></thead><tbody><tr><td>First</td><td>12</td><td>2.50</td></tr></tbody></table></article>`
                  document.head.append(style)
                  document.body.append(root)
                  try {
                    const q = (s) => root.querySelector(s),
                      rect = (s) => q(s).getBoundingClientRect(),
                      cs = (s) => getComputedStyle(q(s)),
                      n = (s, p) => parseFloat(cs(s)[p])
                    const baseline = (s) =>
                      [...q(s).querySelectorAll(`[data-baseline]`)].map(
                        (m) => m.getBoundingClientRect().top
                      )
                    const first = baseline(`#before`)[0] - rect(`#before`).top,
                      list = baseline(`#simple`),
                      plain = baseline(`#plain`),
                      inline = baseline(`#inline`)
                    const metrics = {
                      above: baseline(`#simple`)[0] - baseline(`#before`)[0],
                      below: baseline(`#after`)[0] - list[2],
                      firstBaselineOffset: first,
                      listFirstBaselineOffset: list[0] - rect(`#simple`).top,
                      listLastBaselineOffset: rect(`#simple`).bottom - list[2],
                      paragraphLastBaselineOffset:
                        rect(`#before`).bottom - baseline(`#before`)[0],
                      listSteps: [
                        ...q(`#simple`).querySelectorAll(`[data-baseline-end]`),
                      ].map(
                        (marker, i) =>
                          list[i + 1] - marker.getBoundingClientRect().top
                      ),
                      lineHeight,
                      nestedTop: n(`#nested li > ul`, `marginBlockStart`),
                      nestedBottom: n(`#nested li > ul`, `marginBlockEnd`),
                      nestedPadding:
                        n(`#nested li > ul`, `paddingTop`) +
                        n(`#nested li > ul`, `paddingBottom`),
                      finalParagraphMargin: n(
                        `#nested > li:last-child > p`,
                        `marginBottom`
                      ),
                      finalQuoteMargin: n(
                        `blockquote > p:last-child`,
                        `marginBottom`
                      ),
                      innerParagraphMargin: n(
                        `#nested > li:first-child > p:first-child`,
                        `marginBottom`
                      ),
                      plainStep: plain[1] - plain[0],
                      inlineStep: inline[1] - inline[0],
                      codeSize: n(`#inline code`, `fontSize`),
                      expectedCodeSize: (() => {
                        const sourceFace = inventory.fonts
                          .find((f) => f.family === state.settings.body)
                          .faces.find(
                            (f) => f.weight === 400 && f.style === `normal`
                          )
                        const scale =
                          ((1118 / 2048) ** (5 / 8) *
                            (214949 / 238 / 2048) ** (3 / 8) *
                            sourceFace.unitsPerEm) /
                          (sourceFace.xHeight ** (5 / 8) *
                            sourceFace.appearance.meanGlyphWidth ** (3 / 8))
                        return (
                          (((state.settings.size *
                            scale *
                            0.92 *
                            sourceFace.xHeight) /
                            sourceFace.unitsPerEm) *
                            codeFace.unitsPerEm) /
                          codeFace.xHeight
                        )
                      })(),
                      codeLineHeight: n(`#inline code`, `lineHeight`),
                      preSize: n(`pre`, `fontSize`),
                      preCodeSize: n(`pre code`, `fontSize`),
                      cellTop: n(`td`, `paddingTop`),
                      cellBottom: n(`td`, `paddingBottom`),
                      cellBorder: n(`td`, `borderBottomWidth`),
                      cellInline: n(`td:nth-child(2)`, `paddingLeft`),
                      firstCell: n(`td:first-child`, `paddingLeft`),
                      lastCell: n(`td:last-child`, `paddingRight`),
                      hrHeight: rect(`hr`).height,
                      hrMargin: n(`hr`, `marginBottom`),
                    }
                    // Positive control: the original unnormalized list must
                    // produce a different first-baseline exterior.
                    q(`#simple`).style.textBox = `normal`
                    q(`#simple`).style.paddingBlock = `0`
                    metrics.unnormalizedDelta = Math.abs(
                      baseline(`#simple`)[0] - rect(`#simple`).top - first
                    )
                    return metrics
                  } finally {
                    root.remove()
                    style.remove()
                  }
                }, spacing)
                const gap = journal.rhythm * spacing
                assert.ok(
                  metrics.unnormalizedDelta > 1,
                  `unnormalized control must differ`
                )
                near(metrics.above, metrics.lineHeight + gap, `fixture before`)
                near(metrics.below, metrics.lineHeight + gap, `fixture after`)
                near(
                  metrics.firstBaselineOffset,
                  metrics.listFirstBaselineOffset,
                  `list first exterior`
                )
                near(
                  metrics.listLastBaselineOffset,
                  metrics.paragraphLastBaselineOffset,
                  `list final exterior`
                )
                for (const step of metrics.listSteps)
                  near(step, metrics.lineHeight + gap / 2, `list spacing`)
                near(metrics.nestedTop, gap / 2, `nested above`)
                near(metrics.nestedBottom, gap / 2, `nested below`)
                near(metrics.nestedPadding, 0, `nested reserve`)
                near(metrics.finalParagraphMargin, 0, `final list paragraph`)
                near(metrics.finalQuoteMargin, 0, `final quote paragraph`)
                near(
                  metrics.innerParagraphMargin,
                  gap / 2,
                  `inner paragraph gap`
                )
                near(metrics.plainStep, metrics.lineHeight, `plain line height`)
                near(
                  metrics.inlineStep,
                  metrics.plainStep,
                  `inline line height`
                )
                near(
                  metrics.codeSize,
                  metrics.expectedCodeSize,
                  `automatic inline code`
                )
                near(metrics.codeLineHeight, 0, `inline code line height`)
                near(
                  metrics.preCodeSize,
                  metrics.preSize,
                  `code block no double scaling`
                )
                near(metrics.cellTop, journal.rhythm * 0.75, `cell above`)
                near(
                  metrics.cellBottom + metrics.cellBorder,
                  journal.rhythm * 0.75,
                  `cell border allowance`
                )
                near(metrics.cellInline, journal.rhythm, `cell indentation`)
                near(metrics.firstCell, 0, `first cell`)
                near(metrics.lastCell, 0, `last cell`)
                near(
                  metrics.hrHeight + metrics.hrMargin,
                  gap,
                  `rule border allowance`
                )
                report.rows.push({
                  browser: name,
                  integration,
                  version: browser.version(),
                  preset,
                  size,
                  width,
                  spacing,
                  journal,
                  ...metrics,
                })
              }
            }
          }
        }
        await page.close()
      }
      console.log(
        `${name}: ${report.rows.filter((r) => r.browser === name).length} prose flow checks pass`
      )
    } finally {
      await browser.close()
    }
  }
}
main()
  .catch((error) => {
    report.errors.push(error.stack)
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => {
    fs.mkdirSync(path.dirname(output), { recursive: true })
    fs.writeFileSync(output, JSON.stringify(report, null, 2))
  })
