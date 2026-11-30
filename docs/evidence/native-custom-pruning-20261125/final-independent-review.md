# Independent final review — native custom-property pruning

Reviewed 2026-11-25 by `/root/devtools_recipe_review`. This is an independent read-only review: no production execution, test, build, browser, install or canonical edit was performed. I read canonical source, authorities, fault definitions and the actual result artifacts; I independently recomputed hashes, byte comparisons, counts, one expected typography observation and frozen-study preservation. The installed `oracles-review` skill, checklist v1 and glossary were read in full after the context reset.

## Verdict

The bounded pruning refactor has sound source-level preservation guards and matching receiving/consumer evidence. Canonical production exactly matches the reviewed candidate. It reduces full responsive MUI CSS by **274,122 raw bytes**, with the seven other benchmark outputs unchanged.

**One narrow oracle repair remains before an unqualified final oracle approval:** the sizing check rejects `sample.adjust !== 'none'`, independently of the measured result. This adds an implementation representation requirement to a behavioral law. Keep this CSSOM value as a diagnostic; let exact face evidence, measured shaped advance and authored line height judge scaling. No new product-law approval is required to remove this extra gate. See NCP-13 below.

The marked `sx` override counterexample is still a real open integration issue, preserved in both arms. This review does not close the general override law, all native component roots, platform compatibility, paint/clipping, arbitrary responsive schedules or the 50× size goal.

## Bound source and artifacts

Repository HEAD is `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`, but this checkout has extensive uncommitted/untracked implementation work. HEAD alone does not identify the reviewed tree. `final-independent-checks.json` binds the actual source and decisive artifacts by SHA-256.

- Original pruner: `f9c5cf44279a1fba66cd27fbba2d4465753528202cff31c3bc122cae690808ed`.
- Candidate and canonical pruner: `35d3e972511251dcf9bc3d5327743664305aab0e51f4b82e3d42371e8b1bcfff`.
- Scalar serializer remains byte-identical to `original-serializer.ts`: `108c4405bf7970dbb275b1f6630e94a683f3be78d5f38bf2e89efafb3f62d5f1`.
- All source hashes recorded by `after-size/results.json` match current physical files. Its only source-manifest difference from the projected benchmark is the physical pruner changing from the original to the candidate.
- All eight projected CSS files match their canonical output byte for byte and match their reported hashes. The three native CSS companion files also match projection byte for byte.

This scratch record and its decisive inputs should be copied into the repository evidence archive before describing the review as versioned evidence under ORC-012. Hash binding here makes that archive reviewable; it does not by itself make the scratch directory versioned.

## Contract-to-observation reconstruction

Authorities read include `docs/apparent-size-law.md`, `docs/evidence/inline-code-balance-20261121/design.md` and `docs/responsive-recipes.md`, alongside the cited Kyle Mathews decisions. The shared promises are: an inline code run uses 0.92 of the surrounding actual lowercase height, once through nesting; each managed sub/sup reduces physical text once; source requests and authored line height follow the active cumulative recipe. The laws apply across integrations; this finite receiving driver is a real MUI witness of them.

For a forward source assignment at width 900, the second patch retains the first patch's base 18 and source families, changes ratio to1.5 and restores body 400/heading 700. The body source is real Literata 400 normal. Its independent input has UPM 1000, x-height 507 and visible mean width 494.5420168067227. Source Code Pro 400 normal has UPM 1000, x-height 486 and `Agypqj` advance 3600.

Using the adopted direct-power apparent-size score, I independently obtained source physical size 18.058095026249312px. Three managed reductions and one code substitution predict:

`18.058095026249312 × (507/1000) × .92 × (1000/486) × .75³ × (3600/1000) = 26.32193076263665px`.

The independent scratch prediction is 26.321930762636658px. The authored line distances are 26.1px body and29.7px heading. Nested code must not introduce a second `.92`. On the return to 899, the intermediate state has base 18/ratio 2/body 700/heading 400; returning to 599 restores base 16 and the original families/requests. This result follows from authored input and trusted outline/advance records, not generated CSS, declaration placement or production sizing helpers.

The canonical model predicts those values; the driver creates one real MUI packet and SSR mount, changes the real viewport or named-container width, and records all ten phases. The registered check compares every phase's full-run advance and mixed-line distance at `resized`, so intermediate failures cannot disappear into the final return.

## Producer preservation review

