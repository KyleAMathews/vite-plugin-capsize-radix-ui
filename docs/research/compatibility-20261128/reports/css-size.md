# CSS size reduction and simplification: prototype report

Isolated checkout: `…/compatibility-20261128/claude-css-size`. I did not touch the canonical repo,
its dependencies, the fonts or the frozen studies. `research/baseline-src/` is a byte-identical copy
of the canonical `src/` (checked with `diff -r`). The prototype is the edited `src/`; the full patch
is in `research/final/prototype.patch` (6 files, +306/−53).

## TL;DR

Two exact, mechanical changes plus one MUI cleanup cut the fixed three-snapshot fixture as follows:

| adapter (3 snapshots) | raw | gzip | brotli |
|---|---|---|---|
| Radix | 1,039,374 → **360,636 (2.88×)** | 69,854 → 20,538 (3.40×) | 18,117 → 12,271 (1.48×) |
| Base UI | 117,066 → **57,658 (2.03×)** | 9,506 → 7,221 | 6,275 → 5,590 |
| shadcn | 313,260 → 227,610 (1.38×), P2 not applied yet | 20,792 → 20,029 | 8,277 → 8,075 |
| MUI core + SSR | 2,131,186 → **329,284 (6.47×)** | 90,372 → 21,277 (4.25×) | 22,751 → 14,577 |
| MUI typography increment over native MUI | 2,057,503 → **255,601 (8.05×)** | | |

How behavior was checked:

* **Differential harness:** baseline vs prototype on 429 Radix and 544 MUI SSR elements, 8 widths, 4 engines.
  * Radix: **0 differences** in Chromium 151, Firefox 153, WebKit 26.5 and stock Firefox 161.
  * MUI: the same 306 differences in every engine. All of them are one **baseline bug** that the
    prototype removes (§4.1).
* **Existing oracle suites:** 8 suites, **1,483 tests pass** on the final source: native-inheritance
  203, mixed-scope 725, native-sx 172, font-normalization 170, responsive-edges 100, responsive 60,
  responsive-code 38, scalar-inline-code 15.
* **Style recalc:** faster or flat. Chromium is 2–4× faster, WebKit 2.2–8×, Firefox within ±10%.

Order of magnitude is reached for the MUI increment only. Radix is at 2.9×; the measured and
estimated path further is in §6.

Compatibility findings the main agent should know about (§4.2):

* Playwright's Firefox **153 is the ESR line and lacks `text-box`**. MDN BCD lists `text-box-trim`
  from **Firefox 154**, and the stock **Firefox 161** installed here supports
  `text-box: trim-both ex alphabetic`.
* Safari 26.0–26.3 does not apply `@scope` rules to `<input>`/`<textarea>`.

## 1. Environment and identity

* macOS, Darwin 25.6.0. Node v24.19.0, esbuild 0.27.2, Playwright 1.62.1.
* Engines:
  * Chromium 151.0.7922.34 (headless shell)
  * Firefox 153.0 (Playwright build, ESR)
  * WebKit 26.5
  * stock Firefox 161.0 at `/Applications/Firefox.app`, driven through Playwright `channel: "moz-firefox"` (WebDriver BiDi)
* React 18.3.1, MUI 9.5.0, Emotion 11.14.0, Radix Themes 3.2.1.
* Fixture theme: exactly `scripts/measure-typography-css.mjs`. Body `inter`, heading `work-sans`,
  code `source-code-pro`; 16/18/20px at 0/640/960px; scale ratio 2.25 at the last snapshot; leading
  1.45 / 1.1; evidence `codeAnchors`.
* Font files: 400/700 normal from `prototype/dist/assets`, the other weights and italics from
  `@fontsource`. sha256 prefixes are in `research/final/font-identity.txt`, and every page waits on
  `document.fonts.ready` (17 Radix faces and 10 MUI faces load).

## 2. Where the baseline bytes go

Measured with `research/tools/{attribute,structure,families}.mjs`.

