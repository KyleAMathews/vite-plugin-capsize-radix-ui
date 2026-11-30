# Independent acquisition review

Verdict: no functional correctness finding in `oracles/browser-launch.ts` or
`oracles/browser-launch.oracle.test.ts` for the authorized stock-Firefox
acquisition addition. One nonblocking law-prose correction is recorded below.
This is acquisition evidence, not typography repair or browser certification.

This review followed the installed `oracles-review` skill and read its checklist
v1 and glossary in full. It also used the challenge-review and design-grammar
cards. It is independent of the author; no reviewed source or symlink target
was edited. Only this new `reviews/` directory was written. No installs, browser
relaunch, commits, pushes, publication, or further agents were used.

## Finding

**[P3] Qualify the pinned-acquisition sentence —
`oracles/browser-launch.oracle.test.ts:23`.** “No selector means pinned
acquisition” is too broad: a caller may supply only `FIREFOX_PATH`, and the
documented exact-path law requires that executable. The smallest witness is
`receivingBrowserChoice('firefox', { FIREFOX_PATH: '/test/browser' })`, already
represented in the finite grammar and passing in the review rerun. The same
file's line 10 and `docs/cross-os-testing.md` state the correct path behavior.
This is a prose inconsistency under ORC-003, not a launcher bug or a missed
runtime failure. Change the sentence to “Omitting both selector and executable
means pinned acquisition.” No model or executable expectation needs changing.

## Inputs and executed verification

The reviewed helper SHA256 is
`d7b1a516802474a0996f69cd83e329f4f48c589aa3930c1c98c628c3698bc4b8`;
the oracle SHA256 is
`a5f9878a3017d0c012baeb45a5f6d8d1fe80b0ea0df9bd288988acf089c35d64`.
All ten entries in `evidence/reviewed-input-sha256.json` still match, including
the source, before copies, proposal, live receipts and authored mutation list.
This is a hash-identified scratch review; promotion must retain the evidence
with the resulting reviewed revision.

I reran the complete focused oracle with review-local configuration and cache:

```sh
node node_modules/vitest/vitest.mjs run \
  --config reviews/review.vitest.config.mjs --configLoader runner --no-cache \
  --reporter json --outputFile reviews/focused-test.json
```

Result: **1,056 passed, zero failed, zero skipped**. Reach was bundled 38,
channel 40, path 100, invalid 872, foreign-path 525, Windows-path 350,
Firefox-BiDi 36, Firefox-BiDi-with-path 24. The source grammar contains 1,050
finite histories. Independent grammar comparison found all 600 old histories
present, zero old-model verdict differences, and precisely 36 newly accepted
histories. All 603 baseline test names remain present and passing in both the
supplied RED receipt and this review rerun. See `verification.json` and
`focused-test.json`.

The supplied before/after records report 603 baseline passes, RED with 39
failures on the old helper, and GREEN with 1,056 passes. Source inspection
corroborates the RED mechanism: the original helper rejects every Firefox
channel. The six supplied authored-mutation results are law rejections, not
timeouts or setup failures. I inspected their concrete edits, witness names and
`browser identity` classifications; I did not rerun the mutation runner.

## Rebuilt observation and challenges

Authority is `docs/cross-os-testing.md`, especially “November24 acquisition
update” and “Same laws, recorded premises”, plus the task-authorized option
delta recorded in `DOCS-PROPOSAL.md`. The general identity law is unchanged;
`moz-firefox` is newly a permitted Firefox transport selector that may accompany
an exact executable. The task authorization supplies the decision; observed
Playwright behavior alone would not authorize it.

From that contract, a Firefox request with `moz-firefox` and `/test/browser`
must retain Firefox, that exact path, the selector, headless mode and the
stationary-caret preference, then call only the Firefox launcher once. Before
tracing production, this predicts success rather than the Chromium-style
path/product conflict. The model's request table at oracle lines 91–102 reaches
that result without calling production validation. The driver at lines 157–212
calls both public functions and restores the five environment keys in `finally`.
The check at lines 214–241 compares returned choice and recorded handoff against
the input-only result, including exact path/selector, engine, call count and
returned handle. A coherent corruption of both choice and handoff still fails
the new calibrations at lines 256–295. There is no intermediate browser identity
published by this synchronous choice / awaited launch boundary that the single
checkpoint loses.

The material challenges and outcomes were:

- **Enforcement:** dropping Firefox's path or selector coherently, or swapping
  its engine, is rejected by the calibrated input-derived checks. The authored
  regression mutants restore old selector/path rejection and are killed.
- **Formulation and grammar:** the seven-selector finite grammar adds
  `moz-firefox`, `moz-firefox-beta` and `moz-firefox-nightly` without narrowing
  any old input. The latter two remain rejected, including with a path. Chrome
  and Edge product/path conflicts remain rejected; WebKit and Chromium cannot
  acquire BiDi by supplying the new selector. Explicit request still dominates
  the environment; foreign paths and exact POSIX/Windows-form strings remain
  distinct dimensions. Invalid requests are legal histories with an expected
  rejection, rather than filtered cases.
