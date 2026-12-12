const { Typography } = require(`vite-plugin-capsize-radix/typography`)
// Measured once from the web font files with typography-next-measure-fonts.
const fonts = require(`./font-metrics.json`)

// The blog's shape: one web family for headings and body, 18px, 1.45 leading.
module.exports = new Typography(
  {
    baseFontSize: `18px`,
    baseLineHeight: 1.45,
    headerFontFamily: [`Literata`, `serif`],
    bodyFontFamily: [`Literata`, `serif`],
    blockMarginBottom: 0.85,
  },
  { fonts }
)
