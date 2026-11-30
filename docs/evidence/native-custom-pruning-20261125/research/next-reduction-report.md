# Bounded MUI reduction research

Prefer the **any-custom-property simplification of the existing responsive role pruner** for the next production slice. It removes a handwritten name list, keeps the current guards, and leaves every base declaration, selector, element boundary, Emotion style unit, class carrier and callback in place. The bounded four-component SSR output decreases from **330,518 to 289,470 bytes** (41,048 bytes, 12.42%). This is engineering evidence, not a registered receiving result or adoption verdict.

All files here are scratch. No canonical source, dependency or lockfile changed, no browser launched, and no test or mutation campaign ran. The rejected shared-native prototype and its failures remain preserved in `../mui-shared-native-research/`.

## Preferred candidate

`candidate-mui-role-invariants-any-custom.ts` changes the scan from a fixed set of names to `key.startsWith('--')`. It removes the old list and its Set. Everything else in `createMuiRolePruner` is unchanged:

- Scan the complete base and query role snapshots before choosing invariants.
- Admit a property only when every observed value is the same string.
- Remove a query copy only when the base object owns the identical value at the exact same selector path.
- Preserve the opaque guard for nested query records, arrays, non-plain objects and functions.
- Leave ordinary CSS properties ineligible.

Original helper SHA-256: `f9c5cf44279a1fba66cd27fbba2d4465753528202cff31c3bc122cae690808ed`.

Preferred candidate SHA-256: `35d3e972511251dcf9bc3d5327743664305aab0e51f4b82e3d42371e8b1bcfff`.

The intermediate ten-name expansion remains in `candidate-mui-role-invariants.ts`; it saves slightly less and retains a handwritten list. It is not the preferred form.

## Source preservation argument

For each deleted query declaration, the producer still emits the same property/value at the same selector path in the base role. The base rule still applies to that same element while the query is active. CSS resolves the retained declaration against the element's final cascaded dependencies, including source data changed by the query. A query does not give an otherwise identical declaration a separate evaluation boundary. No expression moves to an ancestor, different element, different style unit or global stylesheet.

The candidate does not register properties, alter registration syntax, move sub/sup capture, or replace typed lengths with inherited untyped expressions. If a typed property meets the unchanged guards, its retained base declaration remains on the original capture element and computes there. In this bounded fixture, typed code sizes vary globally and therefore do not qualify. Numeric source-to-code face ratios also remain. General eligibility is a representation choice; these particular counts and spellings are not product laws.

The guards are conservative across all role paths. A different value anywhere in those snapshots disqualifies that name globally; a missing or unequal same-path base witness retains the patch; opacity retains the whole patch. Component-slot styles and lazy ownerState/receiving-theme sx callbacks are outside the role scan and remain untouched. No broader generic stylesheet grouping is proposed: code-relative and source-relative ratios can have competing values in the complete semantic map.

This argument concerns the unchanged factory/native composition path. It is not a proof about arbitrary downstream rewriting of returned objects, arbitrary external cascade arrangements, every host version, or browser geometry. Those do not become new laws or reasons to retain a private declaration merely because it exists today. Existing appearance, source, code and responsive receiving decide product preservation.

The old packet-sheet failures are addressed at the design boundary: no data attribute must traverse a custom component, and no descendant rule moves after authored sx. This is source evidence; this pass did not execute either customization in a browser. Both should be retained as real receiving controls for the next slice.

## Bounded measurements

The SSR microfixture consumes actual `createMuiThemeOptions(...).options` through `createTheme` and ThemeProvider. It renders Typography with the formerly failing equal-specificity sx selector, Button with a caller class, InputBase, and PaginationItem with a className/children/ref-only custom component. One cumulative three-snapshot recipe changes size 16 → 18 → 20px and scale ratio at the final threshold. Exact compiler anchor inputs are supplied. The semantic packet CSS is unchanged between each paired microfixture run.

| Bounded result | Original | Ten-name expansion | Any-custom candidate |
| --- | ---: | ---: | ---: |
| Native SSR CSS bytes | 330,518 | 292,687 | 289,470 |
| Source-relative code alias declarations in base roles | 390 | 390 | 390 |
| Those alias declarations in query roles | 780 | 0 | 0 |
| All custom declarations in base roles | 2,301 | not separately recorded | 2,301 |
| All custom declarations in query roles | 2,340 | not separately recorded | 1,456 |

