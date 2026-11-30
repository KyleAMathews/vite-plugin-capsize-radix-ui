# Independent responsive oracle review

November 24, 2026. Reviewed installed `oracles-review`, full glossary and checklist v1, plus the design-grammar card. Source is the uncommitted working tree based on f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856; `review-responsive-source-hashes.json` identifies the inspected files. Main-agent changes continued during review; before/after evidence is named explicitly below. No production or oracle sources were changed by this reviewer. Virtual source faults live only in review configs.

## Contract and independent reconstruction

The source authority is Kyle Mathews (GitHub KyleAMathews), November 24: approved cumulative minimum-width viewport/named-container SSR recipes with coordinated role, leading and spacing changes. `work/headless-input-20261124/next-steps.md` records the concrete proposed laws; canonical TODO “November24 approved follow-up” records approval. The user subsequently asked to complete the repair, publication and responsive/paragraph/DevTools work and confirmed the integration laws are general across hosts. The public option spelling is an implementation representation, not a new aesthetic law.

Independent prediction: start at 16px/ratio2/leading1.45, patch body18px at600 and ratio1.5 at900. At widths599/600/899/900, body sizes are16/18/18/18; headings32/36/36/27; line heights23.2/26.1/26.1/26.1. A later leading1.7 patch at900 must retain18px and1.5, giving30.6px body line height. Equal minima apply in author order, undefined fields do not erase earlier authored values. A named container's width, rather than the viewport width, selects its schedule. Normal-leading evidence remains exact by size: a base-only snapshot cannot verify newly requested18px roles.

The numeric model selects the authored inputs independently and exercises below/equal/above every minimum and a return to the small width. The static browser receiver compiles native styles on the server and mounts HTML/CSS with client JavaScript disabled. This is a useful independent second formulation and avoids the repository's earlier external-Vite mutation seam. Native MUI typography and native spacing need their own consumed observations; seeing a generic text paragraph scale is insufficient to judge all adapter-specific code.

## Findings and status

### R1 — Responsive reference evidence could be reported ready while the wider CSS branch was empty (confirmed production defect; independently repaired)

**Claim:** exact normal-leading evidence and adapter readiness remain correct across recipe snapshots.

**Run witness:** supply an Inter reference table containing exactly the base16px role sizes, then request18px at600. Before repair, the root referenceStatus was ready and its18px snapshot was unverified with nine missing sizes. Radix and Base UI returned `status:"ready"` and emitted `@media (min-width: 600px) {\n\n}`; the wider layout silently retained base typography. MUI returned unverified.

**Why missed:** current numeric histories use deterministic numeric leading and no supplied reference context. No readiness observation covered a missing responsive-only size.

**Evidence:** `review-probe-before.json`, `review-probe.ts`. Main repaired getReferenceSizes to union every scalar snapshot's requirements. The same independently rebuilt probe in `review-probe-after.json` now reports root and all four factories unverified, preserving the missing sizes. Disposition: production repair independently confirmed; the generated readiness history should remain in the canonical oracle. Do not mistake this probe for a complete mutation-gap audit.

### R2 — Numeric checker could accept missing/nonfinite observations (source enforcement gap; independently repaired)

Initial check used only `Math.abs(actual-expected)>tolerance`, which does not reject NaN from an omitted field. Main added explicit finite/length checks during review. `review-checker.cjs` captures the actual registered property through a review-only framework shim, obtains its clean trace, deletes the first body observation, then calls the same checker. `review-checker.json` shows clean pass and missing-body violation at `0/body`. Disposition: stale as a current defect, with the missing-field calibration retained as the lasting test idea. The earlier weakness was read from source; no old-checker runtime result is claimed.

### R3 — Removing shadcn's responsive native output survives all its current responsive receivers (confirmed oracle gap; open until stronger receiving)

**Claim:** native shadcn utility role metadata and spacing follow the same selected recipe.

**Source fault:** virtual transform changes the wrapper's `of typography.responsiveVariants` to `of []`, leaving core CSS responsive but removing adapter-specific responsive output. Result: **12 passed**, 90 tests not selected, no setup failures. See `review-shadcn-mutant.vitest.config.ts` and `review-shadcn-mutant.log`.

**Cause:** the receiver renders semantic `p/h1` and its layout uses `--type-space-4`; those are already supplied by core Base UI CSS. It never consumes native Tailwind `--spacing` or text utility metadata. The shadcn wrapper can therefore be deleted while all compared values remain correct.

**Repair:** render actual compiled Tailwind consumers (for example `gap-4`, `h-9`, text role utilities including reference-size metadata) through the same driver/model/check. Keep the original surviving source fault and rerun it against the strengthened receiver. Main has accepted this repair plan. Disposition: confirmed-open at this report's checkpoint.

