# Prepared-input final bounded review — November 29, 2026

This appends the final harness correction and evidence. The original review,
R1follow-up and selected-gap review remain retained without edits. Final source
hashes are in `review-prepared-input-final-source-sha256.json`. Production
`native-inputs.ts` and the extracted common check are unchanged from the first
reviewed snapshot; this was a receiving/oracle slice, not a production repair.

## Final verdict

The finite prepared-input selected-face refresh and disposal checks are supported.
R1is resolved, and the small reach callback repair correctly routes failed cleanup
to the behavioral check. No remaining blocking finding in that bounded receiver.
One authored active-flag source mutant remains an **open survivor**. Therefore,
this is not complete source-ownership gap closure or an all-browser certificate.

## Reach correction

Before the final edit, both original and prepared callbacks handled disposal only
when the removed offset was empty. A deliberately broken cleanup left the offset
nonempty, so the callback fell through and reported the placement-only state
`selected loaded unrelated pending` for a property declaring only
`disposed before selection`. The framework then rejected an undeclared state
before the intended cleanup-law comparison. That failure was not a valid kill.

Both callbacks now dispatch on `h.dispose` first and return either the actual
successful disposed state or an empty state list. Failed disposal no longer
claims a placement-only state. The common check still requires an empty offset
at the immediate `disposed` checkpoint and after selected completion. The law,
model, tolerance, history list, successful reach and behavioral check were not
weakened. Returning no successful disposed state for failed disposal is accurate;
it does not remove the history, and the immediate cleanup check rejects it.

The corrected automatic run now records an assertion under `disposed correction`
for omitting `releaseInput(input)`, at the actual immediate disposal observation.
The previous undeclared-state/runtime result remains retained and uncounted.

## Exact final receiving and source-fault results

The native-input slice used **repository-pinned Chromium151.0.7922.34 on macOS
arm64**, DPR1. This is independently confirmed by the browser-identity records in
`prepared-input-final-traces`; it must not be described as the separate
Chrome158fallback appearance experiment.

- `prepared-input-final.json`:22clean checks before the final reach-only repair.
- `prepared-input-cleanup-gap-fixed/results.json`: the final repaired source has
  **22clean baseline checks**, no nondeterminism and no skipped baseline checks;
  baseline executed under the gap tool's determinism protocol before mutation.
- `partial-final-reach-neighbors.json`: **75passed,0failed,0pending** on final
  original lifecycle source, preserving all declared original reach counts.
- `partial-driver-final-fidelity.json`: **85passed,0failed,0pending**. Shared
  driver primary/evidence/cleanup identity neighbors remain green.
- Earlier selected automatic run: `drop-selected-completion` **killed** under
  `fresh correction` by the Work Sans known-fallback history;
  `keep-disposed-active` **survived**, key
  `src/typography/native-inputs.ts#authored:prepared-input-keep-disposed-active`.
- Final selected cleanup run: `omit-disposal-release` **killed** under
  `disposed correction`, with Playfair's disposed history. This is a separate
  selected fault; killing it does not close the active-flag survivor.
- Explicit original-global-only source replay remains rejected at the actual
  selected-settled checkpoint by1.5px while the unrelated font is held.

Across these selected runs the honest combined accounting is **two distinct
faults killed and one active-flag survivor left open**. The earlier0-test/0-mutant
selection attempt and the pre-repair cleanup runtime failure remain separate
unproductive attempts, not kills. No full automatic mutant inventory was run.

## Limits and requirement outcome

The initial review's requirement accounting remains applicable with these final
updates: ORC-005/010the failed-cleanup checkpoint is now judged without a reach
runtime exception; ORC-006/013selected-face and observable cleanup faults reject
under their actual laws; ORC-012the final receipts/hashes and unresolved survivor
are retained without a complete-audit claim; ORC-015successful declared reach is
unchanged and no failed-disposal history misreports a placement-only state.
No new law, threshold, stateful model or type domain was introduced.

This receives two exact prepared static400normal faces, physical22px/normal
leading and fixed minimal native frames. It does not receive full adapter DOM,
paint/caret clipping, cached/failed selected prepared faces, other browser/OS
products or the older-browser exact-box problem. The existing portability and
fallback-movement tasks remain open. No publication follows from this review.
