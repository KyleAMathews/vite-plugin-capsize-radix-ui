# Cross-platform receiving results review

November 23, 2026. Independent read-only artifact review by
`/root/review_history_ownership`. No browser/test/campaign was run and no shared
source, settings or study files were edited. This review reads existing
platform manifests, actual oracle results/streams, source/font identities and
the already-reviewed portable runner/selected law. The only new files are this
report and a scratch JSON/hash projection script/output beside it.

The latest **Firefox and Playwright WebKit runs pass the selected native-spacing
law**. Latest macOS Chrome and actual Linux Chromium runs remain unverified
because two generated routes are flagged nondeterministic, despite passing the
first baseline and rejecting the retained spacing fault. Safari never created
a session; it has no typography result. These classifications agree with the
raw evidence and the runner's conservative status gate.

## Exact receiving outcomes

All four use the same selected property `integration-native-spacing`, the
existing model/grammar/check and retained authored fault.165is the count of
selected passing baseline checks, not a count of fonts or all typography laws.
Other properties/files are explicitly skipped by ORACLE_CASE selection.

| Actual receiving environment | Recorded version | Selected baseline | Spacing fault | Nondeterministic routes | Defensible outcome |
| --- | --- | ---: | ---: | ---: | --- |
| macOS/Darwin 25.6, arm64, installed Google Chrome through Chromium launcher |157.0.8103.79|165 pass,0 fail|1 law kill|2|failed-or-unverified|
| Same macOS host, Playwright Firefox Nightly binary |157.0|165 pass,0 fail|1 law kill|0|passed-selected-spacing-law|
| Same macOS host, Playwright WebKit launcher |26.5|165 pass,0 fail|1 law kill|0|passed-selected-spacing-law|
| Actual Linux arm64 container, linuxkit 7.0.14 kernel, Chromium |156.0.8078.80|165 pass,0 fail|1 law kill|2|failed-or-unverified|
| Installed Safari via /usr/bin/safaridriver |No browser version recorded in session probe|No receiving run|None|Not applicable|session-unavailable/setup premise failure|

The four platform runs completed2026-11-23 UTC. Chrome 11:20:14→11:22:43,
Firefox 11:25:13→11:32:00, Linux 11:28:53→11:32:37,
WebKit 11:33:27→11:35:28. WebKit has completed; it is no longer pending.

Each oracle/results.json is nonprovisional, has no excluded faults and reports
the exact key
`src/typography/integration-spacing.ts#authored:portable-spacing-freeze`
killed by `native spacing` at the constructed numeric-ready route. The fault
replaces `(rhythm*density)/16` with density. It retains valid finite CSS while
breaking the adopted native-step/rhythm relationship, so this is an intended
spacing assertion, not a setup crash. --only selects this one fault; no claim
of a full spacing source mutation sweep follows.

Chrome/Linux both name these nondeterministic routes in their results:

- integration-native-spacing > fixed seed 20261121: generated
- integration-native-spacing > determinism: generated 0

Their first165passing baseline checks, native-spacing fault kill, zero reported
mutation gaps and child exit 0 do not erase these flags. The outer platform
status correctly stays failed-or-unverified. The flags do not alone establish
that cache retention, font paint, operating-system differences or a specific
browser defect caused the instability. That diagnosis remains separate.
Firefox/WebKit have an empty nondeterministic array and satisfy the complete
runner pass gate. platform.json does not embed the nondeterministic route list;
its failed status must be explained using oracle/results.json, not summary.md
or exit 0 alone.

All four results reuse run ID5d2450ab2ec9. That ID alone does not distinguish
platforms. Use the artifact path, platform-manifest hash, requested/actual
engine and timestamps together.

## Source identity audit

All four record dirty HEAD f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856. HEAD alone
is not their source identity. The selected source files have identical content
hashes across all four and still match the reviewed on-disk source:

