# CSS lowering: equivalence oracle and cascade-safe optimizer

Date: November 30, 2026. Status: local, uncommitted.

## What changed

1. A new oracle, `oracles/css-lowering.oracle.test.ts`, holds every CSS
   change to one law: each computed value a page can observe stays what the
   pinned naive compiler produced. The reference is the emitters at commit
   `67b8c93`. They are built from `git archive` into
   `oracles/.cache/css-lowering-baseline/<sha>/`, never from the working tree.
   Set `CSS_LOWERING_BASELINE` to pin another commit.
2. A new pass, `src/typography/css-optimizer.ts`, runs on the final CSS of
   `Typography.toString()` and `createShadcnThemeOptions()`. The other adapters
   receive it through `toString()`.

Run the oracle:

```sh
node node_modules/vitest/vitest.mjs run --config oracles/css-lowering.vitest.config.ts
```

It takes about two minutes for 44 tests on Chromium.

## The oracle

Each history is a theme with any of the following:

- 39 prepared families
- three normalization modes (`css`, `asset`, no prepared sources)
- viewport or container breakpoints
- any adapter
- a generated document

The document is built from bags of Radix, MUI, Base UI, shadcn and Tailwind
classes. It includes nested foreign roots, nested same-theme roots, a portal
root and a focused control. Author rules at five specificity forms compete
before and after the stylesheet. Radix histories load Radix's own CSS. Real
prepared fonts load from `prototype/dist/demo`.

At every observed width (both sides of each theme breakpoint, plus chosen
widths), the driver reads the reference, then current, then the reference
again. A reference that changes between its own reads is reported as a setup
failure. The comparison covers:

- every standard computed property of every element and of its `::before`,
  `::after`, `::marker` and `::placeholder`
- every documented public token (`--type-space-*`, `--space-*`,
  `--type-rhythm`, `--type-block-gap`, the list, blockquote and paragraph
  tokens)

Private `--type-*` names, selector spelling and rule layout are free.

Evidence (all on Chromium 151):

- Unchanged production (before the optimizer): 44/44 pass.
- Union rule coverage over 30 random histories per adapter: all but 1–4 rules
  match some element. The remaining `:focus-visible` rules are reached by the
  constructed history `focused control input`.
- Calibrations, each rejected under the law:
  - CSS wrapped in a layer loses to earlier author CSS
  - the `@scope` limit is removed
  - `--type-rhythm` drifts by 1px
- Mutant of the existing grouper (cross-run merging, `stylesheet-groups.ts`):
  killed in 10 tests, for example `root-1 font-size: 11.5465px → 10.4335px`.
- Mutants of the new optimizer, each killed:
  - A (factoring ignores conflicts): 19 tests.
  - B (dedupe ignores intervening declarations): first failure, run with
    `--bail 1`. `root-0 font-size: 11.5465px → 10.4162px`.
  - C (standard properties never interact, so shorthand-blind): first
    failure, run with `--bail 1`. `root-0 height: 47.39px → 51.31px`.

## The optimizer

Values are never rewritten. Only declarations and rules move, and each move
is checked against the cascade:

1. **Parsing.** It parses the restricted CSS that the emitters write. For
   anything it does not understand (CSS nesting, an unknown statement), it
   returns the input unchanged.
2. **Selector analysis.**
   - Specificity is computed per selector branch. `:where` counts zero;
     `:is`, `:not` and `:has` take their most specific argument.
   - A *subject constraint* is the disjunction of required tag, classes,
     attributes and pseudo-element, plus classes and tags forbidden by a
     simple `:not`. It can prove that two selectors never match one element.
     Unknown syntax gives no proof.
3. **Redundant redeclarations.** A declaration that repeats an identical
   earlier one is removed. The earlier one must have the same scope, the same
   selector list, the same property and value, and a subset of its
   conditions. No interacting declaration between them may meet it on one
   element at equal specificity. Removals run in document order.
4. **Factoring.** Equal `property: value` pairs across the rules of one block
   merge into one selector-list rule at the first member's position. The
   following stops a declaration from moving:
   - **Conflicts.** It moves earlier only past interacting declarations that
     cannot meet it at equal specificity.
   - **Property families.** Standard properties interact through shorthands,
     longhands and logical/physical pairs. Custom properties interact only
     with themselves. A declaration does not move when its own rule holds an
     interacting property or the same property twice (a fallback pair).
   - **Byte cost.** A shared rule must cost fewer bytes than the
     declarations it replaces. Refused groups trigger a full replan.
   - **Portability.** Selectors with `:has` or `:focus-visible` never join a
     list, so an older browser cannot drop a whole group.
   - **Fusing.** `:scope :where(A)` and `:scope :where(B)` fuse into
     `:scope :where(A,B)`, which matches identically.
5. **Output layout.** The output keeps the emitters' pretty layout. About 40
   existing oracles read the CSS text (for example `--space-1: ([^;]+);` and
   `:scope {`), so a compact layout would break them. Compact output saves
   about 5% more.

### Sizes

Measured with `node scripts/measure-typography-css.mjs`. Raw bytes are the
core adapter CSS; MUI excludes Emotion's native CSS.

