# Independent closing review: outer restoration follow-up

Reviewed 2026-11-29 using the installed `oracles-review` skill, checklist v1 and glossary. This review is independent of the author. Only this `review/` directory was written. Production, oracles, prior receipts, symlink targets and the separate inline-leading investigation were not edited.

## Verdict

**Accept the bounded enforcement improvement.** No new product defect or blocking defect in the strengthened receiver was found. The receiver now distinguishes the exact authored outer-clearing fault and the success-only restoration fault through the existing public emission/returned-rendering obligation. Its earlier ordinary-restoration kill remains. The four new histories retain all fourteen earlier histories and keep the threshold/weight model and rendered comparison unchanged.

This closes the previous **specific R12 enforcement gap** for `authored:forget-outer-hook`, and establishes sensitivity to the separate `authored:restore-only-on-success` fault. It does not prove hook cleanup correct for every nesting/schedule, close M183, resolve the other automatic gaps, establish complete candidate readiness, or achieve the 50× goal. No product RED or production repair occurred.

## Source and receiver identity

Independent SHA-256 checks match the pinned production:

```
cee0fb0fa5dea313aee331448b0cf81e8a796aad19b1d7241deb300026220119  src/typography/stylesheet.ts
c4c3c8b0734b1dd4a961c36900ba9cb03f3bb82e3e42a7e3cfa2d03fcf908200  src/typography/native-control-source.ts
```

Both current and old-graph copies of `oracles/responsive-source-evidence.oracle.test.ts` hash to:

```
9cef17a14ee2e93612ad353adda689e73f12ba391d28fa3a660a9b5122776b09
```

`../source-pin.json` records 47-file candidate/old-graph checks with no candidate or old-graph difference, and separately identifies the parent's expected canonical MUI two-file change. This review independently checked the two candidate production hashes and paired oracle hash; it did not rerun the complete 47-file comparison.

## Contract reconstruction and independence

The authority remains the adopted 2026-11-21/22 source/code inheritance and fallback decisions and 2026-11-24 cumulative viewport/container SSR decision. Under the existing public return/rendering obligation, a successful outer emission must still return its rendering when its public method delegates unchanged ordinary results and composes an independent nested public emission. If the author catches an intentional inner generation error and still returns the ordinary outer `fontStyle`, that caught error must not corrupt the outer emission.

Without production, the distinguishing all-snapshot history predicts: 519/520/599px use the authored 16px base; 600/601/768px use the authored 18px patch; the final 599px returns to base. Body weight stays 400 throughout this stable-weight witness. The real Radix source/code/body/heading/button computed properties must agree with the separately mounted active scalar rendering. Native prefixes cross 520 and 768 independently of the typography recipe's 600px threshold. An outer emission error violates that public result before mounting; it is not an acceptable alternate serialization.

The model at `oracles/responsive-source-evidence.oracle.test.ts:93` selects only input thresholds, active index and authored body weight. It does not copy the interner, collector, correspondence guard, native grouping, or cleanup logic. The scalar reference has no responsive snapshots, so it avoids the new interning path. Independent active body weight also checks a common-mode rendering omission.

The new fixture wraps the authored root and patch themes' public methods. It returns their original `toJSON`/`fontStyle` results and adds no CSS rule/declaration, parser input, token, or custom syntax. The check at lines358–386 judges ordinary computed properties, authored body weight, sample/frame availability and public errors. It does not inspect the hook, token names, collector arrays, callback counts/order, stylesheet bytes or selector serialization. `base` and `patch-0` are reach tags for authored theme composition, not assertions about native callback cardinality. Root-only neighboring histories and original-emitter fallback remain accepted.

There is a finite fixture-scheduling premise: composition is triggered by a public `fontStyle` continuation after that theme's `toJSON` has returned (lines261–286). That is how this test enters the chosen reentrant scene; it must not be read as a new product guarantee that every future representation must invoke those methods in that order. If an adjacent emitter no longer exposes that continuation, the driver must be rehosted to exercise the same public composition premise while keeping the rendering law and allowed fallback outputs. No private hook identity/order or arbitrary stylesheet-extension law is established here.

## Evidence reviewed and independently reproduced

`../before.log` and `../after.log` record **21/21 passing tests** on old and pinned production with identical reach: 18 retained-return histories, viewport9/container9, four all-snapshot compositions and four caught-generation histories. The diff from `../source-evidence-before.ts` adds four histories, their composition fixture and reach state; no old history, comparison, calibration or budget was removed or relaxed.

`../targeted/results.json` records two clean baselines, no nondeterminism and three registered kills under **active native source evidence**:

| Authored fault | First registered route |
| --- | --- |
| `forget-outer-hook` | `400-400/false/all-snapshots-responsive` |
| `restore-only-on-success` | `400-400/false/all-snapshots-throwing-responsive` |
| `omit-hook-restoration` | `400-700/false/false` |

