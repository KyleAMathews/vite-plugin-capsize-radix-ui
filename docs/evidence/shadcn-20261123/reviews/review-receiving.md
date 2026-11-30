# Independent shadcn receiving review

Read installed oracles-review SKILL, glossary and checklist v1 in full for this
slice. Read-only production/oracle review. No study files or other chats were
changed. The author is repairing findings concurrently; this report describes
the reviewed initial implementation and identifies its executed probes. Current
snapshot identities are in review-receiving-hashes.json; request a final follow-up
on the repaired source and its evidence.

## Independent reconstruction

From shadcn's native new-york-v4 classes and Tailwind relationships, a16px theme
with1.45leading gives body line23.2px, spacing unit23.2/4=5.8px, gap4=23.2px,
default button h9=52.2px, and text-sm14px/20.3px. Semantic h1 at ratio2 is
32px/35.2px; native DialogTitle text-lg is18px with authored heading line19.8px.
A two-line body and two-line h1 with one gap4 occupy140px in the reference frame.
An explicit42px frame/18.5px font/1.2leading overrides those defaults. Native
button uses font-medium500. Native Input has no weight utility and inherits the
active source weight through Tailwind preflight, so a700body yields700input.

The independent arithmetic oracle reconstructs these numeric/native ratios,
but initially contradicts that native input-weight fact. Its expected400 tracks
the adapter's new override instead of the native source relationship.

## Findings

### R1 — confirmed native input-weight regression / wrong expected rule

`demo/shadcn/input.tsx` has no font-weight class on its editor. Tailwind preflight
inherits font weight. The adapter forces `font-weight:400` and selects400face
normalization ratios; the oracle also expects400, even under authored body700.
The user approved preservation of source roles/native relationships, not this
new weight override. This is a model/implementation shared mistake.

Executed real Tailwind4.3.3+Chrome probe (`review-receiving-probe.cjs/.json`):
body400/native input400; body700/native input700; body700+adapter input400.
The probe uses the exact native Input element/classes from the registry source;
React Input only forwards these classes/props and supplies no weight policy.
This isolates the CSS/native-inheritance premise without a full browser campaign.

Repair weight and measured-face selection together: inherit the active source
weight/normalization, rather than retaining the400ratio after inheriting700.
Strengthen the shared role law on bold/inherited sources, show RED against the
unchanged adapter, then GREEN and a fault reproducing the forced400regression.
Button's explicit native medium500 remains a distinct valid source fact.

### R2 — confirmed non-distinguishing managed-prose portal premise

The fixture sets `document.body.className` to `type-neighbor type-prose` for
portalInside. Generated managed-prose selectors are `:scope .type-prose p`.
Putting .type-prose on the scoping root itself does not satisfy the descendant
.type-prose part, so the bare portal p does not test ancestor managed-prose
leakage. The body scope can still test other selectors (for example dialog-title),
so this is specifically the promised managed-prose/bare-paragraph boundary.

Executed public-adapter CSS + real Tailwind/Chrome proof:
- Existing body.type-prose arrangement: bare popup p stays20px/29px/work-sans
  whether its data-typography-scope marker is present OR removed.
- A separate descendant .type-prose container: marker present gives
  20px/29px/work-sans; removed marker leaks14px/21px/inter.

Evidence is the portal array in review-receiving-probe.json. Supply a real
neighbor-scope descendant prose container and put the actual Radix/shadcn portal
there (or wrap the receiving portal node in that container), retaining the real
component portal behavior. Require the missing-marker/wrong-boundary fault to
reach the bare p check. The Base UI core's own receiving proof does not make an
incorrect extra receiving-premise claim true.

### R3 — confirmed partial-reference provider/model premise mismatch

The initial baseline-full report fails32of432checks on native partial references.
The driver provides core normal-size keys using exp(step*log(ratio)), while
Typography requests exact keys generated with ratio**step. At base14/ratio1.5/
step.25, provided size is15.493546875804505 and requested size is
15.493546875804501. Production correctly reports the unprovided exact key as
missing, while the model assumes the entire core request was satisfied.

This is an oracle provider/model premise defect, not evidence of a product
matching error. I reproduced the numerical distinction in plain Node and read
the baseline's concrete replay/failure. Preserve exact reference matching.
Provide the intended controlled premise through the public requested-size list,
record that provider data, and predict remaining native requests independently.
If a deliberately mismatched-size premise is tested, independently expect it to
remain unverified; do not silently round keys or change production to pass.

### R4 — required scope/evidence states depend on random draws

