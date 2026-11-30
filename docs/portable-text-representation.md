# Portable text representation decision

This is a design proposal, not a new library requirement. Theme sizing, leading,
spacing, profiles and the frozen appearance policy stay unchanged.

The current API emits CSS for ordinary HTML and native component-library DOM.
Replacing unsupported trimming must preserve that behavior or explicitly change
the integration contract. A successful isolated text box is insufficient.

## What is established

The original-font metric/pseudo approach passes many isolated cases, but its
single root-font correction does not account for a larger supported inline
role. The real Radix size8 request shifts a paragraph baseline about30–32px in
that candidate. Source metric arithmetic also differs between the received
macOS and Linux Firefox builds; engine detection alone does not select the
font backend.

A separate browser-baseline representation needs two internal elements. Its
reversed nested grids pass both exterior endpoints in the bounded three-engine
receivers, including DPR2 and128lines. It does not measure fonts at runtime or
rewrite font files. Its negative-margin bounds and broader behavior remain
under investigation.

A semantic-root prototype preserves valid paragraph/heading HTML:

```html
<p class="text-box">
  <span class="text-box-inner"><span class="text-box-content">Text…</span></span>
</p>
```

With actual compiled font and spacing settings, adjacent paragraphs,
heading/paragraph and larger inline-role scenes match current Chrome placement
for Inter, Josefin Sans and Arvo. This is nine leaf pairs, not a full component
integration certificate.

The same structure cannot be inserted between `ul` and `li`. The existing
compiler reserves the list exterior once and suppresses paragraph trimming
inside it. Preserving that policy leaves the prototype's aggregate list
unprotected: the first Inter list misses its first baseline by2.4547px and its
bottom reserve by1.0414px. Adding protection to every paragraph would change
the adopted composition law. That substitution was not made.

## Candidate integration surfaces

1. **Continue CSS-only compilation.** Keep ordinary HTML/native component DOM
   and the existing theme API. Source-driven geometry still needs a solution
   for mixed inline roles, backend selection and aggregate first/last lines.
2. **Add a renderer alongside CSS output.** Keep Typography theme settings,
   with an optional text/prose rendering surface that supplies internal markup
   and identifies aggregate edges. An explicit text helper could produce the
   paragraph above. A prose renderer would need a supported HTML/Markdown tree
   or host rendering hooks; opaque third-party component output cannot be
   assumed traversable. Native adapters still need their own slot assessment.

The renderer option is worth evaluating, but the leaf prototype does not yet
solve the list renderer. No general renderer, automatic DOM rewriting or
mandatory wrapper has been added. Existing CSS-only behavior remains.

Before adopting the renderer option, decide whether this added integration
surface is acceptable. It changes how precise text geometry reaches the DOM,
even if theme settings stay familiar. New public entry points/markup promises
need their potential laws reviewed before implementation; existing geometry
laws are not being weakened to accommodate a candidate.

Evidence: [reviewed representation experiments](evidence/portable-composition-20261124/README.md),
with the semantic-root probe retained in the current task's
`work/implementation-20261124/semantic-wrapper-integration.md`.
