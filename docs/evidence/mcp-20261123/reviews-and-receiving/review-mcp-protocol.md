# Independent MCP protocol review — 2026-11-23

Reviewer: `/root/review_integration_registration`. Read-only source/oracle review, with isolated SDK probes and a setup-only controlled cleanup fault. No production or oracle edits by the reviewer.

Verdict at review: two confirmed findings require repair/recheck. The read-only inspection/complete-proposal boundary is appropriate for the approved product scope; no typography model or font-size formula change is proposed.

## M1 — legal own context name silently disappears

**Claim challenged:** every valid host/request is forwarded as the public inspector's JSON report. Authority: adopted handoff law in `oracles/mcp-server.oracle.test.ts`, approved read-only inspection decisions, public `TypographyConfig.contexts: Record<string, TypographyOptions>` and inspector's `Object.keys`/`Object.fromEntries` behavior.

**Small witness:** JSON config contexts with own keys `__proto__`, `toString`, `article`, whose sizes are 22,20,18px. Predict without the adapter: three context reports and three groups of warnings remain. Public inspector produces all three. The built MCP adapter returns success for inspect and preview but loses `__proto__` in input, contexts and warning groups. The original `z.record` parser rebuilds the object while discarding that key.

**Evidence:** independently rerun `review-mcp-special-contexts.mjs`; result `review-mcp-special-contexts.json`. Console: expected `["__proto__","toString","article"]`; inspect/preview observed `["toString","article"]`; both `isError` false. This is a data-loss bug, not an assertion that the host should accept prototype mutation.

**Oracle gap:** only article/app keys were generated. Smallest general repair is a context-name generator including ordinary, empty, punctuation and inherited-looking own JSON keys, with constructed special-name reach, applied to host and proposal; include malformed neighboring values. Preserve reference record keys as supplied provenance too. Keep the trusted provider model and exact JSON comparison.

Parent began repair during review: source now validates own record entries without rebuilding and constructs a special-key history. Original bug is not marked closed here until final rebuilt receiving and oracle evidence are reviewed.

## M2 — cleanup failure both leaks cleanup work and passes all laws

**Claim challenged:** driver releases everything it creates and keeps cleanup diagnostics distinct. Authority: ORC-010 (checklist v1), protocol plan's explicit cleanup observation.

**Small witness:** SDK Client.close rejects. The driver puts `await client.close(); await server?.close()` in one try, so no server close is attempted. It records `cleanup-error`, but no law reads that observation. Controlled-premise witness injects rejection into Client.close and counts server close attempts, then independently restores methods and closes all instances in afterAll.

**Evidence:** `review-mcp-cleanup.setup.ts`, `.config.ts`, `.log`, `.json`. Against the parent-expanded special-context oracle, all **153 tests pass** while **351 client and 351 server instances** exist, **351 client closes** reject, and **0 server closes** are attempted. Resource recovery in the probe is separate from the tested driver's behavior. This is a harness fidelity defect, not a claim that the unmodified SDK currently rejects close.

**Repair:** attempt both resource releases independently; keep original failure/checkpoint and cleanup diagnostics distinguishable; ensure cleanup rejection cannot yield a passing successful history. Retain a controlled-close rejection witness (including each close independently and an existing-law failure plus cleanup rejection) so cleanup repair itself is observable.

## Independently rebuilt observation and trust boundary

From the adopted complete-preview law, `{config:{}}` means default settings and no old contexts, using the same supplied measurements; subsequent inspect still reads the current host project. Traced provider snapshot/model, real SDK InMemoryTransport call, recorded current/preview/unchanged/next checkpoints and exact data/text checks. No engine arithmetic is recomputed by this oracle: the public inspector is an explicitly separately protected trusted provider, and the adapter is the semantic object under judgment. The special-context witness independently tests the information-preservation boundary and exposed M1.

Reviewed `stdio-receiving.mjs` and its saved 13-check pass record. It uses the built ESM CLI, actual stdio client/server, file updates, complete reset, malformed file/request neighbors, nonmutation and recovery. Its evidence is supplied synthetic snapshots, not live measurements. It is a bounded receiving probe, not the generated campaign.

