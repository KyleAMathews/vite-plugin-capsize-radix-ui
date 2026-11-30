# Candidate font-source normalization boundary

Research/proposal only. This does not adopt a public asset API, a new apparent-size algorithm, a glyph-protection mechanism, or an oracle law.

The immediate issue is a browser rendering representation: the current measured lowercase target is correct for cold faces, while CSS font-size-adjust can produce an order-dependent wrong scale in Chrome. FontFace size-adjust avoids the demonstrated history, preserving nominal CSS em. This descriptor scales existing source glyphs/metrics; it does not edit the file or independently solve native-editor clipping. Protective vertical metric generation remains a different operation.

The strongest current next step is to supply exact source provenance to an internal face compiler, retaining the user's existing theme settings. The source compiler can later serve both normalization and protected metrics without collapsing those behaviors into one promise.

Design grammar triggers: ownership/lifecycle, and combining source identity, measurement, font selection and CSS geometry. This is a reduced proposal, not an implemented model. Preservation relation: the existing normalization target, authored reference size/line height, semantic spacing, explicit styles and code-role ownership at the same loaded-native checkpoints. No new visual-size calibration, tolerance or automatic line-height increase.

## Three parts and their jobs

1. Reference request: authored role size and line height. Necessary witness: Inter16 versus Source Serif16 has different physical font em but must keep the same authored rhythm/reference geometry. Removing it permits naïve physical-size/em drift.
2. Exact source instance: resource identity, source descriptors, exact weight/style/variation and measurement identity. Necessary witness: Source Serif400 versus700 or absent500; one family's factor cannot establish every requested face. Removing it permits false verification and accidental synthetic-face claims.
3. Normalized face registration: derived stable family/source descriptor plus factor, load status and cleanup ownership. Necessary witness: repeated same-source A/B/A and stale completion after replacing a source. Removing it permits double normalization, stale identity or a leaked registration. Source bytes/outline data stay inputs, not mutable study artifacts.

Factor and diagnostic results are derived; they do not need independent mutable state. Theme spacing/profile never becomes part of source identity unless it actually changes generated descriptors. Loading is not equated with verified glyph coverage. Reference metric overrides, unicode-range and browser synthesis must be included where they affect face selection.

## Candidate public shape, for review

Keep font settings on the Typography theme. Put asset information in the existing environment/build integration, alongside exact measurements. A static source descriptor would reference a resource identity and URL/bytes plus original face descriptors; it should not ask the theme author to know a physical CSS font size or adjustment ratio. Existing source hashes alone cannot emit a usable FontFace source.

No final property names are chosen. Missing assets keep the existing CSS normalization path, with actual-size/native evidence explicitly unverified where its premise is absent. An alternative is to require supplied assets for all normalized output; that would narrow the existing CSS-only usage, so it needs an explicit product decision.

## Potential laws — not adopted

- For every supplied exact measured face, after its normalized source is ready, selected glyphs and advances use the requested visual scale once while preserving source outlines/shaping/provenance and explicit weight/slant. The mechanism may differ; this does not adopt a different apparent-size target. Existing scaling law is authority for the target; asset identity and source representation are added proposals.
- For every normalized role, nominal CSS em, authored line height, semantic rhythm and native frame/reference placement retain their authored relationships. Existing user decisions authorize these relationships; source-descriptor receiving needs proof before adoption.
- For every font registration/replacement history, published face identity corresponds to the selected exact source/instance/adjustment, and obsolete asynchronous work cannot publish a replacement or release another owner's registration. This is a new lifecycle guarantee requiring approval.
- For every requested face lacking source or exact instance evidence, diagnostics preserve what is missing and do not assert verified normalization/paint. Whether CSS fallback remains usable is a new explicit boundary decision; it must not be invented by the implementation.

These four sentences predict unseen cases: two sources with the same family label cannot share evidence; a bold-italic instance can require a different adjustment; updating leading alone cannot duplicate/load a source; two independent themes may share immutable source data without sharing mutable ownership; a failed late face cannot become verified because a synthetic neighbor renders.

## Forms that retain the intended relationships

- Build-time @font-face compiler: needs explicit source descriptors, emits stable CSS aliases and a manifest. No browser registration lifecycle in the core. Strong CSS/framework compatibility; host owns network/font loading. Variable instances and unicode subsets need precise input rules.
- Runtime FontFace registry: can consume bytes and report readiness directly. Adds async ownership, SSR/hydration and cleanup work; cannot silently replace inaccessible external stylesheet sources.
- Physical-size CSS compiler: needs no source URLs, but must carry reference size independently through every em/line/space/control/code helper. The naïve form already changes nominal em/leading. This is a broader internal refactor, with re-auditing all host relationships.

No equivalence is claimed. Build-time and runtime forms differ at readiness/publication checkpoints. Direct physical sizing preserves fewer current CSS-em observations unless the reference abstraction is propagated everywhere. The developer should decide the source-delivery boundary before implementation.

## Oracle-first implementation sequence after boundary review

1. Extend the existing scale/control oracle with warm-size order and original-size inherited glyph advances, exact resource/style provenance, cold neighbors and size updates. Retain Source Serif registered RED. Keep ideal64x evidence distinct, not a replacement.
2. Add source-to-descriptor laws with generated source/face identity, descriptor composition, missing evidence and actual source bytes; compare source preservation through a different formulation. Reject wrong face, missing/duplicated factor, descriptor loss and false ready evidence.
3. Implement the chosen face compiler/registry; run the original extended scale/native geometry laws without changing the target/tolerances. Code roles must keep their independent normalization and block sizing.
4. Add held-request success/failure/replacement receiving for the chosen ownership boundary, then explicit italic/bold/variable-instance coverage and existing profile/trim/em/native-input checks. Confirm literal paint separately with a sound complete reference.
5. Run independent oracle-review agents and repair confirmed gaps before shipping. Local scratch sweeps are research, not registered mutant kills or cross-OS certification.
