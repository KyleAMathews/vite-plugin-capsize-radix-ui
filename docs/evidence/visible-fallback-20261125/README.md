# Visible supplied fallback: current 5:3 sizing and residual movement

2026-11-25. Four bounded Chrome histories compare **Josefin Sans → Inter** and **Work Sans → Inter**, each with held-primary success and 404 failure. Production, tests, laws, font bytes and sizing/spacing policies are unchanged. [Probe](visible-fallback.cjs), [raw summary](summary.json), [derived measurements](measured-implications.json), [run log](run.log).

**Result:** supplied fallback paint is established. At the current emitted physical 16px, Work Sans is substantially closer to Inter's approved apparent-size target and the short witness's advance than Josefin. Yet Work Sans still loses a line on swap at the measured widths. Per-face `size-adjust` restores the same 5:3 appearance correction, but does not remove reflow; it increases Josefin's measured paragraph movement to two lines. Selecting a closer fallback at the existing em is therefore a useful portable first direction, with explicit residuals.

## Receiving premise

Installed Google Chrome 158.0.8127.38, macOS, DPR 1. Each history has a fresh isolated page. Exact fallback bytes, an independent Inter reference and a separate enhanced fallback alias are loaded **before** introducing the held primary rule. This preloaded supplied-fallback availability is a fixture premise; it is not evidence that a cold second webfont or arbitrary local family will be available automatically.

The page uses current public `Typography.toJSON()` output with reference 16px, body leading 1.45, heading leading 1.1, rhythm 16px, paragraph gap 1 rhythm and regular profile 1.5 above/.45 below/2px bleed. The current frozen corpus and actual outline measurements produce correction factors **Inter 1**, **Josefin 1.2302956801**, **Work Sans 1.0496234252**. Exact source and measurement identities, emitted packets and source hashes are in every history JSON.

The primary is a separate CSS alias with `font-display:swap` and one genuinely held GET request. During the held checkpoint its `FontFace.status` is `loading` and its promise remains pending. Chrome platform-font reports show the appropriate supplied fallback in the actual witness, while the independent primary control reports Inter. On success both ordinary/enhanced witnesses change to Inter; on404 they retain the supplied fallback.

[Held Josefin screenshot](josefin-sans-success-held-visible.png) and [held Work Sans screenshot](work-sans-success-held-visible.png) include ordinary current CSS, enhanced fallback, directly normalized fallback and independent Inter reference columns. The ordinary witness's dark ink matches the direct physical 16px fallback reference with identical pixel count/bounds and **zero unmatched pixels within 1px**:551 pixels/164×16 bounds for Josefin,505 pixels/176×15 bounds for Work Sans. Thus fallback is visibly painted, not merely inferred from layout, `check()` or a completed load. No sleep selected a display phase. Screenshots use direct browser capture and retain the real held state.

All four histories completed with no page, acquisition or cleanup errors. The expected 404 responses and rejected primary promises are retained in the failure histories. No source or browser dependency was installed.

## Measured implications

Two widths, **260.703125px** and **261.703125px**, straddle the independently loaded Inter reference's measured 261.203125px advance for “A desk by the window. A notebook”. The first Inter line actually changes across this boundary. Full DOM character-derived line fragments and paragraph/neighbor bounds are retained; total line count alone hides differences.

At current ordinary physical 16px:

| Supplied fallback | Bias in approved 5:3 appearance score relative to its own normalized size | Short-witness DOM advance | Held → loaded paragraph lines | Paragraph height change |
| --- | ---: | ---: | ---: | ---: |
| Josefin Sans | −18.72% |166.750px versus Inter 177.641px |10→10 |0px |
| Work Sans | −4.73% |179.641px versus Inter 177.641px |11→10 |−23.203125px |

The score bias is `1 / correction − 1`; it describes the existing blended normalization, not a new perceptual fit. The separate DOM advance is for “Hamburgefonts 012345”. Josefin's unchanged total height is misleading: all 10 corresponding line strings change at the lower width, and 2 change at the upper width. Work Sans's first line agrees with the primary below the threshold but differs above it. No one scalar or paragraph-height result certifies unchanged wrapping.

