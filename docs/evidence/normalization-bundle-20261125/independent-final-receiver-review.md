# Independent final receiver review: normalization bundle

The source grouping is supported as a bounded behavior-preserving refactor. I found no production defect in the inspected change: formulas remain on their original matching elements, flags/aliases still select the local face, body and control feature sets stay separate, and code exclusions remain. The unchanged native/code receivers pass before and against the candidate; the new source-token receiver supplies an independent local-alias/glyph/line observation and real source/asset receiving.

One new oracle representation finding remains at this reviewed snapshot: `source-token-consumers.oracle.test.ts` compares evidence objects with `JSON.stringify`, which makes object insertion order part of its verdict without an adopted key-order promise. Repair that comparison before presenting this oracle as representation-independent. This is an oracle finding, not a discovered typography failure, a new mixed-host API request or a reason to change expected rendering.

I reread installed `oracles-review`, glossary and checklist v1, the relevant design guidance, adopted appearance/native/source/code/leading contracts, source diff, receiver/model/check, exploratory premise records and saved campaigns. I performed read-only inspection and JSON/name-status analysis; I ran no test, browser, emitter, mutation suite, install or new experiment and made no canonical edits. This is an independent review, not an author self-review.

## Finding: evidence object insertion order is an accidental law

**Claim challenged:** the new oracle judges visible source/evidence semantics while allowing valid representations. `docs/css-reduction-plan.md`, “Behavioral boundaries for emitter refactors,” expressly leaves representation free; ORC-002/005 require independent judgment of the promised observation, not an accidental serialization choice.

**Source and witness:** the check at `oracles/source-token-consumers.oracle.test.ts:113–121` compares `JSON.stringify(out.normalization)` with independently constructed expected records. `Typography.normalizationStatus` is a public evidence value, but its object property insertion order is not promised by `docs/typography-engine.md:32–36`. Returning the same role/family/status/faces/resource values with `{family, role, status, faces}` rather than `{role, family, status, faces}` would preserve the documented evidence and still reject. The same issue applies within face records. This is an allowed adjacent data representation, not a deliberately wrong product mutant.

Evidence status: source-derived, not executed. Compare the promised fields independent of object key insertion order (retaining contractual role/face sequence or using semantic keys as appropriate). Add a clean reordered-record control and retain wrong status/resource/face controls. Do not constrain CSS layout or invent a key-order law to preserve the present comparison. No actual survivor or registered kill is claimed for this finding.

## Independent reconstructed observation

The adopted appearance decision (`docs/apparent-size-law.md`, Kyle Mathews / KyleAMathews, 2026-11-23) uses the 5/8 actual lowercase height and 3/8 mean visible-width score, with uniform physical scaling. Exact source evidence authorizes that prediction; missing evidence stays visibly unverified. Authored reference leading remains independent of the physical face correction. Native role/weight and responsive source/return behavior are already adopted.

For `radix/mui-first/all`, take the `heading-em` consumer at width 639. Its native source role is Literata 700 italic; the selected font-size-3 consumer requests reference 16px. Without reading production CSS, the expected physical em is `appearancePhysical(16, exact Literata700italic input)`, and shaped `Agypqj` width is that em times the exact source advance divided by unitsPerEm. Its ordinary 1.625 leading request predicts **26px** between corresponding identical line runs. At width 640, the heading source becomes Josefin Sans 400 italic at reference 18px; the expected em changes to that exact face’s independent 18px result and line displacement becomes **29.25px**. Returning to 639 restores both observations on the retained nodes. A stale ancestor-computed alias can preserve the family/weight strings while producing a wrong glyph width, so geometry is necessary.

The pure `source-token-model.ts` derives those source roles, requested native weights/slant, reference magnitude and supplied-evidence status from the authored phase/history. It uses trusted raw outlines/advances and the independent direct-power appearance model, not production’s log formulation, generated aliases or computed font-size. Two selected vocabularies, both ordinary sheet orders and all/none/400-normal-only metadata are enumerated; each mounts body/heading, plain/nested emphasis and explicit regular/bold/light/medium requests. Twelve histories × 26 samples × three phases give 936 bounded observations, not general arbitrary mixed-host coverage.

## Production path, assets and observation boundary

The receiver constructs real `Typography`, `createMuiThemeOptions` and the selected Radix/shadcn packet in the instrumented graph, then performs actual native MUI/Emotion SSR. It mounts the returned CSS plus extracted native SSR CSS, in the selected order. It intentionally authors ordinary weight requests; an inert foreign-looking class is not assumed to supply host CSS. The alias consumer is ordinary `font-size: var(alias)` with authored line fallback. This is a preservation witness for existing values rather than a new API for combining arbitrary hosts/overrides.

Font bytes are independent from compiler metadata: all exact input resources remain loaded while supplied normalization evidence varies. Before browser use, each source’s bytes are hashed against its trusted anchor resource. The browser decodes and hashes those bytes, loads that same ArrayBuffer through `FontFace`, and waits for readiness. Browser-read injected stylesheet hashes must match the prepared actual CSS in order. These comparisons validate transfer/instrument premises; they do not snapshot a required CSS representation.

