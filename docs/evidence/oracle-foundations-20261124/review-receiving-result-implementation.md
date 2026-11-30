# Completed-child result repair: independent oracle review

2026-11-24 · reviewer `/root/platform_runner_review` · installed oracle-review/checklist v1/glossary applied.

Scope: `receiving-result.ts`, its oracle/config/controlled child fixtures, authored fault list and actual portable CLI handoff. No source edits, broad campaigns or browser runs were performed by this reviewer. Scratch probes run actual source helpers/checkers against controlled files; they are not registered mutation kills.

## Verdict

The implementation fixes the original failure: it captures the original framework diagnostic before trying to read/parse results, retains the actual exit/signal, and certifies only clean complete evidence for the exact selected fault/source. The direct instrumented helper route correctly complements actual child-process/CLI receiving.

Three oracle enforcement/grammar gaps were found and repaired during review. Bounded final probes now reject all three distinguishing wrong designs and accept their valid controls. No additional functional defect was found in this bounded review. The corrected full fixed/random/determinism and authored-fault campaign was still active at the evidence checkpoint; no zero-gap or whole-platform claim is made here.

Initial and final source identities are in `review-receiving-result-source-sha256.json` and `review-receiving-result-final-source-sha256.json`. The helper itself remains SHA256 `ff7c1234fffd9e473c46a9ebf418aebc5116a3c14d95a6703efa8ca1fa427977`; the final inspected oracle is `de364c7cf60180356fdaeda4b0b6c90332f9e34bf87872e12257bdc822b94b7b`.

## Findings and dispositions

### C1 — Retained payload was observed but not checked — repaired

**Claim:** The completed receipt retains the baseline/fault evidence supporting its selected-law verdict.

**Authority:** `docs/cross-os-testing.md` recorded-premise/source policy and the portable selected-spacing receipt contract; ORC-005/006. A success receipt with an empty reported baseline contradicts its stated nonempty baseline premise.

**Smallest witness:** Mutate only `record.baseline = result.baseline` to assign `[]`. The helper still computes certification from `result.baseline`, so it returns passed-selected-spacing-law with an empty copied baseline. The initial driver records this changed baseline, but the initial check accepts it because it judged only status, exit and original text.

**Evidence:** `probe-receiving-result-review.cjs/.json` loads the actual helper and actual registered check with an in-memory source mutation and controlled valid files. The valid and wrong-copy receipts both pass the initial check. No repository source is mutated. Exact before-source copies are retained.

**Repair:** The independent model now reconstructs the retained baseline and selected/wrong/duplicate/surviving fault payload from child-plan inputs. Both direct and written nested receipts are checked, along with nested status and presence of the secondary malformed-result diagnostic. No incidental timestamp/path field becomes an expected value.

**Recheck:** `final-probe-receiving-result-review-v2.json` accepts the valid receipt and rejects the empty copied baseline at `completed child / completed child evidence`, reason `completed evidence payload changed`.

### C2 — Signal guard lacked a distinguishing constructed premise — repaired

**Claim:** A signalled helper envelope cannot certify clean receiving evidence.

**Authority:** The explicit clean-exit/signal contract; ORC-006/013 and the contradictory-collaborator witness obligation.

**Witness:** Every original signal history came from a real Node close event and therefore carried `{code:null,signal:'SIGTERM'}`. Removing only `!exit.signal` still failed on `code!==0`, so those histories could not judge the explicit signal guard. The authored ignore-signal mutation therefore needed a distinguishing helper-boundary witness, not an equivalence dismissal.

**Independent probe:** Clean0/null, nonzero3/null and signalled null/SIGTERM produce the same result with/without that guard. A controlled helper input `{code:0,signal:'SIGTERM'}` distinguishes them: original rejects, no-signal-guard mutation certifies. This combination is admitted by the helper's current `ReceivingExit` interface; it is not claimed as a real Node close event.

**Repair:** A constructed `readerConflict` axis supplies the contradictory envelope only to the in-process helper. The actual Node child/CLI keeps its actual close event. The model separately predicts helper and child envelopes/verdicts, preserving that distinction.