**Radix, 3 snapshots (1.04 MB).**
* Each typography snapshot (base, 640, 960) re-emits almost the whole sheet (~305–433 KB), with only
  px literals changed.
* Inside each snapshot, Radix's native breakpoints (xs…xl) repeat the button and heading source
  matrices: 15 blocks × 38 KB = **570 KB, 55%**.
* Selectors are 287 KB (28%).
* The ten-face code "capture" model (`--type-code-*-size`, `--type-source-code-*-ratio`,
  `--type-sub-code-*`) is the largest declaration family.
* There are 30 `@property` blocks: 10 registrations × 3 snapshots, which is redundant but small.

**MUI SSR (2.0 MB).**
* Every Emotion class copies a whole theme role object. That object contains:
  * nested copies of the font-normalization rules: **848 KB, 42%**;
  * generic derived tokens: 486 KB, 24%;
  * per-query copies of all of it.

**Brotli already removes most of this redundancy** (Radix-3 is 18 KB). The real costs are therefore
parse, match and recalc time, plus the MUI SSR CSS inlined into every HTML response.

**Hard contracts vs accidental shape.**

These stayed fixed (hard contracts):
* computed sizes and leading;
* profile geometry;
* the inline-code 0.92 lowercase relation;
* native frames and colors;
* scope isolation (`@scope … to ([data-typography-scope])`);
* responsive breakpoints.

These are accidental shape and were changed:
* *where* derived custom properties are declared;
* literal values being repeated in every media block;
* MUI theme objects carrying packets that the mounted sheet already provides.

## 3. Prototypes (ranked by value; all measured cumulatively on top of each other)

### P1: derive once, not at every boundary (exact)

**What it changes.**
* `--type-font-scale`, the 10 `--type-sub-code-*-ratio`, Radix `--font-size-1..9`, and Tailwind
  `--text-*` / `--leading-*` are pure `var()` functions of inherited inputs: face ratios, bold and
  italic flags, size tokens.
* Baseline redeclares them at every source boundary, every Radix role × size × breakpoint, and every
  MUI role object.
* P1 declares them **once**, in a zero-specificity rule:

  ```css
  :where(:scope, :scope *):where(:not(:scope :is(pre,code,kbd,samp,.rt-Code),
                                      :scope :is(pre,code,kbd,samp,.rt-Code) *)) { …derived… }
  ```

  Boundaries keep only their inputs (`nativeFontSizeTokens()` and `sourceCodeSubRatios()` now
  return `{}`).
* MUI role objects no longer embed nested `fontNormalizationRules('&')`. The mounted scoped sheet has
  identical rules at equal specificity, and scoped rules beat unscoped Emotion rules by scope
  proximity.

**Why it is exact.** `var()` resolves on the declaring element, so an element that redeclares from
the same inherited inputs gets the value it would otherwise inherit. The only exception is a
boundary that changes inputs without re-deriving. I audited for that and found none; the harness and
the oracles confirm it.

**Bug found and fixed.** My first exclusion was `:not(pre *, code *…)`. That also excludes a nested
root placed under a *foreign* code ancestor. The existing mixed-scope oracle caught it: 600 of 725
cases failed, with inner body text at 14.69px instead of 14px. Scope-relative owners (as baseline's
guards use) fixed it, and I added that case to my harness. The pre-fix source now fails the extended
harness with 48 differences.

**Tradeoffs.**
* The code exclusion relies on `@scope` for "nearest root" semantics. An `@scope`-free emitter would
  need another formulation (§5).
* Custom properties are declared on every in-scope element. Measured recalc is still faster (below),
  because far fewer rules and declarations match.

### P2: snapshot token interning (exact by construction)

**Core, Radix and Base UI** (`renderStylesheetSnapshots` in `stylesheet.ts`):
* The rule objects of every snapshot are collected. For Radix, the native breakpoint pipeline runs
  through a hook that is called before the value-dependent grouping.
