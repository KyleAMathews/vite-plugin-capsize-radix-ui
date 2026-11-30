# Partial font-load input alignment repair

An input's selected font can finish loading while an unrelated font keeps
`document.fonts.ready` pending. The old observer then retained a1.5px stale
alignment correction in the exact Playfair receiver. It now subscribes to
individual face completions and inventories faces during the active loading
cycle, with coalesced correction and guarded disposal. Font size, source
outlines, authored leading, frames, spacing and normalization policy are unchanged.

The registered original-source RED, first repair, late-registration RED and
final GREEN are retained separately. The final strengthened oracle passes
**75/75checks** over12finite histories and59bound wrong-answer calibrations.
It requires the source/request/selected-font premises, judges the automatic
state before manual synchronization of its twin, and preserves earlier product
or disposal violations ahead of later cleanup failures. Independent review
replayed386pure controls and all59actual calibration bindings. A final
registered original-source replay rejects the1.5px defect under `fresh correction`
at `selected settled`; its other74checks are explicitly skipped.

Final receiving source SHA256:
`6f5c4d24f037ac1eebdc3f6f65a05bcd54efef0371bd104ae8f0cf300b477e50`.
Final oracle SHA256:
`ca766d27cd81b1cfdf07b9055a4ac39ed3c968412b76c21d82e433f8b4a5a928`.

The final-source neighboring matrix ran the unchanged frame/decorated suites:

| macOS receiver | Frame | Decorated |
| --- | --- | --- |
| Chrome158.0.8127.38 |42/42|97/97|
| Firefox157.0 |41/42; callback-count trace determinism failure|97/97|
| Playwright WebKit26.5 |42/42|97/97|

Printed Firefox traces differ in callback counts; the geometry fields shown
agree. Earlier intervals include callback21/cap20 refusals. Those records stay
open for causal diagnosis; a cutoff does not establish an infinite loop.
WebKit is engine coverage, not actual Safari.

Four separate lifecycle diagnostics receive an idle loaded-face addition and
a selected failure while another font stays pending. Idle addition of Playfair
has a1.5px stale correction with no loading event; Work Sans has zero difference.
Both selected-failure cases keep the same Courier fallback and agree with fresh
synchronization, so they do not distinguish the rejection handler. The idle
notification domain is logged in [HELP-003](../../decisions-needed.md).

[Records](records.tar.gz) retain all positive/negative histories, rejected
transport attempt, skipped-filter attempt, reviews and corrections, source
faults, final-source neighboring results, lifecycle diagnostics and native
captures. Exact three-font bytes/licenses and reviewed source copies are
included. The [manifest](archive-manifest.json) authenticates each decompressed
record against the locally frozen evidence; it does not authenticate a remote
runner. All63frozen studies remain unchanged. Root/demo/targeted TypeScript
checks and changed-file lint pass; demo rebuilt after the repair.

Automatic virtual mutation transport into the esbuild browser bundle remains
unresolved: the rejected projection lacked the framework's browser capture
runtime. The explicit registered source-fault route is distinct from an
automatic gap kill. The observer's broader static call tree, arbitrary idle
registration, failed-source geometry, full adapters, cross-OS/floors,
fallback fitting and native caret/paint are not certified by this slice.

```sh
pnpm exec vitest run --config oracles/partial-font-refresh.vitest.config.ts
```

Use an explicit Chromium executable/channel when required by the local
installation. This receiver needs Chromium platform-font evidence.
