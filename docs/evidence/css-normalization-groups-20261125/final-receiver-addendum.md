# Final receiver review addendum

The narrow enforcement additions address the pending ownership, short-leading reach and root/style calibration findings from `final-receiver-review.md`. The behavioral gate remains appropriate: no new selector, declaration-map, formatter, wrapper or byte-layout requirement was introduced. I found no new blocking defect in this follow-up source/evidence review.

This addendum updates that review; its other limits remain. I read the changed oracle sections and saved evidence only. I did not edit production/oracle source or run browsers, tests or mutations.

## Changes verified

- The shared `short-leading` state has a constructed legal history with both body and heading modes numeric and both ratios exactly .5. Its reach predicate checks those actual settings. Saved before/after logs show the CSS-handoff history entering this state in both fixed and random campaigns. The legal range and comparison tolerances were not narrowed.
- CSS handoff explicitly owns `stylesheet.ts#renderScalarStylesheet` and `stylesheet-groups.ts`; utility receiving also owns those paths. These are genuine receiving owners of the changed behavior, rather than a helper test reproducing the implementation.
- `different route root origin` corrupts only a CSS route's recorded document origin at `rendered`. `different route resolved font style` corrupts browser-resolved target font styles there. Both pass calibration, demonstrating that the route comparison rejects those wrong observed results.
- The existing common-mode profile, common-mode leading and route-geometry calibrations remain. The independent numeric model and the production grouping/receiver files are unchanged by these narrow oracle additions.

## Updated saved results

| Artifact | Result | Interpretation |
| --- | --- | --- |
| `behavior-before-boundary.json` |184/184|The final strengthened facade property passes with the frozen old emitter. |
| `behavior-after-neighbors.json` |402/402|Final facade184 plus218 surface/config/source-identity neighbors pass with grouped production. |
| `behavior-whitespace-boundary.json` |184/184|A different emitted whitespace representation passes the full final facade property, including short-leading histories. |
| `semantic-gaps-executed/results.json`, run959187685426 |4 authored production defects killed|Actual registered receiving evidence for the four named faults below. |

The218 neighbors break down as public surface83, integration configuration63 and font normalization72. The two new root/style calibrations appear as passed CSS-handoff calibrations in both final before and after evidence. These numbers are reported from saved artifacts, not reruns by this reviewer.

## Authored production-defect evidence

Run959187685426 is explicitly a partial, selected authored-mutant run against `stylesheet-groups.ts`, using the utility oracle and a focused configuration. Its unchanged-production baseline passes4 tests, with734 unrelated tests deliberately unselected. The report records no nondeterministic routes or crashed production. Each selected defect is killed by `role fidelity`, first at the semantic utility fixed-seed20261123 `native-sized emphasis` history:

| Authored defect | Incorrect behavior distinguished |
| --- | --- |
| `normalization-at-root-only` | Evaluates normalization on an ancestor instead of original local source/weight boundaries. |
| `unit-scale-instead-of-active-expression` | Discards local source-face correction by substituting scale1. |
| `omit-strong-contributor` | Deletes original local declarations while omitting the emphasis contributor from the grouped output. |
| `over-delete-source-weight-flags` | Deletes font/source weight flags along with moved normalization properties. |

The source's registered utility driver observes the actual browser result at `mounted`, and that check reports `violation('mounted', ..., 'role fidelity')`. The framework results record these four outcomes as law kills on a reproducible route, rather than timeout/setup/runtime failures. This is stronger evidence than the earlier structural engineering differential or trace calibrations.

The report's “0 gaps” applies to these four selected authored defects. It does not constitute a complete mutation inventory or establish every grouping guard, selector acceptance boundary, source-evidence combination or native integration. No broader closure claim is warranted from this run.

## Representation freedom and the minifier result

The whitespace-only control uses an alternate scalar return path with esbuild `minifyWhitespace:true`, `minifySyntax:false` and `minifyIdentifiers:false`. Its184/184 result is positive evidence that the gate permits a different CSS representation. The property does not compare the alternate stylesheet text with canonical text.

Full esbuild `minify:true` initially passed170/170, but the final184-case campaign found a real observed receiving difference in a generated legal case. The saved failure is replayable: base9px, ratio1, numeric leading.5 in both roles, zero lower profile, and a tiny positive bleed `1.0000000000000002e-10`. The diagnostic replay records `flow-first` baseline154.34375 versus153.96875, a .375px difference, with the failure correctly reported at `rendered`.

Retaining this as negative evidence is correct. It is an alternate compiler path that changed the measured result; it is not proof that the canonical grouping regressed, nor a reason to relax tolerances or require a particular CSS spelling. This follow-up does not identify the minifier/browser root cause. The successful whitespace control demonstrates one allowed representation change, while the failed full-minification experiment remains a separate unresolved optimization experiment.

## Remaining boundary

Partial source-evidence receiving remains explicitly open for the next task. The four actual kills above use an existing measured-source emphasis history and do not establish behavior when regular/bold evidence is independently absent, partial or ambiguous. Missing reference-table evidence is still a separate dimension. Full gap closure, arbitrary-font paint, browser/OS portability and the original50× objective are not established by this slice's results.

For checklist v1, this follow-up closes the previously identified ownership/observation dispatch issue (ORC-005), adds required boundary reach (ORC-013/015), and supplies real production-defect evidence plus the additional calibrations (ORC-006). It strengthens, rather than narrows, the grammar (ORC-004), and preserves the permitted implementation forms (ORC-001/002/011). The earlier full checklist disposition otherwise stands, with the updated bounded evidence above.

## Reviewed hashes

| File | SHA256 |
| --- | --- |
| `src/typography/stylesheet-groups.ts` | `c99d2a9382d71664a3811460cb6d2f934b2909fb4a4a527f4f9572c10128808f` |
| `src/typography/stylesheet.ts` | `2b093c7f70c7de8bbfcc24817fb4e5093d1336c2f3d4c8443c112e2b7369d3b8` |
| `oracles/facade-rendering.ts` | `00861daf98ed629b077da8df8019ea55e472fe16b5b4991639665d89bb502f76` |
| `oracles/typography.oracle.test.ts` | `89e86262dab39623426decd3ebf5b5814067ae0bd790304d9702cd64b572321f` |
| `oracles/utility-integration.oracle.test.ts` | `924f619ace5e83ba1202ebdc8636a69279afddd7effaa4be4d931bbc7eb26d06` |

No additional product law or user approval is required for these enforcement changes. Continue to report the measured preservation and four selected defect kills precisely, with the remaining source-evidence dimension open.
