import { createHash } from "node:crypto"
import type { FontSourceAsset } from "./font-source-build"
import type { CodeFontAnchor } from "./code-roles"
import { appearanceCorpus, fontScale } from "./font-normalization"
import { fallbackCharacters } from "./fallback-metrics"
// fontkit names the OS/2 table by its tag.
const os2 = `OS/2` as const
interface OutlineFont {
  capHeight: number
  unitsPerEm: number
  ascent: number
  descent: number
  lineGap: number
  xHeight?: number
  hhea: { ascent: number; descent: number; lineGap: number }
  [os2]: {
    typoAscender: number
    typoDescender: number
    typoLineGap: number
    winAscent: number
    winDescent: number
    fsSelection: { useTypoMetrics?: boolean }
  }
  glyphForCodePoint(codePoint: number): { id: number; advanceWidth: number }
  variationAxes?: Record<string, unknown>
  fonts?: unknown[]
  layout(text: string): {
    glyphs: {
      id: number
      bbox: { minX: number; maxX: number; minY: number; maxY: number }
    }[]
  }
}

/** Build-only exact static measurement. No network, browser or font rewriting. */
export async function measureFontSource(
  asset: FontSourceAsset
): Promise<
  | { status: `ready`; measurement: CodeFontAnchor }
  | { status: `unverified`; reason: string; resource: string }
> {
  const unverified = (reason: string) => ({
    status: `unverified` as const,
    reason,
    resource: asset.resource,
  })
  if (asset.instance !== `static` || !asset.bytes?.length)
    return unverified(`A supplied static face is required`)
  if (
    asset.resource !==
    `sha256:${createHash(`sha256`).update(asset.bytes).digest(`hex`)}`
  )
    return unverified(`Source bytes do not match the requested resource`)
  if (
    !asset.family.trim() ||
    !Number.isFinite(asset.weight) ||
    asset.weight < 1 ||
    asset.weight > 1000
  )
    return unverified(`A named face and weight from 1 to 1000 are required`)
  if (
    asset.descriptors?.sizeAdjust !== undefined &&
    asset.descriptors.sizeAdjust !== 1
  )
    return unverified(
      `Pre-adjusted sources require explicit measurement composition`
    )
  try {
    const parserName: string = `fontkit`
    const fontkit = (await import(parserName)) as {
      create(bytes: Uint8Array): OutlineFont
    }
    const font = fontkit.create(Buffer.from(asset.bytes))
    if (font.fonts || Object.keys(font.variationAxes ?? {}).length)
      return unverified(`An exact static face is required`)
    const bounds = (text: string) => {
      const run = font.layout(text)
      if (run.glyphs.length !== 1 || run.glyphs[0].id === 0)
        throw Error(`Missing or ambiguous glyph in sizing corpus`)
      return run.glyphs[0].bbox
    }
    const x = bounds(`x`)
    const chars = [...appearanceCorpus].filter((c) => /[A-Za-z0-9]/.test(c))
    const meanGlyphWidth =
      chars.reduce((sum, c) => {
        const b = bounds(c)
        const width = b.maxX - b.minX
        if (!Number.isFinite(width) || width <= 0)
          throw Error(`Invalid visible glyph width`)
        return sum + width
      }, 0) / chars.length
    const measurement: CodeFontAnchor = {
      family: asset.family,
      weight: asset.weight,
      style: asset.style,
      synthesis: `none`,
      resource: asset.resource,
      capHeight: font.capHeight,
      unitsPerEm: font.unitsPerEm,
      xHeight: x.maxY - x.minY,
      appearance: { metric: `latin-prose-ui-v1`, meanGlyphWidth },
      fallback: {
        outlineXHeight: x.maxY,
        os2XHeight: font.xHeight || null,
        ascent: font.ascent,
        descent: -font.descent,
        lineGap: font.lineGap,
        // A missing glyph has no advance to match: 0, skipped when scoring.
        advances: [...fallbackCharacters].map((c) => {
          const g = font.glyphForCodePoint(c.charCodeAt(0))
          return g.id === 0 ? 0 : g.advanceWidth
        }),
      },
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
        win: {
          ascent: font[`OS/2`].winAscent,
          descent: font[`OS/2`].winDescent,
        },
      },
    }
    return fontScale(measurement) === undefined
      ? unverified(`Unusable measured appearance geometry`)
      : { status: `ready`, measurement }
  } catch {
    return unverified(`The source could not provide the complete sizing corpus`)
  }
}
