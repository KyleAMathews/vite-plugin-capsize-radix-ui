# Native MUI responsive invariant deletion — November 25, 2026

MUI's responsive typography roles now omit repeated normalization formulas that the same original base role/selector already supplies. Complete base roles remain available to every native consumer. Ordinary source ratios, family/weight, authored size/leading/profile, code captures, component slots, callbacks, native sx/ownerState evaluation and query order are retained. No CSS rules move across Emotion consumers, caches or style-unit boundaries.

The private helper scans the original role snapshots for single literal values among the 29 selected normalization names, then requires an exact own-property witness at the same base path. It copies patches rather than mutating base data. Conditional-only paths stay conditional; changing values are retained; opaque arrays/functions/nonplain objects/nested query records disable this optimization. This is a controlled producer optimization, not a public arbitrary-Emotion parser.

## Measured result

The fixed three-snapshot full MUI fixture changes **5,405,005 → 3,802,385 raw bytes**, removing **1,602,620 bytes (29.65%)**. Native SSR changes 5,082,618→3,479,998; scoped core is unchanged. Minified full output changes 5,359,831→3,757,211; gzip 191,711→144,951. Brotli increases 22,275→23,776, so the raw/gzip result is not a universal compressed-size improvement.

Scalar MUI stays1,843,076 bytes. All seven other benchmark outputs are byte-identical, including Radix/BaseUI/shadcn and MUI scalar. The fresh before benchmark substitutes the exact frozen pre-refactor MUI source while using the same current inputs; its report records the actual substituted hash and execution script. Its CSS matches every prior grouping-checkpoint artifact. All canonical after artifacts match the scratch prototype bytes. The only production source/input changes are MUI assembly and the new helper; other compiled source hashes agree.

The original full MUI denominator remains5,560,204 bytes and the 50× target 111,204 bytes. Radix/BaseUI/shadcn targets 18,508/9,581/21,625 are also unchanged. This is partial progress, with substantial scalar/native repetition still open.

## Oracle-first receiving

The original four-host SSR recipe receiver used system fonts. Before changing production it retained its 96 existing histories and appended 12 MUI histories: viewport/named container × six independent compiler-metadata regimes (all, none, regular-only, bold-only, original-body-family-only, original-heading-family-only). Four exact upright 400/700 Work Sans/Source Serif files stay loaded. Roles/weights swap at 600px, return at 900px and restore the original state on returning to 599px.

Known body, heading and native small-Button glyph runs are compared with independently predicted appearance-scaled em and font-file shaping, including observed native tracking/kerning/text-transform context. The expected glyph magnitude does not come from production's CSS font-size. This preserves valid normalization mechanisms. Missing evidence requires finite positive fallback and visibly unverified exact-face/aggregate status/provenance, rather than inventing an exact normalized size. Leading, paragraph relationships, native gaps and input/frame geometry retain their independent reference expectations. Original native margins and paragraph modes stay in the unchanged grid.

Actual injected font byte hashes are checked against measurement identities. The driver records real compilation and layout checkpoints separately. Compilation failure is a product result; browser/font/cleanup failures remain receiving/setup errors. No CSS selector spelling, declaration expression, rule layout, patch-key shape, callback-array depth, generated class name or style-tag count is a correctness law.

## Evidence

- Initial unchanged recipe baseline 198/198 and native/responsive-edge baseline 1,185/1,185 pass. The latter is baseline evidence, not an after-run claim for those 1,185 checks.
- The expanded receiver passed 225 before production adoption; independent review then strengthened independent glyph sizing, aggregate status, upright style and failure classification.
- The final source-bound oracle pair passes **227/227 before and227/227 after**, with identical test names/statuses and seed20261125. The before pair uses a logged SHA-bound frozen MUI module; the after pair uses canonical source. Earlier 227-check before/after runs are retained separately.
- All five new source calibrations and original controls pass. The observed source consumers are body1, h1, native small Button and fixed native Input/frame geometry. Other role variants retain the complete-base argument and their existing owners; this slice is not exhaustive receiving for every variant.
- Authored run`46822f04898f` executes three wrong production designs: dropping responsive family, face correction or line height. All three are rejected by the registered **native responsive relationships** law on a measured-source viewport history. The focused baseline passes 2 tests with 225 unselected; no nondeterminism or production crashes. The report's 0 gaps applies only to these three selected faults, not the full automatic mutation inventory.
- Source/receiver TypeScript and changed-file lint pass. Public JS/DTS entries and bundled standalone DevTools build; the local demo is rebuilt. All 63 frozen study files match their prior manifest.
- Two independent final reviews and the earlier findings/addenda are included. The local append-only review ledger and feedback log stay local and are excluded.

## Retained failures and corrections

The initial 24 source histories failed before layout because the harness forced every registered font to load, including Radix's unavailable local Segoe aliases. Those are setup failures, not product RED or semantic kills. Restricting readiness to the four controlled source families yields 24 selected passes; the final model/control repairs then pass the full 227.

A deliberate provider-failure control now reports `Error: SSR receiving/setup failed`, with successful compilation and `compileError:null`. It does not produce `OracleViolation`. The original ownership syntax`#toString`also caused a mutation-run refusal before execution; the class-qualified`#Typography.toString`run supplies the actual three kills. Refusal and setup records are retained without recrediting them as product failures.

The prototype's generic measurement report originally hashed the physical canonical module while substituting scratch source. Its explicit projection record corrects that interpretation; fresh frozen-before and canonical-after measurements now identify their real source content and match the prototype artifacts. No virtual-source hash is presented as an unmodified on-disk run.

## Limits and next work

The new source cases are compact-profile, gap-mode, omitted-margin MUI scenes with two families/upright 400/700. The original grid covers other paragraph/profile/native-margin cases, but not their complete cross-product with partial metadata. Other source metadata combinations, host adapters, italic/variable faces, loading/fallback transitions, arbitrary CSS and cross-browser/OS remain open. The older documentation's ordinary-physical fallback wording and the finite-only premise should be reconciled before claiming a broader fallback-policy change; production fallback behavior was not changed here.

Static native component slots and callbacks were not pruned. The source value scan covers role snapshots; current native slots use the same expressions and the unchanged callback supplies margin/code/pre handling. Future broader producers require renewed proof. Native same-scope cross-framework token consumers are also a research boundary before adapter-token specialization; separately marked mixed scopes do not by themselves establish that case.

The separate representation-gate audit maps 15 remaining structural correctness gate families to their intended behavioral replacements. Those older gates are not made behavioral merely by this receiver repair. Continue that migration, source-metadata receiving across adapters, native scalar/slot factoring and the original 50× goal. Deferred renderer/platform/observer choices remain in the help log and are not gates for independent work.

No package dependency/lockfile, sizing study, apparent-size formula, browser floor, public theme API, source font asset or publication changed. No commit, push, external upload or release occurred.
