// Fonts and pairings of the shareable demo. The web fonts are the exact
// Fontsource files the repository installs, served from a public CDN at the
// installed version, so the build-time measurements describe the bytes the
// browser downloads.
import type { CodeFontAnchor } from "../../src/typography"

export type Generic = `sans-serif` | `serif` | `monospace`
export interface ShareFamily {
  /** Fontsource package id, e.g. `work-sans`. */
  id: string
  family: string
  generic: Generic
}
export const families: readonly ShareFamily[] = [
  { id: `inter`, family: `Inter`, generic: `sans-serif` },
  { id: `work-sans`, family: `Work Sans`, generic: `sans-serif` },
  { id: `fraunces`, family: `Fraunces`, generic: `serif` },
  { id: `source-sans-3`, family: `Source Sans 3`, generic: `sans-serif` },
  { id: `playfair-display`, family: `Playfair Display`, generic: `serif` },
  { id: `instrument-sans`, family: `Instrument Sans`, generic: `sans-serif` },
  { id: `instrument-serif`, family: `Instrument Serif`, generic: `serif` },
  { id: `lato`, family: `Lato`, generic: `sans-serif` },
  { id: `newsreader`, family: `Newsreader`, generic: `serif` },
  {
    id: `atkinson-hyperlegible`,
    family: `Atkinson Hyperlegible`,
    generic: `sans-serif`,
  },
  { id: `space-grotesk`, family: `Space Grotesk`, generic: `sans-serif` },
  { id: `crimson-text`, family: `Crimson Text`, generic: `serif` },
  { id: `rosario`, family: `Rosario`, generic: `sans-serif` },
  { id: `pt-sans`, family: `PT Sans`, generic: `sans-serif` },
  { id: `oswald`, family: `Oswald`, generic: `sans-serif` },
  {
    id: `libre-baskerville`,
    family: `Libre Baskerville`,
    generic: `serif`,
  },
  { id: `raleway`, family: `Raleway`, generic: `sans-serif` },
  { id: `merriweather`, family: `Merriweather`, generic: `serif` },
  {
    id: `merriweather-sans`,
    family: `Merriweather Sans`,
    generic: `sans-serif`,
  },
  { id: `source-code-pro`, family: `Source Code Pro`, generic: `monospace` },
]
export const codeFamily = `Source Code Pro`

export interface Pairing {
  id: string
  title: string
  body: string
  heading: string
}
export const pairings: readonly Pairing[] = [
  {
    id: `field-notes`,
    title: `Field notes`,
    body: `Work Sans`,
    heading: `Fraunces`,
  },
  { id: `workday`, title: `Workday`, body: `Inter`, heading: `Inter` },
  {
    id: `press-room`,
    title: `Press room`,
    body: `Source Sans 3`,
    heading: `Playfair Display`,
  },
  {
    id: `studio`,
    title: `Studio`,
    body: `Instrument Sans`,
    heading: `Instrument Serif`,
  },
  {
    id: `reading-room`,
    title: `Reading room`,
    body: `Lato`,
    heading: `Newsreader`,
  },
  {
    id: `blueprint`,
    title: `Blueprint`,
    body: `Atkinson Hyperlegible`,
    heading: `Space Grotesk`,
  },
  {
    id: `literary`,
    title: `Literary`,
    body: `Crimson Text`,
    heading: `Rosario`,
  },
  { id: `poster`, title: `Poster`, body: `PT Sans`, heading: `Oswald` },
]

/** One measured face, with the CDN file the browser downloads for it. */
export interface ShareFace {
  family: string
  weight: number
  style: `normal` | `italic`
  url: string
  measurement: CodeFontAnchor
}
export interface ShareFonts {
  faces: ShareFace[]
}

export const familyOf = (name: string) => {
  const found = families.find((f) => f.family === name)
  if (!found) throw Error(`Unknown demo family: ${name}`)
  return found
}

/** `@font-face` rules for every measured face, `font-display: swap`. */
export function fontFaceCss(fonts: ShareFonts) {
  return fonts.faces
    .map(
      (f) =>
        `@font-face{font-family:${JSON.stringify(f.family)};font-style:${f.style};font-weight:${f.weight};font-display:swap;src:url(${JSON.stringify(f.url)}) format("woff2")}`
    )
    .join(`\n`)
}

export interface ShareChoice {
  body: string
  heading: string
}
/** Theme options for a choice: each stack ends in its generic class. */
export function themeOptions(choice: ShareChoice) {
  return {
    title: `${choice.body} / ${choice.heading}`,
    baseFontSize: `17px` as const,
    baseLineHeight: `normal` as const,
    headerLineHeight: 1.1,
    scaleRatio: 2,
    bodyFontFamily: [choice.body, familyOf(choice.body).generic],
    headerFontFamily: [choice.heading, familyOf(choice.heading).generic],
    codeFontFamily: [codeFamily, `monospace`],
  }
}
export const anchors = (fonts: ShareFonts) =>
  fonts.faces.map((f) => f.measurement)
