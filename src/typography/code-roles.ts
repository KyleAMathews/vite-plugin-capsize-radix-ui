import {
  physicalFontSize as normalizedFontSize,
  selectFontAnchor,
  fontScale,
  type FontAppearance,
} from "./font-normalization"

/** Actual shaped x bounds from the exact font resource/instance used by CSS. */
export interface CodeFontAnchor {
  family: string
  weight: number
  style: `normal` | `italic`
  /** Oblique records describe synthetic slant, not a separate italic file. */
  synthesis: `none` | `oblique`
  resource: string
  capHeight: number
  unitsPerEm: number
  xHeight: number
  appearance?: FontAppearance
  /** What a local fallback face must match (measureFontSource). Font units. */
  fallback?: FontFallbackMetrics
  /**
   * The face's vertical metric tables (measureFontSource). Optional: without
   * them, native inputs keep the engine's own line box (unverified).
   */
  vertical?: VerticalMetrics
}
/**
 * The vertical metrics engines read for a face's normal line height, in font
 * units, descents positive: hhea, the OS/2 typo metrics with the
 * USE_TYPO_METRICS flag (fsSelection bit 7), and OS/2 usWinAscent/Descent.
 */
export interface VerticalMetrics {
  hhea: { ascent: number; descent: number; lineGap: number }
  typo: { ascent: number; descent: number; lineGap: number }
  useTypoMetrics: boolean
  win: { ascent: number; descent: number }
}
/** Vertical metrics, both x-height readings and advances of `fallbackCharacters`. */
export interface FontFallbackMetrics {
  /** Top of the `x` outline: macOS Chrome's `ex`. */
  outlineXHeight: number
  /** OS/2 sxHeight when present: Linux Chrome's `ex`. */
  os2XHeight: number | null
  /** hhea ascender, descender (positive) and line gap. */
  ascent: number
  descent: number
  lineGap: number
  advances: readonly number[]
}
export interface CodeFontRequest {
  family: string
  weight: number
  style: `normal` | `italic`
}
export interface CodeRoleRequest {
  /** Familiar Inter-reference size of the surrounding text. */
  fontSize: number
  source: CodeFontRequest
  code: CodeFontRequest
  /** Blocks use their own reference size; inline code follows surrounding x. */
  codeBlock?: boolean
  /**
   * The role's base face, whose normalization sets the surrounding em. Emphasis
   * (bold, italic, another weight) keeps the font designer's sizing: it renders
   * at the base face's em, so inline code matches the emphasized face's
   * lowercase at that em. Decision by Kyle Mathews (GitHub KyleAMathews),
   * 2026-12-08. Defaults to `source`.
   */
  base?: CodeFontRequest
}
export type CodeRole =
  | {
      status: `ready`
      fontSize: number
      xHeight: number
      physicalFontSize: number
      source: CodeFontAnchor
      code: CodeFontAnchor
    }
  | {
      status: `unverified`
      fontSize: number | null
      physicalFontSize: number | null
      reason: string
      missing: readonly (`source` | `code`)[]
    }

/** No arbitrary reduction is applied when exact outline evidence is absent. */
export function resolveCodeRole(
  request: CodeRoleRequest,
  fonts: readonly CodeFontAnchor[] = []
): CodeRole {
  const { fontSize } = request
  if (!Number.isFinite(fontSize) || fontSize <= 0)
    return {
      status: `unverified`,
      fontSize: null,
      physicalFontSize: null,
      reason: `Source size must be finite and positive`,
      missing: [],
    }
  const find = (r: CodeFontRequest) =>
    selectFontAnchor(fonts, r.family, r.weight, r.style)
  const source = find(request.source),
    code = find(request.code),
    base = request.base ? find(request.base) : source
  if (!source || !code || !base) {
    const fallback = code ? normalizedFontSize(fontSize, code) : null
    return {
      status: `unverified`,
      fontSize,
      physicalFontSize:
        fallback !== null && Number.isFinite(fallback) && fallback > 0
          ? fallback
          : null,
      reason: `Missing, ambiguous or invalid exact-face lowercase anchor`,
      missing: [
        ...(!source || !base ? [`source` as const] : []),
        ...(!code ? [`code` as const] : []),
      ],
    }
  }
  const target = request.codeBlock ? code : source
  // The em is set by the face that owns the size: the code face for blocks,
  // the role's base face for inline code; the lowercase is the target's.
  const owner = request.codeBlock ? code : base
  const xHeight =
    2 **
    (Math.log2(fontSize) +
      Math.log2(fontScale(owner)!) +
      Math.log2(target.xHeight) -
      Math.log2(target.unitsPerEm))
  const size = fontSize
  const physicalFontSize =
    2 **
    (Math.log2(xHeight) + Math.log2(code.unitsPerEm) - Math.log2(code.xHeight))
  if (
    ![size, xHeight, physicalFontSize].every((n) => Number.isFinite(n) && n > 0)
  )
    return {
      status: `unverified`,
      fontSize,
      physicalFontSize: null,
      reason: `Resolved lowercase geometry is outside the finite range`,
      missing: [],
    }
  return {
    status: `ready`,
    fontSize: size,
    xHeight,
    physicalFontSize,
    source: { ...source },
    code: { ...code },
  }
}
