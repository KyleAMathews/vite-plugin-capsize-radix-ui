# Independent MCP validation final review

November 23, 2026. Read-only final review of the frozen parser/server source
and registered schema/SDK oracles. No production or oracle source was changed.
Final SHA-256 hashes are in review-mcp-validation-final-hashes.json.

## Verdict

M1/M1a/M2 remain repaired: supplied own dictionary keys survive validation,
malformed values beneath special keys are rejected, and positive finite
scientific pixel notation is accepted. Independent rebuilt receiving probes
and their limits are retained in review-mcp-validation-recheck.md.

R1 (ledger H2) is now corrected. The parser oracle no longer bans the legitimate
outer Zod union message "Invalid input". It predicts malformed field paths
from authored input plans, observes actual validation issues, and requires an
error at the predicted path. For a boolean supplied as a context's pixel-string
size, its additional expected-type comparison accepts either structured string
type information or explanatory expected-string message text. It does not
require one exact error sentence or the native Zod expected metadata field.
The opening prose states this semantic requirement. Valid union errors remain
permitted under the general path/error contract.

The actual comparison's message alternative uses /expected.*string/i. This is
bounded diagnostic recognition, not a claim to accept every possible natural
language rendering of the same concept. An equivalent representation can use
structured expected-type information. No current production diagnostic is
rejected by this comparison.

## Independent evidence on the final comparison

- Registered combined baseline after the final metadata-or-message relaxation:
  **231/231 passed** (33 parser, 198 SDK). Raw log:
  review-mcp-validation-final-freedom-baseline.log.
- Final project/parser/SDK TypeScript check: **passed**, exit 0, no output.
  Command: node node_modules/typescript/bin/tsc --project
  oracles/mcp-server.tsconfig.json --pretty false.
- Five diagnosis probes of the actual current oracle check all matched the
  intended contract: native expected-type metadata accepted; expected type in
  message only accepted; uninformative malformed map diagnostic rejected;
  legitimate generic union diagnostic accepted; wrong path rejected.
  review-mcp-format-freedom.cjs/.json retains the extraction and results.
  These are checker diagnosis probes, not registered mutation kills.

The parent's latest retained full run, protocol-schema-reviewed/results.json
(run 7bc436c19113), is nonprovisional: **231 baseline checks passed and all
153/153 faults were rejected on reproducible law routes**, including the three
original defects. It reports no crashed-production classifications, no gaps,
no exclusions, and no nondeterministic outcomes. This is a review of that
retained full audit plus an independently rerun current baseline; I did not
run a second full mutation audit.

## Scope and closure

Independent authored plans drive parser expectations; the implementation does
not supply its own expected values. SDK handoff expectations use separate
copied core-inspector inputs. Source input nonmutation, valid data preservation,
missing evidence, special own keys, malformed field paths, and the tested
protocol receiving routes are covered at their declared boundaries.

This closes the prior review's parser-baseline blocker and leaves no new
blocking finding in this bounded MCP/schema slice. It does not certify live
font loading/paint, arbitrary JavaScript objects/proxies, all numeric extrema,
a clean-network installation, or cross-platform browser behavior.
