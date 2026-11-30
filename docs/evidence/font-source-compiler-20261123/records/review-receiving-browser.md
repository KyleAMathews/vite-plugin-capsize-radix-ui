# Independent font-source browser receiving review

Date: 2026-11-23. Reviewer: `/root/review_native_input_premise`.

This is a read-only receiving review. The model/checker audit and overall chronological evidence audit belong to the other reviewer/author. No production, oracle, documentation, study or asset files were changed. The installed pinned `oracles-review` skill, glossary and checklist v1 were reread after the context reset.

## Finding: P2 — receiver treats an opaque compatible family as safe unescaped syntax

The approved boundary requires an isolated, compatible alias and consistent identity; it does not promise today's hash spelling. An alternative artifact that consistently uses `Review "quoted" face` preserves the source, descriptors, selected face and geometry. ORC-002, ORC-004 and ORC-005 (checklist v1), together with the review skill's contract-freedom requirement, apply.

`oracles/font-source-receiving.oracle.test.ts` directly interpolates the family between quote characters in `document.fonts.load` (around line 287), frame CSS (294), Canvas font shorthand (309) and `document.fonts.check` (345). It additionally removes every double quote from `FontFace.family` before comparison (343). A quote-bearing legal alias is rejected by the test consumer, even though it loads and renders correctly with escaped strings. The receiver is therefore tied to the current implementation's alias spelling.

Smallest witness: keep the compiled Source Serif 4 normal 400 artifact byte-for-byte except consistently rename its output family and CSS declaration to `Review "quoted" face`. The actual Chrome 157.0.8103.79 probe loads this face using the correctly serialized CSS family string. It then tries the current driver's load construction and receives:

```
SyntaxError: Could not resolve '400 16px "Review "quoted" face"' as a font.
```

With an escaped consumer, the same artifact's original-size DOM width, Canvas metrics, paragraph/reference geometry and fixed button frame agree with its raw source at the independently derived physical size in all three B/A/B phases. This is an observed oracle-consumer defect, not an observed current compiler defect: current aliases contain only a prefix and hex hash.

General repair: serialize the returned family as a CSS string at every use, and compare its semantic family name without deleting legitimate internal characters. Add a generated adjacent-form/allowed-representation challenge that consistently renames the returned family in both the artifact and its CSS. Cover at least spaces, internal quotes and escape characters rather than pinning one quoted literal. The production compiler need not adopt any new alias spelling.

Evidence: `review-receiving-browser-probe.cjs`, `review-receiving-browser-probe.json` in this directory. The `alternative-quotes` entry contains both the failing current-driver construction and successful actual browser observations. No shared source mutation was used.

## Independently rebuilt observation

From the approved contract alone, Source Serif 4's exact x outline is 492 units on a 1000-unit em. Inter's reference x ratio is 1118/2048. Therefore the uniform scale is `(1118/2048) * 1000/492 = 1.1095496697154472`. At authored A = 16*15/14 = 17.142857142857142px, its raw comparison uses physical 19.02085148083624px. Authored line height is A*1.45 = 24.857142857142854px and the reference control remains 180 by 42px.

The probe parses the exact WOFF2 bytes with fontkit and checks their SHA256 against the independently read prototype manifest. It uses no production text/reference/control layout helper in its expected geometry. It executes B/A/B with B = 16*2**.25, covering the ordering and non-half-pixel sizes that exposed the previous CSS `font-size-adjust` defect.

At A, both descriptor alias and raw physical source have DOM text width 76.21875px and Canvas x metrics `[9.357840538024902, 0, 10.822372436523438]`. The computed nominal size is 17.1429px and line height 24.8571px. Flow height is 124.25px versus independently expected 124.28571428571428px. The reference control baseline is 27.234375px versus 27.236049107142858px, with a 180 by 42px frame.

The six finite cases were default artifact, alias with spaces, alias with internal quotes, all-zero metric overrides, 85/25/0 metric overrides, and ASCII unicode range plus `font-display: optional`. All six correctly loaded artifacts matched their raw physical reference through B/A/B. The quote alias failed only the current driver's unescaped load construction. These are bounded probes, not a generated oracle campaign.

## Registered campaign evidence inspected

