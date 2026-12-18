# Inter-reference typography

The new `vite-plugin-capsize-radix/typography` entry point is an experimental,
framework-independent theme compiler. Component adapters support Radix Themes
and MUI; native CSS supports ordinary reading content. The original Vite plugin
remains available at the package root.

## Guiding principles

1. **Switching fonts should be as easy as switching colors.** A font choice
   should fit the system's established sizing, line height and spacing
   relationships, so exploring another typeface is a routine design change.
2. **Great typography is a dynamic system of relationships.** Preserve
   typography.js's high-level controls for shaping the feel of typography,
   then compile those choices into precise CSS for reading content and
   component libraries. The relationships should carry through as settings
   change; users should not have to tune each CSS declaration independently.

These principles guide the API and integrations. Explicit size and line-height
choices remain under the user's control; diagnostics explain potential
collisions without changing those choices automatically.

## Reference sizing

`baseFontSize: "16px"` targets the familiar apparent size of ordinary 16px
Inter. A provisional geometric score combines actual lowercase x outline height
(62.5%) with frequency-weighted visible glyph width (37.5%). The compiler emits
an explicit physical `font-size` for each role's base face (body, heading and
the native controls' faces); capital height, line height and spacing remain
independent. It preserves glyph proportions, natural widths and stroke
character. Equal wrapping is not promised.

Emphasis keeps the font designer's sizing: bold, italic and other weights
(`strong`, `em`, native weight props, weight utilities) render at the em of
the surrounding base face, not resized to their own score. Decision by Kyle
Mathews, 2026-12-08.

`normalizationStatus` reports evidence for the default body/heading, bold and
italic combinations. Complete records include the versioned width measurement;
missing or ambiguous records retain physical CSS sizing and remain unverified.
A regular file is not exact evidence for browser-synthesized bold. Remeasure
legacy records using the Node-only helper in [font sources](font-sources.md).
The candidate can change after the frozen third study is analyzed.

Explicit numeric line height means reference size times the chosen ratio.
`normal` uses the pinned Inter metrics (1984 ascent + 494 descent at 2048 units),
so 16px produces an explicit 19.359375px line height during SSR. Profiles
reserve room above the first baseline and below the last. They never rescale
text or increase authored line height. Inter-reference capital units remain an
internal unit for this exterior protection and reference placement.

## Scoped styles

`toString()`, `createStyles()` and `injectStyles()` emit CSS `@scope` rules. A
custom `scope` selects the root; put `data-typography-scope` on each root and
portalled copy so outer themes stop before it. Each distinct theme needs a
distinct selector. The component adapters return marked root/portal props.
`toJSON()` remains a selector → declaration map for stylesheet consumers and
inspection; callers emitting that map must add their own scope boundary.
Current `@scope` browser support is required.

The map's `@font-face N` keys are faces. An engine-conditional rule is one
nested at-rule key, written at the top level like the faces: the system
stack's Firefox override is
`"@supports (-moz-appearance: none)": { ":root": { … } }`. Decision by Kyle
Mathews (GitHub KyleAMathews), 2026-12-09: toJSON() carries
engine-conditional rules as nested at-rule keys; the `Stylesheet` type allows
one level of at-rule nesting. `isNestedRuleKey(key)` tells such a key from a
selector, a face or an `@property` registration.

## Character coverage and exterior profiles

```ts
const options = {
  coverage: {
    sets: ["basic-latin"],
    samples: ["São Paulo", "A\u0301"],
  },
}
```

Coverage is a finite measurement request. `inspectFontCoverage` expands named
sets supplied by a font adapter plus complete custom samples. It retains
unsupported samples, face identities and every limiting ascent/descent sample.
It recommends the first fitting profile from an ordered candidate list only
when the requested evidence is complete. The function returns data; it changes
no CSS, size, line height or spacing.

