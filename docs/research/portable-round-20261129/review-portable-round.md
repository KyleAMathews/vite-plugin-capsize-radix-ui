# Independent review — portable rounding candidate

Reviewed November 29, 2026. This reviews bounded research in
`research-legacy-round/`, not a shipped backend, a new/repaired registered oracle,
complete compatibility, native-control protection, or a paint certificate. I read
the installed oracles-review skill, checklist v1 and glossary in full, then read
the geometry and reference-composition authorities and reconstructed observations
from their authored inputs.

**Verdict:** the bounded rounding result is supported. The correctly selected
symmetric-margin candidate passes96/96leaf geometry/spacing cases in real Chrome
125 and132. It also passes the retained96-case current Chrome158, Firefox153 and
WebKit26.5controls. Current public compiler output with the isolated fallback
extension, on actual semantic/Radix/MUI SSR text markup, passes192/192inherited-
leading block observations in each of Chrome125,Chrome132andFirefox153. Do not
turn these results into an all-inline-role, full-component, browser-window,
OS, paint or production-readiness claim. One support guard is needed before
adoption, and the scope distinctions below must remain explicit.

## Independently reconstructed observation

The adopted standalone geometry rule fixes reference sizeR, authored leadingL/R,
first-baseline reserveA, last-baseline reserveD and n-line height
`A+(n−1)L+D`. Reference composition separately fixes the first reference inset
and the distance between adjoining last/first baselines independently of profile.
The authority is retained in `oracles/geometry.oracle.test.ts` and
`oracles/reference-composition-design.md`, including their existing rounding
budgets. The provisional5:3appearance rule and0.92inline-code factor are unchanged.

For R16, leading1.1 and compact profile1.3/.3/2px, independently:

- C=16×1490/2048=11.640625px.
- L=17.6px, A=17.1328125px and D=5.4921875px.
- Three lines owe57.825px total height.
- A16pxgap owes33.6px between the preceding last and following first baseline.

Actual Chrome125 receives A17.1328125px, D5.4921875px and height57.8125px;
its line advances differ from17.6pxby0.00625px. Its adjacent-baseline error is
0.009375px. Chrome132 receives A17.1328125px, D5.5px and height57.8359375px;
its adjacent-baseline error is0.0171875px. These are inside the unchanged0.05px
endpoint/advance,0.05px-per-line height,0.1px first-inset,0.12px adjacent-spacing
and0.02px sensor-removal bounds.

The candidate B is a CSS implementation choice. The independent expected A/L/D
and reference placement do not read B or import production's normalization or
trimming helpers. Thus changing B to fit the observations is not changing the
promised geometry: the old whole-pixel branch actually fails the same model in
48/96Chrome125cases. The correct half-pixel branch must satisfy that independent
model, rather than becoming a new law about which CSS formula production uses.

## Executed read-only audits

`review-portable-round-audit.cjs` writes only its new review result
`review-portable-round-audit.json`. Its120checks have **zero failures**. It:

- Verifies actual script, input, font-file and browser-executable hashes for six
  retained leaf receipts, before/after identity agreement, exact versions,
  successful browser close and no receiving/page/cleanup error.
- Confirms served font base64 equals each actual symmetric file. The existing
  independent symmetric-font byte/shaping audit remains the source of payload
  preservation; this experiment does not establish new raster/paint equality.
- Independently recomputes all1152leaf rows from raw baselines/rectangles and
  authored dimensions, checks per-block/per-row verdicts, all192unique Cartesian
  rows per receipt, candidate spacing and sensor-removal controls.
- Checks the generated engine bundle hash, every captured current compiler source
  hash, all generated font resource hashes and their served base64.
- Replays the complete current public-compiler generation with filesystem writes
  captured in memory. The generated payload reproduces the frozen
  `generated-v2-inputs.json` **byte-for-byte**. No engine, experiment input or
  experiment result is rewritten by this review.
- Independently recomputes generated geometry and sensor verdicts in the three
  completed Chrome125/Chrome132/Firefox153receipts from frozen authored plans.

`review-portable-round-composition.cjs` writes only its new review result
`review-portable-round-composition.json`. It additionally checks actual generated
browser identities, DPR1/visual scale1and source provenance, then recomputes the
reference first inset and the three adjacent baseline relationships across the
first four inherited-leading shapes. **All144first-inset checks and432adjacent-
spacing checks pass** across the three engines. This independently receives the
existing spacing promise in these frozen scenes; the generated receiver's own
summary does not yet judge those two relationships, so a maintained production
oracle should include them explicitly.

| Receiving | Candidate geometry | Candidate spacing | Sensor controls |
| --- | ---: | ---: | ---: |
| Chrome125 leaf v3 |96/96|96/96|96/96|
| Chrome132 leaf v3 |96/96|96/96|96/96|
| Current Chrome158 leaf v2 |96/96|96/96|96/96|
| Firefox153 leaf v2 |96/96|96/96|96/96|
| WebKit26.5 leaf v2 |96/96|96/96|96/96|
| Generated Chrome125, four inherited-leading shapes |192/192|48first+144adjacent|192/192|
| Generated Chrome132, four inherited-leading shapes |192/192|48first+144adjacent|192/192|
| Generated Firefox153, four inherited-leading shapes |192/192|48first+144adjacent|192/192|