`../../automatic-outer-restoration-correspondence/results.json` independently records M187 and M188 killed on the all-snapshot route; **M183 survives as not-observed**. It remains a gap with its exact directive and is not counted as closed by a permitted fallback explanation.

The gap runner's saved `test-output.log` contains baseline/reach output rather than detailed mutant exception traces. To check the asserted public failure directly, this reviewer ran `replay-public.mjs`, adapted from the author's public API probe with compilation-time substitutions only. Its bundles exist only in memory; no product file is patched. Output is in `independent-public-replay.json` and `replay-public.log`.

That independent replay confirmed:

- Old and pinned code return successfully for root-only/all-snapshot × successful/caught-error compositions (eight observations).
- Clearing the outer hook still returns in both root-only neighbors, but throws `TypeError: Cannot convert undefined or null to object` in both all-snapshot cases after both authored compositions complete.
- Restoring only on success returns in the normal all-snapshot case and throws the same unexpected outer error in the all-snapshot caught-inner-error case. This distinguishes the exception cleanup obligation from normal cleanup.
- Omitted restoration also causes unexpected public emission errors in the composed schedules. The registered ordinary later-emission kill is preserved separately in the gap results.

The independent probe records packet sizes only as diagnostics; it does not assert byte equality or use packet size to decide correctness. It is a direct public-API probe, not a new oracle certificate. The three registered kills are taken from the raw gap results and are corroborated by the directly reproduced public errors. They are not worker setup failures or uncaught harness crashes: the permanent driver's catch records `resized.error`, and its existing law check returns a violation for the missing promised rendering.

Replay from the emitter directory:

```sh
node review-evaluation/outer-restoration-followup/review/replay-public.mjs
```

## Checklist v1 outcomes for this follow-up

| Requirement | Outcome |
| --- | --- |
| ORC-001 | Existing rendering/source authority retained; finite weights, query axes and composition limits stated. No new CSS-extension or private-state promise. |
| ORC-002 | Input-only threshold/weight model and genuinely scalar reference remain independent of the changed machinery. |
| ORC-003 | Law, composition grammar, model, driver, observations and check are distinguishable; opening prose/limits updated with the four new histories. |
| ORC-004 | Finite bounded enumeration adds root/each-authored-snapshot and success/caught-error distinctions; all prior histories retained. No narrowed generated grammar. |
| ORC-005 | Public `.toString()` and real Radix CSS feed retained browser observations; outer unexpected error is explicitly judged at `resized`. |
| ORC-006 | Original corruption calibration retained; three actual authored faults and two correspondence keys rejected through registered laws. Direct replay confirms intended public-error mechanism. |
| ORC-007 | No new important generated property: this follow-up is a finite 18-history enumeration. No fixed/random campaign budget is removed. |
| ORC-008 | No new stateful expected-result model; composition booleans/tags control and witness the fixture, not production state. The pure model is unchanged. |
| ORC-009 | Authored base/patch tags, nested emission and caught generation map explicitly to public themes/actions; no model-only hook identity. |
| ORC-010 | Exact authored inner error is caught; other errors reach the existing law check; pages/browser use cleanup. Probe and receipts distinguish setup failures from intended violations. |
| ORC-011 | Active scalar relation plus independent authored body weight retained. Independent direct replay supplies a separate formulation for the public return failure. Shared scalar normalization is not certified. |
| ORC-012 | This hash-bound record supports the bounded verdict. R12's exact authored fault is killed; M183 and broader gaps stay unresolved. Complete class closure/readiness is not claimed. |
| ORC-013 | Root-only versus all-snapshot and normal versus caught-error neighbors distinguish the two cleanup faults; exact recipe/native query cuts and return remain. |
| ORC-014 | Actual Radix CSS supplies the host premise. Claim remains computed-style receiving with supplied face metadata; glyph paint/loading/fallback identity are not inferred. |
| ORC-015 | Recorded reach actually confirms both authored snapshot compositions and caught generation; old/new counts match. No private collector state substitutes for the public scene. |
| ORC-016 | Permanent file remains a single reusable oracleProperty with histories/calibration, not added ordinary tests. This directory's script is an explicitly labeled review probe. |

## Remaining uncertainty and scope

No complete 241-key campaign or full suite was requested or run by this reviewer. Aggregate counts129 killed/105 survived/7 unreached are collated historical evidence plus this bounded update, not a fresh whole campaign. M183, other unresolved keys, unapplied source-removal proposals, arbitrary nesting/timing/subclass effects, inner packet rendering, glyph paint/loading, older browsers/other OS, canonical MUI integration, and the separate moving inline-leading work are outside this closing verdict. None is declared closed by these finite passes.