The lab offers printable Basic Latin without accents, Latin-1 with accents,
the cmap union of the selected Fontsource Latin assets, and selected combining
sequences. Provider subset names describe font delivery; they are not language
certificates. A missing glyph stays visible instead of disappearing through an
intersection with supported characters. A custom sequence is measured verbatim;
individual character measurements do not certify every possible combination.

The font asset adapter remains a prototype. It reads exact local font files
with the fontkit dependency supplied by Capsize's unpack tooling, retaining
resource hashes, outlines and cmaps. Application font measurements must refer
to the face actually selected by CSS. The engine's `fonts` context accepts that
evidence; omitting it keeps native metric normalization and unverified status.

## Create a theme

```ts
import Typography, {
  verticalProfiles,
} from "vite-plugin-capsize-radix/typography"

// Supply your chosen font-face stylesheet and component-library CSS in the app.
const options = {
  title: "Everyday",
  baseFontSize: "16px" as const,
  baseLineHeight: "normal" as const,
  headerLineHeight: 1.1,
  scaleRatio: 2,
  bodyFontFamily: ["Atkinson Hyperlegible", "sans-serif"],
  headerFontFamily: ["Instrument Serif", "serif"],
  codeFontFamily: ["Source Code Pro", "monospace"],
  bodyWeight: 400,
  headerWeight: 400,
  boldWeight: 700,
  profile: verticalProfiles.regular,
}

const theme = new Typography(options)
// Generate once during a build or server render; ship ordinary CSS.
const css = theme.toString({ adapter: "radix", scope: ".typography" })
```

No Inter download, DOM measurement or client runtime is needed to compile.
Default `normal` is a deterministic reference, so browsers use the same authored
line height rather than their own native rounding. For deliberate calibration
to a specific browser, `measureInterReference` remains an optional tool in
`/typography/browser`; supply its `InterReference` explicitly to override
the default. Such custom snapshots retain exact-size completeness and provenance.

Numeric settings need no reference snapshot:

```ts
const reading = new Typography({
  baseFontSize: "18px",
  baseLineHeight: 1.45,
  headerLineHeight: 1.1,
  bodyFontFamily: ["Literata", "serif"],
})
reading.scale(0.5) // CSS style object: { fontSize, lineHeight }
reading.rhythm(0.5) // CSS length; 9px; half the normalized body size
reading.toJSON() // selector → declaration map, plus faces and @supports rules
reading.toString() // scoped CSS
reading.createStyles() // same CSS string
```

The constructor's numeric defaults remain 16px, body line height 1.45, heading
line height 1.1, and scale ratio 2. All demo presets explicitly choose
`normal` for body text and the tighter 1.1 ratio for headings. Inter-reference `normal`
remains available for headings in the live controls. `scale()` accepts fractional
steps without rhythm snapping. The nine
adapter steps are -.5, -.25, 0, .25, .5, .75, 1, 1.5 and 2; semantic h1–h6 use
1, .75, .5, .25, 0 and -.25. `getReferenceSizes(extraSteps)` includes custom
`scale()` sizes when using `normal`.

Missing sizes in an explicitly supplied custom normal-reference snapshot produce `referenceStatus.status = "unverified"`
with `missingSizes`, null unresolved token line heights and an empty stylesheet.
`scale()` still returns font size but omits an unresolved line height;
`rhythm()` still returns body-size spacing without reference evidence. Missing glyph-envelope
evidence is a separate diagnostic and does not prevent CSS generation.

## Automatic inline code

Inline `code`, `kbd`, `samp` and native Code roles use 92% of the surrounding
role's actual lowercase `x` height after exact-face normalization; inside
emphasis that is the emphasized face's `x` at the base face's em. They keep the code font's natural width. The source
role includes size, family, weight and style; an h1 code instance follows the
heading, and a caption follows the caption. Native size requests apply before
matching. Repeated code nesting applies matching once; compiler-owned sub/sup
reductions and emphasis retain the corresponding source geometry.

