# Independent project-inspection oracle review

November 23, 2026. Applied installed oracles-review, checklist v1 and glossary.
Read-only production/oracle review. Probe code and deliberately changed source
live only in this review's isolated scratch snapshot. No live source was edited.
Reviewed source hashes are retained in review-inspection-hashes.json.

## Confirmed finding I1: complete-proposal grammar only changes size and title

The accepted preview law says a complete proposed configuration is reported
separately, using the same supplied measurements, without applying the change.
But `inputs(h)` creates `proposed` by spreading the current config and changing
only title and baseFontSize. Profile, font stacks, weights, line heights,
coverage and contexts can never differ across the two sides of a generated
preview history.

I constructed a wrong preview adapter in a source-isolated copy:

```ts
proposed: inspectTypographyProject({
  ...project,
  config: {
    ...project.config,
    baseFontSize: proposed.baseFontSize,
    title: proposed.title,
  },
})
```

That implementation ignores most proposed settings. It nevertheless passes
ALL99 registered checks, including the fixed and random preview campaigns.
Raw: review-inspection-proposal-survivor.log. Both the unmodified live baseline
and the unmodified copied-source baseline also pass99/99; this is survival,
not a setup failure, timeout or unregistered assertion.

The smallest distinguishing complete proposal changes bodyFontFamily from
Body to Different (other size/title changes are optional). A second witness
replaces current `{article: ...}` contexts with `{}` and changes leading1.45
to1.2. The wrong adapter retains Body, article and1.45. This is recorded in
review-inspection-proposal-witness.json and its runnable .cjs probe. The actual
current implementation correctly receives these changes in the independent
probe; I1 is a missing enforcement/history distinction, not a confirmed
production defect.

Repair the grammar by varying proposed font, leading/profile/coverage and
context values independently of current inputs. Include replaced and removed
contexts as complete replacements, retain current measurement snapshots and
check both sides. Keep the authored original faulty design as a mutant:
review-inspection-authored.json. Existing provider/model machinery can predict
these proposals unchanged; no new typography law or sizing formula is needed.
ORC-004/012/013/015 apply: current reach names do not guarantee any non-size
proposal difference. The generated43/43audit remains true for its selected
faults but does not close this independently demonstrated survivor.

## Independent behavior reconstruction and passing evidence

From the public contract, a16px normal reference table with1.25multipliers
must yield20px body line height. A fully measured Body/Heading/Mono font set
can make outline/code statuses ready while glyph-envelope status stays
unverified. A context choosing an unmeasured body family must separately show
body normalization/code uncertainty, without changing another context's facts.
A complete proposal may remove contexts and choose a new font while current
facts and supplied measurements remain intact.

The standalone actual-source probe passes12checks:

- Deeply frozen project accepted and unchanged.
- Three simultaneous own contexts __proto__, toString and article retained;
  both special names select their authored recipes.
- Root20px normal spacing and exact-body/code readiness observed independently.
- Exact resource provenance retained.
- Missing body/code evidence in only the special-name context remains distinct.
- Complete proposal replaces contexts and exposes missing evidence for new font.
- Identical supplied measurement data retained on current/proposed reports.
- Mutating returned report data cannot change original input or sibling report.
- Omitted measurements preserve numeric leading without inventing font/glyph
  measurements.

Probe: review-inspection-probe.cjs / .json. Registered actual-source baseline:
99/99, review-inspection-baseline.log. Copied-source baseline:
99/99, review-inspection-isolated-baseline.log. TypeScript passes:
review-inspection-types.log. Parent's existing inspection-audit/summary.md
reports43/43generatedfaults rejected,0gaps; I did not duplicate that whole audit.

## Provider independence and mutability assessment

This is explicitly an adapter over the public Typography provider, not an
independent engine-math oracle. The driver reads that trusted provider using
input copies before invoking inspection. The model uses only those separately
recorded provider facts to predict the handoff, then a missing-category table
predicts diagnostics. It never consumes inspection/preview outputs to compute
expected options, tokens, statuses, rhythm or provenance. This trust boundary
is stated in the opening prose and limits; trusting the public engine here
is appropriate provided engine's own math/evidence oracles remain responsible.

Provider report and inspector results are structured clones, so they do not
share mutable reference/faces/profile objects. The driver retains a before
copy and compares inputs after inspect+preview. Source inspection and frozen
input/report-mutation probes found no caller-mutation or provenance defect.
Numeric leading readiness remains independent of font evidence; lowercase
anchors do not falsely prove repertoire envelopes. Diagnostics are correctly
categorized by context/role in observed cases.

## Checklist and remaining scope

ORC-001: existing maintainer read-only inspection direction/public provider
contract reused; no new math. ORC-002: trusted engine boundary explicit and
provider inputs independent. ORC-003: law/model/history/driver/check remain
separate and literate. ORC-004: I1 confirmed; current grammar handles missing/
partial/reference and face ambiguity but does not distinguish full proposals.
ORC-005: named adapter entry points run and return/input checkpoints observed.
ORC-006/007: clean calibration/fixed/random registered paths pass; I1 survivor
is retained with a legal distinguishing witness. ORC-008: no new state machine.
ORC-009: public engine terms are forwarded; evidence categories named plainly.
ORC-010: synchronous copies, errors recorded; no open browser resources.
ORC-011: trusted provider reasoning and direct numeric/missing-evidence probe
challenge common assumptions; they do not replace engine-math oracles.
ORC-012/013: I1 prevents complete-proposal enforcement claim until repaired.
ORC-014: SDK transport/validation and live-browser attestation remain separate;
no receiving claim inferred. ORC-015: current declared states reached, proposal
change regime missing. ORC-016: registered oracle contains law properties;
independent diagnostic probes are outside that file.

No current production defect was confirmed. This bounded adapter review needs
the I1history/mutant repair before a complete-proposal oracle verdict. MCP SDK
transport, runtime JSON validation, client integration, no-I/O behavior and
all font/rendering claims remain outside this adapter review.
