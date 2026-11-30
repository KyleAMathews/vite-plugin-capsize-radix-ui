# Ordered code-ratio grouping research — November25,2026

**The current producers do not need value-run fences for these ten ratio fields.** Grouping each identical value within its existing selector-feature partition preserves the current cascade. The crossed source/code pairs are either disjoint or already decided by specificity; none depends on source order. No supported order-only failure witness was found, and the source proof below explains why one cannot arise from the inventoried crossings. Do not invent a selector-order law or an arbitrary-CSS override promise to justify a fence.

The recommended candidate is the simpler **same-value/feature grouping**, scoped only to the ten `--type-sub-code-*-ratio` properties. Fresh three-snapshot Radix CSS falls **572,783→438,188 bytes** (134,595 fewer;23.50%). Full MUI falls **2,321,683→2,263,594 bytes** (58,089 fewer;2.50%). This is a modest MUI improvement because native Emotion output is unchanged. It is a research recommendation, not full mutation coverage or adoption evidence.

All work is scratch-only under this directory. No canonical source, oracle, dependency or lockfile was edited. Both before and alternative source snapshots, exact virtual-projection manifests, CSS and source hashes are retained.

## Candidate and measurement provenance

- `candidate-stylesheet-groups.ts`: formatted recommended candidate.
- `fenced-stylesheet-groups.ts`: formatted conservative alternative.
- `candidates/*/stylesheet-groups.ts`: exact frozen sources used by measurement and receiving. Do not rewrite these recorded inputs.
- `formatted-candidate-validation.json`: formatting-only copies compile to identical minified JavaScript as their corresponding frozen sources; both formatted copies have zero lint errors/warnings. Initial raw-prototype formatting diagnostics remain in `candidate-lint.json`.
- `results/*/`: complete canonical-fixture benchmark CSS and reports; `size-comparison.json` collects every metric and boundary.
- `baseline-source/`: current producer-grouped font/code/stylesheet/typography source snapshots.

The measuring script is the retained nonmutating esbuild projection of the canonical benchmark. Standard `sourceSha256` hashes physical sources; `projection.entries` separately hashes the actual substituted text. All three benchmark reports have identical physical source graphs, and the native MUI SSR CSS is byte-identical in every projection for both snapshot counts. The fixture, React/MUI/Emotion versions, scalar/three-snapshot inputs, fresh SSR cache and repeatability checks are unchanged.

The original MUI50× denominator remains5,560,204 and the fixed target remains111,204. Do not use the benchmark's per-run recalculated target for that historical goal. The recommended full MUI output is still2,152,390 bytes above the target.

## Measured bytes

Three snapshots; MUI includes adapted semantic and native SSR CSS. Other rows are the complete selected adapter CSS.

| Projection | Adapter | Raw | Minified | gzip | Brotli | Raw saved |
| --- | --- | --- | --- | --- | --- | --- |
| baseline | radix | 572,783 | 540,682 | 35,616 | 14,042 | 0 |
| baseline | base-ui | 281,014 | 264,134 | 17,525 | 7,486 | 0 |
| baseline | shadcn | 564,557 | 534,933 | 27,718 | 9,996 | 0 |
| baseline | mui | 2,321,683 | 2,276,782 | 101,892 | 22,948 | 0 |
| fenced-runs | radix | 462,209 | 433,135 | 33,725 | 13,972 | 110,574 |
| fenced-runs | base-ui | 226,411 | 211,019 | 17,044 | 7,385 | 54,603 |
| fenced-runs | shadcn | 509,954 | 481,818 | 27,255 | 9,882 | 54,603 |
| fenced-runs | mui | 2,267,080 | 2,223,667 | 101,478 | 22,917 | 54,603 |
| value-groups | radix | 438,188 | 408,139 | 33,168 | 13,947 | 134,595 |
| value-groups | base-ui | 222,925 | 207,647 | 17,006 | 7,397 | 58,089 |
| value-groups | shadcn | 506,468 | 478,446 | 27,188 | 9,941 | 58,089 |
| value-groups | mui | 2,263,594 | 2,220,295 | 101,463 | 22,939 | 58,089 |

Scalar results:

| Projection | Adapter | Raw | Minified | gzip | Brotli |
| --- | --- | --- | --- | --- | --- |
| baseline | radix | 191,093 | 180,400 | 12,225 | 7,076 |
| baseline | base-ui | 94,256 | 88,528 | 6,539 | 4,575 |
| baseline | shadcn | 187,620 | 177,750 | 9,659 | 5,701 |
| baseline | mui | 993,286 | 963,671 | 32,874 | 14,569 |
| fenced-runs | radix | 154,235 | 144,551 | 11,612 | 6,978 |
| fenced-runs | base-ui | 76,055 | 70,823 | 6,375 | 4,553 |
| fenced-runs | shadcn | 169,419 | 160,045 | 9,508 | 5,693 |
| fenced-runs | mui | 975,085 | 945,966 | 32,725 | 14,629 |
| value-groups | radix | 146,228 | 136,219 | 11,446 | 7,018 |
| value-groups | base-ui | 74,893 | 69,699 | 6,361 | 4,541 |
| value-groups | shadcn | 168,257 | 158,921 | 9,488 | 5,667 |
| value-groups | mui | 973,923 | 944,842 | 32,712 | 14,547 |