Pass trusted `CodeFontAnchor` records as the constructor's `fonts` dependency,
alongside any `reference` snapshot. Each record contains family, exact weight
and style, resource identity, synthesis provenance, unitsPerEm, capHeight and
actual shaped xHeight. `prototype/measure-fonts.cjs` derives the demo's x bounds
from its exact WOFF2 files; reported OS/2 x-height alone is insufficient for
some fonts. These anchors are retained by `.context()`.

```ts
const theme = new Typography(
  {
    baseFontSize: "16px",
    baseLineHeight: 1.45,
    bodyFontFamily: ["Inter"],
    codeFontFamily: ["Source Code Pro"],
    codeBlockFontSize: "14px",
    codeBlockLineHeight: 1.3,
  },
  { fonts: measuredFontAnchors }
)

theme.codeRole() // ready geometry or structured unverified evidence
theme.codeStatus // body/heading, regular/bold and normal/italic evidence
```

Inline code first normalizes the exact lowercase outlines, then uses a 0.92
role scale so it sits more quietly within prose. Its actual lowercase height
is 92% of the surrounding source role's height. This applies once across nested
code and native size/weight requests; it does not squeeze widths or change the
surrounding line height. The raw `resolveCodeRole` primitive retains exact 1:1
lowercase matching; `Typography.codeRole` applies the inline role policy.

Missing or duplicate exact-face anchors stay `unverified`. Compilation remains
available with independently normalized code sizing when complete code metrics exist, with the same
inline role scale and without claiming verified lowercase matching. The demo's
italic anchors describe synthesized oblique faces, not separately measured
italic files. The default reflects a visual comparison of the demo pairings;
no x-height ratio guarantees perceptual equality for all glyphs. Font loading
and fallback faces are described in
[Font loading stability](#font-loading-stability).

Block code does not use inline matching. `codeBlockFontSize` is a familiar
Inter-reference size, defaulting to `.85 * baseFontSize`; `codeBlockLineHeight`
accepts a numeric ratio, `"normal"`, or `"body"` (the default, preserving the
absolute body line height). `"normal"` uses the deterministic Inter reference
at the block's own size. Inline code preserves the enclosing line height;
standalone native code retains its own source role's line height.

A `pre` starts independent block typography, including when a native component
renders the `pre` element. Its code family, physical size and line height win
over nested managed native text roles. Explicit native weights and inner
emphasis remain available. Code wrappers do not change block sizing. Authored
newlines remain intact, and long lines scroll horizontally within the available
width rather than wrapping at spaces.

## Mark up an application

```tsx
<Theme className="typography">
  <Heading size="6">A new beginning</Heading>
  <Button>
    <span className="type-control-label">Ågyp · Save</span>
  </Button>
  <TextField.Root defaultValue="Zürich" />
  <article>
    <h1>A rhythm of your own</h1>
    <p>
      Ordinary inline <strong>emphasis</strong> stays in the flow.
    </p>
  </article>
</Theme>
```

Load generated CSS after Radix CSS. Keep the theme scope on the component
ancestor. Portal content also needs that scope. Semantic headings, paragraph
geometry, code families and rhythm spacing apply at any depth in the scope. Inline emphasis
and links retain normal inline layout. Flex buttons need the protected label
wrapper; inputs retain native padding and receive a profile-based minimum
control height. Arbitrary CSS overrides of these measures are outside this
prototype's contract. Explicit Radix size and weight requests participate in
source-role matching. Responsive Radix size props, arbitrary per-component
font/color overrides and other component libraries need further adapter work.

A text input's line box is the larger of the theme's line height for its size
step and the input font's `normal` line height in every engine. Browsers
disagree about inputs with a tight line height: Firefox and WebKit never go
below the font's `normal`, while Chrome falls back to `normal` only in some
cases. One explicit value is the same everywhere and never clips accents or
descenders. So at tight leadings an input sits slightly taller than body text.
The library writes it as a literal `line-height`, so it holds without
JavaScript. A host with a fixed editor height keeps it: MUI's input keeps its
editor height and Radix's input fills the root's content box, and the line box
is centered in that box, extending past it when it is taller. Decision by Kyle
Mathews (GitHub KyleAMathews), 2026-12-11: a fixed-height host (MUI's editor
height, Radix's root content) keeps its content box; the line box is centered
in it. Base UI's editor is the line box itself, with whole-pixel margins that
keep its frame. It needs
the input face's vertical metrics (hhea, OS/2 typo with `USE_TYPO_METRICS`,
win). Without them, or when a breakpoint's face is unknown, the input keeps the
browser's own line box and reports unverified. Decision by Kyle Mathews (GitHub
KyleAMathews), 2026-12-07. An input whose font the author changes in raw CSS
to a face the library doesn't know is the author's: it owes no normalized
geometry (2026-11-23).

