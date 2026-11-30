# Receiving cache and resource oracle review

November23,2026. Independent reviewer `/root/review_history_ownership`.
Read-only shared-source review. Probes and snapshots are confined to
`review-owner-*`; no source changes, broad campaigns, dependency installs,
prototype preparation or human-study changes were made.

The synchronous helper implementation is correct for the ordinary nonreentrant
histories reviewed. Its model independently partitions prefixes at clear
boundaries; it does not copy the helper's mutable slot algorithm. Ordered
unmount/disposal and independent errors are represented, including failed
creation, repeated/empty clear and a successfully acquired undefined value.
The actual Vite fixture literally imports this helper and wraps the entire
React tree with its one per-history Emotion CacheProvider. The Node helper
mutation boundary and separate real-provider premise are explicitly stated.

Three enforcement defects are confirmed. These are oracle/harness issues;
there is no claim that the correct current helper passes the wrong value or
that current native typography changed.

## O1 — Disposal observes external state instead of the received value

`receiving-cache.oracle.test.ts`'s dispose callback ignores its argument and
appends `dispose:${created}` using an external variable. This cannot establish
that the acquired cache is the object/value actually disposed.

Scratch probe `review-owner-probe/dispose-argument.cjs` loads the actual
TypeScript oracle's driver, model and check, replacing only oracle registration
with a capture. It loads the unchanged helper and a scratch-only wrong helper
whose call is `dispose(undefined as C)`. It then exercises the smallest witness,
all9constructed histories and100generated histories at seed20261123.

All110unchanged traces pass. All110wrong-helper traces also pass and are
byte-identical after JSON serialization. Smallest witness: acquired value7,
then clear. A direct independent collaborator sees7from the actual helper and
undefined from the wrong helper, while the oracle logs `dispose:0` for both.
Raw result: `review-owner-probe/dispose-argument.json`.

Oracle source SHA256:
`74c9daa2f6c414e8563f03cc3c3c569b35dc535c49bd7f7f695604e603401d34`.
Helper source SHA256:
`272dd68499186d152ed44ceffa5bc40baa5ec71ea6b75d5c379e15b91299f6d9`.

Repair the observation to record actual disposal arguments, and retain a
wrong-value witness/calibration. An object identity case is useful because the
receiving provider actually supplies an Emotion cache object; if primitive-only
scope remains, the numeric wrong-value witness alone already establishes the
current gap. Do not derive the disposal identity solely from acquisition state.

## O2 — Resource driver discards the primary error when final clear fails

The new real resource oracle uses a direct try/finally. A mount/observation
failure followed by a final clear failure exposes only the latter. This violates
the existing preservation duty and loses the diagnostic needed to evaluate a
failed receiving history.

`review-owner-probe/driver-faults.cjs` loads the actual resource oracle driver,
actual createBrowserHistory and actual browser-test-scope. Page, initializer
and compiler collaborators are controlled; no browser is launched. On the
minimal first-mount failure followed by clear failure, the driver throws the
exact cleanup Error, with no AggregateError and no primary membership. The
ordinary control passes all4scheduled checkpoints.

Use the existing withHistoryCleanup boundary for the driver body and final
clear; preserve both identities and order. Raw result:
`review-owner-probe/driver-faults.json`.

## O3 — Resource driver bypasses the history cancellation signal

The same driver calls `receiving.run(undefined,...)`. Other integration drivers
obtain the current scope's `historySignal()` so runner timeout/cancellation
invalidates and closes that session instead of allowing it to rejoin reuse.

The controlled actual-driver probe runs under an already-aborted ambient
withHistorySignal. Despite that abort, the driver executes setup, all scheduled
mounts/observations/clears, and returns a passing trace. This is a direct small
witness of missing signal propagation, not a timing assertion or reproduction
of the original long Firefox timeout. Threading historySignal into run restores
the previously established ownership mechanism.

Resource oracle SHA256 for O2/O3:
`2297787332f2ea6c32a0c6bb4e0830a7d258166ea3905f82ca39296c37b60bb8`.

## Separate receiving observation concern

Mounted resource checkpoints require only one or more data-emotion tags and
one root child. That accepts an empty or unrelated sheet and therefore does
not itself enforce the declared usable-style remount premise. The known wrong
design flushes the sheet but retains inserted-cache state; Global sheets can
reappear while component rules remain missing. Reviewer
`/root/review_history_drivers` owns the actual Firefox wrong-design witness,
so this review does not duplicate that browser work or claim a runtime witness
from source inspection alone. The sibling also owns portal-outside-root reach.

## Scope precision and remaining limits

The helper grammar contains no callback reentry. The law says “No asynchronous
reentry,” which leaves synchronous callback reentry ambiguous. This review did
not invent reentrant semantics or count that as a product defect. If reentry is
out of scope, say “no callback reentry”; otherwise author its contract and
histories before claiming it.

Node observations establish the controlled helper boundary only. They do not
establish Vite mutation handoff, all native paint, all font instances, bounded
runtime/memory bytes or cross-OS execution. Actual new-resource baseline source
read showed a failed @emotion/cache Vite resolution in one retained run;
primary owns resolving setup and running final registered RED/GREEN/mutations.
No baseline/kill is credited by these standalone scratch probes.
