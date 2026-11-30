# Independent review: symmetric block-metric candidate

Reviewed November 29, 2026. Scope is the isolated `research-legacy-symmetric/`
experiment, not production, a registered oracle, native-input preparation,
complete browser support, or clipping certification. I read the installed
`oracles-review` skill, glossary and checklist v1 in full, then traced the
current geometry/composition authorities and the actual preparation/probes.

**Verdict:** the bounded conclusion is supported. Actual Firefox153 receives
all96 symmetric-margin geometry/spacing cases, including the earlier mixed-face
and inherited-leading/larger-inline counterexamples. Actual Chrome158 receives
all96 native-trim cases but rejects all96 symmetric-margin cases on endpoints
and placement. The experiment must remain isolated; those Chrome failures
prevent a general portable-fallback claim. No production change is certified.

## Independent reconstruction

The established standalone law fixes first-baseline reserve A, authored line
height L and final reserve D. Reference composition separately fixes baseline
placement using the Inter reference frame and authored gaps. The current
`oracles/geometry.oracle.test.ts`, `oracles/reference-composition-design.md`,
`src/typography/text-style.ts` and `reference-layout.ts` retain those promises;
representation is free, without automatically changing leading to hide metrics.

For Inter-reference16px, leading1.1 and compact1.3/.3/2px, independently:

- C=11.640625px, A=17.1328125px, D=5.4921875px and L=17.6px.
- Three lines owe57.825px total height; one line owes22.625px.
- The next first baseline follows the previous last baseline by33.6px.

The Firefox153 larger-inline-source/margin row receives heights57.833328 and
22.633331px, A17.133331px and D5.5px. Its adjacent-baseline error is0.0000061px;
its sensor-removal deltas are zero. This is the same explicit inherited17.6px
line height even though Source Serif's requested reference size is32px. It does
not cover a native inline role that explicitly requests a different line height.

The candidate's B is predicted from symmetric file metrics, never measured DOM:
the old frozen rounded-ascent formula now cancels exactly to L/2. The expected
A/D/advance/placement formula remains separate. I reconstructed every per-block
and per-row verdict from raw baseline/rect observations and authored inputs,
without trusting the stored `errors`, pass flags, summaries, or production CSS.

## Executed independent audit

The read-only executable is `review-legacy-symmetric-audit.cjs`; its retained
result is `review-legacy-symmetric-audit.json`. It writes only that independent
result. It found **zero failures**.

It verifies:

- Frozen original/candidate input, preparation helper and preparation-script
  hashes; candidate bytes equal the actual base64 served by FontFace.
- All three ordinary/symmetric/original source hashes and final decoded hashes.
- Font table inventories and lengths. Every altered payload byte lies only in
  head.checkSumAdjustment[8..11], hhea metrics[4..9], or OS/2 metrics[68..77].
  Every other byte, including outlines, advances, cmap, shaping, hints and
  embedded names, remains identical to its exact ordinary prepared input.
- Whole-font checksum0xB1B0AFBA, symmetric hhea/typo metrics and protected
  symmetric Win metrics; UPM is unchanged by this additional metric operation.
- Actual outline x-height and the frozen appearance correction remain unchanged.
  Independent FontKit shaping has equal glyph IDs and positions for the actual
  specimen alphabet, which is covered by every fixture's cmap.
- Stable before/after script/input/executable/font identities, Firefox153.0
  identity with nativeTextBox=false, DPR1/visual scale1/1000×900 viewport,
  no page/receiving/cleanup errors, and successful browser close.
- All576 rows across final Firefox, final Chrome and the retained invalid first
  Chrome run. Each has the full192-case Cartesian history set, no duplicates.

| Receipt / branch | Geometry | Spacing | Valid sensors |
| --- | ---: | ---: | ---: |
| Final Firefox153, symmetric margins |96/96|96/96|96/96|
| Final Firefox153, unsupported native trim control |0/96|0/96|96/96|
| Final Chrome158, native trim |96/96|96/96|96/96|
| Final Chrome158, symmetric margins |0/96|0/96|96/96|
| Initial Chrome158, shifted-sensor branches |0/192|96/192|0/192|

