# Base UI API/oracle review — repair follow-up

November22,2026. Read-only follow-up using installed oracles-review, glossary
and checklist v1, reread for this review. The original review remains at
review-base-ui-api.md. Current reviewed source hashes are saved separately.
No production edits, full sweeps, package installs or study changes were made.

## Verdict

No remaining confirmed defect in the repaired, bounded Base UI adapter
boundary. The original scope/normalization/frame-premise concerns are addressed
by executable receiving observations and the final adapter audit. This is not
closure of the shared native-input implementation/paint boundary or all other
integrations' generic CSS scoping.

The simple API remains appropriate for headless Base UI: apps spread explicit
root/portal/control/frame/label props, keep their own frame dimensions and
component decoration, and can use the existing rhythm token. The adapter
specifies no invented spacing ladder. The new CSS @scope requirement and
marked-root requirement are documented. Distinct themes require distinct class
identifiers. Native text-input support is distinguished from other input types.

## Independent recheck of the original production witness

Rebuilt the public adapter in a read-only Chromium probe. Applied all returned
rootProps to outer20px/1.5 and inner14px/1.5 roots, including the new marker, and
inserted their emitted CSS in both orders. Both orders now yield inner paragraph
14px/21px and inner h128px/30.8px. The exact original source-order defect is no
longer reproduced with the current public API. Evidence:
review-base-ui-api-nesting-followup.mjs and its .json result. The first probe
setup accidentally used the literal DOM attribute className; mapping React
className to HTML class fixed that probe and produced the recorded result.

`@scope (.class) to ([data-typography-scope])` now gives emitted rules their own
root identity and stops them at a descendant marked root. Inner and portal root
props both carry the boundary. Using `:scope` when compiling shared typography
rules avoids serializing a second descendant class whose scope could leak.
The parent-provided scope-support.json reports CSSScopeRule and the20px/14px
boundary in Chromium/Firefox/WebKit. I read that evidence; I independently ran
the detailed original witness in Chromium only. This does not certify all
control behavior in all three browsers.

## Disposition of original findings

**F1 nested scopes:** repaired within Base UI's marked scoped-CSS contract.
The current generated oracle includes a distinct nested theme, independent
child-size updates, both stylesheet orders, unmanaged nested paragraphs and
portals optionally mounted inside another marked theme's prose. The selected
RED report base-ui-nested-red-distinct records4/24scope failures on the old
implementation; the final report records GREEN. Merely changing the nested
fixture's CSS insertion order cannot silently remove the opposite order.

**F2 visual normalization:** repaired observation. Each real text/control role
now measures64CSS cap units using its computed selected font settings, then
converts that observed capital metric to actual x-outline height using the
exact source-face cap/x evidence. The model's expected x height is independently
size*1118/2048. Nominal font-size still has its own check. Losing adjustment
cannot preserve the new glyph-dimension observation merely by keeping the
reference line box and centered baseline.

The provider independence is appropriate for this adapter's boundary: trusted
fontkit/source-asset anchor inputs and loaded FontFace resources are supplied
separately from the production scale calculation. The observer reads actual
browser cap geometry; it does not call production adjustment arithmetic to
invent the observation. These trusted extraction premises are not themselves
recertified by this oracle. Four declared families and400/700faces are loaded,
so the exact selected-face premise matches the bounded histories. A future
font-asset/extraction change still needs its own oracle evidence.

The final authored `base-ui-visible-normalization` mutant changes inherit to
none, as did my original surviving challenge, and is rejected. The original
surviving report remains part of history; it is not being relabeled a kill.

**F3 frame-premise duplication:** repaired. Fixture frameProps now supplies the
adapter's display/alignment; the app supplies only width/height. The final
wrong-frame-alignment authored fault is rejected. Button flex layout remains
an explicitly app-supplied premise, consistent with the smaller headless API.

**F4 omitted handoff dimensions:** repaired for defaults versus explicit scope,
400/700body+heading weights, authored colors, exact independently reconstructed
missing sizes, live font swaps and child updates. Current public calls genuinely
omit the options object on the default path. No claim of partially supplied
normal-evidence coverage is made by this finite missing/all-numeric matrix.

**Native-input implementation ownership:** remains open, as the parent stated.
The actual input baseline/frame outcome is still checked, but the normalizer is
browser-bundled outside this adapter's instrumented Node path. The final audit
selects/owns base-ui.ts; its0gaps cannot certify native-inputs.ts internals,
observer lifecycle, or native paint. Keep this explicit in the evidence/TODO.

## Evidence inspected

- base-ui-full-adapter-final/summary.md and results.json:240baseline checks,
  32mutants(7authored),32law kills,0production crashes,0gaps. The JSON's
  nondeterministic list is empty. These totals belong to the adapter audit,
  not a whole-typography or cross-browser certification.
- Authored rejected faults: lost visual normalization, wrong frame alignment,
  lost scope boundary, bad missing sizes, lost control color, lost input props,
  lost label props.25additional generated adapter mutants are also rejected.
- base-ui-nested-red-distinct/summary.md: selected unchanged-implementation RED,
  not counted as mutant kills.
- Current source for the adapter, two receiving paths, exact-font observation,
  independent arithmetic model, grammar, bound calibrations and cleanup.

## Checklist follow-up

ORC001–003: adopted relationships retained, scope prose updated, distinct model/
provider/observation boundaries clear. ORC004: existing primitive ranges remain;
new axes widen the grammar; defaults/nesting/font updates have constructed
witnesses. ORC005: public factory packets reach both semantic/native receiving
components; the duplicate frame premise is gone. ORC006–007: calibrations,
original wrong-design rejection and fixed/random campaigns retained; the final
unmutated replay has no reported nondeterminism. ORC008: no state-model
representation change, not applicable. ORC009: role/rhythm/reference/profile
vocabulary remains aligned. ORC010: shared owned browser-history cleanup is
still used; no new lifecycle proof claimed here. ORC011: actual geometric font
observation supplies the requested second formulation. ORC012: raw reviewed
records and this disposition document preserve RED, original survivor and final
GREEN rather than overwriting history. ORC013: finite missing/default/profile/
update/scope boundaries now have distinguishing witnesses. ORC014: actual Base
UI supplies the native receiving environment; source-outline/font-loader inputs
remain explicit trusted premises. ORC015: new important states are constructed.
ORC016: no ordinary tests or fixed expected-answer tests were added.

One minor documentation tidy remains: base-ui-slice/design.md still says
"three properties" although there are four law properties per receiving host.
This does not affect the implemented laws or verdict.

## Remaining limits

No package release build or full integration sweep was independently run in
this follow-up. Full typography/control behavior in Firefox/WebKit, source-font
extraction, observer implementation mutation ownership, native-input paint,
select popups/custom rendered elements, more scripts and responsive recipes
remain outside this completed adapter audit. Older Radix/MUI generated CSS does
not acquire @scope merely because the Base UI adapter now has it; do not claim
that the original generic engine issue is fixed for every other adapter.
