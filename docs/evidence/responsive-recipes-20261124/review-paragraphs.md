# Independent paragraph recipe oracle review

Reviewed November 24, 2026 using installed `oracles-review`, glossary and checklist v1. This review did not edit production or the author's oracle. Source hashes are retained in `review-paragraph-source-hashes.json`; the main agent is actively repairing the slice, so each later result identifies its boundary.

## Authority and independent prediction

Kyle Mathews (GitHub KyleAMathews) approved exclusive paragraph gap/indent modes, indentation only on continuing sibling paragraphs, ordinary structural gaps, unchanged existing defaults, and existing native component margin priority including explicit zero. The canonical TODO's November24 approved follow-up records approval; the concrete pre-approval proposal is `work/headless-input-20261124/next-steps.md`. General integration and profile-independent reference spacing laws apply across all four hosts.

At body16px and line24px, an ordinary top-level consecutive paragraph pair with implicit16px gap has40px reference-baseline distance. Indent mode removes that implicit gap and gives24px distance; only the second paragraph receives the authored indent. When a responsive patch changes indent back to gap at600px,40px must return at600 inclusive. Returning below600 restores24px. Protective profile offsets must not change those reference distances.

For nested paragraphs whose parent already owns protective reservation, individual paragraphs need no protective offset in their interior margins. The existing native list paragraph gap is8px at body16px, so gap mode has32px baseline distance and indent mode must remove that implicit8px to give24px. Existing native quote/dd paragraph gap is already0; preserving those gap-mode defaults means24px remains24px. An explicit native end margin is a separate winning channel.

The author's initial heading-to-body model correction is justified independently by the adopted cap-center geometry: `(headingLine-headingCap)/2 + blockGap + (bodyLine+bodyCap)/2`. The initial simplified half-line formula omitted the differing cap centers. The recorded5.82px discrepancy at H32/B16 is the omitted16*1490/2048/2, not a new spacing law or permission to tune to output.

## Findings and evidence

### P1 — Reciprocal responsive mode changes retained the old zero gap

**Claim:** all responsive recipe relationships, including paragraph mode, resolve at each width; gap and indent are exclusive.

**Original witness:** base indent, body16/line24; a600px breakpoint selects gap. Independent CSS-only Chromium probe observed23.984375px pair distance at599,600 and601, even though indent changed16px to0px. It should change from approximately24px to40px at600. A nested quote pair stayed24px too. The reciprocal gap-to-indent direction worked.

**Cause:** the original `paragraphStyles(gap)` omitted the more specific `p:has(+p)` end-margin rules emitted by base indent. Later lower-specificity generic prose rules did not override them. MUI's original conditional native role had the analogous retained branch.

**Oracle gap:** the original receiving histories kept paragraph mode fixed across all breakpoints, so no history could distinguish correct reset from retained base removal.

**Repair and status:** main now emits matching paragraph edge rules in both modes and supplies an explicit prose-gap fallback for native MUI margins. Independent rerun of the same core witness passes: indent→gap is23.984375→39.984375px at600 and back below600; the opposite direction also passes. Quote transitions behave the same. `review-paragraph-probe-before.json` retains original RED and `review-paragraph-probe.json` retains after. This closes the independently checked core boundary; native expanded receiving remains part of the author's final matrix.

### P2 — Nested native list paragraphs retained an implicit gap in indent mode

**Claim:** a continuing paragraph uses indent OR implicit gap, across integrations and nested semantic grouping.

**Witness:** real SSR Radix Text or MUI Typography paragraphs inside `ul > li`, body16/line24, compact or extended profile, indent mode. Independent native probe observes32px reference-baseline distance and16px second-paragraph indent. The8px implicit list paragraph gap remains, so both separators are present.

**Cause:** the original interior paragraph rules exclude `.rt-Text` and `.MuiTypography-root`; native list p margins retain their existing half-gap. Both profiles reproduce, so this is not a font normalization or metric error.

**Oracle gap:** the initial actual-component receiver has top-level paragraph pairs only. Its heading boundary does not exercise nested paragraph margins or native interior reservation ownership.

**Repair needed:** add nested native paragraph receivers and remove only their implicit continuing edge in indent mode, preserving explicit native end-margin channels and the interior parent-owned profile model. Keep gap-mode existing values as neighbors: list32px, quote/dd24px at line24. Do not insert new quote/dd defaults while fixing the exclusive-separation rule. Main has this finding and is extending the receiver. Status remains confirmed-open until same-path rerun passes.

**Evidence:** `review-paragraph-native-probe.ts`, generated cjs, `review-paragraph-native-probe-before.json` and no-extraction snapshot. Independent Chrome; actual public factories and native components, not recreated native class names.

### P3 — Raw Emotion SSR style siblings are a receiver premise, not paragraph content

Raw renderToString output inserts Emotion style nodes between paragraphs. Literal CSS `p + p` adjacency therefore differs from normal client rendering or advanced Emotion SSR critical-style extraction. The first native probe and author's original receiver showed MUI p+p misses for this reason. Standard head extraction of the same CSS is a valid real-host premise, but it must be recorded; no typography content should be removed and no client typography runtime should be added to make the SSR claim pass.

Main identified the same premise independently and is hoisting generated styles before layout. The independent native probe now does the same before measurements, retaining earlier raw captures separately. This review does not claim that unextracted raw Emotion SSR is certified by those extracted-style results. This is an accepted receiver design with a concrete documented assumption, not a product workaround or a relaxed numeric check.

