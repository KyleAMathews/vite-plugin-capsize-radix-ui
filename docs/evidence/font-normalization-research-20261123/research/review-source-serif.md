# Independent review: Source Serif native lowercase investigation

Reviewed2026-11-23 using the installed `oracles-review` skill, checklist v1, glossary and challenge-review card, all read in full after recovery. Scope is investigation only: no repository production/oracle/document/study edits, asset regeneration, algorithm adoption, or broad browser campaign by this reviewer. Sources and evidence are hashed in `review-source-snapshot.json`.

## Supported conclusion

The original-size discrepancy is a real browser text-layout failure on the tested Chrome build. It is not explained by an incorrect lowercase normalization formula, wrong selected MUI weight, stale source bytes, missing font load, component-library callback, or the cap-to-Canvas reconstruction alone. A pure-CSS two-size history independently reproduces it without the typography library or any component system.

A measurement moved to64times the font size would conceal this original-size failure. Keep the registered actual-size RED as evidence; do not close it by switching to ideal-size measurement alone. Exact Chromium font-cache implementation details remain a hypothesis until browser source or a browser-team diagnosis confirms them.

CSS `@font-face`/FontFace `size-adjust` and direct physical `font-size` are promising candidate mechanisms. Neither has yet earned adoption from these width probes. Face adjustment preserves the reference CSS em in the bounded experiment; direct physical sizing changes it and would invalidate current em-based geometry unless reference size is explicitly carried separately.

## Independent witness and premise checks

Run:

`node work/control-measurement-20261123/review-two-size.cjs`

The script reads the manifest file itself, hashes its bytes, parses its source outlines directly with fontkit and loads one static normal400face under fresh CSS families. It imports no typography normalization or oracle model helper. Recorded browser: Chrome157.0.8103.79 on macOS. Data: `review-two-size.json`.

Source Serif4normal400:

- Raw file: `prototype/dist/assets/source-serif-4-400-normal.woff2`.
- SHA256: `02194deb92d3975dd30e11a3824a1f1db32b48c93654e60560cb81ce8e7b5f95`, equal to the manifest resource.
- Units per em1000; CSS cap metric670; actual x outline492; x advance569; reported x metric475; no variation axes.
- FontFace descriptors: loaded, normal style,400weight, size-adjust100%, normal variations. Synthetic styling was explicitly disabled in the independent probe.

From the adopted contract, a reference sizeS targets an x outline height `S *1118/2048`. Using raw independent source data, the effective em factor is `f=(1118/2048)*1000/492 =1.1095496697154472`, the cap-height CSS adjustment is approximately0.743398, and expected x advance is `S*(1118/2048)*569/492`. This derives the expectation without production output.

LetA=`16*15/14`=17.142857142857142 andB=`16*2**.25`=19.027313840043536. A is the nominal MUI large-button size at base16. Expected advances are10.82286449259582 atA and12.012585628684912 atB.

| History/checkpoint | Actual advance |
|---|---:|
| Fresh family, A first |10.828125|
| Same family, thenB |12.015625|
| Same family, back toA |10.828125|
| Different fresh family, B first |12.015625|
| That B-warmed family, thenA |12.015625|
| B-warmed familyA, same-byte fresh aliasA, original familyA |12.015625 →10.828125 →12.015625|
| B-warmed family at64*A, divided by64 |10.822998046875|
| OriginalA again after the64x read |12.015625|

At the badA checkpoint, computed family/size/weight/style/adjustment remain correct:17.1429px,400,normal,cap-height0.743398. The actual x advance exceeds expectation by1.1927605074041807px, far beyond ordinary layout rounding. Both the good and badA have the same CSS em width17.140625 and computed unitless1.25leading21.4286px. This also separates font text-layout scale from the reference CSS box.

The family alias is a valid CSS FontFace containing identical bytes, not a replacement design. ColdA passing and hotA failing refute a source-outline or formula explanation. The existing parent `native-advance.json` and `alias-advance.json` additionally show an unstyled x span inheriting from the actual native MUI label exhibiting the same bad/good/restored pattern. The pure-CSS reproduction removes MUI, serialization and copying computed properties as necessary causes.

