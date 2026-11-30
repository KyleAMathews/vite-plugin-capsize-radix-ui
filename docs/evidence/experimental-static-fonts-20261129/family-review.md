# Independent closing review: static prepared families

**Verdict: approve the bounded `prepareStaticFontFamily` aggregation implementation and its 80-check receiving oracle on the pinned source tuple below. No actionable family-module or family-oracle defect was found.**

This is not certification of the broader single-face asset module, malformed-font handling, or the codec's complete audit. Those remain with the separate asset reviewer. The family helper must be integrated with the repaired codec dependency tested here, rather than the older copied dependency against which overlapping calls were known to fail.

Reviewed 2026-11-29. I read the review skill, glossary and checklist v1 in full, `FAMILY-PLAN.md`, `FAMILY-USAGE-PROPOSAL.md`, `REPORT.md`, the approved overnight plan and apparent-size/source laws, production, the model and inline driver/checks, final family gap report/refactor comparison, and the repaired-dependency rerun receipts. Only files under `reviews/` were written. No malformed binary campaign, install, canonical edit, broad mutation sweep, commit or publication was performed.

## Source identity and coordination

The family author confirmed the aggregation/oracle were unchanged and the codec-repair tuple was frozen. I independently recomputed these hashes; they are saved in `reviews/family-reviewed-hashes.json`:

| File | SHA-256 |
| --- | --- |
| `src/typography/static-font-family.ts` | `8a5b95a37662b2b60ad2480a992d2433963deca993530bc439ace186be1b720d` |
| `oracles/static-font-family.oracle.test.ts` | `7208dbe1d7482a0f668b93cd72eb803882e7315e17f9631b7acf061f8bab62bd` |
| `oracles/static-font-family-model.ts` | `f18ec4bf51e9ac68ecc9e6056b72a4428aaafd788fe41c4b1b1b3fe130144e7d` |
| `src/typography/static-font-asset.ts` | `5d12fb745bbba4ee2e8967e0119163a558b93467434b2faa44c8d2b733901be3` |
| `src/typography/woff2-owned.ts` | `f0c444d5bf45dd589360f23a55a7088d6d2371eb5b6098d548557dd4a2576b5e` |
| `src/typography/native-input-source.ts` | `5542e2b60b4b80f48d133ef2777976e39aa3d2672141bb6bd5b857dc20b94e85` |

The asset reviewer independently confirmed this tuple remained unchanged and reported no valid-input dependency blocker in their current bounded checks. Their final codec verdict and broader asset audit remain separate; this review does not replace them.

## Contract and implementation assessment

The adopted handoff requires exact source/final resources, original provenance, final-byte measurements and once-only correction, independently supplied weight/style slots, captured invocation inputs and visible whole-group failure. It does not prescribe private alias spelling, output order, object key insertion order, or a particular hashing serialization.

The helper snapshots the entire list, entries, bytes, options and typed nested descriptor/range data before its first suspension. It validates one case-insensitive authored CSS family and unique weight/style slots, prepares each supplied face, and returns no partial ready group when a member is unverified. The common CSS alias represents the supplied resource/slot set; every returned asset and measurement uses that alias while the file's private internal identity and original provenance remain separate. Missing slots are never manufactured.

The returned-array comparisons preserve ordering freedom, request comparisons retain duplicate counts without requiring order, and optional absent versus explicitly undefined fields are not artificially distinguished. Private alias spelling and ordering are not expected answers. The appearance model derives its direct-ratio rule from the adopted reference constants and independent final/source outlines, not the production normalizer.

The sorting cleanup is supported by the old-source 80-check run, all four normal/italic comparator cases, and shared-mutant comparison with no lost prior law kills. It removes the redundant manually coded style branches while preserving the invalid duplicate-slot rejection and set-identity behavior. No law or history narrowing was found.

## Independent valid four-face receiving

