# Independent native-input normalization premise review

Review date: 2026-11-22. Scope: the oracle-only premise repair in `oracles/native-input.oracle.test.ts`, `native-input-fixture.tsx` and `native-input-driver.ts` in `/Users/kyle.mathews/programs/typography-next`. Reviewer made no repository edits. Read `oracles-review/SKILL.md`, glossary and checklist v1 in full after handoff. This is an independent child-agent review, not the author's self-review.

Reviewed working-tree snapshot based on HEAD `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856` (work is uncommitted): oracle SHA256 `579ba390c31059657cc117acf3a0a6035a0f441b4e753d2a9abd1693a6d668ae`; fixture `3e59e848b2d34eb67731e7693d8bda3369bc3a1ad4d7973cbd7a131b067b13e9`; driver `f9fb668cbd3487277bd39aa18f5678332c1815dedafe515cf1e874aeb67cf1d1`.

## Verdict at this snapshot

Not ready to call GREEN: the repaired targeted Firefox placement run is RED, 9/13 selected tests. The new physical observation falsely rejects even Inter because the original-size CSS cap metric is quantized. Production baseline placement appears correct in the bounded direct probe. This is a measurement-premise defect, not evidence of a native-input runtime regression. A bounded alternate measurement experiment supports a repair, pending its implementation and actual oracle rerun.

The high-level repair is justified: the adopted law normalizes actual lowercase outlines. Requiring every font's generated adjustment ratio to equal Inter's cap ratio rejects valid implementations; Work Sans legitimately uses `cap-height 0.720586`, while Inter uses `0.727539`. Raw selected-face outlines are a sound independent input for the paint reference. Baseline, frame, inset, editing and paint checks were preserved; existing histories, runs and fixed seed were preserved. Missing exact faces are explicitly unverified, rather than certified with the regular face.

## Rebuilt observation and bounded probes

From the adopted normalization law alone, Inter at authored 16px should have ideal lowercase height `16 * 1118/2048 = 8.734375px`. Radix size1 at base16 has authored size `16/sqrt(2)` and expected ideal lowercase height approximately6.1756px. With a30px frame its reference baseline is `(30 + (16/sqrt(2)) *1490/2048)/2`, approximately19.116px.

The driver compiles real Radix/MUI themes, mounts actual native inputs, invokes real control normalization, then records both correction passes and synchronized runtime/value/placeholder phases. The new lowercase collaborator copies the input's selected font settings to a hidden span, measures64cap, and converts cap height using source `xHeight/capHeight`. The check compares status, resource and lowercase independently of the generated CSS ratio. The baseline target remains independently derived from authored size and the Inter reference cap.

Direct Firefox `renderNativeInputs` probe at base16, leading1.25, regular profile, weight400, no override/update produced correct synchronized baselines in both Inter and Work Sans: Radix19.11667/24.89999/30.81667 and MUI25.81665/33.81665/33.81665. It produced the following ideal-lowercase observations:

| Family | Computed size | New64cap observation | Expected ideal height |
|---|---:|---:|---:|
| Inter |11.3125|6.00268456|6.17547607|
| Inter |13.4531|7.09067100|7.34402627|
| Inter |16|8.72890371|8.73437500|
| Work Sans |11.3125|5.99747499|6.17547607|
| Work Sans |13.4531|7.49999971|7.34402627|
| Work Sans |16|8.49747513|8.73437500|

A separate standalone Firefox experiment loaded the same exact raw font bytes and compared original-size64cap with a probe at64 times the font size and width1cap, divided by64. The latter agreed with the theoretical normalized size within0.004px at sizes8.48438/11.3125/13.4531/16. Examples: Work Sans16 gave8.73441407; Inter11.3125 gave6.17541811. Scaling by1024 hit a browser large-font clamp and is unsuitable. Trusted anchors put the largest effective used em in the current max22.5px *64 catalog domain at approximately1898.78px (Josefin Sans400), so the scaling bound needs documentation and a max-domain witness.

A glyph-width collaborator at the original small font size also differed (Work Sans16 gave an x-height equivalent8.50531576; Inter11.3125 gave6.0). Therefore the64x probe establishes ideal normalized font scale, not exact raster ink height at the original size. Browser size/hinting quantization must not be described as absent. Existing raster paint comparisons are still necessary.

