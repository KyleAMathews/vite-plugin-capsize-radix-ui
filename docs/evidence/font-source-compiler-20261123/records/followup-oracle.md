# Font-source compiler oracle follow-up

2026-11-23. Independent follow-up to `review-oracle.md`; original report/probes are preserved. No shared production/oracle/font/study edits, browsers or duplicate campaigns. This continues the same oracle-review/checklist v1 review.

Final completed direct recheck: source SHA256 `29a79e0647f1796834991a272e96aa86988f57f0ddad86d6fd8d595d08abed2e`; oracle SHA256 `43470a70fc192ad1f775c1cd7f28a6933b9b6df5b0e0bdef040e50b2cd832e57`. Earlier stable 9ce1a411… and initial f7c36462… probe results are preserved separately. `followup-under-test-*.ts` snapshots are written by the probe from its exact loaded strings, avoiding a race with later shared edits. `followup-oracle-hashes.json` records sources/evidence.

## Focused verdict

The four original findings now have general enforcement repairs within the static per-face boundary:

- **F-O1:** whole-token CSS number/percentage validation precedes the numerical normalization relation. Valid optional signs, fractional and exponent forms are retained; invalid trailing decimal points and suffixes reject.
- **F-O2:** arbitrary nonzero/multiple source ranges and independently present/value metric overrides reach the model/check. Explicit unity adjustment, collection and fractional face/outline inputs are represented. Positive-gap/partial/range witnesses distinguish the original wrong emitters.
- **F-O3:** changed display is chosen from the actual effective value (omitted means auto), so compatible default normalization can share identity. A further duplicate-range counterexample found during this follow-up is also repaired by changing effective Unicode coverage rather than list spelling.
- **F-O4:** independently changed metric overrides, Unicode coverage, weight and style now supply metamorphic alias witnesses. Removing any of those individual identity contributions is rejected without requiring a specific alias prefix/hash spelling.

The unchanged current helper produced no defect in these direct checks. A final required-zero/fractional-override extension closes the inclusive-zero gap found in static-final: fresh static-final2 now has 454 baseline checks and 149/149 registered fault rejections, with 0 gaps. No unresolved finding remains in this focused static-oracle review. Browser loading/paint/geometry and aggregate/theme consumers remain upcoming; no static artifact GREEN establishes those boundaries.

## Direct positive, negative and allowed-alternative evidence

`followup-oracle-probe-final.cjs` / `followup-oracle-probe-closed.json` execute the actual helper via the captured actual driver/model/check and actual fast-check grammar. All helpers/evidence remain within this scratch process. No registered kill or campaign is inferred from these controls.

**Expected-outcome checks:** all 3 laws accept all 148 tested histories each: 48 actual constructions plus100 generated histories at seed20261123. All 48 constructions satisfy their required reach. These are 444 checker judgments, including expected unverified outcomes for malformed evidence. No runtime failures occurred.

**CSS percentage forms:** on a legal unity-scale history,18 complete-token variants receive the correct verdict. Accepted: `100%`, `1e2%`, `1E+2%`, `100.0%`, `.1e3%`, `+100%`, `+1e2%`. Rejected: unitless/px/junk/duplicate-percent tokens, `100.%`, `1.e2%`, invalid exponent punctuation, NaN/Infinity and overflowing1e309%. The relation still checks the parsed scale against independent raw metrics and the returned scale. The CSS Syntax number algorithm permits a leading sign and requires digits after a decimal point; see https://drafts.csswg.org/css-syntax-3/#consume-number .

**Original wrong source preservation designs:** a scratch actual helper forcing all range starts to0 now gets rejected; so does the refined helper retaining omission semantics but forcing every supplied line-gap override to0. The first law rejection occurs through exact source or stable identity at compiled; there are no setup/checker exceptions. Required positive-start/multiple-range and positive-gap fixtures supply the distinguishing cases.

**Identity omissions:** separate scratch helper variants omit each of ascent-override, descent-override, line-gap-override, unicode-range, font-weight or font-style from alias identity while retaining correct emitted CSS. Each variant is rejected by stable identity on 18 of the 148 tested histories; exact-source remains satisfied, demonstrating that the identity relation independently observes these distinctions. Counts describe bounded direct checks, not registered mutation kills.

**Allowed default normalization:** a compatible compiler canonicalizing omitted/explicit font-display:auto in alias identity passes all 3 laws on the original legal omitted-display witness. The driver now toggles from actual effective auto to swap rather than accidentally testing auto against itself. The compiler is free to use separate aliases for those compatible inputs as well; equality is not newly required.

**Allowed equivalent range spelling:** legal base `[U+0-0,U+0-0]` was initially changed to `[U+0-0]`, causing a compatible alias canonicalizer to fail. The follow-up probe preserved that initial counterexample in `followup-oracle-probe.json` at oracle f7c36462…. Current driver toggles scalar zero membership of the range union, retains nonempty valid ranges and handles omitted/duplicate ranges. The same compatible compiler now passes all 3 laws. This preserves the approved rule against incompatible reuse without forcing a hash of literal array spelling.

**Numeric-weight neighbors:** `followup-fractional-weight-probe.{cjs,json}` checks legal weights1,1.0000001,400.5,999,999.5,999.9999999999999 and1000. All are accepted by the grammar and all stable-identity checks pass. The driver's alternate weight uses+1 up to999 and−1 above999, so its metamorphic call remains legal and distinct throughout the continuous interval.

