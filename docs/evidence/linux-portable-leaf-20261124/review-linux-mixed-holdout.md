# Independent review: Linux mixed-path holdout

Reviewed the mixed-path source, offline gate, prelaunch freeze, payload, saved receiving rows and cleanup evidence under the installed `oracles-review` definitions/checklist v1. Independently recomputed the arithmetic using Python rational numbers and integer rounding. **No Docker or browser invocation, production edit, native UI action or oracle/gap campaign.**

**Verdict: the artifacts support the bounded positive result for this one frozen Linux Firefox 157 candidate.** The offline gate fits 192/192 saved raw cases. The new holdout contains all 288 cases for each representation: raw and portable geometry have zero failures; the wrong-branch rival fails 268. Original Firefox 80-case rejection and nearest-rival 32-case failure remain unchanged. No new material defect or overclaim was found in the reviewed report.

Independent verification: `review-linux-mixed-holdout.py`, `review-linux-mixed-holdout.json` and `.log`.

## Source motivation and arithmetic assumptions

The saved Mozilla source supports the **distinction** behind the candidate:

1. `gfxFT2FontBase.cpp:264` obtains the adjusted face size through `FindClosestSize`. For the scalable faces and tested sizes above 1px, the cited helper returns the requested size.
2. `LockFTFace`, lines 48–61, converts the positive size to 26.6 with `size×64+0.5` followed by integer conversion, then calls `FT_Set_Char_Size` with zero DPI arguments.
3. Lines 299–304 initially take maximum ascent and descent from FreeType size metrics. Lines 313–325 convert the FreeType 16.16 scale to pixels per design unit.
4. Lines 369–386 replace those maximum metrics with nearest-rounded OS/2 typo metrics when `USE_TYPO_METRICS` is set or both original extents are zero. Without that condition, the FreeType metrics remain. The named supplied faces are outside the separate Nimbus exception.

The candidate therefore uses nearest-rounded typo extents for the six flagged sources and upward-rounded positive hhea extents for the two unflagged sources, Arvo and Lato. This is an externally motivated branch, not a per-family correction table. The exact fixed-point realization remains an explicit **model assumption**:

- CSS font size is quantized to 1/60px before the FT size conversion.
- Adjusted size equals that quantized physical size; no further size adjustment, strike substitution or device-scale rescaling applies.
- Zero DPI arguments imply 72dpi, so the chosen point/pixel conversion coincides.
- Positive 26.6-to-16.16 division and multiplication use the declared nearest-rounding steps.
- For unflagged sources, the FreeType ascender/descender are modeled by the supplied hhea fields; flagged sources use the supplied typo fields.
- Native baseline is half the explicit line height plus half the resulting ascent-minus-descent.

The retained official FreeType documentation motivates upward ascender and downward signed-descender rounding; upward positive descent is the corresponding magnitude operation. The saved Gecko file motivates its explicit nearest override. Neither proves the binary's exact table selection, FreeType version, adjusted size, scale values or code path. The upstream source commit has **not** been matched to the installed Firefox binary. The report and freeze correctly state those limits.

My independent evaluator uses exact rational arithmetic for positive rounding, integer scale computation and baseline prediction. It reproduces all offline gate details and the new raw observations within the original 0.05px bound. This checks the arithmetic through a different implementation; it does not turn the declared internal-scale assumptions into direct binary measurements.

## Post-hoc gate versus fresh receiving

The 192-row gate intentionally reuses the original Firefox raw observations. It is post-hoc evidence and was treated only as the authorization gate to one new receiving run. Independent recomputation finds zero failures, maximum baseline error 0.01666260px; all saved predictions, observations and signed residuals match.

The subsequent manifest binds runner, freeze, payload, wrapper, offline script and offline result before launch. Every file still matches its recorded hash:

| Frozen receiving input | SHA-256 |
| --- | --- |
| Mixed runner | `22a84206880e5f58b70c050facd3b00b820cfc7fad71349fa012b1f7bd839e25` |
| Candidate freeze | `929e763ac91841b6ff942177f0c4339ef36fb70080edde047985fc6cb3d406c8` |
| Payload | `5f3722e3c53b0383d7cee6f4ddefe0fd29f2a593a71a251f900d2bd26e1acbeb` |

The recorded ordering is:

```text
offline gate             05:15:28.806 UTC
candidate freeze         05:16:13.123783 UTC
complete freeze manifest 05:16:13.125753 UTC
owned container launch   05:16:30.359 UTC
browser runner start     05:16:31.864 UTC
```

The formulas and assumption packets match between gate and freeze. Runner before/after hashes and embedded inputs match the freeze. This is a consistent local prelaunch provenance chain; the fresh receiving measurements were not used to change the frozen formula or grid in these artifacts.

All three new sizes, all three new ratios and both new translations are disjoint from their old values. The complete `(size,lineHeight,lineCount,translation)` tuples are disjoint from the old experiment. The eight font sources are deliberately reused; this is **a new parameter-grid holdout, not a held-out-font study**. Font metadata matches the original freeze exactly, and independently decoded payload bytes retain all eight original resource hashes.

