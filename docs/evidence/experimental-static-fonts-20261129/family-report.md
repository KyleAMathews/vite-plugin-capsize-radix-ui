# Current status — valid-font codec repair, 2026-11-29

The new bounded repair is documented in
[codec-isolation-20261129/REPORT.md](codec-isolation-20261129/REPORT.md).
Concurrency/owned-operation checks pass 20/20; the family receiver passes 80/80
against the repaired dependency. Six existing native-input outputs are byte-identical.
The selected nine codec faults yield eight kills and one open final-decode
observation gap. Source is frozen for independent review; no whole asset audit
or canonical adoption is claimed. No additional campaign is running.

The remainder is the historical November 28 family candidate report, including
its old dependency identity and 81-fault result. A copy of that report before this
addendum is retained under codec-isolation-20261129/before/.

# Prepared static family handoff

The writable candidate adds `src/typography/static-font-family.ts`. It takes a
nonempty static face set with explicit `experimental-upm-v1` selection, snapshots
all input storage before suspension, and returns one deterministic CSS alias,
per-face final assets/provenance/byte counts and aliased final measurements for
ordinary Typography. Each WOFF2 keeps its own private embedded identity. Missing
or failed members and ambiguous duplicate slots return whole-group unverified
results with the original requests. No unprovided slot is inferred.

The single-face module, source compiler, build exports, runtime engine, themes,
rendering formulas and tolerances were not edited. `FAMILY-USAGE-PROPOSAL.md`
contains the proposed additive build exports and caller registration example.
`FAMILY-PLAN.md` was written before the new oracle and production files. This is
a new optional capability; the missing preexisting symbol was not called RED.

The five registered properties reuse the approved exact-resource/family,
final-byte, once-only and visible-unverified laws. Their model reads independent
fontkit outlines and source fixture identities, predicts integer UPM and uses
the adopted direct-ratio appearance equation. It never imports production
calculations. Checks compare slot sets, final-byte hashes and measurements,
original provenance, input snapshots, stable set identity and actual unmodified
Typography source/code results. Private alias spelling and output order are free.

**Final validation: 80/80 checks pass; 81/81 faults are rejected, with zero gaps,
crashes or nondeterministic results.** The 81 faults comprise 72 automatic and
nine self-generated semantic source faults. All six bound calibrations pass:
dropped face, wrong aliased anchor, colliding alias, borrowed nested descriptors,
partial-ready result and wrong source correction. Exact-handoff reach is eight
singleton/six four-face histories; snapshot reach six mutation/eight unchanged;
engine reach eight missing-variant/six complete histories. Final receipts are
`family-gaps-final-source/summary.md` and `results.json`.

The gap loop first added valid absent-descriptor/no-range histories. Its first
completed full audit found 76 law kills and six gaps: missing residual metadata
could pass a NaN comparison; missing provenance/byte counts and missing status
could throw in the oracle; two inclusive style-comparison changes were not
distinguished. Required-field/finite checks and sanitized error observations
addressed the four observation gaps. A standard English `localeCompare` replaced
the two nested style comparisons with the same ordering for every normal/italic
pair; `family-sort-truth-table.json` retains all four cases. The strengthened
same-seed oracle passed 80/80 on the old source before this cleanup. The final
audit retains **all 74 prior law kills among 78 shared keys**, and kills all three
new keys. No model or history domain was narrowed. The invalid-request property
also enforces the gap tool's prescribed primitive-work bound of 1.62; this is
not an elapsed-time assertion or a rendering tolerance.

The Node receiving uses the existing `normalizationStatus`, `fontStyle` and
`codeRole` APIs: 400/700 normal/italic select the aliased final resources; singleton
unprovided variants remain unverified; final residual correction is used once;
original code faces retain their own exact resource and source geometry at the
authored 19px and 1.625 leading.

