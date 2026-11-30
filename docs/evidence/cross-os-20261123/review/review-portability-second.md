# Independent portable-receiving review — 2026-11-23

Reviewer: `/root/review_normalization_handoff`, independent of implementation.
Scope: the portable runner, existing native-spacing oracle selection and
receiving driver, immutable font input catalog, and cross-OS test design.
Checkout base: `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`, dirty tree.
Exact reviewed content hashes are in `review-portability-hashes.json`.

The installed oracles-review skill, checklist v1, and glossary were read in
full after the handoff. All writes and probes were restricted to this chat's
`work/cross-os-20261123/review-portability-*` scratch artifacts. No shared
source, oracle, docs, fixture, or study file was changed by this reviewer.
No `--run`, real browser launch, broad campaign, or prototype preparation was
performed. The primary owns the selected Chrome campaign.

## Verdict at this snapshot

The cancellation repair now preserves an interrupted result and closes the
owned browser in the controlled launch/evaluate witnesses. The runner keeps
capability-only success distinct from a receiving typography result.

Two findings remain open at this snapshot: the receiving fixture's file URL
is converted to a pathname rather than a native path (P-R7), and the existing
native-spacing check reports receiving transport/runtime failure as a spacing
law violation. The latter affects how fault rejection is interpreted; it is
not evidence that the selected real fault was rejected by such a failure.

No Windows/Linux receiving execution or cross-OS certification is established
by this review. No primary campaign completion is assumed.

## P-R6: cancellation finalization — repair verified in controlled witnesses

Claim: the runner retains cancellation evidence and releases what it owns.
Authority: ORC-010 (checklist v1), and the stated portable-runner lifecycle.

The original actual runner plus mocked Playwright was interrupted while its
capability evaluation was pending. It exited by SIGINT without platform.json
or calling the runner's browser.close callback. This was reported and entered
in the primary ledger before repair. It proves lost runner finalization, not
a real browser orphan; Playwright's own process handling was not measured.

The repaired runner was then invoked unchanged against a small controlled
Playwright mock. The mock intercepts only Playwright acquisition; the actual
runner still reads and hashes the real source and font catalogs. No `--run`
was supplied. `review-portability-cancel-matrix.json` records:

| Witness | Result | Exit | Closed acquired browser |
| --- | --- | --- | --- |
| SIGINT during pending evaluate | interrupted | 130 | yes |
| SIGINT during delayed launch | interrupted after acquisition | 130 | yes |
| Complete supported capability probe | premises-recorded | 0 | yes |
| One unsupported capability | unverified-capabilities | 2 | yes |

Every case wrote platform.json, retained 102 receiving resources, and completed
without a probe timeout. The runner hash before/after the matrix was identical.
This verifies the controlled lifecycle boundary; actual Windows signal/tree
semantics and real-browser cancellation remain unverified.

## P-R7: fixture file URL does not become a native path — confirmed open

Claim challenged: the existing receiving driver can load its fixture on a
portable checkout path. Authority: the user's cross-OS direction, Node's file
URL/native path distinction, and ORC-005/ORC-014 (checklist v1).

The current Vite library entry is:

```ts
new URL(`./integration-fixture.tsx`, import.meta.url).pathname
```

The scratch witness extracts and evaluates that exact source expression.
It creates a fixture only under the scratch `repository with spaces/oracles`
directory. The decoded file exists, but the source expression retains `%20`
and `existsSync(entry)` is false. The nearby no-space case does not expose
this percent-encoding problem. This is an actual POSIX lookup witness.

The same exact expression applied to Windows file URLs yields `/C:/repo/...`
or `/C:/Users/Example%20Name/...`, rather than native drive paths. Node's
fileURLToPath with Windows conversion returns the expected drive/backslash
and decoded names. This is path-conversion evidence, not Windows execution.

Evidence: `review-portability-url-entry.json`, with probe source under
`review-portability-probes/url-entry.cjs`. The existing oracle grammar varies
typography histories inside a fixed checkout path, so it cannot expose this
loader premise. Smallest general repair: use fileURLToPath for the existing
entry and verify checkout paths with spaces as well as ordinary paths. Keep
actual Windows receiving unresolved until a Windows host runs the same law.

## Runtime failures become spacing violations — confirmed classification defect

Claim challenged: a killed selected spacing fault means the spacing comparison
rejected a wrong spacing observation. Authority: ORC-006 and the review skill's
explicit distinction between kills and setup/runtime failures.

