# First typography engine oracles

The laws were written before each new engine primitive. They preserve
Inter-style public sizing and user-selected baseline advance while reserving
exterior space for fonts with different ascenders and descenders.

`src/typography/font-envelope.ts` unions finite sample measurements while
retaining font/rendering identity, ordered sample coverage and missing evidence.
`src/typography/text-style.ts` returns native CSS declarations.
`src/typography/vertical-profile.ts` assesses independently measured face bounds.
`src/typography/theme-measures.ts` resolves the familiar numeric theme settings,
exact type scales, signed rhythm spacing and explicit body/heading leading.
`src/typography/theme-style.ts` composes a body or heading measure with native
CSS, preserving the selected exterior profile.
`src/typography/theme-inspection.ts` resolves a role and inspects its measured
profile and line-spacing envelope without changing settings.
These are initial engine primitives; the typography.js facade, component
adapters, warnings, devtools and MCP server are later consumers.

## Run

From the repository root, use the installed dependencies and prepare the demo's
local font fixtures:

```sh
pnpm prototype:prepare
pnpm exec oracle-gaps --package "$PWD" \
  --source src/typography/text-style.ts,src/typography/vertical-profile.ts,src/typography/theme-measures.ts,src/typography/theme-style.ts,src/typography/line-spacing.ts,src/typography/theme-inspection.ts,src/typography/font-envelope.ts \
  --mutants oracles/mutants --seed 20261120 \
  --out /tmp/typography-oracles
```

The root `vitest.config.ts` reuses the canonical configuration: one worker,
60-second test and hook budgets, and explicit oracle/plugin test discovery.
`pnpm test` and direct Vitest replays use those same defaults. Do not bypass
that configuration with a lower timeout: timed-out async browser work may
continue on a shared page and contaminate a later viewport or mount. A larger
budget is not cancellation; runner-independent cancellation remains open.

Run oracle files through `oracle-gaps`. It registers fixed and random campaigns,
bound calibrations, reach checks and production mutation checks. With `--seed`,
the random route uses that replay seed too. Omit `--seed` for a separate
unseeded configuration run; retain both records. The existing
plugin tests also run as ordinary tests in that command. Prepared assets are
ignored under `prototype/dist`; the browser driver loads them locally and does
not need a web server. Reprepare them after changing demo fonts.

The browser driver uses installed macOS Google Chrome, or `CHROME_PATH` when set.
Native `font-size-adjust: cap-height …` and `text-box: trim-both cap alphabetic`
support are required. The runner checks this rather than silently substituting
a fallback rendering path.

For static checks of the oracle files as well as the source:

```sh
pnpm exec eslint oracles src/typography --ext .ts
pnpm check
pnpm exec tsc --noEmit --target ES2020 --module ES2020 \
  --moduleResolution Bundler --esModuleInterop --resolveJsonModule \
  --skipLibCheck --strict --lib ES2022,DOM,DOM.Iterable oracles/*.ts
```

## Reading the evidence

The opening comments state the laws and their limits. Models use requested
geometry, Capsize's external Inter reference metrics, and fontkit outlines of
the actual demo WOFF2 files. They do not import engine calculations. Drivers
call the real primitives; only checks judge their observations.

Every demo family receives a constructed history. Four requested styles,
DPR1/2, both clipping paths, fractional size, negative leading and each profile
boundary are required states. Generated histories explore their combinations;
this is not an exhaustive Cartesian product. Paint certification requires known
specimen glyphs, outlines within the profile, and at least 2px of raster bleed.
An undersized-box calibration must visibly lose descender ink.

`evidence.json` ties the run, exact source/fixture hashes, reach counts and mutant
outcomes for the first geometry/profile slice to the repository's base commit.
`theme-measures.evidence.json` records the new theme laws, their receiving
browser composition checks and the combined gap run.
`theme-composition-design.md` records the exterior-check strengthening and its
surviving-then-rejected profile mutant.
`diagnostics.evidence.json` records the leading diagnostic and role-inspection
oracles; `diagnostics-design.md` explains their separate geometry/evidence
boundaries.
`design-gap-analysis.md` records the
required design grammar analysis after the first run exposed harness gaps.

The first run is not claimed as product RED: its failures were oracle/fixture
errors. The passing engine plus rejected production mutants provide the
evidence for this new implementation. The original Capsize plugin remains the
comparison baseline in `prototype/`.

This establishes finite Chrome geometry and paint behavior. It does not
establish optical equality, arbitrary Unicode or fallback safety, collision-free
leading, soft-wrap stability, other browser engines, or component integration.
The existing prototype's literal-cap-size mode predates the Inter-reference
size decision; it remains a research comparison, not the new public size API.

## Numeric theme measures

The headless resolver keeps typography.js's dimension option names. All returned
lengths below are numbers in CSS pixels; `baseLineHeight` and
`headerLineHeight` remain ratios. The CSS facade will format these measures.

```ts
const theme = resolveThemeMeasures({
  baseFontSize: "15.5px",
  baseLineHeight: 1.45,
  headerLineHeight: 1.1,
  scaleRatio: 2,
})

theme.body // { fontSize: 15.5, lineHeight: 22.475 }
theme.scale(1) // 31
theme.heading(1) // { fontSize: 31, lineHeight: 34.1 }
theme.rhythm(0.5) // 11.2375
```

