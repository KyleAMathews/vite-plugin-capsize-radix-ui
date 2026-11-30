# Font-source compiler oracle review

2026-11-23. Independent review by `/root/review_history_ownership`. Installed oracle-review skill, glossary and checklist v1 read fresh in full. Scope: initial static per-face `compileFontSource` descriptor helper and `font-source-build.oracle.test.ts`; no shared edits, browsers, aggregate integration or study work. Controlled probes use real transpiled production helper plus captured actual grammar/model/driver/check; they are not registered campaigns or registered mutation kills.

Reviewed SHA256 identities:

- Source `dfae5865b3ed2ea3c9871ef7860b8c1373ef06d1e3c80b4b5cbbe5360e71e87d`.
- Oracle `3e473e33f0697601907717e1a05feca1a7a6b7c593cce3d87a1919ceee6378a6`.

Snapshots are in `review-oracle-source-snapshot/`; complete identity/evidence hashes are in `review-oracle-hashes.json`. Findings refer to that snapshot, even if the parent changes shared files during follow-up.

## Verdict

The static boundary is a sound division: it preserves supplied bytes, applies the existing measured factor in one source descriptor, disables further CSS adjustment, and returns structured unverified results when the exact static premise is absent. It makes no loaded-font geometry, paint, family-aggregate or theme-integration claim yet. The independent source/byte check and authored fault model are useful; structured throws/returns are now judged rather than producing checker crashes.

The oracle is **not ready for a complete static-boundary enforcement claim**. Four confirmed issues remain: malformed `size-adjust` CSS is accepted; supported descriptors have missing grammar dimensions; one alias metamorphic call overconstrains a compatible default; relevant metric-descriptor alias collisions are not judged. No incorrect output from the unchanged helper was observed in these probes. These are oracle/checker/model issues, requiring registered distinguishing follow-up before closure.

## Authority and independent observation

Authority is Kyle Mathews (GitHub KyleAMathews),2026-11-23, approving the four laws in `outputs/font-source-normalization-proposal.md`: exact source/face and once-only normalization; loaded geometry without layout changes; deterministic compatible identity; visible missing evidence. `work/font-source-compiler-20261123/design.md` separates this first static helper from upcoming real-browser geometry and aggregate consumers. Its finite static/normal-or-italic/WOFF2 scope is explicit. The existing CSS-only path and sizing formula are preserved.

Independent prediction: for source bytes `[1,2,3]`, static Face400 normal, exact SHA256-linked evidence with xHeight997/units2048, the current Inter target1118/2048 requires source scale `1118/997`. Emitted source payload must decode to the same3bytes (`AQID`), one `size-adjust` percentage must apply that scale, CSS must retain font-weight400/style normal, and the usage packet must specify `fontSizeAdjust:'none'`. A missing byte array must produce unverified/no CSS with the original requested identity. These predictions do not call the product's normalizer or emitter.

Actual observation path: authored history → `input(h)` asset/evidence → real `compileFontSource` calls → data at `compiled` → pure authored-fault/metric model plus PostCSS parse/byte decode and metamorphic checks. Inputs are cloned before calls and compared afterward. All supported/invalid outcome judgment is in `check`; driver exceptions are recorded as error data, and the check rejects them through the law.

## F-O1 — Size-adjust syntax is not validated

**Claim/authority:** exact-source law promises one usable CSS source-scale correction, not merely a number somewhere at the beginning of a descriptor token. The approved once-only normalization law requires a valid `size-adjust` percentage.

**Smallest run witness:** take the actual healthy descriptor-bearing result, retain scale/provenance/bytes and all other descriptors, then change only `size-adjust` from its correct percentage to each of: the same unitless number, a px value, or a number followed by `garbage%`. All3 corrupted results pass the current exact-source checker.

**Why:** PostCSS parses declaration structure, not descriptor value validity. `parseFloat(d['size-adjust'])/100` accepts these invalid tokens, so the numerical relation still passes while a browser would discard the descriptor.

**Repair:** independently validate the complete CSS percentage token before numerical comparison (including finite positive value); keep the once-only relation. Add a named malformed-token calibration and a registered emitted-token fault witness. Keep exponent/fraction forms valid where CSS allows them; do not enforce only the current emitter's textual spelling.

Evidence: `review-oracle-probe.{cjs,json}`. This is a direct checker wrong-answer witness; no registered kill is claimed.

## F-O2 — Descriptor grammar cannot reconstruct supported inputs

**Claim/authority:** exact-source law promises preservation of supported source descriptors. `FontSourceDescriptors` supports a list of arbitrary valid Unicode ranges and independent optional ascent/descent/line-gap overrides; the current generator emits only one range beginning at0 and all three overrides together as `[v,v/2,0]`.

