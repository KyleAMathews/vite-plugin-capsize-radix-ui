# Independent model review: native shaping measurement repair

Reviewed 2026-11-24 by `/root/research_oracle_foundations` under the installed Oracles review skill, checklist v1 and glossary. Scope: the three changed oracle/instrument files, `shaping-repair/before/`, design and targeted receipts, the retained Work Sans replay, and the independent shaping diagnosis. No repository edit, new browser/SSR run, application build or campaign was performed by this reviewer. Pure esbuild probes loaded the source and exercised the actual helper/model/check with saved inputs and explicitly synthetic observations.

**Verdict: no outstanding model finding in this bounded repair slice.** The repair corrects the scale instrument's shaping premise while preserving the approved numerical sizing model, exact missing-face distinction and native role checks. The prior stale-law wording and duplicate-key findings are addressed. The completed targeted run is 20 passed/0 failed, with 472 unselected tests; the retained Work Sans replay also passes. These receipts do not certify the subsequent full four-file campaign or a complete mutation-gap audit.

## Contract and reconstructed observation

The existing adopted law is familiar Inter-reference apparent size under the provisional geometric score: 5/8 actual lowercase outline height and 3/8 frequency-weighted visible glyph width against Inter regular, with independent authored line height, spacing, profiles and frames. Kyle Mathews (`KyleAMathews`), 2026-11-23; see `docs/typography-engine.md`, “Reference sizing,” `docs/font-sources.md`, “Provisional apparent-size normalization,” and the existing apparent-size oracle. Lowercase heights may vary between fonts. November 22's control law supplies native size/weight and reference-placement semantics. Neither policy equates source-run advances or requires every font's x-height to equal Inter.

For the retained exact Work Sans400 source (`sha256:418b06936717d2e9b6c7a1fb61acb7e2f40030be4b230452f96505230e7b6b41`), the saved native Radix size1 select has complete text `Ågypqj`, 1,000 units/em, canonical x-outline height 500, nonzero tracking 0.0287451px, auto kerning and ordinary features/ligatures. The independently shaped default advance is 3228; the independently shaped tracked advance is 3268. The diagnosis establishes why subtracting tracking alone cannot restore an optional/contextual substitution.

From the preserved sizing contract, the expected lowercase height is 5.749024268513458px. From the independently matched source-run premise and saved browser width37.734375px:

```
matched observation = (37.734375 - 6 × 0.0287451) × 500 / 3268
                    = 5.746925397796818px
old denominator     = (37.734375 - 6 × 0.0287451) × 500 / 3228
                    = 5.818138847583643px
```

The corrected observation is about 0.002099px from the unchanged target; the old observation is about 0.069115px away. The unchanged .05px law comparison distinguishes them. This is an instrument correction, with no product resize, tracking change, source-font rewrite or tolerance relaxation.

The actual path remains instrumented public Typography/adapter compilation → plain configuration → loaded actual Radix/MUI components → `controlGeometry`/`observeSourceText` → the `controls` checkpoint. The numerical model derives role size, native selected weight and expected lowercase from authored settings plus exact external outline/appearance inputs. It does not derive its expected lowercase from the measured width, source advance, selected policy or inferred physical size. The separate native-role law still checks computed physical font size against its independent prediction, so this source-run sensor is not the sole size observation.

## Source evidence and feature context

`code-font-inputs.ts` retains the original default advance table and adds three source-only tables: tracked (`liga/clig/calt` disabled), unkerned (`kern` disabled), and their combination. Fontkit receives a fresh feature object for every text, avoiding mutation of a shared feature request. No browser width or expected lowercase target enters these tables.

The independent diagnosis records fontkit 2.0.4 and a separate HarfBuzz 14.6 source-shaping lattice on the decoded original resource, plus native DOM/Canvas/marker/feature/kerning/tracking experiments. The stored Blink source explains the tracked feature policy; it is explicitly not presented as a verified source-build mapping for installed Chrome. The actual browser matrix supplies the receiving premise for this configured browser and static source. This reviewer read those saved records and did not rerun their browser experiment.

