# Independent MCP snapshot/schema/stdio review

November 23, 2026. Read-only review of mcp/src/schema.ts, server.ts, cli.ts,
SDK receiving oracle and built package. Applied installed oracles-review,
checklist v1 and glossary. Production/oracle files were not edited. Original
source/built snapshot and hashes: review-mcp-validation-snapshot/ and
review-mcp-validation-hashes.json. Parent was notified of both findings before
this report. No engine-arithmetic verdict is made.

## M1 — own __proto__ dictionary entries are silently removed and not validated

The public project/preview contract forwards complete configuration and supplied
provenance. Core inspection supports arbitrary own context names, including
__proto__ and toString. Runtime validation must reject malformed entries rather
than silently dropping them.

Through the real built MCP SDK server, supply this JSON-derived context object:

```json
{"__proto__":{"baseFontSize":"22px"},"toString":{"baseFontSize":"20px"},"article":{"baseFontSize":"18px"}}
```

Core inspection reports all three own contexts. Both MCP inspect and preview
return success with only toString/article. z.record strips the __proto__ entry.
The same happens to a supplied own __proto__ key in reference.lineHeights.
This loses config/provenance at both the host-parse and preview-argument boundary.

Worse, replacing that context's baseFontSize with false still returns success;
`reference.lineHeights:{"__proto__":-1}` also returns success. Those values are
malformed for the declared schema and would error under ordinary dictionary
keys. The skipped key also bypasses value validation.

Evidence: review-mcp-special-contexts.mjs/.json and
review-mcp-validation-probe.mjs/.json. These are actual SDK built-server calls,
not predictions from reading Zod. No prototype pollution is asserted; the
confirmed defect is own-entry loss and skipped validation.

Repair both record schemas with validation that visits and preserves every
own entry, including __proto__, while rejecting null/arrays/nonobjects and
invalid values. Keep tools/list's object/additionalProperties discovery schema
truthful. Add special own-key valid/invalid histories for host snapshots and
proposals, retain these original faults, and audit the schema source itself.
The current protocol grammar contains only article/app contexts, so it cannot
distinguish this defect.

## M2 — positive exponent pixel values accepted by the engine are rejected

`{config:{baseFontSize:"1e2px"}}` resolves to100px through the public engine and
matches the existing `${number}px` type/CSS numeric form. MCP rejects it through
its decimal-only px regex. The same shared regex governs codeBlockFontSize and
context sizes. This is a representational compatibility mismatch; no new sizing
formula is required to accept the existing positive finite value.

Evidence: review-mcp-validation-probe.json includes engine result100 and MCP
isErrortrue. Extend the supported positive finite pixel syntax consistently,
including exponent forms, or explicitly establish/document a narrower snapshot
format. Keep zero, negative, nonfinite and malformed strings invalid. Parent
was sent this finding separately from M1.

## Passing independent receiving probes

The complete valid snapshot includes every existing option, two contexts,
exact supplied font anchors/resource provenance and reference metadata. MCP's
result equals JSON serialization of the public inspector. Complete proposals
reset omissions and preserve supplied measurement data. Missing measurements
successfully return structured unverified categories. Ordinary malformed values
(null host, unknown option, array contexts, null context, array reference map,
zero xHeight) return errors as expected. Raw:
review-mcp-validation-probe.mjs/.json.

The built stdio package independently passes six receiving checks:

- Correct supplied-project-snapshot scope and structured missing-data report.
- Preview leaves source-file bytes/hash unchanged.
- Later calls reread external source-file updates.
- Malformed JSON yields a tool error without killing the session.
- The same session recovers after repairing that file.
- No stderr/logging contamination during normal protocol operations.

Runnable probe and raw results: review-mcp-stdio.mjs/.json. Probe source files
are scratch artifacts, not user project files.

## Oracle evidence and scope

Read retained protocol-audit-2/summary.md:144checks,38/38generatedfaults
rejected,0gaps. That run reports one selected source file (server.ts); it does
not by itself audit schema validation decisions. Its malformed-input examples
exercise useful public receiving paths, but do not include special own keys
or finite exponent sizes. M1/M2 therefore remain confirmed despite that clean
selected campaign. Schema ownership/source selection or a separate schema
oracle is needed for a validation-coverage claim.

The public inspector is a legitimate trusted provider for this protocol
handoff; it is run separately on copied inputs, and supplied snapshot scope is
explicit. Inspect/preview annotations and no-write tool set agree with this
boundary. No live font/browser attestation is inferred from these snapshots.
The CLI reads exactly the supplied path per call and does not apply previews.

ORC-001/002/003: adopted read-only/complete-proposal/public-provider behavior
is clear and separate from engine math. ORC-004/013/015: M1/M2 reveal missing
valid and invalid schema regimes. ORC-005/014: real SDK in-memory and built
stdio paths were exercised. ORC-006/007: parent retains fixed/random campaign;
no independent mutant kill is claimed by these probes. ORC-008/009: no new
model-state proposal; own context names retain engine vocabulary. ORC-010:
standalone probes close clients/servers; driver cleanup enforcement was not
changed in this read-only review. ORC-011: direct engine and protocol results
provide independent handoff witnesses. ORC-012: original raw results and
snapshot hashes retained. ORC-016: these are external diagnosis probes, not
ordinary tests added to the oracle file.

Current production verdict: M1 breaks handoff/validation and needs repair;
M2 is an existing-input compatibility mismatch. Recheck both against the
expanded registered oracle and rebuilt stdio package. Filesystem permission
behavior, package clean installation, SDK cancellation/cleanup faults, all
numeric extrema and live font measurements remain outside this report.
