# Independent source review: MUI responsive custom-property pruning

No confirmed violation of the adopted public behavior was found in this source
review. The candidate removes a name list while retaining stronger guards than
per-selector equality: one string value across all original role snapshots,
plus an exact own-property witness at the same base path. It retains the local
element on which each expression computes.

This is **not an adoption verdict**. Actual responsive code/capture receiving,
before/after campaigns, relevant fault rejection and full-fixture measurements
are pending. I ran no browser, build, test, SSR probe or mutation campaign and
made no canonical edits. Existing scratch probe results below were inspected,
not independently rerun. The installed oracle review/design guidance,
checklist, glossary and design-grammar card informed this source review.

## Reviewed source identity

Hashes were read independently with `shasum -a 256`:

| File | SHA-256 |
| --- | --- |
| `candidate-mui-role-invariants-any-custom.ts` | `35d3e972511251dcf9bc3d5327743664305aab0e51f4b82e3d42371e8b1bcfff` |
| Canonical `src/typography/mui-role-invariants.ts` | `f9c5cf44279a1fba66cd27fbba2d4465753528202cff31c3bc122cae690808ed` |
| Canonical `src/typography/mui.ts` | `8b1a5464c7e45da9fb5bfaf8fdfb1735426d0d28d2e1932615b7eba5fe3cb1a8` |
| Canonical `src/typography/code-styles.ts` | `989d58a25f0fb2dcdb88560d769f4639a5c4ac393db05e67dab8d32d78e5d24a` |
| Canonical `oracles/code-rendering.oracle.test.ts` | `b8049ea2d6b6be54803dd68ae5300e0e5082a2181ec0e3df68e234f092adbb25` |
| Canonical `oracles/recipe-receiving.oracle.test.tsx` | `4f37a3d10b38400e7e10231f64a84ca0fbb0cf384f002eb9d4d0b2bb69785333` |
| `responsive-code-receiving-plan.md` | `4a68e4bb7512b9f2c5e1e0c260b011dd72c9a7d23662d42744b5083494557ae3` |

The candidate changes eligibility from the canonical fixed normalization names
to `key.startsWith('--')`. The recursive scan, global singleton-string check,
same-base-path own-property check, recursive copying and opaque guard are
otherwise unchanged.

## Authority and one independent prediction

The existing `code-lowercase` statement in
`oracles/code-rendering.oracle.test.ts:839` promises 92% of actual source
lowercase height for every measured source role, across native requests,
emphasis and updates, without repeated nesting adjustment. Its authority at
line 813 records Kyle Mathews's November 21 decision: actual lowercase
matching followed by the 0.92 role scale; native requests precede substitution;
authored leading and separate block controls remain.

The neighboring `code-inline-leading` law at line 1042 preserves surrounding
line height. `code-block-controls` at line 1119 keeps authored block size and
leading over nested managed native roles, while retaining explicit weight and
slant. Those promises do not require a particular private denominator or CSS
declaration count.

The adopted `recipes-native-responsive-relationships` statement in
`oracles/recipe-receiving.oracle.test.tsx:608` requires cumulative role, leading
and native-gap selection at inclusive viewport/container boundaries without
client typography code. Its recorded November 24 authority says the general
integration laws apply identically across hosts. `docs/responsive-recipes.md`
also promises cumulative authored patches before dependent defaults, source
evidence retention, stable equal-threshold priority, scope boundaries and SSR.
`docs/component-integrations.md` preserves native sx margin semantics, ordered
arrays, receiving-theme callbacks, responsive requests and explicit zero.

An independent prediction for the proposed first responsive history is:
at width 600, both the new 18px reference request and that patch's source/weight
selection apply; code nested in that native source owner keeps the existing
lowercase relationship to its **current** source role, and its line height
remains authored. At 900, the prior 18px request remains active while the next
patch changes its selected fields. Returning below 600 restores the base role.
This prediction needs no reading of candidate CSS or private property names.

