# Independent review addendum: arithmetic guards and inherited adjustment

Reviewed 2026-11-23. Scope: the strengthened `normalization-premise.oracle.test.ts` and inclusion in `font-size-repair.vitest.config.ts`; the judged production functions are unchanged. During review the parent removed the unused `fontSizeAdjustment` helper. I confirmed no remaining source calls/imports and that integrations retain their existing mechanism through fontSourceStyle/activeFontAdjustment, rather than that helper. I repeated the bounded pure probe after this cleanup. The initial `review-rendering.md` dispositions remain, including the unresolved raw inline font-size contract. No shared edits or browser campaign were performed. Exact load hashes and probe observations are retained in `review-premise-addendum-probe.json`.

The additions are mathematically valid and strengthen enforcement of the adopted finite-output and exact-normalization laws. No blocking finding in this delta. The new cases distinguish the final physical-size guard from the existing measurement-ratio guard; the inherited cap adjustment distinguishes an omitted reset from an explicit reset. These are enforcement additions, not new sizing or finite-output policy.

With cap=x=1, the measurement ratio is finite1118/2048 in both new modes. With unitsPerEm=MAX_VALUE, x/units=5.562684646268003e-309 and the subsequent correction is9.81357873425815e307, still finite; multiplying by any generated authored size9..72 yields Infinity. With unitsPerEm=MIN_VALUE, x/units is Infinity, the correction and final physical size are0. Thus the first mode reaches a finite measurement ratio and finite correction but nonfinite final result; the second reaches a finite measurement ratio but zero final result. The earlier cap/x overflow/underflow inputs stop before these final guards and cannot distinguish them.

The pure model correctly treats these deliberately unusable arithmetic cases as requiring a finite positive heuristic, without asserting exact normalization. It does not copy `exactFontRatio` or `physicalFontSize` classification; legal modes construct the premises. All old cases remain. The new modes and parent contexts are generated and individually constructed; runs100, fixed seed20261122 and unseeded campaign behavior are retained. The controlled inherited domain is three valid CSS values (none, cap0.8, ex0.7); arbitrary ancestor CSS and browser metric resolution remain outside this handoff projection.

The bounded probe loads the real strengthened model/driver/check, compiles source-level local variants, and calls those variants through createTextStyle. Actual production passes valid evidence under all three parents plus both final arithmetic boundaries. Removing only `Number.isFinite(physical)` yields an Infinity font-size rejected at checkpoint `style`; removing only `physical > 0` yields0px rejected at that same checkpoint. This is direct differentiation of each guard. The variants are local review probes, not registered mutation kills.

The inherited-context consequence is independent CSS inheritance: absence of an inherited property's declaration means the parent's computed value participates. Removing the `font-size-adjust:none` declaration passes the parent-none neighbor but fails cap0.8 at the exact projected lowercase target. The actual reset passes both. This provides a valid distinguishing witness for omission; the driver need not run a browser for that controlled style-handoff projection, and no actual browser ancestor/receiving claim follows from it.

The ex0.7 omission is rejected by the existing limit that pure exact projection has no reported-ex resolver. Do not cite that rejection as an independently calculated numeric mismatch: FontScaleAnchor's x is the actual outline and need not equal the CSS reported ex metric. Cap0.8 supplies the decisive numeric inheritance witness, while real-byte rendering remains the separate receiving instrument. This preserves the prior unresolved CSS-ex projection premise rather than establishing it by assertion.

Adding createTextStyle to ownership is appropriate because the reset originates at that handoff. It does not imply this premise property alone judges every profile/text-box behavior in that function; the composed configuration also runs geometry/theme properties, and full mutation auditing still needs to account for the combined owned behavior.

I read official summaries for run931a9a1fbe01 (full671 rendering baseline) and selected original-mechanism runfc0a47022cdf (original authored mutant killed by visible lowercase). I also read the strengthened audits: normalization rune0acaa3b007a has38 owned faults killed and0gaps, with42 unowned warnings; text-style run4cb841123375 has8/8 faults killed and0gaps; authored premise run2eca0447c557 has2/2 killed and0gaps. The normalization baseline runs60+98 checks and the composed text-style baseline851+98+1052 checks. Those results supersede earlier pending statements for those evidence items. They precede the unused-helper cleanup; the parent's after-cleanup rerun was still underway. These are scoped results, not whole-library or integration closure.

| Checklist v1 | Delta disposition |
| --- | --- |
| ORC-001 | Existing finite-output and exact-lowercase authority suffices; no invented new result policy. Limits name controlled parent contexts and final arithmetic controls. |
| ORC-002 | Algebraic boundary predictions and inheritance projection are independent of production guards; model does not import semantic helpers. |
| ORC-003 | New modes, prose, construction and check remain distinct and consistent. |
| ORC-004 | Grammar broadened; old domains retained. Both new arithmetic modes and all three valid parent values are generated/constructed. No quiet exclusion or reduced budget. |
| ORC-005 | Real createTextStyle path, style checkpoint and effective inherited adjustment are observed/projected; no browser paint claim. |
| ORC-006 | Independent guard-deletion and omitted-reset probes reject at intended checkpoint. Official strengthened owned-fault audits and authored checks are green as recorded above; after-cleanup rerun remains pending. Existing malformed-CSS calibrations retained. |
| ORC-007 | Same100run budget, fixed seed and unseeded framework route retained. No standalone raw property runner added. |
| ORC-008 | No stateful-model equivalence change; mode and parent are input dimensions. The cap-parent neighbor justifies the added context distinction. |
| ORC-009 | Measurement-ratio versus final physical-size arithmetic and inherited versus local adjustment are explicitly separated. |
| ORC-010 | Pure probe leaves no host resources. Existing failure checkpoint/law preserved. |
| ORC-011 | Actual independent algebra and source-level guard variants distinguish the suspected shared blind spots. Browser CSS-ex receiving remains unresolved. |
| ORC-012 | This addendum records all delta outcomes and references unchanged initial dispositions; parent must version decisive evidence with final results. |
| ORC-013 | Each new final guard has a reaching witness and a valid finite neighbor; inherited cap and none distinguish omitted reset. |
| ORC-014 | Inheritance is a controlled CSS semantic premise at handoff; no browser receiving or native editor claim. Real-byte rendering is separate. |
| ORC-015 | New arithmetic and parent states have constructions; official reach output remains to be appended by parent. |
| ORC-016 | Oracle files remain law-only; local bounded script is outside the oracle files. |
