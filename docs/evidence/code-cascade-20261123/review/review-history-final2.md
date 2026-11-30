# Independent final2 native code cascade review

November23,2026. Oracle-review skill, checklist v1 and glossary were reread in
full for this continuing review. Read-only review of final source/oracle grammar,
with a small independent native receiving recheck. No shared production, oracle,
docs or study files edited. Source snapshot: review-final2-source/; hashes:
review-history-final2-hashes.json. Raw current-production probe:
review-final2-boundaries.cjs/.css/.json/.log. Earlier defects and failed attempts
remain separately retained in review-history.md and review-history-recheck.md.

## Product verdict and dispositions

All five defects I previously confirmed are repaired in the current source and
my current native SSR/Chromium receiving probe:

| Finding | Current receiving result |
| --- | --- |
| C-H1 weighted Text/Heading merged pre roots | Both retain physical10.1092px and match native descendant advance6.0601942px; no second source-font adjustment |
| C-H2 weighted native Text merged code root | Matches equivalent wrapper's physical25.1113px and within subpixel advance rounding |
| C-H3 native Strong merged code root | Root and wrapper both bold700, physical12.1506px, advance7.296875px |
| C-H4 native Em merged pre root | Root and inner Em both italic, physical10.1092px, advance6.065231px |
| C-H5 foreign outer code ancestor | Marked inner Josefin bold matches isolated inner theme exactly: cap adjustment0.876935,advance7.890625px |

Inverse native Text inside inline code also matches the merged root's
physical25.1113px/advance15.07896px in my probe. The author has expanded all16
Text/Heading × code/kbd/samp/native-Code × normal/italic inverse forms, and
preserved a specificity regression where an inline reset wrongly wins beneath
pre. I found no new product defect in this final2 bounded receiving pass.

These probes use actual installed Radix SSR output, exact loaded WOFF2 resources
and production Typography CSS compiled read-only to scratch. The actual source
is tested; final2 results contain no external candidate CSS rewrite. Limited
font coverage and missing-italic fallback in this small probe do not certify
all weights/styles/families; the full registered campaigns remain responsible
for those broader claims. Physical advances subtract native letter spacing.

## Laws, independent model and grammar

The adopted laws remain unchanged: native requests precede one inline code
substitution; blocks retain authored reference physical size and line height;
explicit weight/slant remain available; marked scopes own their typography.
No perceptual sizing, study anchors or policy changes were used to make the
implementation pass.

Code model derives physical em from independent font-file outlines and familiar
reference inputs, then requested-face advance. It does not import the source
normalizer selector or reproduce the new codeOwner classification. New root and
inverse forms are mapped onto the same source-role and emphasis/substitution
paths; pre forms use the block physical size and authored line-height model.
The check continues to accept valid CSS representations by checking family,
weight/slant, physical advance and line spacing, not a literal nominal font-size
or required font-size-adjust string.

All prior generated font/weight/order/history dimensions remain. Every scene
mounts the root/inverse form matrices, so they vary with native weights, code
faces, source roles, sizes and updates. Block-root Strong/Em and outer-emphasis
wrapping-pre are contrasting witnesses: explicit slant on pre remains available,
while an outer ancestor must not change the independent block default. Reach
has an actual rendered merged-root witness, and each added role is compared by
the existing checks rather than being merely mounted.

Shared scope grammar now has720bounded cases: prior120host/order/popup/target
histories × div/pre/code/kbd/samp/native-Code ancestor forms. No previous history
was removed. Original four phases remain, followed by a child-only Josefin
family update and restore. Josefin distinguishes normal/bold correction metrics;
Inter/Work Sans alone could conceal this bug. The arithmetic model assigns each
area its own authored values without production output. All six snapshots check
seven semantic/native roles, including bold and italic, and isolated-vs-nested
style/geometry. Relative text and label positions are compared locally; marked
root positions remain a containing-layout freedom. Native label calibration
now resolves its case by semantic plan predicate instead of a fragile index.

The scope-relative codeOwner guard lets a marked inner theme normalize its own
source face while keeping local code roots/subtrees owned by code. Flat toJSON
retains its existing flat structure and own-scope behavior. Parent explicitly
clarified that raw flat CSS does not promise nested isolation; that promise is
on scoped serialization and adapters. No flat nested-isolation claim is made.

