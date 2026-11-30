# Independent code cascade history/driver review

November 23,2026. Read-only review of the native body-adjustment/code boundary.
No production, oracle, docs or study files edited. Oracle-review skill reloaded;
checklist v1 and glossary retained from this same review session. Current hashes
are in review-history-hashes.json. Scratch receiving probes use actual native
Radix SSR, generated Typography CSS, exact loaded fonts and Chromium/macOS.
They are semantic probes, not registered oracle campaigns or mutation kills.

## Authority and independent prediction

Adopted authority: Kyle Mathews (KyleAMathews),2026-11-21 code role decisions,
plus docs/typography-engine.md: a pre starts block typography, including native
components rendering pre; block physical size and line height win over nested
native roles, explicit weight/slant remain available, code wrappers do not resize
blocks. Inline native requests precede one code substitution, and code uses92%
of source lowercase geometry. No new typography law is needed.

For a9px reference Source Code Pro400 block, physical em is10.109230324074074px
from exact x outlines. Requesting a native light face preserves that physical
em and block leading while using the light face's natural advance; it must not
apply Inter/body cap normalization again. The independent block model does
exactly this: physical block size from requested block/reference input and code
outline; requested native face determines the x advance. It does not import
fontNormalizationRules or reproduce its selector branches. Check compares
actual shaped advances/family/weight/slant and successive line-marker spacing
at every retained theme/update phase. This is stronger product evidence than
asserting the literal CSS font-size or requiring font-size-adjust:none: another
valid implementation could use a different CSS representation of the same
physical typography.

## Confirmed finding C-H1: weighted native pre root is still body normalized

Current repair excludes pre descendants with :where(:not(pre *)), but pre
itself matches that selector. Smallest legal native root witness:

<R.Text size="7" weight="light" asChild>
  <pre><code>x</code></pre>
</R.Text>

R.Heading asChild pre has the same problem. Actual current receiving probe:
weighted Text and Heading roots both retain physical CSS font-size10.1092px
but receive body font-size-adjust:cap-height0.727539. After subtracting native
letter spacing, shaped x advance is6.6851942px. A weighted native Text descendant
inside pre has adjust:none and advance6.0601942px. The expected outline advance
is about6.06554px, within ordinary subpixel rounding of the descendant.

Evidence: review-weighted-pre.cjs/.css/.json and the more precise
review-code-boundaries.cjs/.css/.json. These scripts record actual SSR markup,
not hand-authored native classes. Source bytes were bundled read-only to scratch.

Why current oracle misses it: native weighted block cases put Text/Heading
inside pre; native pre-root cases use Code or unweighted Text. No grammar axis
merges a native weighted Text/Heading role with the block root. Repair the
history/fixture root-form dimension, retain unchanged-production RED, then
exclude both block roots and descendants from the body-only normalizer while
keeping code native-weight selection. Do not reduce the physical em to nominal9.

## Confirmed finding C-H2: same-element weighted inline code merger is missed

A managed native role can render code itself through asChild:

<R.Text size="7" weight="light" asChild><code>x</code></R.Text>

Current receiving has physical font-size25.1113px plus body cap adjustment;
corrected x advance16.61021px. The equivalent native weighted Text wrapper around
code has the same physical font-size25.1113px, adjustment:none, and corrected
advance15.070625px. This breaks the existing once-only inline substitution law.
No pre is involved, so merely extending the block exclusion to pre self is not
enough to close the shared source/code boundary.

Evidence: review-code-boundaries.cjs/.css/.json. The natural native Text root
and nested wrapper are actual SSR output; code font, native weight, reference
size and source role match. Letter spacing is separately recorded/subtracted.

Repair: generalize inline grammar to same-element native/code mergers across
managed native source sizes/weights and code-family elements, with existing
independent physical model. The body-font normalizer must recognize that a
code-owned element no longer consumes body font adjustment. Surrounding body
wrappers still need their own face normalization; code-native weight rules
still need to select the requested code face.

## Confirmed finding C-H3: native strong on code root also double normalizes

The same missing root-merger axis affects emphasis:

<R.Strong asChild><code>x</code></R.Strong>

Actual code root has physical font-size12.1506px PLUS cap-height0.727539 and
x advance8.046875px. Ordinary R.Strong wrapping code has the same physical
font-size12.1506px, adjustment:none and advance7.296875px. Existing fixture
varies emphasis around/inside code and nested order extensively, but never
puts native emphasis on the code element itself.

Evidence: review-emphasis-boundaries.cjs/.css/.json. R.Em asChild code was also
probed as a neighbor; it did not show the same second adjustment in this bounded
probe with missing italic anchors. This is not broad italic correctness evidence.

Repair: include native emphasis/code mergers in the role-merger grammar and
source-vs-code normalization boundary. Keep bold/slant available and preserve
code size. No claim is made about every native asChild component or arbitrary
class styling from these bounded witnesses.

## Existing campaign and checklist assessment

Frozen plan reuses an adopted law, independent physical model and unchanged
histories; scope-20261123/code-old2 retained actual old-emitter RED. The original
weighted-descendant defect has a retained authored selector mutant. However a
GREEN of unchanged existing histories cannot close C-H1/2/3, because those legal
forms are absent. This is an enforcement grammar gap, not a new design policy.
The original root witnesses were sent before requesting any source repair.

ORC-001/002/003: authority, prose, independent arithmetic and public observations
are identifiable. ORC-004/013: legal native root/code mergers missing; add an axis
rather than a single pinned fixture. ORC-005: actual styles/native components
and loaded font outlines; all phase snapshots reach checks. ORC-006: existing
calibration/original mutant present; new bug-class witnesses need registered RED
and retained fault replays. ORC-007: fixed/random campaigns share25runs and seed
20261121; no reduction was observed. ORC-008/009: no model state/concept change;
source role and code substitution are clear. ORC-010: driver removes pageerror
listener, final host/session cleanup exists; receiving errors become data. This
slice does not change its lifecycle, and no new cleanup-failure claim is made.
ORC-011: native-root vs native-wrapper comparison independently corroborates
physical-model predictions. ORC-012: final versioned evidence needs expanded
before/after and mutation results; scratch report is not that closure record.
ORC-014: actual native SSR/CSS/browser supplies controlled premise; no cross-OS,
font loading or all-glyph paint certification. ORC-015: weights/fonts/updates
reach declared states; new root forms currently have no required reach.
ORC-016: oracle file contains registered laws/calibrations, no ordinary tests.

Verdict: descendant-only repair is not complete under the existing managed
native block/inline contract. C-H1/2/3 are confirmed current production defects.
No competing long campaign was started; external receiving probes do not count
as registered kills. Full existing block-green results were still in progress
when this initial report was written. No sizing-study/anchor changes requested.
