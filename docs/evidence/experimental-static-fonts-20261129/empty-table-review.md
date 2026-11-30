# Independent review: valid empty optional tables

No actionable findings. The bounded repair is ready for handoff with the limits
below. This review covers the valid-source empty-table addition and the one
overlap-predicate change. It does not reopen or certify the separate codec,
family, or broad malformed-source work.

I read the installed `oracles-review` skill, checklist v1 and glossary in full,
plus the challenge-review and design-grammar cards. I followed the approved
`ASSET-PLAN.md`, `review-evaluation/READ-TABLES-DESIGN.md`,
`review-evaluation/STRUCTURAL-PLAN.md` and `empty-table-repair/PLAN.md`. No
implementation, oracle, fixture or symlink target was edited. All writes are
review artifacts under `empty-table-repair/`; no install, canonical edit,
commit, push, publication or additional agent was used.

## Rebuilt contract and observation

The approved selected-source promise permits supported standalone static
TrueType sources and preserves other table payloads. A zero-length unknown
optional table contributes no occupied bytes. Adding such an entry at an
aligned in-bounds offset cannot create a positive-byte overlap, even when the
offset lies strictly within the glyph table. The contract does not prescribe
final table order, padding layout, private name spelling or a rejection-reason
string.

Before tracing production, that contract predicts `ready` for an otherwise
supported Inter normal400 short-loca source with a checksummed empty `AAAA`
entry sorted before `glyf` and an offset strictly inside `glyf`. Moving the
empty record after `glyf`, or moving its offset to a boundary, must also remain
ready. A real occupied overlap must remain invalid.

The constructor at `oracles/static-font-asset-structure-model.ts:57` expands
the directory by16 bytes, moves every occupied payload by16 without reordering
it, adds a length0 record and repairs SFNT search fields plus all table/global
checksums. Long-loca conversion is the existing source-construction dimension.
The new histories at oracle lines153–167 append the finite product of three
fonts, two loca encodings, two directory positions and three physical offsets
after all168 original histories. Calibration index3 remains unchanged.

The model still derives validity from parsed source facts, rather than the
constructor label, requested empty-table position or production output. The
only new facts describe actual zero-length records and their relation to
`glyf`. The driver records those input facts before calling the public
`prepareStaticFontAsset` API; the unchanged check judges readiness at the
returned-result checkpoint. For contradictory sources it still requires
`unverified`, original requested identity and a nonempty reason. No existing
validity predicate, comparison, grammar dimension or history was narrowed.

The product change at `src/typography/static-font-asset.ts:52` adds `a < b`
before testing a prior interval. This corrects the asymmetry: the current
interval already needed positive length, but a previously seen empty interval
could still appear to overlap a later occupied one. For every prior occupied
span, the old intersection expression is unchanged. Duplicate tags, directory
bounds, out-of-resource bounds and the remaining source-validity checks are
untouched. This changes the shared predicate rather than adding an alternate
preparation route.

## Executed independent checks

I reran the complete focused structural oracle with a review-local config and
cache. It passed **207/207 tests, zero failures or skips**, including all168
original source histories,36 appended histories and the framework/calibration
controls. Reach was supported66, contradictory138, short-loca102, long-loca102,
reported-metrics-overflow6, empty-before-glyphs18, empty-after-glyphs18 and
empty-inside-glyphs12. Receipt: `review-data/green.json` and `green.log`.

I separately reconstructed all36 sources and challenged constructor/model
coupling with `review-data/audit-sources.mjs`. It parses the raw directory
without using production, checks unique sorted tags, header table counts,
4-byte alignment, in-resource spans and preservation of every occupied
payload. It recomputes checksums using a separate BigInt sum over padded
unsigned words, rather than the constructor/checker's Number accumulator.
An endpoint-event sweep checks occupied-span disjointness; empty intervals
cancel at one endpoint, so this does not reproduce the production pairwise
predicate. All36 pass those independent checks. Actual byte-derived reach is
before18, after18, inside12, before-and-inside6. The12 end-offset cases land
exactly at the glyph endpoint for these three source resources.

The same probe calls the actual public preparation API for all36 sources using
the installed real font parser and WOFF2 codec. Every result is ready, the
caller source bytes remain unchanged, the returned WOFF2 contains the empty
optional record, and all payloads outside the already authorized modified
tables remain byte-identical after decoding. Comparisons use tag-to-payload
mapping and allow serialization/order changes. Results and source/final hashes
are retained in `review-data/source-audit.json`. The review bundles in that
directory are copies built with installed esbuild, not edits to reviewed code.

