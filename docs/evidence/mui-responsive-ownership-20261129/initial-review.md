# Independent review: responsive native MUI ownership

Reviewed 2026-11-28. Production was pinned during this review:

- `src/typography/mui.ts`: SHA-256 `b31a528fcb7fde187c02882b70db93919ac0bb142a05b4f2668fced35d417354`
- `src/typography/mui-role-invariants.ts`: SHA-256 `6311b13fb20f6a3619e46aa642474d9be7dc0f31d880f259750e3449a9092d1f`

Read the review skill, package glossary and checklist v1 in full, plus `PLAN.md`, `proposals/mui-responsive-native-ownership.md`, the integration design grammar, responsive recipe contract, production, receiver/model/history/check, and available RED/GREEN logs. This is an independent review, not the implementation author's self-review. Only files under `reviews/` were written. No source mutation, installation, commit, publication, or delegation was performed.

## Finding

### P2 — stylesheet retention observes empty Emotion text instead of its rules

**Classification:** confirmed oracle enforcement defect; no production rendering defect demonstrated.

**Location:** `oracles/mui-responsive-ownership-fixture.tsx:264`–`271` (`style.textContent` snapshot and `sameSources`).

**Claim/authority:** the repair plan and oracle opening promise retained style sources while CSS responsive boundaries are crossed. The check treats `sameSources` as evidence for that promise. ORC-005 requires the promised public observation; ORC-006 requires calibration of an important enforcement boundary.

**Smallest witness:** render the ordinary mounted/changing/light history at one width and revision, append one valid CSS rule with `insertRule` to an existing Emotion stylesheet, then render the same history again. The stylesheet changed, but the driver reports `sameSources: true` because Emotion's production style element has empty `textContent`.

**Run evidence:** `reviews/additional.json`, field `sheetReceipt`: rule count **4 → 5**, owner style text **""**, reported **sameSources: true**. `reviews/probe.mjs` contains the exact control and uses the actual fixture/public rendering path. This is an observation control, not a production mutant kill. The earlier sandbox Chromium bootstrap failure is retained separately in `reviews/probe-setup-failure.log`; the later elevated run completed normally.

**Repair:** observe ordered CSSOM rule text and stylesheet element identities (or another public snapshot that covers both Emotion `insertRule` and text-based semantic sheets). Keep the revision-change allowance explicit. Add a corrupt-control or fixture calibration that inserts a CSS rule without changing `textContent`, and require the retention law to reject it. The production implementation need not change to fix this finding.

## Findings addressed during review

The initial receiver collected `Frame.edges` and `roles.dialog`, `roles.box`, and `roles.color-prop` without checking them. This was reported to the parent. The current oracle now checks nested CSS-wide/application-variable samples, DialogTitle and Box colors/leading, and the native Typography color prop, with dedicated corrupt-trace calibrations. This gap is therefore not listed as an outstanding finding. Those edits are oracle-only; the production hashes above remained pinned.

## Rebuilt independent observation

From the adopted contract alone, an options-only changing/light body role at width 640 is `#bf360c` with **18 × 1.6 = 28.8px** leading, while a native secondary text Button uses independently supplied palette `#00897b`; a native label retains its native line-height/size ratio. The input-only model selects the eligible breakpoint; `receive` calls `createMuiThemeOptions`, creates real MUI and independent native themes, renders their native components, records computed styles after fonts and animation frames, and the check compares each frame. The direct independent receiving probe agrees: body color `rgb(191,54,12)` and leading 28.8; native palette/label observations agree with their reference. It also returns below 640 and observes the authored base result again.

The new layer rule is ordinary CSS cascade layering, without CSS-wide-value reencoding. Native flat declarations retain priority over the layered role color; unoverridden native role consumers receive authored colors. Responsive leading binds a complete absolute length on the receiving role and updates the token at the query. Every complete role supplies its own token, so nested different-role packets do not depend on an ancestor token. The pruner's named-layer traversal does not make media/supports conditions transparent. No new platform primitive exceeds the existing `@scope` browser requirement: `@layer` is older.

## Targeted receiving evidence

`reviews/rendered.json` and `reviews/probe.log` record real Chromium observations, using the actual receiver fixture with review-only extra history cases injected into the fixture at bundle time. Production is read directly and unchanged.

