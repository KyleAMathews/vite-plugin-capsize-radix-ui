# Independent original-size rendering oracle review

2026-11-23 — `/root/review_native_input_premise`.

The screenshot/DOM measurement premise is sound for the independently rebuilt Source Serif 4 witness. I found no blocking measurement finding in the reviewed paths. The visible-size RED is a painted rendering failure, independently reproduced without earlier geometry instrumentation. This is an oracle-only review, not approval of a production fix or a claim that the entire font domain is repaired.

Read: pinned installed `oracles-review/SKILL.md`, glossary, checklist v1, the four requested oracle/input/driver files, source `createTextStyle`/normalization and exact-source fixture loader, and `docs/evidence/font-rendering-oracle-20261123/design.md`. No shared files were changed; production remains unchanged. No broad test campaign was run by this reviewer.

## Rebuilt law and observation

Source Serif 4 normal 400 has an x outline of 492 units, unitsPerEm 1000, and shaped advance 11475 units for 20 lowercase x glyphs. At A = 16*15/14 = 17.142857142857142px, the approved Inter reference implies x height A*1118/2048 = 9.358258928571429px and text advance 9.358258928571429*11475/492 =218.2642707425958px. Authored line height at 1.25 leading is 21.428571428571427px. B = 16*2**.25 = 19.027313840043536px establishes the larger-first history. These expectations use source shaping and authored inputs, without computed cap/ex units or Canvas measurements.

The actual driver calls production `createTextStyle` for a stable `history` family, a fresh `cold-N` family made from the same bytes, and an `ordinary` family at the independently derived physical CSS size. All receive exact weight/style descriptors with synthesis disabled. The stable family is never replaced by fresh-family evidence. Every phase is captured before Range/computed-style geometry reads; a trace retains observations for every phase, so the check sees the intermediate A after B.

At the smaller checkpoint after B, the stable production family paints 242px-wide ink while fresh/ordinary controls paint 218px-wide ink. Its Range advance is 242.25px against the independent 218.2642707425958px target; the fresh and ordinary Range widths are 218.265625px. The actual new check reports `visible lowercase` at checkpoint `rendered`, checkpoint 1/row 0. Cold A and A/B/A pass the same check; larger-first, replaced-node and retained-larger-sibling histories fail. All those bounded histories retain authored line height and two-line separation.

## Instrumentation-confound challenge

The scratch probe loads the real TypeScript driver and captures its real property/check functions, with registration disabled. For each of the five orders it runs both the normal path and a screenshot-only path that omits all post-screenshot Range/getComputedStyle reads. The PNGs from the two paths have byte-identical SHA256 hashes at every corresponding phase. Therefore the original-size painted RED in this witness is not created by earlier geometry reads. A screenshot necessarily asks the browser to render; this experiment rejects the concrete external Range/computed-style instrumentation hypothesis rather than claiming no internal layout work occurs.

Cold family selection, plain physical control and stable hot history stay separate. Fresh cold family passing does not replace a failing hot result, and ordinary physical CSS is independently constrained by the absolute source-shaped advance. Agreement of hot/cold alone would permit consistently wrong sizes; this oracle does not rely on that relation alone.

## Paint-only and allowed-representation challenges

A process-local paint-only fault adds a 12px black text shadow to hot/cold before screenshot. It leaves all three Range advances at 218.265625px and leaves the authored-line-height check passing. Actual screenshot ink width grows 230px versus ordinary 218px, and the actual visible checker rejects the painted bounds. This exercises the screenshot extraction and the real checker together; it is stronger than only corrupting a recorded paint number. It is a bounded review probe, not a registered production-mutant kill.

A separate process-local adjacent form emits direct physical CSS font-size and `font-size-adjust:none`, leaving authored pixel line height intact. It passes both actual check functions across all five orders. This confirms that the revised rendering law permits a physically normalized em and does not require today's cap-height CSS mechanism. No production file was edited and no implementation choice was adopted by this probe.

## Evidence status and limits

