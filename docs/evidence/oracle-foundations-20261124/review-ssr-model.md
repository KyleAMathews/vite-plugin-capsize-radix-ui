# SSR reference repair: independent oracle review

2026-11-24 · reviewer `/root/platform_runner_review` · installed `oracles-review` skill, checklist v1 and glossary read in full.

Scope: explicit provider migration across integration plan/compiler/browser driver/model/fixture, six shared integration laws, controls/composition/typed consumers, common adapter spacing declarations, and facade law prose. No application source was edited by this reviewer. No broad or browser campaign was run. Only report/scratch probes and source/evidence reads were performed.

## Verdict

The three provider modes implement the already-adopted SSR distinction correctly: omission uses bundled Inter, complete custom evidence retains its supplied exact values, and explicit incomplete custom evidence remains unverified. No new user approval or production change is needed.

Four concrete enforcement/reach defects were found during this review. The author repaired all four; bounded actual-source/checker rechecks now reject each original wrong observation while accepting the corresponding valid control. No additional defect was found in this bounded review. Full final browser/campaign and calibration evidence remains the parent's receiving work; earlier campaigns must be tied to their earlier source hashes.

Final inspected source hashes are in `review-ssr-model-source-sha256.json`. Every application file under `src` matches the prior clean v2 transport snapshot; this slice changes oracle/harness enforcement, not shipped typography behavior.

## Findings, kept losslessly

### R1 — Status projection hid CSS returned with an unverified adapter packet — repaired

**Claim:** Explicit incomplete custom references emit no resolved core/adapter CSS, observed at the rendered checkpoint.

**Authority:** Kyle Mathews (`KyleAMathews`),2026-11-23 deterministic SSR/custom-snapshot distinction; `docs/typography-engine.md` custom incomplete behavior; the new integration readiness/CSS checks; ORC-005/006.

**Witness:** `integration-fixture.tsx` originally assigned adapter `cssBytes = status === 'ready' ? css.length : 0`. Both real adapter receipts could contain nonempty CSS while unverified, yet the observer would always report0. The declaration harness similarly omitted MUI's returned CSS whenever status was unverified.

**Independent probe:** `probe-ssr-hidden-css.cjs` extracts the actual fixture `compiled` initializer and the real registered readiness check from retained source, then supplies otherwise valid unverified packets containing31 CSS bytes. The fixture records0 and the unchanged checker passes. Exposing31 bytes makes that same checker reject at `rendered`, law `updates and readiness`. This is a direct checker/observer counterexample, not a browser campaign or registered production-mutant kill.

**Repair:** The fixture now records actual returned string CSS bytes independently of status, and preserves returned missing-size fields. The common declaration driver preserves a returned MUI CSS field independently of status. `final-hidden-css-and-metadata.json` shows actual observation31 and a law rejection; the valid empty-CSS incomplete control passes.

**Lasting improvement:** Preserve raw public facts first; let the check apply status-dependent obligations. A status-derived observation cannot enforce consistency between that status and the fact it conceals.

### R2 — Controls lost guaranteed measured-custom normal reach — repaired

**Claim:** Preserve all old constructed receiving domains, adding bundled/default normal without weakening measured normal coverage.

**Authority:** Adopted existing native-control receiving laws; the design card's preservation relation; ORC-004/015.

**Witness:** Controls' `witness(h)` originally inherited the new `referenceMode`. With a legal base history whose mode is `default`, the old `normal leading controls` constructed history became bundled default. Both paths counted only `normal`, so the old measured-custom premise could rely on random chance even though its constructed history name remained.

**Independent probe:** `probe-control-reference-reach.cjs/.json` executes the exact extracted witness and constructed builder: input default→constructed default, normal=true, measured-custom=false. Exact before-source is retained.

**Repair:** Controls' witness now pins `custom-complete`, and a separate `custom-normal` declared state is constructed/reached alongside `default-normal`. `final-control-reference-reach.json` shows the same default base input now constructs measured-custom normal. All old numeric/font/profile/weight/update axes remain.

### R3 — Missing new reference metadata crashed the check — repaired

**Claim:** Missing/incomplete reference metadata is rejected by its law without replacing the intended comparison with a TypeError.