| Adapter | Snapshots |    Before |   After | Ratio | Brotli before → after |
| ------- | --------: | --------: | ------: | ----: | --------------------: |
| Radix   |         1 |   436,006 | 370,817 | 85.0% |       10,102 → 10,207 |
| Base UI |         1 |    62,511 |  50,348 | 80.5% |         4,387 → 4,392 |
| shadcn  |         1 |   104,501 |  78,513 | 75.1% |         5,460 → 5,311 |
| MUI     |         1 |    61,383 |  49,220 | 80.2% |         4,167 → 4,162 |
| Radix   |         3 | 1,044,138 | 927,510 | 88.8% |       18,226 → 18,542 |
| Base UI |         3 |   117,342 |  93,234 | 79.5% |         6,286 → 6,295 |
| shadcn  |         3 |   314,313 | 199,360 | 63.4% |         8,205 → 8,199 |
| MUI     |         3 |   115,871 |  91,763 | 79.2% |         6,003 → 6,036 |

Compressed size barely moves: brotli already removed this repetition. The 50×
raw targets remain far away.

## Why text-level optimization stops here

The remaining bulk comes from the emitters' structure, not from layout.
Selectors take about 110–180 KB. Four ten-variant weight/style families take
about 90 KB, written once per role selector: `--type-code-*-size`,
`--type-source-code-*-ratio`, `--type-font-*-ratio` and
`--type-sub-code-*-ratio`. Three measured limits:

- **Hoisting is blocked by real conflicts.** Body and heading roles alternate
  their ratio blocks, and one element can carry both roles
  (`div.rt-Text.rt-Heading`). Their order genuinely decides the winner.
- **Variable collapsing is unsafe and small.** The library helpers
  (`fontStyle`, `codeSourceStyle`) write the variant names as inline styles:
  see `demo/components.tsx` and `demo/headless-components.tsx`. The stylesheet
  must keep reading every variant name. Even ignoring that, provably equal
  variables would save only about 1.5%. The prototype was removed.
- **Responsive snapshots change most values.** About half of each snapshot's
  declarations change value; the rest are removed only when no conflict
  intervenes.

Larger reductions need emitter decisions:

1. **Compute code sizes on the consumer.** Declare
   `--type-code-<variant>-size` once at zero specificity on every element,
   from the inherited capture reference and ratio, instead of on each role
   rule (about 10% of Radix). This changes where values are computed, so it
   needs the helper contract to agree. It is a design change for Kyle.
2. **Relative responsive lowering.** Express snapshot values as products of
   one root variable, so a breakpoint changes only that variable. Float
   results must still match exactly, which the oracle checks. This needs a
   decision on the SSR and readable-CSS trade-off.
3. **Fewer variants.** Emit weight/style variants only for weights the theme
   or adapter can select. This is a product decision on which weights a
   theme supports.

## Open items

- Full `reference-all` suite on a snapshot of the optimized tree (4.8 h):
  112 of 119 files pass; 20,193 tests pass and 364 fail. Each failing file
  was compared against unchanged `HEAD` in an identical worktree:
  - `integration-fixture-resources` (14), `demo-support` (2) and
    `recipe-inspection` (66) fail identically at `HEAD`.
  - `demo-editor-paint` fails 266 at `HEAD`. The snapshot adds one
    determinism failure (two identical paint runs recorded different
    traces). Demo oracles drive `prototype/dist`, which predated the
    optimizer, so the change cannot reach them.
  - `geometry` (1 random-seed failure) passes 851/851 on rerun at both
    `HEAD` and the snapshot.
  - `native-input` (8, random-seed tight-leading paint clipping at leading
    0.8) and `protected-input-receiving` (6, including fixed-seed paint and
    editing failures): see the final report for the `HEAD` comparison.
- Package, standalone DevTools and demo rebuilt. The live demo reaches
  `data-ready="true"` with no console errors. Its typography stylesheet is
  442,656 bytes; the 2026-11-29 capture of the same default theme was
  493,533.
- Gap check: see "Gap check" below.
- Engines: Chromium 151 and Playwright Firefox pass 44/44 with the final
  driver. For WebKit, see the final report.

## `@scope` fallback (handoff item 2): decision needed

Every rule is inside
`@scope (.<class>) to ([data-typography-scope]) { … }`. A browser without
`@scope`, such as Firefox before 146, drops the whole block. No local binary
lacks `@scope`:

- Playwright Firefox builds 153 and 157 support it.
- `--disable-blink-features=CSSScope` no longer turns it off in Chromium 151.
- `/private/tmp/typography-browser-125` is gone.

A fallback can still be tested in modern engines by stripping the `@scope`
blocks, exactly as an old parser does, and comparing computed styles with the
lowering oracle's driver.

Facts that constrain the design:

- **No exact emulation.** In scope means "the nearest
  `[data-typography-scope]` ancestor-or-self has the root class". No
  selector, `:has()` included, can say "nearest". Unscoped selectors can
  emulate the limit only to a fixed nesting depth. For depth one, append
  `:where(:not([data-typography-scope]:not(.cls), [data-typography-scope]:not(.cls) *))`
  to each branch. This adds zero specificity and keeps `.cls` at `:scope`'s
  (0,1,0). Content in a same-theme root inside a foreign root inside the
  theme (root → foreign → root) would then lose its styles.
- **Scope proximity is lost.** Scoped declarations beat equal-specificity
  unscoped author CSS even when the author rule comes later. Unscoped
  fallback rules lose to it. In an old browser, an equal-specificity author
  rule placed after the stylesheet would therefore win where it loses today.