At every viewport phase the receiver records actual Range width at original size, corresponding-line top displacement, source family/weight/style and the shaping context, plus loaded exact face descriptors. The check infers physical em from independent raw advance/units and width; it never uses computed font-size as the expected result. It checks family/weight/style, loaded face and supported shaping context, finite receiving, and exact-em/reference-line predictions when the exact face is supplied. Public default body/heading normalization status and face resource provenance are independently predicted. Loaded descriptors and correct byte transfer support this bounded exact-face setup; no paint, arbitrary glyph or fallback lifecycle certificate is inferred.

Only public constructor/factory/status calls are caught as `factory-error` product observations. Host SSR, browser acquisition, font preparation/load, transfer/hash validation, DOM measurement and cleanup throw outside that catch. The oracle records an acquisition diagnostic and rethrows; its semantic check is not allowed to credit that as a kill. Routing/listener/page cleanup uses the existing ownership and `withHistoryCleanup` composition.

I also traced the existing callers rather than judging their inner catch in isolation: `integration.oracle.test.ts:438–447` rejects failed integration receiving before observing `rendered`; recipe receiving throws setup/capture/asset errors before geometry comparison; the repaired code receiver rejects acquisition. An inner `{ok:false}` receipt therefore does not itself establish misclassification. I found no remaining acquisition-to-semantic-kill path in the inspected owners cited for this slice. No new controlled acquisition-fault run was performed by this review.

## Source/cascade preservation

The exact production diff is confined to `fontNormalizationRules()`. The body selectors are combined with an ordinary comma list for shared native-token formulas, font-size-adjust and active font-size. Their original individual selectors retain face-selection flags/aliases. The two control selectors share only their original token/formula/adjust feature set; they do not acquire the body group’s active-font-size declaration. Their explicit medium/input aliases remain separate. The same code-owner exclusion text is retained for body/weight selectors.

Each selector arm keeps its own specificity; this is not an `:is()` specificity promotion or an ancestor hoist. Common custom properties compute after the same local cascade chooses the flags and source aliases, so splitting declaration order within the unit does not make them sequential calculations. No source data, `nativeFontSizeTokens` formula, typed code registration, capture boundary, raw helper/public setting, query schedule, flag/reset, leading or scope marker changes. Existing overlap order of strong/italic/native weight and control assignments is retained. The candidate/current JavaScript equivalence record establishes formatting-only differences after candidate receiving; it is a source identity bridge, not rendered proof by itself.

## Saved evidence inspected

I parsed each JSON result and compared full test-name/status sets for the paired native and code campaigns. They match exactly. I also verified that every original recipe name/status pair remains in the active combined run.

| Campaign | Retained result |
| --- | --- |
| `before-native.json` / `projected-native.json` | 1185/1185 each; identical named/status sets |
| `before-after-code-receiver-fixed.json` / `projected-code.json` | 626/626 each; identical named/status sets |
| `before-after-recipes.json` | Original 227/227 recipe checks |
| `before-source-tokens.json` | New oracle 16/16 on original production |
| `projected-source-receivers.json` | 243/243 candidate: original 227 + new 16 |
| `after-source-receivers.json` | 243/243 canonical: original 227 + new 16 |

The source grouping is a refactor, so no production RED is required. The new receiver strengthens existing behavior over correct production, with clean original production, two bound checker calibrations and deliberately wrong production designs. No former histories/budgets/tolerances were removed to adopt the grouping.

`semantic-gaps/results.json` completed with `provisional:false`, run **a96de2c2d45c**, seed 20261125. This is an explicitly partial selected authored run. Its baseline runs four exact-metadata source-token histories plus one real-italic code-block history, leaving the other tests unselected. It reports no exclusions/nondeterministic routes and four registered kills:

| Authored fault | First registered rejection |
| --- | --- |
| Local source scale replaced with 1 | `source-token-consumers > radix/mui-first/all`, source token relationships |
| Local font-size/text/leading aliases omitted | Same source-token route/law |
| Leading scale division omitted | Same source-token route/law |
| Body code exclusion removed | `code-block-controls > fixed seed 20261121: real italic outlines`, block controls |

The scratch diagnostic glyph/line faults and smoke results are not registered kills. The initial sandbox browser launch failed before a page existed and is acquisition failure. Earlier inert-weight and missing-leading-alias failures are retained premise corrections; no production expectation was refit to the candidate. The registered run above supplies the actual law routes. Its “0 gaps” concerns four selected faults, not a full automatic key comparison/inventory or bug-class closure.

## Metadata and scope limits

The new alias witness checks exact normalized em and reference line distance only for exact supplied faces. When that exact metadata is missing, it checks the selected source/weight/slant, finite positive glyph/line receiving, and unverified normalization/provenance. This extra witness’s finite-only unknown line assertion is explicit in its prose/model; it cannot be cited as full authored-leading enforcement under missing metadata.

