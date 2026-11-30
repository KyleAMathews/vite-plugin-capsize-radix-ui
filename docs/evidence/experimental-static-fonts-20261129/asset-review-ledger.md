# Asset review evaluation ledger

Append-only local review record. No git commit exists for this isolated copy; reviewed source hashes are in `reviews/reviewed-source-sha256.json`, and each follow-up pins the current source with its evidence.

## R001 — parent async identity hazard

Raw claim: “Parent source read found an async identity hazard worth probing before final: hash asset.bytes is checked before await import(codec/parser), but Buffer.from(asset.bytes) and later asset fields/descriptors are read afterward. A caller can mutate supplied bytes or asset properties immediately after invoking this async function, possibly yielding ready with requested old provenance but decoded/measured new bytes. Snapshot requested input/bytes/descriptors at entry or return unverified on drift; preserve whatever exact-source contract requires.”

Location: `prepareStaticFontAsset`, source import/decode boundary. Severity was not supplied. True on the pre-fix source: retained RED covers resource/request/strategy/display/range mutation. Action: `fixed-now` on the current snapshot through synchronous copying, with17 focused tests and5 authored regression kills. Lasting value: async exact-source and input ownership histories. This reuses the adopted exact-resource law.

## R002 — parent OpenType name ordering

Raw claim: “Also challenge name-table validity: appended mandatory Windows409 records may leave records unsorted by platform/encoding/language/nameID, despite OpenType ordering requirement. Deterministic valid sorting is internal, not a global serialization law; an artifact validity check can independently parse/sort keys. Keep source immutable.”

Location: `privateNames`, mandatory-record append. Severity was not supplied. True on all3 original normal400 resources. Action: `fixed-now` by numeric tuple sorting, with retained RED/GREEN and unsorted-source mutation kill. Lasting value: required name-table validity enforcement while keeping other representation choices free. Cross-reference R003 for the distinct mandatory table-validity gap.

## R003 — independent checksummed malformed metrics witness (P2)

Raw parent delivery: “Reviewer confirmed P2 checksummed malformed source: hhea.numberOfHMetrics65535 > maxp.numGlyphs518 with hmtx2072bytes returns ready and final retains it. Repro/evidence under reviews/malformed-witness.mjs/json. Please read exact repro, retain raw finding in your local review ledger, add cross-table mandatory validity histories first and RED before simple structural repair. Keep scope bounded to mandatory glyf/maxp/hhea/hmtx/head/OS2 premises needed by this selected TrueType path, not a general font validator.”

Location: `readTables`/`prepareStaticFontAsset`, cross-table mandatory TrueType premises. Disposition: `confirmed-open` from the supplied reviewer witness, pending local reproduction/oracle family and repair. Action planned: independently rebuild valid checksummed fault sources, extend the structural dimension before changing production, retain RED, then reject mandatory structural inconsistencies. Lasting value: source legality boundaries instead of only unparseable-byte controls. Authority: existing visibly-unverified malformed/static-source promise.

## R004 — independent unique-name enforcement concern

Raw parent delivery: “Parent also accepts reviewer enforcement concern nameID3 distinct across resource identities: wait for exact surviving-source witness they are preparing, then strengthen metamorphic identity check without prescribing ID string format. Old campaign can finish separately; don't overwrite its evidence or claim its hashes final after repairs.”

Location: private unique identity/nameID3 oracle observation. Severity was not supplied. Disposition: `confirmed-open` as an enforcement concern pending exact surviving-source witness; do not infer a production defect from the concern alone. Action: wait for the promised witness, then strengthen the existing private-identity law across different exact resources without fixing string representation. Lasting value: collision observation for unique font identity.

## Review intake update

The full independent review is retained byte-for-byte as `review-evaluation/RAW-REVIEW.md` from `reviews/REVIEW.md`. Formal findings1 and2 map to R003 and R004 without merging them. R004 is now confirmed as a coverage defect, not a product defect: baseline artifact property27/27 passes, and a constant private nameID3 projection also passes27/27. Proposed fix is the review's cross-resource/per-locale decoded ID3 relation, with no spelling/format requirement.

The report's Chromium follow-up was blocked by a sandbox MachPort launch failure; this is setup-only and makes no browser rejection claim. Its independent final-font directory/alignment/table/global-checksum checks and re-preparation probes are positive evidence, with original bytes56,124→prepared56,560. Re-preparation's fresh identity is accepted behavior; byte idempotence is not a law. The raw probe table includes candidate head/hhea/maxp/OS2 premises, but only checksummed independent neighbors will count as confirmed source-structural findings. Head flags and full optional-table/font-validator semantics are outside this narrow repair.