## Complete observations and controls

Eight faces × three sizes × three ratios × two line counts × two translations = 288 cases per representation. Independent key reconstruction confirms **864 rows, 864 unique keys and exact equality to the expected full domain**. No missing/duplicate/filtered point was found.

| Representation | Baseline failures | Height failures | Line-advance failures | Maximum baseline error |
| --- | ---: | ---: | ---: | ---: |
| Raw mixed model | 0/288 | 0 | 0 | 0.01666260px |
| Portable CSS mixed model | 0/288 | 0 | 0 | 0.02738953px |
| Wrong-branch rival | 268/288 | 0 | 0 | 0.95411377px |

These counts and maxima were recomputed independently from all saved rows. Portable height error reaches 0.03193665px; maximum portable advance error is 0.00813110px. The target profile is unchanged, as are physical font sizes, authored line heights, the 0.05px diagnostic tolerance and 0.02px marker-perturbation bound.

The model for portable first baseline, line advance and total height uses the authored reference insets/line height rather than accepting the candidate's answer. The raw expected metrics naturally use the candidate under test; native layout is the receiving observation. The alternative rational evaluator checks shared arithmetic risk, while portable target relationships supply the independent observable goal.

No page errors, nonfinite rows, marker-induced height/width/text-top changes above the bound or wrong selected tokens appear. CSS dispatch and measurement markers are unchanged from the prior experiment. The rival supplies a real distinguishable wrong-formula observation in 268 cases; this is not a registered oracle mutation kill or a claim that every individual case must distinguish that rival.

## Identity, cleanup and earlier failures

The new run uses the same recorded Linux arm64 Firefox 157 executable digest as the old receiving run, the same immutable Docker image ID, and mounted read-only Playwright client 1.62.1. Its browser digest equals the new freeze's explicit expected digest. Node, runner, freeze, payload and source-resource identities remain stable before/after receiving. Display receipts show DPR 1, visual scale 1 and a 900×700 viewport, with the intended Gecko branch selected.

The result exits 0 with `bounded-candidate-received`. The host lifecycle's copied-result hash matches the actual result bytes and receiving audit. Lifecycle bytes match the receiving audit hash. The independently recorded cleanup audit matches the exact owned name/ID and reports both queries absent; the staged directory is absent on the host. There is one retained owned holdout lifecycle in the mixed-path results directory. Wrapper guards reject runtime engine/mode overrides and preserve existing output paths.

This reviewer did not inspect a live image, browser process or Docker container. Container-only binary/image identity and prior container absence are cross-checked from retained receipts; current stage absence was checked directly. No broad cleanup fault-path proof is claimed.

The new freeze includes hashes of the earlier failed results. They still match actual bytes. The original report continues to show 80/192 raw and portable failures, and the failed nearest-rounding rival remains 32/192. The positive mixed-path result does **not** repair or relabel those original candidates. It validates a different, separately authorized and frozen hypothesis within its new bounded domain.

## Remaining limits and applicability

- No exact installed Gecko/FreeType source mapping or internal-scale measurement was obtained. Successful geometry supports this conditional model, not a claim that every implementation step has been proven.
- The CSS feature query identifies Gecko, **not its operating-system font backend**. This Linux mixed formula has not supplied a portable rule for choosing between Linux/FreeType behavior and macOS/CoreText behavior. It must not simply replace the macOS Gecko candidate globally on the strength of this run.
- No new font families, variable fonts, missing glyphs, local fonts, MATH-bearing fonts, bitmap strikes, alternate DPI/zoom, size adjustment or synthesized-style behavior were tested.
- Native inputs, paint/clipping, minimum-line-height floors, normal leading, nested/mixed roles, fallback lifecycle, browser support floors, production/compiler integration, Windows, native Safari and general cross-OS behavior remain outside this result.
- Mac/Linux browser builds differ; no OS-only causal inference follows. The new result is not a production RED/GREEN repair, adoption of a new typography law, full oracle/gap run or mutation-closure claim.

## Checklist disposition for this review scope

ORC-001/003: source-motivated research hypothesis, unchanged target relationships and limits are explicit. ORC-002/011: portable targets are independent of the candidate, and exact rational reimplementation checks arithmetic. ORC-004/007/008/015: generated/stateful oracle obligations do not trigger; the full frozen finite grid was reconstructed. ORC-005/014: native browser observations and receiving premises are retained; product/other-backend claims remain unresolved. ORC-006/013: raw/sensor/rival controls distinguish geometry without pretending to be registered mutation kills. ORC-009: physical size, internal model scale, authored line height and observed baseline remain distinct. ORC-010: actual primary results, original failures and owned cleanup receipts are retained. ORC-012: hashes, original RED and review provenance are present; preserve them in versioned evidence before release claims. ORC-016: no example-based test was inserted into an oracle file.