**Confirmed Unicode witness:** a scratch real-helper change forcing every emitted range start to0 passes all3 actual laws on137 histories each (37 constructions+100generated, seed20261123). Public input ranges `[U+100-1FF,U+300-36F]` then emit `U+0-1FF,U+0-36F`, contradicting preservation. The unchanged helper emits the requested positive starts correctly. The current oracle cannot generate that history and its model always expects `U+0-...`.

**Confirmed metric witness:** a refined scratch helper retains omission semantics but changes any supplied `lineGapOverride` to0. It passes the same3×137 law/history checks, while a public descriptor set `{ascentOverride:92,descentOverride:31,lineGapOverride:17}` emits wrong0% line gap. A first blunt always0 challenge also introduced a descriptor when omitted and was correctly rejected; that nearby rejection does not close the refined preservation hole.

**Repair:** generate structured range lists with independently varied valid starts/ends (including singleton/positive/max/multiple ranges), and independent optional metric-override values. Derive expected descriptor values from those input structures, not a fixed tuple. Require constructions for positive line gap and partial descriptor presence. Run registered faults for forced start0 and forced supplied gap0 before claiming preservation closure. The existing finite boundaries and fault histories remain; no Cartesian product is required.

Additional unsupported grammar distinctions noted, without claiming a current product defect: explicit identity adjustment `sizeAdjust:1` is accepted by the helper but never generated; only variable is generated for the unsupported-instance fault, despite the collection branch being promised too; healthy weights are integers although the typed numeric helper accepts fractional weights in1..1000. Public probes confirm unity adjustment is ready, nearby1±epsilon/zero/NaN/Infinity remain unverified, and variable/collection both remain unverified. Include these supported/nearby cases or state the narrower descriptor test domain accurately. Do not shrink product support to make the current grammar sufficient.

Evidence: `review-oracle-probe`, `review-metric-grammar-probe` scripts/results. Scratch wrong implementations are controlled probes, not official campaign results or registered kills.

## F-O3 — Descriptor metamorphic call sometimes changes only explicit default spelling

**Claim/authority:** stable identity law forbids incompatible reuse. It does not require a new alias for two equivalent effective descriptor sets. CSS font-display's initial value is auto.

**Smallest legal run witness:** healthy history with `descriptors:false` and `display:'swap'` is accepted by the actual arbitrary. Driver's changedDescriptor call adds explicit `font-display:auto` to the originally omitted descriptor. Both have effective auto behavior. A compatible alternate compiler that canonicalizes omitted/explicit auto to one alias is rejected by the current stable-identity checker as `incompatible source reused alias`.

**Why:** the driver chooses its changed value from `h.display`, including when that history field was not emitted. The check then assumes the resulting artifact must be incompatible.

**Repair:** choose the changed display from the actual input's effective value, e.g. `(descriptors?.display ?? 'auto')`, then toggle auto↔swap. This guarantees a relevant change and preserves the approved law's freedom to share compatible identity. The controlled alternative is a law-freedom witness, not a deliberately wrong product mutant; it must not be forced to fail by adding an implementation-specific identity rule.

Evidence: `review-alias-freedom-probe.{cjs,json}`. Legal-history acceptance, same alias and rejection route are recorded. No browser-loading equivalence claim beyond the defined initial descriptor value is needed.

## F-O4 — Alias sensitivity covers only one source descriptor

**Claim/authority:** source/face/factor/effective descriptors determine stable identity; incompatible relevant descriptor changes cannot reuse identity. Preserving each emitted descriptor value is a separate obligation from including that value in alias identity.

**Run witness:** a scratch helper omits only `*-override` declarations from its alias hash, while emitting every CSS descriptor correctly. All3 actual laws pass137 histories each. Public calls differing only in ascentOverride92 vs105 then return the same alias and same face weight/style but incompatible ascent CSS. This can cause one emitted face rule to replace the intended geometry of the other.

**Why:** the only changedDescriptor metamorphic call changes display. The model checks metric values inside each artifact but never relates artifacts that differ in one of those values. The same absence applies to Unicode-range alias sensitivity.

**Repair:** metamorphic calls should vary each relevant supported descriptor independently, as well as source/factor/family. Reuse one general identity relation and ensure the altered effective descriptor differs. Include metric overrides and Unicode ranges, and check face weight/style identity where the isolated-face contract relies on them. Add registered authored faults omitting each relevant descriptor contribution from identity; preserve the allowed-compatible case from F-O3.

Evidence: `review-identity-coverage-probe.{cjs,json}`. This is a direct driver/check challenge, not a registered gap-check kill or survival classification.

## Evidence retained and remaining limits