`review-rendering-probe.cjs` runs 16 bounded histories in Chrome, captures PNGs, compares paint and layout, and invokes the actual captured checker functions. It uses simple local verdict constructors after capturing registration; it does not pretend to be a registered `oracleProperty` campaign. The three preliminary loader failures were local setup failures, not kills or product failures. Corrected execution completed successfully. `review-rendering-probe.json` contains source hashes, exact face inputs, full phase values, verdicts and screenshot hashes; PNGs use the `review-rendering-*` prefix.

The author's primary `red/run-64291-1.jsonl` contains a registered `visible lowercase` violation on a larger-first Source Serif 400 history at `rendered`, with advance 240.75px versus 216.9922536738549px. The accompanying stream says stopped by SIGINT; I do not claim a completed baseline, complete reach, successful registered calibration set, full mutation campaign, or all-face/browser repair from that partial run. Parent owns final campaign/replay evidence and blocked-mutant status.

This review's independent live browser is Chrome 157. Source bytes/outlines are known inputs; the three browser families are registered from those bytes and successful FontFace loads. The checks establish this 20-x sample's advance, panel raster bounds and two-line leading, not all glyph outlines, every script, exact raster identity, native inputs, clipping protection, fallback lifecycle or perceptual-size calibration. The fixed black/white panels and DPR 2 extraction are explicit instruments, not a general screenshot parser. Font choice/weight shape, stroke darkness and visual taste remain outside these dimensional laws.

## Checklist v1 dispositions

| ID | Outcome |
| --- | --- |
| ORC-001 | Existing lowercase/leading authority traced to dated Kyle decisions and frozen design; source and numeric/raster limits explicit. |
| ORC-002 | Pure target uses source shaping; plain physical CSS is independent of production adjustment. Live screenshot-only and adjacent-form probes support the judgment. |
| ORC-003 | Contract, grammar, model, driver and phase/check logic distinguishable and explained. |
| ORC-004 | All real static resources are input dimensions; five orders, continuous bounded sizes/rises/leading and explicit invalid exclusions are stated. Independent original pair is reconstructible. No grammar narrowing observed here. |
| ORC-005 | Real `createTextStyle` used; screenshot and DOM facts retained at every phase. PNG equality rejects the named instrumentation confound. |
| ORC-006 | Real unchanged production fails actual visible checker; paint-only wrong design also fails while layout stays right. Registered calibration/campaign completion remains author's obligation; these probes are not registered kills. |
| ORC-007 | Fixed-seed/unseeded same-property machinery present. Primary inspected run is partial, so full campaign/reach is not inferred. |
| ORC-008 | No speculative browser-cache model introduced. Ordered size history distinguishes later observations; design explains that model choice. |
| ORC-009 | Hot/cold/plain are explicitly fixture roles; authored line height remains the public typography term. No ambiguous new production concept introduced. |
| ORC-010 | Existing scoped page lifecycle and combined cleanup used. Local probe closes host/pages; no cleanup-failure injection performed. |
| ORC-011 | Independent source-shaped advance plus ordinary physical CSS raster control supplies second formulation. Actual screenshot-only history checks the concrete shared-instrument risk. |
| ORC-012 | This report and source/raw hashes identify the reviewed dirty snapshot. Parent must preserve deciding evidence in its versioned evidence record; no bug-class closure is claimed. |
| ORC-013 | Original and nearby ordered histories distinguish cold/A-B-A from larger-first; pure physical adjacent form supplies an accepted alternative, shadow supplies rejected painted consequence. Broad threshold/raster-domain closure not claimed. |
| ORC-014 | Real loaded browser supplies the rendering premise; native component/input and fallback handoffs remain explicitly separate. |
| ORC-015 | Every declared face and order has a constructed history in source. Primary interrupted RED does not prove all required reach completed. |
| ORC-016 | Requested files use registered oracle properties; scratch review probes remain separate and are not called replacement oracles. |

No production-first shortcut occurred in this reviewed slice: production is unchanged and the new observation exposes RED. No full mutation closure or production readiness verdict is possible while the intended baseline remains RED. The next action is to retain the registered RED/review evidence, then change production under these laws and run the same registered checks.

Numeric correction: the source-shaped 20-x advance is 11475 units, including pair positioning, rather than 20 times the isolated 569-unit x advance. The executable probe/model already used the correct complete-string advance.
