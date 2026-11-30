# Retained MUI composition gutter diagnosis — 2026-11-24

The current reference-size gutter repair fixes the retained Work Sans failure. The heading's reference token is correct and is not overwritten. A reversible browser-DOM substitution of the old physical-em value reproduces the old failing baseline exactly. Composition baseline markers do not cause the difference.

No repository source, oracle, history or tolerance was changed. The scratch receiver compiles the current production compiler and actual integration fixture, then changes only a custom property on an ephemeral browser element. This is causal diagnostic evidence, not a registered source-mutation kill or full certification.

## Exact history and receiver

The retained counterexample uses base12, ratio1.9456694649598512, body/heading leading0.8, profile above2.249934331061678/below0.7/bleed2, density0.5386194727872379, Work Sans body/heading400, width521 and no updates/portal. Although the selected oracle unit is named `native composition work-sans`, its printed shrunk counterexample contains these actual values; substituting the ordinary constructed16/2 values would investigate another case.

The scratch receiver mounted that exact counterexample once in installed Chrome158.0.8127.38, macOS arm64, DPR1, with current real compiled native config/CSS, loaded source catalog and current fixture. Zero page errors occurred. Raw DOM/style/geometry and source hashes read at completion are in `composition-token-diagnosis.json`; concurrent parent source work means those hashes are diagnostic provenance rather than an atomic repository snapshot.

The parent's `composition-first-green-replay.log` had finished GREEN by the time this probe began: one selected registered property passed in70.7s;129 tests were skipped. This diagnosis adds a small distinguishing receiver, not a broader campaign.

## Observed gutter and baseline

The heading has:

```text
--type-reference-size: 23.348033579518216px
physical font-size: 24.5066px
line-height: 18.6784px
--type-after-offset: -13.044714322186158px
```

The semantic heading size is `12 × 1.9456694649598512`, matching the reference token. The larger physical em is the current selected-face correction. GutterBottom must use the former.

| DOM state | `--type-margin-end` | Computed heading margin-end | Body baseline2 | Stack height |
| --- | --- | ---: | ---: | ---: |
| Current production output | `calc(23.348033579518216px * 0.35)` |−4.8729px|67.625px|84.109375px|
| Temporarily restore old value | `0.35em` |−4.46739px|68.03125px|84.515625px|
| Explicitly restore reference calculation | `calc(var(--type-reference-size) * 0.35)` |−4.8729px|67.625px|84.109375px|
| Temporarily zero gutter | `0px` |−13.0447px|59.453125px|75.9375px|
| Remove composition markers, current gutter | reference calculation |−4.8729px|unobserved by marker|84.109375px|
| Restore original DOM | reference calculation |−4.8729px|67.625px|84.109375px|

The independent adopted reference-frame prediction is67.62076720195422px. Current error is0.00423279804578px. The old em substitution produces68.03125px, exactly the old retained observation, with error0.41048279804578px. Existing0.4px accumulated two-block tolerance accepts the current form and rejects the old one; no tolerance change is needed.

The heading's own two baselines remain24.296875/42.96875px in the current and old-em states. Only subsequent body placement and stack height move by0.40625px. The cause is therefore the gutter's physical-em contribution to the inter-block margin, rather than heading font scale, authored leading or protection correction.

## Marker-free control

Removing every `[data-composition-baseline]` from this MUI stack leaves stack height, both child heights/tops and text Range tops exactly unchanged. The first/body relative text tops remain1.296875/55.625px. Reinstating markers restores exactly the same baseline observations. A marker-free state has no observed baseline coordinate; unchanged independent text/box geometry is the evidence, rather than inventing one.

## Recommended next action

Retain the parent's production repair and proceed with the registered neighboring checks and original-fault rejection already planned. The current source line `MuiTypography.root` assigns the authored reference-size gutter correctly; no extra variable reset, font-size change, marker repair or second geometry fix is supported by this case.

Keep these receipts together:

- `composition-token-diagnosis.cjs`: full real-fixture scratch receiver and reversible DOM substitutions.
- `composition-token-diagnosis.json`: exact original observations plus current/old-em/reference/zero/marker-free/restored states.
- `composition-first-green-replay.log`: selected registered GREEN from the parent.
- `composition-retained-replay.log`: retained original registered law RED.

The original-fault experiment here changes the served DOM custom property directly. It does not establish automatic mutation transport into the external fixture bundle. Broader fonts, updates, portals, engines and full-suite readiness remain owned by their existing checks.