Profiles are conservative exterior envelopes expressed in reference-cap units,
plus a CSS-pixel bleed. They are not classifications that change font scale.
A compact profile can clip a tall accent or deep descender; a large profile
cannot prevent adjacent lines colliding if you choose very tight line height.
The diagnostics report measured coverage and potential overlap without changing
settings. Finite sample coverage never proves safety for every possible glyph,
combining sequence, fallback or variable-font instance.

## Demo and verification

```sh
pnpm prototype:prepare
pnpm demo:build
pnpm prototype:serve
# Open http://127.0.0.1:4175/demo/index.html
pnpm demo:check
pnpm demo:test
pnpm demo:test:prose
```

The demo includes twelve presets, all 39 imported families, a functional fake SaaS
workspace, an article, a nine-size specimen, live controls, scoped warnings and
CSS/configuration export. Theme switching preserves customized settings. A font
still matching the outgoing preset's default follows the incoming preset;
custom body/heading fonts stay selected. Size, scale, line-height and profile
adjustments persist, and Reset restores the initial defaults. The theme selector
supports immediate Up/Down previews while focused.
The component-library chooser and sidebar dropdowns use Radix Themes Select,
including its trigger, caret, portalled menus and keyboard behavior. With the
theme chooser closed, Up/Down previews a theme immediately; Enter or Space
opens the menu for ordinary selection. These controls remain Radix when the
application preview switches component libraries.

“Match Inter” uses bundled Inter metrics to generate explicit pixel line heights.
The result is deterministic across server and client. The controls show that
line height and its ratio; choosing Custom starts from the same ratio, so the
geometry stays continuous at every size. Both modes keep the ratio controls
visible to preserve panel layout. An explicit custom browser snapshot may
retain browser-specific per-size rounding if an application deliberately supplies it.

The reusable DevTools, read-only local MCP server, theme skill, Base UI and
shadcn adapters are implemented. Materialize remains roadmap work. This is a
typography.js-shaped API rather than full compatibility with every historical
plugin, override callback or font-fetching option. See [the current preview](../PREVIEW.md)
for installation and supported boundaries.

`demo:test` exercises the mounted Radix or MUI app in Chromium, Firefox and
WebKit. Baseline spacing and exterior geometry use authored reference dimensions;
cap and physical-em probes use each selected source at independently predicted
apparent size. Cap and line-height comparisons retain0.06px tolerance in every
engine. A separate Firefox CSS-em sanity bound accounts for Q10 per-stage
quantization; it does not loosen glyph geometry or paint comparisons.

The control stress fixture forces overflow clipping and compares against a
taller reference with strict zero missing/changed dark-pixel checks. It covers
16px/18.5px, normal/custom leading, extended profile and DPR1; deliberately
undersized controls must lose ink. Radix passes all39fonts in each engine. MUI
passes Chromium/Firefox; WebKit retains a Josefin Sans18.5normal Å-ring failure
in this forced-hidden fixture. Actual MUI overflow is visible: ink survives
outside the colored frame, with a potential contrast issue. Native frame/profile
placement is separate from universal ink containment. No paint threshold was
loosened and the stress failure remains open.

The generated prose rules carry typography.js’s block, nested-list,
inline and table spacing defaults into both CSS adapters. See
[the prose port notes](legacy-prose-port.md) for the inherited relationships
and their adaptations to normalized text boxes.

