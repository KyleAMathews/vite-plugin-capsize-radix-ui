# Independent review: baseline export and two-row wrapper v2

Reviewed November 25, 2026 by `/root/platform_runner_review`, with the installed oracle-review skill/checklist/glossary already read for this review sequence. This is pure source/artifact/row-arithmetic review. I did not run a browser, try another variant, change production or modify the research inputs/results.

**The bounded verdict is supported: v2 passes both reference endpoints in the four retained Chrome/WebKit cases, while Firefox still fails multiline bottom reservation.** The source explanation is a useful mechanism and a motivated variant, not proof of an installed browser's internal execution, a browser bug or CSS-only impossibility. The research correctly keeps syntax availability separate from semantic receiving. No blocker to archiving this bounded failed-portability alternative beside the earlier experiments.

## Integrity and isolated change

All five hashes in `portable-baseline-wrapper-v2-receipt.json` match the reviewed source, three engine results and research note. The original one-row source/result/note still match their original receipt **and** the existing repository archive. The original receipt itself is byte-identical to its archived copy. The retained Blink source matches the hash in `baseline-export-sources/blink-source-manifest.json`. The exact Inter400normal asset still matches the resource recorded in all receivers.

The source diff keeps text, widths, size/leading, profile constants, sensor, guides and −1000px margins. It introduces precisely these representation declarations:

```css
.inner { grid-template-rows:auto 0 }
.inner > .text { grid-row:1 / span 2 }
.inner::after { grid-row:1 }
```

Other executable changes select the engine, record engine/Node metadata and write separate result filenames. There is no additional source-baseline formula, normalization change, synthetic-font change or hidden size/leading adjustment.

As with v1, the mixed-role scene uses real Radix SSR markup but applies already established Inter size/leading directly in scratch CSS. This source does not call `Typography.toJSON`; it is not a fresh generated-native-request handoff or full Radix application receiver. The note accurately preserves that distinction.

## Independent endpoint arithmetic

Targets were reconstructed from authored inputs: `A=19.4609375px`, `D=7.23828125px`, body line height `23.2px`. For every candidate row I computed the first/last baseline from raw marker observations, then checked `first=A` and `outerHeight-last=D` with .05px tolerance. These targets do not use the candidate's returned geometry, its source-baseline correction or native text-box observations. Native comparisons are supplemental only where supported.

| Engine | Candidate heights: one / three / mixed two / wrapped five lines | Both endpoints pass | Largest raw first error | Largest raw descent error |
| --- | --- | ---: | ---: | ---: |
| Chrome 158.0.8127.38 | 26.6875 / 73.09375 / 60.3125 / 119.5 | 4/4 | .001563 | .010156 |
| Firefox 153 | 26.699997 for every scene | 1/4 | .005731 | 92.804956 |
| Playwright WebKit 26.5 | 26.6875 / 73.09375 / 60.453125 / 119.5 | 4/4 | .001563 | .010156 |

Firefox's raw multiline bottom-reserve errors are −46.404947px, −33.921625px and −92.804956px for the three-line, mixed-inline and wrapped scenes respectively. Its first anchor passes in all four scenes. Native text-box support is false there, so its native rows are unsupported diagnostics and contribute no parity verdict; the independent endpoint relation alone rejects the three candidate rows.

Chrome candidate/native heights and raw markers match exactly in these scenes. WebKit candidate/native height and raw marker differences stay at or below .015625px. All 24 rows have zero recorded marker-removal width/height effect. The larger inline retains its controlled physical size/line height within computed-style rounding, all widths equal their requested container width, and paired line counts agree.

Stored summary errors use marker positions rounded to .001px; this review uses the raw positions. The resulting differences below .0004px explain the minor quoted-number discrepancies and change no result. The retained originals were not edited. Independently recomputed rows and integrity checks are in [review-baseline-wrapper-v2-verification.json](review-baseline-wrapper-v2-verification.json).

## What the retained source supports

I checked the pinned Blink `BaselineAccumulator` and propagation code. It records fragment fallback baselines and occupied row-set indices separately from shared major/minor row baselines. `LastBaseline()` first returns a minor baseline on the last occupied row set, then a major baseline there, then the saved fragment last-baseline fallback. The saved fallback comes from `fragment.LastBaselineOrSynthesize(...)`. The final result is propagated through `SetLastBaseline`.

That code supports the proposed explanation: a shared first/major baseline can also win last export in a one-row grid; putting a spanning text item into a second occupied row set can separate the shared-first path from last export. It is a specific source-motivated structural prediction, not a numerical fit to observed dimensions.

The pinned revision is **not established as the exact implementation of the installed Chrome binary**, and no internal baseline-selection trace was collected. The retained source does not identify Firefox or WebKit's branch. The evidence therefore supports a mechanism consistent with v1 and a passing v2 receiving result in two engines, without locating the third engine's internal cause or proving normative nonconformance.

I also checked the retained BCD values quoted by the note: first-baseline alignment Chrome59/Firefox52/Safari11, last-baseline Chrome108/Firefox52/Safari16.2, and `baseline-source` Chrome111/Firefox115/Safari unsupported. Those are feature-availability facts. They do not certify this nested-grid export/auto-sizing relation in historical or current engines. The cited specifications are explanatory sources; this review independently inspected the retained Blink code and BCD rather than re-fetching every linked specification. No general theorem about block/flex alternatives follows from those discussions.

## Scope and oracle status

This remains one exact Inter face, macOS, DPR1, four scenes/eight rows per engine, with fixed sacrificial margins. The wrapped scene uses individually no-wrap word spans and observed five-line breaking. The marker control checks outer width/height, not independently unmarked text positions. There is no page-error collection, browser-internal trace, glyph paint/clipping observation, native Safari receiver, old-version receiver, other-OS result, fallback lifecycle, arbitrary content-height guarantee or full application composition check. Awaited font loads/measurements and `finally` browser cleanup are retained. No setup failure is counted as a rejected typography answer.

Against checklist v1, this review verifies authority/limits, independent judgment, distinguishable mechanics, explicit receiving boundary, vocabulary, cleanup/error limits, a separate native comparison, review evidence and controlled handoff scope (ORC-001/002/003/005/009/010/011/012/014). The concrete v2 Firefox witness distinguishes a failed portability consequence but does not certify a reusable range (ORC-013). There is no new generated grammar, state model, registered oracle repair/campaign/reach or oracle-file change, so ORC-004/007/008/015/016 do not trigger here. The retained candidate is rejected by endpoint arithmetic; no registered calibration or mutant kill is claimed (ORC-006).

Keep the positive result narrow: baseline alignment can satisfy both endpoints in these Chrome/WebKit samples without a per-font B formula. The Firefox witness prevents promoting v2 as the shared implementation. Mandatory wrappers, extra engine-specific structure and any future product change still need their own authorized design and oracle-first receiving work. Failure here does not rule out another grid, flex, wrapper or CSS-only representation.