| Selected-route file | SHA256 |
| --- | --- |
| src/typography/integration-spacing.ts |e6f06d053a1f92e6a767e267be40bfd5a561f95fde987cf0b034135b19666586|
| oracles/portable-platform.cjs |89259c1e3f9dee433534ae7392d0214784c93cb393d7827e101d1dbf94eeeb13|
| oracles/integration-model.ts |4dab9fcce95ceeb85873c8dcc498f448c2d617f90b95472b011479c31cd5b2b9|
| oracles/integration.oracle.test.ts |c2f2ca4ac699f4afa0bd014fe17c366cdc4ab0ab38bca790dd754a4ef568ee36|
| oracles/integration-browser-driver.ts |dabdd737726d204e7204d794c620662fd57162ecab2ef4903df972362fa8f83f|
| oracles/integration-fixture.tsx |a1cf3cedf6ea1932f37aadf706cdce4d07c439710402be99a0ef674a8ed40022|
| oracles/receiving-cache.ts |b99960cd2b101c64ea716a46d9592176e7bda815298e586067e99c9d51811c75|

The complete captured source manifests differ. Chrome captured the earlier
ownership-only oracle/mutant evidence; Firefox/Linux captured the latest owner
oracle. WebKit additionally captures an unused
oracles/.spacing-replay-diagnostic.vitest.config.ts. These do not change the
explicitly selected native-spacing route or its dependency hashes. Describe
this as identical selected-route source, not an identical whole working tree.
Source hashes are captured before each campaign; there is no post-run
whole-tree atomic snapshot. The later read-only hash comparison does not prove
that a file could never have changed temporarily during a run.

Latest Linux source-sync-latest.json has263entries. All260entries also present
in its receiving manifest agree exactly. Three copied evidence logs are absent
from the Git-derived receiving source list; package.json, pnpm-lock.yaml and
example/package.json are captured by the receiving manifest separately rather
than the sync file. No selected-route mismatch was found.

Historical `/private/tmp/.../chromium-receiving/platform.json` is explicitly
older: started10:39:31 UTC, no receiving-cache.ts entry, fixture hash 00d6291b...
and driver hash d2d40f85..., versus the current owned-cache fixture a1cf3ced...
and driver dabdd737.... It remains historical failed/unverified evidence and
must not be substituted for the updated chromium-cache-cleanup route.

## Font and dependency premises

All four fixture manifests have exact SHA256
68bece4ec9ab62e1dcd599c095a819eec109fde0cdecfa5694414360412f8a03.
All76recorded manifest-face descriptors are identical across runs. A read-only
hash audit confirms all76current frozen font files still match those hashes;
no generation or asset change occurred.

All102actual main/supplemental receiving font-resource records and their
anchors are also identical across runs. Every anchor's resource equals its
recorded sha256and its family/weight/style agree. The descriptor-array digests
computed by this review's canonical-JSON audit are:

-76 manifest faces:1e4177eea397125fd38bd59cbd27a20aa16a39540d56d3c641e25f5406473456
-102 receiving faces:c7f64e7db46db41f5ee5a067773c0c36b5e73c92739edfb7c1df089a645172e7

These record exact supplied bytes/anchors. They do not by themselves certify
every glyph's paint or native fallback selection. The capability page's
fontLoading.status=loaded explicitly describes an empty capability probe;
the real fixture separately loads supplied FontFace objects. Do not present
that empty page's status as all102faces having been rendered and inspected.

Every run records Playwright 1.62.1 and the same oracle pin
https://pkg.pr.new/TanStack/oracles/@tanstack/oracles@6d05f05.
The installed oracle package descriptor is version0.0.0 with package.json hash
249ec9afc63e7b98864ac8512be8aa631ed741e59445571c78640cd67f99af08.
Use the commit pin/hash, not the uninformative0.0.0 version alone. This package
hash is the descriptor hash, not a digest of every installed dependency byte.
macOS Node is 24.19.0; Linux Node is 24.8.0. Linux browser156and Mac Chrome157
are different builds, so these are not controlled same-browser-build OS pairs.

## Requested versus actual platform boundaries

Explicit requested engines/executables match each recorded launched engine.
macOS uses the installed Google Chrome executable; Firefox uses the recorded
Playwright Nightly path. WebKit uses pw_run.sh and browser.version 26.5. Its
Safari-like user agent does not make it installed Safari. The recorded WebKit
executable hash covers that launcher script, not an immutable whole-engine
bundle.

The Linux process records actual process.platform=linux, process.arch=arm64 and
Linux kernel release 7.0.14-linuxkit. Its local container execution is genuine
Linux userspace/kernel receiving, not a macOS simulation. The supplied
ImageOS=ubuntu24-container/ImageVersion=24.04.5 values come from the run script's
environment and are not an immutable image digest. This is one local arm64
container lane, not all Linux desktop distributions or bare-metal machines.
User agents say Intel/x86_64in some lanes despite process.arch=arm64; use the
recorded runtime architecture rather than guessing from the UA compatibility
string.

