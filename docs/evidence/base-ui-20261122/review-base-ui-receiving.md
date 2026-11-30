# Independent Base UI receiving review

Read the installed oracles-review skill, glossary and checklist v1 in full.
Read-only production review. Snapshot identities are in
review-base-ui-receiving-hashes.json; the author is strengthening the oracle in
parallel, so findings below describe the initial144-check source, not later fixes.

## Independent reconstruction

For base16.5px, ratio2, body leading1.45, heading leading1.1, predict body
line23.925px, h1 size33px and line36.3px. The flow contains two lines of each
plus one body rhythm, so reference height is144.375px. A42px frame centers its
reference capital at baseline(42+16.5*1490/2048)/2 =27.002197265625px. This uses
authored values and ordinary Inter capital geometry, not generated CSS. The
oracle's arithmetic model agrees. Both real Base UI Button/Input/Dialog and
ordinary HTML receive the exact packet compiled in the instrumented Node graph.
The public factory is not re-executed in the browser.

## Findings

### R1 — confirmed nested-scope leakage; absent receiving history

The shared integration authority includes nested context isolation. The new
receiving fixture mounts sibling roots only. Real Chrome public-API probe:
outer20px/1.6 and inner14px/1.5, inner stylesheet before outer stylesheet, a
managed p/h1 inside the inner root. Actual p20px/32px, h1 40px/44px; expected
p14px/21px, h1 28px/30.8px. Outer descendant role rules win by source order.
This defect is inherited from shared semantic CSS, not Base UI behavior.

Run evidence: review-base-ui-nested.cjs and review-base-ui-nested.json. The
initial sandbox Chrome launch failed; the approved browser run succeeded. The
first failed launch is not evidence about the product.

Repair the shared scope boundary under the adopted isolation law, with nested
receiving histories, both stylesheet orders, different size/family/leading and
live parent/child updates. A sibling-only pass cannot certify nested support.
Relevant source: typography.ts:410 and430 descendant role declarations.

### R2 — normalized visible size is not observed

Role observations record computed nominal font size, family, weight and line
height, but no actual lowercase/uppercase measurement. These fields do not
change when font-size-adjust is lost. Real loaded Work Sans400 at16px:
clean1ex =8.71875px, local font-size-adjust:none fault1ex =8px, while both
record16px/23.2px/work-sans/400. Reference-baseline correction intentionally
remains independent of the font's ink, so placement checks do not substitute.

Run evidence: review-base-ui-normalization.cjs/.json. This is a direct browser
probe of the missing observation, not a registered mutant kill. Add independent
actual lowercase measurements and selected-face evidence as in the existing
integration receiving oracle, retaining the current sizing formula. Cover body,
heading, button and editor in root and portal.

### R3 — frame CSS is masked by fixture styles

The adapter emits display:inline-flex/align-items:center for frameProps, but
the fixture repeats those exact declarations inline on the frame. Losing the
adapter declarations cannot affect that receiving witness. Read from source:
base-ui.ts:34..36 and fixture.tsx:59..61 in the initial snapshot.

Remove duplicate inline frame layout while keeping the authored dimensions.
Show that an authored frame display/centering fault is rejected. Inline button
layout is app-owned and appropriate; the duplicate concerns frameProps' emitted
behavior specifically.

### R4 — exact missing-size metadata is underchecked

The missing branch requires status and nine entries, not the requested numeric
sizes. Nine999s would satisfy it. This breaks the promised visible evidence
needed for callers to acquire the missing references. Read from source:
check at oracle.test.ts:175..177. Predict the nine requested scale sizes from
authored base/ratio and compare them at every phase; retain count and status.

### R5 — update evidence is size-only

The design text says live size/font update, but the initial driver only changes
base by.5px; selected body/heading fonts remain fixed. Static mixed families
are covered. Add actual selected-font swaps under the existing update law or
label the evidence accurately as size-only. This is an evidence/claim mismatch,
not proof that production font switching fails.

## Suitability and limits

A headless adapter is appropriate: Base UI has no built-in typography/spacing
ladder to invent. Root/portal props, opt-in native controls and app-owned frames
preserve its conventions. The reusable rhythm remains a CSS variable for the
app's layouts. Native-input paint is explicitly unfinished. I found no reason to
change the chosen sizing algorithm or force larger frames/line heights.

The first author campaign reports144passing tests and one sampled adapter fault
killed; I read that report, did not rerun the whole suite. My attempted three
--only authored-fault command selected zero files/tests/mutants because that
selector did not match framework mutant keys. Its0gaps is no evidence and is
not counted. Source-level findings and the two separate real-browser probes are
identified above. No production files were edited and no commits were made.

## Checklist v1 disposition for initial source

- ORC-001: authorities identify Kyle's adopted general integration contracts;
  nested applicability is incomplete (R1), normalization observation incomplete(R2).
- ORC-002: pure arithmetic model is independent of emitted CSS. Browser font
  sources are shared trusted inputs; no production output enters expectations.
- ORC-003: literate opening and local model/history comments present; initial
  three-property design text differs from actual four properties, and live
  font-update prose overstates evidence(R5).
- ORC-004: primitive grammar is reversible; axes and ratio0 exclusion named.
  Nested and actual font-update dimensions are missing for the shared claim.
- ORC-005: exact production packet reaches real components; nominal role
  observations are adequate for nominal roles, insufficient for normalization(R2).
- ORC-006: each law has a bound corruption calibration. Initial author sampled
  fault kills one route. My zero-selection run is not a kill or survival.
- ORC-007: fixed/random campaigns use the same grammar/driver/check and print replay.
- ORC-008: not triggered by a stateful-model refactor; this is a pure plan model.
- ORC-009: reference geometry and selected role names align with the existing model.
- ORC-010: shared withHistoryCleanup preserves failures; browser histories own pages
  and release at teardown. Browser collaboration is the existing shared mechanism.
- ORC-011: triggered by nominal-vs-visible-size semantic fault; independent DOM1ex
  probe distinguishes it. Full exact-outline observation repair remains needed.
- ORC-012: evidence record should archive this report, hashes, final checks and
  dispositions with the final reviewed source. No whole-integration closure yet.
- ORC-013: constructed mixed/fractional/profile/update/missing states distinguish
  nominal arithmetic laws. Exact missing-size boundary is underchecked(R4).
- ORC-014: ordinary HTML and actual Base UI reuse the same model/check and loaded
  browser premises. Native input correction runs actual browser code; its general
  implementation mutation ownership is not established by this adapter-only run.
- ORC-015: states have constructed histories. Initial report passes reach tests;
  no added nested/font-swap state exists yet.
- ORC-016: only oracleProperty registers test laws; no ordinary example tests found.

These are initial findings for the author to evaluate, not approval of later
source. Request a follow-up on the strengthened oracle and any shared-scope fix.