The original handwritten eligibility list is replaced by `key.startsWith('--')`. The rest of the pruning decision remains structurally the same:

- Scan complete original base/responsive native typography snapshots before assembling queries.
- A custom property must have exactly one global value, and that value must be a string.
- The same property must be an own property with the same value at the same original base selector path.
- Keep base declarations on their original matching elements; remove only equal query copies.
- Retain changing values and all ordinary CSS declarations.
- Recurse only through plain records. Any nested query, array, nonplain object or function makes the scan opaque and disables pruning.
- Keep component slots and ownerState/sx callbacks outside this role-pruning path. There is no packet/ancestor hoist, persistent theme cache or alternate production branch.

The same-base-path guard is material for `var()` evaluation/capture. A string that repeats across snapshots does not authorize moving its declaration to an ancestor. The actual callsite uses a saved `baseRoles` map when pruning every snapshot, and leaves native component assembly separate.

This is a refactor, so the unchanged-production GREEN run is the correct starting evidence; a contrived production RED is not required. The design grammar and paired runs precede adoption. No history/budget reduction or model fit to candidate output was found.

## NCP-1 through NCP-12 dispositions

| Finding | Independent disposition |
| --- | --- |
| NCP-1 — full-run shaping | Addressed. Sample shaping/tracking is explicitly authored and observed, and the model uses the exact full `Agypqj` advance. It does not reuse the scalar single-x spacing subtraction. |
| NCP-2 — optical/variation premises | Addressed. Normal variations/features and `font-optical-sizing:none` are authored and observed. This is receiving control, not a new typography setting. |
| NCP-3 — managed reductions | Addressed. The retained fixture includes the actual marked root and `.type-prose`; `.75` is supplied by owned prose behavior. Bare UA sub/sup is not credited. |
| NCP-4 — actual responsive premises | Addressed. Receiver checks actual viewport/outer/unrelated widths and observes active source family/weight, rather than trusting requested widths or MUI scalar metadata. |
| NCP-5 — retained SSR/error fidelity | Addressed. One packet/SSR mount is retained; sample node identities are verified. Product factory/native consumption failures remain data, while stock-host, asset, sensor and page failures remain receiving errors with cause/partial frames. Cleanup uses the reviewed history helpers. |
| NCP-6 — rounding | Addressed for this finite Chromium receiver. The initial pre-receiving bound includes hundredth-pixel platform-size flooring, 1/64px layout quantization and bounded f32 propagation scaled by full-run advance. The source history shows the copied single-x allowance was replaced before the initial product receiving. No candidate-specific tolerance inflation was found. |
| NCP-7 — design grammar | Addressed. `design-grammar.md` predates permanent registration. It compares cumulative fold versus piecewise selection and units-cancelled versus source-em algebra. The independent 3,200 prediction comparison is arithmetic evidence only; it is not counted as receiving or a kill. |
| NCP-8 — finite scope | Retained, explicit and not expanded by passing results. Sixteen histories, ten fixed widths, body1/h1, two source/two code fonts, real 400/700 normal/italic and depths 1/3. Other emphasis orderings, code-face swaps, native roots, sx, arbitrary schedules, partial evidence and paint/platform claims remain with their owners. |
| NCP-9 — missing required assets | Addressed. Twelve required descriptors are independently enumerated per history and each requires one exact source and anchor before product construction. Raw old/current empty-asset controls distinguish the legacy false typography violation from the repaired receiving Error. |
| NCP-10 — real face evidence | Addressed. Required anchors are unique, synthesis:none and resource-bound to supplied bytes. Browser byte hashes, loaded face descriptors and FontFaceSet membership are checked before observation. No synthetic oblique anchor is accepted as exact real italic. |
| NCP-11 — actual topology/reach | Addressed. Actual ancestor paths/source role and both-container ancestry are recorded and validated. Raw legacy omitted-inner-code control passes; repaired control throws receiving Error. Reach uses received paths/roles/styles/widths, not frame count alone. |
| NCP-12 — named-container distinction | Addressed. A fixed 321px differently named inner container is genuinely nested between the variable named outer container and targets. The valid unnamed-container production fault is rejected by the registered code-size law in a container history. A sibling container is no longer offered as the distinguishing witness. |

Empty-assets and omitted-code controls deliberately alter acquisition/fixture premises. They are **not production typography mutation kills**.

## NCP-13 — unnecessary CSS representation gate

**Claim challenged:** every correct received inline code sample must compute `font-size-adjust:none`.

