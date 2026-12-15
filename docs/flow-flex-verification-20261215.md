# flow-flex verification notes, 2026-12-15

## native-input timeouts on Linux

Linux lanes had single native-input failures that were `STACK_TRACE_ERROR`
from a random-seed property running out of its 300s budget on a loaded pool
host, not law violations. The timeout stays as it is (decision relayed
2026-12-15); the final lanes check it again.

| Lane | Property | Duration |
| --- | --- | --- |
| Chrome, 2026-12-14, b39ef1e | `native-input-paint`, random seed | ~300s |
| Chrome, 2026-12-15, 6158e91 | `native-input-native-behavior`, random seed | 300.9s |

## Firefox style-update slowdown (fixed)

The Linux Firefox lane at 1a28af1 timed out in code-rendering,
protected-input-receiving, native-input and native-input-reference, all of
which pass at base. It was not host load: on macOS Firefox,
`code-lowercase` (fixed seed 20261121) took 38.7s at base and over 120s on the
branch, and `code-block-scrolling` 37.4s against 158.4s. Swapping only the
last-rendered-child selector restored 39.6s. That selector was
`:not(:has(~ :not(…)))`, which Firefox re-evaluates on every sibling change;
it is now `:nth-last-child(1 of :not(…))` (38.8s).

## native-input-placement, fixed seed 20261122 (Firefox)

Fails at base 9ac0a29 as well, on Linux and macOS Firefox, with the same
"stale lifecycle correction" for an MUI input (Epilogue, base ≈21.75,
leading 0.8, weight 700, extended profile, update). Not the branch's.