All probes record viewport1000×1200, DPR 1, visualViewportScale 1 and true scope,
cap-height adjustment and text-box support. displayScaling remains null. Generated
receiving histories include their own recorded viewport boundary choices;
the separate capability page's1000px width does not replace those histories.
No DPR 2, zoom/OS display scaling, Windows, Edge or cross-browser screenshot-paint
claim follows.

Safari's actual /usr/bin/safaridriver status endpoint was ready, but POST/session
returned HTTP 500/session-not-created: Allow remote automation was disabled.
The source only requests/cleans up a session and driver process; it changes no
Safari settings. No session, browser capabilities, font loading or typography
law ran. The JSON does not record the installed Safari product version, so a
“Safari27” label needs a separate version receipt. This is setup-unavailable,
not a Safari typography rejection, and Playwright WebKit does not fill it.

## Remaining report caveats

The selected law checks actual native spacing ladders, margins and stack gaps for
real Radix/MUI fixtures under the existing reference-rhythm model. The same
fixture collects other geometry, but those other laws are skipped here. The
results do not close original perceptual-size comparisons, cross-font ink
paint/clipping, editing/caret behavior, fallback-loading heuristics, every
integration, accessibility or whole-OS support. They also do not show that the
cache fix solved all Firefox/runtime performance problems; the result is this
bounded selected-spacing lane.

One existing prose mismatch remains: integration.oracle.test.ts's opening
scope says “Chrome” while law.limits says configured real browser and the
explicitly approved portable runner uses Firefox/WebKit too. Align that prose
when editing is appropriate, retaining the current raw evidence/source hashes.
This is a documentation/scope-description inconsistency, not a new spacing
formula or justification to relax an assertion.

The old scratch docs-addendum.md's statement “Only macOS has been exercised”
is now historical. Current reporting should distinguish actual Linux execution
from its unverified outcome, and actual Firefox/WebKit passes from Safari's
missing session. Archive the Linux evidence under the repository's versioned
evidence record before temporary-directory cleanup. Clean independent font
bundle/license transport, Windows, actual Safari, Edge and CI remain separate work.

## Evidence anchors and review disposition

All complete paths/hashes, exact source diffs, dependency/OS/browser metadata,
fonts, underlying nondeterministic names and historical-Linux distinction are
retained in `cross-platform-results-evidence.json`. The read/hash-only script
is `cross-platform-results-audit.py`; its compact output is .log. These are
artifact audits, not new typography/test runs.

| Platform manifest | SHA256 |
| --- | --- |
| work/harness-performance-20261123/chrome-spacing-neighbor/platform.json |e6627fcba13d9e6ace256a0a13b8311579d1d1545b6156874e31dab6c78b8335|
| work/harness-performance-20261123/firefox-spacing-neighbor/platform.json |6d0551f8b2a9207d0361f76154fc22f2e010138c40e242d278037ebeeb39a814|
| work/harness-performance-20261123/webkit-spacing-neighbor/platform.json |cc430187d8d23c55a364d11116806e343598b3d2aca72fb42fe0214c3d53ca5e|
| /private/tmp/typography-linux-20261123-9q6cgiyi/chromium-cache-cleanup/platform.json |b1c7bf6638177581dbc81c388208369f4be5ba5cb2a52d342e60398d9f4557d3|

ORC-001/005/006/012/014 (checklist v1) are the main obligations for this new
receiving evidence: scope/authority, actual entry/observation, intended fault
rejection, exact retained evidence and controlled/real-platform handoff.
Those support the narrow statuses above. ORC-002's existing independent model
is unchanged; source hashes establish that identity. ORC-003 has the scope
prose caveat just identified. ORC-010's previously reviewed runner cleanup is
unchanged; this artifact-only review is not a fresh process-leak proof.
No model/grammar/state/law/campaign-budget change was made in this review, so
ORC-004/007/008/009/013/015/016 add no new design obligations here; their original
requirements remain with the unchanged selected oracle and prior review.

No false passing platform status was found. The two nondeterministic outcomes
and Safari setup failure remain unverified, and must stay visible in summaries.
