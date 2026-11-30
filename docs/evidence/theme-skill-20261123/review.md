# Independent theme-skill forward test

2026-11-23. Read-only review of skills/typography-theme/SKILL.md. No source,
oracle, app settings, human study or external connection changed. Scratch
artifacts only. Tested skill copy and source SHA256 manifest retained here.

## Task and result

The realistic request asked for a calm editorial blog and compact SaaS UI,
Source Serif4body/Interheadings, tight headings, continuing paragraph indents
instead of gaps on mobile, shadcn integration and no movement on font load.
The proposed response is proposed-response.md; exact illustrative candidate is
proposal.json. No current app configuration was provided. current-fixture.json
is explicitly a representative project fixture, not a discovered live project.

No blocking skill failure was found. The skill led to the experimental public
TypographyConfig/context API instead of the older Vite Capsize API, preserved
the requested font pairing, separated UI/article relationships, preserved
complete preview semantics, and named unsupported responsive/indent/loading
boundaries. It did not license a no-movement or clipping-free claim. Authoring
and verification steps remain separate, and the read-only review instruction
overrode the skill's normal apply step.

## Executed checks

forward-probe.mjs uses the actual built MCP server and SDK linked in-memory
transports, plus public built engine/inspection/shadcn exports. No MCP connection
was installed. mcp-forward-results.json retains complete tool output.

- inspect supplied current config and distinct warnings;
- copy full report.input.config and retain existing ui/article recipes;
- preview complete proposal; verify current input unchanged and proposed values;
- show one-field replacement resets omitted body settings and removes contexts;
- unknown paragraphMode/preventFontShift options return tool errors;
- numeric20.8px UI/26.1px article leading resolves without normal reference;
- absent exact-face/code/envelope evidence remains warned, while compiler status
  can still be ready; nativeInputGeometry remains explicitly unverified;
- article paragraph gap resolves to18px; density0.75generates3.9px spacing unit.

probe-summary.json contains concise results. These transport observations are a
forward test of the skill-guided workflow, not a substitute for source mutation
oracles. No fabricated measurements were supplied in this MCP fixture.

indent-receiving.cjs separately loads the existing frozen local font bytes and
anchors read-only, compiles the real shadcn adapter, and renders a dedicated
plain-HTML managed article. It tests the host workaround in mobile-indent.css.
Chrome157.0.8103.79/macOS at390/900px across compact/regular/extended profiles
passed bounded geometry/indent checks. Desktop paragraph baseline distances
44.0625–44.09375px; mobile26.0625–26.109375px, within0.04px of44.1/26.1. Only
continuing mobile paragraphs indent22.5px; openings/after-list remain0. This
uses profile corrections rather than blanket margin resets. Raw evidence:
indent-receiving.json. It is not actual shadcn native component, font-load,
script-envelope or cross-OS certification.

## Assessment and remaining limits

Current API correctness: pass for this task. Skill's public inspection fallback,
normal versus numeric leading distinction, context inheritance, existing code
roles and shadcn support limits are consistent with inspected source/docs.

Complete MCP semantics: pass. Both the skill and generated answer specify a
complete configuration, retain current authored contexts, and avoid presenting
preview as apply. Supplied measurements remain the same; missing new-face
anchors remain warnings. The answer additionally warns that retained explicit
ui overrides must be reviewed because inheritance will not erase them.

Evidence honesty: pass. No live snapshot or app was assumed. Numeric ready CSS
is not called exact normalization or glyph protection. Current inspector cannot
certify glyph envelopes. Native decorated input geometry/paint stays unverified.
The answer rejects guaranteed loading stability and proposes real held-request
checks of residual movement rather than a fake engine knob.

Receiving checklist: meaningful for the request: wrap boundaries, actual multiline
headings, semantic paragraph grouping, profile accounting, native control states/
portals/weights, code, font loading failure/order, platform metadata. Executed
scope is explicitly narrower than proposed app acceptance. No cross-OS claim.

Two implementation-sensitive points required reading source beyond the skill,
as its inspect-actual-APIs instruction permits: shadcn density scales frames/icons
along with gaps; ordinary hostCSS needs to preserve profile corrections while
removing semantic paragraph gaps. The response makes both explicit. A future
skill example could make those hazards easier to avoid, but neither is a
confirmed skill-induced failure in this forward test.

No paid checklist text was reproduced. The skill's free-resource and original-
guidance restriction was respected.
