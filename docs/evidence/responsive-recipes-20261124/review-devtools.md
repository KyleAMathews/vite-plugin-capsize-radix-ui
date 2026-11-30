# DevTools recipe oracle review

November 24, 2026. Independent review using the installed `oracles-review`, full glossary and checklist v1. Working-tree base `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`. Source hashes are in `review-devtools-source-hashes.json`; the main agent is actively repairing this slice, so later bytes require the final reruns noted below. No production source was changed by this reviewer.

## Authority and independent predictions

Kyle approved the same responsive and exclusive paragraph model for DevTools, the existing controlled editor contract preserves unrelated settings, and preset selection preserves overrides. The public `TypographySettings` now accepts the engine's `ParagraphSeparation` and `ResponsiveRecipe` directly. `px(24)` therefore means a fixed 24px indent; editing its number to20 must retain that basis. A breakpoint at600 that sets body18px followed by a900px patch that changes only the ratio must display18px as the latter row's inherited body size. Editing a minimum width must retain its other authored fields. Preset changes may change default font fields but must retain both recipe objects.

The probe mounts the real public React/Radix panel, supplies external settings, performs native input/menu/button events, and records the host's actual `onChange` payload. Its expectations come from the input's authored units and fields, not from the panel's CSS or a production resolver. `review-devtools-probe.{cjs,log,json}` retains the run.

## Findings

### D1. Editing a fixed-pixel indent changes its unit (confirmed production defect)

**Claim challenged:** recipe controls edit the same authored setting and preserve the user's size intent.

**Smallest run witness:** supply `{paragraphSeparation:{mode:"indent",indent:{basis:"px",value:24}}}` at body16px; change the numeric indent control to20. The control correctly displays the updated `Indent · px` label, but its callback publishes `{basis:"body",value:20}`, turning the requested20px into320px. The numeric callback still hard-codes `basis:"body"`. This also changes externally supplied `role` and `rhythm` spelling even where current numeric results happen to coincide.

**Evidence:** actual Chromium event run in `review-devtools-probe.json`, `initial` and `indentEdit` packets. The same run confirms inherited row size18px is now rendered correctly, so that independent concern is already repaired.

**Repair:** retain the current authored quantity basis when changing its numeric amount. Extend the history dimension with external `px`, `body`, `role`, `rhythm`, omitted/default and zero amounts, and check both labels and callbacks. Keep current body-unit cases as neighbors. The existing event grammar always creates an indent from gap mode, so every observed amount begins with body units.

### D2. Unrelated-setting corruption survives the recipe oracle (confirmed enforcement gap)

**Claim challenged:** every recipe edit retains unrelated values.

**Source fault:** replace generic `update()` delivery with `onChange({...settings,[key]:value,leading:2.25})`. All15 current event checks still pass, even though every recipe edit silently changes the original1.5 line height. The virtual transform is asserted to reach the real panel source and runs through the actual Vite-built browser component; it never modifies source on disk.

**Evidence:** `review-devtools-unrelated-mutant.config.ts`, `review-devtools-unrelated-mutant.log`:15/15 passed, intended production path reached, therefore a **survivor**, not a setup failure.

**Repair:** compare complete expected settings or an explicit projection of every untouched field at every edit checkpoint. Seed non-default body/heading/weight-independent editor values and hidden breakpoint options, so broad resets and shallow replacement cannot pass. The independent external-state probe confirms current minimum-width edits retain `baseLineHeight:1.7` and the nested paragraph patch, while preset/add/remove actions retain recipe data; preserve those positive witnesses.

### D3. Initial paragraph-mode update is overwritten before observation (challenge running)

The driver chooses indent, immediately changes its amount, then records the first settings value. The control's initial default amount is therefore not observed at its `onChange` checkpoint. A virtual fault changing initial body indent1 to99 is retained in `review-devtools-intermediate-mutant.config.ts`; its result will be appended. Observe the host callback after each logical action, rather than only after grouped actions, and keep emitted callback data when intermediate delivery itself carries the promise.

## Positive receiving evidence

The independent external-state probe confirms:

- An omitted later breakpoint body size renders the cumulative18px value rather than the base16px.
- Editing a minimum width preserves its authored leading and nested paragraph options.
- Preset selection retains paragraph/responsive objects while changing default font fields.
- Add/remove breakpoint operations preserve the remaining patches and their hidden fields.
- These actions do not submit a containing form.
- Demo source forwards both optional recipe fields directly into `TypographyConfig`.
- MCP schema explicitly includes paragraph quantities, strict mutually exclusive modes, responsive patch fields and root/context schedules; invalid names and recursive schedules are rejected rather than silently dropped.

`ready=false` need not disable these numeric recipe controls: their public geometry is deterministic and requires no font evidence. The existing measured-leading readiness rule is separate.

## Evidence order and limits

The initial DevTools RED/first GREEN logs contain `process is not defined` and JSX-runtime setup failures. Those are not semantic kills and do not prove pre-implementation RED. The later clean15-case run is meaningful GREEN. Main is adding an exact missing-recipe-section source replay; retain that as a source mutant, not as a claim that the initial historical setup failure was semantic RED.