- Options-only and mounted roots at639,640,960,639: authored body/header, DialogTitle, Box `sx.typography`, native Typography secondary color prop and explicit same-element sx render as intended.
- Nested distinct themes inside a native contained Button: `inherit`, `initial`, `unset`, an application custom property, changing keyword values, `revert`, and `revert-layer` agree with independent direct-color reference elements at all tested widths and on return.
- True scalar options-only recipes, with the responsive schedule removed, preserve native label contrast and native leading ratio at639/640/960. Authored body leading stays23.2px. This is an independent probe; the authored receiver grammar itself still always contains a responsive schedule.
- The source-retention observation control demonstrates the finding above.

No production rendering failure was found in these bounded probes. This does not establish arbitrary third-party CSS, CSS layer configurations, every MUI component, extracting individual properties from a role rather than using its complete packet, named-container behavior, every color syntax, or other browsers. Direct MUI `responsiveFontSizes` already requires unitless leading for grid alignment; no new compatibility claim for that helper is made.

The driver obtains each typography source from its active `?oracle-browser-source` import and supplies that map to the browser build, rather than reading clean filesystem source as an execution fallback. It does not currently read the bridge's client/server transport diagnostic receipts. No false-green transport failure was demonstrated here; `mui.ts` has no exception-catching fallback around its instrumented operations, and page/setup/render errors are recorded. Finish the selected source-fault campaign and retain setup/runtime/transport failures separately from assertion kills before claiming mutation fidelity.

## Checklist v1 outcomes

| Requirement | Outcome |
| --- | --- |
| ORC-001 | Law and limits are stated and trace to the adopted native-decoration/authored-role and responsive contracts. Scalar semantics are preserved by the production design and direct review probe. |
| ORC-002 | Input-only authored equations and clean native-MUI palette reference are independent of the production adapter's cascade construction. |
| ORC-003 | Opening law/limits, model, legal finite histories, production path and final-frame checks are distinguishable and explained. New checks correspond to the already stated authored-role contract. |
| ORC-004 | Generated-history trigger does not apply: the new property enumerates all eight mounted × changing × dark histories with a fixed, explicit width/revision sequence. Its domain is bounded in limits; no history narrowing was found. |
| ORC-005 | Actual MUI receiving path and per-frame computed styles are observed. **Open finding:** stylesheet retention does not observe Emotion CSSOM changes. |
| ORC-006 | Named native/authored corrupt traces are present; the parent added dedicated formerly-unchecked-field calibrations. Baseline logs show actual law failures on unchanged pre-repair production. Source-fault campaign was ongoing when assigned; no completion/kill claim is inferred from its partial log. |
| ORC-007 | Fixed/random generated-campaign trigger does not apply to this finite enumeration. |
| ORC-008 | Stateful-model-change trigger does not apply: expected role values are a pure projection of authored revision/width inputs. Retention state belongs to the observation fixture. |
| ORC-009 | Model body/header/leading and native names map directly to authored roles/components. No new ambiguous combined production concept found. |
| ORC-010 | The driver closes browser and bridge in `finally`, records cleanup separately, and throws setup/render failures rather than counting them as law kills. The independent initial browser setup failure is separately preserved. |
| ORC-011 | Clean native-MUI palette reference and independent direct-color elements give second formulations for the principal semantic faults; they now reach checks. The source-retention control supplies a counterexample requiring an observation repair. |
| ORC-012 | This record includes applicable and inapplicable requirements and ties production evidence to hashes. Parent must retain it with the promoted source/evidence and finish pending source-fault results. No bug-class closure verdict is given while the finding is open. |
| ORC-013 | Width639/640/641 and959/960/961, plus returns, distinguish exact inclusive thresholds from shifted ones for these two explicit boundaries. This is bounded evidence, not arbitrary-threshold generation. |
| ORC-014 | Receiving witnesses use real MUI and real browser CSS cascade, not controlled substitutes. Native palette setup is supplied independently. No cross-browser/provider claim is made. |
| ORC-015 | Generated-property trigger does not apply. The enumeration declares its axes and the explicit histories enter each; the run logs report all eight histories and the corresponding finite reach. |
| ORC-016 | The receiver uses registered oracle properties and their calibrations, with no ordinary expected-answer unit tests added. Files under `reviews/` are explicitly probes, not ownership or gap-closure evidence. |

**Verdict at this snapshot:** no confirmed product defect; one actionable receiver observation defect remains. Complete its repair and rerun its relevant retention control/calibration plus the already pending receiver/source-fault validation before promotion.
