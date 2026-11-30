# Final native-input browser collaborator review

Read-only independent follow-up, 2026-11-22. Re-read the installed oracles-review skill, checklist v1 and glossary. No repository files changed. Small probes bundle the actual native-inputs.ts with Vite and use installed Chrome, Firefox and WebKit. This is targeted review evidence, not a full generated oracle or mutant campaign.

## One material defect remains

**Overlapping observers trigger each other indefinitely.** `observeControlInputs` disconnects its own MutationObserver while normalizing, but another active observer whose root contains document.body observes the temporary lane append/remove. Its refresh generates another lane that the first observer sees after reconnecting. Two ordinary valid calls are enough:

```js
const a = observeControlInputs(document.body)
const b = observeControlInputs(document.documentElement)
```

With one supported text input, actual bundled Chrome code reaches32 callbacks in35ms and my safety guard disconnects the observers. This is the same responsiveness/cleanup obligation as the earlier self-trigger bug, now crossing two registrations. The current lifecycle fixture attaches only one body observer, so it cannot reject this design. There is no scope-overlap restriction on the exported API.

Repair: distinguish and ignore the helper's internal measurement mutations across every active observer, or coordinate measurement suppression across the shared document. Merely disconnecting the caller's observer is insufficient. A generated root/scope overlap axis with independent cleanup should check quiescence plus continued updates after either registration is removed. Semantic mutant: omit the cross-registration internal-mutation protection.

Executed reproduction and JSON: `overlap-runtime-probe.cjs`, `overlap-runtime-probe.json` in this directory. Both are scratch files; no production mutant was run.

## Repaired behavior independently observed

The three-browser probe in `final-runtime-probe.cjs` / `.json` confirms:

- Border-box240×40 and content-box266×54 retain their widths/heights, asymmetric padding context and302×72 outer frame dimensions after correction.
- Select DIV and textarea receive no native-input offset.
- Responsive font size18.5→24px and editor height40→50px inside a fixed-size scope produce offsets identical to an immediate fresh normalization in Chrome, Firefox and WebKit.
- An ancestor class changes Arial to Times New Roman; observed offsets equal fresh normalization in every engine. Firefox/WebKit provide distinguishing correction changes.
- Re-normalizing a focused input preserves focus and selection[1,3].
- Cleanup removes corrections; later input style, resize and font-event changes do not restore them.
- One body-root observer is quiescent:0 self-generated mutation callbacks and no retained measurement lane in all engines.
- A real delayed Bodoni face loads. Chrome changes correction by−.5px and agrees with fresh normalization, giving a distinguishing real-font-event witness. Firefox/WebKit observed and fresh offsets agree but happen not to change for this font/size, so those cases do not prove that removing the font listener would fail. The probe's WebKit loadingdone count is0; do not call that a distinguished event-listener test.

Source review confirms native input qualification in JS and MUI CSS and a clean runtime start in the driver. The helper's pure reference target remains independent: size16/frame40 gives baseline25.8203125px. The observer fixes do not change that adopted target.

## Reviewed source identity

- native-inputs.ts SHA256:7a7c8f64d265a3dcc11cd7aa8059bf2cd6243ece2f832d5fe097882dc9ab1e04
- control-layout.ts SHA256:7b2895f781755aaef87351dae3ec820232ef708638db6c637e12dbde6f1c9d44
- mui.ts SHA256:c4e148b92d9b96d14c8c5ab520e8d7702807718908576e15c3bb92ebb61dc4b5
- native-input-driver.ts SHA256:57a691ea4cf74390f73737c43e4adc554b4da235c074706d776b92b84f113e65
- native-input-fixture.tsx SHA256:efc9f196f547425f182b7e79939451e1a206e42ee1be2a21cb364913d2aa437e

Scope limits remain: no all-glyph/fallback paint, mobile/IME/autofill or caret-raster certification. Browser-runtime mutation transport and full final campaigns remain parent-owned evidence work; this review does not assert those gaps closed.

