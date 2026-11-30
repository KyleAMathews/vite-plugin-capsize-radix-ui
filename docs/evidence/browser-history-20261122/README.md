# Browser-history cancellation and isolation

November22,2026. Reviewed uncommitted source is identified by the SHA256 manifest
and source copies in this directory. No typography/normalization law changed.

The adopted law is that cancelling yielding browser work rejects its call,
closes its current/eventual resources and cannot overwrite a later history.
Completed idle sessions may be reused, active ones stay disjoint, final teardown
drains finite initializers, and primary/cleanup diagnostics retain provenance.
AsyncLocalStorage carries Vitest's originating signal across late continuations.

RED: the original composition driver ignored cancellation; the registered
isolation oracle failed7/12checks. Independent reviews then found lifetime,
late-build, cleanup-provenance and partial native-acquisition defects. Those
received unchanged-production regressions and fixes, recorded in the ledger.

Final combined baseline:225checks across five oracle files passed, including
24actual-page receiving checks in Chrome/Firefox/WebKit. Eight authored faults
were rejected by registered reproducible laws, with zero gaps in that selected
set. The final sampled run additionally rejected a helper failure-fidelity
mutation. This is bounded evidence, not a whole-helper mutation audit.

The deliberately failing ordinary runner fixture has exactly one intended
250ms timeout followed by a passing successor. That successor observes old-page
closure, the old signal still aborted on a late continuation, a separate live
new signal and clean rendering. This is receiving evidence of the actual runner
bridge; the expected timeout is not represented as a passing test.

Two independent reviewers rechecked the causal families; the final reports found
no remaining issue in their reviewed scope. TypeScript, changed-file lint and
15controlled extraction fault probes passed. No full native-paint repair follows
from these checks.

## Remaining evidence and limits

The broader neighbors-full campaign was stopped after about17minutes because
its main integration matrix was unusually slow (renderer100%CPU/~2GB). It was
still progressing through fonts and had no reported failure. This is NOT a
completed neighboring-suite pass. Focused integration receiving histories follow
as the registration-refactor evidence; their scope will be stated separately.

The final sampled cross-file run has ONE unreached gap in an existing nested
browser callback: composition-browser-driver.ts:112, key
`read:value-undefined:document.querySelector(#managed article)`. Its report is
retained in final-receiving. The cancellation mocks do not exercise that geometry
callback. The broader composition-driver receiving/ownership audit remains open;
do not describe the sampled report as zero gaps or full driver mutation closure.

No synchronous infinite-JavaScript termination is promised. Final close cannot
finish while an external initializer never settles. Font paint, glyph coverage,
normalization calibration and all-font native controls remain separate claims.