Unfenced grouping saves an additional24,021 three-snapshot Radix raw bytes versus fenced runs, and3,486 additional bytes for each other adapter's semantic CSS. Compression is mixed between the two alternatives: unfenced full MUI saves429gzip/9Brotli bytes against baseline, while fenced saves414gzip/31Brotli. Unfenced Radix saves2,448gzip/95Brotli; fenced saves1,891gzip/70Brotli. These are raw-CSS compressor diagnostics, not universal transfer-size or parser-time measurements.

## Exact change boundary

The current serializer's29 normalization properties retain their original global one-value eligibility guard. Both candidates add only these ten unregistered ratio fields: normal, bold, italic, bold-italic, regular, regular-italic, light, light-italic, medium and medium-italic. No typed `--type-code-*-size` field participates.

For the new ratios, the fenced alternative partitions identical-value runs, ending a run at each competing value even on an ineligible selector. The recommended alternative partitions directly by **exact value and the existing selector-feature signature**. Both retain the current restricted selector grammar, ordinary comma branches, original branch specificity, insertion at the first contributing rule, same matched elements, and existing shorter-output guard. Neither collapses source/code formulas, moves them to an ancestor, changes public options, renames aliases or moves declarations across scalar snapshot/query/style-unit boundaries.

Only `renderScalarStylesheet()` calls the internal serializer in production. That call always supplies the generated `toJSON({scope:':scope'})` map. This is a proof for that producer family, not an optimizer contract for arbitrary caller-authored CSS maps.

## Source proof: where order can matter

For any one of the ten ratio names, current generated declarations have exactly two formula families:

- Source formula A: `calc(var(--type-source-code-NAME-ratio) / var(--type-font-scale, 1))`.
- Code formula B: `calc(var(--type-source-code-NAME-ratio) / var(--type-code-scale))`.

The different denominators are necessary. The optimization retains both values verbatim. The question is whether moving equal A or B declarations past the other value changes the winning declaration on an element.

Grouping equal-value declarations preserves their meaning when no different value can become the winner. The inventory expands only ordinary top-level comma branches and compares the last occurrence of each exact selector/value. It records every A/B pair whose relative order changes. For all three supported generated-map routes (`css`, `radix`, `base-ui`) and all/none/400-normal-only metadata, there are **36 distinct crossed pairs**:

| Crossed pair class | Distinct pairs | Why source order cannot change the winner |
| --- | ---: | --- |
| Body/emphasis/native-weight source A versus code B |24 | A explicitly excludes `pre,code,kbd,samp,.rt-Code` owners and all their descendants. B selects an inline code owner, a managed descendant of one, or a native `.rt-Code` weight owner. The matching sets cannot overlap. |
| Control source A versus general code-owner/descendant B |4 | The control branch has specificity0,1,0; B has0,2,0. B wins on any possible overlap in either order. |
| Control source A versus explicit native code-weight B |8 | The control branch has specificity0,1,0; native `.rt-Code.rt-r-weight-*` B has0,3,0. B wins in either order. |

A control/code overlap need not be presented as a supported new API: the specificity argument discharges that possible selector overlap without requiring such a scene. All other A/B pairs retain their relative order. A/A and B/B crossings retain the exact same value. Therefore none of the actual crossed pairs can change which ratio value wins on any element.

The classification is independent of numeric source metrics, nominal sizes, weights, profile, density and variable values. Those inputs change dependencies or ordinary declarations, not these selector families. Selected contexts and responsive schedules instantiate the same scalar producer. Empty/unready maps remain empty. The inner scope is fixed `:scope`; caller-selected outer scopes and query schedules remain outside each grouping unit.

For every property that the candidate groups, the resulting declaration still computes on its original matching element against that element's final cascaded dependencies. CSS declaration order does not sequentially evaluate those dependencies. Once the winning A/B value and its element remain the same, the derived relative ratio remains the same. Registered lengths still capture `em` at the same original source/reduction nodes, because neither their declarations nor registrations move. No inherited intermediate is introduced. This is the key distinction from hoisting local ratios or aliases onto a root.

`inventory.json` records all crossed pairs and specificity tuples. Its18declaration diagnostics (nine generated maps×two alternatives) preserve every per-selector property/value pair after list expansion, and preserve non-rule CSS including all ten `@property` registrations. These are bounded source diagnostics, not behavioral laws. They must not become exact selector-count/shape assertions that reject another valid producer or emitter.

## Supported receiving already performed

`receive.mjs` runs the **unchanged current `code-browser-driver.ts` and real `code-fixture.tsx`**, including actual Radix/MUI native components and the existing relative/emphasis/native-order scenes. It supplies actual public Typography and MUI packets with a virtual serializer projection. Each projection ran four histories, each with A→B→A live updates:

- Native weights300/400/500/700, body/header weights400/700 in opposite roles.
- Josefin Sans→Literata→Josefin Sans, with opposite heading sources.
- Source Code Pro→Space Mono→Source Code Pro.
- Sub and sup, depth1/3, fractional and64px base sizes, and one selected-context history.
- Existing merged native code/kbd/samp roots, managed native text inside code, code blocks, strong/em permutations, relative capture orderings, leading and overflow scenes.

Each projection returned **12frames and2,916 original-size glyph-advance readings**. Fenced and unfenced results are exactly equal to baseline for all recorded ink/source metadata, advance, line, source-weight and overflow observations. There were no public mount errors, page errors or acquisition/capture errors. No screenshots were taken (`paint:false`); this does not establish paint or a different browser/OS.

An additional pure power-form/source-outline model checks semantic code, reduction before code, reduction inside code, nested code after reduction, and all12native/reduction/code orderings. For each exact face it predicts advance directly from source apparent em, source xHeight, code xAdvance/xHeight, the adopted0.92role factor and the existing0.75-per-reduction rule. All **168 exact-face predictions pass for each projection** at the existing Chromium0.025px advance tolerance; maximum error is0.010977px. Twenty-four native-order readings per projection lack exact requested300/500SpaceMono evidence and receive no new exact prediction; they remain in the full differential and their resolver/source-evidence obligations stay with existing owners.

`receiving-comparison.json` contains every difference and independent prediction. The physical receiver source graphs match across all three runs. These are direct receiving diagnostics, **not registered oracle passes or mutation kills**. No full mutation campaign, fixed/random oracle budget, cross-platform suite or source-token reviewer repair is claimed by this research.

## Fence necessity and the receiving plan

There is no supported order-only failure witness to report for the proposed same-value groups: the crossed-selector proof removes the source-order premise that such a witness would need. A toy CSS map with overlapping equal-specificity A/B selectors would show why generic reordering can be wrong, but it is not a public Typography history and does not justify a new arbitrary-map law for this internal serializer. Likewise, moving A onto code, changing A/B denominators, deleting local declarations or hoisting them to an ancestor is a different change from crossing the current safe pairs.

The recommendation is to use the simpler unfenced candidate under the demonstrated current-producer relation. Fenced runs remain an adjacent conservative implementation with somewhat different byte/compression results; their presence or removal is not itself a correctness condition.

Before adoption:

1. Run the unchanged existing **code-lowercase, code-inline-leading and code-block-control** owners on old and candidate source with their current fixed seeds, generated budgets and constructed histories. Their independent glyph/relative-capture models, existing source-evidence cases, all fonts, native source merges, both code faces, sub/sup, emphasis/native orderings and return updates are the behavioral boundary. Do not replace those checks with the inventory above.
2. Retain the scalar facade/`toJSON`/CSS/alias receiver and native/recipe/source-token neighbors. They cover valid representation acceptance, public tokens, all/none/partial metadata, source/weight updates, marked scopes, query selection and missing-reference geometry. Native MUI CSS is byte-identical here, but its neighbors should remain in the refactor gate. Do not alter their tolerances, missing-metadata policy or authored-leading obligations.
3. At the actual registered route, challenge meaningful wrong results: substitute A for B under code then reduce; substitute B for A before code; lose a local ratio group; or hoist relative ratios to an ancestor. Existing semantic/native reduction orderings must reject wrong rendered advances/capture, not an absent selector or literal formula. Verify the serializer is in the selected owners' resolved call trees; add explicit ownership under the same existing law only if the registry lacks that real path.
4. The **absence of a value-run fence is not a distinguishing negative control for current producers**. Do not add a source-order or selector-layout law merely to make that alternative fail. The new candidate needs ordinary same-seed before/after receiving and appropriately routed generated/authored source faults; this research does not claim full gap closure.

The source proof covers the current frozen producer family. If another producer later introduces an order-sensitive competing ratio value on an overlapping equal-priority element, it will need its own supported receiving witness and a revised grouping argument. This is a maintenance boundary of the internal transformation, not a restriction on current public tokens or a new product decision.

## Reproduction and identities

Use absolute projection/output paths because the benchmark changes cwd to the canonical source root. `build.mjs` creates the scratch inputs; `measure-projection.mjs` accepts the retained `--projection` manifest and `--out`; `inventory.mjs`, `receive.mjs`, `analyze.py` and this report script retain the research operations. Browser receiving used explicitly selected headless Chrome through the existing launch helper.

- `fenced-stylesheet-groups.ts` SHA256: `799e955d7eaccde40c0012032516bacee5f1fc1727d205f2c662b88435d8fd24`; measured input `3e7957e24fb725cc2f197a57e445c7d83dfb8f1b5d18cd0d04f173ee5bb938ef`; compiled text identical.
- `candidate-stylesheet-groups.ts` SHA256: `05d51f5655617cf8d3f192b50bcacd2ff293c860f65a3cb54503812eb101494e`; measured input `0c6e812222cc0b8b89e1603aa98c7049f783fe5dc7645bcb0a13913f8d2b3b9e`; compiled text identical.
