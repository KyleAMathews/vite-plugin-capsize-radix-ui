# Independent review: unchanged v3 at DPR2 and size/content edges

Reviewed November 25, 2026 by `/root/platform_runner_review`, using the installed oracle-review skill/checklist/glossary already read for this review sequence. This review reads the frozen source, receipts and raw results and runs only pure integrity/arithmetic checks. No browser, additional case/variant, production edit or oracle change was run.

**The narrow result is supported: all fifteen candidate rows satisfy both reference endpoints at DPR2, with correct widths and line counts.** The 128-line samples also demonstrate that total text height above 1000px does not itself defeat this representation. No precise local-inset bound or arbitrary-content guarantee follows. No blocker to archiving this bounded follow-up beside the retained positive and negative alternatives.

## Source, freeze and context

All six new file hashes match the receipt, including the pre-receiving freeze. The executable source matches its frozen SHA256. All twenty-two prior file hashes match both the freeze and preservation receipt. Earlier failures, source predictions and v3 results/receipts remain unchanged.

I compared the wrapper source segment directly with v3: it is byte-identical, including both −1000px constants. For every R16/H23.2 case, the complete retained CSS is also identical to the original v3 CSS. The additional code changes parameters for the five declared cases, DPR, observation/identity capture, explicit line-count/width checks and stop-on-failure behavior. No new representation or font-metric rule appears.

The result metadata is internally consistent with the named receiving: installed Chrome158.0.8127.38, Playwright Firefox153 and WebKit26.5; macOS/Darwin25.6.0 arm64; Node24.19.0; Playwright1.62.1; headless; DPR2; 1000×1000 CSS viewport; visual viewport scale1. The resolution media query agrees with DPR2. Font loading records one loaded `wrapper-inter` 400 normal face. Actual source bytes hash to `8909904ab6c872eb994093482a88a28eca2cd95912d7b6fecd72103b0dc07edc`, matching the freeze/results. Source hashes, executable paths, OS/architecture, display and font-load records are retained in each result and agree with the grouped receipt. This is headless DPR configuration evidence, not physical-monitor coverage.

## Independent arithmetic

Expected endpoints come only from authored size R and profile: `A=R×1490/2048×1.5+2` and `D=R×1490/2048×.45+2`. I derive first/last baselines from raw marker values and check `first=A` and `outerHeight-last=D` at the unchanged .05px tolerance. Returned summary errors and native-trim outputs do not supply those expected values.

The five cases, in order, are R9/H4.5/three explicit lines; R72/H180/three explicit lines; R16/H23.2/128 explicit lines; the original mixed larger-inline two-line scene; and the original 140px wrapped scene. Independent reconstruction gives:

| Engine | Candidate outer heights in case order | Maximum raw first error | Maximum raw descent error | Failed cases |
| --- | --- | ---: | ---: | ---: |
| Chrome | 25.75 / 466.125 / 2973.484375 / 60.3125 / 119.5 | .011719 | .010156 | 0/5 |
| Firefox | 25.766663 / 466.133331 / 2973.100098 / 60.616669 / 119.5 | .007553 | .005585 | 0/5 |
| WebKit | 25.75 / 466.125 / 2973.09375 / 60.453125 / 119.5 | .011719 | .010156 | 0/5 |

Every receiver has exactly ten rows/five pairs and no early stop. Candidate line counts are 3/3/128/2/5; widths are 600/600/600/600/140px. Computed body font size and line height match the declared case inputs within style serialization rounding; candidate text remains a block inside two grids. The wrapped fixture retains its word-level no-wrap spans. All thirty rows record zero marker-removal effects on outer width/height.

The larger-inline child retains the same computed size/leading as its paired row and agrees with the controlled 45.254834px / 65.619509px request within rounding. It is actual Radix SSR markup with those known values applied in scratch CSS, not a repeated generated adapter handoff. No size reduction or leading increase accounts for the success.

Relative marker positions, after subtracting each row's first baseline, agree with paired browser rows within .02px. Explicit-line advances also individually stay within .05px of authored H. In Chrome, 127 rounded advances accumulate an approximately .385px residual from the ideal explicit-height formula; native trim accumulates the same rounding. That residual fits the existing per-line total-height allowance and is distinct from the local first/descent endpoint errors. The test correctly uses the **actual** last baseline for the bottom reservation rather than imposing a flat .05px allowance on 128 idealized advances.

Firefox's native text-box support is false. Its paired rows are untrimmed diagnostics, useful for observing the same engine's line progression; they are not trim-parity evidence or typography failures. The independently derived candidate endpoints establish its result.

Raw observations, context, frozen-file verification and recomputed receipt summaries are retained in [review-baseline-wrapper-v3-dpr2-verification.json](review-baseline-wrapper-v3-dpr2-verification.json).

## What the long sample establishes

| Engine | Actual 128-line text height | Local first-baseline inset in text box | Local last-baseline inset from text-box end |
| --- | ---: | ---: | ---: |
| Chrome | 2970 | 17.006250 | 6.196875 |
| Firefox | 2969.600098 | 17.600000 | 5.600165 |
| WebKit | 2969.593750 | 17.412500 | 5.790625 |

This rejects interpreting the sacrificial 1000px margin as a demonstrated maximum **total text height**. Total height and local baseline inset are different quantities. All tested local insets remain far below1000px, so the result is consistent with local cancellation rather than a total-height cap. It does not establish that local inset is the sole bound, receive a 1000px inset, locate a failure threshold or prove unbounded operation. The report's updated qualification is accurate.

## Oracle-review boundary

This remains finite representation research: one exact source, current three engine binaries, one OS/architecture and headless DPR2. It does not certify older floors, Windows/Linux, native Safari, other fonts, fallback lifecycle, arbitrary composition, semantic host integration, intrinsic sizing, writing modes, fragmentation, selection/accessibility, author decoration/pseudo ownership or glyph paint/clipping. Tight leading is intentional input; no collision-free claim is made. Sensor removal observes outer dimensions, not independently unmarked text positions. Awaited font loads/measurements, exact identity checks, failure-before-expansion and browser cleanup remain visible in source; no separate page-error channel was added.

Checklist v1 authority/limits, independent judgment, distinguishable responsibilities, controlled entry-point description, vocabulary, cleanup/error limits, separate comparison, review evidence and receiving scope are satisfied at this research boundary (ORC-001/002/003/005/009/010/011/012/014). Concrete edge samples remain finite witnesses, not generated range coverage (ORC-013). No generated grammar, state model, registered oracle repair/campaign/reach or oracle-file change is introduced; ORC-004/007/008/015/016 do not trigger. No registered calibration or mutant kill is claimed (ORC-006).

The follow-up strengthens the candidate's measured size/leading/content/DPR envelope without changing its structure. Public adoption and the broader Firefox/cross-OS/fallback objective remain separate work.
