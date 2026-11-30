# Receiving capture recheck: C1 / C-REC1

Append-only addendum to review-receiving-capture.md. The original report/probes
and hashes remain unchanged. No production or oracle files were edited. No
browser or broad mutation campaign was launched for this recheck.

## Disposition: repaired

The driver now declares accumulated phases before its try and preserves those
phases in its ok:false runtime-failure return. The checker still throws when
ok:false or errors are present before judging semantic receipts. Thus an earlier
factory failure remains visible while a later cleanup failure cannot be counted
as a semantic kill.

Re-executed the same six controlled-host cases using the exact compiled current
driver and checker source, an in-memory production fault and a fake browser/page
host. Evidence is review-receiving-capture-recheck-probe.cjs/.json. Direct checker
calls are not registered oracle mutant kills and provide no browser evidence.

| Case | Result |
| --- | --- |
| Factory throws | main/threw receipt retained; scope-readiness violation |
| Undefined return, numeric reference | returned receipt retained; scope-readiness violation |
| Undefined return, missing reference | returned receipt retained; missing-evidence violation |
| Ready status without props/CSS | malformed returned receipt retained; scope-readiness violation |
| Host setup throws | ok:false/setup error, empty phases; checker runtime/setup throw |
| Factory and cleanup both throw | ok:false/cleanup error plus original main/threw receipt; checker runtime/setup throw |

In the decisive dual-failure case, errors contains Error: host cleanup sentinel
and phases[0].factories[0] contains scope=main, kind=threw, error=Error: factory
sentinel. The checker-thrown diagnostic includes both channels. This closes the
observed ORC-010 diagnostic-loss edge without changing failure classification.

The same source inspection confirms root/portal props check requested class
membership, permitting additional class names. Label props are checked as an
object rather than requiring the current implementation's exact class spelling;
the rendered control-placement law continues to judge their actual effect.
These preserve the public contract's implementation freedoms. This statement is
source inspection; the six controlled fault cases do not test alternate valid
label-prop designs in a real browser.

No new finding was identified. The prior real-browser mixed-host boundary probe
remains applicable: production shadcn/Base UI source and receiving fixture are
unchanged from that probe. Capture-final-audit is still running; this addendum
does not claim final campaign closure. Current source/evidence identities are in
review-receiving-capture-recheck-hashes.json.


## Final audit evidence and verdict

Independently read capture-final-audit/summary.md, results.json and final stream
output after completion. Run1e0779a24718 is final, not provisional:604baseline
checks passed, none failed or skipped; all66faults (including11authored faults)
were killed on reproducible registered routes. There are zero gaps, crashes,
exclusions or nondeterministic results. Existing source hashes exactly match the
source snapshot used for this receiving/capture recheck.

The initial nine gaps are individually closed in the completed registered
campaign. M15/M20/M21/M29/M34/M39/M45 and authored:shadcn-native-scope are rejected
by scope readiness through the required mixed-host marked-scope fixed history.
M26 is rejected by scope readiness through the required native-reference-missing
history. These are law rejections; the earlier eight production crashes are no
longer being treated as setup outcomes or accepted as kills. The mixed-host
scope fault now has both an independent real-browser distinguishing probe and a
registered law rejection. All nine exact result records are preserved in
review-receiving-capture-final-evidence.json.

C1/C-REC1 remains repaired by the executed controlled double-failure recheck.
No outstanding blocking receiving/capture review finding remains for this
bounded adapter slice. The review supports its four adopted laws over the stated
finite Chromium/macOS domain; it does not expand their claim to native decorated
input paint/baselines, selects, complete-normal rendering or other operating
systems. Additional registry styles and arbitrary utility overrides remain open
as previously stated. No production or oracle edits were made by this reviewer.

Final source/report/audit evidence hashes are recorded in
review-receiving-capture-final-hashes.json. Earlier probe and review records are
retained; this section is appended after the prior recheck rather than rewriting
its historical pending-campaign status.
