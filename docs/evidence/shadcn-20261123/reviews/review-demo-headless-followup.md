# Independent demo handoff recheck

2026-11-23, append-only follow-up to review-demo-headless.md. Reviewed the D1/D2
repairs and new demo-receiving oracle, driver, fixture and SSR markup path. Exact
uncommitted source snapshots and hashes are in
review-demo-headless-followup-snapshot/ and
review-demo-headless-followup-hashes.json. No production or oracle edits.

## Product repairs independently rechecked

D1 repaired in the real rebuilt app: Josefin Sans700at16px now computes
cap-height0.876935 and ideal lowercase8.7343727px in both Base UI and shadcn,
matching the independently reconstructed8.734375px target. Source selects the
explicit weight's published ratio after establishing the source role. Explicit
regular on headings can therefore select its400ratio instead of heading700.

D2 repaired in the real rebuilt app: New project's icon and existing marked text
are direct native button siblings. Base UI's button is42px again; shadcn retains
its52.1875px native frame. The wrapper only creates a new protective span for a
primitive text/number child, preserving the already-marked/icon shapes.

Original probe was rerun under a new filename, preserving initial raw results:
review-demo-headless-followup-probe.{cjs,json}. Editing/focus/selection1..3,
project create/search/select, theme keyboard switching and explicit override
retention all still pass for Radix/Base UI/shadcn. Sidebar remains Inter12px/18px,
310px wide. No page errors were recorded. These are bounded client interactions,
not a broad native component/event or paint certificate.

## New receiving oracle review

The model independently computes authored role sizes/leading, Inter lowercase
reference and native frame coefficients. The actual wrapper source is imported
in the client fixture. A second direct import through renderToStaticMarkup lets
Vitest's mutation transform reach the wrapper, and the browser observes that
real component markup with the same actual styles/fonts. The client mounted
path remains alongside it, so SSR is an added receiving path rather than a
replacement for client behavior.

This split is appropriate for geometry/style receiving. SSR alone does not
establish hydration/native events, and the evidence must retain that limit.
Frame-relative icon/label rectangles correctly avoid treating different page
scroll positions as typography changes. The plain/marked/icon shapes distinguish
lost protection from duplicate protection and native icon flex arrangement.
All four named weights are exercised on Text and Heading; families/size/leading
and two update phases vary. The absence of full mobile/portal/native-prop/paint
coverage is explicit. No model import of the production normalizer was found.

The first mutation attempt bypassed client-bundle mutation and the SSR duplicate
React instance setup failure are neither kills nor product RED. The parent
already identified both and is retaining them as setup/transport evidence.

## F1 — required measurement presence is not checked

Confirmed enforcement finding. The current source-roles check accepts
`r.lower === null` for every role, including400/700faces for which the bounded
source set has exact evidence. The driver also does not observe actual style or
resource in the returned role record, despite using style during anchor lookup.
An accidentally selected unsupported style can therefore remove the anchor and
skip the lowercase comparison while family/weight/size/leading continue matching.

The independent checker probe extracts and executes the actual current check:
a valid Source Serif4regular400measurement passes; lower99 is rejected under
source roles; changing only that known400measurement to null passes. Raw files:
review-demo-checker-probe.{cjs,json}. This proves the missing enforcement, not a
current product rendering defect or a production-mutant kill.

Repair: predict exact-face evidence availability from requested role/family/
weight/style and trusted source inputs, then compare presence/style/resource and
lowercase. Retain missing evidence only for genuinely unmeasured variants. The
main adapter oracle already enforces that stronger same relationship. The
parent confirmed this repair will be made; recheck remains pending.

## F2 — stale observation type omits the new SSR path

Confirmed typecheck failure. Running
`pnpm --config.verify-deps-before-run=false exec tsc --noEmit --project oracles/demo-receiving.tsconfig.json`
fails TS2339 at oracle lines172/174: `actual` is asserted as only{phases,errors},
then accesses serverPhases. Use the actual driver outcome type or include the
new observation field. This does not by itself invalidate a successful runtime
comparison, but the changed oracle currently does not pass its type check.
The parent acknowledged the stale assertion and will repair it.

## Evidence boundary

D1/D2 are independently repaired in the rebuilt app and represented by new real
wrapper receiving paths. Full registered mutation rejection is still pending;
F1/F2 and transport setup must be resolved before the oracle slice is called
complete. No remaining current product defect was found in this bounded recheck.
This report does not certify all components, all fonts, native input paint or
cross-OS behavior.

## Final enforcement recheck

F1 repaired. The observer now records actual computed style and selected-source
resource. The check independently selects the requested normal face from trusted
source inputs, requires its resource, and requires a lowercase measurement if
and only if that exact face is known. Genuinely missing variants remain missing;
their absence no longer excuses known400/700face evidence. Bound calibrations
cover missing-known and wrong-style alongside the numeric corruption.

Independently executed the updated real checker with a valid trace containing
genuinely unmeasured Source Serif4/Work Sans300/500variants: it passes. A known400
measurement changed to null, wrong style, wrong resource and wrong numeric
measurement each fail under source roles. Raw final probe:
review-demo-final-checker-probe.{cjs,json}. This separately checks the earlier
missing-evidence witness; the registered calibrations and original-fault audit
remain the broader framework evidence.

F2 repaired. Independently reran the oracle project's tsc check successfully.
The actual observation type now includes serverPhases. The driver and checker
retain both client-mounted and direct-imported SSR markup receiving phases, with
the same measurements and comparisons on each. The inline dependency configuration
keeps the SSR component path on a consistent React runtime.

Read the final registered report, run8b515a878492:74baseline checks, zero
nondeterministic routes, and all three selected original faults rejected, one
under each of source roles, native button and palette handoff. This is a selected
three-fault campaign, not a full mutation audit of every owned function.

The trace projection removed only label.right. No check used that field, and
the height, one-layer count, icon.right vs label.left and vertical-overlap
comparisons remain unchanged. I independently paired the245baseline captures
with their245repeatability captures in trace-diagnostic.jsonl; all histories and
law names match in order. Every differing value in those pairs is the same unused
label.right field on unmeasured Source Serif4native500. See
review-demo-trace-projection-paired.json. The earlier
review-demo-trace-projection.json mixed later intentional-mutant traces into
grouping and is not repeatability evidence; it is retained as an analysis artifact.

Removing unused width data is appropriate for the stated height/placement
evidence. It must not become a claim that native intrinsic widths are stable.
The width investigation remains explicitly open in TODO.md and raw traces are
preserved. No check, history, role/face distinction or native geometry comparison
was weakened by that projection.

Final reviewed source identities are recorded in
review-demo-headless-final-hashes.json and review-demo-headless-final-snapshot/.
No remaining defect found in this bounded demo handoff repair. Wider component
geometry, width variation, native paint, mobile and cross-OS remain separate
coverage; I did not independently rerun the mobile change or a broad campaign.
