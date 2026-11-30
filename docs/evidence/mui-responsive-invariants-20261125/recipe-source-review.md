# Recipe source-evidence receiving review

The extension targets the right boundary: real font assets stay available while compiler evidence changes independently, and the same SSR stylesheet must select source roles correctly across viewport/container changes. It preserves the existing finite recipe histories and laws and adds useful A→B→A source/weight observations. No new product law or CSS-representation requirement is needed.

I found four oracle issues to address or explicitly resolve before treating this extension as complete receiving coverage: direct computed-font-size expectations constrain normalization representation; aggregate public normalization status is not observed; acquisition failures are reported as product violations; and actual upright style is not observed. These are source-derived findings, not demonstrated production failures. The canonical MUI optimizer has not been adopted, and this review supplies no production RED or mutation kill.

I reread the installed `oracles-review` skill, checklist v1 and glossary. I inspected the canonical recipe oracle, font fixture inputs, independent appearance model, neighboring normalization promises, saved before/selected/full results and the plan. I ran no browser, tests, mutation suite or installation and made no canonical edits.

## Evidence and preserved boundary

The diff appends12 histories: six evidence regimes × viewport/container, all on MUI. Every original96 enumerated history remains in place, including both paragraph modes, native margins, profiles and mode switches. The new source histories use gap mode, omitted explicit margins and the compact profile. Widths remain599/600/601/899/900/901/599. The fixed Work Sans/Source Serif400/700 assets are supplied independently of the selected metadata subset. `code-font-inputs.ts` only adds the two complete fixture runs, `Quiet letters` and `Heading`, to its existing outline/advance measurement corpus.

The saved unchanged-production evidence reports:

| Artifact | Result | Meaning |
| --- | --- | --- |
| `before-recipes.json` |198/198|Original recipe boundary passes. |
| `before-native.json` |1185/1185|Selected native/responsive neighbors pass. |
| `before-source-recipes-selected.json` |24 acquisition failures|Harness attempted unrelated local Segoe font aliases; not product RED or kills. |
| `before-source-recipes-provider-fixed.json` |24 selected passes,198 unselected|Restricting explicit load promises to the controlled source families fixes the provider setup. |
| `before-recipes-extended.json` |225/225|Full extended recipe boundary and all five current checker calibrations pass on unchanged production. |

The canonical MUI file matches its retained before-source hash. The passing extended run does not demonstrate that a candidate pruner preserves the law; it is an appropriate pre-change receiving baseline.

## Independent reconstruction

Take the legal `regular`-evidence viewport history. At599px, the body requests Work Sans400 at reference16px, while the heading requests Source Serif700 at reference32px. Work Sans400 has supplied evidence; Source Serif700 does not. At600px, the body switches to Source Serif700 at reference18px and the heading to Work Sans400 at reference36px. At900px, the families/weights return to their initial roles while the cumulative base remains18px and h1 reference size becomes27px. Returning to599px restores the original reference16/32px roles.

At those phases, body line heights remain24/27/27/24px and heading line heights35.2/39.6/29.7/35.2px. Profile protection and block spacing remain functions of reference geometry, not physical source scaling. Evidence readiness/provenance follows only the exact supplied face. The independent direct-powers appearance model predicts the normalized scale of supplied faces; absence does not become evidence merely because the real asset is loaded.

The production driver constructs the real public theme and adapter, server-renders actual MUI/Emotion consumers, then measures every width with application JavaScript disabled. Public `theme.atWidth(width).normalizationStatus` supplies status observations; it does not supply the model's expectations. Native tracking/kerning is legitimate observed host context for an independent glyph-run calculation, provided the normalization magnitude is independently anchored as discussed below.

## Findings

### 1. Judge normalized glyph output rather than pinning CSS font-size

**Claim challenged:** known source receiving proves the adopted appearance relationship while allowing implementations to optimize CSS freely.

**Authority:** the adopted apparent-size score, the existing normalization-premise oracle's explicit distinction between authored/reference size and physical CSS representation, and the user's instruction to constrain behavior rather than CSS form (ORC-002/005/011).

