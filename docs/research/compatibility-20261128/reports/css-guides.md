# Portable CSS text layout without `text-box`: strut guides

## Result in one paragraph

A **CSS-only** representation replaces `text-box: trim-both ex alphabetic` + profile padding. It needs **no markup change, no runtime JS, no font rewriting and no metric-override descriptors**, and it works on original font bytes. Two zero-size inline pseudo-elements ("strut guides") pin the first line's above-baseline extent to exactly **A** and the last line's below-baseline extent to exactly **D**. Inherited custom properties switch the guides on along the first-/last-child chain of an aggregate (`ul`/`ol`/`blockquote`), which **closes the aggregate list / first-last descendant problem** that blocked the prior wrapper work.

It was applied as a geometry-only rewrite of the real compiler's `toString()` output. Over 3 faces × 2 themes × 19 scenes, DPR 1 and 2, the results were:

- **Firefox 153:** every root's first baseline and last descent meet the independent A/D targets (worst error 0.009px). Every interior advance law holds (worst 0.0167px).
- **Chrome 158:** guides reproduce native `text-box` layout marker-for-marker (Δ = 0.000px).

One case is genuinely irreducible without `text-box` or extra markup: **a larger inline role on the first or last line**. The smallest instance is below. A shippable hybrid (native trim where supported, guides under `@supports not`) is also prototyped and verified.

## Mechanism (CSS only)

A line box is at least as tall as each inline box it contains (CSS2.1 §10.8). An empty inline with `font-size:0; line-height:0` is a zero-height box at its baseline. `vertical-align: <length>` raises it by exactly that length, with no font metrics and no half-leading split. So:

```css
/* inside the existing @scope; TOP/BOTTOM use the compiler's existing custom properties */
:scope :where(p, h1, h2, h3, h4, h5, h6, li, ul, ol, blockquote, dd, dt, dl, div.rt-Text, div.rt-Heading)::before {
  content: ""; font-size: 0; line-height: 0;
  vertical-align: calc(var(--tg-first, 0) * calc(var(--type-profile-above) * 0.7275390625 * var(--type-reference-size) + var(--type-profile-bleed)));
}
:scope :where(…same…)::after {
  content: ""; font-size: 0; line-height: 0;
  vertical-align: calc(var(--tg-last, 0) * calc(var(--type-profile-below) * 0.7275390625 * var(--type-reference-size) + var(--type-profile-bleed)) * -1);
}
:scope .type-prose :is(ul, ol, blockquote, li, dd, dl) > :not(:first-child) { --tg-first: 0; }
:scope .type-prose :is(ul, ol, blockquote, li, dd, dl) > :not(:last-child)  { --tg-last: 0; }
:scope .type-prose li > :is(ul, ol) { --tg-first: 0; }   /* tight "<li>text<ul>" */
```

Per trimmed rule: drop `text-box`, set `padding-block-start: max(0px, calc(1ex - A))` (this keeps the existing `max(1ex, A)` floor), set `padding-block-end: 0`, and add `--tg-first:1; --tg-last:1`. Rules that currently say `text-box-trim:none` (descendants of aggregates) become `--tg-first/last: inherit`.

Why it is exact and portable:

- **Height cancels the font.** First line = `max(A, ar)`, last line = `max(D, L − ar)`, where `ar` is the root strut's natural above-baseline extent. When `L − D ≤ ar ≤ A`, height = `A + (n−1)L + D` exactly. `ar` cancels out of every interior advance. Engine and OS ascent/descent choices and Gecko's device-pixel metric rounding (`floor(maxAscent+0.5)`, nsFontMetrics.cpp:220 in the frozen copy under `implementation-20261124/`) stop mattering, as long as `ar` lands inside a window that is several px wide (3.5px for body at t1).
- **Lists for free.** An empty inline in a line with no text creates no line box (CSS2.1 §9.4.2). So harmless guides can sit on every chain element: `li::before` vanishes when the `li` starts with `<p>`, and `li::after` vanishes after a nested list. Only the element that actually owns the aggregate's first or last line contributes.
- **Within browser floors.** Only `content`, `font-size`, `line-height`, `vertical-align: calc(var())`, `:is/:where`, `max()` and `@supports` are used. No `:has()` (Fx121), no `@property` (Fx128), no `ascent-/descent-override` (absent in Safari; `browser-support.mjs` lists them as unsupported).

## Reproduction