**Authority:** Structured incomplete custom evidence and failure fidelity; ORC-005/006/010.

**Witness/probe:** Remove `referenceEvidence.missingSizes` from an otherwise valid explicit-incomplete trace. The initial actual check dereferenced `.length` and threw TypeError. `probe-ssr-missing-metadata.cjs/.json` retains the failure and source hashes.

**Repair/recheck:** Shape/array guards now precede dereference. `final-hidden-css-and-metadata.json` reports the intended `rendered / updates and readiness` violation, with no exception. Its valid incomplete control passes. A nearby wrong size shifted by5e-8 is also rejected against the exact request identity.

The revised driver separates required public size requests from the independent mathematical scale estimate. The check first validates the required scale numerically under the preserved bound, then compares returned missing keys and measured requests exactly to the actual requested keys. It does not turn near numerical agreement into measurement-key identity.

### R4 — Radix spacing declaration check ignored ready-state metadata — repaired

**Claim:** Default normal compiles ready without missing sizes; numeric leading likewise does not wait for custom evidence.

**Authority:** Existing November23 SSR adoption, also cited by the declaration property; ORC-005/006.

**Witness/probe:** The original ready branch accepted correct spacing declarations with observed `status:'unverified',missingSizes:[16]`. `probe-spacing-readiness.cjs/.json` calls the actual declaration check: both correct and contradicted readiness passed.

**Repair/recheck:** Ready output now requires ready status and an empty missing-size array; a calibration preserves this distinction. `final-spacing-readiness.json` accepts the ready control and rejects the contradictory status through `compiled / native spacing`. No token ratios or tolerances changed.

## Independent reconstruction of the adopted law

Before looking at emitted values, the adopted Inter facts predict a16px default-normal line as `16 × (1984 + 494) / 2048 = 19.359375px`. It must compile ready with no provider measurement. A complete custom table containing16px→20px must instead use20px. An explicit empty custom table must report the nine required sizes, emit no CSS and never silently fill from the bundled default. Numeric1.25 remains20px even with an empty custom table.

`reference-provider-model.ts` independently encodes that distinction using the pinned2478/2048 constant and exact supplied-key lookup; it imports only a harness type. Production still resolves pinned external Inter metrics or the supplied public snapshot. The expectation does not read emitted CSS, adapter tokens or the production resolver.

Actual receiving path remains `renderIntegration`→instrumented `compileIntegration`→real adapter factories→plain packets→the actual component mount→`rendered` observation→the selected law check. Default/incomplete paths carry no measured table; custom-complete uses separately measured unmodified Inter. The model and every direct native role leading lookup now use the provider interpretation, rather than assuming every normal mode has a browser table.

## Grammar, typed consumers and preservation

The old `missing:boolean` conflated omitted provider and incomplete supplied evidence. The replacement is explicit `ReferenceMode = default | custom-complete | custom-incomplete`, independent of numeric/normal authored leading.

- Main integration keeps `normal ready` as measured custom, retains `normal missing` as explicitly empty custom, and adds constructed bundled-default normal and numeric-incomplete cases.
- Controls preserve numeric and measured-custom normal, add guaranteed bundled normal, and retain all native control sizes/weights/font/profile/style-order/update cases. Incomplete control receiving is not newly claimed; shared readiness is covered by the main/declaration boundaries.
- Composition remains its prior numeric-leading grammar; the migrated provider literal does not narrow that domain.
- Resource receivers and nested native fixture literals carry explicit complete-provider mode where their prior premise was numeric/ready.
- `IntegrationCompilerPlan` retains native body-weight widening. No legacy `missing` access remains in this shared plan/compiler/browser path; unrelated headless plan flags are distinct types.
- Common declarations cover default, custom complete and explicit empty custom across their existing contexts/three compile phases. The broader facade retains partial-table exact completeness; this integration grammar's incomplete table is deliberately empty, not arbitrary partial evidence.

`review-ssr-domain-budget-comparison.json` compares the current AST with the prior clean v2 snapshot: all common arbitrary fields are unchanged; only `missing` is replaced by `referenceMode`. No old literal state is removed. Runs/fixed seeds/bases remain:

| Boundary | Runs | Fixed seed | Bases |
| --- | ---: | ---: | ---: |
| Main integration |25 |20261121 |1 |
| Controls |25 |20261122 |1 |
| Composition |8 |20261121 |1 |
| Common adapter declarations |100 |20261123 |1 |
| Radix declarations |100 |20261121 |1 |

The saved `reference-design.md` identifies the trigger, preservation relation, semantic contribution of each mode and adjacent representations before the repair. The new `bodyLineHeight` model term also removes its former collision with body-size rhythm. The stale facade opening example now describes ready bundled-normal SSR behavior.

## Cache, checkpoints and provenance

Each phase records mode, required size requests, actual measurement requests/marker, supplied raw reference table, core status/missing keys/CSS size, and each main adapter's status/missing keys/CSS size. Explicit-incomplete checks run before the ready component branch; ready checks require consistent core and adapter readiness and empty missing metadata. Default and numeric-incomplete reject any measurement/table premise.

The reference cache key remains the exact request array under one fixed browser/font-loading context. Full prepared history cache keys include the plan's provider mode, requests, supplied table, provider provenance, compiled CSS/native packets, viewport/settings and update order. A default history therefore cannot reuse a custom table's cached receiving result merely because some final CSS values coincide. Factories still compile before the full-history cache lookup, and phase observations remain present on cache hits. Existing per-history isolation/cleanup remains.

No cross-browser equality is inferred from exact-trace determinism. A cached marker is a retained provider premise; it does not establish a new real measurement on every repeated history. Actual paint and font loading remain separate laws.

## Calibration and evidence status

Source inspection confirms default/numeric-incomplete false-wait calibrations, incomplete false-certification, missing/nearby/CSS metadata corruptions, the custom-table-ignored declaration corruption, and the pre-existing role/spacing/profile/context/update calibrations remain. These wrong answers reach the intended check; current bounded probes directly recheck R1–R4.

Saved parent evidence read during review:

- `ssr-premise-red`: one selected unchanged stale-fixture baseline fails; retained spacing mutant is blocked, not credited as killed. This is the old premise defect.
- `ssr-premise-green`: three selected provider histories pass and the retained spacing fault is killed; nonprovisional, no recorded nondeterminism. This is selected evidence, not a whole-source mutation audit.
- Initial `ssr-declaration-results.json`:160/160 pass, including121 common-adapter and39 deterministic-SSR checks. These results predate the review corrections and must retain their source binding.
- `ssr-browser-results.json` was not yet available at the review checkpoint. The parent full campaign was active on its pre-review snapshot. Final focused/full registered verification is not supplied by this reviewer.

No setup failure, check crash, unavailable result file or still-running campaign is counted as a law kill. No gap-free ownership audit or all-platform certificate is claimed.

## Checklist disposition

- **ORC-001:** November23 SSR/custom snapshot authority applies; no new behavior approval inferred from output.
- **ORC-002:** Independent pinned metric arithmetic and exact provider-input lookup; no production semantic helper imported into the model.
- **ORC-003:** Responsibilities/prose follow explicit provider modes; R1/R3 exposed observation/check shortcomings and were repaired together.
- **ORC-004:** Old grammar reconstructed, axes/bounds/budgets compared, mode split contributes distinct observations. Positive finite base/ratio domains continue to reject nonpositive/nonfinite scale premises; no filter/narrowing added.
- **ORC-005:** Actual compiler/factory/component path retained; raw CSS/metadata now recorded before judgment; all role line-height lookups migrated.
- **ORC-006:** Four concrete wrong answers directly demonstrated, then rejected by actual-source rechecks. Registered calibration/full receiving results remain separately required evidence; direct probes are not mislabeled registered kills.
- **ORC-007:** Fixed/random budgets/seeds retained in each generated property. No reviewer campaign substituted for those runs.
- **ORC-008:** Three provider states are distinguishable by default readiness/value, custom value or explicit missing keys. No product lifecycle state merged.
- **ORC-009:** Provider mode maps optional/supplied custom evidence; bodyLineHeight no longer masquerades as spacing rhythm.
- **ORC-010:** New metadata failures report a law instead of TypeError; existing browser isolation and cleanup kept. No exception/setup outcome credited as a semantic failure.
- **ORC-011:** Contract arithmetic, controlled custom-table declarations and separately measured real-browser receiving are distinct formulations; their limits remain explicit.
- **ORC-012:** Lossless original findings, before-source copies, direct rechecks, hashes, domain comparison and pending evidence retained here. No broad closure claim.
- **ORC-013:** Default versus explicit empty, numeric versus normal empty, complete custom versus pinned default, nearby exact-key corruption and visible versus masked CSS distinguish the relevant conditional rules.
- **ORC-014:** Only custom-complete asks the raw Inter provider; receiving provenance stays visible. Default SSR has no measurement prerequisite. Full browser/OS receiving remains bounded by archived results.
- **ORC-015:** Main/default/incomplete states are constructed; controls' custom-normal guarantee was restored instead of left to chance.
- **ORC-016:** No ordinary test was inserted into an oracle file by this reviewer; probes live only in scratch. The authored oracle changes remain reusable properties/calibrations.

