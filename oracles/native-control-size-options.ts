import type { TypographyOptions } from "../src/typography/typography"
export const options = {
  bodyFontFamily: [`josefin-sans`],
  headerFontFamily: [`literata`],
  codeFontFamily: [`source-code-pro`],
  baseFontSize: `16px`,
  bodyWeight: 400,
  headerWeight: 700,
  boldWeight: 700,
  scaleRatio: 2,
  baseLineHeight: 1.45,
  headerLineHeight: 1.1,
  profile: { above: 1, below: 0, bleed: 0 },
  codeBlockFontSize: `19px`,
  codeBlockLineHeight: 27 / 19,
} satisfies TypographyOptions
