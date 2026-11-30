/* eslint-env node */
// Rendered sRGB contrast, including ancestor alpha/opacity and pseudo-controls.
// WCAG relative luminance: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
// This is a demo color audit, not a complete accessibility audit. Decorative
// imagery, disabled controls, native popup menus and unexposed native range
// track painting are outside its observations. Unresolved compositing fails.
const fs = require("node:fs"),
  assert = require("node:assert/strict")
const path = require("node:path")
const { chromium, firefox, webkit } = require("playwright")
const { selectValue, selectValues } = require("./select-helpers.cjs")
const output =
  process.env.CONTRAST_REPORT ||
  path.resolve(__dirname, "../prototype/dist/demo/results/contrast.json")
const report = {
  date: new Date().toISOString(),
  standard:
    "WCAG 2 contrast: 4.5:1 ordinary text; 3:1 large text (24px normal or 18.667px bold); 3:1 essential non-text controls.",
  rows: [],
  controls: [],
  unverified: [],
  calibrations: [],
}
function firefoxPath() {
  if (process.env.FIREFOX_PATH) return process.env.FIREFOX_PATH
  if (fs.existsSync(firefox.executablePath())) return undefined
  const cache = path.join(
    require("node:os").homedir(),
    "Library/Caches/ms-playwright"
  )
  if (!fs.existsSync(cache)) return undefined
  return fs
    .readdirSync(cache)
    .filter((n) => /^firefox-\d+$/.test(n))
    .sort((a, b) => Number(b.split("-")[1]) - Number(a.split("-")[1]))
    .map((n) =>
      path.join(cache, n, "firefox/Nightly.app/Contents/MacOS/firefox")
    )
    .find((file) => fs.existsSync(file))
}
async function collect(page) {
  return page.evaluate(() => {
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 1
    const ctx = canvas.getContext("2d", { willReadFrequently: true })
    const colors = new Map()
    function rgba(css) {
      if (colors.has(css)) return colors.get(css)
      let v,
        match = css.match(/^rgba?\(([^)]+)\)$/),
        srgb = css.match(/^color\(srgb\s+([^)]+)\)$/)
      if (match) {
        const p = match[1].split(/[,\s/]+/).filter(Boolean)
        v = p
          .slice(0, 3)
          .map((x) => parseFloat(x) * (x.endsWith("%") ? 2.55 : 1))
        v.push(
          p[3] === undefined
            ? 1
            : parseFloat(p[3]) / (p[3].endsWith("%") ? 100 : 1)
        )
      } else if (srgb) {
        const p = srgb[1]
          .split(/[\s/]+/)
          .filter(Boolean)
          .map(Number)
        v = [
          ...p.slice(0, 3).map((x) => Math.max(0, Math.min(1, x)) * 255),
          p[3] ?? 1,
        ]
      } else {
        ctx.clearRect(0, 0, 1, 1)
        ctx.fillStyle = css
        ctx.fillRect(0, 0, 1, 1)
        const d = ctx.getImageData(0, 0, 1, 1).data
        v = [d[0], d[1], d[2], d[3] / 255]
      }
      colors.set(css, v)
      return v
    }

    function over(a, b) {
      const alpha = a[3] + b[3] * (1 - a[3])
      return alpha
        ? [
            ...a
              .slice(0, 3)
              .map((v, i) => (v * a[3] + b[i] * b[3] * (1 - a[3])) / alpha),
            alpha,
          ]
        : [0, 0, 0, 0]
    }
    const lum = (c) =>
      c
        .slice(0, 3)
        .map((v) => v / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
    const contrast = (a, b) => {
      const x = lum(a),
        y = lum(b)
      return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
    }
    function selector(el) {
      if (el.id) return "#" + el.id
      return (
        el.tagName.toLowerCase() +
        [...el.classList]
          .slice(0, 3)
          .map((c) => "." + c)
          .join("")
      )
    }
    function visible(el) {
      if (
        el.closest(
          '[hidden],[aria-hidden="true"],:disabled,[aria-disabled="true"],svg,option,script,style'
        )
      )
        return false
      for (let n = el; n; n = n.parentElement) {
        let s = getComputedStyle(n)
        if (
          s.display === "none" ||
          s.visibility !== "visible" ||
          Number(s.opacity) === 0
        )
          return false
      }
      return [...el.getClientRects()].some((r) => r.width > 0 && r.height > 0)
    }
    function paint(el, color, pseudoOpacity = 1, excludeOwnBackground = false) {
      let front = rgba(color).slice(),
        back = [0, 0, 0, 0],
        unverified = []
      front[3] *= pseudoOpacity
      for (let node = el; node; node = node.parentElement) {
        const s = getComputedStyle(node)
        let bg =
          excludeOwnBackground && node === el
            ? [0, 0, 0, 0]
            : rgba(s.backgroundColor)
        if (
          s.backgroundImage !== "none" &&
          !(
            node.tagName === "SELECT" &&
            s.backgroundImage.includes("data:image/svg+xml")
          )
        ) {
          const stops = [...s.backgroundImage.matchAll(/rgba?\([^)]+\)/g)].map(
            (m) => m[0]
          )
          if (stops.length && stops.every((c) => c === stops[0]))
            bg = over(rgba(stops[0]), bg)
          else unverified.push(selector(node) + " background image")
        }
        front = over(front, bg)
        back = over(back, bg)
        front[3] *= Number(s.opacity)
        back[3] *= Number(s.opacity)
        if (s.filter !== "none" || s.mixBlendMode !== "normal")
          unverified.push(selector(node) + " compositing")
      }
      front = over(front, [255, 255, 255, 1])
      back = over(back, [255, 255, 255, 1])
      return {
        ratio: contrast(front, back),
        foreground: front.slice(0, 3),
        background: back.slice(0, 3),
        unverified,
      }
    }
    const rows = [],
      unverified = [],
      controls = []
    function add(el, text, pseudo) {
      if (!visible(el)) return
      const s = getComputedStyle(el, pseudo || null),
        size = parseFloat(s.fontSize),
        weight = Number(s.fontWeight) || 400,
        threshold = size >= 24 || (size >= 18.666666 && weight >= 700) ? 3 : 4.5
      const p = paint(el, s.color, pseudo ? Number(s.opacity) : 1)
      const row = {
        selector: selector(el) + (pseudo || ""),
        text: text.trim().slice(0, 100),
        color: s.color,
        fontSize: size,
        fontWeight: weight,
        threshold,
        ...p,
      }
      if (p.unverified.length) unverified.push(row)
      else rows.push({ ...row, pass: p.ratio >= threshold })
    }
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT
    )
    for (let node; (node = walker.nextNode()); )
      if (node.textContent.trim()) add(node.parentElement, node.textContent)
    for (const el of document.querySelectorAll(
      'input:not([type="range"]),textarea,select'
    )) {
      if (el.tagName === "SELECT")
        add(el, el.selectedOptions[0]?.textContent || "")
      else if (el.value) add(el, el.value)
      else if (el.placeholder) add(el, el.placeholder, "::placeholder")
    }
    for (const el of document.querySelectorAll(
      '.icon-button,.rt-SelectIcon,.rt-TextFieldRoot,.rt-BaseCheckboxRoot,.rt-SwitchRoot,.app-preview .rt-Button,.activity-chart svg path[stroke="var(--accent-9)"],.range-control input,.profile-diagram > i,.profile-diagram > span'
    )) {
      if (
        el.closest('[disabled],[aria-disabled="true"]') ||
        !el.getClientRects().length
      )
        continue
      const s = getComputedStyle(el)
      let candidates = []
      if (el.matches(".range-control input"))
        candidates = [["range accent", s.accentColor]]
      else if (el.matches(".profile-diagram > i"))
        candidates = [["baseline indicator", s.borderTopColor]]
      else if (el.matches(".profile-diagram > span"))
        candidates = [["profile boundary", s.outlineColor]]
      else if (el.matches(".rt-SelectIcon")) candidates = [["caret", s.color]]
      else if (el.matches(".rt-TextFieldRoot")) {
        const c = s.boxShadow.match(/rgba?\([^)]+\)/)
        if (c) candidates = [["boundary", c[0]]]
      } else if (el.matches(".rt-BaseCheckboxRoot")) {
        const p = getComputedStyle(el, "::before")
        const c = p.boxShadow.match(/rgba?\([^)]+\)/)
        candidates =
          el.dataset.state === "unchecked"
            ? [["boundary", c?.[0] || p.borderTopColor]]
            : [["checked fill", p.backgroundColor]]
      } else if (el.matches(".rt-SwitchRoot"))
        candidates = [
          ["track", getComputedStyle(el, "::before").backgroundColor],
        ]
      else if (el.matches("path")) candidates = [["chart line", s.stroke]]
      else if (el.matches(".icon-button")) candidates = [["icon", s.color]]
      else if (el.matches(".rt-variant-soft")) {
        const c = s.boxShadow.match(/rgba?\([^)]+\)/)
        candidates = c ? [["button boundary", c[0]]] : []
      } else candidates = [["solid fill", s.backgroundColor]]
      for (const [part, color] of candidates) {
        if (rgba(color)[3] === 0) continue
        const p = paint(el, color, 1, true)
        controls.push({
          selector: selector(el),
          part,
          color,
          threshold: 3,
          ...p,
          pass: p.ratio >= 3,
        })
      }
    }
    for (const el of document.querySelectorAll(
      '.rt-SwitchRoot,.rt-BaseCheckboxRoot:not([data-state="unchecked"])'
    )) {
      if (!visible(el)) continue
      const pseudo = getComputedStyle(el, "::before"),
        indicator = el.querySelector(
          el.matches(".rt-SwitchRoot")
            ? ".rt-SwitchThumb"
            : ".rt-BaseCheckboxIndicator"
        )
      if (!indicator) continue
      const base = paint(el, pseudo.backgroundColor, 1, true),
        cs = getComputedStyle(indicator),
        color = el.matches(".rt-SwitchRoot") ? cs.backgroundColor : cs.color,
        foreground = over(rgba(color), [...base.foreground, 1]),
        ratio = contrast(foreground, [...base.foreground, 1])
      controls.push({
        selector: selector(el),
        part: el.matches(".rt-SwitchRoot")
          ? "thumb against track"
          : "checkmark against fill",
        color,
        foreground: foreground.slice(0, 3),
        background: base.foreground,
        ratio,
        threshold: 3,
        pass: ratio >= 3,
      })
    }
    return { rows, controls, unverified }
  })
}
async function calibration(page, name) {
  await page.evaluate(() => {
    const el = document.createElement("div")
    el.id = "contrast-calibration"
    el.style.cssText = "position:fixed;left:-10000px;top:0;background:#fff;"
    el.innerHTML = `<span id="cal-black" style="all:initial;color:#000;background:#fff;font-size:12px">black</span><span id="cal-low" style="all:initial;color:#777;background:#fff;font-size:12px">low</span><span id="cal-pass" style="all:initial;color:#767676;background:#fff;font-size:12px">pass</span><span id="cal-large" style="all:initial;color:#777;background:#fff;font-size:24px">large</span><span id="cal-alpha" style="all:initial;color:rgba(0,0,0,.5);background:#fff;font-size:12px">alpha</span><span style="background:#000;opacity:.5"><span id="cal-group" style="all:initial;color:#000;background:#fff;font-size:12px">group</span></span>`
    document.body.append(el)
  })
  const rows = (await collect(page)).rows.filter((r) =>
      r.selector.startsWith("#cal-")
    ),
    by = Object.fromEntries(rows.map((r) => [r.selector, r]))
  assert.ok(Math.abs(by["#cal-black"].ratio - 21) < 0.0001)
  assert.ok(!by["#cal-low"].pass)
  assert.ok(by["#cal-pass"].pass)
  assert.ok(by["#cal-large"].pass)
  assert.ok(Math.abs(by["#cal-alpha"].ratio - 3.976653024912438) < 0.0001)
  assert.ok(Math.abs(by["#cal-group"].ratio - by["#cal-alpha"].ratio) < 0.0001)
  report.calibrations.push({ browser: name, rows })
  await page.locator("#contrast-calibration").evaluate((el) => el.remove())
}
async function main() {
  for (const name of (
    process.env.CONTRAST_BROWSERS || "chromium,firefox,webkit"
  ).split(",")) {
    const type = { chromium, firefox, webkit }[name],
      executablePath =
        name === "chromium"
          ? process.env.CHROME_PATH ||
            (process.platform === "darwin"
              ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
              : undefined)
          : name === "firefox"
            ? firefoxPath()
            : undefined
    const b = await type.launch({
      headless: true,
      ...(executablePath ? { executablePath } : {}),
    })
    try {
      for (const width of (process.env.CONTRAST_WIDTHS || "1440,390")
        .split(",")
        .map(Number)) {
        const page = await b.newPage({ viewport: { width, height: 1200 } })
        await page.goto(
          (process.env.PROTOTYPE_URL || "http://127.0.0.1:4175") +
            "/demo/index.html"
        )
        await page.waitForFunction(
          () => window.typographyDemo?.getState().ready
        )
        if (process.env.CONTRAST_INTEGRATION)
          await selectValue(
            page,
            page.getByRole("combobox", { name: "Component library" }),
            process.env.CONTRAST_INTEGRATION
          )
        await calibration(page, name)
        const toggle = page.getByRole("button", {
          name: "Toggle typography controls",
          exact: true,
        })
        if ((await toggle.getAttribute("aria-expanded")) === "false")
          await toggle.click()
        const themes = await selectValues(page, page.locator("#theme-preset"))
        for (const preset of themes) {
          await selectValue(page, page.locator("#theme-preset"), preset)
          await page.waitForFunction((preset) => {
            let s = window.typographyDemo.getState()
            return s.ready && s.settings.preset.id === preset
          }, preset)
          async function record(state) {
            const result = await collect(page)
            for (const key of ["rows", "controls", "unverified"])
              report[key].push(
                ...result[key].map((row) => ({
                  browser: name,
                  integration: process.env.CONTRAST_INTEGRATION || "radix",
                  version: b.version(),
                  width,
                  preset,
                  state,
                  ...row,
                }))
              )
          }
          for (const trigger of await page.getByRole("combobox").all()) {
            const label =
              (await trigger.getAttribute("id")) || "Component library"
            await trigger.click()
            await page.getByRole("listbox").waitFor()
            await record("select menu / " + label)
            await page.keyboard.press("Escape")
            await page.getByRole("listbox").waitFor({ state: "hidden" })
          }
          for (const tab of ["Workspace", "Journal", "Type specimen"]) {
            await page.getByRole("tab", { name: tab, exact: true }).click()
            await record(tab)
          }
          if (width === 1440) {
            await page
              .getByRole("tab", { name: "Workspace", exact: true })
              .click()
            await page
              .getByRole("button", { name: "New project", exact: true })
              .hover()
            await record("primary hover")
            await page
              .getByRole("button", { name: "New project", exact: true })
              .click()
            await page
              .getByRole("textbox", { name: "Project name", exact: true })
              .waitFor()
            await record("new project / focused field")
            await page
              .getByRole("button", { name: "Cancel", exact: true })
              .click()
            const search = page.getByRole("textbox", {
              name: "Search projects",
              exact: true,
            })
            await search.fill("no-such-project-xyz")
            await page.locator(".empty-state").waitFor()
            await record("empty search / focus")
            await search.fill("")
            const checkbox = page.getByRole("checkbox", {
              name: "Select all projects",
              exact: true,
            })
            await checkbox.click()
            await record("selected rows / checked boxes")
            await checkbox.click()
            const sw = page.getByRole("switch", {
              name: "Show weekly activity",
              exact: true,
            })
            await sw.click()
            await record("switch off")
            await sw.click()
            const clip = page.getByRole("button", { name: /^Test clipping/ })
            await clip.click()
            await record("clipping action pressed")
            await page
              .getByRole("button", { name: /^Clipping enabled/ })
              .click()
            await page
              .getByRole("button", { name: "View code", exact: true })
              .click()
            await page.locator(".code-panel").waitFor()
            await record("code panel")
            await page
              .getByRole("button", { name: "Hide code", exact: true })
              .click()
            await page
              .getByRole("button", { name: "View all projects", exact: true })
              .click()
            await page.locator(".toast").waitFor()
            await record("toast")
          }
          console.log(name + " " + width + " " + preset + " checked")
        }
        if (
          name === "chromium" &&
          width === 1440 &&
          process.env.CONTRAST_SCREENSHOT
        ) {
          await selectValue(page, page.locator("#theme-preset"), "workday")
          await page.waitForFunction(() => {
            const s = window.typographyDemo.getState()
            return s.ready && s.settings.preset.id === "workday"
          })
          await page
            .getByRole("tab", { name: "Workspace", exact: true })
            .click()
          await page.evaluate(() => scrollTo(0, 0))
          await page.screenshot({
            path: process.env.CONTRAST_SCREENSHOT,
            animations: "disabled",
          })
        }
        await page.close()
      }
    } finally {
      await b.close()
    }
    console.log(
      name +
        ": " +
        report.rows.filter((r) => r.browser === name).length +
        " text observations"
    )
  }
}
main()
  .catch((e) => {
    report.error = e.stack
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => {
    const failures = [...report.rows, ...report.controls].filter(
        (r) => !r.pass
      ),
      unique = new Map()
    for (const f of failures) {
      const key = [f.selector, f.color, f.background.map(Math.round)].join("|")
      const prior = unique.get(key)
      if (!prior || f.ratio < prior.ratio) unique.set(key, f)
    }
    report.summary = {
      textObservations: report.rows.length,
      controlObservations: report.controls.length,
      textFailures: report.rows.filter((r) => !r.pass).length,
      controlFailures: report.controls.filter((r) => !r.pass).length,
      unverified: report.unverified.length,
      minimumNormalText: Math.min(
        ...report.rows.filter((r) => r.threshold === 4.5).map((r) => r.ratio)
      ),
      minimumLargeText: Math.min(
        ...report.rows.filter((r) => r.threshold === 3).map((r) => r.ratio)
      ),
      minimumControl: Math.min(...report.controls.map((r) => r.ratio)),
      distinct: [...unique.values()]
        .sort((a, b) => a.ratio - b.ratio)
        .map((r) => ({
          selector: r.selector,
          text: r.text,
          part: r.part,
          color: r.color,
          bg: r.background.map(Math.round),
          ratio: +r.ratio.toFixed(3),
          threshold: r.threshold,
          preset: r.preset,
          state: r.state,
          browser: r.browser,
        })),
    }
    fs.mkdirSync(path.dirname(output), { recursive: true })
    fs.writeFileSync(output, JSON.stringify(report, null, 2))
    console.log(JSON.stringify(report.summary, null, 2))
    if (failures.length || report.unverified.length) process.exitCode = 1
  })
