# Independent review: Linux portable-leaf receiving

Reviewed the Linux report, runner, font payload, saved observations, failure analysis, source excerpts and container lifecycle receipts with the installed `oracles-review` skill/checklist v1. **Pure checks only: no Docker command, browser run, native UI action, production edit or oracle/gap campaign.**

**Verdict: the retained evidence supports the reported bounded result.** Chromium receives the unchanged leaf candidate; Firefox rejects it through baseline placement in 80/192 cases. The offline nearest-rounding rival still fails 32/192. No new defect in the reviewed experiment or material overclaim in `linux-portable-leaf.md` was found. The original Firefox RED must remain visible; neither a post-hoc fit nor explanatory upstream source replaces it.

Verification code and data: `review-linux-portable-leaf.cjs`, `review-linux-portable-leaf-verification.json` and `.log`.

## Adaptation and identity

The Linux runner's entire `page.evaluate` body is byte-for-byte identical to the reviewed macOS CSS-dispatch parent. Its expected-result/checking block is byte-for-byte identical after removing the Linux-only terminal `process.exitCode=2` for a non-received candidate. Thus CSS branch selection, baseline equations, marker observation, target geometry, full-case validation, context guards and 0.05px/0.02px tolerances did not drift during platform adaptation.

Other changes are isolated to:

- Loading the already-supplied exact font payload rather than reopening repository font paths.
- Read-only dependency location, explicit Linux browser executable paths and environment/image provenance.
- A separately labeled one-case acquisition smoke and explicit rejected-result exit status.

Independently verified local hashes match adapter provenance and both full-run receipts:

| Artifact | SHA-256 |
| --- | --- |
| Parent runner | `18ed38c189679c1889398c74bc5dab1153cb5764db9d82f9d5cf66029516b67c` |
| Linux runner | `7270993db76e0ffd759a2a4a83dd5233b81820ba1722d021d6e900b85e2657dc` |
| Freeze | `6d3935f644334fa647261dbc2df291f51a0898bb727ac06a73108a0d76f4daa7` |
| Font payload | `7d6e0b50175d381311e7edfdd7e0d973abe534761854dc9bbab5fa4cfd531fd5` |

The Linux freeze bytes equal the macOS freeze bytes. The payload's embedded freeze equals that file. Each indexed face's complete frozen metadata matches. Independently decoded WOFF2 font bytes match every resource SHA-256; reopened font tables confirm UPM, hhea, typo metrics and use-typo flags. All eight sources contain every `Hgypqj` sample glyph. No substituted/synthesized font resource or revised metric was found in the reviewed input chain.

The receiving records identify Linux arm64, Ubuntu 24.04.5, kernel `7.0.14-linuxkit`, Node v26.13.0, read-only Playwright client 1.62.1, Chromium 156.0.8078.80 and Firefox 157.0, including Node/browser entry-executable digests. Before/after identity packets match exactly; fonts, runner, freeze and payload identities match independently checked local artifacts. The displayed DPR is 1, visual scale 1 and client viewport 900×700 in both full runs; required capability packets are present and select the intended CSS branch.

Docker invocation receipts consistently use immutable image ID `sha256:2f05f8a734509a7b3f26a912639488ee08f58a7b292d14d62271bcff9038768f`. The image tag does not imply a Playwright client version: the report correctly distinguishes its existing image tag from mounted JS 1.62.1. This reviewer did not run image inspection or independently rehash container-only executables. Those identities are supported by the saved in-container and host invocation receipts, not a fresh review-time Docker query. The mounted dependency tree is version-recorded, not exhaustively source-hashed.

## Complete observations and independent judgment

For each full engine receipt, independent reconstruction finds exactly the expected **576 unique keys**: eight faces × three physical sizes × two line-height ratios × two line counts × two translations × three kinds. Every expected key appears once. No missing, duplicated, filtered or additional case was found. Re-executing the unchanged pure checking block against the saved packets exactly reproduces each stored summary/status.

The portable model predicts authored top reference inset for the first baseline, requested line height between subsequent baselines, and top plus bottom insets plus `(lineCount−1)×lineHeight` for total height. Those target relationships are independent of the candidate formula. The raw model is the frozen engine hypothesis itself, tested against actual native layout; it is evidence about that hypothesis rather than an independent derivation of Gecko's implementation.

| Linux receiver | Raw baseline failures | Portable baseline failures | Rival baseline failures | Height/advance failures |
| --- | ---: | ---: | ---: | ---: |
| Chromium 156 | 0/192 | 0/192 | 164/192 | 0 |
| Firefox 157 | 80/192 | 80/192 | 192/192 | 0 |

Both records contain zero page errors, zero sensor perturbations above the unchanged threshold and zero incorrect branch tokens. Raw geometry, marker removal/nonperturbation and wrong-branch controls are retained. Firefox does not fail acquisition, font loading, source identity, display premises or branch selection: it completes receiving and records a geometric disagreement. That is a **candidate rejection**, not a setup failure, timeout or registered production-mutant kill.

