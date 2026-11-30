# Independent code cascade recheck — pending final repair

November23,2026. Oracle-review skill, checklist v1 and glossary reread in full.
Read-only source review plus small scratch native SSR/Chromium probes. No shared
production, oracle, docs or study edits, and no competing full campaign.

## Original findings repaired

Current source guards body normalizers from code/pre roots and descendants.
Expanded fixture mounts Text/Heading merged pre roots, inline code/kbd/samp/
native-Code roots, and Strong/Em merged code roots across existing font,
native-weight, slant and update histories. The physical model gains roles,
not selector-derived expectations; its equations and comparison freedoms stay.
The required merged-native-code-roots state uses real receiving trace evidence.

Independent actual-browser recheck (review-final-boundaries.cjs/.css/.json/.log)
confirms C-H1/2/3 repair: weighted pre Text/Heading roots match guarded descendant
physical advance6.0601942px, adjusted:none; weighted inline native code root and
wrapper advances differ only by subpixel rounding; Strong code root and wrapper
both7.296875px. Merged inline Em is now explicitly italic. This diagnosis probe
uses a limited exact-font subset with native/synthetic italic fallback; it does
not replace full registered geometry campaigns or all-face evidence.

Retained root-red2 shows expanded registered lowercase/block checks failing
before root repair. root-green2 exposed the separate merged Em slant defect;
root-green4 is a partial replay only:2baselinechecks,615skipped,1authoredfault
rejected,0gaps. Do not cite it as a full property campaign. Five authored faults
cover original source normalizer, partial descendant-only repair, source bold/
italic leakage and loss of same-element italic styling. Full campaign is running.

## C-H4: merged native Em pre root still loses explicit slant

<R.Em asChild><pre><code>x</code></pre></R.Em>

Actual current receiving shows font-style:normal, while Em inside the same
block/code renders italic. Both retain physical em10.1092px and advance about
6.06523px. Strong merged pre retains700, so weight is a useful nearby witness.
The current expanded block-root fixture only merges Text/Heading onto pre;
Em is inside those roots. Same explicit-slant contract and root-merger
relationship apply here. Extend emphasis-root grammar to pre, preserve RED,
then preserve slant on that element without letting an outer Em enclosing pre
change the independent block default. Raw review-final-boundaries files retain
both actual native SSR forms and computed style/geometry.

## C-H5: unbounded code ancestry suppresses an inner theme normalizer

The new :not(code *) guard also sees a code ancestor outside a marked inner
theme. Concrete legal boundary:

outer code > span.inner[data-typography-scope] > strong(x)

Inner Josefin Sans12px bold receives regular-face cap adjustment0.925654 and
advance8.328125px, while identical isolated inner theme bold receives0.876935
and7.890625px. The new root resets its source typography, but its own bold
normalizer is suppressed by the foreign code ancestor. This combines the
existing source/code ownership and scope-independence laws. Current code fixture
has no marked nested theme; scope fixture previously had no code envelope.
Raw: review-final-scope-code.cjs/.css/.json/.log.

### Scope-relative candidate, external CSS experiment

The requested candidate scopes code ancestry to the active root:

:where(:not(SCOPE :is(pre,code,kbd,samp,.rt-Code),
            SCOPE :is(pre,code,kbd,samp,.rt-Code) *))

With SCOPE=:scope in scoped serialization, candidate nested and isolated inner
Josefin bold both use0.876935 and7.890625px. Tested own weighted pre roots and
local descendants, weighted inline roots/wrappers, and Strong code roots remain
physically correct. Raw review-scope-relative-candidate.cjs/.json/.log records
original/candidate scoped/flat variants and full observations. It changes only
emitted scratch CSS, never repository sources; these are not registered kills.

Flat own-scope/root behavior is preserved by the candidate. Flat CSS does not
isolate nested themes in either original or candidate variant because other
outer descendant selectors still cross the boundary. Parent clarified the
contract: flat toJSON retains its existing flat structure and own-scope behavior;
nested isolation belongs to scoped serialization/adapters. Therefore no flat
nested-isolation claim is made and this existing distinction is not counted as
candidate repair evidence. The candidate still needs registered RED/GREEN on
expanded scope receiving histories before adoption as source repair.

## Model and observation assessment

Original physical model remains independent of production normalizer selectors.
Inline root roles use native source size/weight then one code substitution;
merged emphasis maps to the same weight/slant transition before substitution.
Block root roles use one fixed block physical em, requested face advance and
authored block line height. Checks retain family, requested face/slant, physical
advance and per-phase line markers. No nominal CSS size requirement or literal
font-size-adjust wording was added to make implementation pass. Those are
appropriate representation freedoms.

All prior fonts/weights/orders/history dimensions remain; root forms enumerate
inside every scene and therefore vary with the generated font/weight/update
inputs. No existing history, fixed seed or run budget was removed. No copied
selector classifier, production-derived expected result or declared survivor
exit was found. Current residual gaps are concrete C-H4/C-H5, so no final GREEN
or bug-class closure verdict is available yet. Parent is extending the adopted
scope grammar and preserving RED before source edits. Final review/checklist
and source hashes will use distinct final filenames after those repairs.