The helper now selects one of the four tables from the observed nonzero/zero tracking and kerning-none/other supported kerning context. It records context, policy, source advance, text and resource. For an exact face, unsupported explicit features, nonnormal ligature/variation settings, unsupported stretch/word-spacing/kerning or nonfinite tracking produce a failed measurement premise rather than silently certifying default shaping. An absent exact face still produces unverified/null evidence. This is a fail-closed observation, not a grammar filter or skipped assertion.

The control check validates context and policy/advance consistency against the exact source table before comparing lowercase. It retains resource/status and missing-evidence checks. The observer and checker share the small table-selection classification, but the independent numerical expected result does not use the selected advance, and the distinct source engines plus saved receiving matrix provide a second formulation. The motivating wrong denominator remains distinguishable by the original size expectation.

This is a finite static-face/default-native-context instrument. It is not a general CSS-to-OpenType interpreter. Explicit feature/variation requests are diagnosed; arbitrary scripts, locale-sensitive transformation, mixed shaping contexts, synthesized variable instances and anonymous editor paint are not established. Native `font-kerning:auto` equivalence is supported by the saved configured-browser matrix; it is not asserted as a universal browser heuristic. Word-spacing stays zero for these unspaced control samples. The full original-size run/Latin tracking-subtraction assumptions remain.

## Independent bounded probes

`review-shaping-repair-probe.{cjs,json,log}` and `review-shaping-repair-source/` preserve source hashes, scripts and observations. All nine recorded source hashes are stable during the probe. Results:

- **168 old anchor records preserved exactly.** Removing only the three newly added table fields makes current records deeply equal to the before records, including all x-height, width-score, resource, default advance and synthesis fields. The numerical `model` function source in the control oracle is byte-identical to before. This directly checks that the frozen sizing inputs/model were not changed to match browser output.
- **12 saved receiving matrix rows agree.** The actual current helper, run under a minimal DOM double driven by the independently saved DOM widths and styles, chooses every recorded denominator and reproduces every stored matched calculation. Every result remains within .05px of the unchanged target. The actual old helper preserves the previous wrong tracked calculation. These doubles exercise helper arithmetic/policy; they are not new native receiving evidence.
- **Eight explicit policy cases agree.** Zero, positive and negative tracking with auto/normal/none kerning select the appropriate independent table and recover the supplied scalar in a synthetic run. This is bounded branch/arithmetic evidence; negative tracking receives no new real-browser claim from this probe.
- **Seven unsupported contexts fail.** Explicit calt, nonnormal ligatures, explicit variations, nonnormal stretch, nonzero word spacing, unknown kerning and nonfinite tracking produce failed/null evidence with a visible reason. The same seven changes with no exact face remain unverified/null with null resource.
- **Editor origin retained.** A no-DOM-run case uses `Hgyp`, reports `origin:'style-probe'` and recovers its synthetic configured scale. It does not acquire a text-run/paint claim.
- **45 key-set faults rejected.** For every one of five host sets across three phases, a single duplicate, missing receiver or unknown key is rejected by the actual lowercase check at `controls`; the coherent baseline is accepted. This challenges updates and nested/isolated host sets, not only the outer first phase.
- **Three missing-face certifications rejected.** Incorrect ready status, invented resource and nonnull lowercase on a genuinely missing Work Sans500 native button each fail. Missing evidence remains an active assertion.
- **Eight bad provenance packets rejected.** Unsupported feature/ligature/variation/stretch/word-spacing context, wrong policy, wrong advance and missing context fail at the intended checkpoint.
- **Constructed reach is legal.** All three captured properties accept the new tracked history in their existing arbitrary and report its declared state. Existing runs 25, seed 20261122 and bases 1 are unchanged.

The checker probes use explicitly synthetic complete traces as calibration challenges. They are not registered production mutant kills. The registered targeted receipts below establish the matching receiving path and calibration route.

## Key identities and prior review findings

