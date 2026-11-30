# Native-spacing replay investigation

2026-11-23. Review/diagnostic only. No shared production, oracle, font asset, size-study or budget changes. The temporary package-local diagnostic config was removed after completion. The review skill, checklist v1 and glossary were reread after context reset.

## Finding

The original Chrome native-spacing campaign's two nondeterministic routes reproduce under the full original selection. Full traces now identify concrete finite differences in font-relative units and associated Radix geometry. The source of the prior-history dependency has not been isolated to a minimal preceding history, and no repair or bug-class closure is claimed.

Run **b11dd172e159** uses the original `^integration-native-spacing(?: | > )` selection, all original histories and budgets, contexts2, seed20261123, original scale, and the authored `portable-spacing-freeze` fault. The only addition is a scratch observer/capture setup. Both baseline passes report **165 selected checks passed**; the authored fault is rejected by registered native-spacing; zero mutation gaps; **two nondeterministic routes remain**:

- `integration-native-spacing > fixed seed 20261121: generated`
- `integration-native-spacing > determinism: generated 0`

This is a failed/unverified exact-replay status despite numeric spacing success. It is not evidence for lowering budgets, rounding observations, dropping histories or changing the size target.

## Exact finite differences

Generated history0 is Bodoni Moda400 body/Alegreya Sans700 heading, base20.28878191694681, ratio1.2000000000000033, numeric leading1.6173119154881557, updates2. See `generated-histories.json` for every unchanged input.

At phases1 and2, Radix native body size6 (`body-5`) has nominal CSS size23.835px and adjustment `cap-height 0.890052` in both passes:

| Observation | First baseline | Second baseline |
| --- | ---: | ---: |
| `results[1/2].caps.body[5]` |15.4375|13|
| `radix.nativeRoles.body-5.paddingTop` |17.1461|19.5749|
| `radix.nativeRoles.flow-body-5.paddingTop` |17.1461|19.5749|
| `radix.nativeRoles.prose-body-5.paddingTop` |17.1461|19.5749|
| body-5 reconstructed lowercase |13.004559516906738|13.004559516906738|
| body-5 element height |32.578125|32.578125|

The field called `caps` is supplied by `trimInputs` in the unchanged integration fixture; that helper actually reads the width of **1ex**. The Bodoni witness therefore distinguishes unstable CSS-unit/padding values from stable measured role lowercase and stable role box geometry. It does **not** establish a painted-size failure. All other captured finite observations for this witness agree. The generated-0 determinism route repeats the cached result, so its two observations each retain the same difference across baseline processes.

Generated history23 is Space Grotesk700 body/Manrope400 heading, base12.000000000000018, ratio1.2000000000000008, leading1.6457681268617619, updates2. At phase0, native body size7 (`body-6`) has nominal CSS size14.4px and adjustment `cap-height 0.770421` in both passes:

| Observation | First baseline | Second baseline |
| --- | ---: | ---: |
| `results[0].caps.body[6]` (1ex) |8.640625|7.84375|
| body-6 reconstructed lowercase |8.635669708251953|7.8495869636535645|
| body-6 paddingTop |13.5234|14.312|
| body-6 element height |26.15625|26.15625|

The same lowercase/padding differences occur for `inherited-body`, `flow-inherited-body`, `flow-body-6`, `prose-inherited-body`, and `prose-body-6`. There is no baseline-marker/box-height difference in the captured observation. The lowercase value is reconstructed by Canvas from a DOM1cap read; this is not a screenshot or direct painted x-height certificate.

There are21 finite scalar differences in the fixed-generated route:8 for history0 and13 for history23. There are16 in the determinism route: the8 history0 differences repeated in its two observations. Exact paths and unrounded values are in `full165-analysis.json`.

## Why restricted passes did not settle it

- Four fresh actual-driver replays of generated0 were equal (`replay.cjs`, `run-0.json`..`run-3.json`).
- Twelve complete same-history real-fixture remounts, three phases each, were equal (`remount.cjs`, `remount-*.json`). This bypassed only the driver's observation memoization to force real mounts.
- A single registered generated-0 determinism route had equal baseline observations. Its selected freeze fault is correctly classified **not-judged**, because the selected route checks equality rather than the spacing consequence. That diagnostic is not a mutation-closure campaign.
- Run **e6c251a31b3d** selects only the original25-history fixed-generated campaign plus generated-0 determinism. Both full baseline traces agree, the native-spacing law rejects the freeze fault, and no nondeterministic routes are reported in that selection.
- Restoring the full165 original history context reproduces the two routes and finite distinctions above. Cold/restricted passes therefore do not refute the original finding.

