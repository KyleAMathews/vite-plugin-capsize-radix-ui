import { corpus } from "./apparent-size-model.ts"
import fs from "node:fs"
import path from "node:path"
import crypto from "node:crypto"
import { createRequire } from "node:module"

// Trusted exact inputs. Outlines/advances are independent of production CSS.
const require = createRequire(import.meta.url)
const fontkit = createRequire(require.resolve(`@capsizecss/unpack`))(
  `fontkit`
) as {
  openSync(file: string): {
    capHeight: number
    unitsPerEm: number
    layout(
      text: string,
      features?: Record<string, boolean>
    ): {
      glyphs: {
        bbox: { minX: number; maxX: number; minY: number; maxY: number }
      }[]
      positions: { xAdvance: number }[]
    }
  }
}
const directory = path.resolve(`prototype/dist`)
const manifest = JSON.parse(
  fs.readFileSync(path.join(directory, `manifest.json`), `utf8`)
) as {
  fonts: {
    id: string
    faces: { weight: number; file: string; resource: string }[]
  }[]
}
export const codeFontIds = manifest.fonts.map((f) => f.id)
type Resource = {
  family: string
  weight: number
  style: `normal` | `italic`
  file: string
  resource: string
}
const resources: Resource[] = manifest.fonts.flatMap((f) =>
  f.faces.map((face) => ({
    family: f.id,
    weight: face.weight,
    style: `normal` as const,
    file: path.join(directory, face.file),
    resource: face.resource,
  }))
)
// Real italic outlines differ materially in Literata/Space Mono. Native light
// and medium use measured 300/500 resources in this bounded subset. Other
// missing native weights remain unverified; no synthetic face is certified.
for (const family of [
  `inter`,
  `josefin-sans`,
  `literata`,
  `source-code-pro`,
  `space-mono`,
])
  for (const weight of [300, 400, 500, 700])
    for (const style of [`normal`, `italic`] as const) {
      if (
        resources.some(
          (r) => r.family === family && r.weight === weight && r.style === style
        )
      )
        continue
      const file = path.resolve(
        `example/node_modules/@fontsource/${family}/files/${family}-latin-${weight}-${style}.woff2`
      )
      if (!fs.existsSync(file)) continue
      resources.push({
        family,
        weight,
        style,
        file,
        resource:
          `sha256:` +
          crypto
            .createHash(`sha256`)
            .update(fs.readFileSync(file))
            .digest(`hex`),
      })
    }
// Complete fixture runs preserve kerning/shaping in original-size receiving.
const sourceRuns = [
  ...new Set(
    [
      `Agypqj`,
      `Quiet letters`,
      `Heading`,
      `Go`,
      `Ågypqj`,
      `Hgyp`,
      `Explicit leading`,
      `Dialog title`,
      `Description`,
      `A portal paragraph`,
      `A nested paragraph`,
      `Foreign inherited title`,
    ].flatMap((text) => [text, text.toUpperCase(), text.toLowerCase()])
  ),
]
const parsed = resources.map((r) => {
  const font = fontkit.openSync(r.file),
    run = font.layout(`x`),
    x = run.glyphs[0].bbox
  return {
    family: r.family,
    weight: r.weight,
    style: r.style,
    resource: r.resource,
    synthesis: `none` as `none` | `oblique`,
    capHeight: font.capHeight,
    unitsPerEm: font.unitsPerEm,
    xHeight: x.maxY - x.minY,
    appearance: {
      metric: `latin-prose-ui-v1` as const,
      meanGlyphWidth:
        [...corpus]
          .filter((c) => /[A-Za-z0-9]/.test(c))
          .reduce((sum, c) => {
            const b = font.layout(c).glyphs[0].bbox
            return sum + b.maxX - b.minX
          }, 0) / 238,
    },
    // The vertical tables, read here independently of measureFontSource.
    vertical: {
      hhea: {
        ascent: font.hhea.ascent,
        descent: -font.hhea.descent,
        lineGap: font.hhea.lineGap,
      },
      typo: {
        ascent: font[`OS/2`].typoAscender,
        descent: -font[`OS/2`].typoDescender,
        lineGap: font[`OS/2`].typoLineGap,
      },
      useTypoMetrics: !!font[`OS/2`].fsSelection.useTypoMetrics,
      win: { ascent: font[`OS/2`].winAscent, descent: font[`OS/2`].winDescent },
    },
    xAdvance: run.positions.reduce((sum, p) => sum + p.xAdvance, 0),
    advances: Object.fromEntries(
      sourceRuns.map((text) => [
        text,
        font.layout(text).positions.reduce((sum, p) => sum + p.xAdvance, 0),
      ])
    ),
    // CSS tracking suppresses optional ligatures/contextual alternates. Shape
    // that input independently; do not infer a source advance from DOM width.
    trackedAdvances: Object.fromEntries(
      sourceRuns.map((text) => [
        text,
        font
          .layout(text, { liga: false, clig: false, calt: false })
          .positions.reduce((sum, p) => sum + p.xAdvance, 0),
      ])
    ),
    unkernedAdvances: Object.fromEntries(
      sourceRuns.map((text) => [
        text,
        font
          .layout(text, { kern: false })
          .positions.reduce((sum, p) => sum + p.xAdvance, 0),
      ])
    ),
    trackedUnkernedAdvances: Object.fromEntries(
      sourceRuns.map((text) => [
        text,
        font
          .layout(text, { liga: false, clig: false, calt: false, kern: false })
          .positions.reduce((sum, p) => sum + p.xAdvance, 0),
      ])
    ),
    // Gecko and WebKit suppress only optional ligatures under tracking (liga,
    // clig, dlig, hlig) and keep calt (advancePolicyFor). Work Sans's calt
    // shortens j after q: "Ågypqj" is 3228 units there, 3268 in Blink.
    trackedKeepCaltAdvances: Object.fromEntries(
      sourceRuns.map((text) => [
        text,
        font
          .layout(text, { liga: false, clig: false, dlig: false, hlig: false })
          .positions.reduce((sum, p) => sum + p.xAdvance, 0),
      ])
    ),
    trackedKeepCaltUnkernedAdvances: Object.fromEntries(
      sourceRuns.map((text) => [
        text,
        font
          .layout(text, {
            liga: false,
            clig: false,
            dlig: false,
            hlig: false,
            kern: false,
          })
          .positions.reduce((sum, p) => sum + p.xAdvance, 0),
      ])
    ),
  }
})
export const codeAnchors = parsed.flatMap((r) =>
  r.style === `normal` &&
  !parsed.some(
    (f) =>
      f.family === r.family && f.weight === r.weight && f.style === `italic`
  )
    ? [r, { ...r, style: `italic` as const, synthesis: `oblique` as const }]
    : [r]
)
export function anchor(
  family: string,
  weight: number,
  style: `normal` | `italic` = `normal`
) {
  return codeAnchors.find(
    (f) => f.family === family && f.weight === weight && f.style === style
  )!
}
export function codeFontSources() {
  return resources.map((r) => ({
    family: r.family,
    weight: r.weight,
    style: r.style,
    base64: fs.readFileSync(r.file).toString(`base64`),
  }))
}