The current scalar code receiver records exact source/code evidence, shaped-x
advance and line observations, then checks an input-only appearance/path model.
Its current native-responsive limitation is in its receiving fixture; the
universal statement does not withdraw the public relationship for a source
selected by a responsive recipe. The recipe receiver already keeps SSR DOM and
styles while changing width, but presently lacks the reduced nested-code
observations needed here. This is an enforcement combination to add under the
existing law, not a reason to seek approval for a new law.

## Candidate reasoning and challenges

### Global value and exact base path

The candidate does not merely find a repeated `(selector, property, value)`.
A second distinct observed value for a name anywhere in the original role
snapshots disqualifies that name. For a qualifying name, deletion still needs
the same base object to own the exact value at the same recursive path.

A known generic cascade counterexample to per-selector deletion has one
selector repeat a red value after another selector changes from blue to green.
This candidate sees red, blue and green and retains that property. The
ordinary shorthand/longhand counterexample also does not apply: ordinary CSS
properties are ineligible. Those generic objections do not establish a defect
in this candidate.

The singleton condition is conservative across roles, not just within each
role. It can decline safe deletions because a different native role uses a
different value. That is lost optimization opportunity, not a product-domain
restriction or a reason to demand a more complicated selector model.

### Missing values and source evidence

Absence in another snapshot is not counted as a second value. That is not by
itself a bug: deletion still needs the retained same-path base declaration.
A path introduced only by a query lacks that witness and remains conditional.
A different value at that path or anywhere else disqualifies the name.

An explicit own value `undefined` or `null` enters the value set and prevents
a singleton string from qualifying. An inherited base property cannot satisfy
`hasOwnProperty`. Non-plain base values become an empty witness, so they do not
invent local ownership. Recursive output is copied; original complete base
roles remain available.

Missing font measurements and missing CSS keys are distinct. The candidate
does not change `normalizationStatus`, `codeStatus`, `inputSourceStatus`, source
selection or reference readiness. Even if a verified Inter ratio and a missing
face both happen to emit the same fallback string, pruning an equal declaration
does not turn missing measurement evidence into verified evidence. Receiving
should retain the existing partial/no-evidence cases and status/provenance
checks rather than inferring readiness from a numeric ratio.

### Recalculation and typed captures

`sourceCodeSubRatios()` emits source-relative expressions. The candidate keeps
the base declaration on the original native role or descendant selector.
Changing a dependency through a media/container query changes the computed
value of that declaration; copying the same expression into the active query
does not add a separate computation boundary.

This differs from moving an expression to an ancestor, which can freeze a
source-relative result before descendant emphasis changes its inputs.
The candidate performs no such movement. It also leaves the separate
code-relative `codeSubRatios()` producer and its local denominator intact.

The `<length>` registrations in `code-styles.ts` are unchanged, as are the
sub/sup capture declarations and the elements on which their relative units
compute. A registered custom property would not become unsafe merely because
its name qualifies: the same declaration remains on the same element. The
bounded fixture's absolute code sizes vary across roles, so they fail the
global singleton guard anyway. Receiving must still check local reduction,
emphasis and nested-code histories; a string argument is not glyph evidence.

### Opaque boundaries

Arrays, functions and non-plain objects make the entire scan opaque. A nested
plain record under an `@...` key also disables optimization. This avoids
guessing about native conditional/query evaluation or function results.
The new eligibility rule does not remove this behavior.

These guards are conservative for this controlled producer. They are not an
arbitrary Emotion parser. Malformed generated values, accessors/proxies or
future unsupported node types need a separately specified producer boundary;
they are not a demonstrated public API counterexample from the current
TypographyOptions factory.

### Native overrides, callbacks and style units

`createMuiThemeOptions` scans the original complete typography-role snapshots,
then calls the pruner only for role query copies. Native component slots and
lazy ownerState/sx callbacks use their unchanged assembly. Ordinary properties
such as `fontSize`, `lineHeight`, margin edges and native selectors are not
deleted. The receiving theme still evaluates `unstable_sx`; explicit zero and
ordered margin requests remain available. No callback is serialized through
JSON by the candidate.