I did not relaunch a browser. The independent audit recomputes the retained
observations and verifies their source/executable premises. It is not a second
browser execution, a registered mutation kill, or automatic gap certification.

## Instrument correction

The original shifted zero-size sensor changes Chrome line boxes with symmetric
metrics. The original receipt correctly says `premise-failed`; no geometry
failure from it can establish candidate/product behavior. The corrected probe
uses unshifted zero-size inline baseline markers and adjusts baseline extraction
accordingly. Removal controls measure block height/width and relative text-Range
positions; all final cases pass the unchanged0.02px sensor tolerance. Unshifted
Firefox reproduces the successful result, so this is a repaired instrument,
not a tolerance relaxation or a removed mixed-inline dimension.

## Provenance notes to retain

These do not overturn the bounded observations, but must stay explicit when
archiving or reusing the fixture:

1. Each `inputs.json` font's inherited `sha256` still identifies ordinary
   prepared bytes, although its `file` and `base64` identify symmetric bytes.
   `ordinaryFile`, `freeze.json.audits` and each run's before/after identities
   correctly distinguish those resources. The probe does not consume the stale
   field. Preserve this frozen input and explain the field; a future generator
   should emit `ordinarySha256` and a fresh candidate hash rather than reusing an
   ambiguous name. Do not rewrite the input and continue citing old hashes.
2. The copied `sourceHashes` are inherited from prior handwritten-CSS research.
   Eight currently match staging/canonical. `src/typography/typography.ts` no
   longer matches after prepared binding adoption. This candidate never executes
   that emitter, so the mismatch cannot turn the candidate into production
   evidence. Document those as historical provenance rather than an exact
   current-engine build receipt.

3. The `inline-code` research scene uses direct lowercase-height equality and
   zero line-height. The facade applies0.92 to inline code before resolving its
   physical size (`typography.ts`, code-role request). The retained probe does
   not include that factor. Its geometry witness tests a larger managed zero-
   strut inline source, not parity with final emitted inline-code sizing. The
   distinction does not invalidate the measured zero-strut layout; keep the
   production code-sizing and paint claims explicitly unreceived.

## Checklist application and limits

- ORC-001/002/003: existing geometry/composition authority is identifiable;
  expectations are independent of observation; production, candidate, inputs,
  measurements and verdicts remain distinct. No new law was silently adopted.
- ORC-004/013/015: finite range and all Cartesian counts are explicit. Ordinary
  versus symmetric files and native versus margin controls distinguish the
  relevant formulations. This is not a generated arbitrary or a reusable
  all-font/all-size oracle; no random/reach/bug-class closure claim is made.
- ORC-005/014: no current production emitter or real component host is received.
  The explicitly limited handwritten CSS is why this is research, not a passed
  shared integration gate. Do not transfer the result without actual receiving.
- ORC-006: native-unsupported and wrong-engine margin controls reject wrong
  geometry. These are probe controls, not registered oracle mutant kills.
- ORC-007: not triggered; there is no important generated property here.
- ORC-008/009: no stateful model or new domain abstraction; symmetric metrics
  are a concrete font artifact, not a new theme option or profile meaning.
- ORC-010: first failed-instrument receipt is retained separately; final
  identities, acquisition, geometry, sensors and cleanup remain distinguishable.
- ORC-011: independent table-byte/shaping and raw-observation formulations were
  executed, with the residual uncertainty below retained.
- ORC-012: this is a bounded research review with exact frozen inputs; it must
  not be described as a new/repaired/fully audited production oracle.
- ORC-016: no oracle file or standalone ordinary test masquerades as one.

Remaining: real emitted selector/cascade receiving; mixed roles with their own
leading; recursive lists/quotes, soft wraps, bold/italic/missing glyph fallback;
actual paint and clipping, native controls/carets, loading, source-family and
license handoff; old Chrome/Safari and other Firefox backends/OSes; DPR/zoom and
broader fonts/profiles/sizes. FontKit data equality does not prove raster paint
identity, profile fit or collision freedom. Chrome's measured fallback endpoint
mismatch remains a concrete portability failure. No universal browser, OS,
asset-normalization strategy, API or shipping decision follows from this review.