**Authority:** the adopted laws constrain measured scale/outline identity/line height. The oracle's own opening prose explicitly says declaration presence, private names and serialization cannot decide its verdict; the user asked to preserve implementations that meet behavior.

**Smallest witness/design consequence:** a legal implementation can retain the same exact source, advance and authored line height while using an effective `font-size-adjust` representation with the same scale. The check currently rejects it before comparing advance. No rendering difference is required to trigger this rejection.

**Evidence status:** confirmed from canonical source at the `sample.adjust !== 'none'` condition; this is a source-level false-rejection risk, not a run that found a typography defect. Shaping fields are different: they are explicitly authored premises of this controlled width prediction.

**Repair:** remove only this literal verdict condition and keep `adjust` in diagnostics. Existing actual advance/line-height checks reject wrong scaling. Browser-support policy has its separate compatibility owner. Re-run the unchanged/candidate finite pair and selected registered source faults if the oracle source changes, and bind the updated source/results. No model, law, domain or tolerance change is needed.

## Receiving, consumers and faults actually supported

I read raw Vitest JSON and compared test names/statuses, not just exit summaries:

- Original final receiver: 38/38; projected candidate: 38/38, identical names/statuses and reach counts. Includes two 16-case enumerations, two reach checks, two calibrations and two determinism checks.
- Projected consumers: 245/245, comprising 227 recipe receiving and 18 source-token consumers.
- Rebuilt package: 35/35.
- The first probe was only 1 selected pass and 37 pending; it is not cited as a full campaign.

Each law's recorded reach includes 16 body/heading, cumulative-second, first-inclusive, return, italic, nesting and reduction histories; 8 per query axis, depth, code font and source order. Source/width/path receiving validation is required before those states count.

The selected before/after authored campaigns are `b29371d5612f` and `d63433f9a940`. Both have clean 4 selected baselines, 34 skipped and no nondeterministic routes. All three faults are registered law kills: remove dynamic custom properties; corrupt active code-capture ratio; ignore the container name. The first two kill through viewport/source-code-pro/forward/1; the third through container/source-code-pro/forward/1. They reject plausible wrong behavior at `responsive code sizing`, rather than setup failures.

Retained campaign `d172faea61bb` has a clean 2 selected baseline, 225 skipped and no nondeterministic routes. The same three source-family, face-correction and line-height faults previously killed in run `46822f04898f` remain registered kills through `native responsive relationships` using the real MUI all-source recipe history.

These reports are explicitly partial authored campaigns. They establish those six challenges, not a full automatic mutant inventory or closure of every pruner guard/native consumer combination.

## Original customization witnesses and open override issue

I independently rehashed all four saved mounted HTML documents, packet CSS and native CSS; extracted the actual style order; compared raw received samples, frames and line distances; and recounted 240 samples / 128 frames / 32 line readings. Before/candidate observations are equal for those fields, including the return. The retained samples/styles flags are true. Each run has 12 loaded exact-font receipts and no final product/acquisition/sensing/page/cleanup errors. Initial sandbox launch failures remain separate nonsemantic evidence.

Actual order is reset index0, packet index1, ten native Emotion sheets indices2–11. The class-only PaginationItem root still has only a class attribute, and still drops the caller data prop. The generated Emotion class hash changes as CSS changes; raw class-string equality is not claimed or required. Its four advances 50.828125/49.578125/53.28125/50.828125 agree with the independent exact body2/bold-italic prediction within about .0141px; frame height remains 32px.

The original marked `sx={{'& :is(em,i,.rt-Em)':{fontSize:'11px'}}}` witness still loses to managed styling in **both** arms, including packet-first order:

| Width | Actual em size | Actual advance | Raw 11px expected advance |
| --- | ---: | ---: | ---: |
|599|17.8648px|60.421875px|37.213px|
|600|16.8935px|58.96875px|38.401px|
|900|16.8935px|58.96875px|38.401px|
|599 return|17.8648px|60.421875px|37.213px|

This is preserved evidence of a reachable accepted override problem; equal before/after does not repair or dismiss it. General override closure remains open. Unwrapped sx remains 11px, but unwrapped managed-code samples select platform Courier/monospace because the marked ancestor scope is absent. Their large residuals cannot be described as exact-font normalization agreement. The raw metadata/platform mismatches remain visible. The marked controlled maximum width residual .0250393542px and line residual .00625px are diagnostics, not newly adopted tolerances or oracle passes.