* Selectors and property order must align across snapshots. Each *numeric literal* that varies
  becomes `var(--tv-N)`, defined on `:scope`. A template such as `calc(16px + var(--x))` interns only
  `16px`.
* The sheet is emitted once. The 640 and 960 snapshots shrink to `:scope { --tv-…: … }` blocks of
  about 5.5 KB.

**Why it is exact.**
* A token substitutes the identical literal token stream on the identical element.
* Values containing `var()` are never interned whole, since they would resolve on the root, and
  CSS-wide keywords are rejected.
* Any misalignment falls back to the old path.
* Text-level alignment does not work, because the serializers group by value equality (checked with
  `research/tools/align-check.mjs`), so interning happens on the objects.

**MUI** (`createMuiThemeOptions`):
* Static role and component-slot objects are interned the same way (`--tm-N`). The tokens go into the
  mounted `mui.css` scoped root plus its media blocks, so there are no per-class `@media` copies.
* Function slots keep the existing query wrapping.

### P2b: drop MUI Emotion copies of the code and `pre` packets (exact inside a mounted root)

The MuiTypography root callback copied `codeInlineStyle` (`&:is(code,kbd,samp)`), the `pre` packet
and the inline line-height reset into every Typography class. The scoped core sheet has the same
declarations with higher specificity, (0,2,0) vs (0,1,1), so these copies never win inside a mounted
root. This step took MUI-3 from 513 KB to 329 KB.

### P3a: code size = request × active ratio (smaller, **not exact**; kept as evidence, not in `src`)

**What it changes.**
* It removes the 10 registered capture lengths per boundary and all their `@property` blocks. They
  are almost always `request × ratio`, and the request is already published wherever captures are.
* Code computes `font-size: calc(var(--type-native-control-code-request) * var(--type-code-scale))`.
* Sub/sup set the request.

**Measured (on P1+P2, before P2b).** Radix-3 294,843 (3.53×), MUI-3 444,552.

**Exactness.**
* Registered request: 1,284 / 1,253 / 405 diffs in Chromium / Firefox / WebKit. These are
  rounding-level: max relative 9.1e-6, i.e. the 6th significant digit (e.g. 11.69145… serializing as
  11.6915 vs 11.6914). Chromium also has 16 layout boxes shifted by 1/64px.
* Unregistered request, which also removes the `@property` dependency: WebKit 0 diffs, Chromium and
  Firefox still show residual ulp noise in em-derived Radix `.rt-Code` padding and letter-spacing.
  It also changes one untested semantic: in `<sub><span style=font-size:…><code>`, the `1em` would
  re-resolve below the sub.

Under "no increased tolerance" this needs a numerics decision. Sources:
`research/p3a-registered-src`, `research/p3a-unregistered-src`.

## 4. Findings beyond size

### 4.1 Baseline MUI responsive precedence bug (prototype removes it)

* Per-query role copies (`typography.button[@media]`, `body1[@media]`) are serialized by Emotion
  *after* the component's own declarations.
* Above 640px they re-assert `color: inherit` and `line-height` over MUI's native styles.
* Result: outlined Button and InputBase text turns black instead of MUI primary/text color, and
  InputLabel leading jumps from native 1.4375em (25.875px at 18px) to 26.1px. This happens only above
  the first breakpoint (`research/tools/probe-elements.mjs`: color is blue at 639px and black at
  640px).
* The adapter's own comment says "native controls own their color and decoration".
* The prototype keeps the below-640 precedence at every width. All 306 MUI differences, in all
  engines, are exactly this set: `MuiButtonBase/InputBase/NotchedOutline/select/option/label/code`
  `color` and `MuiFormLabel` `line-height`/height/rect, at ≥640px only. This is verified as an
  identical by-kind tally in Chromium, Firefox 153, WebKit and Firefox 161.

### 4.2 Compatibility probes (`research/probes/`)

* All current engines (Chromium 151, Firefox 153, WebKit 26.5) honor:
  * `@property` at top level, inside `@scope` and inside `@media`;
  * `@scope … to`;
  * `lh` and `cap`.