- **Size.** On the optimized Radix single snapshot (370,817 bytes), the
  fallback alone is about 466,221 bytes (+26%). Shipping it beside the scoped
  CSS is about 837,038 bytes (2.26×).

Options:

1. Emit the fallback beside the scoped CSS, only when a new option or a
   separate export asks for it. Modern output stays unchanged; legacy
   consumers pay 2.26×.
2. Replace `@scope` with depth-limited unscoped selectors everywhere. One
   form works in every browser at +26%, but deep alternate nesting and
   proximity behavior regress in modern browsers too.
3. Emit the fallback inside a feature query that only old engines apply.
   There is no positive `@supports` test for a missing at-rule in Firefox 126
   (`at-rule()` is not supported there), so this needs a selector-support
   proxy with its own receiving evidence.

TODO.md already says to preserve nested-scope isolation rather than drop it
for older engines. That rules out option 2 as a default and makes the nesting
depth a decision of its own.

Each option is testable with the existing lowering driver: compare the
fallback with its `@scope` blocks stripped against the scoped stylesheet, on
documents within the declared nesting depth.

## Other list items completed

- **Zero-ascent guard (item 4, `block-font-asset.ts:M25`).** A new property,
  `block-metrics-positive-ascent`, in `oracles/single-font-resource.oracle.test.ts`.
  It rewrites the `hhea` ascender of a ready prepared Inter 400 face
  (1, 1000, 0, −1, −500), re-encodes it and calls `prepareBlockFontAsset`.
  The file passes 63/63. The mutants `ascent < 0` and a removed guard fail
  2 and 4 tests. The calibration (zero ascent reported ready) is rejected.

## Font loading laws (handoff item 3)

Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-01: font loading is an
optimization problem, not a limits problem. The laws check that the library
reaches the least movement its controls allow, not that movement stays under a
chosen number. Observed per adapter in the real four-adapter app
(`oracles/prepared-font-app.vitest.config.ts` infrastructure) at DPR 1 in
Chromium, Firefox and WebKit.

**Controls.** Per fallback face: `size-adjust`, `ascent-override`,
`descent-override`, `line-gap-override`, and the choice of fallback font.

**Cost.** Movement from first paint on the fallback to the loaded face:

- Vertical: baselines, block gaps, control frame heights and editable input
  text positions. The vertical overrides with `text-box` trim can make this
  zero, so its optimum is known: zero within pixel rounding.
- Horizontal: the mean per-glyph advance error over a reference text, with the
  count of rewrapped lines as the tie-breaker. Wrapping is what readers see,
  but it is a step function, so it is not the primary objective.

**Optimization laws.**

1. **Known optimum.** Vertical movement is zero within rounding.
2. **No better neighbor.** Nudging any emitted override up or down by a small
   step never lowers the measured cost. This checks local optimality in the
   browser without trusting the library's model.
3. **Beats known approaches.** The cost is no higher than with no adjustment,
   or with the Capsize / `next/font` / Fontaine method (one metric set per
   family) for the same pair.
4. **Per weight.** A bold or italic face that arrives later gets the same three
   checks against its own fallback, not one metric set shared by the family.

**Correctness laws (hard rules, not optimization).**

5. **Selected-font failure.** When a selected face returns 404, the page keeps
   authored line heights, block spacing and control frame heights on its
   fallback. The theme's diagnostics name the failed face. The library never
   creates a second request for a face whose resource failed (the Font Loading
   API already does not retry a failed `FontFace`).
6. **Cold and warm cache.** With `font-display: swap`, final geometry after
   `document.fonts.ready` is identical on a cold cache and a warm one.

Decision by Kyle Mathews, 2026-12-02: fallback candidates keep the web face's
generic class (sans, serif, mono); the metric is optimized within it.

**Findings while building it (December 2, macOS Chrome 158 unless noted).**

- The library trims blocks to x-height, not cap height: `text-box-edge: ex
  alphabetic` on 125 rules, `cap` only on control labels. So the vertical
  optimum comes from matching x-height. Cap-pinned sizing left 0.3–1.9px.
- macOS Chrome's `ex` is the `x` outline's top (Josefin Sans 0.414 em; its
  OS/2 `sxHeight` says 0.378). Linux Chrome reads OS/2 `sxHeight`. Fallback
  faces are per OS group, so each group uses its own reading.
- `size-adjust` scales `text-box` trim in Chromium, Firefox and WebKit.
- Synthetic bold adds 1/64 em to the x-height, scaled by `size-adjust`, so a
  regular fallback cannot match both a regular and a synthesized bold use.
- Rounding: each trimmed box snaps to whole layout units on its own, and a
  box's top is the sum of the boxes above it. With exact x-height matches, 3 of
  39 families still moved 3/64 px down the page (Lato reaches 0 with
  `size-adjust` 0.05 points lower; Instrument Serif never below 2/64 px). The
  vertical-optimum law allows one layout unit per box at or above the
  measured one; comparisons between candidates treat one layout unit as equal.