The independently reproduced Firefox failing raw-face counts are Inter normal 16, Inter italic 16, Arvo 0, Alegreya Sans 16, Lato 0, Crimson Pro 8, Space Mono italic 8 and Literata italic 16. Maximum raw error is 0.51666260px; portable error is 0.52640198px. The report's opposite-sign Inter/Alegreya witness correctly rules out one universal constant offset for those samples.

## Offline rival and explanatory source

The separate nearest-rounding analysis was independently recomputed for all 192 retained Firefox raw cases. Its saved per-case predictions, observations and signed residuals match, after respecting the receipt's signed-error convention. The result is **32/192 failures**, maximum absolute error 0.51666260px: Arvo 16 and Lato 16. This is a post-hoc rival on existing observations, not fresh receiving, not a holdout and not a replacement for the original 80-case RED.

All three saved Mozilla source files match the source manifest hashes. In the pinned `gfxFT2FontBase.cpp`, maximum ascent/descent are first taken from FreeType size metrics; the later typo override uses `NS_round` only when the use-typo flag is set or both existing extents are zero. The frozen sources have the use-typo bit unset for Arvo and Lato, set for the other six. This is a concrete reason to investigate different metric paths rather than silently fit one global rounding rule. The report correctly states that this upstream source commit is **not matched to the installed Firefox binary**; it does not establish the exact runtime mechanism or validate a mixed-path replacement.

Any later source-motivated hypothesis must have its own frozen specification and receiving/holdout evidence. It must not overwrite the existing runner, receipts, threshold or failed nearest-rival record. This review proposes no new formula and makes no causal OS attribution.

## Acquisition classification and owned cleanup

Retained lifecycle/result hashes agree for both full runs and the successful staged smoke. Container IDs match their owned records. Docker arguments have `--rm`, network `none`, read-only root, read-only input/dependency mounts, writable evidence mount and explicit resource limits. The fallback removal code checks both ownership label and exact container name before `docker rm -f`; no unqualified removal of unrelated containers occurs.

- Initial direct Documents mount: Docker exit 125, no container ID, no browser receipt. Its permission failure is correctly classified as setup/acquisition failure. The final audit records the attempted owned name absent.
- Staged one-case Chromium smoke: clean geometry but `rival-not-distinguished`, exit 2. It is correctly retained as limited acquisition evidence, not promoted to a validated full candidate.
- Full Chromium: exit 0, `bounded-candidate-received`.
- Full Firefox: exit 2, `candidate-rejected`, completed 576-row observation with the baseline disagreements above.

The saved cleanup audit reports all four attempted/created owned names absent. Successful per-run receipts independently record empty remaining-container queries and stage removal. This reviewer verified that those recorded temporary stage paths are absent in the current host filesystem. `containers-before.jsonl` and `containers-after.jsonl` are empty; their contents do not demonstrate the existence or treatment of any particular unrelated container. The source shows only listing plus guarded owned cleanup, and the report makes no claim that an unrelated container was stopped.

This is verification of the **recorded runs' cleanup**, not a universal proof of every timeout, Docker daemon disconnect, missing-CID, cleanup/write-failure or ownership-mismatch path. No live container query was performed by this reviewer.

## Limits and checklist disposition

Mac/Linux comparison is confounded by different browser builds: macOS Chrome 158 versus Linux Chromium 156, and macOS Firefox 153 versus Linux Firefox 157. These observations do not isolate the operating system as the cause. Even the Linux Chromium success remains bounded leaf geometry on these fonts/versions/display settings; no browser-floor, paint, nested layout, native-control, fallback, production adapter or full-oracle result follows.

ORC-001/003: experiment and empirical candidate limits are stated, without inventing an adopted law. ORC-002/011: independent target relationships plus raw/rival/sensor formulations are visible. ORC-004/007/008/015: generated/stateful oracle requirements do not trigger; complete finite reconstruction was verified. ORC-005/014: real receiving premises/observations are preserved, with production and other boundaries explicitly unresolved. ORC-006/013: candidate/rival disagreements are genuine geometric observations, not registered kills or broad threshold closure. ORC-009: requested line height, candidate baseline, observed baseline and final status remain distinct. ORC-010: actual receipt/cleanup outcomes are retained and cross-checked; generic fault-path closure is not claimed. ORC-012: hashes, original RED, nearest-rival failure and review evidence are retained; version them before release claims. ORC-016: no example test was inserted into an oracle file.

The review's initial pure audit required two representation corrections—stripping the adapter's terminal exit-status assignment before byte comparison, and comparing saved signed residuals by magnitude. The initial audit is preserved as `review-linux-portable-leaf-initial-audit.json`; the final verification supersedes those review-only mismatches. They were not product failures or successful rejection witnesses.