**Independent override presence/value boundaries:** `followup-override-boundary-probe.{cjs,json}` tests every one of 8presence combinations with all-zero metric values and independently fractional 92.25/31.5/17.75 values. Across 3 laws, all 48 cases are accepted by the extended grammar and pass. The zero boundary is now required for each individual override rather than relying on a random zero or an always-zero line gap.

**Opaque alias and source label:** the fixed regex for `type-source-<64hex>` is gone; only a nonempty reported family tied to its emitted CSS is required. Original source-family labels no longer determine the hash when exact bytes/descriptors/factor already define the artifact; original label provenance remains intact. This removes a source dependency rather than adding another branch. No changed-label incompatibility promise remains.

## Registered runs read, not rerun

- `token-red`, run e95b798d331b:3 malformed-unit calibrations fail old checker judgment before the first full-token repair; blocked mutant is not a kill.
- `third`, run f218aed1e346:399 baseline checks pass;139/139 automatic selected faults killed,0 runtime crashes,0 gaps. This predates the later trailing-decimal/duplicate-range refinements and is not attributed to their source identity.
- `trailing-red`, run bbc4b4512326: new unity-scale invalid-trailing-decimal calibration fails unchanged permissive checker (1 of 409 reference tests); blocked mutant is not a kill. This preserves oracle-first evidence for the newly found token boundary.
- `static-final`, run 43a4aadf70aa:418 baseline checks pass;148/149 faults killed,10 authored,0 production crashes,1 remaining not-infected gap. Key: `src/typography/font-source-build.ts#compileFontSource:binary-swap:if(!overrides.every((n)=>n===undefined||(Number.isFinite(n)&&n>=0)))...~4` (M91), inclusive `>=0` changed to `>0`. Histories had no required explicit supplied-zero override after replacing the old always-zero gap fixture. This is a history gap, not a helper output bug or evidence to relax the bound. Parent added required isolated zero witnesses, fractional source-override generators and an explicit fractional override construction, then reran the same 149-fault inventory.

- **`static-final2`, run b1134112d315:**454 baseline checks pass;149/149 faults (10 authored) killed through registered laws,0 production crashes,0 gaps. This fresh run closes M91 through a legal supplied-zero history; it does not relabel the original gap.

The original first/second automatic reports and their failure classifications remain preserved in `review-oracle.md`. The same 149-fault inventory is retained; no narrowed source selection erases the zero-boundary gap.

## Scope and checklist update

The full ORC001–016 review remains in `review-oracle.md`. Changed conclusions:

| Requirement | Follow-up disposition |
|---|---|
| ORC-001 | Same approved four-law source boundary. No new layout/sizing/paint policy; browser second-law checkpoint remains unresolved. |
| ORC-002 | Independent percentage token/range parser and authored per-field model now reject the identified wrong designs. Alias identity is compared relationally, without reproducing its SHA/prefix. |
| ORC-003 | Law/model/grammar/driver/check remain separate. Source has the effective-coverage comment explaining why list spelling is insufficient; static artifact vs loaded font distinction remains explicit. |
| ORC-004 | Grammar extended rather than narrowed: positive/multiple ranges, independent metric presence/value, unity adjustment, collection, fractional weight/outline inputs. Required isolated zero and fractional source-override witnesses now cover the inclusive boundary that M91 exposed. No skip/filter or budget reduction. |
| ORC-005 | Same real compile helper and compiled checkpoint. Direct scratch judgments do not claim actual font loading or geometry. |
| ORC-006 | Registered token/trailing-dot REDs preserved; all direct wrong designs now reject lawfully. Static-final M91 is rejected in fresh static-final2; no timeout/crash/blocked route is called a kill. |
| ORC-007 | Runs100, fixed seed20261123, random property path and shared check remain. New constructions append without dropping existing ones. Review probes are not alternate campaigns. |
| ORC-008 | No stateful continuation model introduced. Added static distinctions have observable descriptor/identity duties. |
| ORC-009 | Model terms map to source descriptors and range union; scalar-zero membership is an input-level semantic relation, not a new production classifier. |
| ORC-010 | Synchronous emitter has no external resources. Direct controls show no checker runtime failures; original structured-return evidence retained. |
| ORC-011 | Compatible default-auto and duplicate-range alternatives now pass. Individual identity omissions independently fail. No shared-semantic law freedom was removed to force a kill. |
| ORC-012 | This follow-up is tied to exact loaded source snapshots/hashes; original reports remain. The finite registered static inventory is now green; release evidence must still be versioned by parent and must retain the explicit static-only limits. |
| ORC-013 | CSS token boundary has valid signs/decimals/exponents and nearby invalid full tokens, plus registered trailing-dot RED. Numeric weight neighbors retain the full legal interval. Inclusive source-override zero now has required histories and a registered rejection of the misplaced strict boundary. |
| ORC-014 | Controlled byte/metric premises still prove descriptor emission only. Browser validity/loading/geometry/paint and aggregate consumer ownership remain separate upcoming receivers. |
| ORC-015 |48/48 actual required constructions reach in final direct probe. New named states retain prior states; explicit zero constructions replace reliance on random near-zero values. |
| ORC-016 | Same registered laws/shared campaigns/calibrations; no ordinary unit-test route inserted. Scratch variants are labeled direct controls. |

No new production defect was found. The original 4 findings and their subsequently found token/default-range boundaries are repaired at the checker boundary; the complete retained 149-fault static inventory now has registered rejection. This supports the bounded static helper slice, with all actual-font receiving and aggregate/theme claims still separate.
