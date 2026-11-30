# Retained exterior-profile diagnosis — 2026-11-24

The retained history has a genuine registered failure, but zero-size baseline markers do **not** cause it in the observed receiver. The standalone MUI control-label check uses the ordinary body block's **ex** minimum, while the real control label intentionally trims to **cap** and retains a selected-face cap minimum. At the retained size update the difference crosses the existing 0.1px tolerance. Keep that tolerance and repair the independent label input/model.

No repository source, oracle, law, history or tolerance was edited. Scratch scripts compile current source/fixtures and mutate only ephemeral browser DOM. The parent is concurrently making separate implementation changes; `profile-marker-diagnosis.json` records source SHA256 values read at the end of the receiver. Those hashes are diagnostic provenance, not an atomic repository snapshot.

## Reproduction and receiving premises

- Original retained history: base12.628414025786881, ratio1.2, body/heading leading0.8, profile above1/below0/bleed0, Epilogue body400, Bodoni Moda heading400, width519, default reference mode, two updates. Phase1/2 use base+0.5.
- The supplied `profile-retained-replay.log` ended in Chrome launch SIGABRT/EPERM. It supplies no profile geometry verdict. It remains separate from the original retained law RED.
- A new exact registered replay with unchanged `ORACLE_SEED=20261121` and retained `ORACLE_PATH` successfully launched the same explicit installed Chrome outside the sandbox. `profile-marker-registered-replay.log` reports **OracleViolation: standalone MUI controls lost their exterior reserve**. There was no shrink and no acquisition failure in this replay. One selected property failed; 1042 other tests were skipped, not certified.
- The independent full-fixture diagnostic used actual Chrome158.0.8127.38, macOS arm64, DPR1, viewport519×1200. It loaded the existing exact source catalog and mounted all three phases with the production compiler and current browser fixture. There were zero page errors.

## Distinguishing marker experiments

For each phase, the diagnostic compared all265 native-role elements in these DOM states: current inline/font-size0/line-height0 marker; marker removed; zero-width/height inline-block marker; and out-of-flow absolute marker. Relative text Range top, element width and height were exactly unchanged for every role. The text Range provides a marker-independent position observation; matching total height alone was not used to infer noninterference. Raw DOM/styles/rectangles are in `profile-marker-diagnosis.json`; the first invariance calculation is retained in `profile-marker-invariance.json`.

The actual failing isolated MUI label is even more decisive: the fixture originally renders it as `<span class="type-control-label" data-isolated-label="mui-main">Hgyp</span>`, with **no marker**. Adding an inline marker, replacing it with an inline-block marker, and removing it again leaves the label's height, width and relative text Range top exactly unchanged in all three phases. Both temporary baseline markers report below0 and an above inset equal to the original label height.

Therefore no marker representation change is justified by this failure. This finite result does not prove arbitrary zero-size inline markers are noninterfering under every line-height/browser/content combination.

## Actual numeric cause

The receiver separately measured unscoped1cap and1ex witnesses with the label's resolved font properties. They are browser inputs, not label geometry reused as an expected result. `profile-marker-cause.json` retains the independent calculations.

| Phase | Requested profile above | Independent1cap | Independent1ex | Marker-free label height | Existing ex-model error | Cap-label model error |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 |9.187664501|9.281250|6.671875|9.281250|0.093585499|0 |
| 1 |9.551434032|9.640625|6.937500|9.656250|0.104815968|0.015625 |
| 2 |9.551434032|9.640625|6.937500|9.656250|0.104815968|0.015625 |

The current isolated-label expected value is `m.bodyHeight - m.bodyLineHeight`, which comes from `max(bodyEx, profileAbove) + profileBelow`. That is correct for the general body block's ex trim. It is not the independent formula for a cap-trimmed control label. Phase0 happens to pass the unchanged0.1 tolerance; phases1/2 fail it. The cap-based prediction passes all three phases with the same tolerance. The residual1/64px between copied-font cap width and used trim edge remains recorded; no exact equality or browser-bug claim is made.

The isolated input controlBox heights are51.140625/51.859375/51.859375px, comfortably above the reserve. The registered combined message is not evidence that the input lost its reserve. It is the label equality that rejects this history.

## Owners and recommended next action

`src/typography/text-style.ts#createTextStyle` uses `text-box: trim-both ex alphabetic`. `src/typography/control-layout.ts#createControlLabelStyle` uses `trim-both cap alphabetic`, nonnegative upper padding and margins compensating `max(1cap, requestedAbove)`. Their minimum upper edges are intentionally different.

Retain existing body/heading ex observations from `oracles/integration-fixture.tsx#trimInputs`. Add a **separate** independent unscoped selected-face cap input for each control-label role required by the history. For the medium labels in this fixture:

```text
Cref = authoredBodyReferenceSize * 1490 / 2048
A = profile.above * Cref + profile.bleed
D = profile.below * Cref + profile.bleed
expectedLabelHeight = max(independentlyObservedBodyCap, A) + D
```

The source/size/weight/style of the cap witness must come from authored plan + independent native-role mapping, and use the exact physical size for that role. The observed label height must not supply its own expected cap input. Small/large native variants require their own authored role size/face inputs rather than an unconditional body-size reuse.

The standalone MUI button's `.type-control-label`, `portalLabel` inside MuiDialog, and `menuLabel` inside MuiMenu all receive the cap packet from the MUI label selector. Their body-role medium label predictions use the cap formula above. The dialog heading remains a general ex-trimmed text block. Actual input/controlBox checks retain their existing ex/body minimum; do not globally replace ex with cap in the body model.

The current portal/menu branch is not exercised by this retained `portal:false` history. Source ownership identifies its analogous model mismatch; a portal-enabled neighboring history must receive independently before claiming that branch repaired.

Recommended next step is a missing-input/check repair under the existing adopted profile/minimum-edge guarantee: preserve the exact retained replay, all histories and0.1 tolerance; add cap-specific input and transport/calibrations for the relevant label receivers; independently rerun this registered replay; and run the existing portal/default-profile neighbors. A separate wrong-cap observation fault must reject under the label law while a correct ex body observation stays valid. No production geometry or font normalization change is supported by this diagnosis.

## Evidence files

- `profile-marker-registered-replay.log`: actual registered retained failure after successful launch.
- `profile-marker-diagnosis.cjs`: scratch-only full-fixture DOM comparison and independent unit witnesses.
- `profile-marker-diagnosis.json`: full receiving observations, marker-free/marker states, fonts/styles and source hashes.
- `profile-marker-diagnosis-summary.json`: native-role height comparison summary.
- `profile-marker-invariance.json`: width/height/relative-text-top invariance calculation from the first identical receiver run.
- `profile-marker-cause.json`: ex-versus-cap predictions and unmodified0.1 tolerance outcomes.

There was an initial scratch-launcher lexical redeclaration error before the successful registered replay; it was corrected only in the temporary launcher and is not a product or oracle verdict.
