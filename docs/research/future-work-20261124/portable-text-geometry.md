# Portable text geometry

Research dated 2026-11-24. No production, oracle, sizing coefficient, browser floor, source font or frozen study was changed. The two executed probes below are bounded experiments, not registered oracle results or compatibility certification.

The next useful step is a small used-baseline experiment followed by strengthening the existing geometry/composition receiving checks. A Capsize-style leaf representation is plausible, but continuous source metrics alone do not reproduce current reference placement. Prepared symmetric-metric aliases are a separate alternative worth testing; this research does **not** establish that new assets are necessary.

## Existing boundary

| Owner | Current behavior and portability problem |
| --- | --- |
| [`text-style.ts#createTextStyle`](../../../src/typography/text-style.ts) | Public flat `Record<string,string>` packet. Emits physical normalized font size, explicit authored reference-pixel leading, `text-box: trim-both ex alphabetic`, and independent profile padding. Replacing this with generated pseudos changes the required style representation; standalone consumers and the MUI receiver matter. |
| [`reference-layout.ts#createReferenceLayout`](../../../src/typography/reference-layout.ts) | Adds reference-frame compensation through custom properties in managed noncollapsing composition. Uses `max(1ex, requestedAbove)` for the physical upper minimum. `assessTextSpacing` reports clearance; it does not fit the text. |
| [`control-layout.ts#createControlLabelStyle`](../../../src/typography/control-layout.ts) | Uses cap trimming, selected-face `1cap`, inherited `1lh`, and reference em recovered from physical em. Protected label bounds and reference-centred margin box are separate. `controlMinimumHeight` is already reference based. `createControlInputStyle` returns a baseline offset from an observed native-editor baseline. |
| [`typography.ts#Typography.toJSON`](../../../src/typography/typography.ts) | Builds token roles; flex `.type-flow`/`.type-prose` make exterior corrections additive. Radix `p/div.rt-Text` with omitted size inherits the active native role and currently uses `1lh`/`1ex` in its exterior packet. Radix-generated text pseudos are explicitly disabled today. |
| [`prose-styles.ts#createProseStyles`](../../../src/typography/prose-styles.ts) | Reserves the outside of a whole list/quote once. Interior paragraphs/nested containers keep normal line boxes and edge metadata. Native trim reaches the first/last descendant line. It does not trim every `li` or `p` separately. |
| [`font-normalization.ts`](../../../src/typography/font-normalization.ts), [`font-source-measure.ts`](../../../src/typography/font-source-measure.ts) | The accepted appearance anchor contains actual x outline height, cap height, UPM and versioned visible-width score; it contains no complete line-metric tables or receiving-platform metric-selection identity. Measurement is optional/build-only and exact-static-source bound. |
| [`font-source-build.ts#compileFontSource`](../../../src/typography/font-source-build.ts) | Existing optional compiler embeds bytes unchanged and uses `size-adjust`; it cannot silently become a font rewriter. That descriptor is itself outside the core Safari floor. |
| [`native-input-source.ts#prepareNativeInputSource`](../../../src/typography/native-input-source.ts) | Separate unscaled input-only asset rewrites internal line gaps/checksums, preserves original provenance/outlines/advances/ascent/descent. Its minimum internal reserve is not authored CSS leading. Ordinary prose is explicitly kept on original faces. This is useful infrastructure precedent, not authority for changing prose assets. |

Declared core/Radix/Base UI floors remain Chrome/Edge 111, Firefox 113, Safari/iOS 16.4. MUI and shadcn have the distinct floors in [`browser-support.mjs`](../../../browser-support.mjs). The current gate deliberately rejects active text-box forms, cap/lh units and unsupported descriptors, including inside `@supports`. The existing [compatibility evidence](../../evidence/compatibility-20261124/README.md) is finite modern-engine receiving, not floor certification.

## Guarantees to preserve

These are adopted guarantees, not new proposals:

- Keep the selected exact source appearance and the provisional 5/8 actual lowercase-height + 3/8 visible-glyph-width geometric score against Inter. Do not revert to cap-size normalization, stretch outlines, or use mean advances as visible widths.
- Keep authored leading independently: normal numeric defaults are body 1.45/headings 1.1; the deterministic Inter-reference `normal` provider and explicit custom-provider modes stay distinct. Physical selected-face font size must not multiply reference leading again.
- Keep profile reserves independent of source size and leading. Extended protection may consume existing surrounding whitespace; it must not push reference baselines apart, shrink text, increase leading or enlarge authored semantic gaps.
- Keep exterior protection on a composed list/quote once, existing half-gap relationships inside it, and clipping/clearance diagnostics when the authored budget is insufficient.
- Preserve original-source loaded glyph/placeholder paint, native editing/caret behavior and frame ownership. A label solution does not certify an anonymous native input editor.
- Normal CSS generation and SSR require no DOM, canvas, font loading or runtime JavaScript. Missing exact source evidence must remain visibly unverified rather than guessed.

