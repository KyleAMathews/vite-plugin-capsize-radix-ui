# Rendering review addendum: same-byte observer controls

2026-11-23 — independent read-only challenge by `/root/review_native_input_premise`.

The additional observer hypothesis is not supported by this bounded witness: loading/rendering the same-byte cold and ordinary controls before capture does not change the hot panel in any of the five Source Serif 4 normal 400 histories. Every compared hot panel is byte-identical RGBA data.

## Numeric correction

The original report text incorrectly substituted 20 times the isolated x advance (11380 units). The exact complete-string shaping result is **11475 units**, including pair positioning. That produces the correct expected width 218.2642707425958px at the original A size. The executable oracle and independent probe already used the correct whole-string value; only the report prose was wrong. `review-rendering.md` and its hash record are corrected.

## Observer experiment

`review-rendering-observer-probe.cjs` runs the actual driver with a bounded, process-local hot-only counterpart. Each history/mode receives a fresh browser process, eliminating prior control/font registrations from another history. Ten histories cover cold, larger-first, A/B/A, replaced node and retained larger sibling, with the original A/B pair and 1.25 leading.

The normal control mode uses the real driver setup and phase function: `history` and `ordinary` source faces are loaded initially, and each phase loads/renders a new `cold-N` face before screenshot. The hot-only mode loads only `history` and builds/updates only the hot sample with the same production style packet, positioning, two-line text, node history, font descriptor and two animation-frame wait. It never registers or renders cold/plain faces. Both modes omit post-screenshot geometry observations, isolating same-byte control registration/rendering from the already-tested Range/computed-style hypothesis.

The screenshot wrapper records `document.fonts` membership before capture, without geometry reads. Hot-only always contains one loaded face. Controls-before-capture has three faces at the first checkpoint, four at the second, and five at the third. Full screenshots and a SHA256 hash of the hot panel's raw RGBA bytes are preserved. The compared hot panel is the first 160 CSS pixels (320 device rows at DPR 2); fixed panel coordinates match the actual driver's extraction.

Every hot-panel hash matches between the two modes for every checkpoint in all five orders. Ink bounds/counts match as well. Larger-first, node replacement and retaining the larger sibling still paint 242px-wide ink at the smaller A checkpoint with no control fonts present; cold and A/B/A paint the correct 218px-wide A sample. Thus these controls do not cause or conceal the original painted-size failure in this experiment.

This is specific receiving evidence for the original Source Serif 4 normal 400 pair in Chrome 157.0.8103.79. It does not claim no conceivable cross-face/cache observer effect in other browsers or sizes. No shared source, oracle, asset or study file was edited; the counterpart exists only in the scratch probe.

## Updated registered evidence

I inspected completed focused run `red-focused/results.json` and `summary.md`, run ID `d1d2d155f80b`. It records six passing selected checks and one intended visible-lowercase RED at the fixed original Source Serif history. The recorded smaller-checkpoint advance is 242.25px versus 218.2642707425958px and replay is provided. It is a focused/partial run with 652 unselected checks skipped, and the sampled mutation remains blocked by failing baseline. This establishes a completed registered original-witness RED, not full baseline/reach or mutant closure. The separately reported full line-height campaign remains the author's evidence to consolidate.

## Review disposition

No new blocking finding. This addendum supplies an additional ORC-002/005/011/014 (checklist v1) receiving challenge against a concrete same-byte-control instrumentation hypothesis. The original numeric reporting error is corrected. Earlier report/checklist dispositions remain bounded as stated, with the completed focused RED now available. Full mutation closure still follows a production repair and successful registered baseline.

Raw files: `review-rendering-observer-probe.cjs`, `review-rendering-observer-probe.json`, corresponding `review-rendering-observer-*-phase*.png`, and `review-rendering-observer-hashes.json`.