### R4 — Removing MUI's responsive component style queries survives its current responsive receivers (confirmed oracle gap; open until stronger receiving)

**Claim:** native MUI component geometry stays coordinated with the responsive theme.

**Source fault:** virtual transform replaces `Object.entries(input.components)` with `Object.entries({})`. It removes every responsive styleOverrides patch while retaining typography and spacing changes. Result: **12 passed**, 90 tests not selected, no setup failures. See `review-mui-controls-mutant.vitest.config.ts` and `review-mui-controls-mutant.log`.

**Cause:** the receiver observes body1/h1 and Stack gap, but no native control/code/pre geometry that consumes the removed patches.

**Repair:** include actual MUI small Button/native TextField and their expected reference/control geometry, or another genuinely consumed native component boundary, in the same receiver. Retain and reject the same source fault after strengthening. Main has accepted this repair plan. Disposition: confirmed-open at this report's checkpoint.

### R5 — Sorting, equal thresholds, meaningful context overrides and source evidence are not distinguished by the numeric grammar (confirmed coverage gap; positive public probes)

The original schedule is always ascending with two distinct thresholds. `context:true` adds only a title, so ignoring selected context values still gives the same numeric expectations. Source evidence is not supplied or observed. This leaves the stronger claimed cumulative/context/snapshot behavior weakly judged.

An independent public probe reaches an unsorted schedule with duplicate600 thresholds and an explicit undefined patch: it correctly resolves18px/ratio1.5 at600 and preserves those values when leading changes at900. `review-probe-before.json` and after repeat those positive results. This is a source/grammar finding plus a positive production probe, not a claim that production is wrong on these cases.

Main plans reversed/duplicate schedules and meaningful context scalar/schedule overrides. Also retain exact supplied source-face identity in at least one snapshot/context history, because reconstructed snapshots are intended to preserve that evidence. At equal thresholds, the SSR query checker must find each next occurrence rather than using `indexOf(query)` from the start; repeated identical queries are valid. Disposition: confirmed-open coverage expansion at this checkpoint.

### R6 — Container-name validation accepts reserved CSS identifiers (confirmed input-validation gap; pending repair)

The regexp accepts `none`, `inherit`, `initial`, `default`, `unset` and related reserved identifiers as if they were usable container names. `review-probe-before.json` records accepted values and generated queries. A host cannot provide the intended named container with `container-name:none` or a CSS-wide value. Main plans explicit reserved-name rejection. A parser/browser witness should verify the valid/invalid distinction rather than broadening the existing restricted identifier grammar implicitly. Disposition: confirmed-open pending repair and retained boundary check. Accepting additional CSS-escaped/non-ASCII names is a separate API-domain decision, not required by this finding.

## Checklist accounting

- ORC-001: authority and finite limits are explicit; no new approval needed for enforcement improvements above.
- ORC-002: numeric input-only selection and independent static browser layout are distinct from production's merge/compiler. R1 adds the missing evidence boundary.
- ORC-003: literate opening law blocks and distinct history/model/driver/check are present. The first heading/body structural model was corrected from the existing cap-center contract; `model-correction.md` records why. That was not a product rule change.
- ORC-004: generated size/ratio/leading domains are bounded and reconstructed; R5 identifies absent ordering/context/source axes. Browser receiving is bounded enumeration, not claimed as exhaustive over arbitrary fonts/frames.
- ORC-005: public engine helpers/factories and native static CSS run in the judged module graph. R3/R4 identify run-but-unchecked output.
- ORC-006: corruption calibrations exist. R3/R4 are actual source-fault **survival** outcomes and remain gaps; no timeout/setup error is counted as a semantic result.
- ORC-007: the numeric properties have fixed-seed/random campaigns with identical budgets. The browser enumeration does not claim generated coverage.
- ORC-008: no new stateful model, so the state-minimality trigger does not apply. The width history is input-only and judged at every recorded layout.
- ORC-009: recipe/patch/snapshot/query terminology maps to authored responsive options and complete scalar Typography instances. No hidden browser-resolution state is inferred.
- ORC-010: browser acquisition and cleanup errors are captured as distinct strings; resource lifetime is finally-protected. More than a single final resize is observed.
- ORC-011: the SSR/browser receiver is a meaningful second formulation of numeric selection. Native consumers must be strengthened as R3/R4 describe.
- ORC-012: this record and source hashes preserve review evidence. Final release evidence must update source binding and verdict after current main-agent changes.
- ORC-013: below/equal/above widths distinguish inclusive minima. R5 asks for equal/unsorted schedule histories, not just more fixed answers.
- ORC-014: actual native Radix/MUI SSR supplies native layout premises; Base UI/shadcn semantic text is appropriate for core prose but insufficient for the adapter-specific claims in R3/R4.
- ORC-015: generated states have constructed histories; some are too weak to distinguish their names (R5 context). Current browser states are finite enumeration. No accidental random reach is cited as constructed reach.
- ORC-016: no ordinary example-based tests were added to oracle files. Review probes are explicitly separate from canonical oracle evidence.

