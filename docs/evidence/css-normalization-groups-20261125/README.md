# Local normalization grouping and behavioral CSS handoff — November 25, 2026

The scalar serializer now shares identical normalization declarations across their original matching elements. Source-face formulas still resolve locally. This reduces repeated CSS without moving declarations to an ancestor or changing typography size, leading, profiles, spacing, supported overrides, query scheduling or public tokens. Native Emotion output is unchanged.

The existing facade handoff oracle now observes browser rendering from independently serialized public JSON, `toString()` and `createStyles()`. It compares text/element geometry, document origin, resolved fonts/styles/colors, line heights, exterior reserves and authored padding. Numeric/provider checks independently anchor its expectations. CSS rule structure, selector spelling, declaration expressions, grouping and formatting are not observations in this repaired handoff oracle.

The receiver uses ordinary inline text in targets and an isolated large-leading baseline ruler. It checks sensor noninterference and requires numeric .5-leading histories for both body and headings, preserving the entire original range and .05px geometry tolerance. Additional calibrations distinguish route displacement/style changes and common-mode leading/profile errors. No typography policy was revised.

## Fixed-fixture CSS sizes

| Adapter | Before this slice, raw | After, raw | gzip before → after | Brotli before → after |
| --- | ---: | ---: | ---: | ---: |
| Radix | 925,412 | 646,526 | 42,747 → 37,185 | 14,252 → 14,160 |
| Base UI | 479,056 | 323,857 | 22,167 → 18,245 | 7,528 → 7,561 |
| shadcn | 762,599 | 607,400 | 32,398 → 28,292 | 10,009 → 10,004 |
| MUI core + native SSR | 5,560,204 | 5,405,005 | 195,551 → 191,711 | 22,240 → 22,275 |

These are three-snapshot responsive outputs with fixed font/theme/native fixtures. shadcn's original planning denominator remains 1,081,268 bytes; the prior slice removed early duplicated core output and repaired 2xl selector escaping. Raw/minified/gzip savings do not guarantee a Brotli improvement. All final benchmark CSS hashes match the tested post-grouping checkpoint; before/after reports retain every metric. No font bytes are embedded or included here.

The original 50× raw targets remain unchanged: Radix 18,508; Base UI 9,581; shadcn 21,625; MUI core + SSR 111,204 bytes. This slice does not achieve them.

## Behavioral evidence

- Same-seed integration/responsive checks: 1,210/1,210 before and after; four-host responsive recipes: 198/198 before and after.
- Final strengthened facade oracle: 184/184 on the frozen old emitter; the same 184 plus 218 API/configuration/source-identity neighbors pass after grouping (402/402).
- A whitespace-only alternate emitter passes all 184 final facade checks. This is a concrete accepted alternate serialization, not a CSS text comparison.
- Four deliberately incorrect implementations are rejected by the registered general role-fidelity law at the mounted browser checkpoint: root-only normalization, unit-scale substitution, omitted strong contributors and deleted source/weight flags. Run `959187685426` is explicitly partial: four selected constructed receiving tests, four authored faults, all four killed; no crash/setup/timeout outcomes. It does not close the full automatic mutation inventory.
- Code rendering and built public package neighbors: **661**/**661** pass. Source and receiver TypeScript checks and changed-file lint pass. The local demo was rebuilt with this emitter.

The production refactor concerns only the scalar serializer/helper. The two final independent review addenda found no new blocking source issue in this bounded change. Earlier reviews, current source snapshots, content hashes, exact histories/replays and raw results are retained. The private append-only review ledger and feedback log remain local and are excluded.

## A useful rejected optimizer alternative

Full esbuild 0.27.2 syntax minification passed the earlier 170-case receiver but failed the final campaign, 183/184, at a legal fractional boundary. The replay observed a .375px flow-line displacement at unchanged tolerance. Exact original/alternate CSS and a tiny isolated diagnostic identify a numeric corruption: `1.2e-10px` becomes `1.2e-1px`; the longer generated mantissa similarly loses the final exponent zero. The integer-mantissa neighbor `1e-10px` and whitespace-only transform preserve the value.

This is negative evidence for that optimizer path. Full minification was not adopted, canonical production passes, and no tolerance/domain was changed to accept the faulty transform. This is not a browser font-size diagnosis. Earlier review addenda predate the isolated root-cause diagnostic and correctly make only the rendered-difference claim.

## Remaining work

Partial source-metadata receiving remains open: fixed loaded assets with all/no/regular-only/bold-only/body-only/heading-only compiler evidence. Complete known faces must keep their normalization and provenance; missing faces remain visibly unverified and keep the existing finite fallback contract, with no new exact appearance promise. The design is retained for the next slice.

The older public-surface oracle still pins internal selectors and some declaration spellings. Its current pass is an API/provider neighbor, not proof that every existing oracle already permits representation freedom. Audit and replace those structural correctness gates with equivalent public behavioral coverage before deeper emitter restructuring. Other future reductions include guarded responsive declaration removal and MUI per-slot repetition while preserving callbacks, ownerState, insertion and style-tag boundaries.

Broader browser/OS, fallback, native-input and automatic-mutation gaps remain open. Deferred renderer/observer/platform choices are not approval gates for this independent work. No package dependency/lockfile, font-study fit, browser floor, publication, commit, push or external upload changed in this slice.
