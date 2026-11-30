# Final MUI responsive-invariant review

No additional production defect was found in the canonical typography-role pruning slice. The implementation preserves complete base roles and local expression evaluation, uses immutable original witnesses and actual-value conflicts, retains conditional-only paths, and leaves component slots/callbacks and their native evaluation unchanged. The final recipe receiver supplies meaningful behavioral before/after evidence for body, heading, native small Button, source metadata and responsive geometry without constraining nominal CSS font-size or private patch layout.

The supported result is bounded: **227/227 final recipe tests pass before and after**, three selected production faults are killed by a registered native-responsive law, and the deliberate provider failure remains a setup error. No full automatic mutant-key inventory or exhaustive native/source certificate is claimed.

This independent review used the installed oracle-review skill and reread the full glossary/checklist v1. It inspected canonical source and saved results only. It ran no tests, browsers, emitter, optimizer, mutation or installation and made no production/oracle edits.

## Production mechanism

The canonical change remains limited to responsive typography-role assembly in `mui.ts` and private `mui-role-invariants.ts`. The retained before/after manifests agree for `typography.ts`, font normalization, text style, code style, scalar stylesheet and scalar grouping sources. No new source-normalization, type-scale, code-capture or CSS-formatting policy is introduced by this slice.

The original base role map is captured before output roles are replaced. A shallow copy is sufficient here because neither pruning nor assembly mutates the referenced base styles: the helper recursively creates new patch records, and the caller replaces each growing role with a new spread object. All original scalar inputs are scanned before queries are assembled, so the witness and invariant decision cannot accidentally include earlier emitted query patches.

Only the 29 explicit normalization names are candidates. A candidate must have one exact string value across the original role snapshots and an exact own-property witness at the same base path. The whole relevant role stream participates before pruning. Thus an actual `A → B → A` value conflict is retained throughout, while a selector/path absent in base cannot lose a conditionally introduced declaration. Ordinary family, line height, ratios, source/weight flags, profile fields and registered code lengths are not candidates.

Removing equal query copies leaves the expression declared on the same original element through its base role/selector. Responsive dependencies still determine that element's final computed result. It is not root hoisting. Base roles also remain complete for Button, InputBase, MenuItem, TableCell and other consumers outside MuiTypography.

Opaque arrays/functions/nonplain objects or nested at-rule records in the scanned role snapshots disable pruning. This is a conservative optimization fallback, not a restriction on legal rendering. Ordinary nested records are the private producer's selector paths; the helper is not a general ThemeOptions/CSS parser.

The earlier proof boundary remains explicit: the invariant scan covers typography roles. The current private component producer uses the same candidate expressions elsewhere, and the unchanged callback contributes margin/code/pre handling rather than a competing assignment to those names. Broader future callback/static-slot pruning must re-establish that premise rather than assuming the helper optimizes arbitrary user interpolations.

Selectors, `&` interpretation, scope wrappers, prepared sources, registrations, query order and component callback composition are untouched. No rules are moved into a shared sheet or across independently generated Emotion consumers/caches. Hashes and tag counts are implementation diagnostics; this review imposes no class-name, tag-count, callback-array, or patch-key-layout law.

## Rebuilt independent receiving observation

The final recipe extension retains the original96 finite histories and appends12 MUI histories: six compiler-evidence regimes × viewport/named container. All four upright400/700 Work Sans/Source Serif assets remain available while supplied metadata varies independently as all/none/regular/bold/original-body-family/original-heading-family.

For example, the `regular` viewport case predicts from authored inputs:

- At599px: body Work Sans400 at reference16, heading Source Serif700 at reference32. Body source evidence is present; heading700 evidence is absent.
- At600px: body Source Serif700 at reference18, heading Work Sans400 at reference36. Evidence availability swaps with the roles.
- At900px: the original families/weights return, with cumulative body18 and heading27.
- Returning to599px restores the initial16/32 references and source roles.