Precision: this witness measures glyph advance. It proves text-layout state sensitivity; it does not itself measure literal raster x-height, glyph ink mass, or the native control's entire paint. Cap metrics and native inherited advances corroborate a changed effective scale, but those observations should not be renamed as direct pixel-height measurements.

## Chrome history sensitivity differs from Firefox precision

I inspected the completed primary `cache-all-*.json` files; I did not rerun the sweep. Derived paired summaries are in `review-cache-all-summary.json`. Each source file covers102actual resource/style/weight faces, five reads per mode,510reads per mechanism. The synthetic italic entries added by `codeAnchors` are not extra loaded resources in `codeFontSources`; this distinction matters when quoting counts.

| Engine/build | SameA affected by priorB, threshold0.025px | Maximum absolute cap-path error | Maximum face-adjust/direct-em error |
|---|---:|---:|---:|
| Chrome157.0.8103.79 |94/102faces|3.837913px|0.014462px|
| Firefox157.0 |0/102faces|0.302177px|0.017273px|
| WebKit26.5 |0/102faces|0.015616px|0.015616px|

Chrome's largest paired history delta is3.828125px. For Source Serif400, coldA and A-afterB within an A/B/A family both read10.828125; B-first/A in a fresh family reads12.015625. Firefox's Source Serif400 reads10.81666565 regardless of these orders;700reads11.44999695 regardless. Therefore Firefox's original-size cap/FSA precision behavior must not be described as reproduction of Chrome's history-sensitive failure. The installed engines/builds and finite file catalog are the demonstrated scope.

## Oracle challenge and repair location

Enforcement/formulation challenge: a large-font ideal-scale observation can pass while an original-size native role uses different text-layout geometry. The independent witness distinguishes those two observations. Ideal normalization and actual original-size rendering are different checkpoints; the former cannot stand in for the latter.

The accepted law in `integration-controls.oracle.test.ts` promises actual lowercase matching for a measured exact selected native face. `model()` derives the native role coefficient (MUI large15/14), its selected weight and Inter x target from authored settings. `integration-control-geometry.ts` records original-size DOM cap units and reconstructs x with an independent64x Canvas read. `current-actual/summary.md` is registered RED at that check for Source Serif400:7.77928877 versus7.02082717 after shrinking. The sampled neighboring authored mutant is blocked, not killed; no mutation-closure claim is supported by that RED run.

The initial cap/Canvas measurement required challenge because it could have been malformed. Native inherited x advances, same-byte aliases and the independent pure-CSS witness now support a browser-rendering premise failure as well. Keep a direct original-size advance/paint receiving observation when testing alternatives, rather than trusting a single metric-unit conversion. A future reusable history grammar should explicitly vary warm-size order, same-family reuse and A/B/A transitions, including nearby sizes around the effective-em collision. A fixed Source Serif example alone would not cover the class. Current arbitrary base/update histories do not explicitly represent the ambient browser font-cache premise.

This does not adopt a different visual-size algorithm. The formula predicts the cold-family result correctly. It also does not justify freshening family aliases on every observation as an oracle fix: that changes the premise and bypasses the production history being investigated.

## Candidate mechanisms and reference-geometry risks

The independent two-size probe tests the same factor through FontFace `size-adjust` and explicit physical font size, with CSS `font-size-adjust:none`. Both giveAadvance10.828125 in B/A order.

| At referenceA | Face `size-adjust` | Direct physical size |
|---|---:|---:|
| Computed CSS font size |17.1429px|19.0209px|
|1em width |17.140625px|19.015625px|
| Computed leading for unitless1.25 |21.4286px|23.7761px|