**Recheck:** Final actual-source probe accepts the valid contradictory-envelope rejection while rejecting the no-signal-guard mutation through the registered check's logic. Real clean CLI receipt remains independently expected to pass in that history. No new OS signal behavior was assumed.

### C3 — Structured incomplete envelopes were missing from the grammar — repaired for the declared shape domain

**Claim:** Absent/malformed required framework fields fail closed, preserving original diagnostics.

**Authority:** Complete-result prerequisite in the selected receiving contract; ORC-004/006/015.

**Witness:** The original packet enum generated valid, missing-file, truncated-JSON, internal-error and null packets. It never supplied an otherwise valid envelope with the required `provisional` field omitted. Removing its type guard falsely certified that file, yet no original history distinguished this wrong implementation.

**Evidence:** The direct source probe shows original helper failed/unverified with original text and a secondary result diagnostic; removing only the provisional type guard returns passed for the same missing-flag file.

**Repair:** A separate structured shape dimension adds constructed missing/null arrays/rows/fields, nonnumeric/fractional/negative counts, missing/string provisional, missing nondeterminism, and genuine empty result/baseline arrays. Original packet/flag/fault/exit/log histories, runs10, fixed seed20261124 and bases1 remain. Structurally valid empty arrays are kept distinct from malformed packets; they retain payload but cannot certify a nonempty selected result.

**Recheck:** The final probe constructs the new missing-provisional plan. The real helper's fail-closed receipt passes the corrected check; the removed-guard mutation is rejected. This is bounded declared-shape coverage, not arbitrary JSON/filesystem exhaustiveness or a full automatic parser mutation audit.

## Independently reconstructed observation

Before reading helper output, take a child that writes the exact selected fault/source as killed, a baseline with three passed and zero failed, empty nondeterminism, provisional=false, and exits0 without a signal. It must certify the selected spacing law and retain the supporting payload and any original diagnostic text. Change only the source to another file or only the id to another fault: the same clean exit and baseline must now remain failed/unverified. Change only results.json to be absent while leaving error.log intact: the original text and exit must remain visible, with failed/unverified status.

The pure model interprets supplied child-plan labels. The worker independently writes actual files from those labels. The actual CLI receives the worker's close event, invokes the reader and writes platform.json. The check compares direct instrumented-reader output and the written CLI receipt at the completed-child checkpoint. It never imports production's classifier or computes expected success from production output.

## Implementation and handoff inspection

- `error.log` is read before results.json. Missing diagnostic files are allowed; other diagnostic read failures return failed/unverified with a visible secondary diagnostic. Original text is retained on absent, truncated, null and malformed result paths.
- Required result arrays/boolean and row shapes are validated before reductions/maps. Baseline counts must be nonnegative integers. Structurally complete receipts preserve baseline and projected id/source/outcome fault records even if their verdict is negative.
- Certification requires clean code0/no signal, at least one positive passed count and no failed count, exactly one killed fault matching both selected id and selected source, provisional=false and no nondeterminism. Another killed source, duplicate fault, survivor, empty baseline or nonzero exit cannot certify the selection.
- The portable CLI passes its actual child close envelope and explicit selected id/source to the helper, merges the returned evidence, mirrors its verdict to the top-level receipt and exits1 for failed/unverified. The extraction does not reclassify a worker crash or missing result as a typography rejection.
- The Playwright acquisition collaborator is explicitly labeled controlled. It supplies only capability/acquisition premises, and the executable is Node for this oracle. The real Node worker writes files and exits/signals. No browser rendering, font layout or mutation transport is simulated or certified.
- The in-process reader route remains inside the instrumented graph, so helper mutations can be judged despite the separate CLI child not inheriting that instrumentation. The written CLI route receives the same law's real file/process handoff rather than a second expected-result implementation.

## Deterministic observation boundary

The first complete campaign passed38 behavioral/calibration checks but failed20 determinism checks because the whole platform receipt included allowed timestamps and unique scratch paths. The correction records actual result-law fields: status, exit/signal, original diagnostic, baseline/fault payload, secondary-diagnostic presence and a genuine helper error if any. Acquisition/time/path metadata remains in the actual receipt for its separate boundary, but is not forced to repeat across histories.