* **`text-box`:** absent in Playwright Firefox 153 (ESR, released 2026‑07‑21), **present in stock
  Firefox 161** (`CSS.supports` true; a 20px/40px line trims to a 9.07px box). BCD:
  `text-box-trim` Chrome 133 / **Firefox 154** / Safari 18.2. So "Firefox lacks text-box" is
  ESR ≤153 and older, not current release Firefox. A Playwright-only Firefox check cannot see that.
* Against the declared floors (Chrome ≥111, Firefox ≥113, Safari ≥16.4), using BCD data from
  `mdn/browser-compat-data`, fetched 2026‑11‑28:

  | feature | Chrome | Firefox | Safari | note |
  |---|---|---|---|---|
  | `@scope` | 118 | 146 | 17.4 | **Safari 26.0–26.3 partial: `@scope` rules not applied to `<input>`/`<textarea>`** |
  | `@property` | 85 | 128 | 16.4 | |
  | `lh` | 109 | 120 | 16.4 | |
  | `cap` | 118 | 97 | 17.2 | |
  | `text-box-trim` | 133 | 154 | 18.2 | |

* Effect of the prototype on feature use:
  * `@property` blocks drop 30 → 10, and `text-box` declarations drop 378 → 126 (Radix-3), because
    copies are gone. The set of features is unchanged.
  * P3a-unregistered would drop `@property` from the core path entirely.
  * Nothing here removes `@scope`; P1 actually leans on it.
* `font-size-adjust: from-font` computes to a number in all three engines (0.44873 / 0.453333 /
  0.44873 for default fonts), so it inherits as a number. It is a possible font-relative inline-code
  mechanism, but it depends on the font loaded at runtime, so I did not pursue it.

### 4.3 MUI mounting contract: options-only behavior difference, shown rather than hidden

The docs already require `<style>{mui.css}</style>` and `rootProps`. Baseline's *responsive* MUI
`spacing` already depends on the sheet (`calc(n * var(--type-space-1))`).

Theme without sheet or root (`--adapter mui-options-only`, Chromium):

| | Stack row-gap | h1 font-size | inline code in h1 | diffs vs baseline options-only |
|---|---|---|---|---|
| baseline | `normal` (spacing token missing) | 32.07px | 32.07px (0.92 code rule missing) | n/a |
| P1+P2 core (before MUI interning) | | 16px | | 8,424 / 125,976 |
| final | `normal` | 16px | 13px | 13,120 / 125,976 |

So options-only is already degraded in baseline, and the prototype makes role font sizes depend on
the sheet too. If options-only must work:

* **Cheap option** (not measured): keep `--type-font-scale` plus minimal strong/em rules in the
  roles; inside a root the sheet still wins.
* **Proper option:** ship tokens with the theme via a documented CssBaseline-style injection.

## 5. Failed approaches and mistakes

* **Text-level interning of the serialized CSS:** structures differ per snapshot because grouping is
  value-dependent. Replaced by object-level interning with a call-order hook.
* **Whole-value interning:** 202 varying values contain `var()`. Fixed by numeric-hole templates.
* **Non-scope-relative code exclusion in P1:** broke nested roots under foreign code ancestors.
  Caught by an existing oracle, not by my first fixture.
* **P3a:** not exact (above).
* **Recalc probe v1:** toggling an inherited property gave 0 ms (no work). Replaced by a
  display-none → visible full-subtree recalc.
* **Self-inflicted oracle "determinism" failure:** I edited `mui.ts` during a native-inheritance run,
  and the trace embeds source hashes. Rerun cleanly after locking the tree hash: 203/203.

## 6. Recommended next implementation (ranked)

1. **Ship P2 (interning) for core, Radix and Base UI, and extend it to shadcn.**
   * Exact by construction, with fallback.
   * shadcn re-emits its whole packet per query (`createShadcnThemeOptions`). The same interner
     applies: core through `toString`, and shadcn's own rules have no grouping. Estimate (not
     measured): about 80 KB vs 313 KB, by analogy to Base UI 50.8 → 57.7 KB.
   * Needs a shadcn/Tailwind fixture in the harness; I did not build one, so shadcn equivalence is
     **unverified**.
