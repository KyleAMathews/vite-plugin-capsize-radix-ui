# Portable pseudo geometry in composition

Bounded scratch research, November24–25,2026. No production, oracle, study, configuration or browser-floor change. This probes composition of the frozen leaf candidate from `docs/evidence/portable-geometry-20261124`; it does not replace that successful leaf evidence.

**The single-source table-pseudo correction is insufficient for a supported larger inline role.** With real Radix `Text size="8"` markup and the exact generated size8 request, the candidate shifts an Inter paragraph's first baseline from about19.46px to51.46px relative to its top, while preserving the child's correct45.2548px physical size and65.6195px authored role leading. This is a failure of this candidate's composition, not proof that CSS-only replacement is impossible.

The first observed difference in the fixture is earlier, inside list paragraph border boxes. Those boxes differ because native trim propagates into descendant line boxes; the outer list bounds and text baselines still satisfy the tested arithmetic. A border-box-only difference is not by itself a violation of the adopted visible-size/leading/profile/spacing laws.

## Retained files

- [Final probe source](portable-composition-probe.cjs)
- [Source/font/result hash receipt and grouped observations](portable-composition-receipt.json)
- [Chrome158 observations](portable-composition-chromium.json)
- [Firefox153 observations](portable-composition-firefox.json)
- [WebKit26.5 observations](portable-composition-webkit.json)

`portable-composition-probe.initial.cjs` / Chrome `.initial.json` retain the initial nine-scene comparison. The `.v1.cjs` and three `.v1.json` files retain the independent-arithmetic version before the single supported native-role case was added. These are separate research revisions, not independent campaigns whose counts should be added.

## Production path retained

The script reads actual current `Typography.toJSON`, `createTextStyle` and physical normalization, with base16, scaleRatio2, explicit body leading1.45, heading leading1.1, profile `{above:1.5,below:.45,bleed:2}`, body/header weight400 and one body rhythm of semantic gap. It retains emitted selectors, scope limits, role sizes, normalization and spacing. It changes only:

1. Active `text-box:trim-both ex alphabetic` geometry becomes padding above/below the reference baseline, plus empty `display:table` before/after pseudos with the frozen source-baseline correction.
2. Existing `text-box-trim:none` rules disable those pseudos, preserving the intent to trim a list/quote exterior only once.

The probe keeps `@scope`; it is a geometry-composition experiment, not a selector portability redesign. Its baseline formula is selected explicitly by the receiving engine, using the already retained Chromium/Gecko/WebKit candidates. The separately passing CSS dispatch probe is not repeated or certified here.

Three exact400normal original faces are loaded through unique aliases: Inter, Josefin Sans and Arvo. Source bytes are hashed and must match both the frozen metrics catalog and exact appearance anchor before rendering. The receipt binds those resource IDs:

| Face | Resource SHA256 |
| --- | --- |
| Inter400normal |`8909904ab6c872eb994093482a88a28eca2cd95912d7b6fecd72103b0dc07edc`|
| Josefin Sans400normal |`242e98782313218a60ac5397a94a49bbe4cf3dbf4ca31039acacd801d957b13a`|
| Arvo400normal |`b4eb4284188dcd4a4643d900bbe50b2d6b336afeb7c126eace219276b5d30521`|

There are no synthetic weights, italics or fallback-loading claims. The experiment observes computed sizes, element bounds and baseline markers, not source glyph paint/clipping.

## Cases and sensor controls

Final receiving has60 rows per engine: three faces × ten scenes × two forms. Scenes are one paragraph, heading plus paragraph, bare list, paragraph-bearing list, nested bare list, raw larger inline, supported native inline size8, inline helper host, foreign marked root and A→B→A reentrant marked root.

All180 final rows have zero recorded marker effects above.02px on observed element height/width. The baseline carrier has zero width/height/font size/leading and a known vertical shift; removing it checks that it did not create the layout being measured. This is a finite sensor check, not general sensor certification.

Independent authored arithmetic is checked alongside the native/candidate relation. With `S` the reference size:

```text
A = S × (1490/2048) × 1.5 + 2
D = S × (1490/2048) × .45 + 2
H = S × 1.45
one-line exterior = A + D
two-item list exterior = A + D + H + 8
four-line nested-list exterior = A + D + 3 × (H + 8)
```

The heading/body baseline relationship is derived separately from the authored32px heading/35.2px leading,16px body/23.2px leading, Inter reference cap ratio and16px semantic gap. Nested roots use their own14px or16px reference envelope. No trim observation or returned CSS feeds those targets.

## Domain and first distinguishing failures

### Supported native role: decisive composition counterexample

The added case renders actual installed Radix3.2.1 SSR markup:

```html
<span class="rt-Text rt-r-size-8">Larger native role</span>
```

Its properties come from the same theme's exact `toJSON({adapter:'radix'})` size8 selector, copied into the controlled fixture. There is no raw child font-size or leading override. The native reference size is `16 × 2^1.5`; the current5:3 exact-source appearance policy determines physical size, and role leading is that reference size ×1.45. The child is followed by an authored break and ordinary body text. Full external Radix styles, native providers and the demo App are not loaded; the path receives actual native markup plus the real library-emitted size request.

