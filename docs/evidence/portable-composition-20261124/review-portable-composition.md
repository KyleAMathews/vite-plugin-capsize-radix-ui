# Independent review: portable composition research

Reviewed November 25, 2026. Reviewer: `/root/platform_runner_review`. This is a read-only review of retained research and fresh Node/font parsing checks. I did not launch a browser, edit production or change the research artifacts. Repository HEAD at review: `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`; the source-byte hashes in the receipts identify the reviewed working tree more precisely than HEAD.

## Verdict

**The supported native inline witness is real at the controlled receiving boundary, and rejects promoting this frozen single-source table-pseudo correction as a general replacement.** It uses actual installed Radix 3.2.1 `Text size="8"` SSR markup plus the exact matching selector/declarations emitted by `Typography.toJSON({adapter:"radix"})`. The child has no raw size/leading override. The large baseline error is therefore not explained by the raw-CSS exception.

Keep that statement bounded: this is scratch composition evidence, not a registered oracle RED, a production repair, full Radix application receiving, or proof that no CSS-only solution exists. The final research note states these distinctions accurately. I found no blocker to using this witness to challenge the next representation.

## Independent reconstruction

I read the final script, final note, receipt, three engine result files, current geometry/integration authorities, raw-font input reader and source-metrics producer. I reran neither the browser driver nor its own checks. The new review script reconstructs targets from the raw rows and source font outlines:

- [Verification script](review-portable-composition-verify.cjs)
- [Verification results](review-portable-composition-verification.json)

The script verifies all eight source hashes recorded in the receipt and all three result hashes. It confirms exactly 60 distinct rows per engine: three faces × ten scenes × two representations, with one row for every tuple. It reparses the exact original Inter, Josefin Sans and Arvo 400 normal bytes with fontkit and verifies resource SHA256, units/em, outline lowercase height, average visible glyph width, hhea metrics and metric-selection flag against the recorded face inputs. It also checks the matching exact-face anchors. This is independent of emitted normalization CSS.

Fresh Node reproduction yields:

```html
<span data-block="native-inline" class="rt-Text rt-r-size-8">Larger native role</span>
```

The real emitted selector is `:scope :where(.rt-Text.rt-r-size-8)`. Its reference size is `16 × 2^1.5 = 45.254833995939045px`; its explicit role line height is `65.61950929411161px`. The emitted physical-size expression uses the current font scale. I retained these generated declarations in the verification JSON rather than treating my reconstruction as the production path.

For the paragraph, the existing body/profile arithmetic predicts a first baseline at `16 × (1490/2048) × 1.5 + 2 = 19.4609375px` from its top. That target does not read returned CSS, the table-pseudo baseline formula or the native trim observation. For child scale, the verifier independently computes the current 5:3 lowercase/visible-width blend from fresh original outlines. The current native-trim observation provides a second, distinct comparison where supported.

| Engine | Inter native first baseline | Inter candidate first baseline | Candidate minus independent target |
| --- | ---: | ---: | ---: |
| Chrome 158 | 19.459375 | 51.459375 | +31.998438 |
| Firefox 153 | Native trim unavailable | 51.166681 | +31.705743 |
| Playwright WebKit 26.5 | 19.443750 | 51.318750 | +31.857813 |

Josefin Sans and Arvo also fail this candidate placement in each engine, by roughly 30–32px. Every selected child's physical size and authored role line height independently pass. In Chrome, Inter's paragraph height changes from 60.3125px to 92.328125px while the first-to-second baseline distance remains about 33.625px. The candidate shifts the paragraph's reference placement; this is not evidence of a wrong child scale or changed authored leading.

**Authority precision:** the shared integration contract promises active-theme native role size/leading and block profile room. Existing geometry histories explicitly exclude real components, and existing integration receiving does not itself execute this mixed-size paragraph witness. This research supplies a missing composition history and an observed representation mismatch. Before claiming a product defect closed, add that history to the registered composition path and explicitly preserve its promised paragraph reference placement. Do not cite the native paragraph height or its mixed-role baseline distance as independent constants: neither is asserted by this experiment's pure model.

## Result classification

The independently reconstructed check counts agree with the stored raw arrays:

| Engine | Independent checks | Raw flat-.05 failures | Failures with adopted per-line height rounding | Supported candidate placement failures |
| --- | ---: | ---: | ---: | ---: |
| Chrome | 156 | 12 | 12 | 3 |
| Firefox | 78 | 12 | 12 | 3 |
| WebKit | 156 | 13 | 12 | 3 |

All three engines have nine remaining adjacent-case failures: six checks involving raw larger inline text and three involving the inline helper host. They do not strengthen the supported native-role count.

WebKit's thirteenth raw failure is the current native-trim four-line nested-list exterior: 120.234375px instead of 120.29921875px, error −.06484375px. The geometry authority allows .05px per explicit line for accumulated height, so this fits its .20px allowance. The retained raw diagnostic is useful, but `summary.supportedDomainFailures:4` is not an adopted-law violation count. The final note makes that explicit; the review's separate classification preserves the original observations.

