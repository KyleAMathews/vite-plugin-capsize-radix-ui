# Moving a Gatsby site from gatsby-plugin-typography

What changes when a site that uses `gatsby-plugin-typography` and
typography.js moves to `gatsby-plugin-typography-next` and this engine.
Worked through on a real blog (Gatsby 5, emotion, react-helmet, prismjs,
Cooper Hewitt from `typeface-cooper-hewitt`, 2026-12-12); each step below is
one that blog needed.

1. **Swap the packages and the plugin.** Remove `gatsby-plugin-typography`,
   `typography` and typography plugins and themes; add
   `gatsby-plugin-typography-next` and `vite-plugin-capsize-radix`. In
   `gatsby-config.js`, change `resolve` and keep `pathToConfigModule`.
2. **Rewrite the theme module.** `new Typography(options)` from
   `vite-plugin-capsize-radix/typography` takes typography.js's option names
   (`baseFontSize`, `baseLineHeight`, `headerFontFamily`, `bodyFontFamily`,
   `headerWeight`, `bodyWeight`, `boldWeight`, `bodyColor`, `headerColor`,
   `blockMarginBottom`). Differences:
   - typography.js's default body color was `hsla(0,0%,0%,0.8)` (headings
     inherited it); the engine's default is `inherit`. Set `bodyColor` to keep
     it.
   - `typography-plugin-code` is built in: set `codeFontFamily` (its stack
     was `SFMono-Regular, Consolas, Roboto Mono, Droid Sans Mono, Liberation
Mono, Menlo, Courier, monospace`). The engine sizes inline code to 92% of
     the surrounding lowercase, so `code { font-size: 85% }` rules no longer
     apply. Its inline chip (a 4% gray background, `0.2em` vertical padding) is not
     part of the engine: add it in site CSS.
   - Measure the site's font files once (`typography-next-measure-fonts`) and
     pass them as `{ fonts }`. Without them the faces are not sized and the
     page gets no local fallback faces or font-loading snippet.
3. **`rhythm()` is a different unit.** typography.js's `rhythm(1)` was one
   line height (18px × 1.45 = 26.1px); the engine's is one normalized body
   size (18px). Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23:
   spacing rhythm is normalized body size independent of line height. To keep
   a layout's widths and spacing, multiply by the old leading, for example
   `const lineRhythm = (n) => typography.rhythm(n * 1.45)`, and the same for
   `blockMarginBottom` (`0.85` becomes `0.85 * 1.45`).
   `rhythm` and `scale` stay bound, so `const { rhythm, scale } = typography`
   works as before. `scale(step)` returns `fontSize` and `lineHeight` plus the
   engine's custom properties for inline code; spreading it into a style
   object carries those along, which is harmless.
4. **`overrideThemeStyles` has no equivalent.** Move those rules into site
   CSS, for example emotion's `<Global styles={…}>` in the layout, using
   `rhythm` as before. The engine's own rules are scoped (`@scope`) and win
   over a plain element or single-class selector where both set the same
   property.
5. **Mark the prose.** typography.js styled every element globally; the
   engine styles headings, paragraphs and lists inside an element with the
   `type-prose` class (inside the `.typography` root the plugin puts on
   `<html>`). Outside it, a heading keeps the browser's size and inherits the
   body's line height, so multi-line titles overlap. Put `type-prose` on a
   plain wrapper around the page's content and on the element that holds the
   Markdown HTML, never on an element with its own layout styles: the theme
   sets `display: flex` and resets margins there.
6. **Expect the faces to change size slightly.** The engine sizes each face to
   the reference lowercase height, so a face with a small x-height (Cooper
   Hewitt) comes out about 5% larger than its nominal size, the same way in
   every engine.

Unchanged: `gatsby-plugin-emotion`, react-helmet, prismjs themes and remark
plugins work alongside it. `omitGoogleFont` has no counterpart: the engine
doesn't load fonts; the site imports them (`typeface-*`, Fontsource, or its
own `@font-face`).