## Findings

1. **P1, confirmed by execution: original-size64cap is not an exact physical scale observation in Firefox.** Authority: adopted normalization law and the oracle's0.1px comparison. Smallest demonstrated exact-face witness is Inter at8.48438px; expected4.63160979, observed4.36445185. Even ordinary Radix size1 at base16 fails. Repair the collaborator at a controlled large scale and document the ideal-scale/raster distinction; retain raster checks and original tolerance. This is not grounds for changing production font normalization or loosening the tolerance.
2. **Evidence incomplete: current sampled gap run judges no owned mutant.** Both reports select `createControlLabelStyle`, while this oracle owns only `createControlInputStyle`. Their provisional `0 gaps` output has one unowned warning and zero kills. Do not cite this as helper mutation coverage. Select an owned helper mutant after baseline GREEN and classify its actual comparison outcome. The corrupted-lowercase calibration is present but was not independently observed GREEN in the reviewed run.
3. **P2, read from source: lifecycle branches do not verify the new lowercase/provenance promise.** Responsive and real late-load rows are checked for baseline placement; responsive also checks font and22px size. The new exact/missing metadata is recorded there but not compared. This predates the repair's basic lifecycle structure, but the opening claim about loaded visible reference size should be limited to the main phases until a receiving witness checks the adopted normalization premise after these events. An actual late-font family is deliberately invented and absent from the anchor registry; it should remain unverified rather than imply exact face proof. No new product policy is proposed.

## Checklist v1 disposition

- ORC-001: authority and limits present; adopted x-outline sizing supports removal of fixed cap ratio. Ideal scale versus raster distinction and lifecycle limit need explicit wording.
- ORC-002: model uses authored size and independent raw font inputs; no production normalization helper copied. Paint reference also derives from raw inputs, not actual control adjustment.
- ORC-003: law/model/history/path/check prose present. Update64cap wording if collaborator changes.
- ORC-004: original generated domain/budget preserved; exact/missing dimensions have semantic value. Numeric ranges and nearby invalid style/weight inputs remain excluded by grammar.
- ORC-005: real entry points and repeated checkpoints run; direct probe confirms. New scale observation currently invalid under browser quantization. Lifecycle size premise unresolved as noted.
- ORC-006: new corrupted-lowercase calibration is appropriate; actual successful calibration and owned mutant rejection evidence still pending.
- ORC-007: fixed seed20261122, random campaign and25runs retained.
- ORC-008: no mutable model state introduced; exact/missing is a source-evidence distinction witnessed by Inter400 versus Instrument Serif700.
- ORC-009: font-size adjustment, lowercase geometry and baseline target distinguished. Prefer explicitly calling scaled result ideal normalized font scale.
- ORC-010: existing history/resource cleanup retained; direct probes closed browser/server. No capture/shrinking changes.
- ORC-011: a materially different glyph-width probe confirms original-size browser quantization; scaled cap probe provides alternate experimental evidence. Neither establishes literal raster lowercase equality.
- ORC-012: this report records current incomplete evidence. It lives in chat work, not versioned repository evidence; author must carry deciding evidence into a versioned record before a full audit/closure claim.
- ORC-013: exact/missing boundary has constructed witnesses; lowercase calibration challenges consequence. Actual bound rejection run remains pending.
- ORC-014: driver controls real loaded WOFF2 resources and actual host components. No claim about arbitrary system/fallback fonts is justified. Scaled-probe premise needs its own bounded receiving evidence.
- ORC-015: exact-face/missing-face constructed states added; all original39font states retained. New missing witness reaches MUI700missing while Radix continues to use400exact.
- ORC-016: no ordinary unit tests added; same oracle route used for histories/calibrations.

No production-first or budget-lowering shortcut observed in this narrow oracle-only change. No all-font/all-browser closure claim is supported by the targeted placement run. This report does not re-review the previously completed Base UI adapter slice.

## Follow-up: scaled collaborator and deterministic trace boundary