The final directories `receiving-chromium-final`, `receiving-firefox-final` and `receiving-webkit-final` each report 48 baseline checks passed, zero failed/skipped, non-provisional results and no nondeterministic entries. Each kills the three selected owned faults `source-scale-omitted`, `source-scale-doubled` and `source-scale-unitless` through `loaded geometry`. These are selected fault campaigns, not a claim that the entire source mutation set was run through browsers. The separate static source oracle's full campaign is outside this review's independent audit.

## Receiving boundary and remaining uncertainty

The receiver loads actual compiled CSS rather than reconstructing the alias from reported numbers. It loads a raw FontFace of the same bytes at an independently scaled physical size, so the original-size comparison is a useful second formulation. The 64x ideal x metric is an additional check and does not replace actual-size evidence. The generic button uses production reference/control helpers; it is not a complete Radix/MUI/native input integration witness.

The registered grammar covers four static normal families at weights 400/700, finite half-pixel size ranges, A/B/A or cold histories, three leading choices, three profiles and rhythm factors. My independent Source Serif B/A/B probe adds the original fractional/order witness but is not yet part of the registered grammar. Do not claim the original browser caching bug class fully closed across all sizes, fonts or receiving integrations on the basis of only the finite registered histories.

Canvas bounding metrics and a DOM advance are not literal DOM/native-input paint or clipping certification. Source compiler readiness is artifact completeness, not loaded success. Native-editor paint, full repertoire, variable instances, aggregate family/adapter wiring and fallback layout-shift behavior remain explicit separate work. Existing percentage overrides and ASCII-range descriptors passed this finite receiving probe; their broad browser domain is not established here.

## Checklist v1 dispositions for this receiving review

| Requirement | Receiving review disposition |
| --- | --- |
| ORC-001 | Authority traced to approved November 23 proposal and its four laws; receiver's explicit finite and paint limits read. |
| ORC-002 | Raw physical face supplies a meaningfully different browser formulation; independent scratch geometry rebuilt without production layout helpers. P2 alias-spelling dependence found. |
| ORC-003 | Law/model/history/driver/check are distinguishable in source; received artifact and original-size versus ideal observations are explained. |
| ORC-004 | Finite grammar axes and nearby bounds inspected; quote-alias allowed-representation defect found. Broad descriptor/history/repertoire claims must stay bounded. |
| ORC-005 | Real compiler and compiled CSS are exercised, with each phase recorded. P2 family syntax can fail a valid adjacent artifact before its intended observation. |
| ORC-006 | Final supplied results inspected: three selected faults killed at loaded geometry in each engine. Other checker calibration evaluation belongs to the model/checker review. |
| ORC-007 | One fixed seed and unseeded campaign use same registered property/budget in source; result records inspected. |
| ORC-008 | No state equivalence/refactor introduced by this review. Warm versus cold page history is retained because later rendering may depend on earlier sizes. |
| ORC-009 | Source/reference/nominal/line-height vocabulary is explicit; no new model term introduced here. |
| ORC-010 | Page owner and cleanup host paths inspected; browser histories are fresh and scoped. No cleanup-failure injection run by this reviewer. |
| ORC-011 | Actual-size raw physical scaling independently checks descriptor scaling; independent scratch B/A/B also tested original witness. |
| ORC-012 | This report records all dispositions and source/evidence hashes. It is a bounded receiving review, not the consolidated full-oracle or chronology audit. Parent must preserve the deciding evidence in a versioned record. |
| ORC-013 | Selected wrong descriptor omission/doubling/unitless designs are rejected; no generalized all-font/all-size threshold closure claimed here. |
| ORC-014 | Real browser supplies the face loading/descriptor premise. Generic frame geometry does not establish actual component/native-input paint; limits say so. |
| ORC-015 | Named family/weight/warm/fraction/profile/leading/cold states have constructed histories. State/checker adequacy beyond browser premise is in companion model/checker review. |
| ORC-016 | Receiving file uses oracleProperty; no ordinary standalone expected-answer tests observed. Scratch probes are not presented as a replacement oracle. |

Chronology, original RED before production, design-grammar use, full source-mutant closure and adopted-law approvals beyond the cited proposal were not independently reaudited by this receiving-only assignment. They must be covered by the author/other reviewer, rather than inferred from a passing browser campaign.