Face adjustment retains nominal/reference CSS em and the tested explicit/unitless leading relationship. It changes font metrics and glyphs at face selection; native input minimums, `normal` leading, trim edges,1ex/1cap and metrics overrides still require actual receiving evidence. Existing helper `createControlLabelStyle` mixes reference em values,1lh and selected1cap; `controlMinimumHeight` uses reference em; `createControlInputStyle` reconstructs its baseline from a supplied computed size. Those relationships must be observed after replacement, not assumed from x width.

Direct physical size changes current reference geometry by the face factor. For this witness, naïvely reading its new computed size as the reference would shift the baseline target by about0.683px and increase unitless leading by about2.347px. Native em-based padding, profile floors, frame dimensions and icon spacing can change as well. Keeping authored reference pixels/leading separate from the physical rendering em could repair that, but it is an architectural change, not a drop-in scalar substitution. Emphasis and nested code must not multiply the physical correction repeatedly.

Face adjustment needs control of actual font sources/descriptors. Existing `CodeFontAnchor` records design-unit measurements and resource identity; a resource hash alone cannot emit a FontFace source. Aliases must retain original source provenance, selected weight/style/variation and the applied descriptor. Different exact faces can need different factors; missing500/italic evidence remains unverified even if the browser synthesizes a visually plausible result. The original CSS adjustment must be disabled on normalized aliases to avoid applying the correction twice. Any existing protective/fallback metric overrides and Unicode-range source split must be preserved and checked with descriptor scaling, rather than inferred from unchanged bytes.

The native-component prototype planned by the author is the right next receiving boundary: same nominal roles/reference line height, em-based frame/insets/baselines, actual original-size inherited advances/paint, exact-face identity, repeated sizes/font swaps, input editing/placeholder and protected bounds. This review does not adopt that implementation or certify those observations yet.

## Checklist v1 disposition for this investigation

- ORC-001: actual selected-face x matching is adopted; CSS cap representation is an implementation mechanism. Reference-size/actual-size/ideal-size claims and finite limits are distinguished here.
- ORC-002: independent raw-file reconstruction and pure-CSS rendering do not use production semantic helpers.
- ORC-003: existing oracle model/driver/check path was traced; no executable law or oracle changed by this reviewer.
- ORC-004: no history grammar changed. Future reusable repair needs size-order/reuse dimensions rather than only a pinned example.
- ORC-005: registered RED exercises actual adapters; independent probe removes the adapter as a necessary cause. Pure-CSS widths alone do not certify all native geometry/paint.
- ORC-006: current sampled mutant is blocked by RED. This investigation claims no production/oracle repair or defect closure, so no new successful calibration/mutant kill is claimed.
- ORC-007: no generated campaign changed; primary registered replay remains available. Independent execution is a bounded discriminating probe, not a substitute campaign.
- ORC-008: no model state changed. Family/size history is now a demonstrated production-host distinction; a future history model must account for it.
- ORC-009: glyph advance, inferred effective outline scale, ideal scale, CSS em and literal paint are named separately.
- ORC-010: independent browser closed in finally; original RED and raw primary evidence retained, no failure reclassified as success.
- ORC-011: materially different raw glyph-advance formulation supports the failure behind cap/Canvas reconstruction. This is the key second formulation.
- ORC-012: decisive source/evidence hashes saved in `review-source-snapshot.json`. Scratch investigation only; carry evidence into a versioned record with a future repair. No bug-class closure claim.
- ORC-013: original and swapped size orders plus alias restoration distinguish state-dependent rendering from a wrong constant formula. Numeric collision boundary itself is not fully characterized.
- ORC-014: supplied byte identity and descriptors checked. Fresh-alias alternatives have not yet passed actual native receiving under the current production path.
- ORC-015: no important property changed; no new declared reach claim. Cache-sensitive host state is a newly identified reach dimension for future repair.
- ORC-016: no oracle file edits or ordinary tests inserted. Scratch scripts remain probes.

No new implementation, law, measurements, font assets, or perceptual-size algorithm were adopted. The outstanding work is a production rendering mechanism and receiving proof, while preserving the existing normalization target and reference geometry.
