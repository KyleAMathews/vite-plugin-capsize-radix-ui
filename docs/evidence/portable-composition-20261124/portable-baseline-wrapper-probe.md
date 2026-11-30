# Two baseline-aligned wrappers: first anchor works, exterior fails

One separate Chrome-only representation experiment, November25,2026. This does not change the earlier table-pseudo composition probe or any production/oracle/API/law. The proposed form uses browser baseline layout instead of a selected-face baseline formula.

Artifacts: [source](portable-baseline-wrapper-probe.cjs), [exact results and CSS](portable-baseline-wrapper-probe.json), [hash receipt](portable-baseline-wrapper-receipt.json).

## Representation tested

Two mandatory wrappers contain the actual text child. The inner grid first-baseline-aligns the text with a zero-width guide at desired ascent `A`. A large negative text start margin allows that guide to control the top. The outer grid last-baseline-aligns the inner grid with a zero-width guide having desired descent `D`; a large negative inner end margin is intended to let the descent guide control the bottom.

Each guide is a wrapper-owned pseudo-element with zero-size text, zero leading and appropriate top/bottom padding. The text itself keeps its selected font size and leading. No hhea/OS2/B calculation or engine dispatch is used.

```css
.outer {
  display:grid;
  grid-template-columns:minmax(0,1fr) 0;
  align-items:last baseline;
}
.inner {
  display:grid;
  grid-template-columns:minmax(0,1fr) 0;
  align-items:first baseline;
  margin-block-end:-1000px;
}
.inner > .text { grid-column:1; margin-block-start:-1000px }
/* Zero-width ::after guides have baseline at A and descent D respectively. */
```

The1000px sacrificial margins are only a bounded research device. No production guarantee for arbitrarily large content follows from that constant. The purpose was to test baseline propagation and auto sizing, not choose an API or margin budget.

## Inputs and targets

Actual Chrome158.0.8127.38 on macOS, DPR1; one browser process and eight rows. Exact original Inter400normal resource:

`sha256:8909904ab6c872eb994093482a88a28eca2cd95912d7b6fecd72103b0dc07edc`.

Body size16px/leading23.2px; `A=19.4609375px`, `D=7.23828125px`. The larger inline uses real installed Radix Text size8 markup, with its known Inter request45.2548339959px and role leading65.6195092941px applied directly. This second probe does not repeat the full emitted native-request handoff from the earlier composition script; it holds those already established Inter values fixed to test wrapper layout alone.

The receiving relation is independent of the font's native baseline: first text baseline should be at `A`, and the outer box should end `D` after the last text baseline. One-/three-line cases additionally have expected heights `A+D` and `A+D+2×23.2`. Width140px supplies a normal five-line wrap case. Native text-box output is a separate comparison, not the source of these targets.

## Results

| Case | Current outer height | Wrapper outer height | Last text baseline in wrapper |
| --- | ---: | ---: | ---: |
| One line |26.6875px|26.6875px|19.459375px|
| Three lines |73.09375px|**26.6875px**|65.865625px|
| Larger native inline, two lines |60.3125px|**26.6875px**|53.084375px|
| Normal wrapping, five lines |119.5px|**26.6875px**|112.271875px|

The first-baseline anchor works in all four cases:19.459375px, within.002px of `A`, including the larger inline that defeated the source-B table-pseudo candidate. All observed baseline positions, natural wrapped-line count and widths agree with the current trim comparison. Removing the text baseline sensors changes no observed width/height.

The bottom reservation fails. The outer box remains one-line-sized while subsequent lines extend below it. In the three-line case, its last-baseline descent is negative39.1785px instead of positive7.23828125px; the target error is−46.41678125px. The native-inline and five-line cases similarly fail by about33.63px and92.82px.

This behavior is consistent with the outer alignment receiving the inner grid's first/shared baseline rather than the actual text child's last baseline. The probe observes resulting boxes and text baselines; it does not claim an internal browser baseline-selection trace or a browser bug. This exact nested-grid form does not establish the assumed “inner exports actual last baseline” step.

## Decision boundary

Reject this exact form as a complete exterior-reservation replacement. It would under-reserve following layout even though its text baselines look correct. No clipping or paint assertion is made: overflow remains visible in the probe.

Retain the positive first-anchor result as a distinct representation fact. Browser baseline alignment can account for a mixed native inline role without a source-specific B formula in these samples. A different baseline-export structure may still work; failure of this one grid arrangement is not proof that two wrappers, flex/grid or CSS-only solutions are impossible.

No additional variants were tried. Extra wrappers, their DOM/semantics/selection/layout participation, user pseudo ownership and large negative margins would require explicit API consideration if a later representation succeeds. There is no permission here to introduce wrappers into normal library output.