The author applied the64x-font-size /1cap collaborator and retained `atSizeLowercase` as an original-size diagnostic. Opening prose now explicitly distinguishes ideal selected-face scale from literal raster ink and browser hinting. This addresses finding1's demonstrated premise defect. The author's receiving run `native-input-premise-firefox-scaled/summary.md` passes13selected tests (403skipped); it does not establish a full39font/three-engine audit. The sampled source mutant remains unowned, so there is still no owned-mutant kill from that run. The report also contains13nondeterministic routes, investigated independently below.

A bounded direct Firefox probe compared identical public settings (Inter, base16, leading1.25, weight400, regular, no override/update). Ordinary repeat returns the cached outcome and has zero differences. To exercise the fixture again without changing any production setting, the probe supplied unused `__readOnlyProbeCacheKey` values; this field affects the driver cache key but no integration or fixture behavior. Three uncached executions returned identical geometry, paint, measurements and editing values/selections, except:

- Every `.loaded.family` incremented from `"oracle-late-0", monospace` to1to2 because `lateFontId++` is module-global.
- Raw native editor `long.scroll` varied while remaining positive: representative changes369→376,663→673,709→719, then719→709.

Full differences and unchanged public settings are saved in `native-input-determinism-direct.json` beside this report. All three executions returned `ok:true`, no errors.

The late-font alias counter is unnecessary fixture state. `lateFont()` deletes its FontFace after recording geometry, and each call constructs a fresh object. A stable test-owned family with a fresh FontFace can preserve the fallback-to-loaded event while making the trace stable. Verify this in the receiving oracle before calling the nondeterminism closed.

Raw horizontal scroll pixels are browser-owned and the accepted law only promises successful horizontal editing/scrolling (`scroll >0`), not a specific offset. A semantic `scrolled:boolean` observation preserves that allowed set and the existing zero-scroll failure boundary. If exact pixels remain useful, retain them as external diagnostics rather than treating their incidental value as contractual trace identity. Do not simply add a tolerance to the equality check or suppress nondeterminism warnings.

The responsive/late measurement boundary remains as in finding3: the placement check compares baseline in both branches and22px/Source Code Pro at the responsive checkpoint, but not exact selected-face lowercase/provenance there. The late alias deliberately has no registered exact anchor and remains unverified. Keep this limitation explicit; the new ideal-scale check is established in the main corrected/runtime/value/placeholder phases only. This is an evidence boundary, not a proposal to loosen typography behavior.

## Final independent disposition

This addendum supersedes the provisional readiness verdict above for the narrow premise repair. Earlier reports and direct-probe evidence remain intact. The reviewed change is ready within the targeted placement/native-behavior evidence below; no remaining blocker was found in the changed observation boundary. It does not certify full native paint, all39fonts in Firefox, all generated combinations, or arbitrary font loading.

Independently inspected final Firefox evidence in `native-input-premise-firefox-owned-final/`: nonprovisional baseline27passed,0failed,390skipped; unmutated repeated runs report0nondeterministic routes. One authored mutant of the owned `createControlInputStyle` adds3px to the baseline correction. The placement law rejects it on the reproducible fixed-seed exact-input-face route. The result is a law kill, not a setup failure, timeout, or crash. Read test-output reach records for the selected Inter/Work Sans and exact/missing histories in placement/native behavior, in fixed and random constructed campaigns. The selected run includes the added lowercase, horizontal-scrolling and selection calibrations.

Also independently inspected `native-input-premise-chrome-owned/`:27passed,0failed,390skipped,0nondeterministic routes and the same owned mutant rejected by placement. These are targeted receiving runs. They do not turn skipped paint histories into passing paint evidence.

After both fixture fixes, independently executed the same public Inter settings twice without the result cache. Entire returned traces were identical, with no runtime errors. Long editing observations retained expected text and selection98 and reported `scrolled:true`. The late family was consistently `"oracle-late", monospace`; its exact resource/lowercase evidence remained visibly `unverified/null`. Raw direct evidence is `native-input-determinism-final-direct.json`.

The changed scroll boundary is sound: the driver records whether native `scrollLeft` is finite and positive, and the check requires that fact. The adopted promise allows any positive browser-chosen offset; it never promised a particular pixel value. This preserves the no-scroll failure boundary, adds finite-value protection, and removes incidental pixels from trace identity. The new calibration corrupts that boolean tofalse and binds it to the native-behavior law. The stable late alias still constructs a fresh FontFace and deletes it after recording the loaded checkpoint; it removes unused fixture state without avoiding the fallback-to-loaded event.

