# Browser history ownership — fix review

Re-reviewed the current helper, resource oracle, scope/setup, receiving oracle and
actual timeout fixture. No implementation edits. Replayed the original causal
probes, adjusting only the release order needed to observe the new final drain.
Scripts/results: `review-history-ownership/recheck.cjs` and `recheck-results.json`.

## Disposition of original findings

- **Late browser launch: fixed for the identified driver path.** Integration,
  code, native-input and prose initializers check ownership after the awaited
  build and before host.get, then check again after acquisition. In the delayed
  build → cancel → final teardown → release continuation, no host launches. The
  controlled recheck records launched=0, closed=0. Composition/raster initializers
  have no preceding build await; their initial invocation is already guarded by
  the helper's check and a pending host is drainable through host.close.
- **Retained closed sessions: fixed.** `forget` waits for stopped state, settled
  initialization, no pending closes and reported diagnostics before deleting the
  session and clearing its references. The same 200-history WeakRef probe now
  retains 0/200 pooled resources, matching 0/200 controls. The oracle also observes
  retainedSessions=0 after final disposal. An active or idle live session remains
  intentionally retained.
- **Late cleanup diagnostic: fixed.** Final close first stops known resources,
  awaits captured finite initializers, then stops late registrations and consumes
  all cleanup failures. The held initializer probe confirms close does not settle
  before release; its first close rejects with the late cleanup failure, and a
  second close fulfills rather than being required to retrieve the diagnostic.
- **Undefined cleanup rejection: fixed.** Failure arrays distinguish no failure
  from a failure whose value is undefined. The recheck's run now rejects with
  exactly undefined. A later close succeeds because that rejection was already
  reported, which is consistent with one-time diagnostics.

## New race review

No new semantic defect found in the pruning/drain transitions inspected. A
resource close cannot prune its session while initialization is pending or another
close is pending. Failed closes retain the session until reporting consumes their
errors. The final drain does not depend on a mutable global current test signal.
The AsyncLocalStorage bridge retains the originating signal on continuations.

The ordinary receiving report shows the deliberate 250ms timeout failed, followed
by a passing test that checks old page closure, old/new signal identity and
clean successor rendering. This receives the runner signal premise; it is not a
font-paint or complete browser-layout certification.

The resource oracle now adds early-teardown order, primitive/undefined reasons,
retention observation and a range for permitted completed-session allocation.
These address the previously missing distinctions without changing font laws.
The host-oracle primitive-provenance fixture issue is known and being corrected
by the parent; I did not count its interim failure as a production defect.

Limits remain appropriate: final close drains finite yielding initialization; it
cannot complete while an external initializer never settles, and it does not
claim to stop synchronous infinite JavaScript. No further implementation change
is requested by this follow-up review.
