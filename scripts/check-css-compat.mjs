import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { createRequire } from "node:module"
import { readFile, writeFile, mkdir, mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import stylelint from "stylelint"
import { compatibilityConfig, browserSupport } from "../browser-support.mjs"
import { compileFontSource } from "../dist/typography/build.mjs"
import { Typography, verticalProfiles } from "../dist/typography/index.mjs"
import { createRadixThemeOptions } from "../dist/typography/radix.mjs"
import { createMuiThemeOptions } from "../dist/typography/mui.mjs"
import { createBaseUIThemeOptions } from "../dist/typography/base-ui.mjs"
import { createShadcnThemeOptions } from "../dist/typography/shadcn.mjs"

const root = fileURLToPath(new URL("../", import.meta.url))
const requestedOut = process.argv.indexOf("--out")
const out =
  requestedOut < 0
    ? await mkdtemp(join(tmpdir(), "typography-css-compat-"))
    : resolve(process.argv[requestedOut + 1])
await mkdir(out, { recursive: true })
const findings = [],
  generated = []
async function checkCss(
  code,
  host = "core",
  filename = "calibration.css",
  config = compatibilityConfig(host)
) {
  const result = await stylelint.lint({
    code,
    codeFilename: join(root, filename),
    config,
  })
  assert.ok(result.results.length, `No lint result: ${filename}`)
  for (const entry of result.results) {
    assert.equal(entry.parseErrors.length, 0, `CSS parsing failed: ${filename}`)
    assert.equal(
      entry.invalidOptionWarnings.length,
      0,
      `Invalid lint configuration: ${filename}`
    )
    assert.ok(
      entry.warnings.every((warning) => warning.rule !== "CssSyntaxError"),
      `CSS parsing failed: ${filename}`
    )
    assert.ok(
      entry.warnings.every(
        (warning) => !warning.text.startsWith("Unknown rule")
      ),
      `Unknown lint rule: ${filename}`
    )
  }
  return result
}
async function lint(code, host, name) {
  const filename = `${host}-${name}.css`
  await writeFile(join(out, filename), code)
  const result = await checkCss(code, host, filename)
  for (const entry of result.results)
    for (const warning of entry.warnings)
      findings.push({ host, file: filename, ...warning })
  generated.push({ host, file: filename, bytes: Buffer.byteLength(code) })
}

await assert.rejects(
  checkCss(".x{color:red"),
  /CSS parsing failed/,
  "Malformed CSS must not count as a feature rejection"
)

// Prove the gate sees each critical feature, including doiuse's known holes.
// This calibrates the lint configuration, not typography rendering.
for (const [feature, code] of Object.entries({
  "font-size-adjust": ".x{font-size-adjust:cap-height .8}",
  scope: "@scope (.x){.x{font-size:16px}}",
  "text-box": ".x{text-box:trim-both ex alphabetic}",
  property: '@property --x{syntax:"<length>";inherits:true;initial-value:0px}',
  cap: ".x{height:calc(1cap + 2px)}",
  lh: ".x{height:calc(1lh + 2px)}",
  "size-adjust": "@font-face{font-family:x;src:url(x.woff2);size-adjust:102%}",
  "ascent-override":
    "@font-face{font-family:x;src:url(x.woff2);ascent-override:90%}",
  "descent-override":
    "@font-face{font-family:x;src:url(x.woff2);descent-override:20%}",
  "line-gap-override":
    "@font-face{font-family:x;src:url(x.woff2);line-gap-override:0%}",
})) {
  for (const formatted of [
    code,
    code.replaceAll(" ", "\n "),
    code.replaceAll(" ", "\r\n\t"),
  ]) {
    const result = await checkCss(formatted)
    assert.ok(
      result.results.some((result) =>
        result.warnings.some(
          (warning) =>
            warning.rule ===
            (["scope", "property"].includes(feature)
              ? "at-rule-disallowed-list"
              : ["cap", "lh"].includes(feature)
                ? "declaration-property-unit-disallowed-list"
                : [
                      "size-adjust",
                      "ascent-override",
                      "descent-override",
                      "line-gap-override",
                    ].includes(feature)
                  ? "property-disallowed-list"
                  : "declaration-property-value-disallowed-list")
        )
      ),
      `Compatibility gate missed ${feature}: ${JSON.stringify(formatted)}`
    )
  }
}
// Fixed historical fixture calibrates the plugin independently of the rolling
// project query: subgrid can legitimately be supported throughout today's window.
const pluginCalibration = await checkCss(
  ".x{grid-template-columns:subgrid}",
  "core",
  "legacy-calibration.css",
  compatibilityConfig("core", {
    queries: ["Chrome 111", "Firefox 113", "Safari 16.4"],
  })
)
assert.ok(
  pluginCalibration.results.some((result) =>
    result.warnings.some(
      (warning) => warning.rule === "plugin/no-unsupported-browser-features"
    )
  ),
  "Can I Use plugin missed the historical unsupported-feature control"
)
const portable = await checkCss(
  ".x{font-size:18.5px;font-size-adjust:NONE;text-box:NORMAL;text-box-trim:NONE;text-box-edge:AUTO;line-height:26.825px;padding:2px;display:flex;gap:12px}"
)
assert.ok(
  portable.results.every((result) => !result.warnings.length),
  "Portable CSS calibration failed"
)

for (const host of Object.keys(browserSupport)) {
  const reset = await checkCss(
    ".x{font-size-adjust:NONE;text-box:NORMAL;text-box-trim:NONE;text-box-edge:AUTO}",
    host
  )
  assert.ok(
    reset.results.every((result) => !result.warnings.length),
    `Harmless resets failed for ${host}`
  )
  for (const descriptor of [
    "size-adjust",
    "ascent-override",
    "descent-override",
    "line-gap-override",
  ]) {
    const result = await checkCss(
      `@font-face{font-family:x;src:url(x.woff2);${descriptor}:100%}`,
      host
    )
    const rejected = result.results.some((result) =>
      result.warnings.some(
        (warning) => warning.rule === "property-disallowed-list"
      )
    )
    assert.equal(
      rejected,
      descriptor !== "size-adjust" || host !== "mui",
      `Descriptor support calibration failed for ${host}/${descriptor}`
    )
  }
}

// Exact asset fixtures exercise measured CSS and the public build entry point.
// Read source assets only: the frozen study and its preparation are untouched.
const require = createRequire(import.meta.url)
const fontkit = createRequire(require.resolve("@capsizecss/unpack"))("fontkit")
const assets = await Promise.all(
  ["work-sans", "source-code-pro"].flatMap((id) =>
    [400, 700].map(async (weight) => {
      const bytes = await readFile(
        join(root, `prototype/dist/assets/${id}-${weight}-normal.woff2`)
      )
      const source = fontkit.create(bytes),
        x = source.layout("x").glyphs[0].bbox
      return {
        asset: {
          family: id,
          weight,
          style: "normal",
          instance: "static",
          bytes,
          resource: `sha256:${createHash("sha256").update(bytes).digest("hex")}`,
        },
        anchor: {
          family: id,
          weight,
          style: "normal",
          synthesis: "none",
          resource: `sha256:${createHash("sha256").update(bytes).digest("hex")}`,
          capHeight: source.capHeight,
          xHeight: x.maxY - x.minY,
          appearance: {
            metric: "latin-prose-ui-v1",
            meanGlyphWidth:
              [
                ..."A desk by the window. A notebook with a few good questions. The conditions for good work are often simpler than we expect. We spend a lot of time thinking about what to make. Consistency gives us something to work with. Save changes. New project. Search all documents. Last updated November 22, 2026.",
              ]
                .filter((c) => /[A-Za-z0-9]/.test(c))
                .reduce((sum, c) => {
                  const b = source.layout(c).glyphs[0].bbox
                  return sum + b.maxX - b.minX
                }, 0) / 238,
          },
          unitsPerEm: source.unitsPerEm,
        },
      }
    })
  )
)
const fonts = assets.map(({ anchor }) => anchor)
const recipes = [
  { id: "default", options: {} },
  {
    id: "fractional-compact",
    options: {
      baseFontSize: "18.5px",
      scaleRatio: 1.5,
      baseLineHeight: 1.6,
      headerLineHeight: 1.1,
      profile: verticalProfiles.compact,
      bodyFontFamily: ["Work Sans"],
      headerFontFamily: ["Source Serif 4"],
    },
  },
  {
    id: "measured-normal",
    measured: true,
    options: {
      baseFontSize: "18.5px",
      baseLineHeight: "normal",
      headerLineHeight: "normal",
      codeBlockLineHeight: "normal",
      bodyFontFamily: ["work-sans"],
      headerFontFamily: ["work-sans"],
      codeFontFamily: ["source-code-pro"],
    },
  },
  {
    id: "extended",
    options: {
      baseFontSize: "14px",
      scaleRatio: 2.5,
      baseLineHeight: 1.2,
      headerLineHeight: 1.1,
      profile: verticalProfiles.extended,
    },
  },
]

// Render MUI's actual Emotion output. Looking only at its ThemeOptions object
// would miss transformed selectors, callbacks, runtime resets and native styles.
const req = createRequire(join(root, "example/package.json"))
const { createElement: el } = req("react")
const { renderToStaticMarkup } = req("react-dom/server")
const {
  ThemeProvider,
  createTheme,
  Typography: MuiTypography,
  Button,
  InputBase,
  Stack,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  Menu,
} = req("@mui/material")
const { CacheProvider } = req("@emotion/react")
const createCache = createRequire(join(root, "package.json"))(
  "@emotion/cache"
).default
function muiCss(packet) {
  const markers = { MuiSelect: "select", MuiDialog: "root", MuiMenu: "root" }
  for (const [component, slot] of Object.entries(markers)) {
    const style = packet.options.components[component].styleOverrides[slot]
    assert.ok(
      style && typeof style === "object",
      `Missing adapter override: ${component}.${slot}`
    )
    packet.options.components[component].styleOverrides[slot] = {
      ...style,
      [`--compat-path-${component.toLowerCase()}`]: "1",
    }
  }
  const variants = [
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "body1",
    "body2",
    "subtitle1",
    "subtitle2",
    "caption",
    "button",
    "overline",
  ]
  const children = [
    ...variants.map((variant) =>
      el(
        MuiTypography,
        { key: variant, variant, sx: { marginBottom: 1 } },
        "Typography ",
        el("em", {}, "sample"),
        el("code", {}, "code")
      )
    ),
    el(
      Button,
      { key: "button" },
      el("span", { className: "type-control-label" }, "Create project")
    ),
    el(InputBase, { key: "input", defaultValue: "Editable text" }),
    el(
      Select,
      { key: "select", value: "one", onChange() {} },
      el(
        MenuItem,
        { value: "one" },
        el("span", { className: "type-control-label" }, "One")
      )
    ),
    el(
      Dialog,
      { key: "dialog", open: true, disablePortal: true, transitionDuration: 0 },
      el(DialogTitle, {}, "Dialog heading")
    ),
    el(
      Menu,
      {
        key: "menu",
        open: true,
        disablePortal: true,
        transitionDuration: 0,
        anchorReference: "anchorPosition",
        anchorPosition: { top: 0, left: 0 },
      },
      el(MenuItem, {}, "Menu item")
    ),
  ]
  const html = renderToStaticMarkup(
    el(
      CacheProvider,
      { value: createCache({ key: "compat" }) },
      el(
        ThemeProvider,
        { theme: createTheme(packet.options) },
        el("div", packet.rootProps, el(Stack, { spacing: 2 }, ...children))
      )
    )
  )
  const styles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map(
    (match) => match[1]
  )
  assert.ok(styles.length, "MUI receiving fixture emitted no Emotion CSS")
  const css = styles.join("\n")
  for (const component of Object.keys(markers))
    assert.ok(
      css.includes(`--compat-path-${component.toLowerCase()}:1`),
      `MUI receiving fixture missed ${component}`
    )
  return css
}
for (const recipe of recipes) {
  const provisional = new Typography(recipe.options)
  // Fixture snapshot chooses explicit normal-leading inputs. This checks CSS
  // emission, not whether a browser would supply these particular measurements.
  const base = parseFloat(provisional.options.baseFontSize)
  const referenceSizes = [
    ...provisional.getReferenceSizes(),
    ...[0.75, 0.875, 1, 1.125, 1.25, 1.5, 1.875, 2.25, 3, 3.75, 4.5, 6, 8].map(
      (ratio) => base * ratio
    ),
  ]
  const context = recipe.measured
    ? {
        fonts,
        reference: {
          family: "Inter",
          context: "compatibility-emission-fixture",
          lineHeights: Object.fromEntries(
            referenceSizes.map((size) => [String(size), size * 1.25])
          ),
        },
      }
    : {}
  const theme = new Typography(recipe.options, context)
  if (recipe.measured) {
    assert.ok(
      theme.normalizationStatus.every((role) =>
        role.faces.some((face) => face.status === "ready")
      ),
      "Measured CSS fixture lost exact-face evidence"
    )
    assert.equal(
      theme.resolveLineHeight(base, "normal"),
      base * 1.25,
      "Normal-reference fixture is not selected"
    )
  }
  const request = { className: `compat-${recipe.id}` }
  await lint(
    theme.toString({ scope: `.${request.className}` }),
    "core",
    recipe.id
  )
  for (const [host, factory] of [
    ["radix", createRadixThemeOptions],
    ["base-ui", createBaseUIThemeOptions],
    ["shadcn", createShadcnThemeOptions],
  ]) {
    const packet = factory(theme, request)
    assert.equal(packet.status, "ready")
    await lint(packet.css, host, recipe.id)
  }
  const mui = createMuiThemeOptions(theme, request)
  assert.equal(mui.status, "ready")
  await lint(mui.css + "\n" + muiCss(mui), "mui", recipe.id)
}
for (const [name, descriptors] of [
  ["source", {}],
  [
    "source-metrics",
    { ascentOverride: 90, descentOverride: 20, lineGapOverride: 0 },
  ],
]) {
  const source = compileFontSource({ ...assets[0].asset, descriptors }, fonts)
  assert.equal(
    source.status,
    "ready",
    `Font-source fixture is missing: ${name}`
  )
  await lint(source.css, "core", name)
}
await lint(
  await readFile(join(root, "src/devtools/styles.css"), "utf8"),
  "radix",
  "devtools"
)
const groups = new Map()
for (const finding of findings) {
  const key = `${finding.host}: ${finding.rule}: ${finding.text}`
  groups.set(key, (groups.get(key) || 0) + 1)
}
const report = {
  browserSupport,
  generated,
  findings,
  groups: [...groups].map(([message, count]) => ({ message, count })),
  calibrations:
    "portable CSS accepted; Can I Use plus ten critical-feature controls rejected; exact measured/normal-reference and public font-source artifacts emitted",
}
await writeFile(
  join(out, "report.json"),
  JSON.stringify(report, null, 2) + "\n"
)
console.log(
  `CSS compatibility: ${generated.length} emitted stylesheets; ${findings.length} findings. Report: ${join(out, "report.json")}`
)
for (const [message, count] of groups) console.log(`  ${count} × ${message}`)
if (findings.length) process.exitCode = 1
