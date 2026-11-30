# Independent bounded codec-isolation review — 2026-11-29

**Provisional product verdict: no defect found in the bounded valid-font repair.** The frozen registered properties pass independently; one selected source-fault survivor remains open as an enforcement finding. This review does not certify family API delivery or reopen the asset/malformed-binary review.

The reviewed production tuple is:

| File | SHA256 |
| --- | --- |
| `src/typography/woff2-owned.ts` | `f0c444d5bf45dd589360f23a55a7088d6d2371eb5b6098d548557dd4a2576b5e` |
| `src/typography/static-font-asset.ts` | `5d12fb745bbba4ee2e8967e0119163a558b93467434b2faa44c8d2b733901be3` |
| `src/typography/native-input-source.ts` | `5542e2b60b4b80f48d133ef2777976e39aa3d2672141bb6bd5b857dc20b94e85` |
| `src/typography/static-font-family.ts` | `8a5b95a37662b2b60ad2480a992d2433963deca993530bc439ace186be1b720d` |

`reviewed-source-sha256.json` pins the initial entry/oracle/legacy source identities. `frozen-source-verification.json` verifies all 13 final frozen files with zero mismatches. Final public oracle SHA256 is `59fd094b04a846d80bcb4a26537525e6c639de02f515841d5d797f390c0b997c`; helper oracle is `05f8fc92a5298a6ef33e80fdb4c91f1131f61893463139f4598540ab014c6610`. I read the installed oracles-review skill, glossary and checklist again, the adopted overnight exact-resource/final-byte handoff authority, protected-input design and oracle, and the asset follow-up authority. I inspected the before/current source diff, concurrency law/model/driver/check, receiving entry, retained RED/GREEN and existing codec package implementation. I wrote only under this review directory. No installs, commits, pushes, publication, malformed inputs, font artifact mutations or broad mutation campaign were run.

## Contract prediction and implementation

Predict before considering the repair: simultaneous valid Inter static, Josefin static/family, and Source Serif/native requests must each return the same deterministic artifact they return alone. Source provenance must still identify each original hash/weight/style; the prepared final hash and measurement must identify the actual returned bytes. Inter predicts integer UPM 2048 and residual 1 from its exact reference appearance. Josefin normal 400 predicts integer UPM 813 from the independently expressed direct-ratio appearance equation, followed by its actual nonzero residual. A native face retains its original UPM and original anchor while its returned byte hash identifies the derived input font.

The repair retains `Symbol.for('typography-next.owned-woff2-decoder-queues.v1')` exactly. Both ESM and CJS copies, including previously loaded native-input modules, therefore use the same global WeakMap for the same decoder function. The operation runs in the queued callback and `Buffer.from(await operation(bytes))` copies pooled output before that callback resolves. Compression uses the decoder as its owner too, so current static work cannot bypass cooperating native jobs. The caught tail resolves on either success or rejection while the original result still rejects. No new flag, result format, face identity rule, numerical tolerance or normalization behavior is introduced.

The native source diff only extracts the existing queue implementation and replaces its call with the shared helper. Static preparation routes its input decode, final compression and verification decode through that helper. `font-source-build.ts` is byte-identical to the retained before copy, and browser entry sources do not import the helper. The family function remains a per-face caller; this review does not require a particular internal scheduling policy.

## Independent execution

Replay from the family working copy:

```sh
node codec-isolation-20261129/review/receiving.mjs
```

`receiving-results.json` and `receiving.log` record a fresh Node process with independently bundled ESM and CJS copies of the receiving entry, plus ESM and CJS copies of the **before-repair native-input module**. The batch contains current ESM static Inter, current CJS static Josefin, current ESM four-face Josefin family, current CJS native Source Serif, legacy ESM native Inter and legacy CJS native Josefin.

All six requests are ready. Concurrent and reverse-order batches match the corresponding serial controls exactly. A separate check derives UPM from original outlines/direct appearance ratios and verifies every source identity, final resource hash, original native anchor, final prepared anchor, outline measurements and residual. Original source buffers remain unchanged. Every returned public byte buffer remains unchanged through the later operations. A retained decoder result also stays unchanged after two subsequent real-font codec jobs from the other module copy.

For failure recovery, a controlled operation on a valid-font queue rejects with a sentinel error while three valid public jobs are pending. The original rejection object is preserved; all three neighboring requests complete and match their serial controls. This is an explicitly controlled collaborator failure, not evidence that an aborted or malformed WASM operation can recover.

The initial probe incorrectly expected the family API in `font-source-build.ts`, where it has not yet been exported. That call failed before entering production. `entry-setup-receiving*` retain the setup result; it is not a product failure or a kill. The corrected probe uses `oracles/codec-receiving-entry.ts`, so this is receiving of separately built functions, not a packed-package or completed public-family-export test.

## Retained oracle evidence

The new public concurrency oracle has eight finite valid-font batch histories across same/different resources, same/different family faces and requests, and mixed helpers. Its model reads source identities and outlines, not preparation outputs or queue state. Its public comparison admits current deterministic serialization while allowing arbitrary completion order; the driver drains every promise with `Promise.allSettled` and records errors as data. Output outlines are parsed through fontkit without issuing unowned decoder calls during the batch.

