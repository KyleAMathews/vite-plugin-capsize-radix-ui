# Independent Base UI decoration/app review

2026-11-23. Read pinned oracles-review skill, checklist v1 and glossary in full.
Review only: no production/oracle/study changes. All reviewer scripts and results
are in this directory under review-app*. Production Text/Heading/Badge and demo
stylesheet hashes remained stable throughout. Root strengthened fixture/checker
and repaired SSR serialization while review was running; those oracle files
legitimately differ in the before/after manifests.

## Verdict so far

No remaining product defect reproduced in the screenshot repair. Independent
real client fixtures and the rebuilt app support the low-specificity margin
reset and Badge default alignment/gap. Final selected audit now passes90checks
and rejects7/7faults, but results.json still lists4nondeterministic routes; that
qualification prevents a claim of a fully repeatable final campaign until root
finishes its trace investigation. No broader native paint or platform certificate.

## Observed actual app and before/after

review-app-live-probe.cjs drove4real integrations ×2font/size/profile settings
×3views,24routes total. Chrome157.0.8103.79/macOS,1500px viewport. Cases were
Inter16/normal/regular and SourceSerif4at18/1.45/extended, with Workspaces,
Journal and Specimen. No page errors/overflow. Sidebar remains310px wide,
Inter12px/18px through all updates. See review-app-live-result.json.

The original before.json is unchanged. review-app-before-after.json compares
its matching Inter16records with the rebuilt app:

| Host | Original row height | Repaired row height | Cell padding |
|---|---:|---:|---|
| Radix |75.0625|75.0625|16px15px, unchanged|
| MUI |52.0625|52.0625|6px16px, unchanged|
| BaseUI |83.90625|57|12px, unchanged|
| shadcn |44|44|native utility result, unchanged|

BaseUI paragraph UA top/bottom13.4543px margins became0. The authored12pxcell
inset remains. BaseUI dot center equals frame center; gap is5px at16/20 and
6.525px at18/26.1, independently one quarter of the body rhythm.

review-app-focused.cjs additionally captured actual repaired badge/cards and a
reversible DOM control that removed only the reset marker. With the class
removed the BaseUI row returns to83.90625px and card heights207.75px; restoring
the class restores row57px/cards141.203125px. Card padding stays22px and cell
padding12px throughout. This control isolates the margin cause; it is explicitly
not a separately served old build. Raw details: review-app-focused-result.json.
Images: review-app-after.png, review-app-badge-after.png,
review-app-cards-after.png. Visual review confirms centered separated status dot
and compact card content.

## Independent wrapper/priority probe

review-app-fixture.tsx and review-app-fixture-probe.cjs import actual wrappers,
real stylesheet and real adapter compilers. BaseUI/shadcn across3profiles at
16.5/1.45 yield ordinary p/h2margins0. An independently predicted my2 top margin
is16.5×1.45×.5=11.9625px; explicit style bottom11 wins. Explicitzero wins and a
normal author class can set17px. Managed Heading+p+p wrapper and raw semantic
reference have equal heights and all margins in each profile. Badge defaults
center with5.98125pxgap; passed style flex-end/gap9 wins. No page errors.
review-app-fixture-result.json retains all measurements. These fixtures isolate
CSS priority; they do not certify chosen font outlines or native paint.

## SSR harness finding and repair

The initial registered post-fix margin failures were real oracle failures but
were not a failure of product margin reset. The exactcompact14px/inter/1.1
case was traced through actual current client and renderDemoMarkup source,
including Chrome CDP CSS.getMatchedStylesForNode. Raw evidence is
review-app-existing-result.json and review-app-existing-ssr.html.

`<style>{packet.css}</style>` in React18SSR escaped29greater-than,10less-than
and56quote characters as entities in CSS raw text. The browser does not decode
those entities in style content. For example `:scope .type-flow &gt; :where(...)`
was parsed into a broad :where(...) rule. CDP shows those malformed rules
matching the ordinary outside-prose p/h2. The final p bottom rule became bare p
with7.7px; the top became the profile offset -2.44844px. The h2 got-2.75418px
and12.6458px. Client of the same fixture correctly had0margins.

Root repaired only trusted fixture CSS serialization to raw style insertion.
Independent recheck uses the same source/matching probe, preserved separately
as review-app-ssr-fixed-probe.cjs/result.json and review-app-ssr-fixed.html.
Ordinary client/server margins are0; explicit margins remain0top/11bottom in
this witness; both managed wrapper/raw references retain matching corrected
margins and positive height. Original RED evidence is preserved. Setup attempts
with standalone Vite SSR/CJS and duplicate React failed before measurement and
are setup failures, never kills; the successful independent bundle deduplicates
React to the app copy and bundles its dependency graph.

## Oracle challenges and disposition

1. Default Badge law originally contradicted allowed explicit style overrides.
   The generated legal flex-end/gap9witness worked in product. Root qualified
   the default contract and added authored/default histories and observations.
2. Explicit margin grammar originally covered only mt. Root added mt/my,
   Heading alongside Text, managed Heading and explicit managed spacing; ranges
   now truthfully state the update phase can reach20.5px.
3. Relational raw prose needs nonempty structured observations. Root added row
   counts, finite values and positive geometry, with wrong-data calibrations.
4. Selected source regressions now reject authored mt/my and Badge override
   loss as well as the original UA margin/dot-top/gap regressions. These are
   selected faults, not full CSS or entire-wrapper mutation coverage.

No relaxation of typography/profile/spacing laws is required for this repair.
Before implementation RED is retained in red-live (32/54failures on old code).
Intermediate green/guarded failures stay as history, not final passing evidence.
The final-decoration run afd08e854e30 currently records90pass,7kills,0gaps,
0crashes but4nondeterministic routes. Root has been notified explicitly.

## Checklist v1 assessment

ORC001authority is Kyle's screenshot/default-spacing request and existing
explicit-margin/managed-prose promises; no new engine sizing law. ORC002model
uses authored rhythm arithmetic and independently rendered raw semantic CSS;
it does not import wrapper spacing helpers. ORC003responsibilities/prose are
separate and updated with overrides. ORC004bounded fonts/sizes/leading/profiles,
updates and margin-kind/step contributions are stated; invalid negative spacing
and arbitrary unsupported variants are outside this finite grammar. No quiet
narrowing of the prior25run fixed/random budget was found. ORC005real client
and actual SSR wrappers feed the same sampled observations at every settled
phase; corrected CSS text is necessary premise transport, demonstrated above.
ORC006original/nearby selected faults and wrong-observation calibrations reject;
setup failures remain separate. ORC007fixed/random properties use the same
budget and replay machinery, but the4reported nondeterministic routes remain
an outstanding repeatability qualification. ORC008no new mutable model state,
only input-predicted phase arithmetic. ORC009vocabulary maps direct wrapper
props/DOM observations; raw prose relation is explicit. ORC010existing shared
history ownership/cleanup retained; my independent probes close browsers in
finally. ORC011real app DOM reset-removal control independently isolates UA
margins; exact CDP stylesheet matching independently isolates SSR corruption.
ORC012this record+hashes ties findings to uncommitted source; archive with final
slice evidence. ORC013zero/positive spacing,default/authored Badge and phase
updates supply distinguishing witnesses. ORC014actual rebuilt four-host app
receives the wrapper/CSS premise; not native paint/full Unicode/cross-OS.
ORC015constructed states include hosts,profiles,zero/explicit,updates,mt/my and
Badge authored/default; root retains measured campaign reach. ORC016oracle
file contains registered properties, not example unit tests. Remaining browser
and broader wrapper coverage stay explicit rather than claimed complete.
