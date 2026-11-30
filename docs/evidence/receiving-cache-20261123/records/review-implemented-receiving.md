# Independent review of implemented receiving cleanup

November 23, 2026, `/root/review_history_drivers`. Oracle-review skill,
checklist v1 and glossary were reread after the assignment handoff. No shared
source/oracle/docs/study edits or broad campaigns. Reviewed-source snapshot:
`review-implemented-source/`; hashes: `review-implemented-hashes.json`.

**The actual cache ownership repair works in the bounded native Firefox
witness, but the initial receiving oracle needs strengthening before closure.**
The current receiving checker accepts a concrete missing-styles remount.
There are also source-level failure-fidelity, timeout-cancellation and portal
observation issues. All were sent to the author; this report records the
reviewed initial implementation, not any later repair.

## Actual implementation and receiving witness

`integration-fixture.tsx` wraps the entire rendered React tree in CacheProvider.
The provider therefore owns all MUI descendants, including body portals that
retain their React context. Its small shared cache owner lazily acquires one
Emotion cache through all update renders. Clear unmounts React, flushes the
acquired sheet, and releases the cache slot for the following history. It
does not replace fonts or the borrowed native base stylesheet. There is one
lifecycle implementation shared with the instrumented controlled owner oracle.

I rebuilt a small actual-native witness in `receiving-remount-challenge.cjs`:
current actual fixture/compiler, real MUI/Radix components and exact loaded
font resources in Firefox 157/macOS. Two identical source-serif-4 16px themes
are mounted with real menus/dialogs open, with a clear between them. The probe
records the complete ordinary geometry return plus root, portal, body-child,
stylesheet and borrowed FontFace/style identity observations.

Both mounts create 910 owned component sheets, 160 global sheets, three marked
portal/menu roots and five added body children. Both clears remove all owned
sheets, root children, marked portals and added body children. Borrowed base
styles remain connected with identical text and the exact FontFace object set
survives. Complete first-mount/remount geometry observations are exactly equal.
Raw data: `implemented-receiving-firefox.json/.log`.

Native libraries leave an empty `style` attribute on body after teardown.
Its overflow/pointer-events values return to their original empty state.
Literal body-attribute identity would overconstrain valid native behavior;
semantic state or an allowed empty style attribute is appropriate.

This corroborates implementation at the tested boundary. It is not a registered
kill, full campaign result, cross-OS result or claim that timeout latency is
solved.

## Findings against the initial receiving oracle

### R1 — Mounted stylesheet counts do not establish styled remounts

**Claim and authority:** The resource law and opening prose promise usable
styles after clearing and mounting the same theme. This follows existing
history isolation/resource cleanup and the normal native geometry contract.

**Smallest witness:** Mount a theme, flush its Emotion sheet at clear but
retain the old cache's `inserted` map, then mount the identical theme again.
Global sheets are recreated while cached component rules are omitted.

**Run evidence:** A scratch Vite transform deliberately removes only the
cache-slot reset from the current shared helper. It does not edit source. The
first mount has 910 component plus 160 global tags; clear has zero. Identical
remount has **zero component but 160 global tags**, with five root children;
its following clear again has zero tags/children. The initial resource checker
accepts these counts because it requires only `emotion >= 1 && root >= 1`
while mounted. Its driver discards all mounted geometry except ready status.

Yet the isolated MUI button changes from source-serif-4 16px/theme blue/32px
height to -apple-system 13.3281px/black/22px height. Complete geometry differs.
Raw data: `stale-receiving-firefox.json/.log`. The scratch transform's initial
setup mismatch is separately retained in
`stale-receiving-vite-setup-failure.log`; it is not evidence of rejection.

**Repair:** Preserve complete mounted observations and check a same-input
before/after-clear relation or reuse the existing native geometry model at
each mount. The same and updates histories already contain the needed repeated
input. Distinguish owned component and global sheet availability rather than
letting global rules alone certify the native style premise. Keep controlled
owner mutation kills separate from real receiving enforcement.

This is a confirmed checker counterexample, not a defect in the current
cache-reset implementation and not a registered mutation kill.

### R2 — Final cleanup can erase a primary action failure

**Claim and authority:** ORC-010 requires a primary history failure and cleanup
failure to remain distinguishable.

**Source witness:** The receiving driver uses `try { action loop } finally {
await fixture.clear() }`. An action rejection followed by a clear rejection
causes JavaScript finally semantics to replace the action rejection. The
cache owner's own unmount/dispose AggregateError cannot preserve an earlier
outer action failure that it never receives.

**Evidence status:** Confirmed by source/control-flow inspection; no native
browser error was injected. **Repair:** Use the existing withHistoryCleanup
around the action loop and clear callback, and retain a controlled dual-error
witness. Preserve the original law/checkpoint when capturing the result.

### R3 — Root-only counts cannot observe leaked portal trees

**Claim and authority:** Clearing the real native React tree includes owned
dialogs and menus outside `#root` (ORC-005/010).