Final source SHA256 values, also recorded with evidence hashes in `native-input-final-review-snapshot.json`:

| Source | SHA256 |
|---|---|
| `oracles/native-input.oracle.test.ts` | `3d1d9d62d312b054f022a3877e0939ce0089bd310dbec99110960331e9f32a0c` |
| `oracles/native-input-fixture.tsx` | `162e87e77df9208e90c25216d157f20b8accf19df526d7c26e43a34151a8416d` |
| `oracles/native-input-driver.ts` | `f70ee46af03a34ab6e558951af78e3411e21ea0a917bf0e22899b07ac75238e6` |
| `src/typography/control-layout.ts` | `7b2895f781755aaef87351dae3ec820232ef708638db6c637e12dbde6f1c9d44` |

The last oracle change was prose-only: executable `law.limits` now mirrors the loaded-role-only exact lowercase/provenance boundary. Responsive/late branches retain baseline checks; responsive also checks size/family. Their exact lowercase/provenance behavior remains unresolved. This is stated in both opening scope prose and `law.limits`, rather than hidden behind a general font-loading claim. This review does not declare that unresolved boundary fixed.

Final finding dispositions:

- Finding1, invalid original-size cap observation: repaired by bounded64x-font-size collaborator; original-size diagnostic retained, ideal-scale/raster distinction explicit. Targeted receiving comparisons are GREEN.
- Finding2, missing owned-mutant evidence: repaired for the stated baseline-offset boundary by one reproducible owned mutant law kill in both Firefox and Chrome. This is not a full mutation sweep or proof of every normalization implementation fault.
- Finding3, responsive/late exact-face evidence: remains unresolved and explicitly limited. No lifecycle exact-normalization closure claim is made.
- Late-font counter and raw-scroll nondeterminism: repaired; final CLI repeated routes and the independent uncached direct comparison report no differences.

Final checklist v1 updates:

- ORC-001/003: authority and ideal-scale/raster distinction remain clear; lifecycle evidence limits now appear in executable metadata as well as prose.
- ORC-002: independent authored-size model and trusted raw selected-face inputs retained; no generated adjustment copied into expected results.
- ORC-004/007: no domain, budget, seed or constructed history removed; targeted run selection is explicitly distinguished from full campaign evidence.
- ORC-005: final receiving runs exercise real Radix/MUI native inputs. Main role phases check selected-face ideal scale/provenance; lifecycle limitation remains explicit.
- ORC-006: selected calibrations and owned3px-baseline mutant are observed through the oracle route; outcome classified as assertion/law rejection.
- ORC-008: no mutable model state added; removal of fixture-only late alias count preserves all promised continuations with a fresh face per event.
- ORC-009: ideal lowercase scale, original-size estimate, baseline and finite-positive native scrolling are distinct concepts and observations.
- ORC-010: stable alias retains fresh load/delete lifecycle; browser/server resources closed in independent direct probes. Raw historical failures retained.
- ORC-011: prior original-size glyph-width and scaled cap experiments independently expose browser quantization; no claim of raster-height identity added.
- ORC-012: deciding final source/evidence hashes recorded. This report still resides in chat work, so carry it or its decisive evidence into a versioned record before claiming a committed full audit. No all-font/native-paint bug-class closure is asserted.
- ORC-013: exact/missing constructed witnesses and corrupted lowercase/scroll consequences remain; owned offset mutant provides a nearby wrong-placement witness.
- ORC-014: real controlled WOFF2 resources and actual host components supply receiving evidence within the selected cases; arbitrary system/fallback and late exact-face premise remain outside demonstrated evidence.
- ORC-015: selected exact/missing/Inter/Work Sans reach observed; all original39font states remain in source, but were not all run in this targeted final check.
- ORC-016: changes remain oracle-route histories/calibrations, with no ordinary example unit test inserted.

All checklist triggers were evaluated. No requirement is dismissed as inapplicable to hide a finding; the no-production-change premise repair does not need a production-fix RED/GREEN sequence. It does retain original RED measurement evidence, corrected GREEN receiving evidence, explicit limits and a relevant owned-mutant rejection. No repository implementation edits were made by this reviewer.