- First registered run `3abf3d5f6fdc`:234 baseline checks pass;140 automatic faults,96 law kills,28 runtime/checker crashes,44 gaps. The parent's design note records the3+-gap design-grammar trigger before further history expansion. These failures are retained rather than relabeled as kills.
- Second registered run `5e0c0af1fa09`:351 baseline checks pass;140/140 automatic faults rejected through laws,0 production crashes,0 gaps. This is valid evidence for that automatic inventory, not proof against the controlled counterexamples above.
- All37 current constructions satisfy their declared reach under the actual reach predicate in the direct probe. Source descriptor/fractional/weight/Unicode/evidence branches are reconstructed; no budget or seed was removed.
-12 direct thrown/undefined-return controls (3laws×healthy/absent-bytes×2wrong providers) and4 unverified-result missing-field controls all reject through the intended law without checker exceptions. This supports the structured-return repair, within the typed input boundary.
- Source hash is independently checked against actual bytes; output base64 is independently decoded; provenance is compared to full requested identity; inputs remain unchanged. Existing nonidentity source adjustment is explicitly unverified. No runtime registration, fetching, font byte rewrite or sizing-formula change was introduced.

The initial helper trusts the supplied static/WOFF2/exact-measurement premise; controlled nonempty bytes do not prove a valid font, loaded instance, shaping, paint or actual visual geometry. The approved second law's real-provider checkpoint and aggregate/theme/code-role once-only consumers are upcoming and remain unresolved. They cannot be inferred from descriptor output or this review. The current oracle limits communicate the main separation; before shipping, actual receiving must link the compiled artifact to exact source loading and native/reference geometry.

## Checklist v1 disposition

| Requirement | Outcome |
|---|---|
| ORC-001 | Approved four-law authority and source proposal are traceable. Three static laws are implemented; actual loaded geometry is explicitly upcoming. No new policy approval is inferred from current output. |
| ORC-002 | Authored fault model, external numeric relation, PostCSS structure and byte decode are independent of emitter helpers. F-O1/F-O2/F-O4 reveal remaining judgment/grammar limitations; F-O3 protects the permitted identity freedom. |
| ORC-003 | Law/limits appear before mechanics; model/driver/check and static boundary are distinguishable. Source comments accurately separate compiled from loaded status. Descriptor parser semantics need F-O1 repair. |
| ORC-004 | Finite inputs/faults and bounds are stated, no new filter or narrowing. F-O2 is a confirmed reconstruction/axis gap for supported descriptors. Empty byte array is currently excluded from healthy bytes but missing-bytes faults cover absent evidence; nonempty controlled bytes do not mean valid fonts. |
| ORC-005 | Actual public compile helper is exercised; returned CSS/provenance/identity are observed at compiled. Throws are data and fail through check. Geometry/paint and aggregate consumer paths are not exercised or claimed here. |
| ORC-006 | Named calibrations and automatic140/140 evidence exist; structured shape controls now reject. F-O1/F-O2/F-O4 provide further wrong designs requiring registered challenges before closure. Automatic green cannot replace them. |
| ORC-007 | Actual property retains runs100, fixed seed20261123, unseeded campaign and framework replay; shared grammar/check used per law. Review sampling lives in scratch scripts, not oracle files or replacement campaigns. |
| ORC-008 | No stateful model/continuations introduced, so stateful-model trigger does not apply. Identity tuple is stateless; optional descriptor fields have distinct observable CSS/identity roles. |
| ORC-009 | Static source/evidence/descriptors/artifact/requested/provenance map directly to helper terms. No hidden lifecycle concept is invented. Effective-vs-explicit descriptor distinction matters in F-O3. |
| ORC-010 | Synchronous helper has no external resources to clean up. Errors are recorded and rejected rather than replacing a check with an exception; framework owns failure-preserving shrinking. First run crash evidence remains separate. |
| ORC-011 | Byte decoding and alias metamorphic relations provide second formulations, but F-O1/F-O2/F-O4 show where they are incomplete. F-O3 is a compatible alternate representation wrongly rejected. |
| ORC-012 | This report records every requirement, exact source/evidence hashes and witnesses. Parent must promote decisive work evidence into a versioned record tied to reviewed code for release/closure. Known counterexamples prevent full static-boundary closure. |
| ORC-013 | Exact weight1/1000, singleton/max Unicode and representability extremes have required histories. Explicit unity-adjustment and independent descriptor boundaries need F-O2 extension. No threshold was relaxed. |
| ORC-014 | Controlled bytes/evidence establish descriptor semantics only. Real exact-font loading/geometry and downstream theme/code ownership are unresolved handoffs, explicitly retained. No universal static-font or paint certification is inferred. |
| ORC-015 |37/37 actual constructions reach in the direct probe; required faults/descriptor/boundary states exist. Unsupported collection/independent descriptor histories should be added with F-O2; random reach cannot replace required premises. |
| ORC-016 | One registered property per law with shared grammar/model/driver/check, no ordinary unit examples. Controlled negative probes remain outside oracle files and are not counted as registered kills. |

No shared production/oracle or study files were edited. Review findings are sent to the parent for evaluation and oracle-first repair; the current helper's browser receiver and aggregate integration remain separate upcoming slices.
