const fs = module.require(`node:fs`)
const path = module.require(`node:path`)
const assert = module.require(`node:assert/strict`)
const { chromium } = module.require(`playwright`)
const { PNG } = module.require(`pngjs`)
const output = path.resolve(
  process.env.PROTOTYPE_OUTPUT || path.join(__dirname, `dist`)
)
const target = process.env.PROTOTYPE_URL || `http://127.0.0.1:4175`
function compare(reference, clipped) {
  const a = PNG.sync.read(reference),
    b = PNG.sync.read(clipped)
  assert.equal(a.width, b.width)
  assert.equal(a.height, b.height)
  let ink = 0,
    missing = 0,
    changed = 0
  for (let i = 0; i < a.data.length; i += 4) {
    if (a.data[i] < 223) ink++
    if (a.data[i] < 223 && b.data[i] - a.data[i] > 16) missing++
    if (Math.abs(a.data[i] - b.data[i]) > 16) changed++
  }
  return { ink, missing, changed }
}
async function main() {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH ||
      `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`,
    headless: true,
  })
  const result = {
    browser: browser.version(),
    rows: [],
    pixels: [],
    positiveControls: [],
    errors: [],
  }
  try {
    for (const dpr of [1, 2]) {
      const context = await browser.newContext({
        viewport: { width: 1500, height: 1200 },
        deviceScaleFactor: dpr,
      })
      try {
        const page = await context.newPage()
        page.on(`pageerror`, (error) => result.errors.push(String(error)))
        await page.goto(`${target}/profiles.html`)
        await page.waitForFunction(() => window.profileLabReady, null, {
          timeout: 30000,
        })
        // Exercise the live controls before using the lower-level fixture API.
        await page.selectOption(`#font-b`, `fraunces`)
        await page.selectOption(`#variant-b`, `bold`)
        await page.selectOption(`#profile`, `compact`)
        await page.evaluate(() =>
          document
            .getElementById(`profile`)
            .dispatchEvent(new Event(`input`, { bubbles: true }))
        )
        assert.match(
          await page.locator(`#details-b`).innerText(),
          /requires-larger-profile/
        )
        await page.selectOption(`#profile`, `regular`)
        await page.selectOption(`#repertoire`, `stress`)
        await page.selectOption(`#specimen`, `stacked`)
        await page.evaluate(() =>
          document
            .getElementById(`specimen`)
            .dispatchEvent(new Event(`input`, { bubbles: true }))
        )
        assert.match(
          await page.locator(`#details-a`).innerText(),
          /Scope: unverified/
        )
        await page.selectOption(`#repertoire`, `common`)
        await page.selectOption(`#specimen`, `standard`)
        // Isolate the pixel surface. A fractional screenshot edge must not
        // expose the interactive app underneath the measured white stage.
        await page.evaluate(() => {
          for (const element of document.body.children)
            element.style.display = `none`
          document.body.style.cssText = `margin:0;padding:0;background:white`
        })
        const ids = await page.evaluate(() =>
          window.profileLab.manifest.fonts.map((f) => f.id)
        )
        for (const size of [16, 48]) {
          const rows = await page.evaluate(
            async ({ size, dpr }) => {
              const { variants, profiles, referenceRatio } = await import(
                `./profiles.js`
              )
              const { assessVerticalProfile, assessLineSpacing } = await import(
                `./profile-engine.js`
              )
              const stage = document.createElement(`div`)
              stage.style.cssText = `position:absolute;top:0;left:0;background:white;padding:64px;width:max-content`
              document.body.append(stage)
              try {
                return window.profileLab.manifest.fonts.flatMap((font) =>
                  variants.map((variant) => {
                    const measured = window.profileLab.measure(
                      font.id,
                      variant.id,
                      size,
                      `common`
                    )
                    const leading = 1.45
                    const text = `${measured.top.text}\n${measured.bottom.text}`
                    const small = window.profileLab.fixture(stage, text, {
                      fontId: font.id,
                      variantId: variant.id,
                      size,
                      leading,
                      profile: profiles.compact,
                    })
                    const large = window.profileLab.fixture(stage, text, {
                      fontId: font.id,
                      variantId: variant.id,
                      size,
                      leading,
                      profile: profiles.extended,
                    })
                    // Independent raw Inter control: no markers, trimming,
                    // normalization or profile helper. Two plain lines make
                    // half the block height the native line height.
                    const raw = document.createElement(`div`)
                    raw.style.cssText = `font-family:Measured-inter;font-size:${size}px;font-weight:${variant.weight};font-style:${variant.style};white-space:pre;line-height:${leading};position:relative`
                    const capProbe = document.createElement(`span`)
                    capProbe.style.cssText = `position:absolute;height:1cap;width:0`
                    raw.append(document.createTextNode(`Hg\nHg`), capProbe)
                    stage.append(raw)
                    const nativeExplicit = {
                      cap: capProbe.getBoundingClientRect().height,
                      lineHeight: raw.getBoundingClientRect().height / 2,
                    }
                    raw.style.lineHeight = `normal`
                    const nativeNormal = raw.getBoundingClientRect().height / 2
                    const resolvedNormal =
                      window.profileLab.normalLineHeight(size)
                    const normal = window.profileLab.fixture(stage, text, {
                      fontId: font.id,
                      variantId: variant.id,
                      size,
                      leading: resolvedNormal / size,
                      profile: profiles.regular,
                    })
                    const normalGeometry = normal.geometry
                    normal.remove()
                    raw.remove()
                    const scopeResults = {}
                    for (const scope of [
                      `common`,
                      `latin`,
                      `stress`,
                      `mapped`,
                    ]) {
                      const m = window.profileLab.measure(
                        font.id,
                        variant.id,
                        size,
                        scope
                      )
                      scopeResults[scope] = {
                        known: m.envelope.known,
                        missing: m.envelope.missing,
                        samples: m.envelope.samples.length,
                        above: m.envelope.above,
                        below: m.envelope.below,
                        nativeAbove: m.native.above,
                        nativeBelow: m.native.below,
                        identity: m.envelope.identity,
                      }
                    }
                    const membership = Object.fromEntries(
                      Object.entries(profiles).map(([name, profile]) => [
                        name,
                        assessVerticalProfile([measured.envelope], profile)
                          .status,
                      ])
                    )
                    const spacing = assessLineSpacing({
                      measure: { fontSize: size, lineHeight: size * leading },
                      faces: [measured.envelope],
                      multiline: true,
                    })
                    const row = {
                      fontId: font.id,
                      variant: variant.id,
                      size,
                      dpr,
                      synthesis: measured.synthesis,
                      cap: size * referenceRatio,
                      advance: size * leading,
                      nativeExplicit,
                      nativeNormal,
                      resolvedNormal,
                      normal: normalGeometry,
                      small: small.geometry,
                      large: large.geometry,
                      scopeResults,
                      membership,
                      spacing,
                    }
                    small.remove()
                    large.remove()
                    return row
                  })
                )
              } finally {
                stage.remove()
              }
            },
            { size, dpr }
          )
          for (const row of rows) {
            assert.ok(
              Math.abs(row.large.cap - row.nativeExplicit.cap) < 0.04,
              `native Inter scale ${row.fontId}`
            )
            assert.ok(
              Math.abs(row.large.advance - row.nativeExplicit.lineHeight) <
                0.04,
              `native Inter explicit line height ${row.fontId}`
            )
            assert.ok(
              Math.abs(row.resolvedNormal - row.nativeNormal) < 0.04,
              `native Inter normal measurement ${row.fontId}`
            )
            assert.ok(
              Math.abs(row.normal.advance - row.nativeNormal) < 0.04,
              `native Inter default line height ${row.fontId}`
            )
            assert.equal(
              row.scopeResults.common.known,
              true,
              `${row.fontId} common scope`
            )
            for (const geometry of [row.small, row.large]) {
              assert.ok(
                Math.abs(geometry.cap - row.cap) < 0.04,
                `reference scale ${row.fontId} ${row.variant}`
              )
              assert.ok(
                Math.abs(geometry.advance - row.advance) < 0.04,
                `authored advance ${row.fontId}`
              )
            }
            assert.ok(
              Math.abs(row.small.cap - row.large.cap) < 0.001,
              `profile changes scale ${row.fontId}`
            )
            assert.ok(
              Math.abs(row.small.advance - row.large.advance) < 0.001,
              `profile changes leading ${row.fontId}`
            )
          }
          result.rows.push(...rows)
          // Each batch compares the same DOM at the same coordinates. Only overflow
          // changes, so a pixel difference cannot be blamed on a second layout.
          for (let start = 0; start < ids.length; start += 6) {
            const batch = ids.slice(start, start + 6)
            await page.evaluate(
              async ({ batch, size }) => {
                const { variants } = await import(`./profiles.js`)
                document.getElementById(`pixel-stage`)?.remove()
                const stage = document.createElement(`div`)
                stage.id = `pixel-stage`
                stage.style.cssText = `position:absolute;top:0;left:0;z-index:999;background:white;color:black;padding:64px;width:max-content`
                document.body.append(stage)
                for (const fontId of batch)
                  for (const variant of variants) {
                    const m = window.profileLab.measure(
                      fontId,
                      variant.id,
                      size,
                      `common`
                    )
                    const profile = {
                      above: m.envelope.above,
                      below: m.envelope.below,
                      bleed: 2,
                    }
                    const f = window.profileLab.fixture(
                      stage,
                      `${m.top.text}\n${m.bottom.text}`,
                      {
                        fontId,
                        variantId: variant.id,
                        size,
                        leading: 1.45,
                        profile,
                      },
                      false
                    )
                    f.box.style.marginBottom = `24px`
                  }
              },
              { batch, size }
            )
            const stage = page.locator(`#pixel-stage`)
            const reference = await stage.screenshot()
            await stage
              .locator(`.measured-text`)
              .evaluateAll((elements) =>
                elements.forEach((e) => (e.style.overflow = `hidden`))
              )
            const clipped = await stage.screenshot()
            const pixels = compare(reference, clipped)
            result.pixels.push({ dpr, size, fonts: batch, ...pixels })
            if (pixels.missing || pixels.changed) {
              fs.writeFileSync(
                `/private/tmp/typography-profile-ref.png`,
                reference
              )
              fs.writeFileSync(
                `/private/tmp/typography-profile-clip.png`,
                clipped
              )
              const positions = await stage
                .locator(`.measured-text`)
                .evaluateAll((elements) =>
                  elements.map((e) => ({
                    text: e.textContent,
                    rect: e.getBoundingClientRect().toJSON(),
                    font: e.style.fontFamily,
                    style: e.style.fontStyle,
                    weight: e.style.fontWeight,
                  }))
                )
              fs.writeFileSync(
                `/private/tmp/typography-profile-positions.json`,
                JSON.stringify({ dpr, size, positions }, null, 2)
              )
            }
            assert.equal(
              pixels.missing,
              0,
              `lost pixels dpr=${dpr} size=${size} ${batch.join(`,`)}`
            )
            assert.equal(
              pixels.changed,
              0,
              `changed pixels dpr=${dpr} size=${size} ${batch.join(`,`)}`
            )
            await stage.evaluate((e) => e.remove())
          }
          console.log(
            JSON.stringify({
              dpr,
              size,
              faces: rows.length,
              pixelBatches: Math.ceil(ids.length / 6),
            })
          )
        }
        await page.evaluate(() => {
          const stage = document.createElement(`div`)
          stage.id = `pixel-control`
          stage.style.cssText = `position:absolute;top:0;left:0;z-index:999;background:white;padding:64px;width:max-content`
          document.body.append(stage)
          window.profileLab.fixture(
            stage,
            `Ágypqj\nÅgjpqy`,
            {
              fontId: `inter`,
              variantId: `regular`,
              size: 48,
              leading: 1.45,
              profile: { above: 1, below: 0, bleed: 0 },
            },
            false
          )
        })
        const control = page.locator(`#pixel-control`)
        const reference = await control.screenshot()
        await control
          .locator(`.measured-text`)
          .evaluate((e) => (e.style.overflow = `hidden`))
        const positive = compare(reference, await control.screenshot())
        assert.ok(positive.missing > 0, `clipping detection control dpr=${dpr}`)
        result.positiveControls.push({ dpr, ...positive })
      } finally {
        await context.close()
      }
    }
    assert.deepEqual(result.errors, [])
  } finally {
    await browser.close()
    fs.mkdirSync(path.join(output, `results`), { recursive: true })
    fs.writeFileSync(
      path.join(output, `results/profiles.json`),
      JSON.stringify(result, null, 2)
    )
  }
  const summary = {
    geometryRows: result.rows.length,
    pixelBatches: result.pixels.length,
    inkPixels: result.pixels.reduce((s, r) => s + r.ink, 0),
    missingPixels: result.pixels.reduce((s, r) => s + r.missing, 0),
    synthesizedRows: result.rows.filter((r) => r.synthesis.length).length,
    positiveControls: result.positiveControls,
  }
  console.log(JSON.stringify(summary, null, 2))
}
main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
