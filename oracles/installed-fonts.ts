/**
 * Fonts installed on the machine running the oracles, read from the system
 * font directories with fontkit, independently of any browser. A family the
 * library loads may also be installed (PT Sans ships with macOS, including
 * an italic our manifest lacks), and engines then differ in which face draws
 * a style the page doesn't supply.
 *
 * ```ts
 * installedFace(`PT Sans`, 400, `italic`) // macOS → { file: `/System/Library/Fonts/Supplemental/PTSans.ttc`, ... }
 * installedFace(`Inter`, 400, `italic`) // → undefined unless installed
 * ```
 */
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { createRequire } from "node:module"

const require = createRequire(import.meta.url)
const fontkit = createRequire(require.resolve(`@capsizecss/unpack`))(
  `fontkit`
) as {
  openSync(file: string): FontkitFont | { fonts: FontkitFont[] }
}

export interface FontkitFont {
  familyName: string
  postscriptName: string
  unitsPerEm: number
  italicAngle: number
  name?: { records?: { preferredFamily?: Record<string, string> } }
  glyphForCodePoint(cp: number): { advanceWidth: number }
  layout(
    text: string,
    features: Record<string, boolean>
  ): { advanceWidth: number }
}

type Os2 = { usWeightClass: number; fsSelection?: { italic?: boolean } }
/** The font's OS/2 table, whose name isn't a plain property key. */
const os2 = (font: FontkitFont) =>
  (font as unknown as Record<string, Os2 | undefined>)[`OS/2`]

export interface InstalledFace {
  family: string
  weight: number
  style: `normal` | `italic`
  file: string
  postscriptName: string
  font: FontkitFont
}

/** The directories each platform installs fonts in, system and user. */
export function fontDirectories(
  platform: string = process.platform,
  home: string = os.homedir()
): string[] {
  if (platform === `darwin`)
    return [
      `/System/Library/Fonts`,
      `/Library/Fonts`,
      path.join(home, `Library/Fonts`),
    ]
  if (platform === `win32`)
    return [
      path.join(process.env.WINDIR ?? `C:\\Windows`, `Fonts`),
      path.join(
        process.env.LOCALAPPDATA ?? path.join(home, `AppData/Local`),
        `Microsoft/Windows/Fonts`
      ),
    ]
  return [
    `/usr/share/fonts`,
    `/usr/local/share/fonts`,
    path.join(home, `.local/share/fonts`),
    path.join(home, `.fonts`),
  ]
}

const fontFile = /\.(ttf|otf|ttc|otc)$/i

function files(dir: string, out: string[] = []): string[] {
  let entries: fs.Dirent[]
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true })
  } catch {
    return out
  }
  for (const entry of entries) {
    const at = path.join(dir, entry.name)
    if (entry.isDirectory()) files(at, out)
    else if (fontFile.test(entry.name)) out.push(at)
  }
  return out
}

const familyOf = (font: FontkitFont) =>
  font.name?.records?.preferredFamily?.en ?? font.familyName

let cache: InstalledFace[] | undefined

/** Every face in the system font directories that fontkit can read. */
export function installedFaces(): InstalledFace[] {
  if (cache) return cache
  cache = []
  for (const file of fontDirectories().flatMap((dir) => files(dir))) {
    let opened: ReturnType<typeof fontkit.openSync>
    try {
      opened = fontkit.openSync(file)
    } catch {
      continue
    }
    for (const font of `fonts` in opened ? opened.fonts : [opened]) {
      try {
        const italic =
          !!os2(font)?.fsSelection?.italic || font.italicAngle !== 0
        cache.push({
          family: familyOf(font),
          weight: os2(font)?.usWeightClass ?? 400,
          style: italic ? `italic` : `normal`,
          file,
          postscriptName: font.postscriptName,
          font,
        })
      } catch {
        continue
      }
    }
  }
  return cache
}

/** The installed face for a family, weight and style, if one is installed. */
export const installedFace = (
  family: string,
  weight: number,
  style: `normal` | `italic`
): InstalledFace | undefined =>
  installedFaces().find(
    (f) =>
      f.family.toLowerCase() === family.toLowerCase() &&
      f.weight === weight &&
      f.style === style
  )

/**
 * A run's advance, in font units, shaped as the page shapes it: kerning,
 * ligatures and contextual alternates off; the face's other default features
 * (alternates some faces substitute through `rclt` or `ccmp`) stay on, as they
 * do in every engine.
 */
export const runUnits = (font: FontkitFont, text: string): number =>
  font.layout(text, { kern: false, liga: false, calt: false }).advanceWidth
