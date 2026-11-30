# Independent reusable devtools panel review

2026-11-23. Applied oracles-review/checklist v1/glossary. Reviewed the current
uncommitted controlled panel, state helper, CSS, exports/build configuration and
demo handoff against main-before.tsx. Snapshots and exact hashes:
review-panel-snapshot/ and review-panel-hashes.json. No production edits or
study changes. Only the pure state boundary currently has mutation evidence;
this review does not certify full panel UI mutation coverage or packaging.

## Independently reconstructed behavior

A controlled theme with a measured20px line height at16px should emit ratio1.25
when switching from measured to custom, preserving the existing visible line
height. A second panel must target its own uniquely labeled controls; outside
content must keep its styles. I bundled the actual panel and styles in a small
two-panel receiving host, with a controlled independent reference provider and
native forms around each. The second panel intentionally omits the optional
theme while ready=true, an input combination admitted by the public Props type.
Raw fixtures/probe/results: review-panel-fixture.tsx,
review-panel-probe.cjs and review-panel-probe.json.

## P1 — reference transition emits invalid zero without a theme

Confirmed in the real panel. TypographyDevtoolsProps permits theme omitted with
ready=true. The line-height selector is enabled under that combination. The
panel derives lineHeight0, displays Body line height0×, and switching from
measured to custom emits leading0. The parent cannot compile that emitted value
as a valid Typography leading. This is an API/receiving gap, not a preset-state
oracle failure.

Authority: the public controlled editor API and existing measured→custom
reference-preservation behavior; a missing reference measurement must not invent
one. Repair by making the props' ready/reference contract coherent and/or gating
the transition on an actual usable theme/reference value. A disabled unavailable
control or explicit unavailable state is preferable to a manufactured zero.
Retain receiving histories for ready/pending, present/absent reference and normal/
custom transitions, rather than only the demo's already-ready case.

## P2 — heading default text misreports caller defaults

Confirmed in the real panel. With defaultValue.headingLeading1.3 and matching
value, the selected option says "Tight default ·1.1×" while the slider and
emitted setting are1.3. The hint also hard-codes1.1. The reusable API accepts any
Leading for that default, including normal; those defaults cannot truthfully be
described as a fixed1.1 ratio.

Authority: supplied controlled/default settings determine the editor's values.
Repair by deriving the default label/hint from the actual configured default,
or give a distinct fixed1.1 preset its own explicit semantics. No new typography
policy is needed to make the existing label agree with its value. Vary numeric
and measured defaults in receiving coverage, including external reset.

## P3 — Reset also submits the host form

Confirmed in the real panel. Reset is a native button without type="button".
Inside a normal host form it emits the reset change and submits that form. The
probe prevents navigation and records submits1 from that one click. This was
unseen in the original standalone demo because its panel was outside a form.

Authority: the reusable controlled editor's reset action, which should change
the controlled settings without implicitly committing the host's form. Set an
explicit button type and retain a receiving form-submission observation alongside
the reset/default-value observation. Radix owns the other trigger button types.

## Passing bounded observations

-24labels across two mounted instances each target the intended BUTTON/INPUT/
 TEXTAREA; no duplicate IDs. Generated useId prefixes work with colon characters.
-Measured20px/16px→custom emits1.25. Closed-trigger ArrowDown selects the next
 preset and preserves size/leading. The existing source state helper retains the
 previous equality-based override semantics; it does not introduce a dirty flag.
-Real Radix popup uses Inter/system-ui12px, and all14select carets retain12px of
 right inset. Native portal/focus/selection machinery remains Radix-owned.
-Outside serif37px content retains its exact styles. Scoped panel declarations
 do not leak. Demo-owned diagnostics/export children remain in the controlled
 panel, with the same host-owned callbacks and readiness checks.
-No page errors were recorded in this bounded local Chrome probe.

## Oracle and evidence assessment

The state oracle correctly limits itself to flat font-pair presets and matches
the accepted override rule. Its independent model tracks each effective font
and current default across successive selections, so an override becoming a
default is distinguishable on the next selection. Other controls and caller
input immutability are observed, rather than inferred from output font fields.
Generated fractions, repeated selections and independent overrides are retained.
No state-law change or model copied from production was found.

The panel extraction preserves prior demo controls, but reusable props introduce
new receiving combinations. P1–P3 are outside the pure state helper; a passing
state mutation campaign cannot close them. Browser/packaging verification is
being performed separately by the parent. No claim of panel-wide certification
is supported by this review.

ORC-001/002/003: state authority, independent model and boundary limits are
present; panel expectations above derive from public supplied values and existing
control semantics. ORC-004/007/008/009/015/016: the state grammar/model provide
the relevant distinctions; this reviewer adds no oracle or campaign.
ORC-005/014: the real two-instance host demonstrates the reusable API's additional
receiving cases; the pure helper doesn't cover them. ORC-006/010: browser resources
close in finally and errors are recorded; these probes are diagnosis, not
registered calibrations or mutant kills. ORC-011/013: independently controlled
20px/16px reference and absent-theme neighbor distinguish preserved reference
from manufactured zero. ORC-012: snapshots/raw findings are retained; P1–P3
repairs and independent recheck are pending. No package build or cross-OS verdict
is implied by these bounded browser results.
