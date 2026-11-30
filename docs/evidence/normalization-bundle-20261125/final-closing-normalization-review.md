# Closing normalization-bundle review

The previously raised CRLF transport and native-host/page-error attribution concerns are resolved for the inspected receiver. The shared metadata comparison also preserves permitted record/key ordering and diagnostic extensions in **both** recipe and source-token oracles. I found no remaining blocker in these specific repairs or in the previously reviewed producer grouping.

This is an independent, read-only closing review of source and saved evidence. I reread the installed `oracles-review` skill, checklist v1 and glossary. I ran no tests, browsers, builds or mutations, and changed no canonical files. This addendum closes the concerns in `final-normalization-bundle-review.md`; its earlier production/model review remains applicable.

## The repaired boundaries

**CRLF transport.** `prepare()` now emits empty stylesheet placeholders. After HTML parsing, `receiveSourceTokens()` assigns each asset through DOM `textContent`; the browser hashes that actual text against the supplied CSS. HTML parsing therefore no longer normalizes the CSS transport before the integrity comparison. Exact font-byte/measurement identity checks remain. The legal CRLF alternative passes 16/16 in `allowed-crlf.json`; the frozen receiver has 18/18 acquisition failures in `legacy-crlf.json`. Those historical failures are receiver defects, not typography-law kills.

**Native consumption.** `prepare()` actually calls `consumeNativeOptions()` around MUI theme construction and the real SSR fixture. After an adapted-options exception, the helper repeats the same fixture with a stock theme. Stock success permits a product rejection; stock failure throws an `AggregateError` containing primary and control diagnostics. This avoids attributing a broken host to typography, while exposing unusable generated options when the host works.

An independent reconstruction from that boundary predicts: a controlled primary construction fault with a working host is product failure; adding a stock-host construction fault makes acquisition failure, retaining both diagnostics. The fidelity oracle's input-only model predicts those channels. Its driver projects the actual `call`, `prepare` and `consumeNativeOptions` source into controlled and real React/MUI SSR contexts; its check observes channel, primary/host diagnostics and successful content at `handoff`. The 9 controlled combinations and 4 real SSR combinations have distinguishing cases rather than a model copied from the stock-control implementation.

The frozen-before fidelity campaign is 8 passed/8 failed: 7 law failures plus 1 failed calibration. `handoff-final.json` is 16/16, superseding the retained intermediate 15/16 result. Partial run `d491eabb0252` independently rejects all 3 authored helper faults through registered **native handoff attribution**: bypassing the stock control, hiding product rejection as acquisition, and losing the primary rejection when both fail.

**Page errors.** The receiver now throws on unexpected page errors before returning semantic observations; the check also throws if a receipt carries such errors. The driver records acquisition diagnostics and rethrows with the original cause. The deliberate page-error control is a receiving error in `pageerror-current.json`; the frozen implementation instead produces `OracleViolation` under **source token relationships** in `pageerror-legacy.json`. The current receiving error is the expected control outcome, not a product RED or a mutation kill. This establishes attribution, not full exception serialization by Vitest's JSON reporter.

**Metadata freedoms.** Both `recipe-receiving.oracle.test.tsx` and `source-token-consumers.oracle.test.ts` import and call the same `normalizationEvidenceMatches()`. Recipe checks pass the complete role collection, not an indexed role pair. The helper matches required roles by role and faces by weight/style, requires the expected family/status/resource, and rejects contradictory matching duplicates. It accepts record/key order and additional diagnostic fields/records. Required evidence checks remain present.

The representation-control source reverses object keys, roles and faces and adds diagnostic fields. Its initial frozen comparison fails 14/16; the repaired focused control passes 16/16. The final combined control also passes all 245 tests, including recipes, so the freedom is not confined to the source-token owner.

## Evidence checked

| Saved record | Outcome and meaning |
| --- | --- |
| `final-metadata-before.json` | 245/245 on frozen producer with repaired receiving/checks |
| `final-metadata-after.json` | 245/245 on canonical grouped producer |
| `final-allowed-key-order.json` | 245/245 with reordered/extended metadata |
| `handoff-final.json` | 16/16 native-handoff fidelity |
| `allowed-crlf.json` / `allowed-key-order.json` | 16/16 each legal representation control |
| `handoff-gaps/results.json` | 3 registered helper fault kills, clean 16-test baseline |
| `final-semantic-gaps/results.json` | Run `494e16928783`: 4 registered CSS fault kills |
| `firefox-source-tokens.json` | 18/18 for that selected receiver campaign |

