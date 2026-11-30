# Reusable font measurement boundary

The approved pipeline measures font resources and shaped samples, keeps their
identity and coverage visible, and feeds profile and leading diagnostics without
changing authored settings. A measurement scope is individual scalars plus
explicit sequences. It is not every possible sequence over those scalars.
Missing evidence returns an unverified envelope; it does not prevent CSS output.

The new boundary has three adopted obligations: union the measured ink in cap
units, retain identity/scope/missing evidence with honest completeness, and
return structured data for valid provider input. Its oracle was written before
the new production module. This is a new feature, not a repair of an existing
implementation, so no defect RED is claimed. The existing geometry, profile,
theme and leading laws are unchanged.

No design-grammar trigger fired: this is a new pure input-to-interval model,
with three laws, each with a distinct wrong answer and witness. It does not
change an existing model. The generated-mutant run left zero gaps, so no
post-run trigger fired either.

| Part                    | Job and distinguishing witness                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Measurement identity    | Keep source/instance/style/context attached; replacing it with another resource changes the observed result.        |
| Positive capital height | Convert provider units to shared geometry; the same 150-unit ascent at cap 100 versus 200 differs.                  |
| Ordered samples         | State the finite scope, including repeats and astral scalars; losing a later sample changes scope and may lose ink. |
| Successful bounds       | Union all measured ink, including extrema from different samples; a tall A and deep g both contribute.              |
| Missing samples         | Retain partial data without certification; missing a combining sequence keeps known false.                          |
| Empty request           | No measurements cannot establish completeness; zero extents remain unverified.                                      |

The independent model selects the outer endpoints of baseline intervals.
Production reduces extents as providers return them. A relational-only model
(permutations and scale changes) was considered but would also accept a
consistently exaggerated envelope; the direct interval model predicts the
actual promised geometry. Native extraction, browser measurement and the
core union are separate parts, so one provider cannot silently certify another.

The native adapter shapes samples with the installed fontkit 2.0.4 parser and
records resource SHA-256, face, static instance, style, absence of synthesis
and parser context. The browser hashes the bytes it loads, measures synthesized
styles itself, and records requested style, synthesis, browser, size, DPR,
kerning and direction. There is no evidence-reuse matching resolver yet:
identity is retained rather than stripped, and callers must use the measured
context. Exact matching and a persistent cache remain a subsequent boundary.

The scopes are explicit data: the 177 printable Latin scalars shared by the
demo files plus four specimens; 190 printable ASCII/Latin-1 scalars excluding
soft hyphen plus those specimens; and a separate combining-stress scope.
The native scan also measures every mapped scalar in each file, 16,961 total.
Unsupported samples and Newsreader shaping exceptions remain visible. A cmap
does not establish shaping success for an arbitrary sequence.

Generated histories use cap heights 1..4096, integral signed provider extents
-8192..8192, up to 12 samples of up to 12 Unicode scalars, and JavaScript string
identities. Construction requires empty, partial, all-missing, independent
extrema, zero ink, duplicate and astral cases in both fixed/random campaigns.
Negative/zero cap heights and nonfinite provider bounds are excluded premises.
No law narrows an existing grammar or requires a new sizing policy.

The browser audit supplies actual provider measurements for all 39 demo
families and four requested styles at 16/48px and DPR1/2. Native and browser
values are kept separate: Fraunces Bold's plus sign differs by about 9.81px in
the lower bound at a 48px reference size. Native outlines therefore are not
treated as interchangeable with a browser measurement. All measured common
scopes fit the illustrative regular browser profile in this run; that result
does not establish every Unicode combination, size or renderer.
