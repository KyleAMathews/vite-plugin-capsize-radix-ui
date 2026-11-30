# Final independent review: native MUI custom-property pruning

**No new blocking regression was found for this bounded refactor.** The adopted
helper matches the independently reviewed any-custom candidate. The saved
before/projected receiving preserves its laws and reach, canonical output
matches that projection, and the selected new and retained semantic faults
remain rejected after adoption.

This verdict applies to the reviewed native role-pruning boundary. It does not
establish complete mutation coverage, general override correctness, Firefox or
cross-OS compatibility, font fallback stability, all MUI consumers, or the 50×
size goal. The marked sx mismatch remains an open observation below.

This review read current source, authority, raw saved reports, configuration,
fault definitions, source manifests and actual CSS artifacts. I independently
compared assertion names/statuses and SHA-256 identities using read-only
artifact inspection. I ran no tests, builds, browsers, SSR production calls or
mutation campaigns and edited no canonical files. Saved execution results were
produced by the implementation session.

## Source and contract preservation

Canonical `src/typography/mui-role-invariants.ts` hashes to:

`35d3e972511251dcf9bc3d5327743664305aab0e51f4b82e3d42371e8b1bcfff`

This is the 52-line candidate reviewed in
`../mui-next-research/independent-pruner-review.md`. The old helper hashes to
`f9c5cf44279a1fba66cd27fbba2d4465753528202cff31c3bc122cae690808ed`.
The only intended helper change is replacing the fixed normalization-name list
with custom-property eligibility. Its global singleton-string, exact own base
path and opaque guards remain.

The retained base declaration still belongs to its original native role and
selector. Media/container changes to its dependencies recompute it on that
element. No expression moves to an ancestor, new stylesheet, class carrier or
data attribute. Ordinary CSS properties remain ineligible. Changing values,
query-only paths and unequal/missing base witnesses are retained. Nested query
records, arrays, functions and non-plain objects disable the optimization.
Typed length registrations and the separate source/code reduction producers
remain unchanged; no typed capture is replaced with an inherited expression.
Native component slots and ownerState/receiving-theme sx callbacks retain their
separate assembly and actual MUI consumption.

The authority remains the November 21 code relationship/leading decisions and
November 24 cumulative SSR/integration decisions recorded in
`code-rendering.oracle.test.ts` and `recipe-receiving.oracle.test.tsx`, together
with the documented native recipe API. Their new finite receiving formulation
does not require private property names, duplicate declarations, selector
spelling, class hashes, callback-array depth, style-tag count or output order.
It strengthens observation under those promises rather than adding a public
representation law.

I rechecked the independent prediction from the earlier review: at 600px the
18px request and source/weight swap apply together; at 900px the prior 18px
request remains while the ratio becomes 1.5. The h1 reference size is therefore
27px and its authored line distance is 29.7px. The new model predicts those
values from input thresholds and source measurements, independently of
`Typography.atWidth`, emitted CSS and computed font size.

## Source-bound before/after evidence

I compared the raw assertion-name/status lists, not only totals:

| Report | Passed | Failed | Pending | Meaning |
| --- | ---: | ---: | ---: | --- |
| `final-before-responsive-code.json` | 38 | 0 | 0 | Final strengthened receiver on unchanged helper |
| `projected-responsive-code.json` | 38 | 0 | 0 | Same receiver on explicit candidate projection |
| `projected-consumers.json` | 245 | 0 | 0 | Existing source-token and recipe neighbors on projection |
| `built-package.json` | 35 | 0 | 0 | Canonical built-entry/package checks |

The 38 assertion names/statuses are identical between the paired responsive
runs. The two reach logs are identical: sixteen histories enter shared source,
threshold, return and path states, with eight histories per axis, code family,
source order and depth. The finite history grammar explicitly enumerates all
sixteen combinations of viewport/container × two code fonts × forward/reverse
source order × depth 1/3. It does not claim generated arbitrary recipes.