I inspected the retained final RED and registered-mutation receipts. The RED
run specifically selected the36 new histories:30 pass, six before/interior
cases fail at `result` under `mandatory source structure`, and the171 other
tests are pending because of that selection. These are semantic refusals of
checksummed supported sources, not setup failures. This is not a claim that
all207 tests ran during RED. The complete GREEN run covers all207.

The successful `gaps-authored` run restores exactly the original predicate and
records one registered law kill, two baseline contexts,207 passing baseline
tests, no nondeterministic routes and no crashes. Its witness is
`inter-short-empty-optional-AAAA-interior`. The earlier `gaps/` attempt ran zero
oracles and zero mutants; it supplies no mutation evidence and is not counted.
This review did not rerun or widen the mutation campaign.

## Checklist v1 disposition

| Requirement | Review outcome |
| --- | --- |
| ORC-001 | Met for this repair: approved selected-source/artifact promise, OpenType source relationships and explicit finite limits. |
| ORC-002 | Met: source facts precede the API call; validity is unchanged and uses no production classifier. Independent checksum/span/payload probes challenge shared constructor mistakes. |
| ORC-003 | Met: opening prose adds the empty-table promise; histories, input parser/model, public driver and returned-result check are distinguishable. |
| ORC-004 | Met within the finite grammar:36 appended inputs, no removed old histories, directory/offset/encoding/source axes with distinct jobs, and existing contradictory controls retained. |
| ORC-005 | Met: real public preparation path, source premise recorded first, readiness/rejection compared at return. Separate probe observes returned payload conservation for all36. |
| ORC-006 | Met: preserved calibration and a registered restoration of the original defect rejected by `mandatory source structure`; no timeout/setup failure counted as a kill. |
| ORC-007 | Not triggered: this source is a bounded enumeration, not a generated/random campaign. Every finite history runs in the full GREEN rerun. |
| ORC-008 | Not triggered: no stateful transition model was introduced or simplified. New facts observe source geometry rather than persistent state. |
| ORC-009 | Met: empty-table and glyph relationships explicitly distinguish directory order from physical byte offsets; labels do not determine validity. |
| ORC-010 | Met for the exercised path: source-setup failures are a distinct checkpoint/law; public failure is observed at result; no browser, file handle or temporary fixture resource needs driver cleanup. |
| ORC-011 | Met for the material common-fault challenge: separate BigInt checksum and endpoint-event span formulations corroborate all36 constructed premises; actual returned-payload mapping preserves representation freedom. |
| ORC-012 | This hash-identified review records every applicable requirement; retain it with the promoted revision. The supported claim is the bounded empty-table repair, not a full owned-file gap audit. |
| ORC-013 | Met within the stated domain: before/interior rejects the wrong old rule, while after/interior and before/start/end distinguish the nearby cases; short/long loca and three fonts are exercised. |
| ORC-014 | Met for this acquisition-free boundary: all36 go through the installed real parser and codec, with decoded returned artifacts observed. No browser or paint handoff is claimed. |
| ORC-015 | Met: byte-derived before/after/interior states all reached; finite enumeration needs no separate constructed-history stream. |
| ORC-016 | Met: the oracle adds histories to the existing property/model/driver/check; no standalone unit tests or fixed expected answers were inserted into an oracle file. |

## Identity and limits

`review-source-sha256.json` identifies the reviewed implementation, oracle,
model, config, authored fault, plans and decisive source/receipts. All five
implementation/oracle/mutant hashes still equal
`empty-table-repair/final-sha256.json` after the review probes. No source changed
while this review ran. The product diff against the retained before copy is
only the one-condition overlap correction and formatting around it.

The review independently ran the207-test oracle and36-source/payload probe. It
read the retained RED/mutation evidence and type/lint logs; empty logs alone do
not prove a command's exit status, so the parent retains responsibility for
the final type/lint command receipts, including the oracle-type check.

This verifies three real normal400 resources, two loca encodings, one unknown
empty optional table per constructed source, directory placement before/after
glyph data and start/interior/end offsets. It does not establish all optional
table semantics, every malformed source, codecs in general, family aggregation,
unknown future formats, browser rendering, hint execution or font distribution
rights. No known reachable counterexample or tested surviving mutant is being
closed by these limits.