All code is in `portable-guides/`. It bundles this checkout's `src/typography/typography.ts` and `oracles/code-font-inputs.ts` with esbuild, in memory, and reads fonts read-only from `prototype/dist/assets`.

```sh
cd portable-guides
for e in chromium firefox webkit; do node run.cjs $e 1; node run.cjs $e 2; done   # ~3 s per run
node analyze.cjs results/firefox-dpr1.json results/chromium-dpr1.json   # vs Chrome native text-box
node analyze.cjs results/webkit-dpr1.json                               # vs WebKit's own native
node ink.cjs chromium; node ink.cjs firefox; node ink.cjs webkit         # paint/no-clip check (DPR 2)
```

- **Variants:** `current` = unmodified `theme.toString({scope:'.s',adapter:'radix'})`; `guides` = `toGuides(current)`; `hybrid` = `toHybrid(current)`. All CSS is generated before any browser launches. Geometry is test instrumentation only: 0×0 baseline inline-block markers, removed and re-measured, sensor effect 0 in every row.
- **Environment:** macOS 26.7.1 (Darwin 25.6.0, arm64), Node v24.19.0, Playwright 1.62.1. Browsers: Google Chrome 158.0.8127.38 (headless), Playwright Firefox 153.0, Playwright WebKit 26.5. `CSS.supports('text-box','trim-both ex alphabetic')` is true in Chrome and WebKit, false in Firefox.
- **Fonts (sha256):**
  - Inter 400 `8909904a…07edc`
  - Josefin Sans 400 `242e9878…7b13a`
  - Arvo 400 `b4eb4284…30521`
  - Source Code Pro 400 (inline code) `75aa8cac…ce878`
- **Themes:**
  - t1: 16px, ratio 2, leading 1.45/1.1, profile {1.5, .45, 2px}, gap 1 (L = 23.2px, half gap 8px).
  - t2 (held out, fractional): 17.5px, ratio 1.8, profile {2.4, .7, 1px}, gap .75 (L = 25.375px, half gap 6.5625px).
- **Scenes:**
  - Leaf text: one line, three `<br>` lines, 140px wrapping, blank line (`<br><br>`), inline code on first and last line, `h1+p+p`.
  - Lists and quotes: tight, loose (`li>p`) and 3-level nested tight lists; nested loose `ol`; `blockquote>p+p`; `blockquote>ul` with nesting; `p, ul, blockquote, p` flow.
  - Radix roots: `p.rt-Text.rt-r-size-5` (wrapping) and `h2.rt-Heading.rt-r-size-7`.
  - Larger inline role (actual Radix 3.2.1 `<Text size="8">` SSR span + adapter request: 45.2548px / 65.6195px at t1): on the first line, middle line, and as the sole content.
  - An `li` that begins with a nested list.

## Results

Rows exclude the 3 conflict and edge scenes, which are reported separately: 96 scene rows per variant per run. Endpoint = every root's `|first − A|` and `|last − D|`, tolerance 0.05px.

| Engine, DPR | Variant | Endpoint failures | Worst endpoint error | Worst marker Δ vs Chrome-native (excl. big-middle) |
|---|---|---|---|---|
| Firefox 153, 1 & 2 | current | 126 blocks | 13.5px | 69px |
| Firefox 153, 1 & 2 | **guides = hybrid** | **0** | **0.009px** | **0.083px** |
| Chrome 158, 1 & 2 | current (native) | 0 | 0.022px | 0 (reference) |
| Chrome 158, 1 & 2 | guides | 1 (Josefin, Radix size 5: +0.404px) | 0.404px | 0.406px |
| Chrome 158, 1 & 2 | **hybrid** | **0** | 0.022px | **0.000px** |
| WebKit 26.5, 1 & 2 | current (native) | 0 | 0.025px | 0.109px |
| WebKit 26.5, 1 & 2 | guides | 0 | 0.029px | 0.094px |
| WebKit 26.5, 1 & 2 | hybrid | 0 | 0.025px | 0.109px |

