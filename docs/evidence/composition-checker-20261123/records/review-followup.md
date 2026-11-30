# Reference composition review follow-up

2026-11-23. Independent follow-up to `review-checker.md`; original report, probes and hashes are preserved. Reviewed initial stable oracle SHA256 `db8e4bd157bdfbc197c86cf32ae2f7e2bd5db2a06fa3182a36be2d105a7a8e1b`, then final comment/calibration update SHA256 `9341920d9a239a92aa2b1681c3673a8693746e191b2bf823095a914f2e67973f`. No production, oracle, driver, font or study edits by this reviewer. No browser or duplicate campaign run. The installed oracle-review/checklist/glossary remain the governing review instructions.

## Verdict

**C-R1 and C-R2 are repaired within the focused checker/reach boundary.** The model's single `blockLines` list now independently predicts each top-level subtree's marker count and supplies both total count and array partitioning. The check binds each partition's first/last marker to separately read block first/last. `deep-tree` now means a longest path with at least16 wrappers, rather than serialized width. No new layout law, numeric tolerance, generated input restriction, smaller campaign budget or product behavior was introduced.

The first patch briefly retained the old model keys while the check read `blockLines`. Independent source review caught that mismatch; the parent preserved the resulting failed `checker-final` run and corrected it. Current direct controls and the fresh registered campaign pass. This intermediate runtime failure is not a product defect RED or a mutation kill.

## Independent recheck

`review-followup-probe.cjs` loads the actual stable grammar/model/check with the same explicit capture boundary as the original review. It uses independent iterative leaf expansion and wrapper-depth traversal. Typography and browser-driver imports are stubbed because no driver is invoked. Synthetic layout data tests checker judgment only; it is not browser receiving evidence.

Recorded results in `review-followup-probe.json`, repeated unchanged at final source identity in `review-followup-probe-final.json`:

- **146/146 positive/count histories** pass and match independently derived per-block lists: all46 actual constructions plus100 generated histories at seed20261123. Fixed nested counts remain `[2,10,4,2]`; ordinary shapes `[2,2]`; arbitrary trees count each root subtree independently.
- **730/730 consistency negatives** fail through `reference composition` at `layout`, with zero runtime failures. Across every tested history/shape, both receivers' correct-length arrays filled with zeros reject; first or last array endpoint displaced by.001px rejects for managed and control receivers. This includes single-line leaves and nested/tree segment boundaries; the exact segment relation does not borrow the looser browser-comparison tolerance.
- **76/76 original dense negative controls** still reject through the law, with zero runtime failures: incomplete/extra arrays, nonfinite/missing/null height, baseline and block geometry.
- **5/5 nearby valid rounding observations** remain accepted: control marker arrays and their corresponding block endpoints moved consistently by−1,−.01,0,.01,1px. The original managed/control comparison tolerance remains intact.
- A **fully consistent managed+8px displacement**, moving both global marker arrays and block first/last together, gets past the completeness relation and fails the existing baseline comparison: `baseline 0:47.8203125 vs reference39.8203125`. The new guard therefore has not replaced or hidden that comparison's sensitivity. The older arrays-only displacement calibration initially failed the earlier consistency guard. The final source update moves its block endpoints too; it now independently rejects at the same baseline-comparison message in the direct recheck, preserving distinct comparison calibration.
- All **6 actual calibration corruptions** reject through `reference composition` at `layout`.
- The original **wide shallow counterexample**,2 wrapper levels/1939 serialized characters, remains legal under the actual arbitrary and no longer reports `deep-tree`.
- Independent reach controls at depths0,1,2,4,15 report false; depths16,17,20 report true. Every history is accepted by the actual arbitrary's `canShrinkWithoutContext`. This checks equality at the16-wrapper boundary and distinguishes the former size proxy.
- **46/46 required constructions** still enter all their named states. The existing depth16 witness remains genuinely deep.

Exact endpoint equality is sound at this observation boundary: the driver reads the same element coordinates relative to the same root rectangle synchronously for the global marker array and per-block first/last. The new relation does not compare independently hinted fonts with exact equality. The independently measured raw control still receives the original rounding allowance when compared with managed text.

## Registered evidence reviewed

- `consistency-red`, run5590a92435f5: the newly registered `equal zero baselines` calibration failed unchanged checker judgment (1 of149 reference tests); spacing-budget22 passed. This is the expected checker RED, with unchanged product behavior.
- `checker-final`, run1836ca448fd1:100/149 reference tests failed with missing `m.blockLines.reduce`;4 selected mutants blocked. The intermediate edit is preserved as failed checker/runtime work. Its partial kills are not used to certify the repair.
- **`checker-final2`, run1bf35a1fb88b:** reference149 and spacing-budget22 pass; **19/19 automatic selected helper mutants rejected by a law**,0 production crashes,0 gaps. This is the fresh registered GREEN after correcting the model.

The last source update adds comments and changes the existing displacement calibration to keep block endpoints consistent. Its direct checker result was rerun here and rejects at the intended baseline comparison. `checker-final2` precedes that calibration-only update; its registered149-test GREEN is not misattributed to the later source hash. A final registered execution of the changed calibration remains with the parent.

These registered reports were read, not rerun by this reviewer. The selected single-source helper inventory remains finite. The broader checker-green report's4stale authored patches,1timeout and3unowned warnings remain unresolved evidence, as does the separate automatic browser-callback realm/ownership issue. Nothing in this follow-up removes or relabels those gaps, and there is no claim of whole composition-receiving closure.

## Checklist update

The full ORC001–016 disposition remains in `review-checker.md`; the following are the changed conclusions:

- **ORC-002/005/011:** input-only `blockLines` plus the segment/endpoints relation resolves the specific shared zero-array checker counterexample. Positive and nearby valid controls show the relation does not substitute for normal reference comparison. Broader shared interior-array faults and actual callback receiving remain separate; no universal reader correctness is claimed.
- **ORC-003/009:** the static per-block counts have a direct domain mapping: each root subtree contributes one contiguous marker segment. The source's existing count prose and adjacent depth comment retain distinguishable model/reach/check responsibilities. The final source update adds concise comments beside both `blockLines` and the consistency guard to explain partitioning and the same-coordinate endpoint relation; the external `design-checker.md` records the larger rationale.
- **ORC-004/007/008:** the input grammar, all dimensions, fixed/random budgets, seed and46constructions are unchanged. Totals/block counts now derive from one static per-root list instead of duplicate fields. No stateful continuation state was added, so ORC-008's stateful trigger still does not apply.
- **ORC-006/012:** C-R1 now has registered wrong-trace RED, fresh GREEN and independent direct distinguishing controls. The failed intermediate edit is retained and correctly classified. Snapshot/hash evidence ties this focused review to exact source; parent promotion to versioned release evidence remains required for that stronger claim.
- **ORC-013/015:** actual structural depth, with15/16and broad/shallow neighbors, repairs the reach predicate's meaning; all constructions still reach. The threshold is a declared reach distinction, not a new product line-layout threshold.
- **ORC-001/010/014/016:** no changed authority/limits, resource lifecycle, real-provider handoff or oracle-file style. Original focused limits and separate callback audit continue to apply. No new exemption or ordinary unit-test route was introduced.

`review-followup-hashes.json` and `review-followup-source-snapshot/` record source and evidence identity. No new confirmed checker defect was found after the stable model correction. C-R1/C-R2 can be marked fixed for this slice; full callback and broader authored coverage remain open in their own records.