The new model stores `appearancePhysical(reference, exactFace)` as `body`/`heading` and the check compares those numbers directly with `getComputedStyle(...).fontSize`. Later, the independent source-advance expectation is multiplied by that *observed* font size. A correct alternate implementation could retain reference CSS font-size and apply a matching `font-size-adjust` correction. Its glyphs would have the required appearance, but this property would reject its computed font-size and its source-run calculation would use the wrong effective em.

For supplied faces, use the independently predicted appearance magnitude as the basis of the expected glyph-run advance, with observed native tracking/kerning applied as context. Compare that prediction with actual browser text geometry. Keep nominal computed font-size as a diagnostic or finite-positive fact unless it is itself a separately adopted API guarantee. For missing faces, retain the existing finite-positive fallback promise and use an observation/projection appropriate to that allowed set; do not invent exact normalization in the absence of compiler evidence.

This is a concrete allowed-design counterexample derived from source, not a run. It is especially relevant because this extension will become an optimization gate. The unchanged production's passing computed-size checks do not establish authority for one representation.

There is a documentation tension worth keeping separate: `docs/apparent-size-law.md` says missing evidence retains physical CSS sizing, while the executable premise and identity oracles explicitly allow a finite normalization heuristic and do not promise exact missing-evidence sizing. This extension follows the latter finite-output boundary. Reconcile the descriptive documentation; do not silently add an exact fallback-size law to fix the tension.

### 2. Check aggregate public role status, not only face entries

**Claim challenged:** missing evidence remains visibly unverified through the public responsive status boundary.

**Authority:** exact evidence/readiness decisions cited by this extension and `Typography.normalizationStatus` (ORC-005).

The model/check compares role, family and `faces`, including each face's status/resource. It never compares the public role's aggregate `status`. A result can report `status:'ready'` while its face entries correctly contain missing/unverified evidence and still pass this receiver.

Add the independently derived role status (`ready` only when all requested face entries are ready) to the model and comparison at every phase. A corrupted aggregate status in a `none` or `regular` history is the smallest proposed checker witness. This strengthens an adopted promise and requires no new law.

### 3. Keep acquisition/cleanup failures out of product-law kills

**Claim challenged:** a recorded layout violation distinguishes a broken product relationship.

**Authority:** ORC-006/010 and the review skill's rule that setup failures/timeouts are not kills.

`receive()` catches compilation, page/font acquisition and cleanup errors into one string array. The check converts any such error or incomplete phase list into `violation('layout', 'acquisition:...')`. The retained initial24 network failures show the concrete consequence: the framework output says the native-responsive law failed at layout, although the parent correctly classified the run as setup failure in its narrative.

Represent/throw acquisition and cleanup failures separately from a completed product observation, preserving original causes and partial diagnostics. Keep expected malformed product outputs as genuine product boundary checks. The intended distinction is already used elsewhere in the repository; the new controlled-font provider makes it material here. The corrected225-pass run does not repair this future failure-classification path.

### 4. Observe the requested upright style

**Claim challenged:** the actual source face selected in these histories is the requested family/weight/normal-style face.

**Authority:** exact family/weight/style identity and selected-source-role promises (ORC-005/014).

The source-role check observes family and weight, while loaded-provider evidence includes normal style. It does not record the target's computed font style. A wrongly inherited or synthesized italic can keep the same advances as upright text, especially when the browser synthesizes oblique from the loaded normal asset. The width and loaded-face-presence checks need not distinguish that result.

Record/check the actual role's normal style for these upright histories. A received italic-style corruption with unchanged widths is the smallest proposed calibration. This observes a browser result and does not assert CSS selector/declaration form.

## Other model and boundary observations

