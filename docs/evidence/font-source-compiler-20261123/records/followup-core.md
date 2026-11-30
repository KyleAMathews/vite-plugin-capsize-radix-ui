# Static font-source compiler — independent follow-up

Reviewed 2026-11-23 against source SHA256 `29a79e0647f1796834991a272e96aa86988f57f0ddad86d6fd8d595d08abed2e` and oracle `f7c364625fd589e0db6688dce0e8161e3ea09efac01eb748fa9d2419a22d05bb`. Exact snapshots and supporting files are under `followup-core/`. Original `review-core.md` remains unchanged. No shared source/oracle/study edits were made.

The two original findings are repaired in the reviewed version. The expanded descriptor grammar represents nonzero starts/multiple ranges and independent metric override presence/values. A valid consistent opaque alias rename is now accepted by all three property checkers. A newly added percentage-token check has a separate grammar defect, described below; the approved product laws do not need to change.

## Original witnesses after repair

Bounded source-extracted diagnostics executed the actual model/driver/check callbacks for42 constructed histories plus100 fixed-seed generated histories per property,426 comparisons in total. Baseline had zero failures. These diagnostics are independent review evidence, not registered mutation kills, random-campaign/reach results or a replacement for the parent's gap campaign.

| Challenge | Observed result |
|---|---|
| Consistently rename all ready aliases/CSS families to `normalized-<digest>` | Accepted by exact-source, stable-identity and visible-evidence checks. |
| Rename only the base's alias/CSS for the exact-source checker | Accepted; alias encoding is no longer policy. |
| Force every source range start to zero | Rejected by exact-source at `compiled`, including required `multiple source ranges`. |
| Emit only the first range | Rejected by exact-source at `compiled`, including required `multiple source ranges`. |
| Emit metric overrides only for complete triples | Rejected by exact-source at `compiled`, including required `ascent override only`; identity relations reject it too. |
| Require ascent before emitting descent | Rejected by current checks, including the stable-identity call adding a lone descent to a no-descriptor source. |
| Require ascent before emitting line-gap | Rejected by stable-identity, including the corresponding lone-metric addition. |

The original valid multiple-range/ascent-only witness still emits both ranges, only the supplied override, unchanged bytes, the expected factor and full provenance. The source hash no longer includes the authored family label, while returned provenance preserves it. Weight/style are emitted descriptors and remain in artifact identity. Changed byte/scale/display/coverage/each metric/weight/style calls all have visible identity consequences. The display mutation uses effective `auto` when omitted, so it changes actual display behavior instead of sometimes comparing the same effective value. No family-label-alias divergence is claimed as an approved requirement.

Raw evidence: `results.json` and `results-optional-shapes.json`, with the corresponding probe scripts.

## New finding: percentage-token grammar disagrees with CSS

**Claim challenged.** The new whole-token validation is supposed to admit valid correction percentages and reject invalid CSS, while retaining the numeric once-only target.

**Authority.** Approved law1 requires an actual source normalization correction. CSS percentage/number syntax supplies the lexical boundary. The contract does not require one serialization of an otherwise identical valid percentage. This is checker enforcement of the existing correction law.

**False acceptance, run.** A legal source with `xHeight=1118`, `unitsPerEm=2048` needs100% correction. Replacing `size-adjust:100%` with `size-adjust:100.%` leaves the checker passing. Its regex allows zero fractional digits after a dot; `parseFloat` then treats the invalid token as100. Chrome157.0.8103.79 drops the entire descriptor for `100.%`. It also drops `1.e2%`, another form accepted by the current lexical pattern.

**False rejection, run.** `size-adjust:+1.1213640922768305e+2%` is the same valid positive correction as the unsigned scientific token. Chrome accepts both and serializes them identically. The checker accepts the unsigned token but rejects the leading-plus form as `invalid source correction percentage`.

**Small general repair.** Model CSS number grammar with an optional leading plus, decimal digits when a decimal point is present, optional exponent and mandatory final percent, then keep finite/positive/target checks. Add registered lexical corruptions for trailing-dot forms and a legal signed-token control. These controls exercise the existing law; no product-policy approval is needed.

Raw checker witnesses: `results-token-freedom.json`, `results-invalid-trailing-dot.json`. Independent real-browser parsing evidence: `token-browser.json`, `token-browser-followup.json`. Browser probes only create an isolated stylesheet; no font paint, nominal geometry or loaded-face claim follows.

## Checklist follow-up (v1)

| Requirement | Outcome |
|---|---|
| ORC-001 | Adopted four-law authority unchanged; original alias policy removed. New numeric-token finding is enforcement, not a new law. |
| ORC-002 | Ratio/parser model stays independent; valid alias alternatives now admitted. Percentage grammar currently admits/rejects the wrong CSS forms. |
| ORC-003 | Parts/checkpoint remain distinguishable; descriptor prose still describes expanded supported inputs and once-only source scale. |
| ORC-004 | Original array/override reconstruction gap repaired by new grammar dimensions. Existing malformed-source cases and budgets retained. Fractional source weights remain outside this review's observed generated domain, as previously recorded. |
| ORC-005 | Real compiler entry point and artifact observations unchanged. Independent browser parsing confirms the lexical premise only. |
| ORC-006 | Original wrong compiler diagnostics are now rejected through real property callbacks. Parent reports third campaign399baseline checks and139/139automatic kills; this reviewer did not independently certify that report or count scratch diagnostics as kills. New trailing-dot wrong trace currently passes. |
| ORC-007 | Registered fixed/random property structure and100-run budget retained. Bounded review probes are not campaign certification. |
| ORC-008 | Not triggered; still stateless, no model state merge/split. |
| ORC-009 | Vocabulary unchanged; new history fields are authored descriptors. |
| ORC-010 | Synchronous compiler capture/immutability checks retained. Chrome probes close the browser in `finally`; no shared resources modified. |
| ORC-011 | Parser/numeric relation remains a second formulation. Independent browser CSS parsing exposed the new lexical shared-assumption boundary. |
| ORC-012 | Original report retained; follow-up tied to exact sources. Final versioned evidence must include the eventual lexical repair and final campaigns. |
| ORC-013 | Original nearby descriptor witnesses now distinguish wrong implementations. Integer correction100% vs invalid100.% is a new nearby lexical witness; signed/unsigned scientific forms are an allowed-equivalence control. |
| ORC-014 | Controlled bytes/static evidence premises and future receiving limits remain. Real browser here supplies CSS parsing only, never valid font loading. |
| ORC-015 | New constructed multiple-range/positive-start/ascent-only/positive-gap/unity states exist. Independent metric-addition identity calls distinguish lone descent/gap wrong implementations. Review callbacks do not certify registered reach totals. |
| ORC-016 | No ordinary unit tests introduced into the oracle file; review probes remain scratch. |

Remaining scope limits are unchanged: supplied static face/WOFF2/exact-outline premises, no variable or collection instances, no synthetic certification or nonidentity preadjustment, no aggregate theme wiring, no glyph-paint/control-geometry receiving claim. This follow-up does not revise the approved four laws or the study's sizing formula.

Snapshot timing: the parent added the unity-source constructor/trailing-decimal calibration between probing and copying source files. The first snapshot captured that later oracle (`357b5742…`). `snapshot-reviewed-f7-font-source-build.oracle.test.ts` reconstructs the actual reviewed version by removing just those two additions; its SHA256 exactly matches `f7c36462…` recorded by every review probe. Both versions are preserved and identified in `source-hashes.json`. No result from the earlier version is attributed to the later snapshot.