The new shared structural guard requires the exact 12 members of `{1,2,3} × {button,icon,select,input}` once per host/phase. Equal count, uniqueness and legal membership together imply no promised identity is omitted. It runs before using observed keys to choose expected roles, across Radix, MUI, standalone MUI and both nested host sets. Unknown or duplicate keys can no longer redirect the expected-role lookup while hiding a missing case. Nine bound key corruptions—duplicate/missing/unknown for each existing law—exercise that guard through the registered route.

The stale Inter x-height promise is also corrected in the opening prose, law statement and November 23 authority. The executable prediction remains the blended-score prediction already present in the model. Therefore C1 and C2 in `review-control-law-clarification.md` are addressed by this slice and its completed controls; no new product law approval is needed.

The new `tracked-shaping` history uses the retained exact Work Sans source and native fixture, preserving nonzero host tracking and its distinguishable source advances. Its declared reach predicate identifies a source whose default/tracked advances differ; the registered receiving history plus bound policy corruption establish that the actual tracked observation is present. The pure reach count alone is not credited as proof of that browser premise.

## Registered receipts and limits of the verdict

I read the completed `shaping-repair/targeted-results.json`: 20 passed, 0 failed, 472 unselected. It includes fixed/random tracked histories and determinism for each of the three existing laws, nine exact-key controls, and two bound shaping policy/advance controls. The latter corrupt the exact `1-select` receiver on the distinguishing Work Sans history. They are accepted as calibration passes only because the intended existing law rejects the corrupted observation.

`control-shaping-green-replay.log` passes the exact retained Work Sans replay with 491 other tests unselected. It reports tracked/font/size history reach and no law rejection after repair. The preceding complete four-file campaign was 1,713 passed/2 failed, both retained Work Sans lowercase failures; this review does not relabel those original RED receipts. The parent's subsequent full campaign remains separate until its completed receipt is read. A broad browser rerun was not duplicated here.

## Checklist v1 outcomes for this slice

| Requirement | Outcome |
| --- | --- |
| ORC-001 authority/limits | Existing November 22 control and November 23 blended appearance laws retained; corrected prose matches already adopted authority. Finite configured-browser/static-context limits retained. |
| ORC-002 independence | Frozen independent score predicts lowercase; source advance depends only on source shaping. Browser width is an observed input to the instrument, never used to fit source tables or expected score. |
| ORC-003 responsibilities | Law/authority prose corrected; context, advance, original run, native role, numerical prediction and check remain distinguishable. |
| ORC-004 grammar | One required tracked history added; existing font/weight/native size/update/style-order domains, seed, budget and tolerances preserved. Unsupported measurement premises fail visibly rather than being filtered. |
| ORC-005 path/observation | Same instrumented real adapter/component path and `controls` checkpoint. Context/policy/advance are recorded. Exact key identity is now checked for every host/phase. |
| ORC-006 calibration | Completed registered 20-test receipt includes all 11 new corruption controls. Reviewer pure challenges supplement it and are not called production mutant kills. |
| ORC-007 campaigns/replay | Existing fixed/random budgets and direct replay preserved; new tracked unit passes in both modes. Full campaign status is separate. |
| ORC-008 state minimality | No new product state machine. Tracking/context/kerning distinctions choose independently different advances; Work Sans and the saved kerning neighbors show their contribution. Unchanged numerical model verified. |
| ORC-009 vocabulary | Native roles, exact resource, tracked/unkerned source advance, failed/unverified evidence and style-probe origin map to actual instrument boundaries. |
| ORC-010 fidelity/cleanup | No cleanup change. Failed context is explicit evidence; setup/timeouts are not claimed as semantic RED or kills. DOM doubles are labeled as such. |
| ORC-011 second formulation | Separate HarfBuzz source lattice and saved DOM/Canvas feature matrix challenge fontkit policy assumptions; independent physical-size/native-role check remains active. |
| ORC-012 review evidence | Before snapshots/design, current snapshots/hashes, original RED, exact replay/targeted receipt and reviewer probe are retained. Working evidence still needs versioned archival for a fully audited claim. |
| ORC-013 boundary witness | Real tracked Work Sans separates wrong default denominator from matched shaping under the unchanged tolerance; zero-tracking and kerning-none saved neighbors remain. Key omissions/duplicates are independently distinguished. |
| ORC-014 real-provider handoff | Saved actual configured-Chrome feature matrix plus registered tracked receiving/control receipt supply the native premise. No universal browser/source-build mapping or anonymous editor-paint claim. |
| ORC-015 declared reach | Tracked state declared/constructed and selected actual reach retained. Pure reconstruction passes; no claim that this narrow receipt re-establishes every family's full campaign reach. |
| ORC-016 law-only source | Additions are histories/calibrations inside existing registered properties. Reviewer probes remain outside oracle files. |