The browser driver reruns the real component on fresh pages and uses finite enumerated histories. Automatic source mutation transport into separately Vite-built fixtures remains a broader known framework boundary; retained direct virtual source replays matter here. This review does not certify keyboard/AT coverage, every externally authored patch, visual density, all browsers or installed-package bytes.

## Checklist accounting

| Requirement | Outcome |
| --- | --- |
| ORC-001 | Approved shared-model/preservation/reset authority is stated; finite event limits explicit. D1 breaks the supported-unit contract. |
| ORC-002 | Event expectations derive from authored choices; no normalization helper computes expected callback payloads. |
| ORC-003 | Law/model/history/driver/check are distinguishable, with literate opening. |
| ORC-004 | Twelve finite size/amount/target histories are declared; external unit/hidden-field dimensions need D1/D2 strengthening. |
| ORC-005 | Actual public panel and callback are exercised. D3 identifies a missing intermediate callback checkpoint. |
| ORC-006 | Existing dropped-values calibration rejects acquisition loss; D2 is a semantic survivor requiring a stronger check. Original missing-section mutant still pending main. |
| ORC-007 | Not triggered for the explicitly finite enumerated history source; no generated broader-domain claim is made. |
| ORC-008 | Model has no stateful abstraction changes; action checkpoints still need D3. |
| ORC-009 | `values` are host callback snapshots; preset, breakpoint and recipe terms match public types. |
| ORC-010 | Fresh pages close in `finally`; errors retain acquisition/cleanup distinctions, browser closes in suite cleanup. |
| ORC-011 | Independent external-state event probe supplies a second formulation for quantity/preservation faults. |
| ORC-012 | This record and hashes retain findings, run classifications and limits; historical setup failures remain distinguished. |
| ORC-013 | Numeric input edits and hidden inherited fields have concrete distinguishing witnesses; finite scope is stated. |
| ORC-014 | Real React/Radix provider supplies menu/input behavior; no fake callbacks stand in for public component events. Main demo/package receiving still separate. |
| ORC-015 | Enumerated reach reports both targets, both sizes and fractional amounts; external unit cases need expansion. |
| ORC-016 | Registered oracle route only, no standalone example tests added to oracle source. Independent probes remain labeled probes. |

Current bounded verdict: D1 and D2 remain blockers for a claim that the DevTools recipe controls preserve the full authored settings contract. Rerun the same probes and source faults after the main-agent repairs, then append the final disposition rather than replacing this original review.

## Final follow-up

The main agent repaired D1 and strengthened the callback oracle. The original findings above remain intact; final bytes are bound in `review-devtools-final-source-hashes.json`.

- **D1 fixed in the checked unit boundary.** The exact same independent probe now records `{basis:"px",value:20}` after editing24px to20. The label remains `Indent · px`, inherited second-row body remains18px, hidden breakpoint options/preset/add/remove behavior still survive, and no containing form submits. Original before and final after packets are retained as `review-devtools-probe-before.json` and `review-devtools-probe-after.json`. Canonical histories now include externally supplied fixed-pixel indents alongside the existing body-unit neighbors. Other equivalent body-relative bases still rely on the same preserved-basis code path and separate engine quantity evidence; no all-quantity UI certification is inferred.
- **D2 closed by a semantic kill.** The exact unrelated-leading virtual source fault now fails all24 selected event histories at the first changed checkpoint: actual2.25 leading versus authored1.5. `review-devtools-unrelated-mutant-final.log` records24 intended law assertion failures plus the bound calibration's clean-run failure under the mutant; there are no fixture/setup errors. Full settings are compared with independent expected snapshots.
- **D3 closed by intermediate observation and a semantic kill.** The driver now records after each logical edit, including the initial mode selection. A source fault changing the initial indent1 to99 fails12 normal-start histories at checkpoint0, while12 already-indent histories retain their untouched setting and pass. `review-devtools-intermediate-mutant-final.log` records those12 law failures plus the bound calibration failure. The earlier mixed run overlapped main-agent changes and included unrelated pixel-unit failures; it is not counted as an intended-law kill. The final replay establishes the repaired checkpoint directly.

Clean canonical event run: `devtools-final.log`,27/27 passed. The two independent virtual source faults compile through the same real component path and reject the intended public callback results. Initial process/JSX setup failures are still not counted as historical semantic RED. The main agent retains its explicit missing-section replay and installed-package receiving separately.

Updated checklist outcomes: ORC-004 now includes fixed-pixel and original body-unit neighbors; ORC-005 checks each logical edit; ORC-006 has two concrete source-fault kills beyond the acquisition calibration; ORC-012 retains original and final reports/hashes. All other checklist outcomes and limits above remain.

Final bounded verdict: no remaining blocker found in this Chromium DevTools authored-recipe/event review. This is not a declaration of complete automatic mutation coverage, cross-browser visual/AT behavior, or release artifact identity. MCP schema/inspection and actual demo/installed-package receiving retain their own oracle evidence.