## Retained RED/GREEN and mutation evidence, carefully bounded

- root-red2: expanded native code-root receiving fails before root repairs.
- block-emphasis-red2: pre-root native Em slant fails before explicit pre slant.
- block-inverse-red: inverse native forms expose inline substitution/block
  precedence before the descendant reset/specificity repair.
- scope-code-red3: four Josefin nested-code scope cases fail under the unbounded
  code-ancestry guard. The earlier noncontrasting Inter/WorkSans scope attempt
  was not evidence of closure and is not promoted to that status.
- root-green6: nonprovisional partial replay,2baselinechecks,615skipped;
 3/3authoredfaults rejected at registered lowercase/block laws,0gaps. This
  covers merged pre italic loss, omitted inverse substitution, and reset
  specificity overriding block physical inheritance.
- scope-code-green: nonprovisional partial replay,4baselinechecks,721skipped;
  original foreign-code-ancestry fault rejected by scope independence,0gaps.

Those reports were read directly. They are targeted evidence, not full-property
campaign results. The combined full campaign was still running when this report
was written. No competing full campaign was started by this reviewer. Final
closure evidence must retain its final unskipped campaign and complete mutant
outcomes; blocked mutants, setup failures or timeouts do not count as kills.

## Validation issue and ownership clarity

Independent current TypeScript command failed:
node node_modules/typescript/bin/tsc --project oracles/code-roles.tsconfig.json
--pretty false

TS2345 at code-fixture.tsx463:62: CodeScene.mui is typed object, but the native
callback transport requires Record<string,unknown>. This was reported to the
author. It is a transport typing issue, not a changed typography law or browser
failure. Resolve the packet type and rerun before calling this slice fully ready.

Per-property ownership could be clearer: shared scope now judges
fontNormalizationRules but does not list it; lowercase now judges
createCodeStyles but does not list it. Registered routes can reject faults in
the combined campaigns, but naming those exact functions aligns responsibility
with the new enforced behavior. This is an ownership clarity note, not evidence
that the observed registered kills are invalid.

## Checklist v1 final2 assessment

ORC-001: adopted authority and explicit bounds retained. ORC-002: physical and
scope models independent of repaired semantics. ORC-003: prose includes root,
inverse and block-emphasis forms; mechanics remain separate. ORC-004: original
histories preserved and matrices expanded, no filter or budget reduction;
role/ancestor axes have concrete distinguishing witnesses. ORC-005: actual
production styles/native components/loaded fonts, per-phase observations
compared. ORC-006: wrong designs and original faults retained; targeted kills
read directly, full run pending. ORC-007: same25-run fixed/random property
campaigns retained; scope uses bounded enumeration. ORC-008: no new stateful
semantic model or merged-state change; phase continues to be authored input.
ORC-009: source/code/pre/native-root mapping is explicit. ORC-010: shared scope
failure conversion remains outside session manager and preserves partial
snapshots/errors; existing code driver lifecycle was not changed by this slice.
No fresh cleanup defect is established here. ORC-011: native root vs wrapper
and scope isolated-vs-nested receiving independently corroborate arithmetic.
ORC-012: final versioned record must include full results plus raw before/after
and this review; this scratch file is not the final versioned closure record.
ORC-013: original/partial/final boundary witnesses distinguish roots,
descendants, inverse wrappers and foreign ancestors. ORC-014: real native SSR/
browser receiving for controlled premises; native full popup lifecycle,
font loading/fallback stability, cross-OS and all-glyph paint remain unverified.
ORC-015: existing required states retained and actual merged-root receiving
state extended; six scope phases/ancestor states declared. ORC-016: no ordinary
example unit tests inserted in oracle files.

Bounded verdict: no remaining confirmed product counterexample from this review;
original findings repaired. Full campaign/mutation completion and the reported
TypeScript validation issue remain required before final readiness is claimed.

## Type validation follow-up

The author changed CodeScene.mui to Record<string,unknown> without a cast or
runtime change. I independently reran both code-roles.tsconfig.json and
mixed-scope.tsconfig.json checks on November23; both completed with exit0 and
no diagnostics. The TS2345 blocker above is resolved. Full campaign completion
and final explicit ownership entries remain pending.
