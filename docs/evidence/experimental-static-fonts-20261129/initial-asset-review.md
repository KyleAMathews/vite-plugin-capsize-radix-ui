# Independent review: selected static-font preparation

Reviewed 2026-11-28 in the isolated asset copy. **Changes requested:** one confirmed malformed-source product defect and one confirmed naming-oracle enforcement gap. Source hashes are pinned in `reviewed-source-sha256.json`; production `static-font-asset.ts` was `e3b4701b5c23735a081bfdde9885687d50140ec995f352946447879d9aab5b8b`. This report describes that snapshot, before any response to these findings.

I read the installed oracles-review skill, glossary and checklist in full; ASSET-PLAN.md, ASSET-PREPARATION.md, REPORT.md; the overnight plan; asset-followup README and the adopted apparent-size authority. I reviewed the new preparation, build exports, model/oracles/config/tsconfig, receipt script and available retained reports. I changed only files under `reviews/`, used existing Node dependencies, and did not install, change reviewed sources/oracles, change symlink targets, commit, push, publish or delegate.

## 1. [P2] Reject a structurally impossible horizontal-metric count

**Product defect, run.** `src/typography/static-font-asset.ts:64–82` checks selected table lengths, header magic and UPM, but does not establish the required relationship between `hhea.numberOfHMetrics`, `maxp.numGlyphs` and the available `hmtx` data. The sizing-corpus parser does not establish that relationship either. Consequently a malformed source is returned as a ready private font, with the malformed relationship retained in its final bytes.

The authority is ASSET-PLAN's malformed-source rejection and valid artifact boundary, plus the OpenType `hhea`/`hmtx` structure: `numberOfHMetrics` cannot exceed `numGlyphs`; the table must contain the corresponding long metrics and remaining side bearings. This is a concrete mandatory structural condition, not a request for a complete OpenType validator.

Smallest retained witness: decode the real Inter normal 400 resource; change only `hhea.numberOfHMetrics` from 518 to 65,535; repair all table checksums and the whole-font checksum; pass those exact bytes with their new SHA256 and the selected strategy. There are518 glyphs and2,072 hmtx bytes. Preparation returns `ready`, and the decoded final WOFF2 still contains65,535 metrics,518 glyphs and2,072 hmtx bytes. Both input and decoded output have checksum `b1b0afba`.

Replay: `node reviews/malformed-witness.mjs`. Evidence: `malformed-witness.json`, `malformed-hhea-source.ttf`, `malformed-hhea-prepared.woff2`. The raw repro is retained unchanged. A browser load follow-up could not launch Chromium inside the sandbox (MachPort permission error); this report makes no browser-rejection claim.

The current oracle misses this because its malformed grammar exercises broken/truncated bytes, directory bounds and duplicate tags, without cross-table structural predicates. Repair with an oracle-first dimension for actual metric counts/lengths and glyph counts, including valid and nearby contradictory combinations; classify the actual constructed artifact rather than an expected result keyed only by a fault label. Then reject the contradiction before returning ready. Preserve the original requested identity on rejection.

## 2. [P2] Check uniqueness of the private unique-name record

**Oracle enforcement gap, run; current product code is correct.** `oracles/static-font-asset.oracle.test.ts:375–424` checks family/PostScript identity, difference from original names, and preservation of nonidentity records. It does not require nameID3 (the unique font identifier) to distinguish different source resources. A constant private value therefore passes even though the approved preparation promises private unique identities.

The isolated `reviews/unique-name.vitest.config.ts` performs one in-memory source projection: replace `3: \`${family};experimental-upm-v1\`` with a constant private nameID3, leaving all reviewed source/oracle files untouched. The unchanged artifact property passes **27/27**; its 24 real artifact histories include different resources. `unique-name-run.log` records this survival and the transform-applied marker; `unique-name-projected-source.ts:104` retains the exact projected source. The other 354 tests were omitted only by this targeted probe's test-name pattern; this is not a claim that a full mutation campaign ran. `baseline.vitest.config.ts` supplies the paired unchanged-property run, which also passes 27/27 (`baseline-run.log`).

