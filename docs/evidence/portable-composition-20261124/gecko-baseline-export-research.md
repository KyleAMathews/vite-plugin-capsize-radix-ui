# Gecko's sparse baseline tracks and a reversed-nesting proposal

Source-only research, November25,2026. No browser variant was run during this investigation. Existing v2 receiving/failure files remain unchanged. A later separately authorized v3 receiver may test the one proposal below; its observations must stay distinct from this source prediction. No production, oracle, law, dependency, browser floor or API changed.

**The inspected Gecko code predicts an inner-grid export problem, not missing outer `last baseline` support.** V2 has two grid tracks but baseline-aligned items only in track0. Gecko stores baseline groups only through the highest track that has one, then asks for the last group using that shorter array's last index. That retrieves track0's first/shared baseline instead of falling through to the text's actual last baseline.

## Source identity and installed-build limit

Installed Playwright1.62.1 identifies Firefox revision1538/browserVersion153.0. The executable is its cached Firefox1538 Nightly application. Packaged `application.ini` and `platform.ini` report BuildID20260722115600; the available `AppConstants` source-revision URL is empty. No browser launch or user-profile access was needed to read this artifact metadata.

[Playwright v1.62.1's public Firefox upstream config](https://github.com/microsoft/playwright/blob/v1.62.1/browser_patches/firefox/UPSTREAM_CONFIG.sh) names Mozilla's release branch and upstream revision `f1b6c0f86b96b7e0688c26f65803576f27cdaf88`. Its [pinned grid source](https://github.com/mozilla-firefox/firefox/blob/f1b6c0f86b96b7e0688c26f65803576f27cdaf88/layout/generic/nsGridContainerFrame.cpp) contains the mechanism below. [Retained source identity](gecko-baseline-sources/playwright-upstream-grid.json) and [build metadata](gecko-baseline-sources/installed-build-source-metadata.json) bind what was read.

The same mechanism is present in an independently retained July13 build-window source commit `48ff7e646776bfff81a8f125f568e2f0de5c37e7` and current file-change pin `8eaa24877d2dfcf6e70d674a218d0d01ab483eac` from November24. [Build-window record](gecko-baseline-sources/build-window-grid-commit.json), [current pin](gecko-baseline-sources/pinned-grid-commit.json) and source snapshots are retained.

The public Playwright upstream pin is stronger provenance than guessing from a version string, but it is not an attestation that the installed patched binary contains exactly those source bytes. No packaged source stamp, patch audit or instrumented Gecko branch trace was established. Explanatory-source predictions and actual v2 DOM observations remain separate; no browser-bug claim is made.

## The concrete inner-export path

In `nsGridContainerFrame.cpp`:

1. `Tracks::InitializeItemBaselines` assigns a first-aligned spanning item to its start track. It recognizes `LAST_BASELINE` separately; the source does not treat that value as unsupported or simply alias it to ordinary start alignment.
2. `Tracks::CalculateItemBaselines` extends `mBaselines` only to `highestBaselineTrack + 1`, rather than necessarily to the number of grid tracks. V2's first-aligned text and first guide populate track0, leaving an array of length1 even though text spans two tracks.
3. `CalculateBaselines` asks for first export at index0, but last export at `mBaselines.Length()-1`.
4. `Tracks::GetBaseline(track,Last)` returns that track's first-group offset, converted to end-relative coordinates, if its last group is absent. Only if both groups are absent does the exporter search the last grid item and ask its fragment for an actual last baseline.

Thus v2's “extra occupied row with no shared baseline” does not change the **stored baseline-array endpoint**. The last query still finds track0's first group and never reaches the fragment-last fallback. This predicts exactly the observed family of results: correct first anchor and native inline size/leading, but outer height stuck at one-line `A+D` while subsequent text baselines extend below it.

That differs from the inspected Blink accumulator, which tracks the last occupied row separately and only gives a shared row baseline priority when its row index matches that occupied endpoint. See [the preceding export research](baseline-export-research.md). This is a meaningful implementation-path distinction, not an inference from font metrics.

## Why simple group padding and row flex are weak next experiments

Merely adding an unaligned grid track cannot extend the sparse group array. Adding a baseline-aligned dummy in the final track would extend it, but then that dummy's shared baseline becomes the preferred export; it does not automatically stand for the text's last line. The source also treats first/last alignment states on one item as mutually exclusive; mixing first content alignment with last self alignment is not a demonstrated way to have one text item participate in both groups.

Current pinned Gecko `nsFlexContainerFrame.cpp` has `FlexLine::ExtractBaselineOffset`: it prefers the requested baseline group and then uses the opposite group if present. A row flex substitution with only first-aligned items can therefore have the same shared-group coupling. This source read supplies no reason to spend a random row-flex browser variant. [Current pinned flex source](https://github.com/mozilla-firefox/firefox/blob/8eaa24877d2dfcf6e70d674a218d0d01ab483eac/layout/generic/nsFlexContainerFrame.cpp) is retained beside the grid source.

No `baseline-source`, new support floor, duplicate text, runtime geometry or font rewrite is proposed.

## One source-informed next proposal: reverse which end is anchored inside

Make the **inner** grid anchor the text's last baseline to the descent guide; make the **outer** grid anchor the inner box's first baseline to the ascent guide. Keep text spanning two inner rows, with the descent guide only in row2.

```css
.outer { align-items:first baseline }
.inner {
  grid-template-rows:0 auto;
  align-items:last baseline;
  margin-block-start:-1000px;
  margin-block-end:0;
}
.inner > .text {
  grid-row:1 / span 2;
  margin-block-start:0;
  margin-block-end:-1000px;
}
.inner::after {
  grid-row:2;
  padding-block-start:0;
  padding-block-end:var(--desired-descent);
  align-self:last baseline;
}
.outer::after {
  padding-block-start:var(--desired-ascent);
  padding-block-end:0;
  align-self:first baseline;
}
```

The columns, baseline-guide content and zero text size stay as in the previous probe. The1000px negative margins remain a bounded research device, not a production bound.

**Prediction:** the inner last-aligned items now populate track1, extending Gecko's array to length2. Track0 exists in that array but has neither group. The inner first-export query at index0 can therefore take the fragment fallback and choose the spanning text's actual first baseline. The inner descent alignment owns the bottom; the outer first alignment then places that actual first baseline at the desired ascent. The asymmetry between fixed first-index0 and sparse last-index is the reason for this exact reversal.

This is a candidate mechanism, not a received result. A browser test should use only the same one-line, three-line, larger native-inline and narrow-wrapping cases, preserving widths, role sizes/leading, source font, endpoint tolerances and sensors. It must check both the first anchor and `outerHeight - actualLastBaseline = desiredDescent`; a correct first anchor alone already proved insufficient twice. Stop on an early failure rather than invent more row variations. Any eventual wrapper adoption remains an explicit integration/API question.