## R003/R004 unchanged-source oracle results

On reviewed production SHA256 `e3b4701b5c23735a081bfdde9885687d50140ec995f352946447879d9aab5b8b`, the expanded mandatory-structure oracle has171 tests:96 direct law failures,74 passing tests and1 calibration clean-baseline failure. Every constructed input independently reconciles all table and whole-font checksums. The model reads actual source facts; it does not infer a verdict from labels. The family is a finite product of3 real normal400 sources, short/long loca and28 header/count/length edits. The exact65535/518/2072 witness is included alongside one-above-glyph count, zero metrics, required/one-short lengths, descending/out-of-glyf loca and supported OS2-v5 extension controls.

R004's strengthened artifact oracle passes30/30 without projection (27 real artifact histories plus framework/calibration tests). Against the review's unchanged constant-ID3 source projection it now has27 direct artifact-law failures,2 framework passes and1 calibration clean-baseline failure. Added Unicode/Japanese locale records exercise equal logical ID across locale records; distinct sources are paired at the same requested weight/style. Decoded strings, not a naming spelling or table-record order, determine the relation.

## Neighbor findings from R003's causal family

Each item below is `confirmed-open` pending the shared structural repair and regression kills; each was certified ready on checksummed source despite violating the named mandatory premise. They are separate observations cross-referenced to R003, not discarded as duplicates:

- R005: zero `hhea.numberOfHMetrics` with nonzero glyph count.
- R006: nonzero first reserved hhea word at offset24.
- R007: nonzero second reserved hhea word at offset26.
- R008: nonzero third reserved hhea word at offset28.
- R009: nonzero fourth reserved hhea word at offset30.
- R010: unsupported head table version2.0 for this selected path.
- R011: nonzero head glyphDataFormat.
- R012: unsupported hhea table version2.0.
- R013: nonzero hhea metricDataFormat.
- R014: maxp version2.0 for glyf TrueType outlines.
- R015: zero maxp glyph count with the complete source glyph/cmap payload.
- R016: OS2 version5 advertised with only96bytes (requires100).
- R017: unknown OS2 version6, outside the selected supported formats.
- R018: a metric count exactly one above the actual glyph count.
- R019: source loca last offset reset below its predecessor (descending end).

The input-shape cases already rejected by the parser remain passing controls, not new defect claims. The source constructor's original/long-loca/OS2-v5-complete and exact required-length cases remain positive controls under the mandatory predicate. No glyph-instruction or optional-table validator is inferred from this evidence.

### Neighbor classification correction before repair

R019's earlier `confirmed-open` entry was an inference error: the actual expanded RED log shows no descending-loca ready failure, and that constructed history passes the rejection check on unchanged production. Disposition: `refuted` as a new product defect, with the descending-loca history retained as a useful positive exclusion control. The additional ready defect in the96 direct RED failures is R020 instead:

- R020 (`confirmed-open`): hmtx length exactly one byte below the count-derived required length is still certified ready, across all3 families and both loca forms.

The raw RED log and input predicates are unchanged; this correction changes the ledger classification, not the oracle or the source.

## Structural repair GREEN

The bounded repair now checks mandatory versions/data formats, nonzero glyph/metric counts with metric<=glyph, required hmtx bytes, loca count/order/glyf bounds and versioned OS2 minimum lengths before ready. It does not interpret arbitrary glyph instructions or optional table semantics. The unchanged171-test structural oracle is GREEN:30 supported source histories,138 contradictory histories,84 short loca,84 long loca and6 exact reported-count overflow histories; calibration and determinism also pass. All input checksums remain independently reconciled. R003/R005–R018/R020 remain `confirmed-open` until source-fault controls and final-neighbor receiving are complete; GREEN alone is not closure.

## Automatic audit intake

The parent authorized all471 installed automatic operators, partitioned by actual owning functions/configs, with at most2 contexts. The initial table batch has142 operators plus the reviewed structural authored regression. Its baseline is510 tests (171 structural and339 verification; irrelevant property tests skipped by the owning config). The batch is pinned to source323ff291fbd8932796a16c53d0821473b53c4e133901862a9a619e0596561462. At25/142 judged, seven gaps triggered the design-grammar instrument for readTables. `READ-TABLES-DESIGN.md` records parts/causal witnesses/adjacent forms before any response histories. A gap is not pre-classified as a product defect or an allowed alternative without a public-input probe.
