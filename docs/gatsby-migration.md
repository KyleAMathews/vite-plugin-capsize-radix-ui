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
   - With no `bodyColor`, the plain-CSS stylesheet uses typography.js's
     default, `hsla(0,0%,0%,0.8)` (headings inherit it). Component-library
     adapters (Radix, MUI, Mantine, shadcn, Base UI) keep their host's text
     color. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12.
   - `plugins`, `overrideStyles` and `overrideThemeStyles` work as in
     typography.js: each is called with `({ rhythm, scale }, options, styles)`
     in typography.js's order, and its rules come after the theme's, inside
     its scope, outranking the theme's own rules. `plugins: [new CodePlugin()]`
     from `typography-plugin-code` works unchanged: its chip, `pre` box, code
     block line height (`pre` and `pre code` at 1.42), `pre code`
     background reset and no-break spaces apply. A plugin's `font-size`,
     margins and `font-family` on text elements the engine sizes are left
     out, and so is its `line-height` outside a code block, with one console
     warning naming them; for the code plugin that is its font stack, so set
     `codeFontFamily` to it (`SFMono-Regular, Consolas, Roboto Mono,
Droid Sans Mono, Liberation Mono, Menlo, Courier, monospace`). Your own
     `overrideThemeStyles` rules are kept as written, including such
     properties: `pre { lineHeight: 1.22 }` applies, but the engine still
     sizes inline code to 92% of the surrounding lowercase. A hook rule
     outranks a theme rule only for the properties they both set, so merging
     a site rule into a plugin's (for example `tt,code { fontSize }` into the
     code plugin's) does not lift the plugin's other declarations over its
     own more specific rules.
   - Your own class rules win over the theme's prose rules, as they won over
     typography.js's element rules: the theme's rules for headings,
     paragraphs, lists and other elements carry only the element part of
     their selector's weight (`h3` is (0,0,1)), so a class (0,1,0) such as
     emotion's sets their margins and sizes. Blog-port fix, 2026-12-12.
   - The plain-CSS stylesheet starts with typography.js's base reset:
     `html { box-sizing: border-box }`, `*, *::before, *::after { box-sizing:
inherit }` and normalize's `body { margin: 0 }`. `baseReset: false`
     leaves your own reset; `includeNormalize: false` drops only the body
     margin, as in typography.js. The rest of normalize.css is not emitted.
     The adapters (Radix, MUI, Mantine, shadcn, Base UI) keep their host's
     reset, and `toJSON()` does not include it. Decision by Kyle Mathews
     (GitHub KyleAMathews), 2026-12-12.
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
   `scale()`'s `lineHeight` is the size times the body leading, with no
   snapping. typography.js's `scale()` rounded it up to whole or half rhythm
   lines (compass-vertical-rhythm's `linesForFontSize`), so a small step such
   as `scale(-1/4)` at 18px/1.45 got 26.1px there and gets 21.9px here. That
   difference is on purpose. Decision by Kyle Mathews (GitHub KyleAMathews),
   2026-12-12: "we're not trying to do vertical rhythm here so the snapping
   isn't useful". Headings are unaffected: typography.js set h1–h6 to
   `headerLineHeight` times their size, as the engine does.
4. **`rhythm` inside the hooks is the engine's.** The `rhythm` and `scale`
   handed to `overrideThemeStyles` and plugins are the theme's own:
   `rhythm(1)` is one body size there too, not typography.js's one line.
   Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: callbacks get
   the library's rhythm(). A rule such as `paddingLeft: rhythm(5 / 8)` keeps
   its typography.js width only when multiplied by the old leading, as in
   step 3.
5. **Prose needs no class.** typography.js styled every element globally; the
   engine styles headings, paragraphs and lists at any depth inside the
   `.typography` root the plugin puts on `<html>`, in normal block flow. Each
   element's last child keeps its bottom margin, which collapses with what
   follows, as in typography.js. Lists, quotes, definition lists and tables
   keep their own nested spacing. To change the space after an element, set
   `--type-margin-end` on it (for example `style={{ "--type-margin-end":
rhythm(2) }}`); a plain `marginBottom` also works, but it drops the engine's
   compensation for that pair.
6. **Expect the faces to change size slightly.** The engine sizes each face to
   the reference lowercase height, so a face with a small x-height (Cooper
   Hewitt) comes out about 5% larger than its nominal size, the same way in
   every engine.

Unchanged: `gatsby-plugin-emotion`, react-helmet, prismjs themes and remark
plugins work alongside it. `omitGoogleFont` has no counterpart: the engine
doesn't load fonts; the site imports them (`typeface-*`, Fontsource, or its
own `@font-face`).