I independently hashed the current model, receiver, oracle, query producer and
responsive configs against `final-before-source-sha256.json`. They remain
unchanged. Only the pruner changes from the old to candidate hash. In
particular, model arithmetic and numeric allowances did not change between
the final before and candidate runs:

- Model: `add0a7800d5c1c23c13ae560bcde961c4ad50b9cbece94133fea5b80d0eb3da1`
- Receiver: `d29c22a73c63adca48ccd012075545d21c9d28e32cfdd61b580dcef05bc4b2fc`
- Oracle: `c36bf8e78a2236dad8d0419c9d4c1ba02ef3345c8ed13e4085355fc7fc1d632a`

The full 38-case candidate run is projected receiving. I do not relabel it as a
second full canonical run. The canonical handoff is supported by the identical
helper source, unchanged oracle/receiver inputs, eight matching emitted CSS
artifacts and fresh canonical selected mutation baselines/kills below.

## What the new receiver actually observes

The receiver calls the factory once, passes returned options directly through
real MUI `createTheme` and SSR, and retains all CSS and HTML through ten width
checkpoints. The same sample nodes must remain; a scalar remount cannot supply
the expected query changes.

The model reads trusted exact-face outlines and whole-run advances through an
independent power-form apparent-size model. It predicts original-size Agypqj
advances, once-only code substitution, .75 sub/sup reductions and authored line
distance. Both body1 and h1 are observed. Source emphasis precedes the first
code boundary in this finite extension; broader orderings remain in the scalar
code owner rather than being claimed here.

The repaired receiver validates twelve independently requested real font
descriptors, exact source bytes, unique trusted anchors and non-synthetic
faces before product construction. Browser receipts verify actual FontFace
descriptors, byte digests, loaded status and font-set membership. CSS transfer
digests are also checked. This is stronger than trusting the compiler's own
family labels.

The named query fixture now has an outer `article` container and a nearer,
differently named fixed-width container. An unnamed query therefore selects a
different width and is observably wrong. Actual source/sample ancestry and
authored code/sub/sup paths are delivered and checked; idempotent nested code
cannot disappear silently while leaving the measured advance unchanged.

The raw saved receiving-fidelity controls corroborate the repairs:

- Empty asset input formerly produced an `OracleViolation` from fallback
  geometry; the repaired route reports a receiving error before comparison.
- Omitting the inner nested-code node formerly passed; the repaired route
  reports that the authored path was not delivered, without a typography kill.
- The valid unnamed-container production fault is rejected by received sizing.

These controls are distinct from the typography mutation results. Their
closing review is preserved in `receiver-closing-review.md`; it remains
limited to the identified receiver boundaries and does not certify every
possible driver corruption. Failure wrappers retain causes, prior frames and
page diagnostics; cleanup remains owned by the history helper.

## Selected fault retention after adoption

I inspected the raw `results.json` entries, actual replacements and canonical
config chain. The after-adoption mutation config reads canonical source; it
does not reload an immutable candidate that could conceal a mutation.

| Fault family | Before run | Canonical after run | Registered result |
| --- | --- | --- | --- |
| Drop changing custom declarations | `b29371d5612f` | `d63433f9a940` | Responsive code sizing rejects viewport/source-code-pro/forward/1 |
| Force queried relative-code captures to 1 | `b29371d5612f` | `d63433f9a940` | Responsive code sizing rejects the same viewport route |
| Ignore the named query container | `b29371d5612f` | `d63433f9a940` | Responsive code sizing rejects container/source-code-pro/forward/1 |

Both runs have clean four-selected-test baselines, 34 unselected checks,
`provisional:false`, no exclusions and no recorded nondeterministic outcomes.
The faults change public source/capture/query behavior; their rejection is
through registered laws, not missing CSS text, setup failure or class hashes.

Canonical run `d172faea61bb` also retains the older native responsive source
family, face-correction and line-height kills. All three reject through
`native responsive relationships`; its clean baseline contains two selected
tests and 225 unselected checks.