Repair with a metamorphic observation over decoded identity records: distinct source resources must have distinct private unique identifiers within each applicable platform/encoding/language record; the same input must remain deterministic; the equivalent private identity must survive the font's locale records. Do not require the current `TypeAsset` spelling, hash truncation, separator or table serialization. Add this projection as a replayable authored fault and require rejection through the artifact law. Production currently derives ID3 from its content-derived family, so this finding requires enforcement work, not a change to the naming format.

## Rebuilt observations and positive evidence

From the contract alone, Inter's exact reference measurements predict correction 1 and UPM 2048; private renaming changes its final resource hash while glyph/advance/shaping/hint payloads remain preserved. The model independently parses original outlines, predicts that UPM from direct ratios, records final table/outline observations, and checks the promised fields at the returned result. The selected static sources form a bounded finite product; no universal font/paint claim follows.

I independently checked the **final** receipt fonts with hashes `0ee55bd8…`, `3d330288…`, and `10288cd4…`. All final SFNT directories are aligned, all table checksums reconcile, and all whole-font checksums reconcile. Totals are 56,124→56,560 font bytes. Re-preparing each prepared file is ready and retains its UPM and residual correction: 2048/1, 813/1.0002303878811607, 971/1.0001298786047566. It creates a fresh resource-derived private name; this probe does not prescribe byte idempotence. Evidence: `probe.mjs` and `probe-results.json`.

The fixed call snapshot covers bytes, requested fields, strategy and deep range records before the first await. Production's normal private naming is content-derived; legal name records are copied, DSIG is removed, and preserved payloads are compared after encoding. The existing compiler body remains separate and byte-preserving; its only reviewed change is build exports. The preparation is explicit and Node-only, with no theme flag or forced residual 1. Browser entry sources do not import the Node build modules. Retained ESM/CJS fresh-Node receiving is appropriately limited to the current esbuild boundary.

## Checklist v1 outcomes

| Requirement | Outcome |
| --- | --- |
| ORC-001 | Authorities and limits traceable; malformed-source enforcement fails as finding1. |
| ORC-002 | Direct-ratio outline model and actual source/final table comparisons do not import production semantic helpers. Fontkit/wawoff2 are shared trusted parsers/codecs; this is stated. |
| ORC-003 | Contract, bounded histories, driver, independent artifact model and checks are distinguishable with opening prose. |
| ORC-004 | Real family/weight/style product and explicit finite faults are reconstructible; finding1 requires an additional structural dimension. No existing grammar was narrowed in this review. |
| ORC-005 | Public preparation and returned artifacts are exercised/observed. Missing unique-ID consequence is finding2. |
| ORC-006 | Retained calibrations and authored faults exercise named law routes; the new ID3 projection is classified as survival, not a kill. |
| ORC-007 | Not triggered by these bounded enumerated properties: no random generated property is claimed. |
| ORC-008 | Not triggered: no stateful model state is introduced, combined or removed. |
| ORC-009 | Source resource, parsed artifact and public measurement/provenance terms map clearly; no misleading model-only state found. |
| ORC-010 | Receipt and Node-entry cleanup paths are explicit. No shrink/capture failure issue observed in the bounded evidence. |
| ORC-011 | Independent direct-ratio formulation exists. Structural and identity challenges now have concrete second observations in this review. |
| ORC-012 | This record ties all applicable outcomes to source hashes. It is review evidence for an uncommitted isolated snapshot, not a claim of a versioned release audit or bug-class closure. |
| ORC-013 | Finite descriptor/resource/UPM and repaired async/name-order witnesses are retained; finding1 shows the malformed boundary is not closed. |
| ORC-014 | Node/model evidence is limited to real local bytes and existing parsers/codecs; no browser/paint/platform/provider handoff claim is made. |
| ORC-015 | Retained run reports enumerate required fault/family/async/name/module states; no invented reach counts used here. |
| ORC-016 | Reviewed oracle files use registered properties. Review probes and targeted projection remain outside oracle source files. |

The pre-delivery async and name-order repairs have retained RED→GREEN evidence. No law-after-code or production-first claim is inferred for the new optional API; its selected strategy was planned first. The 18 authored-fault campaign was still running during this review; prior 13 authored kills and five boundary kills are bounded evidence. A completed selected campaign, or 403 focused passing tests, would not establish a full automatic operator audit and would not close either finding above. I did not run a broad campaign, new native paint matrix, packed consumer, demo build, or complete OpenType validation.
