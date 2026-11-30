# Focused ownership recheck

November23,2026; reviewer `/root/review_history_ownership`. Shared source remains
read-only. No browser campaign or human-study work was run.

## Corrected original witnesses

The current owner oracle records the actual disposed numeric value. All110
unchanged histories pass; the original base7/get/clear wrong-value witness is
now rejected. The callback-reentry exclusion now accurately describes the
grammar's boundary.

The current real resource driver passes historySignal to run and uses
withHistoryCleanup. Controlled probes loading the actual driver, actual
createBrowserHistory and actual browser-test-scope confirm:

- A mount failure followed by clear failure preserves both original Error
  identities in [primary,cleanup] order, with primary as cause.
- An already-aborted ambient history rejects with the exact reason before
  setup or any page call.
- The ordinary control passes all4checkpoints.
- Global-only sheet counts, leaked portal body children and incorrect native
  button sizing are rejected by the corrected check.

The resource check's component/global distinction and native remount
observations now address the known source-level reinsertion hole. The sibling
reviewer owns the actual Firefox wrong-design/repair witness; this review does
not double-credit controlled corruptions as a registered browser kill.

## Remaining in-scope observation hole: undefined becomes null

The check still serializes entire Result objects with JSON.stringify. Array
members undefined and null both serialize as null. The scratch wrong helper

    dispose(owned.value === undefined ? null as C : owned.value)

passes all110current primitive histories, including the constructed acquired
undefined history. A direct collaborator verifies the unchanged helper passes
undefined and the mutant passes null. This contradicts the explicit acquired
undefined ownership contract. Encode primitive types explicitly or compare
with Object.is rather than relying on JSON structural serialization.

## Generic object identity reach

The current primitive-only limits are honest but do not establish preservation
of a generic cache object's reference identity, which matters for the actual
Emotion provider. A scratch wrong helper replacing get's result with
structuredClone(slot.value) passes all110primitive histories. A direct {id:7}
collaborator witness shows first get is no longer the acquired object and two
gets return distinct objects. The actual unchanged helper passes both identity
checks.

Add an opaque object acquired-value history and record identities through a
registry/WeakMap or direct Object.is checks. Merely adding structurally equal
objects while retaining JSON comparison would not distinguish cloning.
This extension can share one tagged-value observation design with the
undefined/null correction. No product-helper defect is alleged.

## Raw evidence

- `review-owner-probe/recheck-cache.cjs` and `.json`: actual owner/oracle
  loading, original-witness recheck, null-disposal and clone-get wrong designs.
- `review-owner-probe/recheck-driver.cjs` and `.json`: actual driver/helper
  loading with controlled page/compiler/initializer collaborators.

Reviewed owner oracle SHA256:
`28e738e80ebabe935b4064a5e182925edb0baf5a5d4a49b79ca98fc5c5d30134`.
Helper SHA256:
`272dd68499186d152ed44ceffa5bc40baa5ec71ea6b75d5c379e15b91299f6d9`.
Resource oracle SHA256:
`0fd9e8baa5d0009807fa4dcef6701bcc0e7547a3900caf9ed532a0b83c35acd8`.

Primary owns current registered cache-owner-green2/resources-green2 campaigns.
These standalone probes are review witnesses, not registered campaign kills.
