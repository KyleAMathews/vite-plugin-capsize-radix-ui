# Utility neighbor diagnosis — 2026-11-24

**The selected utility failure predates the shaping repair.** An actual isolated current → before-observer/anchors → restored-current comparison fails the same native input role/leading assertion in all three phases. Source shaping is correct in this witness. The utility checker compares the editable input's computed internal `line-height: normal` (parsed to NaN/null) with the authored reference leading15.4px.

This is an open utility observation/model contract mismatch, not permission to dismiss an older failure. It needs repair under the already adopted protected-native-frame/reference-leading laws. No working-repository source or retained source-fault snapshot was changed.

## Exact receiving witness

New isolated snapshot: `/private/tmp/typography-utility-review-HjgXvl/source`,691 source inputs and102 supplied font faces. The retained `/private/tmp/typography-shaping-witness-aSGqRx/source` snapshot was not reused/mutated. Both snapshots independently rehash to their original clean manifests after this work.

Selected registered property: `semantic-utility-role-fidelity`, unit `random seed: native-sized emphasis`, seed20261123, path`0:0:0:0:0:0:0:0:0:0:0:0:0:0`. Default reporter reveals the inner `OracleViolation` at checkpoint`mounted`, law`role fidelity`; the original JSON reporter preserved only its outer fast-check wrapper.

Concrete plan: halfSize28 (base14), ratio1.5, leading1.1, density0, Inter body/heading400, compact profile, width767, default native size, no explicit adapter options, no overrides/update/portal-inside/late stylesheet, numeric reference. Because `explicit:false`, adapter density is its default1; the ignored supplied density0 does not imply a zero-height input.

| Phase | Observer/anchor source | Result | Inner difference |
| --- | --- | --- | --- |
| Current | repaired shaping instrument |1 failed, exit1|input line null vs15.4|
| Before | both files from `shaping-repair/before` |1 failed, exit1|same input line null vs15.4|
| Restored | repaired shaping instrument |1 failed, exit1|same input line null vs15.4|

All three source-size observations are identical: CSS size14, exact Inter400 resource`sha256:8909904ab6c872eb994093482a88a28eca2cd95912d7b6fecd72103b0dc07edc`, source lowercase7.644052672197569, copied-style width35.4375 and sidecar origin`style-probe`. The current observer records zero tracking, normal features/ligatures/variations, auto kerning,100% stretch and0px word spacing; source advance5183/default policy. This is neither a tracked shaping mismatch nor anonymous native-input paint evidence.

## Raw input/reference/frame observations

Two further narrow replays add **only diagnostic return fields in the scratch observer**, then restore its original bytes in `finally`. They make no expected-result or production change. Actual browser observations:

| Observation | Value |
| --- | --- |
| Raw computed editor line-height |`normal`|
| Existing parsed line field |NaN, serializednull|
| Role-local `--type-code-source-line-height` |15.400000000000002px|
| `--type-line-height-3` |15.400000000000002px|
| `--text-base--line-height` |15.400000000000002px|
| Actual input frame DOM height |31.5px|
| Actual DOM width |767px|
| Computed CSS height/box sizing |31.5px / border-box|
| Computed block padding |3.5px at each edge|
| Editor-height custom override |absent|

The independently authored expected reference leading is14×1.1=15.4px. Native h-9 frame height is9×(14/4)=31.5px under effective density1. Both match the corresponding actual reference/frame outputs. They are distinct from the browser's internal single-line editable viewport policy.

Production already deliberately sets `line-height: normal` for these editors in `src/typography/shadcn.ts` and the Base UI editor rules. The general native-control oracle already separates this internal editor leading from the reference role/frame line. Changing shaping tables cannot change `parseFloat("normal")`, which explains the before/current agreement.

## Repair boundary

Expose separate input observations: raw computed editor line-height, role-local reference leading, and actual frame dimensions. Check the emitted reference leading against the **independent authored-role expectation**, rather than using an emitted token to derive that expectation. Retain the native editor's internal `normal` policy as a distinct observation; do not replace it with an invented numeric measurement or certify its anonymous glyph baselines.

For native text-size utilities/responsive input roles, observe the role-local reference channel after that utility applies; do not blindly substitute the body token. The current witness has matching body/input size, so it alone does not establish the wider responsive mapping. Existing frame/density/size relationships should continue to use independent native facts and actual DOM rectangles.

Explicit raw CSS overrides remain physical. Their explicit computed leading can be checked as authored; their existence must not redefine normalized reference/protective geometry or turn that geometry into a new promise. Omitted library settings continue to use reference sizing. No public option, font-feature ownership or new user law is needed to repair this inconsistent observation boundary.

The sixteen utility-neighbor failures may expose further assertions once this first input check is corrected. This bounded diagnosis proves the named reachable failure and its origin; it does not claim all other failures disappear or dismiss them as preexisting.

## Evidence

- `shaping-repair/review-utility-paired.cjs` and `review-utility-paired-result.json`: actual before/current/restored receiving orchestration/results.
- `review-utility-{current,before,restored}.log` and associated `-tests.json`: exact selected registered replay and inner law cause.
- `review-utility-input-diagnostic.*` and `review-utility-input-frame-diagnostic.*`: scratch-only extra observations with restoration/working-source checks.
- `shaping-repair/review-utility-diagnosis.json`: extracted numeric premises, phase log hashes, current/scratch source hashes, and independent post-work clean-manifest verification for both snapshots.

No working checkout edit, source-fault snapshot edit, broad campaign, tolerance change, production repair or utility-law acceptance is claimed here. Browser execution reused the explicit installed Chrome path and local dependencies; this diagnosis does not add a full dependency/browser-bundle identity certificate or cross-OS result.