- **Concepts and model independence:** the model uses a selector-to-path-
  permission table, whereas production uses engine validation followed by a
  separate conflict guard. The table is justified by the adopted contract,
  not by production results. Distinguishing transport selection from product
  selection is necessary: the same channel-plus-path shape must be accepted
  for Firefox and rejected for Chromium. No model state or duplicate production
  launcher path was introduced.
- **Real transport and exact identity:** I independently read the installed
  Playwright 1.62.1 `coreBundle.js`: Firefox delegates `moz-*` to BiDi at
  45630–45638; BiDi applies Firefox preferences at 43613–43618 and uses the BiDi
  endpoint; launch preparation prefers the resolved explicit executable at
  39517–39528; registry entries appear at 33025 onward. The helper deliberately
  admits only `moz-firefox`, rather than Playwright's wider prefix language.
  `firefox-probe.log` separately records stock exact-path and registry launches
  with `--remote-debugging-port=0` and WebDriver BiDi endpoints, then pinned
  Firefox with `-juggler-pipe`. Runtime receipts distinguish stock 161 from
  pinned 153. Thus mock agreement is not being used as transport proof.
- **Failure and cleanup:** invalid selections require errors from both entry
  points with zero launch calls. The live nonexistent-path receipt names the
  requested missing executable and has no substitute launch; installed launch
  preparation has no fallback after that explicit-path failure. Successful live
  sessions exit and clean temporary directories in the retained log. The helper
  returns a browser to its caller and creates no additional owned resource.
  Actual error payloads remain outside the oracle contract.

## Checklist v1 disposition

| Requirement | Outcome |
| --- | --- |
| ORC-001 | Met for this scope: documented identity law, authorized selector delta, explicit finite/controlled limits. |
| ORC-002 | Met: input-only request table, no imported production classifier or output-derived expectation. |
| ORC-003 | One nonblocking prose inconsistency at line 23, described above; contract/limits and model/history/driver/check responsibilities are otherwise distinguishable. |
| ORC-004 | Met for finite grammar: all old inputs reconstructed, axes have distinguishing jobs, bounds explicit, unsupported request controls remain included and rejected. |
| ORC-005 | Met at returned choice and controlled launch handoff; actual transport separately supported by source plus live receipts. |
| ORC-006 | Met: four calibrations pass; supplied six authored mutants rejected by the intended law. This is a focused mutation selection. |
| ORC-007 | Not triggered: bounded enumeration, rather than an important generated property; every finite history runs. |
| ORC-008 | Not triggered: no stateful-model state introduced, removed, merged or split. The stateless table reconstruction preserves every old verdict. |
| ORC-009 | Met: selector table explicitly splits product selection from BiDi transport selection; production domain names retained. |
| ORC-010 | Met for exercised paths: environment cleanup in `finally`, errors observed, live browser-close/temporary cleanup receipts distinguish failures. |
| ORC-011 | No additional shared semantic fault identified that requires another formulation. The material selector/transport uncertainty was independently challenged using installed provider code and real receiving receipts. |
| ORC-012 | This record states each disposition and ties review to exact source hashes; promotion still needs to version the retained evidence with its reviewed revision. No full-framework gap-audit claim. |
| ORC-013 | Met within finite request language: accepted Firefox BiDi/path versus Chromium product/path conflict, wrong-engine rejection, alias rejection and omission distinguish plausible wrong boundaries. |
| ORC-014 | Met for the claimed acquisition handoff: controlled launcher premises have exact-path, registry and omitted-selector real-provider witnesses. Browser paint is outside this claim. |
| ORC-015 | Met: all eight finite-enumeration states reached; the design guidance expressly does not require constructed histories for enumeration. |
| ORC-016 | Met: all cases and calibrations use the same registered property/model/driver/check; no ordinary unit tests inserted. |

## Remaining limits

The oracle proves its finite request vocabulary and controlled handoff, not all
environment strings or possible browser installations. The live witnesses are
macOS arm64, Playwright 1.62.1, headless, DPR1, and the recorded Firefox builds;
they do not establish Windows/Linux/Safari/Edge, beta/nightly, future Playwright
behavior, rendering laws or a support floor. `moz-firefox` is implementation-
supported but not described by the installed `LaunchOptions.channel` prose.
The reviewed executable hashes cover individual executable files before launch,
not an atomic snapshot of the whole application bundle. I relied on the stable
live receipts and inspected launch logs, rather than rerunning host browsers.
The authored mutation campaign was focused, not a full mutation audit. No
known reachable counterexample or surviving tested mutant is dismissed by
these limits.