Earlier native-ex controls fail on engines without native trimming as expected;
that does not invalidate the separate margin-candidate observations. The initial
cascade mistake and the first PostCSS insertion mistake are retained as failed
candidates/instruments, not rewritten into successful receipts or mutant kills.

## R1 — guard the rounding function before using it

**Challenged adoption claim:** the default symmetric fallback remains usable on
browsers outside the routine125+Chrome window when the optional rounding rule
cannot run.

**Authority:** the durable-core policy in `docs/browser-support.md` and Kyle's
November29instruction that basic typography should keep working beyond the
routine Browserslist window.

**Evidence status:** read from the candidate CSS and standard custom-property
computed-value behavior. The current finite125+receipts all support `round()`;
this is not a claim that an actual older unsupported binary was run.

Both branches currently test `(-webkit-app-region:drag)` (and the second also
checks missing text-box), but do not test the `round()` function. A Chromium that
has app-region but lacks round can still accept the custom-property token stream,
override defaultB, then invalidate the consuming margin calculation at computed-
value time. It will not restore the preceding B declaration automatically.

**Repair before adoption:** include an explicit support condition such as
`(margin-top:round(down,1.25px,1px))` on both rounding branches. This preserves
the default on pre-round engines and should not alter the received125/132/158
cases. A real pre-round control can establish the broader fallback behavior.
This is not a failure of the finite125+result, and no new internal-formula law is
needed. The behavior, not the spelling of the guard, belongs in a future oracle.

## Required scope distinctions

1. `-webkit-app-region` is an **engine capability proxy**, not a typographic
   feature that specifies a rounding algorithm. The text-box conjunction also
   correlates with the received version boundary. Real125and132binary witnesses
   are valuable, but do not prove all Chrome126–131, Edge, other OS/backend,
   mobile or future same-capability engines. No standard promises the correlation.
2. The generated `original` mode runs unchanged current compiler CSS **on the
   symmetric assets too**. It is an unchanged-CSS-on-symmetric-assets control,
   not original-font production rendering. The byte-identical public-compiler
   replay establishes which CSS was used; it does not change that distinction.
3. The generated semantic `mixed` shape selects the different Source Serif
   heading face. Radix and MUI `mixed` shapes select another native body role in
   the **same** body family. Alternate-face mixing in those two hosts is not
   established by their mixed label. The independent leaf cases do mix sources.
4. `bounded-received` in the generated receiver reports successful receiving,
   error handling and sensor premises. It is **not** an all-geometry-pass status.
   Its summary preserves explicit-native-leading rows that fail the fixed-root-L
   equation. Under that deliberately limited equation, semantic and Radix each
   reject16/16native-leading rows, and MUI rejects8/16per received engine. A child
   with its own requested leading needs an independent mixed-leading/Inter
   reference model before these are called product violations or acceptable
   placement. Keeping them diagnostic cannot certify a universal inline-role fix.
5. Generated assets/anchors are assembled in the research generator using the
   existing prepared binding surface. The production source compiler does not
   yet emit this complete conditional block-only variant/handoff automatically.
6. The generated extension is a CSS postprocessor prototype. Its block-tag guard
   and real SSR text components cover the named paragraph scenes, not arbitrary
   blockified custom tags, native controls/editors, all cascade/nested-root cases,
   recursive list/quote propagation or slots. No native paint/caret protection,
   source fallback, keyboard editing, soft wrapping, full39-font inventory,
   bold/italic, script repertoire, DPR/zoom breadth or Windows/Linux is received.
7. No registered oracle or automatic production-mutant campaign runs in this
   slice. Failed candidates and wrong-branch controls are useful probe evidence,
   not framework kills or a bug-class closure certificate.

## Checklist application

- ORC-001/002: current geometry/composition authority is identified; expected
  dimensions are independent of candidate CSS and browser outputs.
- ORC-003/009: the authored inputs, candidate implementation, real compiler/host
  path, raw measurements and independently derived verdict remain distinguishable.
  B/formula selection is an implementation variable, not a new profile meaning.
- ORC-004/013/015: finite Cartesian domains and distinguishing wrong-rounding
  witnesses are explicit. These are bounded research probes, not a generated
  all-value oracle or a declaration that a critical state is randomly reached.
- ORC-005/014: actual versions/SSR hosts are received and public-compiler payload
  replay is exact. Broader production handoff, adapters/controls, target-window
  and platform claims remain unresolved rather than inferred from these scenes.
- ORC-006/010: wrong formula/cascade/extension cases are preserved with separate
  statuses, tolerances are unchanged and cleanup is recorded. None is counted as
  a registered production-mutant kill.
- ORC-007/008: not triggered as an important generated/stateful oracle; there is
  no arbitrary/stateful lifecycle model in these bounded static experiments.
- ORC-011: independent raw-observation reconstruction and exact compiler payload
  replay were executed. These do not replace future real paint/role references.
- ORC-012: this review supports bounded research only; no repaired/fully audited
  production oracle or whole bug-class closure is claimed.
- ORC-016: no ordinary test has been placed in an oracle file or counted through
  an unregistered framework route.

This is a concrete compatibility lead with real historical-browser evidence.
The required next boundary is a guarded conditional source/emitter handoff under
the existing laws, plus the shared mixed-leading, composition/control and platform
receivers. The current evidence does not yet authorize a complete backend claim.