## Size and routine verification

All eight `after-size` files were independently byte-hashed and compared with projection and prior ordered-ratio outputs. Only responsive MUI changes. Full responsive MUI is 1,989,472 raw, 1,946,253 minified, 89,929 gzip and 22,769 Brotli bytes, versus2,263,594/2,220,295/101,463/22,939 before. Native responsive SSR is 1,768,017 raw; scalar full MUI stays 973,923 raw. Compression metrics are read from the fixed benchmark's actual files/report and use raw CSS as the compression input.

Original denominators remain fixed: Radix 925,412, Base UI 479,056, shadcn 1,081,268, MUI 5,560,204 raw, stock native MUI 73,683. Current MUI's 2.7948× full raw reduction is far from 50×. No paint or layout inference is made from bytes.

`post-adopt-results.json` and actual logs support package build, demo build, project types, receiver types and targeted lint success. The compatibility command exits1 and its actual report contains **1,206 errors**; no portable-basics closure is credited. I independently hashed all 63 frozen study entries and found none changed.

## Checklist v1 disposition

| Requirement | Outcome |
| --- | --- |
| ORC-001 authority/limits | Authorities trace to approved code balance, apparent-size and responsive laws. Finite receiver limits are explicit. NCP-13 currently imposes one extra noncontract gate. |
| ORC-002 independent judgment | Direct-power outline/advance model imports trusted inputs and independent apparent-size algebra, not production classifiers or CSS. One observation independently reconstructed above. |
| ORC-003 responsibilities | Literate opening and distinguishable model/history/receiver/check/checkpoint. NCP-13 conflicts with the behavioral prose until removed. |
| ORC-004 grammar | Explicit 2×2×2×2 finite inputs and fixed path/width domain; axes have semantic witnesses; depth 2 / unknown font are nearby excluded finite-domain inputs. No earlier campaign is narrowed. This does not become an arbitrary-schedule claim. |
| ORC-005 real path/observation | Real Typography→MUI adapter→real native SSR→retained browser resize. Each phase's exact source, shaped advance and line distance is checked. |
| ORC-006 calibration/mutants | Both registered trace calibrations and six selected registered production faults distinguish wrong answers. Acquisition/fixture controls are classified separately. No full inventory claimed. |
| ORC-007 fixed/random | Not applicable to the new property as an important generated campaign: it is explicit bounded enumeration. Sixteen cases and direct test-name replay are preserved; no seed/budget workaround is added. |
| ORC-008 state minimality | No new hidden transition state. Model stores/predicts selected input recipe per width; cumulative/return cases distinguish the retained fields. |
| ORC-009 vocabulary | Source role, code face, physical size and line height map clearly. Input paths map to actual ancestor tags; no new product setting is inferred from receiving premises. |
| ORC-010 fidelity/cleanup | Browser helper ownership and nested cleanup preserve primary cause; source receipt/topology controls demonstrate errors remain receiving errors. Cleanup errors are not credited as law kills. |
| ORC-011 second formulation | Applied: ordered-patch fold and units-cancelled independent reconstruction challenge piecewise/source-em structure. Arithmetic comparison is correctly separated from receiving. |
| ORC-012 review record | NCP-1–12 plus NCP-13 and all checklist dispositions recorded, bound to actual source/artifact hashes. Parent must preserve this decisive external record in the versioned evidence archive. No general bug-class closure claimed. |
| ORC-013 boundary witnesses | 600 and 900 with ±1 neighbors, cumulative omitted-base patch and return; nested unrelated container rejects nearest-container rival. Scope remains finite. |
| ORC-014 receiving handoff | Exact supplied bytes and unique real-face anchors are received into real browser FontFaces with descriptor/digest/membership receipts; CSS text is hashed after assignment. No cross-OS/paint inference. |
| ORC-015 declared reach | Framework reports all finite declared states reached; repaired receiver validates actual widths/topology/roles rather than declaring them from count alone. |
| ORC-016 law-only files | Registered bounded oracle plus calibrations; no ordinary pinned test or parallel assertion route found in the added files. |

The appropriate completion claim after NCP-13 is repaired is a bounded observation-preserving native pruning refactor, with strengthened responsive-code receiving and measured size savings. The known override and compatibility work stays visibly open.

## Closure addendum — NCP-13 repaired