Independent authored body line distances are24/27/27/24px, and heading distances are35.2/39.6/29.7/35.2px at those four representative phases. Metadata readiness follows the exact supplied face, not the fact that a resource is loaded. A selected normal face can have a known glyph-size target even when its role's aggregate status remains unverified because another requested bold/italic face is missing.

The model computes known-face magnitude with the independent direct-powers appearance formulation and exact font-file input, then multiplies independently shaped complete-run advances. It does not read production's correction or browser font-size to select the expected normalized magnitude. The receiver measures the actual `Quiet letters`, `Heading`, and native Button `Go` text runs, including native uppercase/tracking/kerning context. Family, weight and upright style are checked explicitly. This permits a correct alternative CSS normalization representation while rejecting a lost face correction.

For missing-face metadata, nominal size and glyph width remain finite-positive checks under the existing allowed fallback boundary. Leading, spacing, geometry, selected identity, aggregate status and per-face provenance remain independently judged. This is not an exact unknown-face normalization or fallback-paint certificate. The descriptive documentation tension about “physical CSS sizing” identified in the earlier source review remains a reconciliation item; this slice does not silently establish a new exact fallback-size law.

The controlled provider is explicit: hashes are computed from the actual inline font bytes used for receiving and compared with the font measurement resource identities. The driver loads the controlled families, and the receiver verifies the selected family/weight/style provider is loaded. Those premises support this four-face upright fixture; they are not arbitrary font transport or lifecycle coverage.

## Compilation and setup checkpoints

The driver now records `compiled` before receiving begins. Compilation exceptions are observed as failed compilation and become violations at that recorded checkpoint. Browser/font acquisition or cleanup errors remain separate diagnostics and produce receiving/setup exceptions. A completed product result missing a phase remains a layout comparison failure.

The retained deliberate-provider control confirms this classification: one selected test fails with `Error: SSR receiving/setup failed`, `compileError:null`, and the explicit controlled font-provider error. It is not an `OracleViolation`, product RED, or mutation kill. The successful compile checkpoint is retained even though no layout phase completed.

The original `semantic-gaps/` attempt was also correctly retained separately: it was refused before mutation because `#toString` omitted the class qualifier. Canonical ownership is now `#Typography.toString`. The refused attempt contributes no kill or survivor result.

## Final evidence

| Saved result | Supported reading |
| --- | --- |
| `before-recipes-final.json` | Final receiver passes227/227 on unchanged pre-pruner production. |
| `after-recipes.json` | Same named recipe tests/statuses pass227/227 after adoption. |
| `before-native.json` | Original native integration/responsive-edge baseline passes1185/1185; this is baseline evidence, not an after-pruner1185 result. |
| `setup-classification-control.json` | One deliberate provider failure remains a setup/runtime error; not a product-law kill. |
| `semantic-gaps-executed/results.json` | Final partial run46822f04898f executes and kills three authored production faults. |
| `after-size/results.json` and actual saved CSS | All eight canonical artifact hashes/byte counts match the prototype. Seven artifacts match the prior grouped baseline; only three-snapshot MUI changes. |

The selected production faults are:

| Fault | First registered rejection |
| --- | --- |
| Drop changing responsive `fontFamily` | Native responsive relationships, MUI `sources:all`, viewport history |
| Drop changing `--type-font-normal-ratio` | Same law/history; independent source-run judgment |
| Drop changing responsive `lineHeight` | Same law/history; authored leading judgment |

Run **46822f04898f**, seed20261125, is final (`provisional:false`). Its selected baseline passes **2 tests**, with **225 unselected**; it records no nondeterminism or production crashes. All three are registered law kills. The report remains explicitly partial: it is not complete automatic new/common-key accounting and does not demonstrate every invariant name, missing-base path, or opaque-content branch through a mutation.

The corrected source/hash record includes the successful measurement override script. Canonical final measurement removes the earlier virtual-source attribution ambiguity: actual saved files and the canonical manifest were independently checked against the prototype bytes.

MUI three-snapshot full CSS changes **5,405,005 → 3,802,385 bytes**, a raw reduction of **1,602,620**. The scoped core and scalar MUI artifact are unchanged; the native portion changes **5,082,618 → 3,479,998**. Other seven benchmark outputs are byte-identical. These are size diagnostics, not rendering evidence. The fixed original full denominator **5,560,204** and target **111,204** remain unchanged; no50× claim follows.

