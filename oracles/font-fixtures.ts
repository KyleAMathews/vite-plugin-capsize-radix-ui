import { scale as appearanceScale, corpus } from "./apparent-size-model"
import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"
import inter from "@capsizecss/metrics/inter/regular"

// Trusted inputs, not expected engine output: the demo's exact WOFF2 files,
// Capsize's reference metrics and fontkit's independently shaped outlines.
const require = createRequire(import.meta.url)
interface ParsedFont {
  capHeight: number
  unitsPerEm: number
  layout(text: string): {
    glyphs: {
      bbox: { minX: number; maxX: number; minY: number; maxY: number }
    }[]
    positions: { yOffset: number; yAdvance: number }[]
  }
}
const fontkit = createRequire(require.resolve(`@capsizecss/unpack`))(
  `fontkit`
) as { openSync(file: string): ParsedFont }
interface ManifestFont {
  id: string
  family: string
  faces: { weight: number; file: string; points: number[] }[]
}
const directory = path.resolve(`prototype/dist`)
const manifest = JSON.parse(
  fs.readFileSync(path.join(directory, `manifest.json`), `utf8`)
) as { fonts: ManifestFont[] }
export const fontIds = manifest.fonts.map((font) => font.id)
export const referenceRatio = inter.capHeight / inter.unitsPerEm
export const texts = [`Agypqj`, `ÁÉÍÓÚ ÅÄÖ Çgjpqy`, `Ágypqj\nÅgjpqy`] as const
export const variants = [`regular`, `bold`, `italic`, `bold-italic`] as const
export type Variant = (typeof variants)[number]
export function faceStyle(variant: Variant) {
  return {
    weight: variant.includes(`bold`) ? 700 : 400,
    style: variant.includes(`italic`) ? `italic` : `normal`,
  }
}
const parsed = new Map<string, ParsedFont>()
export function outlineBounds(fontId: string, variant: Variant, text: string) {
  const font = manifest.fonts.find((font) => font.id === fontId)!
  const face =
    font.faces.find((face) => face.weight === faceStyle(variant).weight) ||
    font.faces[0]
  const file = path.join(directory, face.file)
  if (!parsed.has(file)) parsed.set(file, fontkit.openSync(file))
  const source = parsed.get(file)!
  let above = 0
  let below = 0
  for (const line of text.split(`\n`)) {
    const run = source.layout(line)
    let y = 0
    run.glyphs.forEach((glyph, i) => {
      const position = run.positions[i]
      above = Math.max(
        above,
        (glyph.bbox.maxY + y + position.yOffset) / source.capHeight
      )
      below = Math.max(
        below,
        -(glyph.bbox.minY + y + position.yOffset) / source.capHeight
      )
      y += position.yAdvance
    })
  }
  return {
    above,
    below,
    known: [...text.replace(/\s/g, ``)].every((character) =>
      face.points.includes(character.codePointAt(0)!)
    ),
  }
}
export function fontSources() {
  return manifest.fonts.flatMap((font) =>
    font.faces.map((face) => ({
      family: font.id,
      weight: face.weight,
      base64: fs
        .readFileSync(path.join(directory, face.file))
        .toString(`base64`),
    }))
  )
}

/** Independent exact x outline, rather than the font's optional sxHeight field. */
export function hasExactFace(fontId: string, variant: Variant) {
  return manifest.fonts
    .find((font) => font.id === fontId)!
    .faces.some((face) => face.weight === faceStyle(variant).weight)
}
export function outlineAnchor(fontId: string, variant: Variant) {
  const font = manifest.fonts.find((font) => font.id === fontId)!
  const face =
    font.faces.find((f) => f.weight === faceStyle(variant).weight) ||
    font.faces[0]
  const file = path.join(directory, face.file)
  if (!parsed.has(file)) parsed.set(file, fontkit.openSync(file))
  const source = parsed.get(file)!
  const run = source.layout(`x`)
  const bounds = run.glyphs[0].bbox
  return {
    capHeight: source.capHeight,
    xHeight: bounds.maxY - bounds.minY,
    appearance: {
      metric: `latin-prose-ui-v1` as const,
      meanGlyphWidth:
        [...corpus]
          .filter((c) => /[A-Za-z0-9]/.test(c))
          .reduce((sum, c) => {
            const b = source.layout(c).glyphs[0].bbox
            return sum + b.maxX - b.minX
          }, 0) / 238,
    },
    unitsPerEm: source.unitsPerEm,
  }
}
export const referenceXRatio = 1118 / 2048
export function xNormalizedBounds(
  fontId: string,
  variant: Variant,
  text: string
) {
  const ink = outlineBounds(fontId, variant, text)
  const font = outlineAnchor(fontId, variant)
  const scale =
    ((font.capHeight / font.unitsPerEm) * appearanceScale(font)) /
    referenceRatio
  return {
    ...ink,
    known: ink.known && hasExactFace(fontId, variant),
    above: ink.above * scale,
    below: ink.below * scale,
  }
}
