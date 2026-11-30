import {
  inspectFontCoverage,
  physicalFontSize,
  type FontAppearance,
  assessVerticalProfile,
  assessLineSpacing,
  verticalProfiles,
  type TypographyOptions,
  type CodeFontAnchor,
  type Typography,
  type CoverageFace,
} from "../src/typography"

export interface FontInventory {
  fonts: {
    id: string
    family: string
    faces: {
      weight: number
      style: string
      capRatio: number
      capHeight: number
      unitsPerEm: number
      xHeight: number
      appearance?: FontAppearance
      points: number[]
      resource: string
    }[]
  }[]
}
export interface Repertoires {
  repertoires: Record<string, { samples: string[]; description: string }>
}
export function inspectFonts(
  inventory: FontInventory,
  repertoires: Repertoires,
  options: Required<TypographyOptions>,
  lineHeights: { body: number; heading: number },
  theme?: Typography
) {
  const ctx = document.createElement(`canvas`).getContext(`2d`)!
  const size = Number.parseFloat(options.baseFontSize),
    cap = size * (1490 / 2048)
  const basic = Array.from({ length: 95 }, (_, i) =>
    String.fromCodePoint(i + 32)
  )
  const selected = inventory.fonts.filter((font) =>
    [
      options.bodyFontFamily[0],
      options.headerFontFamily[0],
      options.codeFontFamily[0],
    ].includes(font.family)
  )
  // These fixtures are Fontsource's delivered latin assets. A cmap union keeps
  // unsupported characters visible when a requested font lacks another's glyph.
  const delivered = [
    ...new Set(
      selected.flatMap((font) => font.faces.flatMap((face) => face.points))
    ),
  ].map((point) => String.fromCodePoint(point))
  const sets = {
    ...repertoires.repertoires,
    "basic-latin": {
      samples: basic,
      description: `Printable ASCII letters, numbers and punctuation; no accented letters.`,
    },
    "provider-latin": {
      samples: delivered,
      description: `Union of mapped characters in the selected Fontsource Latin assets; delivery coverage, not a language guarantee.`,
    },
    combining: {
      samples: [
        ...basic,
        `A\u0301`,
        `A\u030A\u0301`,
        `a\u0323\u0302`,
        `g\u0327`,
        `a\u0301\u0301\u0301`,
      ],
      description: `Basic Latin plus five explicit combining sequences; arbitrary stacking is not certified.`,
    },
  }
  return [options.bodyFontFamily[0], options.headerFontFamily[0]].map(
    (family, index) => {
      const role = index === 1 ? `heading` : `body`
      const font = inventory.fonts.find((f) => f.family === family)!
      const providers: CoverageFace[] = [400, 700].flatMap((weight) =>
        [`normal`, `italic`].map((style) => {
          const face =
            font.faces.find((f) => f.weight === weight) ?? font.faces[0]
          const exact = theme?.fontFace(role, {
            weight,
            style: style as `normal` | `italic`,
          })
          const active =
            exact ??
            theme?.fontFace(role, { weight: face.weight, style: `normal` }) ??
            face
          const physical = theme
            ? exact
              ? physicalFontSize(size, exact)
              : size
            : font.faces.some((candidate) => candidate.weight === weight)
              ? physicalFontSize(size, face)
              : size
          return {
            identity: `${active.resource};requested=${weight}/${style};source=${active.weight}/${active.style};${navigator.userAgent};size=${physical};dpr=${devicePixelRatio};canvas`,
            referenceCapHeight: cap,
            read: (sample: string) => {
              if (
                ![...sample].every((c) =>
                  face.points.includes(c.codePointAt(0)!)
                )
              )
                return null
              ctx.font = `${style} ${weight} ${physical}px ${theme?.fontFamily(role) ?? JSON.stringify(family)}`
              ctx.textBaseline = `alphabetic`
              ctx.fontKerning = `normal`
              const m = ctx.measureText(sample)
              return {
                above: m.actualBoundingBoxAscent,
                below: m.actualBoundingBoxDescent,
              }
            },
          }
        })
      )
      const codeFont = inventory.fonts.find(
        (f) => f.family === options.codeFontFamily[0]
      )
      if (theme && codeFont)
        for (const weight of [400, 700])
          for (const style of [`normal`, `italic`] as const) {
            const resolved = theme.codeRole({
              fontSize: size,
              heading: index === 1,
              weight,
              style,
            })
            const face = codeFont.faces.find((f) => f.weight === weight)
            providers.push({
              identity: `${resolved.status === `ready` ? resolved.code.resource : (face?.resource ?? `missing`)};inline-code;source=${family};${weight}/${style};${navigator.userAgent};size=${resolved.physicalFontSize};dpr=${devicePixelRatio};canvas`,
              referenceCapHeight: cap,
              read: (sample) => {
                if (
                  resolved.status !== `ready` ||
                  !face ||
                  ![...sample].every((c) =>
                    face.points.includes(c.codePointAt(0)!)
                  )
                )
                  return null
                ctx.font = `${style} ${weight} ${resolved.physicalFontSize}px ${theme.codeFamily}`
                const m = ctx.measureText(sample)
                return {
                  above: m.actualBoundingBoxAscent,
                  below: m.actualBoundingBoxDescent,
                }
              },
            })
          }
      const coverage = inspectFontCoverage({
        coverage: options.coverage,
        sets,
        faces: providers,
        profiles: Object.entries(verticalProfiles).map(([name, profile]) => ({
          name,
          profile,
        })),
      })
      // Unknown named groups cannot certify the selected profile or line spacing.
      const faces = coverage.faces.map((face) => ({
        ...face,
        known: face.known && coverage.missingSets.length === 0,
      }))
      return {
        family,
        profile: assessVerticalProfile(faces, options.profile),
        leading: assessLineSpacing({
          measure: {
            fontSize: size,
            lineHeight: index === 0 ? lineHeights.body : lineHeights.heading,
          },
          faces,
          multiline: true,
        }),
        above: coverage.above,
        below: coverage.below,
        faces,
        coverage,
        normalization: theme?.normalizationStatus[index],
      }
    }
  )
}

/** Manifest geometry comes from exact shaped outlines in prototype:prepare. */
export function codeFontAnchors(inventory: FontInventory): CodeFontAnchor[] {
  return inventory.fonts.flatMap((font) =>
    font.faces.flatMap((face) =>
      ([`normal`, `italic`] as const).map((style) => ({
        family: font.family,
        weight: face.weight,
        style,
        synthesis:
          style === `italic` ? (`oblique` as const) : (`none` as const),
        resource: face.resource,
        capHeight: face.capHeight,
        unitsPerEm: face.unitsPerEm,
        xHeight: face.xHeight,
        appearance: face.appearance,
      }))
    )
  )
}
