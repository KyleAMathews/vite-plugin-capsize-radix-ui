import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import os from "node:os"
import { fileURLToPath } from "node:url"
import { createRequire } from "node:module"
import { chromium, firefox, webkit } from "playwright"
import { selectValue } from "./select-helpers.cjs"
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const fonts = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, `../prototype/dist/manifest.json`),
    `utf8`
  )
).fonts
// The demo reports reference pixels; computed font-size is the selected face's
// physical em. Read the original font outline rather than generated CSS scales.
const require = createRequire(import.meta.url)
const fontkit = createRequire(require.resolve(`@capsizecss/unpack`))(`fontkit`)
const outlines = new Map()
function physicalSize(font, reference, weight) {
  const face = font.faces.find((face) => face.weight === weight)
  if (!face) return reference
  if (!outlines.has(face.file)) {
    const source = fontkit.openSync(
      path.join(__dirname, `../prototype/dist`, face.file)
    )
    const x = source.layout(`x`).glyphs[0].bbox
    outlines.set(face.file, { units: source.unitsPerEm, x: x.maxY - x.minY })
  }
  const source = outlines.get(face.file)
  return (reference * (1118 / 2048) * source.units) / source.x
}
const output = path.join(
  __dirname,
  `../prototype/dist/demo/results/integrations.json`
)
const report = {
  rows: [],
  specimens: [],
  interactions: [],
  errors: [],
  limits: [
    `Computed native role geometry and rendered layout; finite samples, not universal glyph paint certification.`,
  ],
}
async function ready(page, settings = {}) {
  await page.waitForFunction((settings) => {
    const s = window.typographyDemo?.getState()
    return (
      s?.ready &&
      Object.entries(settings).every(
        ([key, value]) => s.settings[key] === value
      )
    )
  }, settings)
}
function executable(name) {
  if (name === `chromium`)
    return `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`
  if (name === `firefox` && !fs.existsSync(firefox.executablePath())) {
    const root = path.join(os.homedir(), `Library/Caches/ms-playwright`)
    return fs
      .readdirSync(root)
      .filter((n) => /^firefox-\d+$/.test(n))
      .sort((a, b) => Number(b.split(`-`)[1]) - Number(a.split(`-`)[1]))
      .map((n) =>
        path.join(root, n, `firefox/Nightly.app/Contents/MacOS/firefox`)
      )
      .find((f) => fs.existsSync(f))
  }
}
async function main() {
  for (const [name, launcher] of Object.entries({
    chromium,
    firefox,
    webkit,
  })) {
    const browser = await launcher.launch({
      headless: true,
      executablePath: executable(name),
    })
    try {
      const page = await browser.newPage({
        viewport: { width: 1500, height: 1100 },
      })
      page.on(`pageerror`, (e) =>
        report.errors.push({ browser: name, error: String(e) })
      )
      await page.goto(
        `${process.env.PROTOTYPE_URL || `http://127.0.0.1:4175`}/demo/index.html`
      )
      await ready(page)
      assert.equal(await page.locator(`.notification-dot`).count(), 0)
      for (const integration of [`radix`, `mui`]) {
        await selectValue(
          page,
          page.getByRole(`combobox`, { name: `Component library` }),
          integration
        )
        for (const font of fonts) {
          const settings = {
            body: font.family,
            heading: font.family,
            size: 16.5,
            leading: 1.35,
            headingLeading: 1.1,
            profile: `regular`,
          }
          await page.evaluate(
            (s) => window.typographyDemo.setSettings(s),
            settings
          )
          await ready(page, settings)
          const actual = await page.evaluate(() => {
            const state = window.typographyDemo.getState(),
              root = document.querySelector(`.app-preview`),
              heading = root.querySelector(`.page-heading :is(h1,h2,h3)`),
              style = getComputedStyle(heading)
            return {
              integration: state.integration,
              size: parseFloat(style.fontSize),
              weight: Number(style.fontWeight),
              lineHeight: parseFloat(style.lineHeight),
              family: style.fontFamily,
              expected: state.tokens[6],
              sourceWeight:
                state.options.headerWeight === `bold`
                  ? 700
                  : state.options.headerWeight === `normal`
                    ? 400
                    : state.options.headerWeight,
              mui: root.querySelectorAll(`.MuiTypography-root`).length,
              radix: root.querySelectorAll(`.rt-Text`).length,
            }
          })
          assert.equal(actual.integration, integration)
          const expectedPhysical = physicalSize(
            font,
            actual.expected.fontSize,
            actual.sourceWeight
          )
          // Compare with ordinary CSS at the independently predicted physical
          // size. The receiving document may resolve fractional sizes differently
          // (a direct36.029296875px span reports36px in the tested Firefox page).
          const ordinaryPhysical = await page.evaluate((size) => {
            const probe = document.createElement(`span`)
            probe.style.cssText = `position:absolute;visibility:hidden;font-size:${size}px;font-size-adjust:none`
            document.body.append(probe)
            try {
              return parseFloat(getComputedStyle(probe).fontSize)
            } finally {
              probe.remove()
            }
          }, expectedPhysical)
          assert.ok(
            Math.abs(actual.size - ordinaryPhysical) < 0.01,
            `${name}/${integration}/${font.family} heading size ${actual.size} vs ordinary${ordinaryPhysical} (authored physical${expectedPhysical})`
          )
          assert.ok(
            Math.abs(actual.lineHeight - actual.expected.headingLineHeight) <
              0.01,
            `${name}/${integration}/${font.family} heading line height`
          )
          assert.ok(
            actual.family.includes(font.family),
            `${name}/${integration}/${font.family} selected family`
          )
          assert.ok(
            integration === `mui` ? actual.mui > 0 : actual.radix > 0,
            `real host components`
          )
          await page.evaluate(() => window.typographyDemo.setTab(`specimen`))
          await page.locator(`[data-testid="specimen-heading-9"]`).waitFor()
          const specimens = await page.evaluate(() => {
            const state = window.typographyDemo.getState()
            return state.tokens.map((token, i) => {
              const el = document.querySelector(
                `[data-testid="specimen-heading-${i + 1}"]`
              )
              const clone = el.cloneNode(false)
              clone.style.cssText = `position:absolute;left:-10000px;top:0;width:max-content;white-space:pre;visibility:hidden;`
              clone.textContent = `Hg\nHg`
              el.parentElement.append(clone)
              const actual = clone.getBoundingClientRect().height
              clone.remove()
              const p = state.options.profile
              return {
                step: i + 1,
                actual,
                expected:
                  token.headingLineHeight +
                  (p.above + p.below) * token.fontSize * (1490 / 2048) +
                  2 * p.bleed,
              }
            })
          })
          for (const specimen of specimens) {
            assert.ok(
              Math.abs(specimen.actual - specimen.expected) <= 0.6,
              `${name}/${integration}/${font.family} specimen${specimen.step} exterior ${specimen.actual} vs ${specimen.expected}`
            )
            report.specimens.push({
              browser: name,
              integration,
              font: font.family,
              ...specimen,
            })
          }
          await page.evaluate(() => window.typographyDemo.setTab(`workspace`))
          await page.locator(`.page-heading`).waitFor()
          report.rows.push({
            browser: name,
            integration,
            font: font.family,
            size: actual.size,
            lineHeight: actual.lineHeight,
          })
        }
        await page
          .getByRole(`button`, { name: `View code`, exact: true })
          .click()
        assert.ok(
          (await page.locator(`.code-panel`).innerText()).includes(
            integration === `mui`
              ? `createMuiThemeOptions`
              : `createRadixThemeOptions`
          )
        )
        await page
          .getByRole(`button`, { name: `Hide code`, exact: true })
          .click()
        // The same application actions and theme overrides work through both hosts.
        await page
          .getByRole(`button`, { name: `New project`, exact: true })
          .click()
        await page
          .getByRole(`textbox`, { name: `Project name`, exact: true })
          .fill(`Shared ${integration} project`)
        await page
          .getByRole(`button`, { name: `Create project`, exact: true })
          .click()
        await page
          .getByRole(`textbox`, { name: `Search projects`, exact: true })
          .fill(`Shared ${integration}`)
        await page
          .getByText(`Shared ${integration} project`, { exact: true })
          .waitFor()
        await page
          .getByRole(`textbox`, { name: `Search projects`, exact: true })
          .fill(``)
        await page.getByRole(`tab`, { name: `Journal`, exact: true }).click()
        await page.locator(`.journal-view .type-prose h1`).waitFor()
        assert.equal(
          await page
            .getByRole(`tab`, { name: `Journal`, exact: true })
            .getAttribute(`aria-selected`),
          `true`
        )
        await page
          .getByRole(`tab`, { name: `Type specimen`, exact: true })
          .click()
        await page.locator(`[data-testid="specimen-heading-9"]`).waitFor()
        await page.getByRole(`tab`, { name: `Workspace`, exact: true }).click()
        assert.equal(
          await page
            .getByRole(`tab`, { name: `Workspace`, exact: true })
            .getAttribute(`aria-selected`),
          `true`
        )
        const before = await page.evaluate(
          () => window.typographyDemo.getState().settings
        )
        await selectValue(page, page.locator(`#theme-preset`), `reading-room`)
        await ready(page, {
          body: before.body,
          heading: before.heading,
          size: before.size,
        })
        report.interactions.push({
          browser: name,
          integration,
          create: true,
          search: true,
          tabs: true,
          overrides: true,
        })
      }
      await page.setViewportSize({ width: 390, height: 900 })
      await selectValue(
        page,
        page.getByRole(`combobox`, { name: `Component library` }),
        `mui`
      )
      assert.ok(
        await page.evaluate(() => document.body.scrollWidth <= innerWidth),
        `${name} mobile viewport overflow`
      )
      await page.close()
      console.log(
        `${name}: both integrations × ${fonts.length} fonts; project/search/tabs/overrides/mobile pass`
      )
    } finally {
      await browser.close()
    }
  }
  assert.deepEqual(report.errors, [])
  fs.mkdirSync(path.dirname(output), { recursive: true })
  fs.writeFileSync(output, JSON.stringify(report, null, 2))
}
main().catch((error) => {
  console.error(error)
  fs.mkdirSync(path.dirname(output), { recursive: true })
  fs.writeFileSync(
    output,
    JSON.stringify({ ...report, failure: String(error) }, null, 2)
  )
  process.exitCode = 1
})