The bounded real-browser handoff passed **12/12 phases**: Inter, Josefin Sans and
Source Serif 4, each with four actual faces, regular/compact profiles and 19/31px.
Installed Chrome **158.0.8127.38** ran on **darwin arm64, Darwin 25.6.0,
Node 24.19.0**, executable `/Applications/Google Chrome.app/Contents/MacOS/Google
Chrome`. In every phase CDP reported the exact per-file private PostScript name
for all four source faces and the exact original-code PostScript names. Computed
source/code sizes and advances exactly equaled independent same-byte raw controls;
line heights matched and `font-size-adjust` remained `none`. This was equality
checking, with no new numerical tolerance. `family-browser.json`, `.log` and
`.cjs` retain all observations and reproduction. Initial sandbox launch failure
(SIGABRT/EPERM) was setup only; the authorized retry completed successfully.
The fresh post-cleanup browser run again passes 12/12. Its complete family
records—aliases, final hashes, embedded names, residuals and byte counts—match
the pre-cleanup records exactly.

Actual font payload costs, separate from emitted CSS:

| Four-face family | Original WOFF2 bytes | Prepared WOFF2 bytes | Change |
| ---------------- | -------------------: | -------------------: | -----: |
| Inter            |               98,928 |               99,304 |   +376 |
| Josefin Sans     |               49,984 |               50,224 |   +240 |
| Source Serif 4   |               83,380 |               83,664 |   +284 |
| Total            |              232,292 |              233,192 |   +900 |

Per-face hashes, embedded names and residuals are in `family-browser.json`.
The common CSS alias adds no bytes to any already-prepared WOFF2. File serving
and registration remain caller responsibilities; no unsupported metric
descriptors or second source normalization step is required.
The twelve emitted theme stylesheets measure 58,588–60,641 raw bytes, with their
per-phase sizes in the browser record. FontFace registration and font payloads
are separate from those CSS counts; no CSS reduction is claimed by this slice.

One fresh-process build-cost observation, excluding fixture I/O and source
hashing, measured four-face calls at 575.5/413.4ms for Inter, 164.4/137.5ms for
Josefin Sans and 270.8/267.3ms for Source Serif 4. Only the first Inter call
includes dynamic codec/parser initialization; the second call of each pair is
warm. These are local observations with no time threshold or speed claim.
`family-cost.cjs/.json/.log` preserves the conditions and unrounded timings.

The initial aggregation implementation used `Promise.all` for face preparation.
All three four-face groups then failed while singletons passed. Changing only
that new call site to sequential preparation produced the passing family result.
The separate single-face repro in `family-codec-repro.cjs/.json/.log` establishes
the underlying codec problem against this copy's unchanged dependency: serial
controls pass; overlapping same-family, different-family and failed-plus-valid
requests corrupt valid neighbors with standalone-SFNT errors; a fresh serial
neighbor after each batch passes. The evidence was sent to the asset owner and
parent. Promotion must use the asset owner's repaired codec-safe dependency and
rerun the family receiver against that dependency. This slice does not claim
concurrent direct single-face calls are safe against the copied version.
Overlapping family-preparation calls also depend on that repair.

Unsupported or uncertified domains: duplicate weight/style subsets, variable
fonts, collections, other single-face unsupported outlines/descriptors, missing
weights and scripts, non-Latin appearance evidence, network load/failure/cache
behavior, browser pixel paint and platform certification, licensing rights, and
hostile accessor/proxy input objects. Only local read-only font fixture bytes
were used. No install, commit, push or publication was performed. The pnpm
launcher tried its configured network bootstrap once and was blocked before any
install; all validation used existing `node_modules/.bin` executables directly.

Whole-source TypeScript, oracle TypeScript, changed-TypeScript ESLint and
Prettier checks pass. `family-source-hashes.json` pins this candidate and the
copied dependencies; `family-refactor-comparison.json` records every shared and
new mutant key. The new helper SHA256 is
`8a5b95a37662b2b60ad2480a992d2433963deca993530bc439ace186be1b720d`.
The unchanged single-face dependency SHA256 is
`323ff291fbd8932796a16c53d0821473b53c4e133901862a9a619e0596561462`.