The optional enhanced column keeps the current primary's physical 16px and changes only the fallback face's `size-adjust` descriptor by `S(fallback)/S(primary)`:123.029568% or104.962343%. It uses unchanged bytes, no metric overrides, no width-first fitting, no line-height adjustment and no source compiler change. Its visible witness exactly matches the independently normalized fallback control (803 dark pixels/202×19 bounds for Josefin;570 pixels/185×15 bounds for Work Sans, again zero unmatched within 1px).

| Enhanced supplied fallback | Own normalized physical equivalent | Held → loaded paragraph lines | Paragraph height change |
| --- | ---: | ---: | ---: |
| Josefin Sans |19.6847px |12→10 |−46.40625px |
| Work Sans |16.7940px |11→10 |−23.203125px |

For both measured widths, enhanced Josefin's short-witness advance is205.094px versus Inter 177.641px; enhanced Work Sans is188.516px. Correcting the frozen apparent-size score therefore does not make advances equal. This Chrome-only enhancement is **not a supported-core implementation claim**: the declared Safari16.4 core floor lacks `size-adjust`, and the existing byte-preserving compiler law remains unchanged.

Both 404 histories retain the same fallback font, line fragments, line counts and paragraph heights in ordinary/enhanced columns. The primary face becomes `error`/promise rejected while the font set eventually reports `loaded`; loaded-set status is not success evidence.

## Geometry and scope

Across held/success/failure checkpoints, ordinary/enhanced computed line height remains **23.2px**. Reference size 16px, heading-line-height token 17.6px, rhythm 16px, block/paragraph gap 16px and all three profile tokens remain unchanged. No font shrink or leading/spacing enlargement hides movement. Measured paragraph-box gap to the next paragraph is12.5px in this fixture; that box distance includes existing profile/layout offsets and must not be confused with the authored 16px semantic gap token. Exact margins/padding remain visible in JSON.

Sources are the existing normal 400 static WOFF2 assets, with no variation axes and OS/2 weight400. Josefin's retained internal PostScript name is `JosefinSansThin-Regular`; the exact file/bytes are identified rather than guessed from the label.

| Asset | SHA-256 |
| --- | --- |
| Inter 400 normal |`8909904ab6c872eb994093482a88a28eca2cd95912d7b6fecd72103b0dc07edc` |
| Josefin Sans 400 normal |`242e98782313218a60ac5397a94a49bbe4cf3dbf4ca31039acacd801d957b13a` |
| Work Sans 400 normal |`418b06936717d2e9b6c7a1fb61acb7e2f40030be4b230452f96505230e7b6b41` |

## Concrete next decision

For an initial portable core heuristic, **keep the emitted size and authored geometry, and prefer a supplied/known candidate that is closer on the existing appearance score and observed advances**. These two candidates support Work Sans over Josefin for this Inter recipe: it is much closer on both measurements. Report its observed one-line movement rather than promising no reflow. Do not rank by paragraph height alone; that would favor the substantially undersized Josefin in this specimen. No ranking weights or public API are adopted here.

The remaining implementation choice is whether the first core slice makes that bounded stack-selection heuristic its goal, or requires exact per-selected-face appearance normalization. The latter needs a separate portable primitive or explicit enhanced support tier; this experiment does not make it necessary to transform fonts or raise floors. The evidence favors stack selection as the smaller portable first slice, while retaining per-face fitting as an optional later path with residual wrapping still reported.

Only two supplied alternatives, one primary/weight/style, one corpus, two threshold widths and one Chrome build are received. Arbitrary local availability/bytes, cold fallback acquisition, other scripts/OSes/browsers, inline code, prepared inputs, independent role loading, failure policy and numeric tolerances remain outside this diagnostic. There is no universal no-reflow guarantee, new fitting law or oracle verdict.


## Retained receiving records

Each raw record is compressed without changing its decompressed bytes:
[Josefin success](josefin-sans-success.json.gz),
[Josefin failure](josefin-sans-failure.json.gz),
[Work Sans success](work-sans-success.json.gz),
[Work Sans failure](work-sans-failure.json.gz).
The records contain CSS packets and source identity, with no embedded font
binaries. The screenshots and receiving script are retained alongside the
[independent pure review](review-visible-fallback.md). Historical filesystem
paths identify the executed source; fonts and dependencies are not bundled.
