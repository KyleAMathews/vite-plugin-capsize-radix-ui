# Demo tabs and browser target policy — November 29, 2026

Shadcn's line-tab underline sat 5px below its trigger. The demo's horizontal
scroll container consequently acquired a vertical scroll range (40px content in
36px client height at the observed Workday setting). The app tab strip now puts
that underline at its trigger's bottom edge, without disabling either scrolling
or keyboard navigation. The canonical demo was rebuilt.

The final finite receiving packet contains 24 tab-strip geometry observations
and eight ArrowRight navigation observations, across four integrations at
1440/1024/390px in actual Chrome 158 and Playwright WebKit 26.5. All pass. WebKit
is not actual Safari. The earlier probe sampled scheduled Radix focus too early;
waiting for the focus outcome resolves those two observations without source
changes. Firefox 153 lacks text-box support and the app's existing feature gate
prevents readiness; it is not certified by this slice.

Kyle selected Browserslist `baseline widely available` as the routine project
test window, with adapter targets intersected with each host's published minimums.
Basic core typography should use durable CSS beyond that window. New features
need portable fallbacks. Earlier invented core version floors are superseded.
The target manifest describes targets, not executed browser coverage.

Independent checks exercise project-query resolution, every host intersection
and lint handoff, shadcn Firefox 127/128, Base UI Safari 16.3/16.4, MUI Chrome/Edge
boundaries, unrestricted Radix targets, and rejection of an empty intersection.
The full existing CSS checker completes its calibrations and audits 23 sheets;
it remains RED with 1486 findings, including conservative portability guardrails
and partial-support warnings. This change does not certify broader compatibility.

A bounded independent review found no actionable findings. No new typography
oracle, changed typography law, mutation campaign or package publication is
claimed. Historical research records remain unchanged.

Browserslist 4.29.5 was already present transitively. Offline pnpm add retried the
pinned remote oracle package; it was stopped. The exact existing Browserslist
version was added to the manifest and lockfile importer and linked from the
installed pnpm tree. No dependency downgrade or override was introduced.