The broader candidate also removes equal query copies of the code-bold reset, font metric, input family and italic flag: 26 copies of each, in addition to 78 copies of each of the ten source-relative code aliases. The guards, rather than a property-name promise, determine these results. See `any-custom-pruned-property-counts.json` and `any-custom-probe-results.json`.

A separate static attribution parses the retained fixed benchmark's **68 original SSR style units**, keeps each unit and at-rule boundary, and removes eligible exact-base-witness query copies. It projects:

| Stored fixed native CSS | Original | Static projection | Saving |
| --- | ---: | ---: | ---: |
| Scalar | 900,157 | 900,157 | 0 |
| Three snapshots | 2,042,139 | 1,767,471 | 274,668 |

Adding the unchanged old packet CSS gives a projected old total of 2,047,015 bytes, **11.83% below** the retained 2,321,683-byte total. This is **not a newly emitted candidate fixed benchmark**. Emotion identifiers can change, and actual candidate output must be measured before quoting an achieved full-fixture saving. Stored native gzip projects 85,130 → 74,138 and Brotli 17,958 → 17,667; compression savings differ substantially from raw savings. Scalar output is expected to be unchanged because the scalar factory never invokes this pruning path.

This direction is independent of the ordered-ratio arithmetic slice. Do not add its projected saving to any other candidate mechanically; rerun the fixed benchmark on the combined actual source if both are adopted. The original 50× denominator and target remain unchanged, and this report closes neither.

## Alternatives investigated

**Descendant-map commoning within each role.** A small helper combines 40 equal declarations shared by the emphasis and control selector groups. It retains the original class and interpolation, so actual Emotion serialization leaves the equal-specificity authored sx rule last. One map decreases 9,586 → 7,214 bytes. A guarded static projection over retained SSR saves only 80,876 bytes on the three-snapshot fixture (about 3.48% of the old total). Unguarded query commoning is worse because repeated selectors outweigh the smaller query payload. Combining the body and control selector lists also joins their parser-feature failure domains (`:is`/`:not` versus `:where`); receiving and support analysis remain necessary. This is less attractive than the simpler pruner extension.

**Commoning root and descendant declarations.** This gives a larger local opportunity but changes ordinary style-object merge behavior. The actual Emotion serializer probe predeclares a public utility token, spreads a role and explicitly overrides the token. The original root's last declaration is 99px; moving its declaration into a nested `&, & em` group leaves a later 10px root declaration. `aggressive-root-counterexample.json` preserves the CSS. This is a serializer counterexample, not a registered typography-law violation. Do not erase it or turn object layout into a new oracle law.

**Factoring after full Emotion composition.** A host-level transform could inspect an already-composed style unit, including native overrides and sx, before commoning. The current optional adapter imports neither Emotion nor MUI runtime and returns theme options; it has no existing hook to install such a cache/compiler transform. This would require a larger integration design and is not this slice.

## Receiving authority and remaining work

The installed oracle design/review skills, glossary, checklist v1 and design-grammar card were reread. No model or law changes here. None of the mandatory design-grammar triggers fired; the card was also used to compare production structures. The intended relation is preservation of existing named appearance/source/code/SSR laws and legitimate native customization observations, with representation free.

The universal `code-lowercase` statement says “For every measured source role” and owns automatic code sizing across source requests, emphasis and updates. `recipe-receiving`'s native responsive law requires cumulative native roles, leading and geometry at viewport/named-container boundaries without client typography execution. Its authority explicitly says general integration laws apply identically across hosts. `ResponsiveRecipe` accepts TypographyOptions patches. A responsive source role is therefore a missing receiving combination under adopted guarantees, not a new public promise merely because current histories omit it.

Current code receiving runs scalar scenes and describes other responsive sizes as outside its **fixture**. Current recipe receiving resizes actual SSR content and reads source/body/heading/button geometry, but does not observe reduced nested code. Replaying only the existing scalar code campaign cannot exercise query-copy removal. The next work should strengthen receiving autonomously under those existing guarantees, retain all old histories/budgets, and use the independent exact-face model. No new approval follows merely from adding that missing history. A genuinely new promise, if encountered, must be named separately instead of inferred from production.

`responsive-code-receiving-plan.md` proposes the minimal receiving extension, its source/model/driver handoff and useful wrong-design controls. Browser and registered mutation outcomes remain unexecuted. Before adoption: independently review this candidate, run the before/after receiving with real MUI SSR options, exercise the retained sx/class-only witnesses, measure actual fixed output, and preserve applicable existing kills through the changed pruner path.