The installed native sources confirm distinct real consumers:
Typography turns `theme.typography` variant objects into styles; Button spreads
`theme.typography.button`; InputBase spreads `body1`; PaginationItem spreads
`body2`. The candidate keeps every original base role in those consumers and
does not move declarations into a new sheet, class carrier, ancestor or data
attribute. A className/children/ref-only custom root therefore gains no new
prop-forwarding requirement. Native authored sx retains its existing position
in actual Emotion composition; proving that consequence still requires the
real receiving control.

There are competing code-relative and source-relative values outside the role
scan. This review does **not** generalize the singleton assertion to all CSS
or permit moving declarations across those style units. The current candidate
keeps their separate units and callbacks. A future expanded producer would
need to reestablish that composition premise.

Downstream code that rewrites private generated custom properties or consumes
an isolated query subtree as a complete standalone role can invalidate the
base witness. That is not a confirmed violation of the adopted API: the
contract does not require a complete query subtree or fix private property
layout. Preserving native supported customization is owed; preserving every
possible mutation of returned implementation objects is a different promise.
No such broader promise is added by this review.

## Receiving plan review

The proposed plan targets the real missing boundary rather than enforcing
declaration counts. Its important strengths are:

- One server-side factory invocation feeds actual MUI `createTheme` options,
  preserving callbacks and native component style units.
- The same emitted CSS and DOM remain installed across both thresholds and
  the return path; scalar remounting cannot supply a missing query update.
- Viewport and named-container histories independently control the selection
  environment, including an unrelated-container negative control.
- Expected source roles are folded from authored recipe inputs, then passed
  through the existing independent code model. No `atWidth`, emitted CSS or
  candidate option values provide expected geometry.
- Normal/italic exact resources, local emphasis, native requests, sub/sup
  depths and repeated code boundaries can distinguish an ancestor-capture or
  unit-denominator fault through public shaped geometry.
- The old equal-specificity sx specimen and class-only custom root remain
  visible customization controls; their forwarding should not be improved
  solely to make a design pass.
- Product compilation/mount errors remain separate from font transport,
  sensing, decoding and cleanup failures, preserving completed observations
  and original causes. Setup failure is not a typography kill.

Two implementation details should be made explicit when this becomes code:

1. **History range.** Identify which dimensions are generated and which are
   fixed in the two initial histories. Fixed widths/families are useful bounded
   receiving witnesses, but are not themselves a general responsive history
   grammar. Retain existing generated scalar budgets and add constructed
   responsive cases through the reusable model/check; state the still-unseen
   combinations in limits. Do not claim all responsive code from two recipes.
2. **Own the new consequential path.** Recipe receiving already owns the
   pruner. If the code law supplies the new rejection checkpoint, give that
   existing owner genuine pruner ownership as the plan proposes, and show
   which wrong result reaches that exact checkpoint. A selected fault must
   differ in observed glyph/capture behavior; missing an unnecessary copy is
   not a substitute for a semantic fault.

These are implementation/evidence clarifications, not a new product-law
approval requirement or a source-level rejection of the candidate. The plan
already avoids broader paint and scroll closure, keeps the original campaigns
and tolerances, and requires unchanged-production receiving before comparison
with the candidate.

## Evidence status and next gate

The existing four-component scratch probe reports reduced SSR text and retained
caller classes. I inspected its source and results; I did not rerun it. Counts,
byte savings and CSS text cannot establish browser appearance or registered
law rejection. The static fixed-fixture attribution remains a projection,
not an actually emitted candidate benchmark.

The next gate is the strengthened unchanged-production SSR receiving baseline,
then the same laws, histories, seeds and budgets against the candidate, with
classified semantic faults and independent review. A refactor needs preserved
before/after behavior, not an artificially created product RED. If the extended
baseline exposes an existing reachable failure, retain that failure and repair
or resolve it under the adopted authority rather than changing the model to
match the candidate.

At this source-only checkpoint, no new confirmed API bug or contract conflict
is established. Source reasoning supports proceeding to that evidence stage;
it does not authorize an adoption, complete gap-closure or compatibility claim.