These are three selected new faults plus three selected retained faults, not
an exhaustive automatic inventory. “Zero gaps” in those reports applies only
to their selected inventories. No survivor has been relabeled equivalent or
closed by this review.

## Customization diagnostics: preservation is narrower than correctness

The direct customization probe records zero before/candidate differences in
240 text observations, 128 frames and 32 line distances. Its four scenes retain
nodes/styles through 599 → 600 → 900 → 599, including the original class-only
PaginationItem root, Button class, InputBase adornment and authored sx specimen.
The custom root continues to forward only className/children/ref. No forwarding
repair was introduced to make the candidate work.

This is useful differential diagnostic evidence, not a registered override law
or full correctness result. Two baseline observations remain explicit:

1. Inside the marked semantic scope, the authored nested sx 11px rule is
   overridden in both arms. The retained actual style-order receipt is already
   packet-before-Emotion, so reversing that order is not an established repair.
   The unwrapped specimen does render at 11px. The marked observation remains
   unresolved; equality across this refactor does not make it correct or close
   a broader customization promise.
2. Unwrapped code uses Courier because its managed semantic scope is absent.
   Its large mismatch with a Source Code Pro prediction cannot count as exact
   managed-code agreement. Unwrapped relative bold can also compute 900 while
   selecting a provided 700 face. Those metadata differences remain recorded.

The matched marked managed-code receiving is the relevant code-law evidence.
The unwrapped controls remain useful for the class-carrier/customization
comparison. They do not expand the managed code contract. Follow-up work on
the marked sx conflict must preserve this witness and identify the applicable
native customization authority rather than hiding it or declaring it solved.

## Measured size and canonical handoff

I independently hashed all eight actual files in `after-size` and their
`projected-size` counterparts. Every pair matches its report and each other.
Comparing against `ordered-ratio-adoption/after-size/results.json`, seven
outputs remain identical; only responsive MUI changes. Scalar MUI remains
973,923 raw bytes.

| Full responsive MUI fixture | Before | Adopted output |
| --- | ---: | ---: |
| Raw | 2,263,594 | 1,989,472 |
| Minified | 2,220,295 | 1,946,253 |
| Gzip | 101,463 | 89,929 |
| Brotli | 22,939 | 22,769 |

The raw reduction is 274,122 bytes. The adopted full MUI CSS SHA-256 is
`c3ef6a86b40c85370428815b7cadbb75ed45e56405db275f4578fb649a1d850a`.
This is actual emitted output after canonical adoption, not the earlier static
attribution. Compression changes are reported separately. The original
5,560,204-byte denominator and 111,204-byte target remain unchanged and unmet.

`post-adopt-results.json` records successful package build, demo build, main and
receiver type checks, lint and the 35 built-package checks. The saved frozen
study record reports 63 files and no changes. CSS compatibility exits 1; I
counted 1,206 findings in the actual saved report. No compatibility gate is
made green by the size change.

## Checklist v1 disposition