The new responsive boundary has fewer than six laws, a pure input-to-snapshot model and no existing state model reduction; no initial design-grammar trigger was evident. If subsequent gap checks leave three or more gaps in one function, apply the design-grammar trigger then rather than adding parallel unjudged branches.

## Verdict at this checkpoint

**Not ready for an unconditional responsive closure claim:** R3/R4 are confirmed surviving source faults; R5/R6 need their accepted enforcement work. R1's production defect and R2's checker weakness have independent repaired observations. The architecture fits the approved laws and the existing scalar API, but passing text/gap checks alone did not yet establish native adapter coverage. No additional typography-policy approval is needed to close these findings. This review does not assess the in-progress DevTools/MCP changes, all browsers/OSes, font-load transitions, fluid interpolation or out-of-container portals.


## Follow-up: strengthened native receiving, independently replayed

The receiver now consumes compiled Tailwind text-sm/gap-4/h-9 utilities and
shadcn dialog-title styling, plus actual MUI small Button and outlined TextField
input geometry. It observes mode-change schedules and nested list paragraph
pairs. Emotion's inert critical-style nodes are hoisted to the head, preserving
content order and establishing real paragraph adjacency.

The **exact same** two review-only source faults were rerun, without modifying
production or changing their semantics:

- R3 shadcn loop removal: **24 intended law assertion failures**, zero setup
  failures, at the first wide branch (for example gap16 instead of18). Evidence:
  `review-shadcn-mutant-final.log` and the original review config.
- R4 MUI component-query removal: **24 intended law assertion failures**, zero
  setup failures, at wide native input height23 instead of25.875. Evidence:
  `review-mui-controls-mutant-final.log` and the original review config.
- The reviewer independently ran the same current native MUI/shadcn selection
  **without faults:48/48 pass**. Evidence:`review-native-clean-final.log`.
  The author's complete current Chromium receiver log is198/198 pass; that full
  log was inspected, not independently repeated by this reviewer.

R3 and R4 are **fixed-now** within this finite Chromium receiving boundary.
Their earlier12-case survivals remain retained as before evidence. These kills
close the identified missing native consumers; they are not an exhaustive audit
of all adapter methods, utility combinations or native control instances.

The independently rebuilt public probe `review-probe-final.json` confirms R1
continues to reject partial responsive normal-leading evidence and R6 now
rejects the tested reserved names while accepting article/_article. The
unsorted/duplicate/undefined merge observations still agree with the independent
expected18px/ratio1.5 cumulative result. R6's production repair is independently
confirmed; the promised supplemental validation oracle is still being added by
the main agent at this checkpoint. R5's broader generated
ordering/context/source-evidence grammar remains pending the main agent's
supplemental oracle and final run. No new production defect was found in this
follow-up.

`review-responsive-final-source-hashes.json` binds this follow-up to current
sources. The remaining review caveat is coverage/evidence completion for R5
and canonical validation retention, rather than the two prior native-output
gaps. This follow-up does not assess in-progress DevTools/MCP/documentation or
extend the browser/OS bounds.

## Final supplement: R5/R6 canonical enforcement

At the parent's request, the reviewer authored
oracles/responsive-edges.oracle.test.ts plus dedicated Vitest/TypeScript configs;
the parent will integrate and review this test addition. It preserves
fixed/random100-run generated histories, exact source/provenance observations
at every width and separate finite readiness/name/minimum validation properties.
Final result:**100/100pass**, clean targeted tsc/ESLint.

The final focused responsive.ts audit kills**23/23automatic mutants with0gaps**.
Nine additional source faults—context selection/replacement, undefined fields,
font/prepared resources, chronological/equal ordering, inclusive minima and
responsive reference requests—all reject through registered laws. Every outcome
is an intended assertion failure. The construction checkpoint was strengthened
after the gap audit showed that a later error could hide a returned invalid
recipe; no performance tolerance or new typography policy was added.

R5 and R6 are **fixed-now** in this API/metadata boundary. All six original
review findings are now repaired or retained as already-repaired test ideas,
with the bounded native receiving and API audits described above. Evidence,
source hashes, raw prior gaps, design-grammar triggers, mutation-key comparison,
limits and checklist accounting are in responsive-edges-evidence.md and its
linked artifacts. This closes the specific review findings, while full release
readiness still depends on the parent's aggregate/consumer/browser checks and
in-progress DevTools/MCP/documentation work. No new production defect was found
in the supplemental challenge.
