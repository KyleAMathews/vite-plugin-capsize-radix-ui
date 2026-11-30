# Independent driver fidelity: closing addendum

The three gaps in `independent-driver-fidelity-review.md` are addressed in the inspected oracle source and supplied fault results. No further blocking finding in this narrow follow-up. The production driver and fixture are unchanged, so the existing expression/production review still stands.

I inspected source and saved evidence only; I ran no tests, browsers or mutations and made no canonical edits.

- **Complete prefix:** the independent provider supplies distinct, nonempty glyph/line/overflow records. The model predicts their complete painted prefix, and the observation/check compares the retained records rather than reducing them to row IDs.
- **Original diagnostics:** the authored acquisition error carries a distinguishable `receiverDetail`. The check requires both the original marker and that detail through the permitted recursive cause/error wrappers, without requiring object identity or one wrapper position.
- **Event semantics:** the controlled page now stores callbacks by event, emits only actual `pageerror` subscribers, and removes the requested event/callback pair. Wrong events and wrong callback identities therefore leave a visible subscription.

`driver-final.json` reports59/59 passes. Completed partial authored run `cf50f27fa21c` in `driver-final-gaps/results.json` has a59-test passing baseline and nine registered **error channel fidelity** kills, with no nondeterministic routes or crashed production reported. In addition to the previous five controls, it now rejects:

| New fault | Distinguishing receiving history |
| --- | --- |
| Retain row IDs while dropping prefix payload | Render acquisition failure after one completed scene. |
| Retain cause message while dropping original structured detail | Reset acquisition failure. |
| Remove the wrong event subscription | Clean completion leaves the actual listener installed. |
| Remove a different callback | Clean completion leaves the original callback installed. |

These results close the three specifically identified oracle gaps. “Nine killed” and the partial report's “0 gaps” are scoped to the selected authored faults; they are not a complete automatic mutation inventory or proof of browser/PNG/initialization/close correctness. The actual Chrome mount-versus-sensor controls, full626 typography receiving and72 driver neighbors remain separate evidence from the preceding review.

No typography law, CSS-expression requirement, font-sizing tolerance or production implementation changed to obtain these kills. This is stronger enforcement of the existing failure-fidelity boundary.

| Reviewed file | SHA256 |
| --- | --- |
| `oracles/code-browser-driver.ts` | `14b08c4992af1e9c7b8d7bff814ac04803884c636d7f653d1fbfef2668da8ebc` |
| `oracles/code-fixture.tsx` | `a1df73d3113327734501d7c7f2128579a344768b65b92fd7a291cc3daa02f41f` |
| `oracles/code-driver-fidelity.oracle.test.ts` | `1ffa94e42d4ad0e2d6dbc2510a591ea96ca8cff6f891dec682aec8014876716b` |

The prior checklist findings for prefix/cause observations (ORC-005/006/010) and controlled event-host fidelity (ORC-014) are resolved for this bounded model and its executed counterexamples. Other limits remain as stated in the independent review.
