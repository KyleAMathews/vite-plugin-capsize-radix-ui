# Final scalar-grouping review

No reachable production regression was found in the final grouping implementation's declared domain. It addresses the earlier design concerns: all actual candidate values participate in the guard, selector recognition fails closed for the current producer's vocabulary, bundles retain exact contributor sets and ordinary comma specificity, and expressions continue to resolve on their original elements. Wrappers, registrations, prepared-face scheduling, responsive assembly, and native Emotion remain outside the transformation.

The behavioral handoff is an appropriate replacement for a CSS-shape gate. It now observes document-relative root position, resolved font styling, geometry, line distances, exterior profile, and authored insets. Its current passing evidence supports those consumed behaviors. **Full oracle refactor certification remains incomplete:** new helper ownership/gap accounting is absent, and important receiving distinctions identified below are not required histories. These are enforcement/evidence findings, not a demonstrated grouping bug. Do not repair them by reinstating selector/declaration shape as a semantic law.

This is an independent, read-only review using the installed `oracles-review` skill, its complete glossary and checklist v1, and the refactor-evidence rule in `oracles-design` §7. I inspected canonical production/oracle source and retained artifacts. I did not edit production/oracles, run tests, launch browsers, execute mutants, or install dependencies.

## Evidence inspected

The retained JSON reports independently confirm these all-pass pairs, with matching named tests/statuses between each pair:

| Evidence | Before | After |
| --- | ---: | ---: |
| Final behavioral facade handoff | 170 / 170 | 170 / 170 |
| Headless, utility, responsive, responsive-edges | 1,210 / 1,210 | 1,210 / 1,210 |
| Recipe receiving | 198 / 198 | 198 / 198 |

`before-rendering.vitest.config.ts` supplies the frozen prior scalar renderer through a pre-load override, and the before log records its SHA-256. The final behavioral before/after reports postdate the final receiver/oracle edits; the production helper source predates the receiving/recipe runs. The source grammar retains `runs: 100`, fixed seed `20261121`, `bases: 1`, and the existing constructed histories. Both fixed and random campaign reach appears in the retained logs. This review did not rerun any campaign or compression/size benchmark.

No saved gap-run comparison or executed authored production-mutant result for the new grouping helper was found in this slice's evidence. The earlier `semantic-mutant-candidates.md` is explicitly a proposal list and must not be counted as executions or kills. Structural probes, CSS token inventories, and raw-byte savings remain engineering diagnostics.

## Production reasoning

### Actual-value guard and contributor sets

`serializeStylesheetRules()` gathers own-property indices across the entire scalar map before excluding ineligible selectors. `new Set(...).size !== 1` disqualifies a property with conflicting literal values anywhere in that map. String values retain any literal importance text; there is no computed-value equivalence inference.

The exact 29-name list excludes source/code-owner sub-ratios and typed code lengths. Missing-source numeric Radix root fallbacks therefore cannot be mixed with formula-valued descendants. A property absent on some selector is not added there: grouping partitions are keyed by the exact ordered contributor-index set, and only properties with the same set share a new rule.

All moved occurrences of one property have one value. Other declarations remain on their original selectors in original relative order. A selector overlap can change which equal-valued occurrence wins, but cannot change that property's winning token string within this controlled scalar stream. This is the causal basis for movement; a diagnostic branch-expansion comparison alone would not establish it.

### Selector parsing and specificity

The final recognizer rejects attributes, escapes, nesting, braces, at-rules, IDs, and other characters outside its narrow alphabet. It recognizes only `:scope`, `:is`, `:where`, and `:not`. Although the initial leading check uses `startsWith(':scope')`, the full pseudo-token extraction rejects extensions such as `:scopex`, `:scope-foo`, and `:scope1`; those do not enter a valid partition.

Original selector strings are joined with ordinary commas. Their branches and internal pseudo functions are not rewritten, so each matching branch keeps its own specificity. The vocabulary partition and character gate are appropriate conservative recognition for the current generated grammar. They are not an arbitrary-CSS validity/support parser: malformed parentheses or future functional grammar changes would still require producer-side review. No current legal producer counterexample was found, and no new compatibility floor follows from this optimization.

### Local evaluation, copying, and integration

The union assigns the same expressions directly to the same matching elements. Local source ratios, bold/italic flags, utility sizes, and reference sizes therefore still determine computed values there. No expression is hoisted to an ancestor, and variable references do not depend on declaration adjacency.

The final code uses private shallow style copies and insertion arrays, as recommended. Removing moved keys from those copies preserves surviving property order and leaves public maps untouched. The original serializer is retained unless the complete grouped string is shorter. Its string-length comparison is valid for the current ASCII candidate/selector differences; unchanged arbitrary font-family text cancels. This is not a general UTF-8 size guarantee for future non-ASCII selector producers.

