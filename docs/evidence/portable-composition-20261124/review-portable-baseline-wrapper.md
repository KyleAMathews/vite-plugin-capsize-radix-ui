# Independent review: two-grid baseline wrapper experiment

Reviewed November 25, 2026 by `/root/platform_runner_review`, using the installed oracle-review skill/checklist/glossary read for the preceding composition review. This review reads source and recomputes retained row arithmetic only. No browser, new representation variant, production edit or oracle change was run.

**The report's bounded conclusion is supported: this exact wrapper form places the first baseline correctly but fails to reserve multiline height below it.** Keep the positive first-anchor result and reject this form as a complete exterior-reservation replacement. It neither establishes nor rules out another CSS-only solution.

## Receipt and path

All three file hashes in `portable-baseline-wrapper-receipt.json` match the reviewed source, results and note. The current Inter400normal asset hashes to the recorded resource `sha256:8909904ab6c872eb994093482a88a28eca2cd95912d7b6fecd72103b0dc07edc`. The result records Chrome 158.0.8127.38 on macOS, DPR1, with native text-box supported. There are exactly eight rows: four scenes × native trim / baseline wrappers.

The source uses real Radix `Text size="8"` SSR markup, but applies the already known Inter size/leading directly in scratch CSS: `45.254833995939045px` and `65.61950929411161px`. It does **not** call Typography or reproduce the previous experiment's generated native-role CSS handoff. The note states that boundary explicitly. Its mixed-inline row is a controlled layout experiment with established values, not fresh full-integration receiving.

The wrapper candidate uses nested grids, first/last-baseline alignment guides and −1000px margins. It does not calculate a selected-font baseline or use engine dispatch. The CSS has no fixed outer `height` declaration; the observed outer layout nevertheless stays one-line-sized in all four scenes. Describe that as the candidate's computed-height failure, not as an explicit height cap imposed by the probe.

## Independent observations

From the authored reference values, independent arithmetic gives:

```text
A = 16 × (1490 / 2048) × 1.5 + 2 = 19.4609375
D = 16 × (1490 / 2048) × .45 + 2 = 7.23828125
H = 16 × 1.45 = 23.2
one-line exterior = A + D = 26.69921875
three-line exterior = A + D + 2H = 73.09921875
```

Every raw first-baseline marker is `19.459375px`, error −.0015625px, and every candidate marker matches its paired native marker exactly. Thus all four finite first-anchor samples pass. Child computed size/leading in the mixed-inline sample agree with their controlled inputs, and the widths agree pairwise.

Using raw marker positions, the last-baseline reserve is:

| Candidate scene | Outer height | Last baseline | Actual space after last baseline | Error from requested D |
| --- | ---: | ---: | ---: | ---: |
| One line | 26.6875 | 19.459375 | 7.228125 | −.010156 |
| Three lines | 26.6875 | 65.865625 | −39.178125 | −46.416406 |
| Larger inline, two lines | 26.6875 | 53.084375 | −26.396875 | −33.635156 |
| Word-wrapped sample, five lines | 26.6875 | 112.271875 | −85.584375 | −92.822656 |

Native trim has about `7.228125px` after its last baseline in all scenes, within .05px of D. The three-line native height is `73.09375px`, within .006px of its independent target; the candidate is more than 46px short. These differences exceed either flat edge tolerance or per-line accumulated height tolerance by a wide margin. No mixed-role baseline-distance constant or independently predicted wrapping count is needed to demonstrate the failed bottom reserve.

The source rounds markers to .001px before computing its `firstError`/`descentError` summaries. That explains the sub-.0004px differences between the report's quoted error values and this table's raw-marker arithmetic. It does not affect any pass/fail conclusion. Original evidence was retained unchanged.

Pure verification results, including all raw recomputations and verified hashes, are retained in [review-portable-baseline-wrapper-verification.json](review-portable-baseline-wrapper-verification.json).

## Meaning and limits

The hypothesis that the outer alignment receives a first/shared inner baseline rather than the text child's actual last baseline is consistent with the observations. No recorded browser-internal baseline trace proves that mechanism; the note correctly presents it as an interpretation, not a browser bug. The observable failure alone suffices: later lines extend below the layout space reserved for the wrapper.

The five-line wrap is an observation of the fixed 140px sample; words are individually wrapped in no-wrap spans, with ordinary breaking between them. This is not arbitrary soft-wrap coverage. Removing baseline sensors records zero effects on outer width/height in all eight rows; it does not separately verify unmarked text positions or every layout participant.

The driver awaits the exact font load and measurements, and closes its browser in `finally`. It does not record a page-error channel or a full setup/error receipt. No setup failure is counted as a successful comparison. There is no glyph paint/clipping test, and overflow remains visible. There is also no evidence here for Firefox, WebKit/native Safari, other operating systems/fonts, fallback/loading, zoom/DPR variation, real application composition, author pseudo ownership or arbitrary content height. The −1000px sacrificial margin does not support an unbounded guarantee.

## Oracle-review status

This is bounded failed-alternative research, not a new oracle, refactor or defect-closure claim. Authority/limits (ORC-001), independent arithmetic (ORC-002), distinguishable candidate/observation/check responsibilities (ORC-003), exact production-boundary description (ORC-005), vocabulary (ORC-009), cleanup/error limits (ORC-010), distinct native comparison (ORC-011), review evidence (ORC-012) and controlled handoff limits (ORC-014) are satisfied at that research scope. The failed three-line specimen is a concrete distinguishing witness, not a reusable range certificate (ORC-013).

No generated-history grammar, stateful model, registered oracle repair, campaign or owned-code mutation is introduced, so generated grammar/campaign/reach requirements, state minimality and oracle-file constraints do not trigger (ORC-004/007/008/015/016). The retained wrong representation is rejected by direct reserve arithmetic, but is not a registered calibration or mutant kill (ORC-006). No claim of checklist-wide oracle certification follows.

There is no hidden production/API approval in this experiment and no conclusion that wrappers, grid/flex baseline layout or CSS-only normalization are impossible. The source and note remain suitable to archive beside the separate table-pseudo composition evidence.
