# One resource per face

Authority: Kyle Mathews (KyleAMathews), November29: “we can't load multiple copies
of fonts.” This refines the experimental source compiler. Existing appearance,
leading, profile, composition, native-frame and exact-source guarantees remain.

The old block-artifact oracle prescribed a second binary, private embedded name
and symmetric embedded metrics. Those are representation choices superseded by
the one-resource decision. Replace those checks with one physical resource shared
by ordinary, input and block contexts, with explicit CSS descriptor provenance.
No glyph, advance, shaping, hint, appearance-score or legal-metadata guarantee is
removed. The old zero line-gap assertion in static preparation also prescribed a
representation: the sole font now carries the already-adopted protective internal
leading. Its asymmetric Inter ascent/descent and authored CSS leading stay fixed.

Parts: one immutable prepared file per face; its final measurement; an ordinary
registration; a symmetric block metrics view referencing the same bytes; and an
input binding referencing the ordinary registration/resource with no extra CSS.
Only face identity, metrics context and source evidence distinguish the views.

Adjacent forms considered:
1. One symmetric binary for all roles: existing unwrapped-control/native-trim
   counterexamples require more control changes; no such change is selected.
2. One protective asymmetric binary plus shared-URL CSS block metrics view:
   received blocks on Chrome125/Firefox153 and native WebKit26.5; independent
   native-input paint and fixed-leading button receiving also pass on all three.
3. Original hosted fonts with CSS-only views: retains one URL, but cannot promise
   binary-native protection in engines lacking metric descriptors. Existing
   CSS-only/unverified paint usage remains distinct from the prepared compiler.

Selected internal form is2. The source compiler returns shared view records,
never a second transformed block binary. Input metadata points to the same final
file/family. The demo registers view records at a common resource-keyed URL and
lets actual use load fonts; it must not preload ordinary and block copies.

New oracle: each ready logical slot has exactly one physical returned resource
and byte identity across role views; input reuse needs no new registration;
block descriptor facts survive metadata transport and identify that resource.
Actual cold browser receiving counts unique asset requests as well as bytes,
and keeps current block/control geometry and paint checks unchanged.

Capability limit: Chrome125/Firefox153 receive CSS metric overrides. WebKit26.5
does not support those descriptors and instead receives native trimming of the
same protective primary file. No-native/no-descriptor engines need explicit
unverified geometry and ordinary readable fallback, not another downloaded font.
This remains separate from the existing Firefox126 @scope boundary.

Design-grammar trigger: simplification of the existing multi-artifact model.
Preservation relation is named behavioral laws, plus the new one-resource law.
The original block binary/embedded identity distinction is removed; ordinary
and block rendering-context distinctions remain because their behavior differs.
