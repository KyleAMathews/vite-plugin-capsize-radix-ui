# Receiving review follow-up: alias serialization and retained elements

Date: 2026-11-23. Independent read-only follow-up by `/root/review_native_input_premise`.

The prior P2 alias-consumer finding is repaired in the reviewed receiving callback. Family consumers receive an all-codepoint hex-escaped CSS string, the loaded-face check no longer deletes internal quote characters, and native/quote/backslash adjacent artifacts are generated and required. This preserves compatible alias freedom instead of pinning today's hash spelling.

I extracted the actual `page.evaluate` callback from the changed TypeScript source with the TypeScript AST, transpiled that callback, and executed it unchanged in each real browser. The wrapper only instrumented `Element.getBoundingClientRect` to record node identities. Source Serif 4 normal400 uses bytes parsed independently by fontkit, with SHA256 checked against the prototype manifest; expected factor, line/reference geometry and raw-source comparisons are computed independently of the callback's observation/check code. Production text/reference/control helper output supplies the callback's normal packets, as in the oracle. The exact receiver source hash is in the raw JSON.

## Alias and element repair result

All 18 histories (three engines × native/quoted/backslash alias × retained/replaced nodes) load successfully and preserve original-size raw-face agreement within the registered .15px geometry tolerance through B/A/B at the original non-half-pixel sizes. Both quote and backslash variants retain their intended internal characters. The quote token is0 and backslash token1000; registered source additionally generates the full0..1000token domain and requires each flavor.

The instrumented flow/frame identity sequences each contain one identity repeated over all three phases for retained-node histories, and three distinct identities for replaced-node histories. Source inspection confirms the retained path updates only the packet style node text; it does not replace the text/control subtree. Thus the new retained-element axis changes the exercised browser history and is not merely a reach label.

Chrome157.0.8103.79 and WebKit26.5 also satisfy all independent ideal/line/reference/frame checks in this probe. Firefox157.0 satisfies loading, actual-size comparison, nominal/reference geometry and the element identity checks. Its magnified ideal metric has the distinct unresolved issue below, shared by all alias/node variants.

## Open R10: Firefox fractional Canvas ideal precision

At A =16*15/14 =17.142857142857142px, normalized alias64xCanvas x ascent is9.416748046875px versus outline-derived9.358258928571429px, a .058489118303571px difference. This exceeds the existing .03px ideal tolerance. Original-size alias/raw Canvas ascent differs by .068747965494791px and DOM text width by .0333251953125px, within the existing .15px receiving tolerance. This is outside the registered half-pixel grammar; it is not evidence that the unchanged finite campaign fails.

A separate finite mini-investigation records zoom1/2/4/8/16/32/64/128 and nearby font sizes for both descriptor alias and raw physical face. Firefox's reported `canvas.font` has size quantization (requested17.142857… reads17.1563px; requested1097.142857… reads1098px). The alias's64x-normalized ascent equals its original-size ascent9.416748046875px, while raw64xnormalizes to9.348000081380208px. Increasing measurement size alone does not establish the ideal outline number here. At128, large-size behavior differs further, so that is not evidence for simply measuring larger. Root cause remains unresolved; neither tolerance nor sizing algorithm was changed.

Parent recorded this as R10 and retained the fractional witness as bounded corroboration/open work. The final oracle claim must remain finite in its current half-pixel domain; do not infer arbitrary fractional/browser precision, literal paint or full integration closure.

## Evidence and checklist delta

Raw executable/observations: `review-receiving-browser-followup.cjs`, `review-receiving-browser-followup.json`, `review-receiving-browser-firefox-fraction.cjs`, `review-receiving-browser-firefox-fraction.json`.

This follow-up resolves the previous P2 defect under ORC-002/004/005. The generated native/quote/backslash alias dimension and required states strengthen ORC-004/015. Actual receiver execution and node identity instrumentation supply ORC-005 receiving evidence for both element paths. R10 remains an explicit ORC-001/011/014 limit, not a dismissed survivor or a loosened comparison. Other checklist dispositions in `review-receiving-browser.md` remain scoped as before. No new full source-mutant, native-input paint, adapter wiring or all-font/all-size closure claim is made.

The parent is running final registered campaigns separately. This report does not substitute these bounded independent probes for those campaigns. No shared production, oracle, docs, study or asset file was edited by this reviewer.
