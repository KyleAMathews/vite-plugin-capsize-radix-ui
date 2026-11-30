# Font-source receiving oracle review — raw findings

2026-11-23. Independent focused review by `/root/review_history_ownership`. Pinned oracle-review skill, glossary and checklist v1 were read fresh in full. Reviewed receiver SHA256 `79eea2eacee26fc9e9e02916f82418c67916247c1af60b18aebf9c9853fcef64`, preserved in `review-receiving-oracle-under-test-*.ts`. Shared source/oracles, font assets and frozen sizing study remained read-only. No browser, campaign or `prototype:prepare` command was run by this reviewer. Another reviewer owns the actual browser/registration premise audit.

## Verdict and scope

The receiver meaningfully extends the static artifact law: real compiled aliases are compared with raw same-byte faces at an independently derived physical em, while nominal CSS size, explicit line height, reference rhythm and control placement are checked separately. Actual-size glyph measurements and64×ideal lowercase measurements remain distinct. All intermediate A/B/A phases are retained and checked, so their observations are not lost at the final `loaded` checkpoint.

Two checker-completeness defects and one warm-history coverage gap need repair before a strong receiving-oracle claim. Missing measurement containers throw in the checker; equally absent or impossible actual-size signals pass when ideal evidence is correct; and the original warm driver remounts all text nodes rather than updating retained nodes. These findings do not demonstrate incorrect rendering by the current compiler. Parent has accepted the findings for oracle-first repair and is retaining fresh-node warm-cache coverage while adding persistent nodes.

Profile states currently prove invariant reference geometry across selected profiles. They do not directly prove protected above/below bounds or paint/clipping; keep that distinction in the evidence. Native-editor paint, aggregate adapters, variable/italic sources, every glyph and layout-shift behavior remain outside this receiver.

## Authority and rebuilt observation

The authority is Kyle Mathews (GitHub KyleAMathews),2026-11-23, approved law2 in `outputs/font-source-normalization-proposal.md`: once-only normalization at loaded exact-face checkpoint, unchanged authored size/leading/semantic spacing/reference controls, and distinct actual-size/ideal evidence. The static source/identity/missing-evidence laws remain in their own reviewed oracle. No weighted visual-size formula is introduced.

From authored size16.5, leading1.45 and spacing1 alone:

- line height is23.925px; paragraph gap23.925px;
- first baseline is `(23.925 +16.5×1490/2048)/2 =17.964697265625px`;
- subsequent baselines are first+line, first+2lines+gap and first+3lines+gap;
- four-line reference flow height is119.625px;
- a42px control frame's reference baseline is `(42+16.5×1490/2048)/2 =27.002197265625px`;
- ideal lowercase extent is `16.5×1118/2048 =9.00732421875px`.

For each exact raw font anchor, the physical raw em is nominal size×units×(1118/2048)/raw x-height. This expected relation does not call compileFontSource's scale calculation. Raw browser shaping/hinting is allowed its own actual-size result; ideal metrics do not replace that reading.

Actual path read in full: frozen codeFontSources/codeAnchors → compileFontSource → compiled CSS/usage packet plus existing text/reference/control packets → loaded CSS alias and separately registered raw FontFace → actual DOM ranges/control markers and canvas metrics → one data observation containing every phase → model/check at loaded. Raw aliases are explicit same bytes and physical size; current nominal helpers receive the compiled alias with CSS adjustment disabled. `createBrowserHistory(...,{reuse:false})` gives each history a fresh owned page, and warm phases share that page/registered faces. Abort/check/cleanup use the existing owner helpers and AsyncLocalStorage signal boundary.

## R-O1 — Incomplete observation shapes crash the checker

**Claim:** receiving/measurement failure should be represented at loaded and rejected by the law, rather than becoming an unclassified checker runtime failure (ORC-005/006/010).

**Run witness:** starting from a finite, complete legal synthetic trace accepted by the actual checker, omit or set null the `phases` array, its first phase, or a phase's baselines/frame/ink/rawInk array.12 controls throw TypeError while reading `.length` or `.loaded`. Undefined array elements are legal dense recorded data; sparse arrays were not used.

**Why:** the check constrains lengths and finite numbers only after assuming that every container exists and has the expected array shape.

**Repair:** guard Reading/Phase/array shape before use, then require complete finite scalars/vectors and phase count. Missing/incomplete measurements should report loaded geometry at loaded. Add a registered missing-measurement calibration before the guard change; preserve the existing double-correction calibration's intended comparison route.

## R-O2 — Ideal evidence can mask absent actual-size signals

**Claim:** actual-size advance and sampled ink are required separate observations of the loaded target; ideal evidence cannot stand in for an absent actual measurement. These are known nonempty Latin fixtures.

**Run witness:** retain valid reference layout, resource/loaded flags and ideal metric; replace every phase's width/rawWidth with0 and both ink vectors with `[0,0,0]`. The actual checker passes. Replacing paired widths and all ink components with−1 also passes.

**Why:** actual alias/raw measurements are compared only against each other. Equality of two invalid readings satisfies that relation, while the separate ideal measurement remains correct.

**Repair:** require finite positive advance/sample widths and a positive measured x vertical extent/ascent appropriate to these finite fixtures before comparing alias/raw results. Do not require each bounding-box component to be positive: x descent can legitimately be0, and signed edge conventions should be retained. Add registered all-zero/negative actual-signal calibrations before guard repair. Preserve the independent ideal check and actual-size comparison; neither should silently become redundant.

## R-O3 — Warm histories initially remount every node

**Claim:** warm loaded-source size changes should include the retained-element style-update path relevant to the reported browser invalidation problem.