This projection is justified by the law's freedoms; it does not round/delete typography observations or weaken a promised result. C1 ensures the projected evidence payload is now actually judged. Parse-error messages can include unique paths; the law checks their meaningful presence rather than requiring identical scratch paths or exact exception prose.

The driver removes its temporary directory after observation in a finally block, and cleanup failures propagate. The claim is deliberately over completed children; timeout/process-tree cleanup and arbitrary permission failures are not certified.

## Calibration and evidence status

Existing calibrations distinguish lost original text and a falsely accepted different killed fault. Added calibrations exercise lost retained baseline/fault payload and lost malformed-result diagnostic. Constructed histories retain positive clean envelopes, so unconditional rejection cannot pass.

The eight authored source faults target selected-id, source, exit, signal, provisional, nondeterminism, baseline failures and original-diagnostic loss. Source inspection and bounded probes support their intended distinctions; the contradictory direct-reader witness specifically supplies the previously missing signal premise. Final registered outcomes remain separate campaign evidence, not inferred from these source probes.

Saved evidence read during review:

- `receiving-result-red/results.json`: genuine registered baseline violation on missing result/original diagnostic loss;1failed/57unselected, provisional. Its blocked mutations are not kills.
- `receiving-result-green.json`: initial38pass/20determinismfail result, retained as failed evidence.
- `receiving-result-final.json`:58/58pass after deterministic projection, before the three review corrections.
- `receiving-result-reviewed.json` and completed reviewed fault results were not yet available at the review checkpoint. The parent corrected campaign was active. This reviewer did not run a replacement broad/browser campaign.

`final-probe-receiving-result-review-v2.json` is the authoritative final bounded probe receipt. The earlier final probe's trailing missing-flag display accidentally reread the subsequently restored valid file; its v2 replacement captures the missing-flag receipts before restoring the file. The initial before-review JSON/source copies remain unchanged. The correctly captured distinguishing rechecks are retained in both, but only v2's full receipt should be used.

## Checklist disposition

- **ORC-001:** Same-law/source/selected-result authority and explicit result-only limits identified. No typography law or browser support threshold changed.
- **ORC-002:** Expected envelope semantics/payload derive from supplied plans; neither production's classifier nor its output supplies expectations.
- **ORC-003:** Law, model, histories, actual child/CLI driver, in-process helper route and completed-child check remain distinguishable. Prose/limits must stay synchronized with new shapes and helper-only contradiction.
- **ORC-004:** Original domains preserved, structured malformed-shape axis added, complete/empty/malformed outcomes distinguished. No validity filter narrows existing cases.
- **ORC-005:** Both instrumented reader and written CLI evidence are observed; C1 repairs observed-but-unchecked payloads.
- **ORC-006:** Three concrete wrong designs probed and rejected after oracle repair. Their bounded source probes are not registered kills. Final authored/automatic campaign outcomes remain required before mutation-certificate claims.
- **ORC-007:** Runs10, fixed seed20261124 and bases1 retained across fixed/random campaigns; no reviewer substitute budget.
- **ORC-008:** Helper-only contradiction and actual child envelope are distinct because a later verdict distinguishes them. File completeness and verdict success likewise remain separate.
- **ORC-009:** Reader versus actual child vocabulary is explicit; no fake acquisition is presented as a real browser.
- **ORC-010:** Original diagnostic captured first; malformed results fail closed without secondary errors replacing it. Temporary resource cleanup remains separate and visible.
- **ORC-011:** Actual Node child/CLI receipt and instrumented direct helper are distinct formulations of the same result law, with explicit differing envelope control.
- **ORC-012:** Before/after probes, source copies/hashes, findings and pending campaign limits retained. No all-parser, gap-free or whole-platform closure claim.
- **ORC-013:** Exact id/source neighbors, empty versus positive baseline, contradictory helper signal and missing required flag distinguish the certification predicates.
- **ORC-014:** Browser acquisition is controlled and labeled; real child/files supply result premises. Browser behavior and external mutation transport remain unresolved here.
- **ORC-015:** Original states retained; malformed shapes and contradictory helper signal are now constructed instead of depending on chance or impossible real close events.
- **ORC-016:** Reviewer probes live in scratch; no ordinary test was inserted into an oracle source. Authored tests remain one reusable oracle with generated/constructed histories and calibrations.