This falls under the shared integration promise that a supported native role receives the active theme's source, reference size and role leading. The parent paragraph's existing block-profile placement is the composition checkpoint being challenged. It is not covered by the old raw-CSS exception. It strengthens a missing composition history; it is not an executed registered oracle failure.

For Inter, independent body profile arithmetic gives first baseline `A=19.4609375px`. Current native trim independently places the baseline there in this witness. The first-baseline comparison is:

| Engine | Current text-box baseline relative to paragraph | Pseudo candidate | Candidate minus A |
| --- | ---: | ---: | ---: |
| Chrome158 |19.459375px|51.459375px|+31.9984375px|
| Firefox153 |Unavailable native trim|51.166681px|+31.705743px|
| Playwright WebKit26.5 |19.44375px|51.31875px|+31.8578125px|

Chrome paragraph height changes60.3125→92.328125px. Both first and second baselines move down32px. The native child retains45.2548px physical size and65.6195px role leading in both forms; the first-to-second baseline distance in this composition also remains the same across the two forms. Thus this result is not evidence that the candidate changed the authored leading or incorrectly normalized the child. Its exterior correction fails to account for the first formatted line containing a larger native inline box.

**Attribution of expectations:** A comes from the existing body reference/profile arithmetic. The current paragraph's60.3125px height and mixed-role baseline advance are observations, not pure-model constants. The script does not incorrectly require this mixed-role paragraph to occupy two body-only line heights; it checks native child size/leading independently and compares placement with current trim. All three selected fonts distinguish the candidate at the first paragraph baseline.

### Earlier list difference: representation, not automatic law failure

Inter Chrome's paragraph-list outer height is57.890625px with native trim and57.90625px with the candidate; the independent ideal is57.89921875px. Both first/last text baselines and the23.2px+8px interior advance agree within existing rounding bounds.

The first descendant paragraph, however, starts8.265625px earlier in the candidate and has height23.203125px instead of14.9375px. Native trimming reaches the first descendant line; the outer table-pseudo approach leaves a full descendant paragraph box and adjusts the container instead. This can matter to backgrounds, borders or other geometry consumers, but those additional observations need their own authority/receiving. Do not pin the native descendant border-box height merely to reject a different representation that preserves the adopted exterior and baseline relationships.

### Adjacent raw-CSS and inline-helper cases

The raw case is a plain span with `font-size:200%;line-height:inherit`. It shifts Inter's first baseline by about6px in Chrome and produces similar counterexamples elsewhere. Raw CSS remains physical and is outside the library's geometric override guarantee. Retain this as an adjacent constraint; do not report it as a supported-native-role law violation.

The inline-helper case applies the actual exported `createTextStyle` declarations to a span. The pseudo candidate's block-level table children split inline formatting and enlarge the enclosing Inter paragraph by about23px. `geometry.oracle.test.ts` owns the returned resolver styles and their loaded rendered geometry, but its histories concern explicit lines in its block fixture and explicitly exclude real components. It does not establish every possible inline host's geometry. Integration laws separately own native inline roles. This span case is an API/composition-ownership question and concrete output-compatibility risk, not an excuse to change inline roles silently or a claim that the old oracle already covers that host.

## Engine results and limits

Chrome158 and WebKit26.5 each have30 native/candidate scene pairs; twelve pairs differ, grouped into list paragraph boxes, raw larger inline, supported native size8 and inline helper host for each selected font. Simple paragraphs, heading/body spacing, bare/nested list exterior/baselines, foreign roots and reentrance show no recorded native/candidate difference above.05px in this fixture. Small finite agreement does not certify those composition classes generally.

Firefox153 launches successfully and supports scope but records `textBox=false`. Its current-trim rows are retained as unsupported-reference diagnostics, not counted as typography failures or native/candidate equivalence results. The candidate can still be judged against independent authored profile and native-role size/leading targets. It fails the larger supported inline placement for all three faces.

The raw independent-check arrays use a flat.05px diagnostic threshold. WebKit's current four-line nested-list exterior is.06484375px below the ideal, and is therefore flagged in that raw diagnostic. The existing geometry law explicitly permits.05px **per explicit line** for total height; four lines permit.20px. This reference-side residual is within that existing allowance, is not a newly observed law violation, and is not evidence of a WebKit bug. Neither the original receipt nor its raw diagnostic was overwritten to hide it.

All engine launches completed; no browser setup failure is counted. Node's typeless-package warning is retained as a tooling warning; no package/configuration edit was made to silence it. Actual native Safari composition, older browser floors, other OSes, DPR/zoom, soft wrapping, font loading, author pseudo ownership and glyph clipping/paint were not tested. The prior native Safari leaf result remains separate.

## Handoff

Keep the larger **supported native inline** witness as the first representation challenge. It isolates a clear information boundary: the frozen correction uses the block source's baseline, while the first formatted line can be governed by a larger supported inline role. The same single-source correction passing ordinary leaves does not establish that composition.

Do not broaden now or change sizes, authored leading, profiles, tolerances or native-role ownership to make this candidate pass. The next representation experiment should preserve the current native-role request and paragraph reference placement in this exact witness before spending another broad leaf campaign. The failure of this table-pseudo form says nothing conclusive about other CSS-only forms. List interior-box effects and low-level inline helper ownership should remain explicitly separate questions until their promised observations are stated.