| Requirement | Outcome for this bounded slice |
| --- | --- |
| ORC-001 | Existing code/source/leading and cumulative SSR authority; finite receiving limits remain explicit. |
| ORC-002 | Input-only threshold selection and independent outline/power/advance expectations; no pruner output supplies the model. |
| ORC-003 | Literate law/model/history/receiver/check boundaries remain distinguishable. |
| ORC-004 | New extension is complete enumeration of sixteen declared inputs and ten widths; original neighbors remain. No claim of generated arbitrary recipe range. |
| ORC-005 | Real options/SSR, exact transfer, retained source/path/width and geometry checkpoints execute. Missing premises reject as receiving errors. |
| ORC-006 | Advance/line calibrations and three before/after semantic fault kills; three older kills retained. Partial inventory is explicit. |
| ORC-007 | Fixed/random generated-campaign requirement does not apply to the new enumerated property. Existing generated campaigns are separate; no budget reduction is claimed. |
| ORC-008 | No stateful-model merging or state simplification; this is a production representation refactor. |
| ORC-009 | Native source roles, authored paths, reference sizes and receiving checkpoints map directly; no private token becomes a public model concept. |
| ORC-010 | Receiver controls distinguish acquisition/topology errors from product violations and preserve failure/cleanup context. |
| ORC-011 | Independent apparent-size/advance formulation plus receiving comparison supplies a different judgment from emitted expressions; model-closing review remains attached. |
| ORC-012 | Source-bound paired reports, physical CSS hashes and classified selected faults support this local verdict. Retain this record with the versioned evidence when committing/publishing the slice; no full inventory closure. |
| ORC-013 | Inclusive threshold neighbors, cumulative return and nearer unrelated-container witness distinguish wrong selection/capture consequences within the finite domain. |
| ORC-014 | Actual MUI/Emotion/Chromium receiving supplies the controlled source/CSS premise; broader browser/OS claims remain unresolved. |
| ORC-015 | Meaningful received width/role/style/path observations supply declared reach for the finite enumeration. |
| ORC-016 | Permanent sizing/leading comparisons and calibrations use registered oracleProperty routes; direct customization diagnostics are not credited as oracle kills. |

The supported conclusion is preservation for the bounded native MUI pruning
slice with the retained evidence above. Native customization conflict,
compatibility failures, other source/role/path combinations, fallback/loading,
platform receiving and remaining reduction work remain open.

## Closing addendum: remove the incidental adjustment gate

The independent second review found NCP-13: the new sizing check required
computed `fontSizeAdjust` to equal `none`, although the adopted law promises
source identity and glyph/line geometry. My initial review above missed this
extra representation condition. That earlier report is preserved as its
original checkpoint; this addendum supplies the final-source evidence.

I independently compared the saved pre-repair oracle with current source. The
only change is removing `sample.adjust !== 'none'` from the verdict. The
receiver still records adjustment diagnostically. Source family/weight/style,
shaping premises, shaped advances, allowances and authored-line checks remain
unchanged. The model and receiver retain hashes `add0a780…` and `d29c22a7…`;
the final oracle hash is
`a85b732fc9878c41db90a1579681e22823b697c6c166558bc34c27405c0209b7`.
Removing that extra condition restores the contract's allowed representations;
it does not change the promised glyph relationship or relax its tolerance.

The saved positive control temporarily replaces code-style adjustment with
`from-font` through an explicit source projection. The legacy check rejects
the selected viewport/source-code-pro/forward/1 alternative as “Wrong exact
code source”; the repaired check passes the full 38-case campaign in
`current-adjust.json`. `allowed-adjust-actual.json` and the selected receipt
run record actual computed values `0.486` / `0.496`, exact loaded font receipts,
and original-size Agypqj advance 55.515625px for the first sample. Thus this is
an executed non-`none` alternative with preserved checked geometry, not merely
a claim about CSS spelling. It is a positive representation control, not a
typography mutation kill. The receipt-only run has one selected pass and 37
pending; it is separate from the full 38-pass positive campaign.

The final same-harness pair now supersedes the older pair for the verdict:
`semantic-before.json` projects the original pruner and passes 38/38;
`semantic-after.json` uses canonical adopted production and passes 38/38.
I independently compared their complete assertion-name/status lists; they
match with no failed or pending checks. Canonical selected run `06e721d3d355`
retains all three registered sizing kills through their original viewport or
container checkpoints, with no exclusions, nondeterministic routes or
provisional result. This remains a selected authored inventory.

The canonical helper still hashes to `35d3e972…`; no production CSS or browser
support policy changes in this repair. The eight size artifacts and their
previous physical-hash handoff remain unchanged. The saved final types/lint
logs contain no diagnostics. The bounded preservation verdict stands on the repaired
behavioral check and refreshed canonical pair. Marked sx, compatibility,
platform, fallback and broader inventory work remain open. This addendum ran
no tests, builds or browsers and made no canonical edits.