The driver catches exceptions from compilation, p.evaluate/mount, and cleanup
inside its history callback, returning `{ok:false,error,...}`. Initialization
failures outside that callback still throw. The check currently maps any
`!o.ok` or nonempty `o.errors` to `violation('rendered', ..., 'native spacing')`.

The scratch VM compiles the actual oracle source, captures its registration,
and calls its actual native-spacing check. It supplies only a receiving
transport failure observation, with no spacing measurement. The check returns
a native-spacing law violation at rendered:

```json
{
  "ok": false,
  "error": "Controlled browser transport disconnect after successful fixture initialization",
  "errors": []
}
```

Evidence: `review-portability-failure-classification.json`. Mocked boundaries
are registration, pass/violation constructors, vitest cleanup registration,
and the unused receiving module. Actual browser/production execution was not
claimed. The witness demonstrates classification, not a real disconnect.

Smallest general repair: preserve infrastructure/setup/runtime failure as a
distinct thrown or structured outcome and allow a native-spacing violation
only once valid spacing observations reach its comparison. Add a controlled
receiving failure challenge, plus a nearby wrong-spacing observation challenge.
Do not count transport failure as fault rejection. Independently inspect the
primary selected fault's log: an actual `native ladder differs` or margin/gap
comparison can establish its intended assertion even before this broader
classification repair. No actual selected-fault misclassification is alleged.

## One observation reconstructed independently

Authority is the neighboring law prose and adopted decision by Kyle Mathews
(GitHub KyleAMathews), 2026-11-21: native physical coefficients scale by body
rhythm/16 and density while native step ratios remain intact. Equal step names
across frameworks do not imply equal physical requests.

From that contract alone, the numeric-ready history has base16px, authored
leading1.25, density1: body rhythm is20px, so native16px becomes20px. Native
8px becomes10px; native24px becomes30px. The complete requested native ladder
4,8,12,16,24,32,40,48,64 becomes5,10,15,20,30,40,50,60,80. The signed native8
margin is−10 and the native16 stack gap is20 for both hosts. A rule freezing
the rhythm factor at1 would produce the original4..64 ladder and is wrong.

Trace through the oracle:

1. `spacingModel` has no production imports; ratios are expressed relative
   to the adopted rhythm anchor. It predicts the ladder above and MUI's native
   8px unit as rhythm/2.
2. The constructed numeric-ready history reaches numeric leading, portals,
   two updates and signed margin. Other constructed histories preserve zero,
   nonlinear step5, fractional density/base, profile, all39 font families,
   missing/normal and responsive519/520/521 cases. Runs25, seed20261121 and
   the random campaign remain intact.
3. `compileIntegration` calls real Typography, Radix and MUI adapters inside
   the instrumented graph. The fixture mounts real native components; MUI
   requests physical intent through native/8 rather than copied token names.
4. The fixture records nine computed gaps, signed computed margin and stack
   gap for both hosts at every ready update phase.
5. The native-spacing check compares those observations to the independent
   model with .1px rounding. Missing normal evidence is checked as unverified.
   The second update keeps the same changed base rather than accumulating it.

The portable selection reuses this same law/model/grammar/check; the runner
does not provide a replacement expected typography result.

## False-success and provenance review

The final runner records OS/release/architecture/Node/image environment,
source HEAD and dirty source hashes/deletions, manifest hash, actual receiving
font byte hashes with anchor facts, browser executable path/hash, Playwright
version, browser version/UA, and capability observations. The local mock
matrix observed102 receiving resources; the shared input catalog includes
supplemental300/500 and italic faces, beyond the78 main manifest faces.

P-R1 through P-R5 are already in the primary ledger and are not new findings
here. The installed CLI is resolved from its explicitly exported package.json.
Relative output and executable paths are resolved before switching to repo
cwd. Deleted tracked files are explicit records. Frozen-tree output checking
uses real paths of existing ancestors.

A capability-only success is premises-recorded, never a typography pass.
Unsupported capabilities produce exit2. With --run, source inspection shows
the runner uses Node plus the resolved oracle binary with no shell, pins the
selected spacing law/fault, and requires positive baseline passes, no baseline
failures, one killed fault, nonprovisional/non-nondeterministic output, exit0
and no signal. Empty baseline and exit0 alone cannot establish success.
The runtime-classification finding above still requires intended-comparison
evidence for a reported kill. Mock capabilities are never receiving evidence.

Display scaling is explicitly unknown/null, not silently certified. This
initial runner does not yet archive all future design artifacts listed in
cross-os-testing.md. The document calls itself a design and explicitly disowns
cross-OS certification. Actual Safari remains distinct from Playwright WebKit;
installed Edge/Windows remains a separate future receiving route.

