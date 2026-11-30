# Browser source transport and receiver failure preservation

November 25, 2026. The canonical font-loading oracle now projects the actual
Vite-served source into its browser bundle and forwards mutation operations to
the pinned Oracles Node runtime through a test-only loopback bridge. The bridge
and source plugin are in `oracles/browser-source-bridge.mjs` and
`oracles/browser-source-plugin.ts`. Both the focused configuration and ordinary
root test discovery enable the plugin. No library sizing, font bytes, line
height, spacing, browser floor or production runtime changed.

## Receiving results

| Boundary | Result | Scope |
| --- | --- | --- |
| Canonical browser font-loading oracle after promotion | 75/75, zero skips | All existing finite histories, reach, calibrations and determinism |
| Canonical controlled driver-failure oracle | 75/75, zero skips | 72 early-failure combinations plus framework checks |
| Root discovery of the controlled oracle | 75/75 | Same source projection through the ordinary root configuration |
| Canonical automatic fault receiving | Original bug plus two generated mutations rejected | One existing selected-face history, with 74 other tests skipped explicitly |
| Scratch full instrumented font baseline | 75/75 twice | Separate preceding experiment; not a full generated mutation inventory |
| Scratch predecessor failure-preservation checks | 227/227 and 87/87 | Generic reference receivers and old/new font-driver combinations |

The generated mutations remove the refresh in `queueFontFrame` (M214) and change
`fontSettled`'s change flag to false (M218). The real mutation switch, hit and
registered `fresh correction` verdict are retained. The original global-ready
observer is a separately authored source replacement; its absence of generated
switch hits is expected and is not credited as generated-switch evidence.

Actual font receiving here uses pinned Playwright Chromium 151.0.7922.34 on
macOS/arm64, DPR 1. It is separate from the Chrome 158 fallback experiment and
from earlier explicit-product results. An engine name alone does not identify
Chrome. The production native-input source is SHA-256
`6f5c4d24f037ac1eebdc3f6f65a05bcd54efef0371bd104ae8f0cf300b477e50`.

## First-error repair

An evidence directory or file-write failure could replace the original browser
setup failure. Each independent evidence writer now has its own guard, and its
failure joins the existing error aggregate. The original error remains the
cause and independent teardown/writers are still attempted. The permanent
`partial-font-driver-fidelity` oracle executes the actual projected driver
function with controlled providers. It rejects the original unguarded writer
through the registered fault route. Direct propagation of a sole error remains
allowed by the general fidelity model.

Independent reviews check exact/normalized source identity, error inventory,
original-cause identity, mutation capture, actual browser attribution and
promotion/config discovery. The standalone source-fault run and generated runs
remain separate in their reports.

## Reproduce

From the project directory:

```sh
pnpm exec vitest run --config oracles/partial-font-refresh.vitest.config.ts
pnpm exec vitest run --config oracles/partial-font-driver-fidelity.vitest.config.ts
ORACLE_CASE='playfair-display selected-first$' pnpm exec oracle-gaps --package . --source src/typography/native-inputs.ts --config oracles/partial-font-refresh.vitest.config.ts --mutants oracles/mutants/partial-font-refresh --only authored:partial-font-original-global-only,typography/native-inputs.ts:M214,typography/native-inputs.ts:M218 --out /tmp/typography-font-switch-receiving
pnpm exec oracle-gaps --package . --source oracles/partial-font-refresh-driver.ts --config oracles/partial-font-driver-fidelity.vitest.config.ts --mutants oracles/mutants/partial-font-driver-fidelity --only authored:original-receipt-masking --out /tmp/typography-driver-fidelity
```

Browser receiving needs a usable local browser and loopback server permissions.
The bridge is pinned to Oracles `6d05f05`; it is test tooling, not a supported
public browser SDK. The full instrumented scratch baselines took 77.0/76.1s;
the promoted ordinary browser suite took 17.21s. These are different execution
modes, not a font-rendering performance comparison.

## Limits and retained failures

This receives the selected synchronous identity/truthiness/value operations,
not arbitrary remote JavaScript objects, coercive-reference comparisons,
optional-chain bookkeeping, concurrent pages, every generated mutation, hard
worker loss or a deterministic work bound. Raw external I/O remains visible;
passing geometry does not certify unsupported paths. Cross-browser/OS,
Firefox observer batching and the portable-CSS/50x size gates remain open.

A sandbox loopback refusal is retained as setup failure, not product RED. A
mistyped selector selected zero mutations, and the first whole-file fidelity
faults were unowned; both are retained without credit. Earlier overstrict
sole-error checks, corrections and original RED logs stay distinct.

`records.tar.gz` and `manifest.json` retain source snapshots, final raw capture,
receipts, registered results and independent reviews. Historical absolute paths
in these records are provenance, not portable installation instructions. Font
bytes, node_modules, participant data, the local feedback log and local review
ledger are excluded. Original font identities remain in the receipts.