I freshly compiled the current TypeScript sources into `reviews/family-build/` and ran `reviews/family-probe.cjs`. It uses one valid Josefin Sans family with 400/700 normal/italic, deliberately reversed input ordering and mixed authored-label case. It calls the actual helper, parses final bytes independently with fontkit, creates an ordinary Typography instance from the returned measurements, and registers the exact returned bytes in installed Chrome **158.0.8127.38**. Artifacts are `reviews/family-probe.json`, `.log`, and `.cjs`.

From the contract alone, the four supplied slots must share one CSS registration alias, each select its own final resource, and use only the small residual measured from its final bytes. For a final face with lowercase height `x`, frequency-weighted visible width `w` and UPM `u`, the independent correction is

`((1118/2048)/(x/u))^(5/8) × ((214949/(238×2048))/(w/u))^(3/8)`.

The probe confirmed:

- Four returned slots, one common CSS alias, and the same alias after reversing the input set.
- Four distinct embedded private families/PostScript names; each returned `embeddedFamily` matches that file's parsed family and differs from the common CSS alias.
- Exact final-byte SHA-256 agreement across served asset, returned resource and measurement resource; original source provenance and caller inputs remain intact.
- Final UPM equals the independently predicted rounded source UPM divided by source correction. Returned UPM, cap height, actual lowercase height and visible-width measurement equal independent final-byte measurements.
- Ordinary Typography uses the independently predicted final residual once, with authored 19px and 1.625 leading unchanged.
- Under the shared CSS alias and `font-synthesis:none`, CDP reports exactly the expected private PostScript name for each requested 400/700 normal/italic slot, all as custom fonts. There is no synthetic or neighboring-slot selection in these observations.
- At the independently calculated physical size, each shared-alias span has exactly the same advance as its same-byte, individually registered control. All line heights are 30.875px. No geometry tolerance was added.

| Slot | Independent final residual | Ordinary engine ratio | Shared-alias/control advance |
| --- | ---: | ---: | ---: |
| 400 italic | 1.000260214468474 | 1.0002602144684745 | 340.9375 / 340.9375px |
| 400 normal | 1.0002303878811616 | 1.0002303878811607 | 350.15625 / 350.15625px |
| 700 italic | 1.0004273384185116 | 1.0004273384185112 | 334.625 / 334.625px |
| 700 normal | 1.00001777945531 | 1.0000177794553098 | 344.21875 / 344.21875px |

The initial review compile command used legacy Node module resolution and could not resolve a package export; that setup failure is retained in `reviews/family-build-initial-setup.log`. Recompiling with Node16 module resolution passed (`reviews/family-build.log`, empty on success). It is not a production failure or a kill. Both completed browser probes passed against the same pinned source; the final probe adds explicit final-metric comparisons.

## Oracle and evidence assessment

The five registered properties separately check invalid/failed whole-group results, exact final handoff, order-independent set identity, invocation snapshots and unchanged engine receiving. Each promised result is recorded after the actual public helper returns; ordinary engine statuses, ratios and code-role observations reach independent checks. The six bound corruptions cover partial readiness, dropped faces, wrong anchors, alias collision, borrowed descriptors and incorrect source correction.

`family-gaps-final-source/summary.md` records **81/81 law kills, zero gaps and zero crashes** for family source hash `8a5b95…`, comprising 72 automatic and nine authored faults. `family-refactor-comparison.json` records 78 shared keys, all 74 prior law kills retained, and three new keys killed. That full family mutation campaign used the older single-face dependency; it is historical evidence for the unchanged aggregation source, not a newly rerun 81-fault claim for the repaired dependency graph.

The current repaired dependency is explicitly rebound by `codec-isolation-20261129/family-GREEN.log`: **80/80 family checks pass**, with exact-handoff reach 8 singleton / 6 four-face histories, snapshot reach 6 mutated / 8 unchanged histories, and engine reach 8 missing-variant / 6 complete histories. `codec-isolation-20261129/GREEN.log` records **12/12** valid-request isolation checks. My independent fresh four-face Node/browser receiving corroborates this final tuple. I did not run another broad mutation sweep.

