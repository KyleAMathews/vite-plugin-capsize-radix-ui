# Candidate handoff to implementation

The approved behavioral laws remain unchanged: reference sizing and authored
leading, independent exterior profiles, Inter-frame composition, exact source
identity, once-only normalization, native control geometry, and structured
unverified evidence. The following is a candidate internal design, not an
implemented API or a new approved law.

1. Retain the ordinary prepared family as the default rendered/reference source.
   Generate a separate private block variant from those exact final bytes. Its
   glyph/advance/shaping/hint/UPM payloads stay fixed; symmetric vertical metrics
   and checksums are the variant. Preserve original → ordinary → block provenance
   and exact measurements/resources. Do not silently relabel ordinary evidence.
2. Extend constructor/build metadata with this block variant, analogous to the
   existing separate protected-input source. A caller still uses authored family
   names. Keep theme settings unchanged; no private aliases in authored themes.
   Missing/conflicting/incomplete variant slots remain unverified and preserve
   ordinary output. Do not infer a real face or download state from its label.
3. Native-capable engines keep ordinary prepared faces and native trim. Only
   verified managed fallback blocks use the symmetric face and the guarded
   margin representation. Inline font contexts on those lines need corresponding
   variants; code/source matching and nested typography scopes remain respected.
   Native editors keep their current protected sources, and unwrapped controls
   retain ordinary reference placement. A global family replacement is unsuitable.
4. Move the extension from CSS postprocessing into the actual scalar/responsive
   producer after first establishing owning RED on current old-engine output.
   Receive p/div/heading and managed prose rules, their nested no-trim resets,
   foreign inline contexts and real native controls. Guard unknown shapes instead
   of claiming them verified. Unsupported older core CSS is still a separate gate.
5. Preserve the retained native-own-leading observations. Define its appropriate
   first/last reference model before any change to caller-requested leading or
   profile laws; the current homogeneous model cannot judge that scene fully.
6. Route/inspect the exact variant metadata through contexts, responsive snapshots,
   DevTools and MCP, then rebuild the real App comparison and receive actual
   source/control/layout/loading laws in old Chrome/Firefox. Review each slice.

This reduces a previous unknown to concrete implementation: the received older
Chrome rounding can be expressed in supported CSS. It does not imply that all
remaining source/cascade/inline/platform problems have been solved.