- **Firefox interior laws, independent of any reference.** Line advance = L, blank line = 2L, list item = L + half rhythm, nested items, quote paragraphs = L + gap: 102 advances, worst error 0.0167px (1 Gecko app unit). Firefox DPR1 and DPR2 marker positions are identical (max Δ 0).
- **Cross-engine residuals are not caused by the representation.** The ≤0.094px drift in deep fractional lists and the 0.2–0.96px interior shift on the big-middle line match what WebKit's own native `text-box` shows against Chrome (0.109px / 0.891px). They come from layout-unit quantisation and native big-font metrics. Endpoints and final heights still match.
- **Chrome guides vs native.** Δ is 0.000 in every scene except the Josefin size-5 row. There, Chrome's integer-snapped ascent/descent and half-leading put Josefin's natural below-baseline extent 0.40px past D. That is a "window" violation: the box grows, nothing clips. Firefox and WebKit pass that row. Current Chrome is unaffected under the hybrid; it would matter for Chrome 111–132 (no `text-box`) running the fallback.
- **Paint / no clipping** (`ink.cjs`, DPR 2, accent scenes `ÉÅÖ…gjpq`, lists with code, quotes). With guides, ink stays inside the border box in all 3 engines × 3 faces (minimum room 0.03px, Josefin above). No overflow or contain property is involved, so nothing can clip. Firefox's ink rooms equal WebKit native's within about 0.03px.
  - Side observation, not investigated and not claimed as a bug: Chrome-native paints glyphs 0.5 CSS px higher than guides with identical layout. That puts Josefin's Å ring 0.47px outside the box under native trim.
- **CSS size** (t1/Inter, real 466,094-byte compiler output): guides +101 bytes; t2: −153 bytes. The hybrid as prototyped is +35,136 bytes (+7.5%), because it re-emits 125 trimmed selectors under `@supports not`. A cheaper encoding is in "Recommended next implementation".

## Smallest specific conflict (CSS-only with ordinary markup)

`<p>` at body Inter 16px (L 23.2px, profile {1.5, .45, 2}), whose only content is Radix `<Text size="8">`, an inline span with authored `line-height: 65.6195px`.

| | Chrome native trim | Guides: Chrome / Firefox / WebKit |
|---|---|---|
| border-box height | 26.688px (= A + D = 26.699) | 65.625 / 65.617 / 65.609px |
| first baseline | A = 19.46px | 49.0 / 49.3 / 49.27px |

A line box contains every inline box on its line (CSS2.1 §10.8), and this span's inline box is 65.62px > A + D. So no representation that keeps the paragraph's own line boxes, the ordinary DOM, the span's authored line-height and non-negative padding can produce 26.69px. Only three things break the tie:

1. `text-box-trim`;
2. a styled descendant box whose height is decoupled from its parent's (the prior reversed-grid wrapper, i.e. markup);
3. changing the inline role's leading inside running text, which is forbidden.

The same bound applies whenever `A + D < L`: body leading 1.45 with profile {1.5, .45, 2} above about 128px reference size. A larger role on a *middle* line is not a conflict; it matches native in every engine. On a first or last line, guides make the box grow so that it contains the role's line box. That *covers* the role's ink, whereas native trim lets it overflow. It is a different exterior, not a loss of coverage.

The `li`-starts-with-a-nested-list edge (`<ul><li><ul><li>…`) fails the independent A target in **current Chrome too** (+7.99px, from the authored 8px nested-list prefix margin; TODO.md:481 already tracks the composition model). Guides give +5.54px there. Detecting "text precedes the nested list" is impossible in CSS, so the chain assumes the common tight-Markdown `<li>text<ul>` shape.

## CSS-only vs optional structured markup

- **CSS-only (this prototype):** p/h/Radix roots, wrapping, blank lines, fractional leading and gaps, inline code, tight, loose and nested lists, quotes, quote+list, block flow.
- **Needs markup or a contract decision:** a larger inline role on a first or last line, and any role with `line-height > A + D` as the sole line. The prior semantic-root two-span wrapper (`implementation-20261124/semantic-wrapper-integration.md`, v3) handles exactly this leaf case. It could be an opt-in helper for paragraphs that contain display-size inline roles. It is no longer needed for lists, because lists are solved by CSS.

## Failed approaches and fixes along the way