2. **Ship P1** with the scope-relative exclusion. If `@scope` is dropped for older Firefox, the
   universal rule needs a nearest-root code exclusion; one option is a re-derivation rule for
   `[data-typography-scope]` roots under code ancestors.
3. **Ship P2-MUI plus P2b** and make the mounting contract explicit. This also fixes §4.1.
4. **Decide P3a numerics.** It is about 18% more on Radix and removes `@property`.
   * Either accept ≤1 float ulp / 1/64px,
   * or keep exact captures only at sub/sup and on code elements (an untested idea).
5. **Not prototyped, estimated from the measured breakdown.** The remaining final Radix-3 is:
   code-face model 35%, face-ratio publications 13%, selectors 28%, geometry 14%.
   * Publish family × face ratios once at root and select with flags in the universal rule (the
     expression lives once, so its length is free). This removes most of the 13%.
   * Factor the long Radix role `:not()` chains with nesting or shared `:is()` lists.
   * Make the Radix per-(breakpoint, size) rules input-only, with geometry derived universally. The
     breakpoint blocks are still 5 × 32 KB, and this collapses them. It has the same float-order
     question as P3a.
   * Together these plausibly reach roughly 5–8× for Radix. That is an estimate, not a measurement.

## 7. Limits

* Equivalence is proven only on two SSR fixtures: Radix, which covers sizes 1–9, responsive size
  props, weights, Strong/Em/Quote/Kbd, code sizes and variants, button roles and variants including
  asChild Heading/Em/Strong, TextField, Select trigger, Flex margins, prose and flow, foreign and
  same-theme nested roots; and MUI (13 variants × gutterBottom, sx, inherit, component code/em/pre,
  Buttons, TextFields, native Select, prose). There is no popup or portal case and no shadcn fixture.
* Engines are current releases only: no old-floor browsers, macOS only.
* Computed values are compared at engine serialization precision; rects at <0.02px.
* Private custom properties are deliberately not compared.
* The perf probe is a synthetic 20× clone and measures full-subtree recalc+layout only.
* Base UI output was measured, and is covered only by the existing oracles, not by my harness.

## 8. Reproduction (run from the checkout root)

```sh
# sizes (baseline numbers reproduce exactly from research/baseline-src = canonical src)
node scripts/measure-typography-css.mjs --out research/final/measure
# differential behavior (A=baseline copy, B=prototype); engines: chromium,firefox,webkit,firefox-stock
BY_KIND=1 node research/tools/equivalence.mjs --a research/baseline-src --b src --adapter radix \
  --engines chromium,firefox,webkit,firefox-stock --out research/final/eq-anc
BY_KIND=1 node research/tools/equivalence.mjs --adapter mui --engines chromium,firefox,webkit --out research/p2b/eq
node research/tools/equivalence.mjs --adapter mui-options-only --engines chromium --out research/p2m/eq
# sensitivity: 1% bold-code-ratio mutant must fail (380 diffs)
node research/tools/equivalence.mjs --b research/final-mutant-src --adapter radix --widths 375,1100
# existing oracles (installed Chrome), e.g.
npx vitest run --config oracles/mixed-scope.vitest.config.ts   # also native-inheritance, responsive-code,
# scalar-inline-code, responsive, native-sx, font-normalization, responsive-edges
node research/tools/recalc-perf.mjs research/p2b/eq mui 20
node research/probes/feature-probe.mjs; node research/probes/firefox-stock-probe.mjs
```

Evidence files:
* `research/final/` (size table, patch, equivalence logs, perf, font identity)
* `research/oracle-runs/` (`final-*.txt`, `final2-*.txt`)
* `research/baseline/` (baseline measurement)
* `research/p1`, `p2`, `p2m`, `p2b`, `p3a` (step-by-step measurements and harness outputs)
