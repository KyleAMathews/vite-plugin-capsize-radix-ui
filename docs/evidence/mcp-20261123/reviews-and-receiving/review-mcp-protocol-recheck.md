# Independent MCP protocol recheck — 2026-11-23

Reviewer: `/root/review_integration_registration`. Read-only recheck under the installed `oracles-review` skill. Production/oracle files were not edited. Scratch setup fault injection was restored and all resources independently closed after each probe.

**Recheck verdict:** the previously reported context-key loss and cleanup fidelity defects are repaired at the tested boundaries. JSON text normalization correctly restores object-order freedom without weakening JSON value comparisons. No new defect was found in this recheck. This is not a claim that the complete generated schema audit has finished: audit-4 separately reports two issue-metadata gaps that remain the parent's audit work.

The earlier report used M2 for cleanup; the append-only parent ledger calls it M3, having assigned M2 to exponent pixel notation. This report uses names as well as IDs to avoid ambiguity.

## Independent observations

| Experiment | Result |
| --- | --- |
| Unmodified source baseline, real SDK + parser oracle | **231 pass**: 198 protocol  + 33 schema |
| Controlled Client.close rejection | Registered handoff/read-only/errors laws reject at cleanup; **1,183 client and 1,183 server close attempts** for 1,183 instances of each |
| Controlled McpServer.close rejection | Laws reject at cleanup; **1,207 client and 1,207 server close attempts** for 1,207 instances of each |
| Both closes reject | Laws reject at cleanup; **1,195 client and 1,195 server close attempts** for 1,195 instances of each |
| Incorrect structured report plus Client.close rejection | Primary **current** checkpoint retained for handoff/errors, **unchanged** for read-only; both closes attempted for all 1,193 instances |
| Recursively reverse JSON object-key order in returned text only | **198 protocol tests pass** across 1,644 modified text results; arrays and values retained |
| Change JSON text evidenceScope value only | Registered laws reject at current/unchanged; confirms parsed text is still judged independently of structuredContent |
| Rebuilt real SDK special-context inspect and preview | All three own keys `__proto__`, `toString`, `article` survive; no tool error |

Fault runs are assertion failures through registered `oracleProperty` comparisons, not setup errors/timeouts. Each fault campaign reports 129 failed/69 passed tests of 198; the important evidence is the named law/checkpoint and resource attempt counts. The setup restores prototypes and then closes retained client/server instances independently, so cleanup-fault experiments do not leave resources behind.

Raw scripts/config: `review-mcp-recheck.setup.ts`, `review-mcp-recheck.config.ts`. Per-mode logs/JSON are `review-mcp-recheck-{client,server,both,primary-client,text-order,text-corrupt}.{log,json}`. Compact evidence: `review-mcp-recheck-summary.json` and `review-mcp-recheck-runs.json`. Built special-context result: `review-mcp-recheck-special-contexts.json`; the original probe's default output was refreshed by this recheck and now shows the repaired result.

## Why the repairs satisfy the adopted contract

**Cleanup:** Promise.allSettled receives separately scheduled close calls, so a synchronous throw or async rejection from either cannot prevent the other attempt. Rejections are recorded with client/server identity. Every law compares its primary observations before inspecting cleanup errors; the combined fault confirms that cleanup does not replace the original failure/checkpoint. A successful primary trace with cleanup failure now fails, as ORC-010 requires.

**JSON:** JSON objects have no insertion-order promise in the adopted report contract. Parsing returned text makes the law compare its data rather than serialization key order. Text type/count and parsed values still enter the exact expected report comparison, alongside structuredContent. Arrays remain ordered. The reorder-accept/value-corrupt-reject pair independently distinguishes the intended allowed set from either byte equality or ignored text.

**Context/provenance preservation:** the current schema validates own map values without rebuilding the map, retains special own JSON keys and publishes object/additionalProperties metadata for tool discovery. The protocol's constructed `special-context` history exercises both supplied host context and proposed context, and malformed-special-value neighbors remain legal generated failures. Reference line-height maps also contain special own keys in measured histories and are compared in the supplied input report. The retained original record-loss mutants are listed in `oracles/mutants/mcp-server/review.json`.

**Complete proposals and isolation:** reset, changed font/context, and changed leading proposals still run through current/preview/unchanged/next checkpoints. The new full-options axis includes every current TypographyOptions field plus exact-face font anchors, while scientific-pixel histories cover the broadened supported lexical form. The same trusted public provider model and fixed/random campaign budget are retained; it has not been rewritten to match adapter output. Full current snapshots plus complete resets detect leakage of old options, fonts or contexts into the proposal. Input before/after comparison still checks host/proposal nonmutation.

## Checklist disposition relative to first review

All16 requirements were considered. ORC-001/002/003/007/009/016 retain their prior pass dispositions. ORC-008 remains not triggered by a new state machine: the forwarding model is stateless. ORC-004/005/013/015 are strengthened by full-options, scientific-pixel and constructed special-context histories with malformed neighbors; prior context-domain finding is repaired at the tested host/proposal boundary. ORC-006 is supported by retained source faults, existing calibrations and the independent controlled faults above. ORC-010 now passes the independent client/server/both/primary-plus-cleanup experiments. ORC-011's meaningful second formulation is the reorder/value distinction and independent SDK/provider information-preservation probe. ORC-014 retains the built SDK receiving witness and explicit supplied-snapshot/no-live-attestation limit. ORC-012 requires the parent to retain these deciding artifacts with the final versioned evidence; this scratch report alone is not the final full-audit record.

## Remaining audit work and limits

`protocol-schema-audit-4/summary.md` reports 153/155 mutants killed and two remaining ownRecord issue metadata gaps: dropping issue.code or issue.message is observed but not rejected. These are already known to the parent and are not dismissed by this recheck. The final generated audit must resolve them before claiming0 gaps.

The schema oracle independently judges authored JSON validation/preservation and actionable paths. It does not establish every malformed JS value, proxy/getter handling, filesystem permissions, all possible MCP host UIs, or live font paint. Existing synthetic reference/font data remain supplied evidence. No typography size formulas, measured study results or fitting decisions were changed or reapproved.

Exact reviewed source hashes and base HEAD are in `review-mcp-protocol-recheck-hashes.json`. Base HEAD: `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`; this is a dirty-tree review tied to file hashes, not a claim that HEAD contains the work.