- Loading the four known resources before resizes is appropriate. It separates the browser's available font catalog from the compiler's evidence catalog and prevents font-load transitions from masquerading as responsive normalization changes.
- The independent `fontkit` run coefficients and direct-powers appearance model do not import the production normalizer. Sharing trusted font inputs and the evidence-subset constructor is acceptable; they construct input premises rather than reproduce production selection.
- Taking native tracking/kerning as observed context does not assert that typography.js owns every host font feature. It conditions the advance projection on the real host settings. The current domain remains two short ASCII samples, upright400/700, the controlled asset set and these host defaults; it is not arbitrary shaping coverage.
- The new cases do not combine measured/partial source evidence with indent mode, explicit margins, the extended profile, neighboring scopes, emphasis descendants or other hosts. Existing original/neighboring oracles cover many corresponding relationships, but this receiving extension alone does not close their cross-products. Keep claims finite and identify a missing history/observation if a future defect demonstrates one.
- The three new calibrations correctly corrupt received observations, not raw CSS after rendering. They verify family selection, a gross known-face sizing error and face-level false provenance. They do not exercise aggregate status or actual upright style, and the known-size corruption currently exercises the representation-dependent numeric check from finding1.

## Checklist v1 disposition

| Requirement | Outcome |
| --- | --- |
| ORC-001 | Existing law/authority supports source receiving; no new product law required. Reconcile the descriptive missing-sizing sentence without changing the adopted allowed set. |
| ORC-002 | Input/source algebra is independent. Finding1 identifies a representation-dependent expected projection and observed-size conditioning that needs repair. |
| ORC-003 | Opening prose explains the added metadata regimes and source premise. Keep it aligned with the final glyph/provenance observations. |
| ORC-004 | Original96 histories preserved;12 finite source histories appended. New combinations/limits are explicit; no quiet filter or lowered budget observed. |
| ORC-005 | Real public SSR/native path and per-width observations are present. Findings1,2,4 concern what those observations actually judge. |
| ORC-006 | Five checker calibrations pass in225-result run. No production mutation or defect closure is claimed here. Finding3 concerns failure classification. |
| ORC-007 | This extension is bounded enumeration, not a generated arbitrary-domain campaign; fixed/random generation is not newly introduced. Existing generated native neighbors remain separate. |
| ORC-008 | Source/evidence regimes are distinguishable input premises; no new semantic lifecycle state machine was added. A→B→A observations at every resize are useful. |
| ORC-009 | `body`/`heading` metadata labels mean original-family subsets, not roles that remain fixed across swaps. That distinction is visible in code; state it in the prose if names are exposed in reports. |
| ORC-010 | Per-page cleanup is retained, but acquisition/product/cleanup failure separation needs finding3's repair. |
| ORC-011 | Real glyph advances are a meaningful second formulation, provided they use independent normalization magnitude for known evidence. |
| ORC-012 | This bounded source review records hashes and saved result status; it does not establish pruner correctness or full gap closure. |
| ORC-013 |599/600/601 and899/900/901 plus return preserve inclusive responsive boundaries and return observations. Six source-evidence regimes distinguish important source-premise cases. |
| ORC-014 | Real loaded assets and independently supplied metadata are explicitly separated. Presence of loaded faces alone does not certify the actual normal style; finding4 applies. |
| ORC-015 | New finite evidence states are reached by appended enumerated histories. Full225 result passes the framework's declared-reach checks. |
| ORC-016 | Cases and calibrations use the same oracle laws/check; no ordinary example tests were introduced. |

## Reviewed hashes

| File | SHA256 |
| --- | --- |
| `oracles/recipe-receiving.oracle.test.tsx` | `c873bf58b0f82654227f7c26147b13c2e64f4923b4980fb25b3a3b8a35911149` |
| `oracles/code-font-inputs.ts` | `a4637c3e83e61b542e3645b7a33fcb7138352cb733de391b669ce9f93d10cbc2` |
| `src/typography/mui.ts` | `b11727b150444f335f4e34548ab1b3f5d1ae530afa71263511795cb7c66480d7` |

Strengthen the observations/projection and failure fidelity under the existing laws, then retain this extended unchanged-production run as the baseline for any production candidate. No CSS-shape assertions are needed to address the findings.
