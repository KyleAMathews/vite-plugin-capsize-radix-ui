# Font normalization investigation — November 23, 2026

Research only, based on dirty HEAD f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856 and @tanstack/oracles6d05f05. Source probes, exact resource identities, original registered Source Serif failure and independent reviews are retained. No font-size target, production normalization algorithm, source font or human study was changed.

Exact Source Serif400 CSS reproduces a Chrome157 original-size, order-sensitive glyph advance: fresh A/B/A is correct, but B/A keeps B's larger advance at A. Registering the same bytes under a fresh family restores A. The original family remains wrong while a64x-derived measurement agrees with ideal scale. The font-cache explanation is a hypothesis; history sensitivity is measured. Do not replace actual-size evidence with magnified measurement to clear this defect.

The102face sweep records94order-sensitive Chrome faces. Firefox157 has stable original-size discrepancies but zero order-sensitive pairs; WebKit26.5 has zero such pairs and small measured error. These are layout advances, not painted x-height/clipping evidence.

A scratch FontFace size-adjust alternative preserves nominal CSS em/leading and supplied glyph source. Native Chrome/Firefox matrices each contain384rows per mechanism, of which312have exact normal400/Inter500evidence;72missing500requests stay unverified. Maximum exact original-size advance error: face0.01353px vs cap1.19273px in Chrome; face0.01250px vs cap0.28629px in Firefox. Frame/label/baseline paired differences are at most1/64px Chrome and0.00098px Firefox. WebKit follow-up is bounded to Source Serif16, not the full matrix.

Independent native inherited-x receiving confirms the external copied-style result in a bounded Source Serif Chrome label. It does not establish editable-input paint, clipping, source-loading lifecycle, missing-face policy,700/italic/variable-instance coverage or cross-OS behavior.

Earlier prototype metadata read mounted.ok, which does not exist, and the unchanged fixture's caps/Canvas comparator cannot judge adjusted aliases without accounting for their descriptors. Corrected follow-ups record mounted.status and explicitly label those unused outputs. Original files/reviews remain historical evidence, not silently repaired claims.

The candidate source compiler/registry boundary remains a proposal in research/asset-boundary-proposal.md. No public source API or lifecycle law has been adopted. Build-time faces, a runtime registry and physical CSS sizing have different costs. Source/provenance, once-only normalization, missing assets and loading ownership need oracle-first design before implementation. Glyph protection is a separate operation from face size adjustment.

Read the independent review-source-serif.md and review-native-face.md reports for scopes and uncertainty. A scratch sweep is not a registered oracle GREEN or mutation kill. The lossless review ledger stays local and uncommitted.