`renderScalarStylesheet()` still calls `toJSON({ ...options, scope: ':scope' })` and then the same `scopeStyles(options?.scope ?? '.typography', css)`. Each invocation remains one scalar scope/context. `@property` entries and their code-length capture declarations are untouched. Prepared face prefixes are assembled by unchanged callers outside this helper. Neither responsive snapshot order nor style-tag/cache boundaries is merged. No additional production simplification is needed for this slice.

## Rebuilt behavioral observation

The authority remains the adopted facade/reference/profile contract, also described in `docs/typography-engine.md`: explicit leading follows reference size times ratio, normal follows exact-size supplied evidence, profiles reserve exterior space, and JSON/string/legacy routes convey the same typography behavior. The user's instruction explicitly permits equivalent CSS representations.

From those inputs alone, the constructed `mixed` history predicts base size **15.5px**, body line height **19px** from the supplied exact-size reference table, h1 size **31px**, heading line height **34.1px**, and `rhythm(.5) = 7.75px`. Its body exterior distances are `1.5 × 15.5 × InterCapRatio + 2` above and `.45 × 15.5 × InterCapRatio + 2` below. These predictions do not depend on selector spelling, grouping, or CSS expression layout.

The driver calls real `Typography` helpers, `toJSON()`, `toString()`, and `createStyles()`. The receiver independently serializes the public JSON result, mounts all three routes in isolated equal-premise documents, waits for readiness, and records data at `rendered`. The check compares route behavior and independently checks authored leading, helper/native size relations, body exterior reserves, and control/inline padding. The public JSON route is a trusted provider for the metamorphic relation; separate numeric/surface/source owners are needed to catch common wrong provider results.

The prior receiver findings are substantially addressed:

- Root `origin` is now retained, so whole-root displacement is observed.
- `fontFamily`, `fontWeight`, `fontStyle`, and `color` are recorded for each target and included in route comparison.
- Baseline markers are outside the targets in a copied-font, large-leading ruler. Before/after target geometry and ruler-marker noninterference are checked, with cleanup in `finally`.
- Expected-ready suppression/malformed packets fail at `compiled`; route/profile/leading/inset mismatches report `rendered`. Genuine browser/setup errors remain runtime failures and must not be counted as law kills.
- Common-mode profile shift, differing-route padding, and common-mode leading corruptions are calibrated through rendered observations. They do not depend on CSS shape.

## Actionable findings

### F1 — Register and judge the new production helper ownership

**Claim challenged:** The passing suites establish the complete required oracle evidence for this production refactor.

**Source:** `oracles-design` §7 requires preservation of killed common keys and action on every new changed-function key. The glossary states that the gap check judges only owned code. `typography.oracle.test.ts` currently owns only `src/typography/typography.ts`; the only existing `stylesheet.ts` owner found is the package identity property's `#scalarStylesheet` symbol. No existing owner names `stylesheet-groups.ts` or `renderScalarStylesheet()`.

**Concrete consequence:** A grouping-only wrong answer can leave `toJSON()` and all numerical helpers correct. The new helper is exercised by receiving, but a gap run will not automatically judge mutations in that unowned source merely because an owning caller imports it. The supplied 170/1,210/198 green results are therefore not the required helper mutation accounting.

**Evidence status:** Confirmed from ownership declarations and absence of supplied slice gap artifacts; no mutant run was performed by this review.

**Repair:** Add the helper/renderer to the relevant existing behavioral owners, collect the before/after shared-key comparison and new-key outcomes, and act on each directive. Use behavioral observations and existing laws. If the framework produces a key for which no valid behavioral kill/removal can be supplied, report that key and evidence as a framework issue; do not create a rule-count, expression-layout, or mandatory-grouping law to make it green. Archive the final source/hash-bound evidence with the change.

### F2 — Require a real missing/partial source-evidence receiving distinction

**Claim challenged:** Current receiving totals establish preservation of the numeric-fallback versus locally normalized-source boundary that motivates the global guard.

**Source:** Exact-source normalization and unmatched-face physical sizing are adopted in `docs/typography-engine.md` and the existing native/source laws. ORC-005/013/014/015 require the premise and its distinguishing observation when that broader boundary is claimed.

**Smallest useful distinction:** Keep the actual loaded source files constant, omit the body normal anchor while retaining a measured heading or sibling boundary, and consume a native size on both. Compare with the complete-evidence history and an ordinary same-face physical-size reference. A wrong implementation that forces the first global numeric `--font-size-N` fallback into all grouped descendant bundles must be rejected through actual size/leading behavior, rather than a formula-string assertion.

**Evidence status:** Source-confirmed coverage distinction. The facade passes no source anchors. Utility/headless drivers always supply `codeAnchors`; their `missing` reference states vary normal-reference completeness, not the normal400/700 source-evidence catalogue. Their missing-medium state is useful but does not reconstruct independently absent/partial normal/bold evidence. The recipe receiver uses unmeasured Arial/system premises. The saved known/missing-body prototype comparison is structural and cannot replace receiving here. No actual failing mutant or new browser observation is claimed.

