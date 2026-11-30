# Integration adapter design grammar

2026-11-21; approved six-law boundary and native spacing anchor. The initial
grammar is preserved in the approved integration plan. This follow-up records
the per-function trigger: earlier mutation searches found at least three gaps
in `createMuiThemeOptions` and its role builder.

Preservation relation: named adopted role, exterior, native-spacing, composition,
context and update/readiness laws. Checkpoints are adapter handoff and loaded
real components. Native decoration and overall control height remain free.
No law or history domain changes in this reduction.

| Part | Job | Distinguishing witness |
| --- | --- | --- |
| Resolved theme and reference readiness | Give geometry or missing sizes | Numeric leading versus missing Inter normal |
| Role index and body/heading selector | Choose size, leading, font, weight | Body and heading with different families, leading and weights |
| Exterior profile | Protect first/last lines without changing leading | Bodoni Moda with large above/below reserves |
| Native spacing unit and density | Preserve native coefficients | Radix steps4/5; MUI spacing2/3; fractional density |
| Scope and portal root | Preserve the active reference | Nested/neighbor themes and an open dialog during updates |
| Block text versus control text | Apply exterior reserves once | Typography p versus a role copied into InputBase/Select |
| Inline code family | Keep code typography independent | Body Work Sans and code Source Code Pro |

Rules come from the approved integration plan and prior engine decisions: sizes
use the Inter reference, role leading is explicit, exterior reserves do not
change it, native16px becomes one body rhythm times density, and active scopes
follow portals. No additional policy is inferred from current adapter output.

The original implementation recomputed role reserves with target-font cap units.
The reduced form uses the existing core text-style operation and applies its
exterior packet only to block Typography elements. The independent model still
uses raw Inter constants, exp/log scale reconstruction and profile equations.
The known fixed-gap, lost-portal and Bodoni profile counterexamples stay fixed.

A second simplification removed redundant body-family declarations from every
variant: the native typography family supplies them. Mixed-family receiving
witnesses and handoff checks preserve the same authored-family observations.
No difference found in the 1,056-check baseline with seed20261121 and constructed
39-font coverage; this is sampled evidence, not exhaustive equivalence.

Adjacent forms considered: explicit per-variant style tables (more duplication),
a shared body base with heading overrides (chosen), and a semantic-CSS-only
adapter (cannot satisfy standalone native ThemeProvider use). The model remains
a pure function of authored settings; the driver alone renders both hosts.

Limits: finite numeric domains, specific native components and browser features,
no claim about arbitrary CSS overrides or universal Unicode paint.

The follow-up search exposed redundant label display/leading and unsolicited
letter-spacing/casing resets. Supported labels are flex children of native
Button/MenuItem/Dialog contexts; display blockification is native, and body
size/normalization/leading already inherit. Keep only exterior padding and
trimming on labels. Controls receive geometry independently from text-role
color, preserving the host's contrast colors. Remove casing/letter-spacing
resets under the approved freedom for native decoration; they have no adopted
font/size/line-height guarantee to enforce. This is a named-law-preserving
production reduction, not a claim that all CSS observations stay identical.
The control minimum becomes the reference exterior height; an unexplained
extra8px is unnecessary because native chrome supplies its own padding.
Both minimal geometry mapping and full variant reuse were compared: the former
avoids copying body text color onto filled buttons (a concrete contrast RED).

The later search reached three control-geometry gaps in the same function.
Native Button/InputBase already receive size, normalization and weight from
the mapped button/body1 variants. Body leading still needs a slot override:
InputBase replaces it with1.4375em. A standalone ThemeProvider witness (no
semantic CSS) distinguishes actual native behavior from coincidental wrapper
inheritance. It checks controls, label reserves and smaller code sizing under
the existing role/exterior laws. No history axis or adopted law was removed.
A shorter20s property timeout bounds failure shrinking, preserving every
constructed/fixed/random history and the25-run budget.

After the standalone witness passed on the previous adapter, removed duplicate
control font size/normalization/weight, Typography's default zero margin, code's
repeated normalization, Select/MenuItem copies of body1, and the input's
font:inherit normalization copy. Native variants already supply those values.
Retain InputBase's explicit line height and minimum exterior height, Button's
label exterior packet, code's0.95 size/family, and portal reference context.
The unchanged independent equations and new standalone receiving observations
check each removal. The minimum-height field-drop timed out during shrinking
in the earlier audit, rather than earning a kill; the20s property bound fixes
the inner/outer runner budget mismatch and its result is checked afresh.


## Focus frame ownership — November 24, 2026

Decision by Kyle Mathews (GitHub KyleAMathews): a focus outline follows the
control frame consistently across integrations. Native colors, thickness and
corner treatment remain host choices. Text normalization may reposition the
inner editor; focus decoration stays attached to the visible control frame,
including icon slots. Unframed inputs keep their own focus indicator. Nested
frames and marked typography scopes retain independent ownership.

The reduced model has four observations: the control frame; its rendered,
focus-changed decoration; native text/label geometry; and other control frames.
Real keyboard focus and blur define the checkpoints. Frame-side paint and
carrier bounds distinguish a full indicator from an inset or shifted one.
Independent native baseline and shaping/inset packets detect text movement.

The direct adapter CSS receiver shares the actual App law/check. It isolates the
small control-focus emitter from unrelated adapter contracts and external Vite
mutation transport. CSS-only nearest-owner selection avoids new focus event
listeners or a runtime styling dependency. The alternative is browser-managed
focus-owner attributes; that adds event/lifecycle state while the supported
selectors can express the ownership directly. The model is strengthened; no
existing frame, font or native-decoration freedom is removed.
