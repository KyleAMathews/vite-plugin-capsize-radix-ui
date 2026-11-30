# Prepared-input selected-gap review — November 29, 2026

This supplements, and does not overwrite, the original review and R1 follow-up.
The automatic partial run completed with22clean baseline checks and two authored
source faults. The exact framework output is retained in
`prepared-input-selected-gaps-received/results.json`.

## Outcomes

- `authored:prepared-input-drop-selected-completion` is **killed** by
  `prepared-input-refresh > work-sans selected-first known-fallback`, under the
  `fresh correction` law. This independently supports the changed-correction
  history added for R1 and agrees with the explicit original-defect replay.
- `authored:prepared-input-keep-disposed-active` **survived**. The source key is
  `src/typography/native-inputs.ts#authored:prepared-input-keep-disposed-active`,
  at the stop function's `active = false` assignment (reported line386).
  The run classifies it `not-judged`. Its authored intent was to allow a pending
  protected face callback to restore correction after disposal, but the observed
  histories do not produce that effect. This survivor remains open; it is not
  counted as a kill, removed, or treated as closed.

## Independent analysis of the survivor

The edit changes only `active = false` to `active = true` before
`owners.delete(owner)`. It retains owner removal, MutationObserver and
ResizeObserver disconnection, listener removal, animation-frame cancellation,
input release and clearing the owner's input set.

In each retained disposal history, both selected and unrelated resources are
held, so `doc.fonts.status` is loading. `inspectFontLoads` schedules another frame
while loading, leaving `fontFrame` populated whenever control returns to the
ordinary caller. The stop function cancels that request but does not set the
stored `fontFrame` ID back to undefined. After disposal, a protected-face promise
can still call `fontSettled` under this mutant. That callback sets `fontChanged`,
then calls `queueFontFrame`; its `fontFrame === undefined` condition rejects
queueing because the canceled ID remains stored. Thus the later completion does
not call `refresh` or republish the removed correction in the tested history.

I also traced ordinary continuations with the other face completing, an unrelated
face failure, a later DOM mutation/resize, a new loading cycle, repeated stop and
another independently attached observer. The retained disconnections and canceled
frame ID prevent an observed correction write through this stopped observer in
those source paths. This is source analysis, not new browser execution or proof
over every possible DOM/provider behavior. I found no existing nonreentrant
loading/disposal history inside this receiver that distinguishes this single edit.

No stronger law such as “the internal active flag must be false” follows from the
adopted disposal promise. The promise is observable correction removal and no
later restoration; internal flags are implementation freedoms. Do not add that
state assertion, change the existing law, or weaken a check to alter this result.

The source mutant needs a further legal distinguishing history, a full-domain
investigation of redundant behavior, or a framework report if no such distinction
can be judged. None has been established here, so this review leaves the gap
explicitly unresolved and makes no complete ownership-audit claim.

## Next bounded evidence

A separate authored fault that omits `releaseInput(input)` during disposal directly
changes observable cleanup: it retains `--type-input-offset`. The existing
`disposed` checkpoint and disposed-correction law should reject it immediately.
That is a useful independent cleanup-effect fault, but its result must be reported
separately; killing it does not close the `keep-disposed-active` survivor.

R1 remains resolved: the automatic selected-face fault is now killed at the
intended pre-global-ready checkpoint. The clean22case receiver remains valid.
The resulting selected-gap totals are currently **1kill,1survivor**, not a fully
audited slice and not a browser/paint/caret compatibility certificate.
