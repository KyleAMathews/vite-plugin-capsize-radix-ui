# Font source compiler — approved boundary, first slice

Kyle approved the four proposed build-time laws in chat on2026-11-23. No runtime
registry, fetching, font metric rewriting, sizing-algorithm or theme-option change.
The build helper compiles one exact static face at a time; aggregate theme wiring
is the next slice. Public entry shape can be refined after this receiving proof.

Preservation: named laws at descriptor return and loaded actual-browser receiver.
The original bytes are embedded unchanged. Their SHA256 must equal both requested
resource and exact measurement resource. A CSS `size-adjust` descriptor applies
(1118/2048)/(raw measured xHeight/unitsPerEm) once. Consumers of the alias set
font-size-adjust:none; nominal em/line-height/reference layout stay authored.
Missing bytes, mismatched identity/instance or invalid scale remains structured
unverified; it cannot silently emit a guessed face. Existing CSS-only APIs stay
available. A compiled artifact is not a claim of loaded paint safety.

Parts: request(family/weight/style/resource), bytes(exact immutable source),
measurement(exact static non-synthetic face plus outline anchors), descriptors
(display, unicode-range and vertical metric overrides), result(alias/CSS/scale
and provenance or reason). No mutable lifecycle state. Alias derives from exact
resource/face/factor/descriptors, never theme spacing/line height/profile/size.
Canonical order makes input object order irrelevant. The emitter encodes bytes
and CSS tokens; it does not fetch URLs or install faces in a live document.

Four approved laws remain unchanged. Descriptor preservation/once-only scale,
identity/determinism and evidence visibility use an independent parser/model;
geometry uses real loaded font resources and a separate independently scaled
outline/control reference. URL-only delivery and variable/collection/synthetic
instances remain unverified by this initial static-source helper, with explicit
reason; they are not silently reinterpreted as a static measured face.

Design grammar:4laws, stateless model; no existing model is simplified. No
trigger from >5laws/no-new-case/branches-per-law fired. Identity is a tuple,
not mutable registration state. Considered per-face vs aggregate family emitter:
per-face produces an isolated alias with exact identity and supports bounded
receiving now; aggregate family fallback/weight ownership must be composed in
an additional oracle rather than silently replacing theme families in this slice.

Generated faults: absent bytes, wrong resource, wrong measured family/weight/
style/resource/synthesis, duplicate/no evidence, nonfinite/nonpositive/overflowing
metrics, unsupported instance. Required constructors cover each and healthy
fractional scale and descriptor-bearing source. Inputs use raw static bytes or
controlled byte strings; only real-resource receiving establishes browser loading.

## First gap check and design-grammar trigger

First run3abf3d5f6fdc:234baseline checks;140automatic faults,96law kills,
28runtime/checker crashes and44gaps. Three-or-more-gaps trigger fired before
adding histories. No result was treated as closure. Parts still stateless:
request/source/evidence/descriptor/artifact. Missing distinctions are optional
vs supplied descriptors, valid inclusive numeric boundaries, invalid range
components, full returned requested/provenance identity and return/error shape.
They belong in generated histories/observations, not new policy branches.

Preserve four approved laws/checkpoints. Strengthen fixture controls so an
invalid source weight has matching invalid evidence, exposing source validation
instead of another guard masking it. Add optional descriptor presence axes and
explicit inclusive endpoint/range cases; all existing histories/budgets remain.
Observe thrown compilation faults at the existing checkpoint. Check malformed
or absent result fields explicitly, rather than letting the checker crash or
letting arithmetic NaN silently pass. Add family-change alias relation; dropping
family from identity currently changes output without a judged consequence.

Adjacent forms: explicit per-field validity model vs authored-fault fixture
model. The latter isolates one causal fault and keeps expected ready/evidence
status independent of production. Descriptor parser remains second formulation.
No additional product law or arbitrary CSS setting is introduced. Supported
instance/descriptor restrictions remain visible, no domain is narrowed.

## Independent review strengthening and freedom repair

Exact effective descriptors need independent range starts/list lengths and
independent metric values/presence, not a coupled specimen. Alias checks should
accept any consistent valid quoted family, and incompatible descriptor witnesses
must actually change effective values (omitted font-display has initial auto).
These changes preserve the approved laws; they correct enforcement and an
opaque-representation overconstraint. Removing the regex is a separate freedom
repair backed by the reviewer's consistently renamed legal artifact witness.
A full percentage token is the unit of the size-adjust observation; parseFloat
alone judges only a prefix. Add lexical wrong-answer controls before repair.

Alias tuple original family metadata is not needed to distinguish incompatible
font sources: exact bytes, requested style/weight, correction and source
descriptors already determine the generated face. Family labels may differ for
the same compatible bytes/descriptor artifact; original family is still preserved
in provenance. Hashing that label is an unnecessary semantic dependency; remove
it after the enforcement oracle stops requiring incompatible identity for a
compatible rename. This changes only opaque deterministic alias choices, under
same approved identity law; no CSS/layout policy changes.

## Receiving review repair

The loaded geometry law and checkpoints are unchanged. Missing trace containers,
zero/negative paired actual measurements and remounted-only warm histories were
enforcement gaps, recorded before edits. Registered checker-red f7585b821f79
has7failed checks including missing containers and accepted zero/negative
calibrations; its mutation is blocked, not killed. Guards now distinguish
complete finite positive advances/x extent from permitted zero or signed descent.
The actual-size and ideal observations stay separate; tolerances stay fixed.

Retained elements versus replacement elements is an independent generated
receiving axis, required for each family/weight, while both keep all A/B/A
observations. Compatible alias renaming is an allowed representation; generated
native/quoted/backslash aliases exercise every CSS-string consumer without
requiring the production emitter to adopt any of those spellings. Correct
single-face loading is recorded via one returned loaded face and exact escaped
load/check requests in a fresh two-face page, rather than destructive quote
stripping of a CSS serialization. No runtime font registry is added.

Design grammar check: four adopted laws; one loaded-geometry model branch for
cold/warm schedules. The actual pure model is unchanged. Extra complexity is
in history axes, receiver paths and complete observations. Each added part has
a witness: missing vector, paired zero signals, retained-element style update,
and quote-bearing compatible alias. No existing history, budget, observation,
tolerance or product law was removed. No new design-grammar approval trigger
from model simplification or extra laws fired. Actual DOM border protection
is not inferred from invariant reference geometry; its existing oracle stays
separate. The initial finite half-pixel receiving domain remains explicit.
