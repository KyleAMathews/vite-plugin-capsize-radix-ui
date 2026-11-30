import { corpus } from "./apparent-size-model"
import { createRequire } from "node:module"
import { createHash } from "node:crypto"
import { codeFontSources } from "./code-font-inputs"

export const renderingText = `xxxxxxxxxxxxxxxxxxxx`
const require = createRequire(import.meta.url)
const fontkit = createRequire(require.resolve(`@capsizecss/unpack`))(
  `fontkit`
) as {
  create(bytes: Buffer): {
    capHeight: number
    unitsPerEm: number
    layout(text: string): {
      glyphs: {
        bbox: { minX: number; maxX: number; minY: number; maxY: number }
      }[]
      positions: { xAdvance: number; xOffset: number; yOffset: number }[]
    }
  }
}
// Test inputs come from the exact source bytes, never emitted engine CSS.
// Only actual resources are admitted: synthesized italic entries in the other
// catalog are not additional measured font files.
export const renderingFaces = codeFontSources().map((source) => {
  const bytes = Buffer.from(source.base64, `base64`)
  const font = fontkit.create(bytes)
  const x = font.layout(`x`).glyphs[0].bbox
  const run = font.layout(renderingText)
  return {
    ...source,
    id: `${source.family}/${source.weight}/${source.style}`,
    resource: `sha256:${createHash(`sha256`).update(bytes).digest(`hex`)}`,
    capHeight: font.capHeight,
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
    unitsPerEm: font.unitsPerEm,
    textAdvance: run.positions.reduce((sum, p) => sum + p.xAdvance, 0),
  }
})
export const renderingFaceIds = renderingFaces.map((f) => f.id)
export function renderingFace(id: string) {
  const face = renderingFaces.find((f) => f.id === id)
  if (!face) throw new Error(`Unknown exact rendering face: ${id}`)
  return face
}

export const renderingOrders = [
  `cold`,
  `large-small`,
  `small-large-small`,
  `replace`,
  `keep-large`,
] as const
export type RenderingOrder = (typeof renderingOrders)[number]
export interface RenderingHistory {
  face: string
  size: number
  rise: number
  leading: number
  order: RenderingOrder
}
export function renderingSizes(h: RenderingHistory) {
  const a = h.size,
    b = a + h.rise
  return h.order === `cold`
    ? [a]
    : h.order === `small-large-small`
      ? [a, b, a]
      : [b, a]
}