No production setting, style or font resource was changed by this repair slice. This verdict is model/instrument acceptance for the stated finite boundary, not arbitrary shaping, rendering or full-suite completion.

## Final receipt and trace-based reach addendum

The complete original four-file post-shaping run is now complete: **1,735 passed, 0 failed, 0 pending**, with exit0. I read `shaping-full-browser-results.json` and its separate receipt. The 392 recorded before/after input hashes are identical, `inputsStable` and `identityStable` are true, and recorded before/after browser identities are equal. This supports the completed configured-browser campaign for those four files; it does not include the separately investigated utility neighbor family.

After that full run, the only reviewed shaping-source delta strengthened `tracked-shaping` reach from source capability alone to actual trace evidence: source default/tracked advances must differ, and a Radix observation must name the matching exact resource with finite nonzero tracking and a tracked source policy. The numerical check, source tables, driver and budgets did not change. The subsequent `shaping-repair/final-targeted-results.json` passes all 20 selected history/determinism/corruption tests, with 0 failures and 472 unselected tests.

I challenged the actual final reach function through a pure capture. Source alone with an empty trace, wrong resource, zero tracking, nonfinite tracking and default policy all fail to claim tracked reach; matching recorded resource/nonzero tracking/tracked policy claims it. The final control-oracle SHA256 is `4f3da74177257e0fd93801d0004d6d7c36cb43354f439b49e9a2d3bb90ae8298`. `review-shaping-final-receipt.json` preserves the source/receipt hashes, counts, equality checks and six reach challenges. No browser rerun or repository edit was performed by this reviewer. The no-outstanding-model-finding verdict stands, now with actual trace-based reach and the completed four-file receipt.

## Prose-compatible context guard addendum

A later utility neighbor exposed an overly narrow sensor premise: our prose CSS explicitly sets `common-ligatures contextual`, which has the same default feature profile as `normal` under ordinary rendering. The final helper/control guard accepts exactly those two serializations and records/copies `text-rendering`; unsupported `optimizeSpeed` and explicit/other feature contexts still fail. The pinned Blink feature-precedence branch supports the equivalence and retains tracked suppression of `liga/clig/calt`. No source advance, frozen score, numerical model or product CSS changed.

I independently exercised 48 positive helper combinations, 28 unsupported contexts, 28 missing-face cases, six accepted checker serialization alternatives and seven rejected unsupported packets. All pass their stated control. The final registered legacy control receipt `shaping-repair/prose-compatible-targeted.json` is 20/0, with all 11 existing key/policy/advance controls retained. The utility receiving receipt is 44/0, including six leading and two prose-measurement controls. Detailed evidence and limits are in the final addendum of `review-utility-leading-model.md` and `review-prose-shaping-final-receipt.json`.

The control-oracle SHA256 after this guard-only change is `7a7a5e16ebffe3c314e514a4ae855c543cb843fe85cdee069272900f1c0d0325`, superseding the preceding addendum's intermediate hash. The earlier 1,735/0 full run remains valid for its exact recorded source; the final selected runs establish these subsequent small guard/reach refinements, rather than implying a second full campaign. No outstanding model finding in this bounded slice.
