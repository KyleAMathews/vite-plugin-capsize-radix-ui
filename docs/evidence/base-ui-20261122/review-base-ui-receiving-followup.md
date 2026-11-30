# Base UI receiving follow-up review

Read-only follow-up of applied R1–R5 repairs. Source identities are in
review-base-ui-receiving-followup-hashes.json. No production edits, commits or
broad suite runs. The installed review skill/checklist/glossary read in the
initial review remain the review basis.

## Result

No remaining R1–R5 defect found within the applied Base UI boundary. This is
bounded adapter/receiving approval, not a claim that all typography entry points,
all integrations, all families, or native input paint are certified.

R1: createBaseUIThemeOptions wraps emitted CSS in native @scope with an explicit
[data-typography-scope] lower boundary and emits markers on both rootProps and
portalProps. The receiving grammar now covers independent nested themes, child
updates, both stylesheet orders and a portal placed under neighboring managed
prose. Bare inner/portal paragraphs distinguish a real boundary from cases where
matching scoped child selectors merely win by proximity. The initial failure
was observed before implementation; base-ui-nested-red-distinct retains the
four intended failing scope checks on the unchanged adapter.

I independently rebuilt public-adapter CSS and ran64Chrome cases across four
outer families × four inner families × two stylesheet orders × two child sizes.
Managed body/h1 and bare nested paragraphs match the inner expected size,
line-height, family and color in all64cases. Both roots have the emitted marker
and the inner root sits under outer managed prose. Real font assets are loaded.
Evidence: review-base-ui-scope-followup.cjs/.json. This direct probe supplements
the oracle; it is not counted as a registered oracle mutant kill.

R2: role observations now measure64cap in the rendered selected face, then use
independent font-outline xHeight/capHeight to reconstruct actual lowercase size.
The check compares against the current Inter-reference lowercase target for
body, heading, button and editor in both root and portal, retaining the existing
formula. It observes authored weight/color and the actual selected family. This
repairs the nominal-only blind spot without adopting a new sizing algorithm.
All four current grammar families have loaded400/700faces and matching source
outline inputs. This is finite family evidence, not a general glyph-coverage
certificate or proof about fallbacks/synthesis.

R3: the input frame no longer repeats display/align-items inline; only its
app-authored width/height remain there. The adapter's emitted frame CSS is now
required by the receiving placement witness. App-owned button layout remains
appropriately explicit. Input baselines and frame height are asserted.

R4: missing evidence checks now independently derive and compare every exact
requested scale size at every phase, including default-vs-explicit scope options,
in addition to status/count. The scalar tolerance is1e-7; malformed content no
longer passes merely by returning nine entries.

R5: updates now actually swap body/heading families while adjusting size. The
model independently predicts the selected family at each phase; both root and
open portal are checked. Child-size updates separately test nested independence.

## Evidence read

The completed base-ui-full-adapter-final report has240baseline checks passing,
32of32adapter-source mutants rejected through registered laws (seven authored),
zero production crashes, zero gaps, and no reported nondeterminism. This is the
full selected adapter-source mutation run, not whole-facade/helper closure. I
read the final report rather than duplicating that campaign. The initial
review's zero-selection authored-fault attempt remains no evidence.

The parent's three-engine @scope feature probe establishes availability of the
CSS mechanism in the current browser installations. The240-check receiving run
and my64-case independent probe are Chromium evidence; they do not establish
full Firefox/WebKit rendering equivalence.

## Documentation and remaining boundaries

The API source now explains distinct CSS class identifiers, native text-input
scope, required CSS @scope, app-owned frames and the browser observer hookup.
Those clarifications match the applied adapter. The evidence design document
still says three properties/three laws, while there are four properties; tidy
that wording. Opening oracle prose should explicitly mention nested contexts
and both stylesheet orders to match the strengthened executable scope law.
These are documentation synchronization items, not residual behavior failures.

This fix bounds the Base UI factory's emitted styles at marked nested roots.
Raw Typography.toString and existing Radix emission still use unscoped
descendant selectors and do not emit these new root markers. Do not generalize
this slice to arbitrary mixed-adapter nesting or a repair of every semantic CSS
entry point. Such broad scope ownership needs its own receiving histories and
shared-boundary repair under the already adopted integration isolation law.

Native normalizer callbacks execute as browser collaborators. Their broader
instrumented ownership/replay audit remains explicitly open; adapter-source
mutation closure does not close it. Native editor paint/clipping, selects,
custom render elements, responsive recipes and broader font/script/repertoire
coverage remain the declared unfinished boundaries.

## Checklist follow-up

The repairs address initial ORC-005/006/011/013 visible-size and metadata
weaknesses, ORC-004/014/015 nested/update history gaps, and the real ORC-001
scope counterexample within this adapter. The independent pure model remains
separate from production CSS (ORC-002). No existing history axis was removed or
comparison weakened. Remaining record/prose synchronization is ORC-003/012.
Other initial checklist dispositions remain unchanged; ORC-008 still has no
stateful-model-refactor trigger. This follow-up does not infer whole-library
closure from a finite adapter-source report.
