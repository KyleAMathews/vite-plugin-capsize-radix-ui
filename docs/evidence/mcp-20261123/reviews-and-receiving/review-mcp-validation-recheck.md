# Independent MCP validation repair recheck

November 23, 2026. Read-only review of own-record preservation, malformed-value
validation, finite pixel syntax, parser oracle and real SDK/built receiving.
No production/oracle source was edited. MCP build artifacts were rebuilt for
the receiving probes. Initial evidence is preserved; rechecks use separate
filenames. Source/build snapshot hashes are in
review-mcp-validation-recheck-hashes.json.

## Behavior verdict

M1/M1a/M2 are repaired in the rechecked source/built paths. Own __proto__
contexts/reference keys survive; invalid values under those keys now return
errors; positive finite exponent pixel values are accepted. Complete existing
options and font provenance still round-trip. No new production defect found
in this bounded snapshot/schema boundary.

The registered parser verdict is currently blocked by an oracle overconstraint
R1 described below. Do not treat the combined suite as GREEN yet. This is
separate from the repaired own-key/exponent behavior.

## R1 — legitimate Zod union diagnostics rejected by a new phrase exclusion

The parser oracle independently constructs valid data or one authored malformed
field and predicts the field path. That is a sound model of the adopted JSON
preservation/error contract. However its current malformed check additionally
requires `i.message !== "Invalid input"`.

For `{config:{bodyWeight:false}}`, Zod correctly returns an invalid_union issue
at [config,bodyWeight], with top message "Invalid input" and nested errors that
explain expected number/normal/bold. headerLineHeight:false has the same valid
union diagnostic structure. The parser driver records only top-level path and
message, dropping those nested details; the new phrase exclusion then rejects
correct schema behavior. The law promises an error identifying its path, not
a ban on Zod's legitimate outer union message.

Independent registered combined run:228pass/3failof231; failures are
invalid-options/bodyWeight and generated bodyWeight/headerLineHeight cases.
Raw: review-mcp-validation-recheck-baseline.log. Direct source diagnostic data:
review-mcp-union-details.json. The retained parent protocol-schema-final run
has the same baseline issue, so its remaining blocked gap is not a whole-pass
verdict.

Repair the comparison/observation to accept legitimate union diagnostics under
the existing path/error contract. Preserve nested details if explaining error
content is a promise; do not add an exact phrase restriction solely to reject
a generated mutant. No new typography law is required. Parent was notified.

## Independent receiving evidence

Original special-key probe, rebuilt server:
review-mcp-special-contexts-recheck.mjs/.json now retains all three own
__proto__/toString/article contexts in inspect and preview.

Original validation probe, rebuilt server:
review-mcp-validation-probe-recheck.mjs/.json verifies complete configuration,
all supplied font anchors/resource provenance and full-proposal defaults;
missing evidence is successful unverified data; null/array/unknown/malformed
inputs error; malformed special context/reference values error; exact reference
own keys retained;1e2px succeeds and resolves100.

Built stdio receiving remains six passing checks:
review-mcp-stdio-recheck.mjs/.json. Preview leaves source-file hash unchanged,
subsequent calls reread external changes, malformed JSON yields an error, the
same session recovers after file repair, and no logging contaminates protocol.

Additional16neighborchecks pass:
review-mcp-schema-neighbors.mjs/.json. Discovery advertises contexts as object
with a strict18-option additionalProperties object schema. Decimal/upper-E/
plus-sign/exponent forms work for body/code/context sizes; zero, negative,
overflow, underflow-to-zero, nonfinite and junk forms error. __proto__, toString
and constructor dictionary keys survive independently.

Source strict-object neighbor probe:
review-mcp-unknown-own-keys.json rejects those same names when they are unknown
option/root fields rather than declared dictionary keys. No overlooked
strict-object sibling was found. Project/parser/SDK TypeScript passes:
review-mcp-validation-recheck-types.log.

The parent full audit includes both schema/server source and three retained
original defects. protocol-schema-final/results.json shows all three originals
rejected on registered SDK handoff routes; its total remains provisional while
the parser baseline overconstraint is present. No new full mutation certification
is claimed by these external diagnosis probes.

## Independence, bounds and checklist

Parser model predicts input preservation or validation failure/path from the
authored plan; it never calls the parser or reads parser-derived expectations.
Dynamic import/setup failures are recorded and cannot masquerade as a validation
error with an expected path. SDK expected reports come from separate copied
public-inspector inputs. These are appropriate separate trusted boundaries.

ORC-001/002/003: same existing JSON/provider contracts, independent models,
public checkpoints and explicit bounds. ORC-004/013/015: special own-key/value,
scientific size, full option and malformed map regimes now present; R1 must be
corrected without discarding its valid malformed-field histories. ORC-005/014:
source parser, real SDK and rebuilt stdio paths were exercised; no browser
attestation inferred. ORC-006/007: original faults retained and rejected by the
registered SDK law; combined clean baseline still blocked as reported.
ORC-008/009: no new model state; own dictionaries preserve engine names.
ORC-010: source input nonmutation observed, clients/servers closed; lifecycle
fault review is separate. ORC-011: direct union diagnostic formulation exposed
R1, which a generic top-message-only observation missed. ORC-012: original raw
reports and new recheck evidence retained. ORC-016: probes are external scratch
artifacts; no ordinary tests were added to the oracle file.

Limits remain supplied JSON snapshots/static anchors, current schema format,
local package build and tested protocol paths. No live font/paint, all numeric
extrema, clean-network install or cross-platform certification is made here.