**Source witness:** All nine initial histories set `portal: true`, but snapshots
record only `#root.childElementCount` and Emotion styles. A detached-from-root
owned popup can remain after root children/styles are removed; the observation
shape cannot represent it. Counting or mounting a portal is not checking its
cleanup.

**Evidence status:** Observation gap read from source; the bounded actual
native implementation cleans its three marked portal/menu roots correctly.
No real library leak is claimed. **Repair:** Record owned portal/menu nodes or
added body children relative to the initial borrowed set, require zero at
clear, and calibrate a retained portal observation. Head/body additions from
native scroll locking should likewise not be confused with borrowed styles.

### R4 — New driver bypasses the runner's history cancellation signal

**Claim and authority:** Timed-out histories must release their owned browser
work and remain isolated under the existing cancellation law and ORC-010.

**Source witness:** Resource driver calls `receiving.run(undefined, ...)` while
its Vitest config installs `browser-test-setup`. Unlike ordinary receiving
drivers, the test's historySignal is never supplied, and the supplied owner
check is unused after awaited browser work. A runner timeout therefore does
not cancel this browser history via the established mechanism.

**Evidence status:** Source-level integration defect; no forced native timeout
run was performed. **Repair:** Pass historySignal() and check at async
boundaries; preserve cancellation alongside cleanup diagnostics. This does
not require another user typography decision.

## Adjacent controlled-owner observation note

The initial Node owner oracle's disposer ignores the actual value argument
and logs the mutable most-recent `created` index. Thus passing the wrong cache
to dispose can still log the expected owner identity. The reviewer responsible
for that owner boundary was notified. Record actual disposed value/identity
and compare it with the independently acquired value; retain undefined-value
count/order cases. This is an ORC-005 observation issue, not a confirmed owner
implementation error.

## Workflow, model and evidence assessment

The original registered RED was read directly:
`resources-red/summary.md`, run e6477aaa6854, fails the real unchanged fixture's
`inter-same` history at clear with 908 retained native sheets and zero root
children. It is an assertion failure, not a setup timeout. No fixture source
change preceded that RED according to the retained source/witness sequence.
The unowned composition warning is not a cleanup mutant kill.

The finite model is independent and small: scheduled mounts owe resources;
scheduled clears owe none; borrowed premises survive each action. Nine finite
histories combine three source families with same, changed and within-history
updated themes at stated bases. Their mounted observations are real, but the
initial check was too coarse for reinsertion and omitted portal resources.
The retained-sheet corruption is a valid calibration of the clear count, not
a calibration of those missing observations.

The Vite mutation boundary is correctly stated in source limits. Controlled
owner tests can establish the exact shared helper's synchronous state/error
law; actual receiving must independently establish native Emotion/MUI disposal
and reinsertion. The source wrapper and actual bounded witness support this
handoff. Do not call uninstrumented browser graph execution a Node mutation
kill or declare an uncaught receiving difference irrelevant.

The earlier `cache-owner-green` report is not a completed zero-gap result:
33 baseline checks pass and five authored faults are rejected, but the
drop-primary authored fault does not apply because its find text is not unique.
That is an unresolved authored-fault setup gap, not a kill. Full revised
receiving/owner campaigns were still pending during this review.

## Checklist v1 disposition

ORC-001: Existing internal resource authority is sufficient; no public
typography law change or renewed approval required. ORC-002: schedule model and
independent actual remount relation are independent of cache code. ORC-003:
law/model/driver/check prose is present, but checkpoint diagnostics should name
the actual mount/clear observation when reporting an action failure rather
than only the unobserved aggregate name `resources`. ORC-004: nine finite
histories/three modes are explicit; no narrowing was found; missing receiving
observations need repair rather than reduced grammar. ORC-005: findings R1/R3
and the adjacent owner argument note identify insufficient observations.
ORC-006: original RED/calibration retained; new wrong-design control and final
fault outcomes remain required. ORC-007's fixed/random obligation does not
apply to the finite enumeration, but it does apply to the separate generated
owner property. ORC-008: no new stateful model exists in the receiving property;
the owner's acquired-versus-empty slot has a real reacquisition distinction.
ORC-009: cache/helper, native stylesheet and borrowed page premises map clearly.
ORC-010: R2/R4 remain. ORC-011: real native counts plus exact full geometry
relation independently distinguish the missing-style failure. ORC-012:
archive completed source-matched reports after repairs; this is a bounded
review, not closure. ORC-013: same-input remount and no-reset wrong design
distinguish the reinsertion boundary. ORC-014: real native font/style/portal
premises were supplied in the receiving witness; Vite mutation handoff limits
are explicit. ORC-015: finite input modes are enumerated, while actual resource
presence is checked in traces; portal/resource states need richer observations.
ORC-016: law-only oracle files retained, no ordinary unit tests introduced.

No broad campaign was run, no production numerical comparison was relaxed,
and no perceptual sizing study was touched. Current implementation evidence
is promising and bounded; the listed checker/harness repairs and complete
registered campaign evidence remain before readiness can be claimed.