The original recipe/native leading owners retain that broader authored-reference responsibility. All original 227 recipe checks, including six source-evidence regimes and explicit leading, remain in the combined 243 results. Thus the additional witness’s narrower missing-alias fallback observation does not remove those existing product assertions. The retained exploratory no-fallback/unknown-line failures remain visible rather than being described as production RED.

Other material limits: two source families, native300/400/500/700 normal/italic, finite original-size Latin run, three viewport phases, both selected sheet orders and current configured browser/platform. No all-OS/browser-floor, arbitrary Unicode shaping/paint, font-loading lifecycle, arbitrary override placement, complete native editor/control/code or new mixed-host API guarantee is supplied by this additional scene. Existing native/code/profile owners provide their own separately bounded evidence. No CSS property name/count/selector/formula layout becomes a law.

## Checklist v1 disposition

| Requirement | Outcome |
| --- | --- |
| ORC-001 | Existing appearance/native/source/reference authority traced; additional alias witness limits explicit. |
| ORC-002 | Expected glyph em/advance and line displacement are independent of generated CSS. **Finding:** normalization object-key order comparison constrains an unpromised serialization representation. |
| ORC-003 | Literate contract/model/history/driver/check are distinguishable; premise and missing-line limits explained. |
| ORC-004 | New property is a finite 12-case enumeration, not a generated arbitrary/input-grammar coverage claim. Its axes/requests/phases are explicit; original generated native/code histories remain. No narrowing observed. |
| ORC-005 | Real public factories/native SSR, checked transfer premises and per-phase public geometry/status observations. Key-order finding is above. |
| ORC-006 | Two bound calibrations pass in the 16-check run; four selected authored faults have registered law routes. Setup/probe failures not credited. |
| ORC-007 | Not triggered for the bounded enumerated addition. Existing generated native/code fixed/random machinery remains with paired named/status sets. |
| ORC-008 | Not triggered: no stateful semantic model state is merged/split/removed; new pure phase predictions make no hidden state abstraction. |
| ORC-009 | Source role, explicit native weight, selected token consumer and received line displacement are mapped; selected vocabulary does not invent host CSS or mixed API semantics. |
| ORC-010 | Product/acquisition channels and owned cleanup traced; no separate cleanup-fault campaign executed here. No failure replacement found in the cited caller guards. |
| ORC-011 | Direct-power appearance plus original-size advance and independent line relation differ from production’s CSS/log formulation. No new shared semantic helper identified. |
| ORC-012 | All dispositions recorded and hash-bound below. Archive this record with exact source/evidence; no full oracle or bug-class closure claim. |
| ORC-013 | Local-scale/alias/leading/code-exclusion controls distinguish relevant consequences on real observations. No new threshold law; viewport639/640/639 is a bounded existing inclusive-source witness. |
| ORC-014 | Actual SSR/browser and exact loaded font/stylesheet bytes supply controlled premises; no unreceived fallback/OS/host claim. |
| ORC-015 | Enumeration declares all finite semantic axes; real sample IDs/count/source/width/phase comparisons receive the planned states. Existing generated reach retained. |
| ORC-016 | New oracle registers property routes and bound trace corruptions, with no ordinary example test or CSS-form expected answer. |

## Reviewed identity

Canonical content inspected atop HEAD `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`; these hashes bind the working content rather than implying it is already committed.

| Artifact | SHA256 |
| --- | --- |
| Current `font-normalization.ts` | `a982ff23fd91bfe87156d5911c3d9983ed4bcd868f210ffce9e12860c6da9ef7` |
| Source token model | `4a4d5669213614b9645aa10a7331b47592e442f7b557fa56159ee736ddb7cc39` |
| Source token receiver | `02d0d0721f3b5459d907761dcb3c50b67d1f0dffc052e482c1f553b02af0cf22` |
| Source token oracle at finding | `53faa106e644744e7a998b9479fc1eb8b2353699f16c79da97601e83498dc71b` |
| Original native results | `b1962314d9e32d77b707e5a6666d553a4c4c0cab0a90c144434a0956104549e0` |
| Projected native results | `b997e054e23857076cd39df0afcba92f290ec9999466322b0b9d7d22ae9e27c0` |
| Original code results | `cdeb5d1212abaf314bd1405c4dba3b69277a61ab62765fa720d74f29f36c8b52` |
| Projected code results | `2fd835e3df95e6111f09e8b9b5749d35b8d2052829c475207bcdb22c04c01f10` |
| Original recipe results | `baf5c7f591cd4028e1df678da76909e1bec81d5c555b85ea6932b573e97a842e` |
| Original source-token results | `8ae62c52d38a3f0e4eabdf9d63474729846db524975fd4e2391052ed6d67ea71` |
| Canonical combined results | `a3af8072516ab00d1ab94c013b1275eaae74bbae71454e4997f5bedd6f3bac85` |
| Four selected fault results | `f9ce3a279f83b793928902bf578c86b59da6cd6f2e2c2c5f35755bc718541a18` |