## Oracle assessment

The current model's expected body, line, paragraph and structural distances come from authored input and independently stated Inter cap-center geometry. It does not import production layout helpers. The public adapters are called on the server; actual Radix/MUI components are server rendered; browser layout is observed at every ascending threshold and return-to-base checkpoint. Core Base UI/shadcn text is semantic markup, appropriately stated as such. These are useful independent receiving formulations.

The original paragraph calibration changes the observed first pair to99px and is useful for that observation, but it does not by itself demonstrate sensitivity to mode-reset or nested-margin defects. Keep original production failures as faults, and add expanded histories that reach both directions, nested native interiors, first versus continuing paragraphs, and explicit margins after resizing. Pinned probes diagnose; lasting generated/enumerated oracle dimensions must enforce the repairs.

## Checklist accounting

- **ORC-001:** authority and limits are present; no new aesthetic default is proposed by this review.
- **ORC-002:** input-only baseline/indent model is independent; reviewer probes read actual public CSS and native components.
- **ORC-003:** opening law prose distinguishes the production path/model/check; expanded nested/mode histories must update that prose and limits in the same change.
- **ORC-004:** initial finite host/target/mode/override axes are explicit. P1/P2 identify missing interactions. They are enforcement expansions, not grounds for narrowing the adopted law. Interior existing-gap neighbors matter to default preservation.
- **ORC-005:** all original resize phases are checked. New mode/nested observations are required before closure.
- **ORC-006:** existing corrupted-pair calibration rejects; original P1/P2 wrong designs provide actual production RED. Final retained source faults/gap results are still the main agent's release work.
- **ORC-007:** the receiving boundary is explicitly finite enumeration; random pixel range coverage is not claimed. The separate responsive resolution oracle supplies fixed/random numeric campaigns.
- **ORC-008:** no stateful paragraph model is introduced, so state-minimality trigger does not apply.
- **ORC-009:** reference baseline distance combines previous line end, implicit/explicit gap and next line start; parent-owned interior reservation differs from top-level per-paragraph protection. These distinctions must remain explicit in the expanded model.
- **ORC-010:** pages close in `finally`; cleanup errors remain distinct acquisition data. Independent probes do the same. No failure is counted as a kill from setup alone.
- **ORC-011:** the reviewer supplies independent actual browser/native observations, and the cap-center formula is derived without production output. No alternative semantic fault requiring a further formulation was identified beyond the reported interactions.
- **ORC-012:** this work record and source hashes bind the findings, but final green/mutation evidence is not yet complete. This is not a whole-slice readiness claim.
- **ORC-013:**599/600/601 distinguish inclusive thresholds; P1 adds mode consequence at that threshold. Nested explicit/implicit edges need their nearby witnesses.
- **ORC-014:** native Radix/MUI components receive the actual adapter output; extracted Emotion CSS is an explicit host premise. Semantic BaseUI/shadcn paragraph evidence does not certify native editor runtime.
- **ORC-015:** finite enumerated state reach is declared. Mode-change and nesting states must be added with the new histories rather than only mentioned in prose.
- **ORC-016:** the author's oracle routes all comparisons through oracleProperty; independent scripts are diagnostic probes, not a substitute for production oracle enforcement.

No law revision or new user approval is requested. Remaining checks are enforcement work under already adopted laws.

## Independent follow-up verdict after repairs

The final ordered source snapshot is bound by `review-paragraph-final-source-hashes.json`. No production changes were made by this reviewer.

P1 is independently fixed on the original CSS-only reciprocal-mode witness. P2 is independently fixed on the original native nested-list witness and both profile neighbors: Radix and MUI retain32px list paragraph baseline distance in gap mode and now give24px in indent mode. Top-level distances remain approximately40/24px; native quote/dd distances remain24px in both modes, preserving existing defaults. The same standard Emotion head-style extraction premise is applied; raw pre-extraction observations remain retained separately. Final native results are in `review-paragraph-native-probe.json`; `review-paragraph-native-probe-extracted-before.json` retains the preceding failing extracted-style witness.

A separate12-row public token probe passes for default indent, body1.5, rhythm.75, role2, fixed12px and body0 at widths599 and600. The breakpoint changes body16→18: body/rhythm/role amounts scale, fixed pixels and explicit zero remain fixed, and paragraph gap remains0px in indent mode. These finite diagnostic probes are in `review-paragraph-quantity-probe.{ts,cjs,json}`; they do not claim a new generated oracle range.

The author's expanded browser receiver now includes mode-change schedules in both directions, nested list/quote/definition paragraphs, and native explicit zero/positive margin histories across all four hosts and both query targets. Its final Chromium run records198/198 passing checks in `receiving-final-chromium.log`. That source expansion addresses the missing P1/P2 interaction dimensions rather than only pinning the reviewer's samples. The separate independent probes above confirm the original bug and nearby behavior using a different driver.

**Verdict:** no remaining blocker found in this bounded paragraph CSS/Chromium review. P1 and P2 are fixed on their independently reproduced boundaries; P3 remains an explicit receiver assumption. This verdict does not substitute for the main agent's final Firefox/WebKit, mutation-gap, package-consumer or published-byte verification. No additional user decision is needed.
