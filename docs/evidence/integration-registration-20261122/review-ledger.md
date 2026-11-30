# Raw oracle review ledger — append only

Reviewed local uncommitted tree on 2026-11-22 (base HEAD unchanged).

R1 — review_history_ownership, preliminary, resource retention:
> browser-history.ts retains every Session forever in sessions (no delete), including ready resolved Page values and closed resources, despite comment saying retain only until setup settles. Reuse:false prose histories grow retained session/page state without bound.
Status: confirmed-open. Action: resource lifetime observation plus pruning closed,
settled, fully reported sessions. Lasting value: bounded retained resources.

R2 — review_history_ownership, preliminary, cancelled build:
> Drivers aborting during Vite build call host.get() before owner.check(); if teardown finishes before build resolves, late setup can launch a shared browser after host.close() then throw on owner.check. Browser has no later closer.
Status: confirmed-open. Action: controlled build-release/teardown grammar before
fix. Lasting value: cancellation before acquisition, alongside late registration.

R3 — review_history_drivers, preliminary, cancelled build:
> integration/code/native/prose await Vite build before host.get(), check only afterward. Cancel held build, await rejection, close driver while host empty, release build: new browser launches after teardown and isn't closed.
Status: duplicate of R2. Preserve distinct four-driver scope and controlled repro.

R4 — review_history_drivers, preliminary, fault-probe status:
> fault-probe.json passed:false. geometry-host and theme-style-host observe ok:false instead of expected thrown identity. Nine resource cases pass. May be outdated expectations rather than helper defect; do not report all pass.
Status: confirmed-open. Action: inspect extracted driver dependencies and actual
boundary, reproduce, then repair probe collaborator completeness. Lasting value:
ensure oracle product exceptions and host failures stay distinguishable.

R5 — review_history_ownership full report, late cleanup diagnostic:
> Cancel pending init, await run rejection, one final close fulfills; late own() close fails only after teardown. Diagnostic is only reported by an unintended second close.
Status: confirmed-open. Action: final-close draining of finite pending setup;
retain prompt run cancellation separately. Add teardown-before-release dimension.

R6 — review_history_ownership full report, undefined cleanup rejection:
> cleanupFailure uses undefined both for no failure and close() rejecting undefined. Both run and close fulfill silently.
Status: confirmed-open. Action: generate primitive/undefined/null/Error reasons;
use discriminated result, preserve actual rejection reason. Lasting value: full JS
rejection domain rather than Error-only assumptions.

R7 — review_history_ownership model note:
> Exact clean reuse resource count is stricter than prose saying may reuse; fresh allocation also preserves isolation.
Status: confirmed-open. Action: accept bounded allocation alternatives in model;
assert concurrent disjointness, cancellation closure and zero retained after close.

R8 — review_history_drivers, integration primary cleanup:
> mount throws PRIMARY_MOUNT; clear throws CLEANUP_CLEAR; renderIntegration returns only CLEANUP_CLEAR, erasing primary. Native responsive cleanup has sibling source pattern.
Status: confirmed-open. Action: independent mount/clear and lifecycle/stop/reset
fault axes; preserve structured primary plus cleanup diagnostics. Include native
sibling family, not only integration mount. Lasting value: error provenance.

R9 — review_history_drivers, cancelled closure observation:
> oldClosed is read after closeCompositionBrowser, whose host mock closes every page, so delayed cancellation cleanup until teardown can pass.
Status: confirmed-open. Action: closure checkpoint before global teardown; keep
reopen checkpoint separate. Add cancelled-close-disabled mutant.

R10 — review_history_drivers, prose cache performance:
> fresh histories.run initialization moved ahead of compiled-layout cache lookup, so every hit loads fonts and scripts into a fresh page.
Status: confirmed-open. Action: keep instrumented scene compilation and cache
lookup ahead of resource acquisition. Lasting value: receiving work counter.

R11 — review_history_ownership, bridge evidence:
> explicit signal controlled histories don't prove aroundEach passes real Vitest timeout signals.
Status: confirmed-open (planned receiving work). Action: actual runner timeout
then following real browser history, with exact expected failure accounting.