`RED.log` has four direct valid-font law failures on the unchanged implementation; the separate calibration-clean-baseline failure is not counted as a fifth product witness. `GREEN.log` records 12/12, and `family-GREEN.log` records 80/80 neighboring family checks. I independently reran the registered valid-font property with its cache redirected into this review directory: `registered-GREEN.log` also records 12/12 and all eight declared batch states. Existing source/body sizing and final-byte receiving semantics are unchanged. The original native queue symbol and key type remain compatible.

I identified a missing ownership declaration for the newly centralized helper during review. This is resolved in the frozen files: the public oracle names `woff2-owned.ts`, and `woff2-owned.oracle.test.ts` owns its function directly. The new four-history controlled property uses valid font bytes in a pooled provider, explicit gates, existing/fresh global leases and success/rejection. It checks retained hashes after both jobs settle, actual peak provider overlap, legacy blocking and a healthy neighbor after failure. The model has no queue. It drains both operations, releases gates, observes a poisoned tail without masking it, and deletes its controlled owner. Its controlled failure remains separate from real codec availability. I independently ran the frozen two-file registered set: **20/20 pass**, all eight public batch states occur, and each of fresh owner/legacy owner/success/failure-release occurs twice (`registered-final-GREEN.log`). The selected source-fault result and its remaining enforcement finding are recorded below.

## Checklist v1 disposition

| Requirement | Bounded review outcome |
| --- | --- |
| ORC-001 | Existing exact-source/final-byte/native isolation authorities and finite valid-font limits are explicit. |
| ORC-002 | Model uses independent source parsing/direct appearance ratios and serial/concurrent relation, without queue or preparation helpers. Shared fontkit interpretation is the existing trusted base. |
| ORC-003 | Law, finite histories, source model, production driver, returned observations and completed checkpoint are distinct and explained. |
| ORC-004 | Same/different source, face and helper distinctions each contribute a contention witness. The domain is a finite product of valid real fonts; no old history is removed. |
| ORC-005 | Real static/family/native entry points run and every returned hash/anchor/geometry is checked. Centralized ownership omission was raised and repaired in the frozen files. |
| ORC-006 | RED distinguishes actual source refusal under contention. Refusal and swapped-source calibrations are present; copy/overlap/failure calibrations pass; selected campaign rejects eight faults and leaves one final-verification-decode bypass survivor open. No setup failure is called a kill. |
| ORC-007 | Not triggered by these bounded enumerated public histories; no random generated campaign is claimed. |
| ORC-008 | No stateful oracle model is introduced. Production queue tail is distinguished by later valid jobs after rejection; legacy/current copies distinguish the global ownership scope. |
| ORC-009 | Original requested source, derived final artifact, native original anchor and private family alias remain separate, using project terms. |
| ORC-010 | Driver drains jobs. Review probe awaits every operation and retains rejection identity; no worker/process/browser resources remain running. |
| ORC-011 | Independent direct-ratio identity/geometry checks supplement the serial relation. Mixed built/legacy module receiving independently tests the shared-owner premise. |
| ORC-012 | This report and source hashes bind review to an isolated uncommitted snapshot. It is not a versioned release/full-refactor audit or whole bug-class closure claim. |
| ORC-013 | The unchanged implementation's valid concurrent refusal, serial controls and same-resource neighbors distinguish the adopted isolation consequence. |
| ORC-014 | Real installed codecs and real font resources supply public receiving premises. The controlled failure check does not claim recovery from a real codec abort. |
| ORC-015 | Retained public run records all eight declared batch states. Frozen helper run records fresh owner, legacy owner, success and failure release twice each. |
| ORC-016 | Reviewed public oracle uses registered properties; review probes remain outside oracle source. |

There is no new renderer/browser/paint/platform/package certification here. The review does not claim an automatic audit of every changed function, arbitrary worker realms, direct third-party codec calls that bypass the helper, cancellation or recovery after a codec abort. Family aggregation/API delivery is under a separate independent review. The prior malformed-source/asset campaign is not resumed or closed by this repair.

## Selected-fault outcome: open enforcement finding

The nine selected authored source faults finished with **8 registered kills, 1 survival, 0 unowned source warnings** (run963494861d4c; `../selected-faults/results.json` and `summary.md`). The survivor is `authored:codec-static-final-decode-bypass` at `src/typography/static-font-asset.ts:401`: replacing the helper call for final verification decoding with a direct codec call plus outside copy passes the current finite public histories. The helper copy/queue/owner/key/tail faults and static source-decode/compress/native-decode bypasses are rejected.

This is a confirmed enforcement gap; no counterexample against the frozen correct production is claimed. The result is not called equivalent or closed by a limit. The missing schedule dimension is a newcomer arriving while an earlier request is in final verification decoding. A focused phase-staggered valid-font history, using a gated real decoder provider if needed, can distinguish whether that operation retains the shared lease until its pooled output is owned. The original and new valid requests must retain their respective real artifact/hash/measurement observations. The author has been notified; no malformed input or broad mutation campaign is needed. Final evidence verdict remains open pending the focused result.