Managed composition uses an Inter reference frame for layout and retains the
larger protected text box for clipping safety outside block flow. In block
flow at any depth in `.typography`, paragraphs, headings, lists and quotes are
reference line boxes (the offsets are in their padding), so an author's margin
is the space between line boxes, as in typography.js (see
[author spacing](spacing-tokens.md#author-spacing)); nested lists/quotes
reserve their outside only once. `.type-flow` provides a flex column for ordinary paragraphs
and headings; author its `gap` and container padding normally. The Radix and
MUI adapters apply the same accounting to supported native text in their
native stacks (and Radix Grid). Native spacing steps keep their own ratios.

For example, Inter16 with20px line height and a20px paragraph margin keeps40px
from the last baseline to the next first baseline across profiles. A deeper
profile uses more of that whitespace rather than increasing the separation.
Negative remaining margins are intentional and legal in managed flow.
Standalone `createTextStyle` continues to return the full protected box.
Unmanaged ordinary block flow does not get these noncollapsing guarantees.

Prose sizing is relative to the inherited size (decision by Kyle Mathews,
GitHub KyleAMathews, 2026-12-12): a container's font-size override such as
`.toc { font-size: 85% }` reaches lists, paragraphs and code inside it, with no
compounding through nesting. Body-role blocks inherit their size and the
scope root's unitless leading; the rhythm margins and reserves are em of the
inherited size over the reference em; code and emphasis resolve at the nearest
prose role boundary through registered lengths, so nesting re-applies no
ratio. Headings and tables keep typography.js's absolute px. See
[container overrides](spacing-tokens.md#container-overrides).

`blockMarginBottom` remains a multiplier of body rhythm. To start with16px
paragraph separation at16/20, use `blockMarginBottom: 1`. If size or leading
changes responsively, derive that multiplier from the intended size/leading
relationship. Font size, line height, paragraph separation and grouping are
authored controls; profiles do not silently change them.

Use `assessTextSpacing` to inspect the conservative envelope budget:

```ts
const text = {
  fontSize: 16,
  lineHeight: 1.25,
  profile: verticalProfiles.regular,
}
assessTextSpacing({ kind: "between", space: 20, previous: text, next: text })
assessTextSpacing({ kind: "start", space: 24, next: text })
assessTextSpacing({ kind: "end", space: 24, previous: text })
```

The result contains `clearance`, `minimumSpace` and a status of
`no-envelope-overlap` or `potential-overlap`; equality fits. It uses the supplied
metric profiles, not sentence-specific ink. It changes no settings. A clipped
ancestor still needs enough authored inset for its protected children.
Minimum zero-bleed profiles can also encounter native cap-unit rounding;
rendered inspection remains necessary at that precision.

The composition oracle generates recursive paragraphs/lists/quotes and
shrinkable alternating ladders through depth20, with a constructed depth16
regression. It separately observes reference placement and protected bounds.
The demo's reference-spacing harness checks all39 local font families across
three profiles and three browser engines. These are finite geometry checks,
not a guarantee for arbitrary fallback fonts or every Unicode sequence.

## Named contexts and length relationships

Contexts share authored settings and apply their own defined overrides before
defaults. An omitted or undefined override inherits. If no heading family was
authored anywhere, the selected context's body family supplies that default.
An explicit shared heading family remains shared until overridden.

```ts
import Typography, {
  bodySize,
  roleSize,
  rhythm,
  px,
} from "vite-plugin-capsize-radix/typography"

const options = {
  baseFontSize: "16px" as const,
  baseLineHeight: 1.25,
  scaleRatio: 2,
  bodyFontFamily: ["Inter", "sans-serif"],
  contexts: {
    ui: {},
    article: {
      baseFontSize: "18px" as const,
      baseLineHeight: 1.5,
      bodyFontFamily: ["Literata", "serif"],
    },
  },
}
const theme = new Typography(options)
const article = theme.context("article")
article.resolve(bodySize(1)) // 18 CSS pixels
article.resolve(rhythm(1)) // 18 CSS pixels
article.resolve(roleSize(0.5), 1) // 18: half the step-one heading size
article.resolve(px(12)) // 12, independent of size and leading
article.toString({ scope: ".article-type" })
```

The expressions retain their basis until resolved. The first three helpers
default to multiplier one; resolve defaults to scale step zero. Signed and
fractional lengths are supported. Profiles do not change these results.
These lengths can already supply CSS gaps and insets; semantic paragraph/
heading spacing settings are a later slice.

Each selected context is an ordinary Typography instance and can be passed
to the Radix or MUI adapter. Mount distinct instances with distinct scopes;
portal content must receive the appropriate integration scope as usual.
Contexts are selected from the root, not chained as nested inheritance.
Unknown names throw RangeError.

When deliberately using a custom browser snapshot, collect getReferenceSizes() from every context that will
be compiled and measure their union. Pass that shared reference to the root
constructor; selecting a context retains it. All quantity bases, including rhythm, resolve without normal measurements.
The complete stylesheet remains unverified until its requested line heights
are measured. For deliberate baseline-based spacing, use resolveLineHeight()
or the emitted --type-line-height-N tokens explicitly.

Keep the authored options object for reconstructing the root. The .options
property contains the selected recipe's resolved settings and does not carry
the original context definitions.

## Font loading stability

Decisions by Kyle Mathews (GitHub KyleAMathews): font loading is an
optimization problem (2026-12-01), and fallbacks keep the author's generic
class (2026-12-02). The laws are in `oracles/font-loading.oracle.test.ts`; the
design notes are in `docs/css-lowering-20261130.md` ("Font loading laws").

`Typography` emits local fallback faces (`src/typography/fallback-faces.ts`)
for each rendered family whose faces carry `fallback` measurements
(`measureFontSource` records them) and whose authored stack names a generic
class (`["Inter", "sans-serif"]`), or which is monospaced by its advances. The
names follow each rendered family in every stack, and the faces are emitted
before the stylesheet.

- **Vertical first.** Blocks trim to x-height (`text-box-edge: ex
alphabetic`), so `size-adjust` gives the local font the web face's x-height
  as macOS Chrome reads it (the `x` outline; Linux Chrome reads OS/2
  `sxHeight`). The
  ascent, descent and line-gap overrides reproduce the metrics the alias uses:
  the file's own for ordinary names, the symmetric block geometry for block
  names.
- **Then width.** Among the stack's exact-member candidates, the one with the
  least mean per-glyph advance error at that size is chosen, per weight.
- **One face per family, a well-tested stack as its sources.** Decision by
  Kyle Mathews, 2026-12-02. Each fallback face lists Fontaine's default
  category stack (unjs/fontaine, MIT) as `local()` sources, behind the exact
  member: sans `Segoe UI, Helvetica Neue, Arial, Noto Sans, Liberation Sans`;
  serif `Times New Roman, Georgia, Noto Serif, Liberation Serif`; monospace
  `Courier New, Roboto Mono, Noto Sans Mono, Liberation Mono`. The face loads
  wherever any source is installed, so `document.fonts.load()` of a theme's
  stack resolves (a face with no installed source fails, and `load()` rejects
  for a stack that names it, in Chromium, Firefox and WebKit). The overrides
  are exact for the first source, a core font macOS and Windows both ship
  (Arial, Times New Roman or Georgia, Courier New); Linux uses a later source
  with the same overrides.
- **Synthesized weights.** A weight the theme uses but the family lacks (a
  heading at 700 over a 400-only family) gets its own faces, sized to the
  synthetic-bold x-height, which engines read differently. Chromium reading
  the `x` outline (macOS fonts) adds 1/64 em, scaled by `size-adjust`; Linux
  Chromium reads OS/2 `sxHeight`, which synthetic bold leaves; Firefox and
  WebKit keep the x-height. The unconditional faces are sized for Chromium,
  and an `@supports` block that only Firefox and WebKit match (`-moz-orient`,
  `-moz-appearance`, `font: -apple-system-body`) repeats them, whole and in
  order, sized for the kept x-height. Decision by Kyle Mathews, 2026-12-09.
  `toJSON()` carries that block as a nested `@supports` key. Windows
  Chromium also keeps the x-height but can't be told apart in CSS (a
  recorded exception, 2026-12-04).
- **Fallbacks apply as soon as they load.** `loadFonts(theme)` (and
  `loadFallbackFonts`) adds and deletes a never-loaded placeholder FontFace
  once the local fallbacks have loaded. Firefox otherwise applies a local
  face that loads while the web face is downloading only at the web face's
  `font-display` timer (100 ms into its download for `swap`), and shows the
  generic family until then. The placeholder fires no loading events and
  leaves `document.fonts` as it was. Decision by Kyle Mathews, 2026-12-10;
  the `font-loading-fallback-applied` law checks it.
- **Deliver the runtime inline in the head.** Firefox loads no `local()`
  fallback on its own while a web face downloads, and applies one that loads
  then only at the web face's swap timer (100 ms into its download). An app
  bundle that calls `loadFonts(theme)` usually runs later: measured with a
  favorable 160 ms bundle (a median desktop bundle's download and parse),
  Firefox shows the generic family for the first 8–10 frames in every run
  and the sized fallback only at about 236 ms (Linux) and 294 ms (macOS).
  `fontLoadingSnippet(theme, { nonce })` returns a synchronous inline
  `<script>` (about 900 bytes: the theme's fallback family names and weights
  are baked in) that starts the fallbacks and re-matches before the first
  layout; put it in the head right after the theme's stylesheet. With it,
  0 of 200 runs (Linux) and 0 of 60 (macOS) show anything but the sized
  fallback from the first frame. In Vite, `typographyHead({ theme, nonce })`
  from `vite-plugin-capsize-radix/typography/vite` inserts it.
  `fontLoadingScript(theme)` is the script alone, for a CSP hash. Chromium
  uses the fallback without any script. Decisions by Kyle Mathews,
  2026-12-10: the snippet is the supported delivery, and bundled-only
  delivery in Firefox is a recorded limit (the oracle checks that it still
  shows the shift). The cost: on macOS, Firefox's first contentful paint
  comes about 85 ms later with the snippet (55 against 143 ms median),
  from its font loads; not on Linux.
- **WebKit's first paint.** WebKit paints nothing until the page is
  visually non-empty: more than 200 characters in fonts that are not
  loading, or 32 × 32 image pixels, or the page done loading with no font
  pending (`LocalFrameView.cpp`; text attached while its web font loads
  never counts, the FIXME in `RenderTreeBuilder::reportVisuallyNonEmptyContent`).
  A page whose text is in a downloading web font can stay blank until the
  font arrives; no fallback face helps then. `oracles/first-paint-premise.oracle.test.ts`
  records the rule, and the font-loading laws judge only the states WebKit
  paints, on pages with and without system-font site chrome.
- **Preload the first paint's faces.** `fontPreloadLinks(theme, { css })`
  returns `<link rel="preload" as="font" crossorigin>` elements for the body
  family at the body weight and the heading family at the heading weight
  (the faces the first screen is laid out in; more would compete with them
  for bandwidth). The theme doesn't know where files are served, so it
  reads the URLs from the web fonts' `@font-face` CSS, or takes an `href`
  resolver. `typographyHead` preloads by default in a build, from the
  bundle's CSS (`preload: false` turns it off). With an external
  stylesheet it brings the font about 105–110 ms sooner in every engine;
  Chromium holds its first paint about 100 ms for a preloaded font.
  Decision by Kyle Mathews, 2026-12-11: make preloading easy, and keep it
  on by default despite Chromium's first-paint cost.
- **Recorded Firefox cold-start limit.** About 8 s after Firefox starts
  (`gfx.font_loader.delay`; 60 s on Windows) its font-info loader rebuilds
  the font list and resets loaded `local()` faces; a page whose web font is
  still downloading then shows the generic family until it arrives.
  Decision by Kyle Mathews, 2026-12-10: a recorded limit; the oracle warms
  each launched Firefox past the loader.
- **Runtime status.** `fontStatus(theme)` (`typography/browser`) reports each
  rendered face's load state by authored family, `failed` for a 404;
  `theme.renderedFamilies(role)` lists the names a role renders under.

The metrics table (`src/typography/fallback-metrics.ts`) is generated by
`scripts/fallback-metrics.mjs` from the font files; it holds metrics only.

Matching lowercase height and vertical metrics does not make different glyph advance
widths identical. Average-width adjustment can reduce reflow but cannot guarantee
unchanged wrapping for arbitrary text and container widths. Probe widths around
actual line-break thresholds and measure residual movement. Record the actual
face, resource, instance and repertoire covered by the evidence; unavailable
platform fallbacks remain unverified. Do not silently alter authored size,
spacing or line height to hide a transition.

The font-loading laws above are the stability guarantee; what they don't
judge, including wrapping for arbitrary text, stays unverified.

Every resolved core/adapter output includes the [shared spacing and prose tokens](spacing-tokens.md). Base UI also exposes the Radix-compatible aliases described in [its setup guide](base-ui-spacing.md).

The current experimental sizing law uses a provisional 62.5% actual lowercase
height / 37.5% mean visible glyph width geometric score against Inter regular.
It preserves authored line height and spacing independently of glyph scale.
See [measurement and migration](font-sources.md#provisional-apparent-size-normalization).
Legacy measurements need the versioned width field; theme settings are unchanged.

## System font default

Decisions by Kyle Mathews (GitHub KyleAMathews), 2026-12-03: a theme that
names no font gets the system font stack, sized to match Inter, in CSS alone
(no runtime: server rendering and compiled CSS files must work). The law is in
`oracles/system-font-default.oracle.test.ts`: every block and control has
Inter's x-height and the position it has in the same theme rendered in Inter.

The stack (`src/typography/system-fonts.ts`) is GitHub's (Primer) system
stack with the Linux and Android entries of the WordPress /
systemfontstack.com stack. It has no `system-ui`, which selects CJK UI fonts
on Windows in CJK locales. Chromium treats `BlinkMacSystemFont` as an alias
of `system-ui`, so Windows Chrome in a CJK locale still needs checking.

Sizes are Inter's, with Inter's per-face corrections where the theme has
Inter's measurements. Then:

- Every system font that `local()` can name (Segoe UI, Roboto, Noto Sans,
  Ubuntu, Cantarell, Helvetica Neue, Liberation Sans, Arial) gets an exact
  face in the `Typography system` family. `size-adjust` gives it Inter's
  x-height and the overrides give it Inter's ascent, descent and line gap.
  `size-adjust` is exact in every engine.
- SF Pro is reachable in Chrome and Firefox only through `-apple-system`, so
  `font-size-adjust: ex-height 0.545898` (Inter's ratio) sizes it. This is
  exact in Chrome. In WebKit it is exact except where SF Pro's optical size
  changes design, 17.5–28px, where it misses by up to 0.1px (the law's
  allowance).
- Firefox rounds the size that `font-size-adjust` produces to a whole pixel,
  for every font. In Firefox only (`@supports (-moz-appearance: none)`) the
  stack drops the Apple keywords and `font-size-adjust`, so it renders only
  exact faces; on macOS it shows Helvetica Neue instead of SF Pro. `toJSON()`
  carries this rule as its `@supports (-moz-appearance: none)` key; a
  consumer that emits the map without it renders Firefox with the default
  stack and rounded sizes.

The family and adjustment are custom properties (`--type-system-family`,
`--type-system-size-adjust`) with the default values as their fallbacks, so
the Firefox rule only overrides two properties.