- **`line-height: X; vertical-align: X/2` guides** (centred box): constant −0.742 / +0.605px error in Chrome, the same for every face. Blink floors the half-leading to whole px (9 + 9.73 instead of 19.46). Fixed by `line-height:0` with the full offset in `vertical-align`.
- **Guides on `.rt-Text` in general:** they matched the *inline* `span.rt-Text.rt-r-size-8`, which inherited `--tg-first:1` and computed a 51px guide from its own reference size (+2.4px / +36px middle-line shifts). Restricted to block owners (`div.rt-Text`; `p`/`h*` already included).
- **Hybrid cloning whole rules:** this reordered the cascade (role `font-size` re-overridden) and broke Firefox (69px). Fixed by cloning geometry declarations only.
- **Rejected on analysis before running:**
  - Metric arithmetic, i.e. `padding = A − ar` with or without `ascent-override`: Gecko rounds metrics to device px (±0.5px baseline error), and the overrides are below the Safari floor.
  - `display: table`, `grid` or `flex` on the `p` with pseudo-element guides: the first two cannot force guide dominance without negative margins on anonymous boxes; grid and flex also blockify inline children.
  - Inline-block plus a negative margin on the big role: breaks wrapping, and interior lines overlap.
  - `::first-line` line-height: does not reach a role that has its own line-height.
  - `:has()`: below the Firefox floor.

## Limits and risks

- **Pseudo-element ownership.** The fallback claims `::before`/`::after` on managed block elements within the scope, at zero specificity. Author `li::before` bullets or `blockquote::before` quote marks would replace the guide or inherit `font-size:0`. This is the main real-world risk and needs a documented integration rule. The hybrid limits it to engines without `text-box`.
- **Chain heuristics.** Not covered: `<li>text<p>…` (non-Markdown), `<li><p/>tail text</li>`, block children outside the owner list (`pre`, `figure`, `div`, `table` as first or last child of an aggregate; extend the list if needed), and empty `<p></p>` (untested).
- **Window condition.** The guides only dominate if every first- or last-line inline box satisfies `above ≤ A` and `below ≤ D`. Outside the window the box grows and never clips. The compiler can assess this from source metrics (hhea/typo/win, ±1 device px rounding slack), as `vertical-profile.ts` already does for ink.
- **Not received.** Writing modes, fragmentation/columns, MUI/Base UI/shadcn DOM, control labels (`trim-both cap`, left as-is), Linux/Windows, zoom ≠ DPR, selection/caret. The guides are empty generated content, so they add no text to the accessibility tree.

## Recommended next implementation

1. In `text-style.ts`/`prose-styles.ts`, keep today's declarations and add `--tg-first:1; --tg-last:1` on trimmed roots and `inherit` on the `text-box-trim:none` descendant rules.
2. Emit **one** fallback block per scope: `@supports not (text-box: trim-both ex alphabetic) { :scope { --tb-trim: 0 } + the 5 guide rules above }`.
3. Write each root's paddings once so they serve both modes: `padding-block-start: calc(var(--tb-trim,1)*(A − 1ex) + (1 − var(--tb-trim,1))*max(0px, 1ex − A))`, `padding-block-end: calc(var(--tb-trim,1)*D)`. This avoids the 35KB clone; it is untested and needs one receiver run.
4. Add the window assessment (`L − D ≤ ar ≤ A` for each face/role/code font, with rounding slack) to the existing profile/line-spacing assessments, and report fallback growth rather than hiding it.
5. Kyle decides on the larger-inline-role exterior. Either (a) accept "box grows to contain a taller first or last-line role" as the fallback law (or everywhere, for engine-consistent geometry: guides-only CSS passes the same suite in Chrome and WebKit), or (b) offer the v3 two-span wrapper as an opt-in for paragraphs with display-size inline roles.
6. Port `run.cjs`'s scenes into the canonical receiving oracle with Firefox enabled. They are small, already pass, and include held-out t2.

## Sources

- CSS 2.1 §10.8, line-height calculations: https://www.w3.org/TR/CSS21/visudet.html#line-height
- CSS 2.1 §9.4.2, empty line boxes treated as zero-height or non-existent: https://www.w3.org/TR/CSS21/visuren.html#inline-formatting
- CSS Inline 3, `text-box-trim` / `text-box-edge`: https://drafts.csswg.org/css-inline-3/#text-box-trim
- Gecko metric rounding: `nsFontMetrics.cpp` (`ComputeMaxAscent`) and `gfxFont.cpp` (override application, lines ~4342–4349), frozen copies in `work/implementation-20261124/` (read only).
- Prior wrapper evidence (read only): `work/implementation-20261124/portable-baseline-wrapper-v3.md`, `semantic-wrapper-integration.md`.

Nothing outside this checkout was modified. Exploratory dump scripts lived in `/tmp/dump*.cjs`. No commits, installs or network use.