Authority is recorded in the [approved reference-composition design](../../evidence/prose-overrides-20261122/reviewed-tree/oracles/reference-composition-design.md), [font-size repair](../../evidence/font-size-repair-20261123/README.md), [source/compiler boundary](../../evidence/font-source-compiler-20261123/README.md), and current compatibility record. Layout representation is free under those laws; changing a public API or requiring different assets is a separate decision.

## What the primary sources establish

Sources below were checked 2026-11-24. Drafts and compatibility data are dated evidence, not promises about every browser build.

1. Native trim is the right semantic comparison, but unavailable at the floors. [Chrome's release documentation](https://developer.chrome.com/release-notes/133) introduces it in 133; [WebKit's Safari 18.2 release post](https://webkit.org/blog/16301/webkit-features-in-safari-18-2/) introduces it in 18.2. [BCD source](https://github.com/mdn/browser-compat-data/blob/main/css/properties/text-box.json), fetched into scratch, records Firefox 154. This agrees with the repository's actual 153 unsupported / 157 supported distinction without claiming a caret defect.
2. [CSS Inline 3 §6](https://www.w3.org/TR/css-inline-3/#leading-trim) trims outside first/last formatted lines, can reach through suitable block ancestry, and stops at intervening nonzero padding/borders and flex/grid/table formatting boundaries. It does not clip overflowing ink by itself. Its draft inline-box behavior is broader than interoperable implementation: the fetched BCD gives no Chromium inline-element support and partial newer Safari support. Do not model inline emphasis as a trimmed block.
3. [CSS 2 §10.8](https://www.w3.org/TR/CSS2/visudet.html#leading) separates font ascent/descent from half-leading. For a single-font ordinary line with explicit leading `L`, continuous baseline inset is `(L + A - D)/2`. Inline child/replaced-box contributions can enlarge actual line boxes, so an explicit line-height is not a universal line-box-height cap. Browser-used rounding still has to be observed.
4. [Capsize's implementation](https://github.com/seek-oss/capsize/blob/master/packages/core/src/precomputeValues.ts) computes first/last trim from ascent/descent/line-gap plus requested leading; its [style emitter](https://github.com/seek-oss/capsize/blob/master/packages/core/src/createStyleObject.ts) uses empty table pseudos with inward margins. This is static CSS generation and is SSR compatible. Its cap-height sizing and `lineGap` mental model are optional library choices, **not** this engine's normalization policy. Reuse a geometry technique only.
5. [Capsize issue 26](https://github.com/seek-oss/capsize/issues/26) records why simply reversing margins on empty block pseudos did not solve margin collapse; table display was the adopted improvement. Later commenters report context-dependent flow-root alternatives. Those reports justify distinguishing contexts; they do not prove a universal polyfill.
6. [OpenType OS/2](https://learn.microsoft.com/en-us/typography/opentype/spec/os2), [hhea](https://learn.microsoft.com/en-us/typography/opentype/spec/hhea), and [recommendations](https://learn.microsoft.com/en-us/typography/opentype/spec/recom) distinguish hhea, typo and Windows metrics and `USE_TYPO_METRICS`. [Google Fonts' metric guidance](https://googlefonts.github.io/gf-guide/metrics.html) describes coordinated authoring. [Chrome's fallback article](https://developer.chrome.com/blog/font-fallbacks) documents OS/engine selection differences. Treat its platform table as a source of test candidates, not a timeless implementation matrix. The installed fontkit 2.0.4 `ascent/descent/lineGap` getters read **hhea** only.
7. [Capsize issue 42](https://github.com/seek-oss/capsize/issues/42) reports differing Windows/macOS alignment and the lack of a general CSS OS selector. The historical prevalence estimates in this issue and Chrome's article are different samples; neither describes this repository's catalog.
8. [CSS Values §6.1.1](https://www.w3.org/TR/css-values-4/#font-relative-lengths) defines `cap` from font cap metrics, `ex` from x-height, and `lh` from computed leading, with special `normal` and form-control rules. These are not measured extreme ink bounds. [BCD length data](https://github.com/mdn/browser-compat-data/blob/main/css/types/length.json) records cap starting Chrome118/Safari17.2 and lh starting Firefox120. Replace those dependencies in owned roles with known reference/physical metrics and explicit role leading; do not substitute `1em` for `1lh`.

## Executed source-only probe

Scratch `source-metrics.cjs` reads the exact receiving catalog: 39 families, 102 real faces, resource hashes checked against the committed compatibility inventory. It parses existing original font files without changing them. `source-metrics.json` retains every face and candidate table.

| Observation | Faces |
| --- | ---: |
| hhea and typo ascent/descent/gap triples differ | 6 |
| hhea and raw Windows `A-D` differ | 70 |
| hhea and flag-selected Windows candidate `A-D` differ | 0 |
| Optional OS/2 table x-height differs from measured x outline height | 35 |

The six differing hhea/typo triples are Arvo, Alegreya Sans and Lato at 400/700. Alegreya Sans has equal `A-D` despite different totals. Arvo/Lato do not set the typo flag; their Windows candidate agrees in `A-D` with hhea. Thus blindly rejecting every unequal table would reject sources whose explicit-leading baseline candidate is unchanged. Conversely a convenient all-zero result here is not proof for arbitrary fonts, synthetic/variable faces, font subsets or a browser's actual metric selection. It also does not authenticate `ex`/`cap` rounding or source paint.

This catalog result makes original-byte geometry worth testing before imposing transformed font assets. Keep full tables/provenance in any new build-time evidence; never reinterpret the appearance anchor's actual x-height as CSS's used ex unit.

## Executed leaf experiment and the rounding question

`leaf-probe.cjs` ran one page in pinned Chromium **151.0.7922.34**, macOS arm64, DPR1. It loaded original Inter/Arvo/Alegreya Sans 400 normal, at physical sizes 16, 16.5 and 120/7px, explicit leading 1.1/1.45 times that size, and one/two forced lines. The protected envelope was held constant at Inter16 regular-profile dimensions to isolate the baseline operation; the probe does not assert apparent-size normalization. There are 108 rows: ordinary raw text, modern trim comparison, and the experimental pseudo representation. This isolates geometry; no screenshot, clipping, fallback, native input, old-floor browser or cross-OS claim follows.

The candidate kept actual source font size and explicit leading, used table pseudos to remove the continuous first/last line-box insets, and added independent reference-envelope padding. Box heights were within 0.026px of the continuous target. The first baseline was displaced by up to **0.961px**, while modern trim stayed within **0.007813px**. Raw text disagreed with the continuous source baseline by up to **0.965px**. Correct overall height therefore cannot stand in for correct baseline/protection.

Simple `floor((L+A-D)/2)` and nearest-integer alternatives each miss some raw observations by 1px. A second arithmetic candidate explains all **36 raw rows exactly**:

```text
a = round(sourceAscent * physicalSize / UPM)
d = round(sourceDescentMagnitude * physicalSize / UPM)
B_used_candidate = a + floor((explicitLeading - a - d) / 2)
```

This is a **post-hoc fit on the same observations**, retained in `quantization-candidate.json`, not an independently validated universal rule. Chromium's primary [`FontMetrics::AscentDescentWithHacks` source](https://chromium.googlesource.com/chromium/src/+/5246ef8d724d69e63169a4ac8733a056738091bd/third_party/blink/renderer/platform/fonts/font_metrics.cc) explicitly contains platform-specific metric rounding/hacks. That supports testing used-metric arithmetic and rejects an unearned browser-bug claim. The cited revision is explanatory source, not a verified source match for build151. The next probe must predict held-out cases and other engines before this formula drives production.

## Plausible representations

### A. Original fonts plus metric-derived leaf corrections

Keep the current physical-size normalization. Add build-time complete vertical metric evidence and resolve each owned role's explicit reference leading. In an ideal ordinary line let `B` be its **used** first baseline inset and `L-B` its last descent. Remove those insets with inside pseudo margins; add positive exterior padding `Qabove/Qbelow`; separately retain managed reference-frame margin compensation. For the current text primitive `Qabove = max(used ex, requested profile above)` and `Qbelow = requested below`; labels currently have the corresponding cap minimum. Do not lose that minimum for zero-bleed/small profiles.

This route needs no glyph/advance/font-byte edits. Its hard parts are used-metric rounding at fractional sizes, fonts without exact evidence, two pseudo slots, composition propagation, and all font/weight/style/update pathways. A per-browser rounding assumption cannot silently become the SSR contract. The usual Capsize four-decimal-em serialization is also a candidate precision loss, not a required representation.

For known token roles, replacing cap/lh references with generated physical/reference-pixel data is routine engineering once the geometry is proved. For inherited native sizes, explicit role tokens must follow the native size/variant changes; stale body tokens would be wrong. See [portable scope/code research](portable-scope-and-code.md) for source-boundary capture and relative code lengths.

### B. Prepared unscaled aliases with symmetric vertical metrics

New research alternative: keep original outlines, horizontal advances, shaping tables and current physical font-size scale, but prepare internal aliases whose relevant ascent/descent magnitudes are equal, with coordinated hhea/typo/Windows data. Under continuous half-leading, `A=D` makes `B=L/2`, independent of which matching table the engine selects. That may remove both source-table branching and asymmetric A/D rounding.

It does **not** prove exact fractional placement: the observed whole-pixel half-leading behavior may still make the used baseline `floor(L/2)` or another engine-specific value. Test odd/fractional leading and translated parents first. The assets also change native `normal` metrics, inline backgrounds/selection extents, intrinsic sizes and possible clipping paths. The current engine normally resolves leading explicitly, but external and inline consumers still matter. A source-metric rewrite alone does not remove the need for a proved exterior/composition representation.

This must be a distinct optional artifact/identity, with original resource provenance plus prepared resource hash, preparation algorithm/version and real face identity. Do not alter `compileFontSource`'s byte-preserving contract or reuse an input-only gap alias as a prose alias. Do not alter head UPM alone as a sizing shortcut: every design-unit-dependent metric, outline/advance interpretation and hinting path would need coherent treatment. This research selected no such transform algorithm.

Modification/distribution rights are real prerequisites. The [OFL and its official FAQ](https://openfontlicense.org/ofl-faq/) allow modifications with conditions, including preserving notices/license and respecting Reserved Font Names. A CSS alias does not rename internal font name records. Check each actual license/RFN, embedding permissions and source metadata before shipping rewritten assets; browser sanitization, checksum correctness, and unchanged shaping/paint need independent receiving. An OFL sample does not license arbitrary local/commercial fonts. Existing fixture license transport is not an audit of a new modification policy.

### C. Explicit structure around protected ink

A reference-sized outer wrapper with an inner protected text box can separate semantic layout from ink bounds and avoid consuming host pseudo slots. It still needs baseline positioning and a method to reach first/last descendant lines. Mandatory wrappers/component slots change the current flat public helper/native HTML integration, selection/layout/ellipsis behavior and author markup. The earlier approved composition design considered wrappers and chose margin compensation; new evidence can revisit the implementation, but wrapper availability cannot be assumed.

Keeping native modern trim behind an enhancement branch is useful as a development comparator. It does not satisfy the floor by itself. The strict gate currently has no `@supports` exemption; any future narrowly scoped enhancement exception needs evidence for the baseline path.

## Composition and native limits

- **Nested prose is the decisive regression.** The prior approved design records that manual descendant-chain trimming accumulated spacing error in WebKit, while edge metadata plus native propagation retained the tested laws. Preserve depth16, mixed inline/block content, nested lists/quotes, marker struts and differing first/last descendants. Adding pseudos to the outer list does not automatically trim its descendant text line. Applying the full envelope to every interior paragraph pays protection repeatedly.
- **Margins have different jobs.** Inside pseudo margins remove line-box insets; managed outside margins consume profile reserve from authored whitespace. Reusing one set for both changes standalone bounds or semantic spacing. Ordinary collapsing block flow cannot be treated as managed flex/grid flow.
- **Public/helper ownership matters.** `createTextStyle` is exported, currently flat. A three-part root/before/after packet, mandatory class, wrapper or additional selector entry needs a compatibility/API design. MUI standalone ThemeProvider output must receive it without semantic CSS. Radix's existing pseudo reset and host decorative pseudos can conflict.
- **Inline text remains inline.** Block table/flow-root pseudos inside links/emphasis/code can split inline formatting, disturb wrapping and change line boxes. Do not blockify inline emphasis to make the leaf proof pass. Native text-overflow/ellipsis and line-clamp need their own histories.
- **Editors are a separate receiver.** Replaced/UA-internal native input content cannot accept child pseudo trim like a paragraph. Preserve the existing separate input-only preparation and optional browser collaborator boundaries; never infer original input glyph/caret paint from a label span. Textarea multiline/editor scroll, select, search decorations and unframed intrinsic sizing remain separate problems.
- **Fallback remains visible.** Before a known face loads, the source-metric packet may describe the wrong strut; partial glyph fallback can mix sources. No original-face metric table certifies an unknown local/system fallback. Coordinate with [fallback lifecycle research](fallback-lifecycle.md) before claiming no movement or exact loading geometry.
- Empty blocks, whitespace-only lines, leading/trailing `br`, large inline children, actual italic/CFF/variable faces, fragmentation/printing, vertical writing, minimum font preferences, zoom and DPR are not certified by the leaf experiment. None should silently disappear from an existing law's domain.

## Recommended next experiment and oracle handoff

The immediate question is **whether a portable leaf representation can preserve the adopted baseline/protection checks using original source bytes**, without a browser measurement dependency. Do this before choosing a new asset policy.

1. Freeze current reference size/leading/profiles and strict first-inset/adjacent-block tolerances. Keep the historical depth16/mixed-content failure fixed. Repair the independent omitted/default/complete-custom/empty-custom SSR reference histories as already authorized; do not flip one old expectation.
2. Make a tiny held-out receiver for the rounded-baseline candidate: three additional physical sizes chosen on either side of rounding boundaries, one extra exact face, odd/fractional leading, parent subpixel translation, and one/two wrapped lines. Run it on one actual old-floor engine and current Firefox/WebKit before broadening. Record exact product/build/OS/DPR/fonts; unsupported acquisition and page failures are separate outcomes. Pure generation must still succeed with DOM globals absent.
3. Compare source-continuous correction, predicted used-metric correction and modern trim where available. Keep untouched original-font controls and independent baseline markers/border bounds. A fit that requires reading the observed baseline back into expected output is a measuring workaround, not an SSR solution.
4. In a separate optional scratch branch of the experiment, prepare one properly licensed font with symmetric metrics. Compare original vs prepared outlines, advances/shaped runs, native normal metrics and fractional used baseline, then paired paint at the same original physical size. This is an experiment only; retain distinct identities. Do not infer permission to distribute or require prepared prose assets from a successful numeric result.
5. If a candidate survives the leaf boundary, extend the **existing** adopted geometry/composition receivers to emit/observe its real public packet and actual standalone MUI/Radix output. Then preserve source-swap/size A→B→A history and add the original nested prose witness. Do not begin with a full framework/font/browser Cartesian campaign.

Proposed oracle shape: reuse adopted appearance, authored-leading, exterior protection and reference-composition laws. A pure plan model predicts source scale, authored reference frame and protected extents independently; the driver alone observes public returned styles, actual baselines, border bounds and paired source paint. For scope, source and font lifecycle events, add histories rather than making a large branchy geometry model. The design-grammar trigger is active if the implementation proposal changes/simplifies the existing model; freeze named laws/checkpoints and compare candidate representations in both directions.

Constructed histories should distinguish unchanged leading with different source em, compact/extended profile with identical baselines, standalone/clipped versus managed flow, missing/ambiguous metrics, inherited control sizes, one/two lines, empty content, first/last descendant ownership and exact source/weight changes. Faults to reject independently: continuous trim substituted for used correction; missing top/bottom reserve; doubled normalization; line-height inflated to fit; profile added to each `li`; outside correction collapsed; stale size token; wrong prepared-source identity; prepared alias leaking into ordinary prose; and a paint crop that leaves numeric layout correct. A browser crash or absent/malformed observation is not a kill.

No new oracle law is proposed by these geometry checks. A guarantee about prepared prose artifacts, a new public metric packet, behavior when source data is absent, or a mandatory wrapper **would** need an explicit contract/authority decision before implementation. Existing adopted-law strengthening does not need new approval merely because modern CSS is being replaced.

## Implementation-ready handoff

Start with `source-metrics.cjs`, `leaf-probe.cjs`, `source-metrics.json`, `leaf-probe.json`, and `quantization-candidate.json` in the task-local portable-text-geometry scratch directory. Public BCD and Capsize issue API snapshots/source URLs are there too. Keep raw local paths out of packaged APIs.

The least disruptive path to investigate is: enrich optional exact-source build evidence → independently predict used leaf baseline → produce a structural geometry packet preserving current flat-helper consumers or explicitly versioning its new representation → carry explicit reference-size/leading tokens through native variants → solve first/last prose ownership under unchanged spacing/protection laws → expand actual floor/OS receiving. Keep prepared symmetric aliases as a competing experiment until original-byte quantization has a real receiving verdict. No generic CSS-only, no-DOM, arbitrary-unknown-font exact replacement has been established by this research.


Retained bounded evidence copies: [this topic’s scripts/results](probes/portable-text-geometry/). Read the [probe-use notes](probes/README.md) before rerunning; historical paths/outputs and limits are intentional.