## Checklist disposition

| Requirement | Disposition |
| --- | --- |
| ORC-001 authority/limits | Pass for adopted protocol forwarding, read-only and malformed-vs-absent laws; live browser facts explicitly excluded. |
| ORC-002 independence | Pass for adapter boundary: trusted public inspector output is recorded from separate clones as provider input; model does not copy server logic. Provider arithmetic is separately owned. |
| ORC-003 responsibilities | Pass: prose separates laws, generated histories, production SDK path, recorded calls and exact comparison. |
| ORC-004 grammar | Finding M1: pinned context names omitted a legal domain dimension. Numeric/normal leading, complete proposal families, changed snapshots and invalid families otherwise represented. |
| ORC-005 observation | Finding M1 breaks exact handoff; cleanup observation also goes unchecked in M2. Current/preview/unchanged/next and errors otherwise reach distinct checks. |
| ORC-006 calibration | Three trace calibrations present; automated audit reports38/38 generated mutants rejected. Independent M1 witness and M2 controlled fault reveal what that audit missed. |
| ORC-007 campaigns | Pass on source: same25runs and fixed seed20261123/random through oracleProperty; no raw fast-check assertion. |
| ORC-008 state minimality | Not triggered by new state machine: forwarding model is stateless. Input snapshots are distinguished by current/preview/unchanged/next observations and have necessary continuations. |
| ORC-009 vocabulary | Pass: provider is explicitly trusted public inspector; current/preview map directly to tool results. |
| ORC-010 failure/cleanup | Finding M2 confirmed by controlled Client.close rejection. |
| ORC-011 second formulation | Special-key information-preservation probe is independent SDK/public-provider relation. No shared typography arithmetic fault is alleged. |
| ORC-012 review record | This report plus raw probes/hashes records current disposition. Parent must retain deciding evidence in the versioned slice record before a final audit claim. |
| ORC-013 boundary witness | Existing malformed/absent and complete reset/change witnesses present. M1 special-name versus ordinary name now supplies an additional semantic boundary. No universal validation coverage claim is supported. |
| ORC-014 handoff | SDK in-memory premise matches built stdio receiving witness for supplied project snapshots/file re-read. Live font/browser evidence expressly unresolved. |
| ORC-015 declared reach | Existing states have constructed histories, bases1 with fixed/random campaigns. Original grammar lacked required special-key distinction; parent added it during review. |
| ORC-016 law-only | Pass: oracleProperty routes only, no ordinary fixed expected-answer test in oracle file. Scratch probes are correctly separate. |

## Evidence and remaining uncertainty

Initial generated audit: `protocol-audit-2/summary.md`:144passing checks,38generated mutants killed,0reported gaps. That report alone did not establish either finding's boundary.

Review was against a dirty tree based on HEAD `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`. Hashes sampled after parent began M1 repair:

- server.ts `8597638d34c9d78538658c2c7780151cb0d943cf6376c030d501a9b8c72a8dff`
- schema.ts `e8252c34337c048f26e984de72ebc0e0f5b37ddae87631b29879f4feb6b10f35`
- cli.ts `ab84bc78948144cafa323bbac3ed9c157fb316d485eef67e2e66ffba34dc8d25`
- mcp-server.oracle.test.ts `87eac6272cc1b52ad90810270c4145f5404f4a1dfa0eadc803f312dd7ea41271`
- mcp-server.vitest.config.ts `fe498d20f1811b3a4e47a383c90308591436aff01a995da00d11848772a8ae30`
- project-inspection.ts `0a1f33afe70f21e6ed3df150329fe23eec0ba5b025988ef0c44010ebbaaace31`

Schema/CLI full validation ownership is not established by server-function mutation ownership. No claim is made about filesystem permission failures, all possible malformed JavaScript objects, automatic live font inspection or external MCP host UX. CLI connection cleanup is source-inspected only; no reachable partial-connect leak was demonstrated, so it is not reported as a third defect.