## Findings, limits and disposition

No further implementation repair is requested by this bounded review. Earlier prototype provenance concerns and the recipe compilation-checkpoint finding are addressed. The selected mutation and setup controls now have classified completed outcomes rather than pending claims.

Important limits remain:

- The new partial-metadata histories are MUI gap-mode, compact-profile, omitted-margin scenes with two families and upright400/700. Original histories still cover other paragraph modes/profiles/margins, but this does not certify their full cross-product with partial metadata.
- The observed source consumers are body1, h1, native small Button and fixed native frame/input geometry. Other variants/roles retain the causal base-role argument and prior owners; these three selected faults do not certify every native consumer or token ladder.
- Widths are599/600/601/899/900/901/599. Equal-threshold and broader schedule behavior remain with their existing owners; no new equal-query browser claim is made here.
- Font-load transitions, arbitrary CSS, cross-OS shaping/fallback, variable fonts, real italic source normalization, and portals outside the container are not supplied by this finite new receiver.
- Opaque/future producer shapes and competing assignments added outside the current role stream require renewed review if that producer changes. No arbitrary Emotion optimization guarantee is inferred.
- No full automatic gap inventory is claimed. The three authored faults must stay labeled selected evidence; remaining unexecuted challenges are not silently treated as kills.

## Checklist v1 disposition

| Requirement | Bounded review outcome |
| --- | --- |
| ORC-001 | Existing native/recipe/source authorities and finite limits are explicit. No exact missing-face size or CSS representation law is added. |
| ORC-002 | Direct-powers appearance and independent font-run advances judge known-face behavior; actual font-size is not the expected normalization target. Input subset construction is a shared premise, not production selection logic. |
| ORC-003 | Opening prose/model/driver/check explain source regimes, independent glyph projection and checkpoints. |
| ORC-004 | Original96 histories preserved;12 source/container cases appended. New combinations and omissions are explicit, with no lowered leading/size tolerance or quiet input filter. |
| ORC-005 | Real public factory, MUI/Emotion SSR and per-width receiving execute; compile and layout observations have separate recorded checkpoints. |
| ORC-006 | Five source checker calibrations and original controls pass in227; three selected production faults are registered kills. Provider refusal/setup outcomes are not counted as kills. |
| ORC-007 | This receiver is a bounded enumeration, not a new generated-domain campaign. Existing generated native neighbors and their fixed/random budgets remain separate. |
| ORC-008 | Source metadata modes are distinguishable input premises, not a new product lifecycle model. Immutable snapshots are private compilation data; no new stateful-law trigger. |
| ORC-009 | `body`/`heading` evidence modes mean original-family catalogues; the model explicitly swaps their active roles by width. |
| ORC-010 | Compilation, layout and acquisition/cleanup categories are separated; the negative provider control confirms the setup branch. |
| ORC-011 | Independent glyph output is a different formulation from emitted values and nominal font-size. It remains finite complete-run evidence for this DOM and trusted provider. |
| ORC-012 | This report scopes paired runs, executed faults, source/size identity and limits. Archive with final source hashes/commit; no exhaustive closure claim. |
| ORC-013 | Below/equal/above thresholds plus return and source/weight A→B→A distinguish the bounded responsive relationship. |
| ORC-014 | Four actual byte identities, controlled loaded faces, target identity/style, and independent metadata subsets make the provider premise visible. No general paint/loading claim. |
| ORC-015 | Enumerated source-state and viewport/container reach is required by the final case set and framework. New partial states are received rather than inferred from numeric-reference readiness. |
| ORC-016 | Cases and calibrations use the existing law/model/driver/check; no private patch-shape or ordinary example assertions were introduced as oracle laws. |

The bounded behavioral and source review supports this static typography-role slice with the stated evidence. Keep the original broader targets and unresolved domains visible, and retain all refused, failed-provider, baseline and final artifacts under their correct classifications.