## Evidence handling note

During bounded rechecks, scratch output paths initially reused three initial JSON filenames. Exact pre-repair source copies were preserved. The initial JSON was immediately restored by deterministic replay of those same retained source bytes, while current-source outcomes were saved separately under `final-*`. `probe-evidence-replay-note.md` records this. No repository source or campaign was affected; no original failure information was lost.

## Addendum — bounded cache-key retention review

The subsequent broad browser run aborted twice with explicit V8 out-of-memory diagnostics near the worker heap limit (`ssr-browser.log`, fatal messages at 338 and 524). These are harness/runtime failures. They are not a rejected typography law, a mutant kill or evidence that a rendered measurement violated its model.

The author replaced the retained Map key `JSON.stringify(prepared)` with `createHash('sha256').update(JSON.stringify(prepared)).digest('hex')`. Bounded independent inspection found no input projection, cache-scope change, truncation or new branch. Removing exactly the added crypto import/comment/key expression reconstructs the prior reviewed driver hash byte-for-byte:

- Prior reviewed driver: `afc639598d7b7cd9f32dc9c64f094f10e8d13e9e480475be3655e617c48df5e4`.
- Revised driver: `2d61eae60d756e9a3c1afcaa2ea8a7ff8ae4e4a27abb553b822df8fad08da1ca`.

The rest of the preparation, cache lookup/set, observed result packet, full-history identity fields and cleanup is unchanged. One key variable is used for lookup and insertion. Mode, exact supplied table, required and measured requests, provenance, compiled CSS/native options, authored settings, viewport and phase/update order all remain within the serialized input. Identical packets still produce identical keys. Cache clear still runs at suite cleanup.

`probe-cache-digest.cjs/.json` evaluates the actual source initializer against a bounded representative plain packet. Its former key holds 1,303,486 serialized characters (1,352,638 UTF8 bytes); the replacement key holds 64 characters/bytes. An identical structured clone has the same digest. Eleven distinct changes—provider mode, table value, measurement provenance, required size, measured request, viewport, font, margin, final CSS character, native option and phase/order—each change both the prior serialization and the new digest. The last-CSS-character witness specifically rejects a truncated or metadata-only digest design. This is direct bounded probe evidence, not a registered oracle mutation campaign.

The change removes large serialized strings from retained Map keys. `JSON.stringify(prepared)` is still allocated transiently, and result values, reference tables and Map entries still consume memory. The review therefore supports the stated retention improvement and unchanged input boundary; it does not establish a universal heap bound or claim that the full campaign now completes. Successful unchanged full-campaign reruns must supply that receiving evidence.

A deterministic follow-up packet-size receipt, if needed, should record for a fixed existing history its complete serialized character/byte count, digest width, number of unique cache entries and aggregate retained key characters, alongside unchanged result observations. It should include a repeated identical history and a late CSS/native-option change. That receipt can explain the retention reduction without altering grammar, measurement outputs, seeds or run budgets. No extra broad/browser run was performed by this reviewer.

`review-cache-key-source-sha256.json` binds this addendum to the revised driver; it supersedes only that driver's entry in the earlier source hash record. No additional defect was found in this bounded cache change.
