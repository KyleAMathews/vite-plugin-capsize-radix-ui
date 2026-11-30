# Smaller automatic inline code

The inline role now targets92% of the surrounding actual lowercase x height,
after exact-face outline normalization. It applies once across nesting and
native role requests; natural glyph proportions and surrounding line height
are preserved. Code blocks keep their separate size and line-height controls.
The low-level `resolveCodeRole` primitive still performs exact1:1 matching.

The selected default comes from a six-family visual comparison of100%,96%,92%
and88%. It is a design choice, not a guarantee of universal perceptual equality.
The actual updated demo uses16px Journal text; the comparison gallery used18px
controlled specimens. Those are separate samples.

## Verification

- Revised receiving oracle first: unchanged production produced122 receiving
  failures, with439 receiving,59 anchor and24 reference passes. The RED run's
  blocked sampled mutation is not a kill.
- Final full code campaign:691 tests passed in each of Chrome, Firefox and
  WebKit. No grammar narrowing, removed histories or tolerance increase.
- Canonical integration campaign:1182 passed in4files. The other18 neighboring
  files previously passed4640 tests.192 of those repeat in integration's4files;
  the union is5630 test cases, not5822 unique cases.
- Scoped mutation audit:21/21 killed,0gaps,0capture discrepancies. Selection is
  all16 generated mutants in `Typography.codeRole` plus5 authored policies
  (omitted,96%,repeated,block leakage and unreduced heading). Its61-test partial
  replay is preserved as `scoped-replay.vitest.config.ts`; it is not the full
  691-test campaign or a whole-facade mutation audit.
- Scoped lint, formatting, code-role/project/demo TypeScript, package bundle /
  declarations and demo build passed. The running local demo returnedHTTP200.
- Two independent reviewers inspected the contract and actual rendering. They
  found checker guards, raster-target arithmetic, calibration labels and a
  missing-face readiness premise; these were repaired and independently
  rechecked. The92% production edit itself needed no subsequent repair.

The first aggregate neighboring run remains recorded as failed:107 stale100%
expectations,4 tests exceeding its default20s runner timeout, and1 subsequent
responsive-layout failure. The integration oracle now uses the approved92%
expectation. Its existing canonical config uses60s and passes all1182 tests.
The printed replay and independent exact JSON history plus five neighbors pass
with both current and legacy sizing. Browser widths stayed519 and breakpoint
matching was correct. Shared-page interference after uncancelled timed-out
async work is strongly supported; the exact original concurrent schedule was
not reconstructed. General cancellation/isolation under noncanonical runner
configs remains an open harness limitation, not an established production
spacing defect. No spacing law or numerical tolerance was changed.

## Review retention and limits

Raw reports, probes and the append-only ledger stay in task-local
`work/inline-code-balance/`; `review-preservation.json` binds their hashes and
archive. Reports are copied in `reviews/`. Seven formal review findings are
accounted for:five fixed,one duplicate with independent evidence retained,one
open harness limitation. Reviewer challenges and calibrations are distinct
from registered production-mutant kills.

Raster comparison now renders a separate plain source-font specimen at92%,
compares it with code under the unchanged1px bound, and retains original
source paint. Multiplying an already rounded raster row count by.92 could
reject correct fractional-size text. The exact Firefox history and causal
constructed histories remain, as do missing-source recovery histories and
structured malformed-evidence calibrations. Numeric outline/advance bounds
are unchanged. The raw reports explain the distinguishing witnesses.

`manifest.json` binds the dirty Git base, current source/oracle/input hashes,
102 actual font resources, saved snapshots and checks. `final.patch` is a
convenience patch against the previous preserved code-role snapshot; read
`patch-baseline.json` before applying it. It is not a patch against Git HEAD.
The live temporary mutation replay config is removed after preservation.

These checks cover the stated loaded-font domain, not every glyph or visual
preference. Fallback/loading stability is next. Variable instances, additional
scripts and extreme ranges remain broader work. The earlier facade audit's
10unjudged mutations and1capture timeout remain open; prior1/64px exact-capture
discrepancies are not erased by this slice's scoped audit. No commits were made.