I compared final before/after and metadata-control test identities and statuses: they are identical, with zero failures or pending tests. Their logs retain the same declared recipe and source-token reach, including all/none/partial evidence, both orders/vocabularies and source swap/return. This is behavioral preservation for the finite receiving domain, not byte equality of rendered observations.

In `494e16928783`, lost local face scale, lost local aliases and lost reference-leading correction are killed by **source token relationships**; removed code-owner exclusion is killed by existing **block controls**. These are actual registered assertion kills, not setup exceptions. The report is explicitly partial: its clean baseline selects 4 source-token tests plus 1 code test and leaves 14+625 unselected. It does not establish full automatic gap closure.

`canonical-projection-equivalence.json` records identical compiled JavaScript for the producer candidate and canonical formatting. Current canonical producer hash still matches that record. `after-size/results.json` keeps the original fixed target and records MUI three-snapshot CSS at **2,321,683 raw bytes**. Package and demo build logs show completion. These remain engineering/build observations; the original 50× target is not achieved. CSS compatibility remains explicitly RED with **1,206 findings** in `css-compat/report.json`.

## Checklist v1 disposition for the closure

| Requirement | Closing disposition |
| --- | --- |
| ORC-001 | Existing source/evidence/SSR and failure-fidelity promises supply authority; no new product or CSS-shape law. |
| ORC-002 | Input-only handoff prediction and independent glyph/line model remain; metadata comparison no longer treats serialization order as semantics. |
| ORC-003 | Current prose distinguishes product rejection, acquisition, finite receiving and limits. |
| ORC-004 | Existing consumer domain retained; legal CRLF/reordering alternatives are admitted and tested. Fidelity enumerates its 13 bounded combinations. |
| ORC-005 | Actual producer/native handoff and browser delivery are observed; attribution now has the stock-host witness. |
| ORC-006 | Frozen-before evidence, representation controls, page-error control and 3+4 registered kills have distinct classifications above. |
| ORC-007 | New source/fidelity campaigns are bounded enumeration; no random-domain reduction or budget change is introduced. |
| ORC-008 | No new stateful transition model; host/primary and metadata/order distinctions each have differing observations. |
| ORC-009 | Native options, stock host, acquisition and product rejection are explicitly distinguished. |
| ORC-010 | Primary/control causes are retained; original shared cleanup remains. Page errors no longer become typography violations. Full reporter serialization is not claimed. |
| ORC-011 | Legal representation alternatives challenge overconstraint; direct outline/advance and identical-run line observations remain independent of grouping. |
| ORC-012 | This addendum records the closed findings, source identity, all applicable dispositions and bounded evidence. Preserve it with the evidence when versioning this slice. |
| ORC-013 | Working/broken stock-host neighbors distinguish the attribution boundary; existing exact/missing evidence and source-return witnesses remain. |
| ORC-014 | Real MUI SSR handoff receives the faulty-options premise; DOM text and font-byte receipts retain the browser handoff. No all-host claim. |
| ORC-015 | Final logs retain declared receiving reach; fidelity enumerates controlled/real, success/product/acquisition and simultaneous faults. |
| ORC-016 | Fidelity cases/calibration and selected kills use registered oracle routes; no standalone fixed-answer test substitutes for a law. |

No broader browser/OS, arbitrary shaping/placement, complete mutation-inventory, release-readiness or universal clipping claim follows from this closure.

## Reviewed identity

Checkout HEAD was `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`; the reviewed working source is bound by these SHA256 values:

| File | SHA256 |
| --- | --- |
| `src/typography/font-normalization.ts` | `a982ff23fd91bfe87156d5911c3d9983ed4bcd868f210ffce9e12860c6da9ef7` |
| `oracles/source-token-receiver.ts` | `33374e452db61418b7a6435ffdadd14e128b8b78822a4a66d933cd0aa9bb093c` |
| `oracles/source-token-consumers.oracle.test.ts` | `1a4c95c99552bc95d8a5244eb4d153acdb36b3890beebdf062478fa0107d743d` |
| `oracles/source-token-model.ts` | `4a4d5669213614b9645aa10a7331b47592e442f7b557fa56159ee736ddb7cc39` |
| `oracles/normalization-evidence-check.ts` | `f301b8ba37c635f00ea7d61a9d228a43f3b025afb8431f485ec27f485e68f731` |
| `oracles/recipe-receiving.oracle.test.tsx` | `4f37a3d10b38400e7e10231f64a84ca0fbb0cf384f002eb9d4d0b2bb69785333` |
| `oracles/source-token-receiver-fidelity.oracle.test.ts` | `12a2dca8fd1842ded5a53c4571544bf6275c0814d98444933ece202db856e516` |