Firefox records `textBox:false`. Its current-trim rows are unsupported-reference diagnostics. I excluded them from semantic comparisons, as does the final research summary; only the independently judged candidate contributes Firefox's 78 checks. These results do not establish native/candidate equivalence in Firefox.

The list paragraph border-box differences also remain diagnostic. For Inter Chrome, list exterior heights are 57.890625/57.90625px around an independent 57.89921875px target, with matching baselines. An inner paragraph's top/height change by about 8.27px does not alone violate those exterior/reference observations. Background/border consumers may make that interior geometry relevant, but their expected behavior requires an explicit authority rather than pinning the current representation automatically.

The exported-helper span produces a genuine output-compatibility question: inserting block-level table pseudos changes inline formatting. Its existing resolver oracle uses block fixtures and excludes real components. Keep the host-domain ownership question visible; this experiment neither grants permission to break inline hosts nor proves that the existing resolver oracle covers them.

## Checker challenges and observation limits

Starting from the retained native Inter witness, my separate checker rejects three plausible corrupted observations independently: child physical size +1px, role line height +1px and first baseline +1px. Changing only the list's interior paragraph border boxes leaves its promised outer/reference checks unchanged. These are pure review-checker corruption checks, **not registered oracle calibrations or mutant kills**.

All 180 rows have zero recorded marker effects above .02px on block width/height. That is the sensor control actually run. It does not separately check marker removal against unmarked text top/baseline, so avoid the stronger claim that every measured quantity is independently certified sensor-free. The main witness is nevertheless strongly distinguished: large inline font metrics govern the first line, child width/height are unchanged on sensor removal, and the recorded error is about 30px rather than a rounding residual. A later product oracle should retain the stronger independent text-position sensor control used by the prior leaf receiving work.

The driver awaits exact `FontFace.load()` calls and every measurement, preserves setup exceptions and closes its browser in `finally`. It does not collect `pageerror`/console errors into the result. These are static fixtures without application lifecycle code, so that omission does not explain the retained numeric witness; it limits any runtime-error or real-app receiving claim.

The experiment explicitly selects engine-specific source-baseline formulas and retains `@scope`. It does not retest CSS dispatch, lower browser floors, native Safari composition, other operating systems, fallback loading, wrapping, zoom/DPR variation, author pseudo ownership or glyph paint/clipping. Native Safari leaf evidence remains separate. The next wrapper experiment must use separate artifacts and cannot inherit a composition pass from the successful leaf campaign.

## Checklist outcome

Read the installed `oracles-review` skill, checklist v1 and glossary in full after handoff. This is exploratory research, so the following records the applicable review obligations without representing the scratch script as a registered oracle.

| Requirement | Outcome |
| --- | --- |
| ORC-001 | Existing size/leading/profile authorities traced; mixed-role height/advance kept observational; limits explicit. |
| ORC-002 | Envelope and child scale independently reconstructed from authored inputs and raw outlines. Native comparator remains a separately identified observation. |
| ORC-003 | Contract, candidate rewrite, finite scenes, observations and diagnostic checks distinguishable between script/note. No new oracle claimed. |
| ORC-004 | Three faces, ten scenes and two forms reconstructed exactly. This is bounded enumeration, not generated or arbitrary composition coverage. |
| ORC-005 | Real Typography emission, exact native selector and real SSR markup verified. Full external Radix styles/provider receiving remains untested. |
| ORC-006 | Pure corrupted-observation checks performed; no oracle repair or mutant-kill claim. Registered calibration remains required for a later oracle extension. |
| ORC-007 | No generated property/campaign introduced; fixed/random campaign obligation not triggered. |
| ORC-008 | No stateful model change; not triggered. |
| ORC-009 | Candidate/native representations, adjacent raw CSS and helper-host ownership kept distinct from supported native size request. |
| ORC-010 | Awaited measurements/setup exception capture and browser cleanup read from source; no reviewer browser run. Async page-error observation is absent and limited above. |
| ORC-011 | Pure profile/outline arithmetic and supported native-trim comparison supply distinct formulations for the main placement witness. |
| ORC-012 | Review artifacts bind source/result/note bytes and record all applicable requirements. No full audit, repair or bug-class closure claim. |
| ORC-013 | Concrete supported size8 witness distinguishes this candidate. No reusable conditional/range coverage claimed from these three fonts. |
| ORC-014 | Controlled receiving premise stated: actual native SSR markup and matching generated rule, other host styles omitted. Broader real-host handoff unresolved. |
| ORC-015 | No generated property/history/driver change or repair certificate; declared-reach obligation not triggered. |
| ORC-016 | Scratch research has no oracle campaign file or ordinary tests mixed into one; not triggered. |

The next useful receiving test is the same supported native inline composition under the next representation, without changing size, leading, profiles, tolerances or native-role ownership. One failing representation is a constraint on the search, not a verdict on all CSS-only designs.
