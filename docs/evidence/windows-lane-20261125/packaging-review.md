# Final three evidence archives — bounded packaging review

The final three local archives pass this packaging/source/README audit. No blocking packaging finding remains. I did not run browsers, install dependencies, execute Windows/PowerShell or workflows, change production or archives, upload source, or publish anything.

## Exact final archive identities

| Archive | Tar files | Gzip bytes | Gzip SHA-256 |
| --- | ---: | ---: | --- |
| windows-lane-20261125 | 214 | 685067 | `7190900c4dee9ae41e8292c0ef441ad845ab15f6925dbec5d86adca231a5a990` |
| firefox-observer-diagnostic-20261125 | 118 | 383563 | `0d6d6f446ee383a0895d45400d20267ac018cde6ea22b18ef273c0ddb4ebc775` |
| portable-flow-receiver-20261125 | 17 | 291831 | `a8222d9a5c2c172198e8dea13472fad2556e0e16a876f6cfef79457f80dc2f4f` |

Every decompressed member matches its manifest's size and SHA-256. There are no missing, extra, duplicate, unsafe-path or non-file members. Every reviewed source copy matches the repository and its manifest: six Windows helper/workflow files, five unchanged Firefox production/fixture/check files, and seven portable-flow source files. All archived scratch records match the current frozen local records. No post-freeze additions were omitted within the selected record roots.

The earlier Windows candidate was 212 files/684285 bytes, SHA-256 `04bd42538bf89616abaf4b0f7a2716959612447bfa4f91089726fc50d762a2a2`. It passed the earlier packaging checks. The parent then added the pinned action's MIT license and provenance notice and regenerated Windows only. Its earlier checks are preserved as `final-slices-checks-before-license-addition.json`; that earlier identity is not the final archive identity.

## Windows: evidence, current source and license association

The archive retains original reviews, repair reviews, original/repair sources, RED/GREEN records, authored-fault records and negative archive fixtures. The author GREEN and both independent reviewer JSON runs each record 189 passed, zero failed/pending. The final grammar on the original reviewed sources records 97 passed/92 failed. All 13 authored-fault reports record an intended registered law rejection; the reviews distinguish collateral failures from those rejections. The 55 original identities and the qualified spacing-positive/missing-byte changes remain explained, rather than claimed byte-identical.

I independently read the local current source candidate without extracting or executing it. It is 8960000 bytes, SHA-256 `3af76ee623dd7a35b07d0c80e62d264d420107f6b12d7a4069af9bea3bf90e16`; its manifest is `067fd3eddb991499c56b698e37df9cec9f9e34a0120b03691c66fdf50ad4471d`. All 700 listed payloads match their declared hashes; there are exactly 701 members including the exact manifest bytes, with no extras. All 596 ordinary selected canonical files match the repository. All 102 font faces match their canonical restore destinations/resource hashes; their referenced license bytes/hashes also match (39 distinct license files). The two other payloads are the explicit generated `.npmrc` and projected `receiving/font-inventory.json`.

The archived actual transport receipt explicitly identifies Darwin/arm64, transport mode, nine completed zero-exit commands, no source drift or primary/cleanup error, and synthetic receiving commit `142478cfba63dacea22cc22ce688e14dac9b981e`. The independent review retains its read-only 701 Git tree/index blob checks. I did not repeat that transport or the Git experiment. No native Windows inference follows from the receipt's `execution:native` field; the README makes that distinction.

The added `download-artifact-vendor-notice.json` associates the retained third-party TypeScript with `actions/download-artifact` commit `d3f86a106a0bac45b974a628896c90dbdf5c8093`. That commit matches the archived action pin and workflow pin. The adjacent license has the MIT grant and GitHub/contributor copyright; its SHA-256 `3e855ffa704114a51628ef8f0bf3aeb41728adf9d9070e263bf58aa5640b0eb5` matches the notice. The historical retained TypeScript copy is identical to the named root copy. This confirms local license/provenance association; this review did not re-fetch upstream to authenticate the claimed remote revision.

The historical `snapshot-v2.tar` and both local Windows ledgers are excluded. The current source archive bytes also remain local by design; the evidence archive includes its manifest, hashes and transport records. Deliberately invalid small fixture tars remain negative test evidence, not an installed dependency tree. The README accurately retains the unexecuted Windows/Edge/PowerShell/artifact-service, native termination, browser/font receiving, floor and paint/caret limits, and links HELP-005.

## Firefox: retained failures and unchanged authority

All 64 named diagnostic packets are present exactly once. Direct packet inspection independently finds the four censored callbacks21/runaway packets named in the review, with no packet errors. The archive retains their raw data, the exact delivery cutoff, transforms/loggers/runners, native controls, source freezes, analysis, decision note and full independent review. All five `before/` source copies equal the reviewed/current source bytes.

The independent pure review records zero rejections by the existing geometry/alignment checks and four lifecycle rejections. The README keeps those four failures, plus the existing determinism failures, visible. I independently compared the complete retained first/second traces in all four pairs: all nonempty differences are callback fields. Native single-write, finite-four, alternating/censored and same-value-at-sentinel controls are retained. The README correctly treats these as finite/censored diagnostics, recognizes logging perturbation and unresolved startup causes, and makes no loop-safety, geometry-repair, new-law or registered-kill claim. Caps20/60 and source identities remain unchanged. HELP-006 exists and is the stated decision boundary.

## Portable flow: rejected candidate, fresh DOM limits

The archive retains the executed and preflight-failing source, exact emission/source/font identities, all actual observations, receipt, independent review and verification. The raw result has 16 rows and 7312 checks. Recounting its failures yields zero for current output and 24 for the candidate: three foreign-boundary failures at each of eight order/input scenes. The receipt and README agree. The additional 192 native-role arithmetic checks and reproduced compiler/adapter identity remain in the independent review record.

The README accurately limits this to the exact two-family candidate: other scoped rules and code registrations remain. It explicitly says each input scene rebuilds fresh DOM, and does not substitute these scenes for retained-node update/portal lifecycle evidence. Styles/dimensions do not certify full baselines, paint, browser floors or other platforms. No API/law/dependency/floor change or CSS reduction is claimed; HELP-002 remains the open representation question.

## Exclusions, links and preservation

All top-level README relative links resolve, including the Windows helper README, inactive workflow and HELP-002/005/006 document. Broad filename exclusion of `ledger` holds in all three final archives; the portable wording ledger is excluded too. No dependency-tree, browser-profile, participant/study-session filename or common credential-pattern hits were found. This is a bounded inventory/pattern scan, not a universal secret-content certification.

I independently recomputed the frozen-study baseline again: all 63 files remain unchanged. No participant files or study payloads were added to these evidence archives.

Machine evidence is in `final-slices-checks.json` and `final-slices-claim-checks.json`; their read-only check programs are adjacent. This verdict establishes local packaging integrity, source identity and agreement between the retained evidence and the README claims. It does not independently rerun the archived oracle/browser campaigns or certify remote/native execution.