This addendum supersedes the remaining-gate condition in the original verdict and preserves that original finding and its evidence. I reviewed the repair and the new actual artifacts read-only; I did not execute production, tests, builds or browsers.

**Updated verdict: approve the bounded native custom-property pruning refactor and its final responsive-code oracle. No blocking finding remains in this slice.** The accepted explicit-override counterexample, compatibility errors, broader platform/native-root receiving and the 50× goal remain open as described above.

The canonical oracle diff removes exactly the two-part `style || adjust` expression's `sample.adjust !== 'none'` term. The family, weight and style checks remain, together with exact-byte receiving, authored shaping premises, measured full-run advance and authored line-height checks. The receiver still records `adjust`; it no longer determines a product-law verdict by itself. The law, model, history domain and tolerances are unchanged.

The positive adjacent-representation control is now an actual receiving witness. The scratch Vite transform changes only the three `font-size-adjust:none` sites in the temporary `code-styles.ts` projection to `from-font`. Its independently recomputed SHA-256 is `3c6a8d718667b719872e7f25c7b5fbd6659c80d1c50925e19fbac3e4fcc97b82`, matching the recorded run log. Canonical production has zero `from-font` sites and its source hash remains unchanged. This control is neither production adoption nor a browser-support policy change.

- `legacy-adjust.json` has one selected failed check and 37 skipped; the actual failure is an `OracleViolation` at `resized`, `Wrong exact code source 0/body-plain`. It is the old literal gate's false rejection, not a typography defect or production mutant kill.
- `current-adjust.json` passes all 38 checks, including actual advance and line-height comparisons over the full finite enumeration, reach, calibrations and determinism.
- `current-adjust-receipt.json` is the separate one-selected-pass / 37-skipped diagnostic receipt run. `allowed-adjust-actual.json` records actual computed values `0.486` and `0.496`, exact loaded/attached descriptors and font digests, packet/native CSS digests, and the original-size first sample: Source Code Pro 400 normal, `Agypqj` advance 55.515625px with computed adjust `0.486`. The field is demonstrably different while the geometric law passes.

Fresh final-law preservation evidence replaces the earlier pair as the decisive pair. `semantic-before.vitest.config.ts` projects only the frozen original pruner, whose logged SHA-256 is `f9c5cf44279a1fba66cd27fbba2d4465753528202cff31c3bc122cae690808ed`; it uses the current repaired oracle/model/receiver. `semantic-before.json` and canonical `semantic-after.json` each pass 38/38 with zero failed/pending tests. I independently compared all test names/statuses and both laws' recorded reach maps; they match. This closes the concern that the old and new producers were judged by different verdicts.

Selected registered fault campaign `06e721d3d355` has a clean four-selected baseline, 34 skipped and no nondeterministic routes. Dynamic-custom removal and code-capture corruption still fail the registered sizing law through the viewport history; dropping the container name still fails through the nested named-container history. All three are recorded as law kills, not errors or timeouts. Removal of the representation gate has not removed the relevant behavioral sensitivity. The final type/lint logs contain no diagnostics.

I verified every entry in `final-receiving-source-sha256.json` against current physical source. The repaired oracle SHA-256 is `a85b732fc9878c41db90a1579681e22823b697c6c166558bc34c27405c0209b7`. The model remains `add0a7800d5c1c23c13ae560bcde961c4ad50b9cbece94133fea5b80d0eb3da1`; receiver remains `d29c22a73c63adca48ccd012075545d21c9d28e32cfdd61b580dcef05bc4b2fc`. Among all source files bound by the original independent review, only the oracle file changed. The adopted pruner remains `35d3e972511251dcf9bc3d5327743664305aab0e51f4b82e3d42371e8b1bcfff`, and every producer source hash recorded by the canonical size benchmark still matches. The existing build/output-size evidence therefore remains bound to unchanged production; no new build or size claim is inferred from the control.

`final-independent-closure-checks.json` records refreshed source and decisive artifact hashes without overwriting the original review hash record. Checklist v1 changes are narrow: **ORC-001 and ORC-003 are now satisfied without the extra representation restriction; ORC-002/005/006/013/014 remain supported by the independent model, actual alternate-representation receiving and retained fault kills; ORC-012's external evidence is extended by this addendum and hash record.** All other dispositions above remain unchanged. The original NCP-13 is closed by removing the extra verdict, demonstrating the previous false rejection and retaining actual behavioral checks. This does not authorize replacing compatibility requirements with the modern CSS used in the temporary control.