R12 — review_history_drivers follow-up, native acquisition cleanup:
> startResponsive and the first lifecycleGeometry after it remain outside withHistoryCleanup. If geometry fails after start succeeds, or start partially installs then throws, stopResponsive/reset never run; outer structured ok:false permits retaining dirty page.
Status: confirmed-open. Action: extend the controlled native responsive lifecycle
fault grammar to start/first geometry and cleanup errors, then move the whole
acquisition inside its cleanup scope. Lasting value: acquired observers/styles
must be disposed even when acquisition only partly completes.

## Evaluation update after registered regressions and independent rechecks

R1 fixed-now: retainedSessions reaches zero after disposal; independent GC
recheck retained 0/200 vs 200/200 before. Final close drains pending setup.
R2 fixed-now; R3 duplicate/R2: pre-host ownership checks plus draining prevent
late orphan launches. Independent actual-driver probe sees launches 0 after release.
R4 fixed-now: extracted drivers lacked hasExactFace/outlineAnchor dependencies;
restoring collaborators reaches actual host throw. All 15 fault-probe cases pass.
R5 fixed-now: teardownEarly grammar records the first close's late diagnostic;
independent recheck sees first close reject, second close fulfill.
R6 fixed-now: failures are arrays, not an undefined sentinel; generated reasons
cover Error, undefined, null, strings and numbers. Undefined exact rejection verified.
R7 fixed-now: creation model now accepts a bounded set for clean default reuse;
active disjointness and full release remain mandatory. Explicit reuse:false stays fresh.
R8 fixed-now: mount/clear use failure-preserving cleanup; native start/geometry/
late-font/stop/reset faults use same combinator and retain all fault messages.
R9 fixed-now: cancelled-page closure is read before global teardown; reopen is
separate. Real browser ownership receives the same early closure premise.
R10 fixed-now: scene compilation and cache lookup precede fresh-page acquisition;
registered 2..8 repeated calls allocate one page and still compile every request.
R11 fixed-now: isolated ordinary runner fixture has exactly one intended timeout
and one passing successor; old signal stays aborted on late continuation, new
signal remains live, old page is closed and successor gets a separate page.
R12 fixed-now: extended native grammar first reproduced partial acquisition,
then start and first geometry moved inside cleanup. Independent full-driver
probe confirms original error, stop once and no active observer after return.

No reviewer proposed a typography law change. Source-level ownership review and
controlled probes do not certify all fonts/native paint or full mutation closure.
The full neighboring typography campaign and final receiving run remain pending.

R13 — review_integration_registration preflight, extracted context matrix:
> Native rendering text is preserved, but nested context mounting remains in
> Host's old recursion while main/neighbor mounting moves to registration.
> A newly registered fixture still needs hidden nested mounting behavior.
Status: confirmed-open in staged code. Action: move nested receiving composition
into the shared registration coordinator; native fixture receives nested child.
This is a representation correction under unchanged context laws, not a new law.

Verification note: neighbors-full was stopped with SIGINT after ~17 minutes.
The main integration baseline remained active (font receiving histories), with
its renderer at100% CPU/~2GB; no failure had been reported. Other selected files
had left the active set, but this incomplete run is not a full baseline pass.
The CLI reports exit130 as its own error; retain logs. Focused existing receiving
histories will be used for harness/refactor regression, with their scope explicit.

R14 — unchanged integration registration baseline, strict selected-face premise:
> The mixed Work Sans history fails on a native Radix Button at computed weight
>500: lowercase is null, but the check uses the available body400 anchor to
> require exact lowercase equality. Only400/700 Work Sans assets are supplied.
>250/252selected checks passed; three adapter mutants are blocked by this RED.
Status: confirmed-open. This is the already-adopted exact selected-face evidence
rule: a400 anchor cannot certify native500. Keep all histories and other size,
family, leading and profile assertions; check lowercase only against that
control's selected weight, and keep missing face evidence explicitly absent.
Declare/reach both measured and missing native-medium face paths. Review after.

R15 — review_integration_registration, evidence gate controlled by observation:
> The selected-weight guard reads actual.weight, but this general check never
> independently constrains native control weight. Corrupt Inter button to600 and
> lowercase99: the guard can switch itself off. Companion control oracle already
> predicts Radix button500/input400/select authored weight and MUI authored weight.
Status: confirmed-open. Action: retain this corruption as a checker calibration,
show RED before repair, independently predict native weight here and gate on that
expected input. Reuses the companion's adopted native-role law, not a new law.