- Linux Chrome hints DejaVu's x-height to whole pixels (16px DejaVu Sans is
  9px from 95% to 100% `size-adjust`, 10px from 105%); Liberation scales
  linearly. A first design emitted one fallback family per OS group; on every
  OS the other group's faces failed, and `document.fonts.load()` of the
  theme's stack rejected (the demo never became ready). Decision by Kyle
  Mathews, 2026-12-02: one face per family whose `local()` sources are a
  well-tested stack (Fontaine's category defaults), exact for its first
  source. New laws: a failed face (404) keeps geometry, is requested once and
  is reported by `fontStatus`; cold and warm loads end in the same geometry;
  a theme's stack always loads.
- Engines on one OS read `ex` differently: macOS Chrome measures the `x`
  outline; macOS Firefox and every Linux engine read OS/2 `sxHeight`.
  Preparation now repairs a prepared font's `sxHeight` to its outline's top
  (Josefin Sans 378 to 414 of 1000), so all engines agree and one fallback
  face per local font is exact everywhere.
- Linux WebKit resolves `local("Arial")`, `"Times New Roman"` and `"Courier
  New"` to Liberation through fontconfig aliases (Chromium and Firefox do
  not), so Liberation faces rank most preferred; they exist only on Linux.
- Firefox (macOS and Linux) loads no `local()` fallback face while the web
  face it stands in for is loading, and shows the generic family. One
  `document.fonts.load()` of the fallback family makes it use the face, so
  `loadFonts(theme)` starts `loadFallbackFonts(theme)` first; the laws run
  with that runtime. Even so, Firefox sometimes drops back to the generic
  family about a second into the swap period (1 of 3 runs of a minimal
  page): CSS-only pages, as with next/font and Fontaine, get no adjusted
  fallback in Firefox. Open.
- Cap-pinned study (font files only, 190-character paragraph): the best of 7
  local fonts per face gave a median 6.2% per-glyph error, Arial alone 10.2%;
  condensed and monospace families need narrow and mono candidates. A pure
  metric choice crossed classes (Verdana for Source Serif 4), hence the class
  decision.

Ecosystem research behind this framing (December 1): Capsize, `next/font`,
Fontaine and Nuxt fonts generate one metric-matched fallback per family and
state no success criterion; Fontaine's demo reports CLS 0.24 to 0.054. None
handles per-weight metrics, failure diagnostics or cache state. CLS (good at
most 0.1) is a viewport-fraction score, not pixels. Measure swaps with
`layout-shift` performance entries as a second, independent sensor.

## Third sizing study (item 4)

No human result export exists under
`/Users/kyle.mathews/Documents/Codex/2026-11-20/lo/outputs/font-size-validation/`
or the matching `work/` directory. Only the frozen design, assets and
`scoring.mjs` are there. Analysis waits for sessions. Nothing was changed.

## Engine findings from the driver

The first driver swapped the stylesheet text in place on one page, and two
engines broke that. The final driver loads one page per side and width, with
the stylesheet present from the start and the faces it names loaded first.
Each read repeats until two snapshots a frame apart agree. A stalled WebKit
load is retried on a fresh browser before anything is observed.

1. **WebKit: stale computed styles after a stylesheet swap, inside `<select>`
   only.** A swap of reference CSS, then a mutant, then reference CSS again
   left 8 of 140 elements with different computed styles than the first
   read: `font-family`, `font-size`, tokens. Chromium and Firefox showed 0.
   Real Safari 27 reproduces it exactly: a standalone page,
   `/private/tmp/safari-repro/stale.html`, run through `safaridriver`. All 8
   elements are non-`option` children of a `<select>`, which only the DOM
   API can create; the HTML parser drops them. They are never rendered.
   This is not a live theme-switching bug for `injectStyles()`. The current
   driver loads fresh pages and is unaffected.
2. **Firefox: generated boxes keep fallback-face `1ex`/`1cap`.** When the
   stylesheet applied before its faces finished loading, the portable block
   path's `::before` `margin-block-end` (`calc(var(--type-portable-edge, 1ex)
   - …)`) differed between two fresh pages by up to 2px. Each page stayed
   self-consistent, and loading the faces first removed the difference. A
   real cold load has exactly that order, so this is a lead for item 3's
   cold-cache and fallback-to-loaded histories. It is not a verified
   rendering bug yet.
3. **WebKit: the routed fixture page sometimes never finishes loading.** This
   happens in about 1 of 75 pages, and the context then hangs on close. The
   driver bounds every step, retries the load three times and replaces the
   browser.
4. **Playwright WebKit: stale block layout with the split stylesheet.** One
   Linux WebKit lane history (December 2) settled the split page's root
   2.6px shorter than the single stylesheet's. DOM, every computed value and
   the loaded faces matched, and rebuilding the root's boxes (`display:
   none`, then back) gave the correct height. It reproduces every time on
   the oracle's observation path, but not in real Safari 27 or in any
   standalone replay: direct or routed loads, delayed fonts, the harness's
   own script sequence. Before each read in WebKit, the driver rebuilds each
   fixture root's boxes and restores the focus the fixture set
   (`relayout` in `oracles/css-lowering-driver.ts`). This removes an engine
   artifact that no Safari user sees; no law changed.

## Second oracle: `optimizeStylesheet` over its own grammar

`oracles/css-optimizer.oracle.test.ts` (config
`oracles/css-optimizer.vitest.config.ts`) applies the same law to the
optimizer directly. Generated stylesheets reach the hazards the emitters never
write:

- shorthand then longhand (`padding-block`, then `padding-block-end`)
- logical against physical (`margin-block-start` and `margin-top`)
- `font` against `line-height`
- `all` against custom properties
- `:has()` weight
- namespace selectors the analyzer cannot parse
- an equal value under a different `@media` condition
- a repeat after a conditional change

The reference is the generated stylesheet itself. It passes 30/30 in
Chromium. Its calibration, a longhand moved ahead of its shorthand, is
rejected.

## Gap check

Sampled run 1 (25 mutants, adapter oracle only): 11 killed, 14 gaps.

- **Real gaps.** These are unsafe directions the emitted CSS never
  exercises: `:has` specificity, longhand prefixes, unknown syntax, and
  dedupe's condition-prefix check. The second oracle above targets them.
- **Simplified code.**
  - The factoring output loop checked `entry === undefined ||` beside a kind
    test that already decides it.
  - `branch` rethrew errors no input reaches; it now treats any analysis
    failure as unknown syntax.
  - Dedupe's unknown-weight check was redundant with its conflict test.
- **A missing law: size.** The rest only make output larger:
  - the scanner and parse failures fall back to the input unchanged
  - weaker selector analysis (fewer disjointness proofs)
  - the profitability replan disabled
  - `interacts`' custom-property early return (it lets `--x` and `all`
    pass each other)

  Computed equivalence cannot see any of these. Proposed law, for Kyle's
  approval: for the benchmark fixtures in
  `scripts/measure-typography-css.mjs`, optimized raw bytes stay at or below
  a recorded budget. The budget is a ratchet that a change may only lower.

Sampled run 2 (30 mutants, both oracles): see the final report.

## Split output for `<link media>` (prototype, approved direction)

Decision by Kyle Mathews, 2026-11-30: `<link media>` is fine.

`splitStylesheet(css)` in `css-optimizer.ts` cuts the final CSS, in document
order, into one stylesheet per `@media` context:

- Each part keeps its `@scope`/`@supports` wrappers.
- Its `media` is the conjunction of its plain feature queries. Anything else
  stays nested.
- Linking the parts in order applies the same rules as the single
  stylesheet.

Every adapter packet now has `stylesheets: { media?, css }[]` beside the
unchanged `css`. The adapter oracle has a second property,
`css-lowering-split-equivalence`. It loads the parts as real
`<link rel="stylesheet" media>` elements and checks them against the
reference compiler's single stylesheet. Its calibration links the base part
last and must be rejected.

Benchmark (`node scripts/measure-typography-render.mjs`; needs the preview
server). Radix fixture, Chromium medians of 7 runs. Throttling approximates
a phone; it is not a device measurement.

| Width | CPU | Fixture     | Form   | Blocking bytes | Parse ms | Parse + style + layout ms |
| ----: | --: | ----------- | ------ | -------------: | -------: | ------------------------: |
|   390 |  4× | 1 snapshot  | single |        370,817 |      8.5 |                      36.9 |
|   390 |  4× | 1 snapshot  | split  |        180,009 |      4.7 |                      35.1 |
|   390 |  4× | 3 snapshots | single |        927,510 |     19.7 |                      48.1 |
|   390 |  4× | 3 snapshots | split  |        180,009 |      4.6 |                      32.7 |
|  1280 |  4× | 1 snapshot  | single |        370,817 |      8.5 |                      48.9 |
|  1280 |  4× | 1 snapshot  | split  |        332,741 |      7.9 |                      48.1 |
|  1280 |  4× | 3 snapshots | single |        927,510 |     20.3 |                      73.7 |
|  1280 |  4× | 3 snapshots | split  |        813,249 |     17.9 |                      73.2 |

On a phone, the split cuts blocking bytes by 51% (1 snapshot) and 81%
(3 snapshots). Style recalculation of the base rules then dominates: about
35ms against about 5ms of parsing at 4×. The next lever is selector matching
cost, not bytes. The byte optimizer made recalculation 5–19% slower (see
`oracles/.cache/scratch/parse-time.mjs`), so any size budget should come
paired with a recalculation budget.

### Where recalculation time goes

This is a diagnostic, not a candidate: each variant breaks the CSS on
purpose (`oracles/.cache/scratch/recalc-attrib.mjs`). It used the 180KB base
part at 390px, 4× CPU, on the 431-element demo page, median of 9.

| Variant                          |   ms | Delta |
| -------------------------------- | ---: | ----: |
| No typography CSS (floor)        |  1.9 |       |
| Base part as emitted             | 34.5 |       |
| All custom properties stripped   | 27.1 |  −7.4 |
| `@scope` → plain `.typography`   | 30.0 |  −4.5 |
| `:where(:not(…))` guards removed | 31.9 |  −2.6 |

The rest, about 20ms, is ordinary rule matching plus the relayout any
typography change causes.

The optimizer's original `fuse` step (`:scope :where(A,B,…)` lists of up to
55 alternatives) slowed recalculation. It now expands such lists into
separate branches when every alternative parses everywhere. The optimized
output is back in line with the pre-optimizer compiler: 33.8 against 35.7ms
at 390px and 48.6 against 44.2ms at 1280px, with about ±3ms of noise. Bytes
cost about 1%.

## Independent reviews (2026-11-30)

Three read-only reviewers looked at the generated CSS, the emitters and the
optimizer's correctness.

**Optimizer correctness.** The reviewer confirmed nine bug classes in a real
browser. None of them reaches the CSS the emitters write today, but each
breaks `optimizeStylesheet`'s contract for any CSS. All are fixed:

- `all` was invisible to conflict bookkeeping. Every standard property now
  shares one bucket, and pairwise interaction decides.
- Shorthand and alias pairs were missed (`place-items`, `flex-flow`,
  `border-color`, `white-space`/`text-wrap-mode`, `word-wrap`, `columns`,
  `grid-area`, vendor-prefixed names). An explicit longhand-atom table now
  decides. Logical sides are their own atoms, and a physical side covers all
  four. An unlisted, vendor-prefixed or `all` property competes with every
  standard property.
- Specificity errors are fixed:
  - Legacy `:before` and `:after` now weigh as pseudo-elements.
  - `:nth-child(… of S)`, `:host()` and functional pseudo-elements are
    treated as unknown, so they meet everything.
  - Hex escapes with a trailing space are scanned as one escape.
- Attribute values prove disjointness only when they are plain lowercase text
  with no flag or escape. Attribute names are lowercased.
- Selectors are no longer whitespace-normalized, which had changed quoted
  strings.
- A comment that touches a token (`0/**/auto`) makes the optimizer return its
  input unchanged.
- Property names are lowercased.
- `@layer` blocks are cascade contexts, not conditions. An emptied `@layer`
  block is kept, in both the optimizer and the splitter, so layer order is
  preserved.
- `@keyframes`, `@font-palette-values`, `@position-try` and
  `@view-transition` are kept verbatim.
- `! important` is matched in any spacing and case.

All 23 reviewer cases and 300 fuzzed stylesheets now show zero differences,
and sizes are unchanged. The optimizer oracle's grammar now includes each
class: 42/42 pass.

**Generated CSS.** The `fuse` step's long `:where` lists slowed
recalculation; they are now expanded (see above). The same review found that
the optimizer's raw-byte win nearly vanishes under gzip (−2.7%).

**Emitters.** The reviewer found no emitter-only dedupe of the five Radix
breakpoint copies. Redundancies worth fixing later:

- `--type-before-offset` has two formulas on the same `.rt-Text` family, so
  cascade order decides between them.
- Heading packets are emitted twice, under `.type-prose` and `.type-flow`,
  differing only in margin.
- `fontNormalizationRules` and `nativeCodeWeightStyles` both write the
  `rt-r-weight-*` rules.
- `--type-prose-gap` is emitted for every adapter but read only by MUI.

Shortening private names that no helper writes would save about 10% raw and
little compressed. Source-code ratios differ by one ulp between headings, so
they cannot be canonicalized.

## Iteration speed

- **Optimizer.** History scans are bounded by binary search, properties
  compare by integer id, appends happen in place, and a 16-entry cache keys
  results by input text. Output is byte-identical.
- **`protected-input-editing`.** Its two timeouts also occur at `HEAD` when
  that group runs alone, so they are not a regression. The optimized
  snapshot was about 40% slower per test, which is where the optimizer cost
  showed.
- **Driver.**
  - Both pages load once per history, in parallel, and resize between
    widths. No stylesheet text is replaced, so the WebKit swap bug is not
    triggered.
  - Each read is one settled snapshot.
  - A `::before`/`::after` that generates no box is observed through its
    `content` value only.

  Browser time per history fell from about 2s to about 0.4s.
- **Quick mode.** `CSS_ORACLE_QUICK=1`, or
  `oracles/css-quick.vitest.config.ts` (both CSS oracles in parallel), runs
  all 128 tests in 84s, down from 386s. Full campaigns are the evidence run.

## Rounding law change and relative lowering (2026-11-30)

Decision by Kyle Mathews: computed values match after rounding. In Kyle's
words: "absolutely nobody will notice this -- oracle checks should round".
Each number standing alone in a computed value or public token is rounded to
three decimals on both sides. Keywords, strings and identifiers stay exact.
The laws in both CSS oracles say so.

**Relative lowering** (`relativeLowering` in `css-optimizer.ts`) runs on the
final CSS when base `@scope` blocks are followed by `@media` snapshots of the
same blocks, as `toString()` writes them:

- A property group qualifies when every snapshot declaration of it, in
  every snapshot, is unchanged (after rounding) or the base px value times a
  constant.
- Its base declarations become `calc(var(--type-kN, 1) * value)`. Each
  snapshot's `:scope` sets the factors, and the snapshot copies are removed.
- Two conditions keep this exact:
  - **Complete footprints.** Every snapshot must have re-declared every base
    key of the property. A base declaration it did not copy would otherwise
    start winning by base order.
  - **Transitive groups.** `padding-block-end` ~ `padding` ~
    `padding-block-start` move as one group.

  Both were found by the oracle: heights 4.6px off at 400px.
- Public tokens, host variables and names read by script are never
  rewritten.

| Adapter, 3 snapshots | Raw before | Raw after | Brotli before → after |
| -------------------- | ---------: | --------: | --------------------: |
| Radix                |      88.8% |     74.3% |       18,226 → 16,657 |
| Base UI              |      79.5% |     65.1% |         6,286 → 6,104 |
| shadcn               |      63.4% |     35.7% |         8,205 → 7,155 |
| MUI core             |      79.2% |     64.6% |         6,003 → 5,830 |

The percentages are of the 67b8c93 output. The Radix brotli value was
measured before the transitive fix, which raised raw output from 72.7% to
74.3%. Single-snapshot output is unchanged.

**Oracle strength.**

- The optimizer oracle now checks `transformStylesheet`, which applies every
  pass even when the result is not shorter. `optimizeStylesheet` returns the
  shorter of input and transform, so on small generated stylesheets the
  passes never ran and the oracle could not see them.
- The grammar now includes responsive snapshots in which each declaration is
  kept, scaled or changed non-proportionally.
- A constructed hazard, `snapshot interaction group`, fails on the
  non-transitive version and passes on the fix.
- In quick mode a failing campaign shrinks for at most 60s, because the
  property timeout is 120s.

## Factoring removed (recalc over raw bytes)

The benchmark now interleaves all fixtures over rounds (`ROUNDS=5`); earlier
single-block runs drifted by about ±10ms. Interleaved results at 4× CPU:

- **Relative lowering costs nothing in recalculation.** At 1280px with three
  snapshots: 65.0ms (split 64.2) against 66.8ms for the 67b8c93 output.
- **Factoring cost about 10%.** It merged equal declarations into shared
  selector lists. The single-snapshot output stayed 11% slower than the
  original even after `:where` expansion.

Three versions of the same CSS, interleaved, 4× CPU:

| Variant                      |   390px |  1280px |  Raw bytes |  Brotli |
| ---------------------------- | ------: | ------: | ---------: | ------: |
| 67b8c93 output               | 29.9 ms | 40.9 ms |    436,006 |  10,102 |
| With factoring               | 33.6 ms | 44.6 ms |    376,048 |  10,115 |
| Without factoring (shipped)  | 29.3 ms | 39.8 ms |    430,990 |  10,022 |

Factoring saved raw bytes but nothing after brotli, and it slowed every
recalculation, so it was removed (256 lines). The optimizer now has three
parts:

1. Relative lowering.
2. Dedupe.
3. The `<link media>` split.

Sizes without factoring, against the 67b8c93 output:

| Fixture         | Raw   | Brotli          |
| --------------- | ----: | --------------: |
| Radix, 1 snap   | 98.8% | 10,102 → 10,022 |
| Radix, 3 snaps  | 80.1% | 18,226 → 16,503 |
| Base UI, 3 snaps| 93.0% |   6,286 → 6,396 |
| shadcn, 3 snaps | 45.4% |   8,205 → 7,190 |

## Finding: bold text inside inline code sizes differently per engine

This is pre-existing and not caused by the optimizer. A `sub.rt-Strong`
inside `div.rt-Code`, in a nested same-theme root, Base UI, 12px theme:

| CSS                      | Firefox 320px | Firefox 400px | Chromium 320/400px |
| ------------------------ | ------------: | ------------: | -----------------: |
| 67b8c93 output           |       11.69px |       12.40px |            12.40px |
| Optimized output         |       11.69px |       11.69px |            12.40px |

- The element's `--type-code-is-bold` is 1 in both engines. Chromium
  applies the normal code size (12.40px); Firefox applies the bold size
  (11.69px).
- In Firefox the 67b8c93 output also changes at a 400px breakpoint whose
  theme is identical to the base. Removing only the snapshot's
  byte-identical copy of
  `:scope :is(code,kbd,samp,.rt-Code):where(:not(pre)) :where(strong,…)`
  restores 11.69px.
- A plausible cause is the cycle between `font-size` and the registered
  `--type-code-*-size` lengths resolving differently by engine and
  declaration order. Unproven.
- The optimized output is self-consistent in Firefox. The equivalence oracle
  still reports this history in Firefox, because the reference is not.
- Repro inputs are in `oracles/.cache/repro/` (`ff-case.json`, `ff-ref.css`,
  `ff-prod.css`). This belongs to the inline-code sizing oracle
  (`code-rendering`), which should run in Firefox.

## Tolerance instead of exact rounding

Exact equality of rounded strings failed on boundary flips (27.406 against
27.405px) and on Firefox app-unit layout shifts of about 0.03px. Two values
now match when their text outside numbers is identical and each number is
within 0.1px for `px` values and within 0.002 otherwise.

- Hashes still decide when values are identical.
- Only differing elements are compared with the tolerance.
- A 1px public-token drift, the 0.7px font-size case above and every
  keyword change still fail.

### Firefox campaign with tolerance

81/86 pass. All five failures are one class:

- a `<sub>` element that carries the inline-code font-size formula
  (`rt-Code` role)
- in Firefox only
- at breakpoints; shrinking converges on an identical-theme breakpoint at
  400px

The 67b8c93 output gives 12px or 12.40px there depending on duplicate rule
order, and the optimized output differs from it. Chromium and WebKit pass
86/86.

A minimal repro (`oracles/.cache/scratch/subrepro.mjs`) did not trigger it:
a registered length, a font-size formula on `sub`, and the rule repeated in
`@media` and in nested `@property`. The cause involves more of the
code-sizing chain. Next step: run the `code-rendering` oracle in Firefox, and
bisect `oracles/.cache/repro/ff-ref.css` with
`oracles/.cache/scratch/bisect.mjs`.

## Fix: reduced-code cycle (approved option 1)

**Cause.** `:scope :is(sub,sup)` defines the registered
`--type-code-<variant>-size` lengths as `1em × sub-ratio`, so that code
inside `sub`/`sup` scales from the reduced text. A `sub`/`sup` that is
itself code text, such as `sub.rt-Strong` inside `code`, sets its own
`font-size` from those lengths, and their `em` reads that `font-size`. That
is a cycle:

- Chromium and WebKit treat it as invalid and inherit the parent's size
  (12.40px).
- Firefox resolves it (11.69px, the bold size), and differently by rule
  order.

**Fix** (`code-styles.ts`). The sub/sup rule now skips elements that are
themselves code or code text (`:where(:not(…))`, so specificity is
unchanged). Those elements take the enclosing code's sizes. Plain `sub` and
`sup` keep scaling the code inside them.

**Evidence.** A new oracle, `oracles/code-reduced-consumer.oracle.test.ts`,
states that a code-text `sub`/`sup` has the same `font-size` as the same
element as a `span`:

- Red on unchanged code: 5/10 histories fail in Chromium and in WebKit
  (12.40 against 11.04px); Firefox passes.
- Green after the fix in all three engines: 13/13.

**Reference.** The lowering oracle's reference now applies approved
semantic fixes from `oracles/css-lowering-baseline-patches/` on top of
67b8c93. The first is `0001-reduced-code-cycle.patch`. The cache is keyed by
the patches' content.

The first reference rebuild silently skipped the patch. `git apply` run
inside this repository's `oracles/.cache/…` directory ignores paths outside
that directory. The loader now uses `patch -p1 -d <tree>`, which fails
loudly. With the fix in both the reference and the working tree, the quick
suites pass 131/131 in Chromium and 131/131 in Firefox. The five Firefox
`sub` failures are gone.

Final evidence for the fix:

- Full Firefox campaign of the lowering oracle: 86/86.
- `code-rendering`: 625/626 in a run that overlapped other browser jobs.
  The one failure was a `code-block-scrolling` timeout with no assertion;
  run alone, it passes 22/22.
- Package, DevTools and demo rebuilt.

## Regression: lowered custom properties (2026-12-01)

`recipe-receiving` read `--type-reference-size` on a shadcn `text-sm` element
as `calc(1.125 * 14px)`, so `parseFloat` gave NaN (12 histories, every Chrome
version). Relative lowering had rewritten unregistered custom properties, and
an unregistered property computes to its token text. The lowering oracle
missed it because it read only the documented public tokens, which is exactly
the set lowering already kept literal.

- Oracle (RED first): the driver now reads every custom property the reference
  declares (`observedTokens`), not only the public ones. The quick suite went
  RED in 27 tests, for example `--type-code-capture-reference: 18px → calc(1 *
  18px)`.
- Fix: lowering rewrites a custom property only if the same stylesheet
  registers it with `@property` and syntax `<length>`, because only then does it
  compute to an absolute length. Ten code-size properties qualify; 80 others are
  now left literal.
- GREEN at full budget (Linux Chrome 156, sharded): `css-lowering` 86/86,
  `css-optimizer` 45/45, `recipe-receiving` 275/275.

Size cost, the same fixtures as the render benchmark (bytes, brotli):

| Fixture               | Before fix          | Literal custom only | Registered lengths lowered |
| --------------------- | ------------------- | ------------------- | -------------------------- |
| Radix, 3 snapshots    | 958,070 / 15,427    | 1,096,077 / 16,984  | 1,034,492 / 16,363         |
| shadcn, 3 snapshots   | 144,546 / 6,891     | 216,251 / 7,885     | 200,217 / 7,906            |
| Radix and shadcn, 1   | unchanged           | unchanged           | unchanged                  |

Radix with three snapshots is still 18,226 → 16,363 brotli against 67b8c93.

## Legacy stylesheet for engines without `@scope` (2026-12-01)

Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-01: a separate legacy
stylesheet, exact to one level of nesting with its limits stated, loaded after a
feature check.

- `legacyStylesheet(css)` (exported from `typography`) rewrites every
  `@scope (R) to (L)` rule as an unscoped rule of the same specificity.
  `supportsCSSScope()` (in `typography/browser`, also `typographySupport().scope`)
  parses one `@scope` rule; load the legacy file only when it returns false.
- Selector mapping, each part found by the oracle:
  - `:scope` becomes R; a selector without `:scope` gains the implicit
    `:where(R)` ancestor; one with `:scope` only inside arguments gains
    `:where(R, R *)` on its subject, because it may match the root itself.
  - Every compound that is not the root gains
    `:where(:not(R L, R L:not(R) *))`: no compound may match a nested root, or
    anything inside a foreign root, since the limit excludes them and an inner
    scope reaches only its root's descendants.
  - The subject also gains `:where(:not(X L *))` for every ancestor compound X,
    so a chain cannot cross into a nested root.
  - Inside an argument (`:not(:scope .rt-Code *)`), the compound after `:scope`
    gains `:not(L)`: there `:scope` is the nearest root, which a nested root is
    not a descendant of.
- Limits: content of R inside a foreign root inside R loses R's styles, and an
  equal-specificity author rule placed after the stylesheet wins where it loses
  to `@scope` (scope proximity). The oracle's domain excludes both.
- Oracle: `css-lowering-legacy-equivalence` compares the legacy file with the
  naive compiler's scoped output in Chromium: 39 of 39 at full budget, including
  a calibration that removes the scope limit.
- Size (Radix, one snapshot): 425,034 → 548,883 bytes (1.29×), brotli
  9,195 → 9,889 (1.08×). Browsers with `@scope` download only the scoped file.