Body and heading `lineHeight` fields are absolute baseline advances. The existing
`createTextStyle` input takes a ratio, so composing a measure with it uses
`measure.lineHeight / measure.fontSize` as that input. Neither profile reserves
nor font-file metrics participate in this arithmetic.

The theme oracle generates bases 9–72px, body/heading leading .5–2.5, scale ratios
1–3, steps -2–2 and rhythm multipliers -4–4. It requires omissions, explicit
undefined, mixed settings, decimal spellings, fractions, zero, negative values,
identity ratio and endpoints. Arithmetic tolerance is 1e-10px. It judges numeric
resolution only; malformed input handling, responsive settings, CSS formatting
and theme-to-component integration remain outside this slice.

## Theme styles in the browser

```ts
const headingStyle = createThemeTextStyle({
  role: "heading",
  step: 1,
  theme: { baseFontSize: "15.5px", headerLineHeight: 1.1, scaleRatio: 2 },
  profile: { above: 1.5, below: 0.5, bleed: 2 },
})
```

This composes reference size 31px and baseline advance 34.1px. Changing profile
only changes exterior protection. The composition oracle independently predicts
rendered cap height, advance and exterior bounds from authored theme settings,
then measures the loaded demo fonts in Chrome. It does not reproduce the
production measure-to-ratio conversion in its driver.

Its bounded custom themes use base 9–36px, ratio 1–2 and step 0–1, keeping
reference sizes within the geometry oracle's 9–72px domain. Explicit two-line
samples cover both roles, default/custom settings, all demo families, four
requested styles, DPR1/2, tight leading and shallow/deep profiles. Size/advance
and exterior edges allow .05px rounding; two-line height allows .1px. These
receiving checks do not add a paint or component integration certificate.

## Role inspection and line-spacing diagnostics

```ts
const inspection = inspectThemeText({
  role: "heading",
  step: 1,
  theme: { baseFontSize: "15.5px", scaleRatio: 2, headerLineHeight: 1.1 },
  profile: { above: 1.25, below: 0.375, bleed: 2 },
  faces: [{ above: 1.25, below: 0.375, known: true }],
  multiline: true,
})
// measure: { fontSize: 31, lineHeight: 34.1 }
// profileAssessment: { status: "compatible" }
// leadingAssessment: {
//   status: "potential-overlap",
//   minimumAdvance: 36.6497802734375,
//   clearance: -2.5497802734374986
// }
```

Profile compatibility protects a block's exterior; it does not certify the
space between its lines. `assessLineSpacing` compares authored advance with the
common measured ink envelope, using the largest above and below extents across
all supplied faces. Those extrema may come from different faces. Equality fits.
The numeric minimum is an envelope threshold, not a recommended aesthetic
line-height or a test of actual glyph intersections.

A negative clearance reports `potential-overlap`; a nonnegative clearance
reports `no-envelope-overlap`. For single-line text the assessment is
`not-applicable`, even without measurements. For multiline text with empty or
incomplete measurements it is `unverified`. Those two statuses expose no numeric
minimum or clearance. Set `multiline` true when soft wrapping is possible; this
headless API does not observe actual wrapping.

The supplied faces must describe the intended font/style/repertoire evidence.
A `known` flag is a premise, not proof of font loading, shaping, synthetic style
measurement or glyph coverage. Profile assessment still follows its adopted
missing-evidence precedence, including when a known face overflows. Changing
profile or raster bleed cannot change leading assessment or the authored
measure. No diagnostics silently enlarge a font, profile or baseline advance.

The new oracles separately cover direct line-envelope assessment and the real
receiving theme inspector. They include exact touching, epsilon neighbors,
cross-face extrema, zero ink/advance, missing evidence and single-line
precedence, plus the theme/profile boundaries already described above.

## Independent review hardening

The November21 review adds per-field option presence at both receiving APIs,
legal exponent/plus px spellings, zero/sub-cap and full finite nonnegative
profile comparison extents, and independent nonempty explicit lines1..8.
Original review examples are fixed histories through the same models and checks.
Nested production inputs are copied so a mutation cannot rewrite model premises.
The returned overlap status must agree with its own clearance sign as well as
the independent geometry comparison.

Browser setup/capture/cleanup exceptions propagate as harness failures. Product
exceptions and malformed CSS returns are observed at the product boundary.
Primary and cleanup errors are retained separately, failed setup pages close,
and rejected initialization can retry. A controlled collaborator-fault probe
checks those boundaries without launching Chrome:

```sh
node oracles/harness-fault-probe.cjs
```

The two synchronous diagnostic oracles use a2s per-unit timeout, bounding the
framework's shrinking to1s while preserving their100 generated histories.
The default120s property timeout otherwise permits60s shrinking, beyond the
outer gap runner's15s default capture budget. Timeouts never count as kills.

The review record and exact working hashes live in `review.evidence.json`.
The public facade, font-repertoire envelope extraction, adapters, devtools,
MCP, non-Chrome hosts and contour-collision detection remain separate work.

`font-envelope.evidence.json` and `font-envelope-design.md` record the reusable
measurement boundary and its native/browser handoff. The three properties own
union geometry, evidence scope and structured returns. The browser receiving
audit remains bounded to the recorded resources, sizes, styles and samples;
it is not a universal font-envelope certificate.
