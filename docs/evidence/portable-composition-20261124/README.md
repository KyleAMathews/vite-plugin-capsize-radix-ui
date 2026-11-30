# Portable composition: retained counterexamples

The source-metric table-pseudo candidate that passes isolated leaves fails a
larger supported inline role. A real Radix `Text size="8"`, using actual SSR
markup and the library's generated size request, shifts the paragraph's first
baseline by about30–32px. Child size and authored line height remain correct.
This identifies a composition defect in the candidate; production did not
change and no registered production-oracle RED is claimed.

The [composition note](portable-composition-probe.md),
[raw observations](portable-composition-receipt.json) and
[independent review](review-portable-composition.md) preserve the exact witness.
The review reparses source metrics, verifies source/result hashes and recomputes
390checks. There are three supported candidate placement failures per engine,
one for each exact face. Chrome158and WebKit26.5provide current native-trim
comparisons; Firefox153has no native-trim reference and is judged only against
independent authored arithmetic. This is controlled real markup plus generated
rules, not the full Radix stylesheet/provider/demo.

Raw CSS overrides and an exported helper on an inline host are separate adjacent
cases. List descendant border-box differences alone do not violate the tested
reference-baseline/exterior laws. A flat raw diagnostic also flags WebKit's
four-line height residual; it remains within the existing per-line rounding
allowance. None of these distinctions changes a tolerance or hides a receipt.

A [separate two-wrapper experiment](portable-baseline-wrapper-probe.md) tests
browser baseline alignment without a per-font baseline formula. It places the
first baseline correctly, including the larger inline role and normal wrapping,
but computes a one-line outer height even for multiline content. It therefore
fails bottom reservation. Its [independent review](review-portable-baseline-wrapper.md)
confirms the failure. The wrapper CSS holds known Inter role values fixed rather
than repeating the generated-request handoff. It is neither an adopted API nor
a complete solution.

Source investigation then produced two explicit variants. The
[two-row form](baseline-export-research.md) passes the four Chrome/WebKit samples
but still fails Firefox's multiline bottom reserve. Reversing which wrapper
anchors which end, as predicted from the Gecko source path, produces a
[positive v3 receiver](portable-baseline-wrapper-v3.md): all four cases pass
both endpoints in Chrome158,Firefox153and WebKit26.5. The
[independent v3 review](review-baseline-wrapper-v3.md) verifies those12candidate
rows and preservation of all prior counterexamples. This is a small positive
representation result; mandatory markup, negative-margin bounds, full semantics,
floor/OS receiving and production integration remain unresolved.

The unchanged v3form also passes a [DPR2 follow-up](portable-baseline-wrapper-v3-dpr2-edges.md)
at reference sizes9/72px, tight/loose explicit leading,128explicit lines,
the larger native inline and soft wrapping. All15candidate cases across the
three engines pass both0.05px endpoints, with zero sensor effects. The
[independent review](review-baseline-wrapper-v3-dpr2.md) checks exact unchanged
CSS and22preserved inputs. A roughly2970px text box passing shows that total
content height exceeding1000px is not itself the negative-margin limit; it
does not establish an unlimited inset bound.

The next representation must preserve both ends of the formatted text, including
supported mixed inline roles, before a production change. Failure of these two
earlier forms does not prove that a portable CSS solution is impossible. These
experiments introduce no mandatory wrapper, font modification, scope change,
font-size/leading/profile change, browser-floor change or CSS byte saving.

Original probe sources, final raw observations and notes are alongside this
record. Historical revisions, review data and five selected production-source
snapshots are in [source/](source/) or gzip archives. Source snapshots bind the
reviewed files, not every transitive dependency or browser framework. Scripts
retain historical local paths and are not relocatable runners. The
[manifest](manifest.json) identifies stored and decompressed bytes. Root typography
source and all63frozen study files remained unchanged during this research.
The source-analysis notes also cite vendor snapshots retained under the original
task directory; their public primary-source URLs are preserved in the notes.