## Final follow-up after overlap, font and renderer repairs

The earlier remaining overlap defect is repaired in source and independently rechecked in Chrome, Firefox and WebKit. Both active registrations settle after3 callbacks. Removing the documentElement registration and changing a field's size still lets the body registration produce the fresh correction;5 callbacks total, no runaway, no retained lane, and final cleanup clears the offset. Sources/results: `overlap-fixed-probe.cjs/json`.

Two additional issues were independently resolved during final receiving checks:

1. **WebKit omits loadingdone for a real completed FontFaceSet cycle.** `webkit-font-order-probe.cjs/json` records loading, fonts.load and fonts.ready completion, but no loadingdone through120ms. An event listener that waits for fonts.ready from loading and refreshes on the next animation frame corrects this, as shown by `webkit-font-ready-raf-probe.cjs/json`. Current production includes that path, an active guard and cancellation of its queued frame on cleanup.

2. **WebKit empty-input baseline is not the visible-text baseline.** After late Playfair installation at8.485281px, empty editor baseline13.625 differs from nonempty H/accents/digits baseline13.3125. Ordinary DOM text aligned to the nonempty input baseline matches its actual paint. At DPR4, an empty input's H placeholder paints7..13px, like the nonempty H input, while a DOM H aligned to the empty exposed baseline paints7.5..13.5px. Accented placeholder shows the same distinction. Current production sets the measurement probe value to H. This is supported by independent paint evidence, not a changed oracle target. Probe families: `webkit-value-baseline-*` and `webkit-placeholder-baseline-dpr4-*`.

3. **Firefox defers native horizontal text scrolling until rendering.** Using actual MUI fields with the original editing prefix and below-fold placement,96 sequences produced immediate scrollLeft0 in1 clean field and2 corrected fields; value and selection were already correct. All96 had positive scrolling on the first animation frame. A clean Inter16 medium field went0→709px, and a corrected Playfair12.492 small field went0→438px. The driver now waits one animation frame after Backspace before observing the same positive-scroll/value/selection promise. Sources/results: `firefox-scroll-fixture.tsx`, `firefox-scroll-exact-prefix-probe.cjs/json`. The first simpler96-sequence probe had no immediate zeros; both raw reports are retained.

Final source sanity: native input tag qualification, ordinary Select/textarea CSS isolation, clean runtime start, independent first ResizeObserver settle before viewport change, ready/rAF cancellation, populated measurement probe and post-edit rendering checkpoint are present. No additional material defect identified in this targeted pass. Full generated/cross-browser campaign and mutation outcomes remain parent-owned pending evidence; this is not a whole-library correctness claim.

Latest inspected SHA256:

- native-inputs.ts:67127733d602a62fb0f3d8eeedebaba7d92060aa408f8840683f278bc8073a34
- native-input-driver.ts:99bf52e232dd72b31f985c2a681ec88131c6e71084eeb3c17c27ef1149c19e78
- native-input-fixture.tsx:ae3361e61b6ff47201d1ad763dd7e2d9bd3253b026938b9dfd0f074f8c1b518e

### Authored runtime mutants

`runtime-mutants/mutants.json` contains8 exact replay edits: no-op normalizer, missing native receiver tag, missing measurement-lane tag, empty probe, missing viewport listener, missing WebKit ready listener, retained cleanup correction, wrong probe box sizing. Each has a source snapshot; all8 parse/transpile successfully. `run-swap.cjs` can execute a selected command against a temporary actual-source swap and restore current dirty bytes, with a scratch lock and a concurrent-edit refusal. No mutant was run by this reviewer. These are manual source-swap browser-oracle experiments, **not CLI-certified runtime mutation ownership or kills**. Raw outcomes must distinguish assertion rejection, setup/runtime failure, timeout, unreached path and survival. The README records the known boundary-history requirements.