**Repair:** Extend an existing real-source receiving owner under the adopted law, keeping loaded assets fixed while varying complete/absent/normal-only/bold-only supplied evidence. Require a constructed mixed known/unknown source boundary with native sizing and relevant root/portal or nested scope observation. Preserve existing histories/budgets and compare the same strengthened receiver before/after. This is an enforcement repair, not a new source-normalization policy.

**Additional consumed-token limit:** The final facade consumes nine Radix body-size aliases but no native heading ladder or Tailwind leading ladder. Utility specimens visibly consume `leading-loose` and `leading-none`; the inspected receiving specimens do not consume tight/snug/normal/relaxed as a generated dimension. A serializer-only wrong value for `--leading-tight` is a concrete proposed challenge for the next gap run. Verify which existing owner rejects it; if none does, add a behavioral utility-leading dimension rather than restoring declaration-map checks. This is an unexecuted challenge, not a claimed survivor.

### F3 — Make the short-leading observer premise required

**Claim challenged:** The repaired ruler has required receiving evidence at the retained `.5` leading boundary.

**Source:** This observer was changed because a zero-height marker in the target can perturb short line boxes. ORC-013 and ORC-015 require a distinguishing boundary witness and declared required reach when relying on that boundary beyond incidental examples.

**Smallest witness:** A constructed, numeric body/heading history with both leading ratios `.5`, unequal families, and a ready theme. It should retain the ruler/target noninterference checks and independently observed baseline distances. Keep the legal `.5..2.5` grammar unchanged.

**Evidence status:** The final grammar still permits `.5`, but its declared states/constructed histories contain no short-leading state. Constructed `numeric` retains the witness's ordinary 1.25/1.1 values. Generated edge selection can reach the lower bound, but the retained reach reports do not require or report that distinction.

**Repair:** Add a constructed required short-leading state to the existing handoff histories and run the same strengthened receiver on before/after production. Do not raise the lower bound, filter short cases, or count browser/setup failures as semantic kills.

## Checklist v1 disposition

| Requirement | Disposition for the inspected change |
| --- | --- |
| ORC-001 authority/limits | Existing adopted behavioral law and updated fallback/font-loading limits are appropriate. Do not turn source-shape diagnostics into promises. F2 constrains broader source-handoff claims. |
| ORC-002 independence | Independent literal JSON serializer and browser behavior give a meaningful second path. Direct numeric/profile checks anchor common-mode behavior; JSON provider/source truth remains a separately justified base. |
| ORC-003 responsibilities | Law/model/history/driver/check remain distinguishable, with updated opening prose describing receiving and representation freedom. |
| ORC-004 grammar | Existing domains, fixed seed, budget, and histories retained. No quiet short-leading exclusion found. F2/F3 identify required enforcement dimensions. |
| ORC-005 observation | Public routes and authored behavior reach `rendered`; compiled readiness failures remain at their boundary. F2 identifies a receiving premise still missing. |
| ORC-006 calibration | Rendered common-mode and route-difference calibrations exist and pass in the retained 170-test reports. Executed grouping production-mutant evidence was not supplied; F1 remains open. |
| ORC-007 campaigns/replay | Source retains 100 runs, fixed seed20261121 plus random, framework registration and direct replay. Before/after named tests/statuses agree. |
| ORC-008 stateful minimality | No new product/model state machine; isolated documents and ruler cache are driver resources. State-merge trigger does not apply. |
| ORC-009 vocabulary | Public JSON/API, CSS string, alias, baseline distance and profile concepts are explained without inventing a new production semantic state. |
| ORC-010 fidelity/cleanup | Wrong checkpoint and expected-ready classification concerns are repaired; history/cleanup ownership and ruler `finally` are retained. No cleanup execution was performed by this review. |
| ORC-011 independent formulation | JSON-literal/browser relation plus independent authored expectations avoids copying grouping logic. It does not independently certify a shared wrong JSON/source provider. |
| ORC-012 review evidence | This report records all checklist dispositions and source/evidence limits. Parent should archive it with final source hashes/commit and gap accounting; scratch alone is not a completed versioned release record. |
| ORC-013 boundary witnesses | Existing schedule/normal-reference boundaries remain. Required short-leading and partial-source distinctions remain F2/F3. |
| ORC-014 controlled-premise handoff | Facade explicitly uses fallback fonts and a synthetic exact-size reference table. Complete real-source integration receiving is separate; partial source evidence remains unresolved in F2. |
| ORC-015 declared reach | Existing declared states appear in retained fixed/random reach logs. No required partial-source or short-leading state establishes the additional claims; F2/F3. |
| ORC-016 law-only files | No ordinary example test or CSS-shape assertion was introduced into the final facade oracle. Scratch structural diagnostics are not semantic kills. |

The implementation's causal argument is good and the retained behavioral runs are meaningful. Close the listed ownership/boundary evidence gaps before claiming the full refactor/oracle proof complete. This review supplies no production-defect claim, blanket coverage claim, new law, or approval requirement.