**Source witness:** inside each A/B/A phase, `document.body.innerHTML = ...` rebuilds all paragraphs, glyph spans, control label and their style element. The page and font registration are warm, but no existing measured element receives a changed CSS size. The source prose accurately says the page/faces are shared; it does not establish persistent-element update behavior.

**Repair:** retain the fresh-node warm-cache path, add an independent retained-nodes history dimension and required construction, update actual styles on the same observed nodes, and retain every phase observation. This extends the receiving history rather than changing the approved normalization/layout law. No current browser defect or registered mutation result is inferred from the missing dimension alone.

## Controlled evidence

`review-receiving-oracle-probe.{cjs,json}` captures the actual model/grammar/check while deliberately forbidding the driver and browser. It stubs four-family resource anchors only for model resource lookup and supplies independently authored finite geometry from the contract. It does not establish font loading, actual outlines or real layout.

-114 positive synthetic histories pass:14 actual constructions+100 generated histories at seed20261123.
-14/14 required constructions reach all promised states under the actual predicate.
-56 negative controls:44 reject through loaded geometry;12 cause the R-O1 checker TypeErrors; none of those56 are falsely accepted.
-Separate all-zero and all-negative actual-signal traces both pass (R-O2).
-The existing double-consumer-correction calibration rejects through the actual-size/ideal comparison, rather than a setup failure.

Grammar read: four finite normal families×400/700, primary14..20px and secondary14..28px in half-pixel steps; leading1.1/1.45/1.6; spacing.5/1/2; three profiles; cold vs warm. Required exact face histories cover each of8face tuples; required profile/tight/open/cold cases retain the selected premises. Generated empty/unknown-family/nonfinite size histories are outside this deliberately finite artifact-receiving grammar; static malformed-input behavior remains the static oracle's responsibility. No existing history/budget was removed in the reviewed source.

## Registered evidence read

Parent's receiving-chromium-final and receiving-firefox-final reports each record48 baseline checks and3/3 selected authored fault rejections,0 production crashes and0 gaps. These are partial selected-fault campaigns, not the149-fault static inventory. Both reports identify run6c5c54c9149b; environment identity is supplied by their invocation/log metadata, not by that run hash alone. Parent also reports WebKit's corresponding run, but this raw review has not independently audited browser identity/registration; that premise is the other reviewer's task. No setup failure is counted as a law kill here.

Static source final2 remains454checks/149faults/0gaps. It supplies artifact integrity evidence; it cannot substitute for receiving geometry. The receiving source's owns list covers only font-source-build.ts; no full automatic browser-callback or production text/reference/control helper mutation closure is claimed by these selected runs.

## Checklist v1 disposition

| Requirement | Outcome at reviewed hash |
|---|---|
| ORC-001 | Approved loaded-source law and explicit finite limits trace to the proposal. No study/algorithm or automatic sizing expansion. |
| ORC-002 | Model derives reference algebra from authored settings; raw physical-size receiver differs from compiled nominal-size alias. Resource/outline fixture trust is explicit and separately audited. |
| ORC-003 | Literate opening describes laws/limits, mechanics and actual-vs-ideal distinction; responsibilities are separate. Persistent-node coverage needs R-O3 extension, not a rewritten claim of completed coverage. |
| ORC-004 | Finite grammar and meaningful axes read; eight exact face tuples and profile/leading/cold states constructed. R-O3 is a missing legal transition axis for the stronger warm-update claim. No narrowed grammar or filters introduced. |
| ORC-005 | Real compiler and selected browser receiver path reach loaded with per-phase data. R-O1/R-O2 show observation completeness insufficiency. Protected-profile bounds are not directly observed. |
| ORC-006 | Existing calibration rejects actual-size mismatch. New missing/zero/negative controls need registered RED/repaired GREEN; current direct probes are not registered kills. |
| ORC-007 | Runs25, fixed seed20261123, framework random campaign and replay retained. Scratch sampling is not a replacement campaign. |
| ORC-008 | No mutable production-state model introduced. Warm size sequence is an input history; retained-node mode will distinguish an additional receiving lifecycle path. |
| ORC-009 | Reference baseline/line/gap/frame, actual-size glyph metrics and ideal lowercase are distinct concepts; no ideal metric is mislabeled actual paint. |
| ORC-010 | Owner helpers register/close per-history pages, preserve combined primary/cleanup failures and use AsyncLocalStorage cancellation. R-O1's malformed trace must become a law violation rather than a checker exception. Full helper lifecycle correctness is existing separate evidence, not rerun here. |
| ORC-011 | Explicit physical em raw receiver is a meaningful second formulation; shared zero/negative actual-signal acceptance motivates R-O2 guards. Ideal cannot alone establish actual-size signal presence. |
| ORC-012 | This report preserves original hash/raw controls and every applicable requirement. Parent should version decisive evidence before release. Known counterexamples prevent a repaired-oracle claim at this hash. |
| ORC-013 | Finite loaded matching uses declared .15px geometry/.03px ideal tolerances; no new policy threshold. Positive signal boundary needs R-O2 controls; no tolerance was loosened to accept failures. |
| ORC-014 | Frozen exact-outline/byte premises now hand off to real fonts/browser, but actual registration/face proof remains the other reviewer's audit. This review's synthetic positives do not establish that handoff. |
| ORC-015 |14/14 existing constructions reach in independent pure probe. Stronger persistent-node warm premise requires its own dimension/required construction, not a random face-cache visit. |
| ORC-016 | One registered generated law with shared model/driver/check and calibration; no ordinary unit assertions. Scratch controls remain unregistered and explicitly bounded. |

No shared edits were made. This is the raw pre-repair record requested by the parent; a separate follow-up will assess the guard and retained-node changes against these exact witnesses without overwriting the original evidence.