The model was reconstructed independently for one observation: history0 phase0 body rhythm is32.8132887450187; native Radix step8 is3×rhythm×density =96.7626636993665px. The actual computed gap96.7627px and MUI physical separation96.75px meet the adopted rounding law. The relevant numeric spacing observation remains stable while the wider shared receiving result differs.

## Exact framework hashes and capture limitation

The retained framework rows contain these exact `observed` SHA1 values:

| Route | First baseline | Second baseline |
| --- | --- | --- |
| fixed-generated |`48a8f3e41bd9a9240e1785099c048adf6683d2f3`|`51233621ec5ffeb7c41004e01d3c044ab5a2a67e`|
| generated-0 determinism |`de4eb034e2a77eaf424fc7f707352694781b063d`|`1de88ea23cdf15aa9a436064126dd16c3b6328fa`|

Both assertion hashes are the empty-input SHA1 (`da39a3ee5e6b4b0d3255bfef95601890afd80709`); the observation hashes are what differ.

**The readable raw JSON captured in these completed runs is a projection, not a lossless JS snapshot.** The first scratch recorder JSON-cloned values, so NaN/Infinity become null, -0 becomes0, and undefined object fields disappear. Native computed `normal` line heights can produce NaN. Rehashing the readable projection does not recover most framework observation hashes. Its concrete finite scalar differences above are preserved, but equal readable JSON alone cannot establish exact-trace equality. The original framework hooks ran first and their exact rows/hashes were retained unchanged in `full165-retained-captures.jsonl`.

The exact recorder used is preserved as `capture-json-projection-used.ts`. After the run finished, `capture-raw.ts` was improved for future probes with V8 serialization plus readable tagged undefined/NaN/Infinity/-Infinity/-0. That improved recorder was **not** used for these historical captures. No run was restarted merely to change formatting.

## Evidence and source identity

- `full165-oracle/results.json`, `summary.md`, `stream.log`, `test-output.log`: registered campaign and classifications.
- `full165-raw-observations.jsonl`: readable baseline and mutant projections, kept in full for parent archival/compression.
- `full165-retained-captures.jsonl`: original framework rows; baseline file names distinguish the first/second passes.
- `full165-analysis.json`: baseline-only exact finite differences plus projection/hash fidelity status.
- `generated-histories.json`: original25 fixed-seed inputs.
- `meta.json`, `source-comparison.json`: source hashes. The relevant integration driver, fixture and product sources match the original Chrome platform manifest. Only the independently edited receiving-cache oracle and its mutant registry differ from that old manifest; neither is in this selected execution path.

The original full Chrome run remains `../chrome-spacing-neighbor` (5d2450ab2ec9). Current platform facts remain Chrome157.0.8103.79, macOS arm64, DPR1, original fonts, oracle pin6d05f05. No font-size comparison/study data changed.

## Related research and next boundary

The existing [font-normalization research record](/Users/kyle.mathews/programs/typography-next/docs/evidence/font-normalization-research-20261123/README.md) separately establishes an original-size, order-sensitive **Source Serif glyph-advance** failure and explores supplied-asset FontFace `size-adjust`. Its source-face boundary remains a proposal. That research is relevant context for an order-sensitive CSS font-sizing mechanism; it does not prove that the Bodoni1ex discrepancy has the same cause or the same visible consequence.

Keep the Source Serif original-size advance failure, Bodoni CSS-unit discrepancy, and Space Grotesk DOM-unit/reconstructed-lowercase discrepancy separate. Do not substitute a64x ideal measurement for actual-size advance evidence, infer paint from a cap probe, or change the human-study target.

The next discriminating experiment would isolate which preceding font/size/adjustment history pollutes the generated0/23 measurements, comparing original-size DOM ex/cap units, actual inherited glyph advances, loaded-face provenance and unaltered settings. A browser font-metric/cache cause is a hypothesis, not an established root cause. No additional browser runs were made after the parent requested this bounded report.
