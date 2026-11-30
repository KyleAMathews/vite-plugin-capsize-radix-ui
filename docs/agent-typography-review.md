# Agent typography review: design constraints

Status: proposed SKILL/MCP workflow; no new engine laws or tools are implemented
by this document.

The theme-design SKILL should guide an agent through an original review adapted
to the app's purpose. The MCP should provide measured settings, warnings,
evidence and previews that help the agent perform that review.

A review can verify font loading and requested styles, reference sizing,
baseline advance, profile compatibility and glyph coverage. It can then inspect
representative UI and reading content for hierarchy, grouping, measure,
alignment, wrapping and interaction changes. Optional refinements can address
structured settings such as tracking, weight, paragraph treatment and numeric
styles.

Each check should state when it applies, what to inspect, what evidence would
verify it, and which settings are relevant. Results should distinguish verified
facts, measured failures, conservative risks, contextual advice and unperformed
checks. Aesthetic judgments need an explicit human/visual judgment state.

Profiles reserve exterior ink space without changing visual scale or baseline
advance. Collision advice can offer previews; it cannot silently enlarge the
author's selected line-height. These existing decisions remain authoritative.

## Source and copyright policy

Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-20: protect the paid
Typography Checklist's copyright. Do not quote it in the product. Use original
guidance and link to freely accessible resources for further explanation.

Apply this to distributed SKILL instructions, MCP descriptions/resources and
responses, theme guidance, documentation, demos and generated review reports:

- Write guidance independently around the engine's capabilities and common
  typography principles. Do not copy the paid checklist's wording, closely
  paraphrase its explanations, reproduce its illustrations/screenshots, or
  mirror its numbered sequence and distinctive organization.
- Keep authenticated-source research notes local and outside distributed
  artifacts. They are research context, not product content or reusable output
  templates.
- Support public recommendations with independently consulted, freely
  accessible references. Link to those references and explain the recommendation
  in original language. Free access does not itself grant a reproduction license.
- Record the reference and its relevance with each recommendation. Separate
  source advice from the engine's measured facts and adopted contract.
- Review generated examples and reports for copied expression and source-specific
  organization as well as direct quotations.

This document's review workflow is an original design proposal, not a
redistribution of the paid checklist.

## Public reference candidates

Consult and verify these sources when implementing the relevant guidance:

- [MDN: line-height](https://developer.mozilla.org/en-US/docs/Web/CSS/line-height)
  for CSS behavior, inheritance and line-height units.
- [MDN: font-size-adjust](https://developer.mozilla.org/en-US/docs/Web/CSS/font-size-adjust)
  for metric-based font sizing and its supported reference measures.
- [MDN: text-box-trim](https://developer.mozilla.org/en-US/docs/Web/CSS/text-box-trim)
  for native edge trimming and browser-support context.
- [W3C: Understanding Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)
  for evaluating content when users adjust text spacing. Its adjustment values
  are not mandatory default theme settings.

This is a seed list, not a claim that these pages support every future aesthetic
recommendation. Add relevant public sources as each recommendation is authored.