## Checklist v1 outcome

| Requirement | Outcome for this bounded review |
| --- | --- |
| ORC-001 | Law and authority present; Chrome-only limits need updating before other engine claims. No cross-OS pass claimed. |
| ORC-002 | Spacing model is independent of production; receiving calls production as intended. |
| ORC-003 | Law/model/grammar/driver/check remain distinct; portable runner supplies premises. |
| ORC-004 | Existing grammar/bounds preserved; checkout path was an unvaried receiving premise, exposed by P-R7. |
| ORC-005 | Real adapter/native-host path traced; native spacing observations reach every ready phase. No campaign run by reviewer. |
| ORC-006 | Existing wrong-spacing calibration and selected freeze fault present; runtime/kill classification defect remains open. Primary intended-comparison results pending. |
| ORC-007 | Existing fixed/random property and budget preserved; reviewer did not rerun campaign. |
| ORC-008 | No stateful semantic model change in this slice; runner lifecycle reviewed directly, P-R6 controlled witnesses pass. |
| ORC-009 | Host native requests and shared physical intent mapped explicitly; no new model-only typography term. |
| ORC-010 | P-R6 original failure and controlled repair evidence retained; child cancellation across actual OSes unresolved. |
| ORC-011 | No new shared semantic fault established for independent spacing model; no second-formulation obligation triggered. |
| ORC-012 | This scratch report ties content to hashes/dirty base; primary must retain decisive evidence in its versioned record before claiming complete audit. No complete product audit claimed here. |
| ORC-013 | Native20-vs16 and nonlinear30-vs24 observations distinguish frozen rhythm; primary final selected-fault assertion evidence pending. |
| ORC-014 | Controlled lifecycle mocks labeled; actual OS/browser receiving limits explicit. File URL defect blocks portable loader claim until repaired. |
| ORC-015 | Existing states/constructed histories retained. Primary campaign owns actual reach counts; no counts invented here. |
| ORC-016 | No ordinary fixed tests inserted into shared oracle files; scratch probes do not replace model histories. |

## Remaining uncertainty

Actual selected Chrome campaign result, real-browser/child process cancellation,
Windows/Linux execution, Firefox/WebKit typography receiving, real Edge/Safari,
all-font/native paint, fallback/loading schedules, hinting/raster equivalence,
and broader generated campaign closure are outside this review's executed
evidence. They remain unverified rather than inferred from controlled mocks
or from source inspection.

## Final targeted repair recheck — supersedes open P-R7/P-R9 verdict above

Primary requested an independent recheck after applying P-R7 and P-R9 repairs.
The original witnesses above are retained as RED evidence. The targeted
recheck changed scratch files only and did not run a real browser, --run,
the primary campaign or prototype preparation.

P-R7 now uses fileURLToPath(new URL(...)). The same source-expression witness
finds the actual existing spaced POSIX scratch fixture. Both Windows file URL
conversions now match native drive paths with decoded names. Windows results
remain conversion witnesses, not Windows receiving execution. Evidence:
`review-portability-url-recheck.json`.

P-R9 now rejects failed receiving in the registered driver before observing
rendered. Unlike the original direct-check challenge, this recheck captures
and invokes the actual registered driver, then its model and check only if
the driver completes. Controlled collaborator results produce:

| Receiving collaborator outcome | Driver observation | Outcome |
| --- | --- | --- |
| Returned transport failure | none | Throws, original result retained as cause |
| Returned pageerror | none | Throws, original result retained as cause |
| Receiving promise rejects | none | Propagates the original Error object |
| Clean independently derived native20px result | one rendered, identical object | Native-spacing check passes |
| Clean transport, frozen native4..64 ladder | one rendered, identical object | Native-spacing comparison rejects it |

The two clean observations differ only in the numeric spacing ladder; this
shows that the guard does not suppress an intended geometry failure. The
unchanged successful object reaches the same model/check and checkpoints.
This is controlled driver-boundary evidence, not a browser receiving run.
Evidence: `review-portability-driver-recheck.json`. The source prose now
describes runtime errors separately from geometry violations. The executable
limits say configured real browser, only archived platform runs established;
no numeric model, tolerance, history, seed or run-budget change was observed.

P-R6 remains repaired as described above. Final reviewed content is tied to
`review-portability-final-hashes.json`; earlier hashes remain retained. No
blocking finding remains within these targeted portable-loader,
driver-classification and controlled-cancellation boundaries. Actual browser
receiving/campaign evidence and all cross-OS limitations remain as stated.