All constructed numeric histories use witness.outerLast=true. Normal stylesheet
order is random-only, and neither order has a declared reach predicate. Similarly,
all constructed body sources are Work Sans→Source Serif4; their native500button
faces are unmeasured. Inter500is measured, but that side of the exact native-face
guard is random-only. The guard itself correctly uses expected500, not observed
weight, but its measured premise should be required by construction.

Add declared/constructed states for both stylesheet orders and measured versus
missing native-medium evidence. Keep the independent native weight guard and
all existing axes/budgets. This strengthens adopted laws; it needs no new policy.

## Receiving/source/animation observations

The fixture imports actual copied Button/Input/Dialog registry components with
MIT notice and real radix-ui behavior. Tailwind's compiler builds the utilities;
the source-string AST scan includes the separate button-variants module and all
explicit text utilities. The semantic driver uses the same native class facts,
while the independent model derives expected native numeric relationships.
This is a credible real receiving handoff, not a hand-crafted utility simulator.
Source snapshot hashes/provenance should be archived with final evidence.

Each factory runs in the instrumented Node graph and only its plain packet
crosses into the browser. The browser does not re-run the production adapter.
Four font families and400/700faces are loaded from actual local assets. Exact
source outlines are independent premises for the rendered-cap measurement;
missing native500faces remain structured unverified lowercase evidence. No
claim is made that unmeasured font variants are certified.

The mounted checkpoint waits for loaded fonts, forces style/layout, then awaits
actual current Web Animations finished promises. This is appropriate for
Button's real transition-all during size/font updates; it avoids sleeping or
sampling an animated intermediate font/height. Input focus probes happen after
this wait, but their native transitions affect color/box-shadow, not measured
font/frame geometry. Frame-relative reads occur after each focus-induced scroll.
Editing.active is sampled separately after each input is focused, not a claim
that all controls are simultaneously active.

Dialog's animate-in/out utility names require an additional animation stylesheet
in normal shadcn setups; this fixture imports Tailwind core only. Do not count
this as testing those entrance/exit animations. Their settled typography is
still meaningfully tested; opening/closing animation lifecycle coverage remains
unresolved. The native Input baseline/paint remains explicitly unverified and
no observer/relative translation is attached to its decorated editor.

## Evidence status and checklist v1

The initial baseline-full is RED (32of432checks), so its blocked sampled mutant
is not a kill or closure. My two executed CSS/native browser probes are direct
receiving evidence, not registered oracle mutant kills. No competing full
browser campaign was run. A final passing campaign and registered faults are
still required after the author applies repairs.

- ORC-001: adopted general authorities are identified. R1 is an unsourced new
  input-weight rule; preserve native inheritance instead.
- ORC-002: arithmetic native model is independent apart from the shared wrong
  weight premise (R1). Font outline catalog is a trusted input, not adapter output.
- ORC-003: opening prose/models/history comments are literate; final wording must
  match repaired input mapping and accurately describe the managed-prose premise.
- ORC-004: bounded reversible primitive grammar; axes/exclusion documented.
  Required style-order/native-evidence dimensions need constructions (R4).
- ORC-005: actual production packet/components are exercised; R2 weakens one
  receiving claim, R3 supplies a different premise than the model assumes.
- ORC-006: four bound checker calibrations present. Initial RED blocks mutation
  evidence; direct probes are correctly distinguished from registered kills.
- ORC-007: fixed/random campaigns share grammar, driver and checks with replay.
- ORC-008: no stateful-model-refactor trigger; model is a pure plan function.
- ORC-009: native utilities, semantic headings and dialog titles are distinguished
  rather than conflating their scale steps.
- ORC-010: browser histories and withHistoryCleanup preserve resource ownership
  and cleanup diagnostics. Current animation promises are awaited, not slept.
- ORC-011: triggered by input-weight shared mistake; actual native DOM+Tailwind
  inheritance is an independent second formulation and rejects forced400.
- ORC-012: final source identity, reviews/dispositions, reach and RED/GREEN/fault
  evidence must be archived in a versioned record. Initial run is not closure.
- ORC-013: viewport767/768 and authored override witnesses distinguish native
  relationships. Missing-key exactness and measured500need repairs above.
- ORC-014: real utility/compiler/registry handoff exists. R2/R3 identify specific
  bad controlled premises; they must be repaired or their claims left unresolved.
- ORC-015: many dimensions have constructed reach, but both stylesheet orders
  and both native-medium measurement states are incomplete (R4).
- ORC-016: oracleProperty owns registration; no ordinary example tests found.

No new sizing formula, larger frame policy or font-study change is proposed.
These are fixes to the existing native relationship and evidence contracts.