This evidence supports aggregation handoff and its intended ordinary-engine use. It does not turn the incomplete asset-module audit into a completed one, nor certify all overlapping/legacy/codec-failure paths from this single family probe.

## Checklist v1 outcomes

| Requirement | Assessment |
| --- | --- |
| ORC-001 | Five laws identify the approved overnight exact-source/final-byte/once-only/family/visible-unverified authority, with bounded limits. |
| ORC-002 | Input fixture identity and independent source/final font parsing predict results; expected appearance ratios do not import production calculations. |
| ORC-003 | Opening contract/limits, model, finite histories, real helper/engine driver, checks and checkpoints are distinguishable. |
| ORC-004 | Generated-history trigger does not apply to the finite enumerations. Their selected valid/invalid premises and mutation axes are explicit; no narrowed grammar was found. |
| ORC-005 | The actual helper and ordinary Typography APIs run. Hashes, parsed final metrics, provenance, aliases, slots, statuses and correction observations reach checks. The independent browser probe receives the exact returned bytes. |
| ORC-006 | Six bound calibrations and nine authored semantic faults challenge the comparisons; the completed family campaign classifies all faults as law kills. Older-dependency mutation and new-dependency clean receiving evidence remain distinct. |
| ORC-007 | Fixed/random generated-campaign trigger does not apply to the bounded enumeration; the full family gap run retains seed 20261128 and replay identities. |
| ORC-008 | No stateful model change. The sorting cleanup preserves the same stateless input/output relation and has before/after evidence. |
| ORC-009 | Source provenance, final face, CSS family alias and per-file embedded identity are explicitly separate concepts. |
| ORC-010 | Expected failures are recorded as data and checked as visible-unverified results; unexpected errors cannot count as success. Browser resources in the independent probe close in `finally`. |
| ORC-011 | Direct appearance ratios, independent final-byte parsing, ordinary-engine reception and same-byte browser alias controls supply distinct formulations for identity/correction faults. |
| ORC-012 | Plan, full campaign/refactor records, repaired-dependency rerun, pinned hashes and this review retain the claim and its limits. Keep them with adoption; no broader asset-closure claim is made. |
| ORC-013 | Valid versus duplicate/mixed/missing/hash/slot member histories distinguish whole-group acceptance and exact slot behavior. Arithmetic transformation boundaries belong to the separate single-face module; this review makes no new closure claim for them. |
| ORC-014 | Actual helper/engine receiving and real Chrome registration supply the family-selection premise; the result is not generalized to untested platforms or paint. |
| ORC-015 | Generated-property trigger does not apply. Enumerated singleton/four-face, mutation and missing/complete states are explicitly entered and reported. |
| ORC-016 | Registered oracle routes own product judgment; no ordinary example tests were placed into the new oracle. The independent review probe is separate corroboration and earns no mutant-kill credit. |

## Adoption boundary and remaining limits

Accept the aggregation source and its oracle/model with the exact repaired dependency identities above. The proposed additive build-entry exports and package-consumer verification remain integration work identified in `FAMILY-USAGE-PROPOSAL.md`; this source-level review does not claim an already exposed or independently packed public entry point.

Preserve the explicit experimental strategy and caller-owned serving/registration. No default transformation backend is selected. Final measurements go directly to ordinary Typography; no second byte-preserving compiler/size adjustment or metric override is required. Preserve supplied Unicode-range restrictions when creating registration descriptors.

Unestablished domains include malformed/hostile binaries, the asset module's full audit, hostile accessors/proxies, subset duplicates, variables/collections, unsupported outlines/descriptors, unprovided weights/styles/scripts, non-Latin appearance, other browsers/platforms, network fallback/loading/cache behavior and raster paint. None of these is presented as a known family counterexample or a completed audit.

No further family implementation or family-oracle change is required by this review. Final codec/asset adoption remains subject to its own reviewer and evidence, and any change to the pinned dependency tuple needs its receiving evidence rebound.
