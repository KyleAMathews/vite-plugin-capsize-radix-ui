# Independent MUI inverse-role review follow-up

Reviewed November 23, 2026 by `/root/review_history_drivers`. The installed
`oracles-review` skill, checklist v1, glossary and challenge-review card were
read in full after the handoff. This review made no shared source, oracle,
documentation or sizing-study edits. Source hashes are in
`review-history-mui-hashes.json`; the matching snapshot is
`review-history-mui-source/`.

**No new product or enforcement defect found in this bounded follow-up.**
The new MUI inverse receiving cases repair a real omission in the previous
matrix. Independent actual-browser checks pass for all 108 direct cases.
This is not a full-campaign GREEN: the author's full fault phase is still
running, and its two exact-trace repeatability differences remain unresolved.

## Rebuilt observation and independent receiving check

The adopted authority is the automatic inline-code contract in
`docs/typography-engine.md`, backed by Kyle Mathews (KyleAMathews), November 21,
2026: a native source role supplies its size and requested face before code
substitution; inline code uses 92% of normalized source lowercase height;
code nesting applies the substitution once. Independent code-block size and
line height remain a separate promise.

From that contract, a 12px reference body with scale ratio 1.2 gives an h1
source size of 14.4px. For the actual measured Source Code Pro bold face, its
physical size must satisfy:

`physical em × measured code x-height / units-per-em = 14.4 × 1118/2048 × .92`.

The predicted glyph advance then follows from that physical em and the font
file's shaped `x` advance, independent of the production CSS selector. Putting
MUI Typography inside `code` must preserve that result just as putting `code`
inside the same Typography does. Caption and body1 use their own source sizes.

I independently reran the small real-MUI receiving probe against current
production. It uses actual React, MUI createTheme/ThemeProvider/Typography and
the original production callback in the browser; exact loaded Inter and Source
Code Pro normal/italic 400/700 WOFF2 resources supply the face premise. The
probe's expected sizes/advances come from direct font-file measurements. It
does not import the source role resolver or reproduce its new selector.

For each flat/scoped serializer, the 3 code tags × 3 native variants × 2 slants
× 3 tree forms produce 54 checked observations. All **108/108** pass. The
three tree forms are native text inside code, code inside native text, and
native text merged onto the code-family root. Existing advance and physical
size tolerances were unchanged. This corroborates the receiving boundary;
it is a diagnosis probe, not a registered mutant kill or a broad campaign.

Artifacts: `review-history-mui-inverse-recheck.cjs/.json` and successful
`review-history-mui-inverse-recheck-unsandboxed.log`. The initial sandbox
Chrome launch failure remains separately preserved in
`review-history-mui-inverse-recheck.log`; it was a setup failure, not a product
failure or kill. The same probe then completed outside that sandbox.

## Model, histories, production path and checkpoint

All 18 new `mui-inline-inside-*` expected roles have a matching unique actual
fixture ID: 3 code/kbd/samp tags × h1/caption/body1 × normal/italic. The model
selects the independently authored heading or body source, corresponding
weight, and role scale before applying the existing code/emphasis path. No
production CSS output or selector classifier enters that rule.

The fixture mounts actual MUI Typography as a span inside each corresponding
code-family root. The driver renders the public Typography serialization and
MUI adapter output across retained phases, records each ink result, and the
common lowercase check visits every expected ID at `rendered`. Missing IDs,
wrong family/weight/slant or wrong physical advance violate the same adopted
law. The added roles are checked across the existing generated fonts, weights,
sizes and histories, not only by a pinned example.

The new constructed `inverse native source roles` history uses body Josefin
Sans and heading Literata, distinct source sizes and heading weight 700. Its
declared state requires nonempty actual results and representative MUI h1,
caption-italic and Radix heading inverse readings in every phase. The check
still enforces all 18 MUI roles, beyond those representative reach readings.
No former history, fixed seed, random campaign or 25-run budget was removed.

Production adds `.MuiTypography-root` to the existing zero-specificity inline
descendant reset. It extends the shared path instead of introducing a second
MUI normalization algorithm. The pre inheritance selector keeps greater
specificity, so the earlier block ownership repair remains intact. The shared
scope oracle now explicitly owns `fontNormalizationRules`; lowercase matching
now explicitly owns `createCodeStyles`. Both earlier ownership clarity notes
are resolved.

## Challenges and evidence status

- **Enforcement:** Could the new native inverse trees be mounted without their
  effects being checked? Source tracing found a one-to-one fixture/model ID
  mapping; the common check consumes all 18 at every phase. The original
  missing-MUI implementation fails the extended registered oracle.
- **Formulation:** Could a valid implementation with different CSS spellings
  be rejected? The registered check judges selected family, weight/slant and
  physical advance; it does not mandate literal nominal font-size or a
  specific adjustment spelling. My small corroboration probe checks more
  implementation facts, but it does not replace that flexible registered law.
- **Composition:** Could the repair accidentally defeat code-block ownership?
  The new selector remains inside the existing `:where` list, preserving the
  established pre-rule priority. Retained block checks and the authored
  precedence fault remain in the full campaign. No new conflicting law or
  state machine was introduced.
- **Concepts:** Does inverse syntax deserve a new semantic algorithm? No: the
  same source-role/substitution model covers both wrapper orders. The added
  fixture dimension makes their promised equivalence observable.
- **Suitability:** Automatic 0.92 lowercase matching remains the adopted
  interim policy. The human perceptual sizing study is independent and was
  not changed or used to make this repair pass. No new suitability objection
  is established by this bounded code-cascade work.

Retained registered evidence read directly:

- `mui-inverse-red/summary.md`: extended lowercase law fails at `rendered` on
  original production for MUI h1 inside code. The selected fault was blocked
  by the baseline RED and does not count as a kill.
- `mui-inverse-green/summary.md`: 2 focused baseline tests pass, 624 skipped;
  the original missing-MUI authored fault is rejected through registered
  lowercase matching, with zero reported gaps. This is targeted evidence.
- `final-mui-green2/stream.log`: both complete baseline passes report
  626 code plus 725 scope tests, **1,351 total**, with all law comparisons
  passing. The exact trace comparison reports **2 nondeterministic routes**.
  The ten-fault phase is still running. Passing numeric comparisons do not
  erase those differences, and in-flight fault execution does not establish
  kills, zero gaps or complete closure.

## Checklist v1 disposition and remaining limits

ORC-001: existing authority and bounded native/face/browser limits retained.
ORC-002: independent outline/advance model remains separate from production
selectors. ORC-003: opening prose, source-before-substitution model note,
fixture/driver and common check remain distinguishable. ORC-004: the missing
inverse grammar is expanded, with tag/variant/slant semantic contributions;
no narrowing found. ORC-005: actual native receiving and every expected ID are
observed at the promised checkpoint. ORC-006: original RED and same-law
original-fault rejection retained; full ten-fault result pending. ORC-007:
same fixed/random property and budget retained. ORC-008's state-merging
obligation does not newly trigger: this adds a receiving form and required
reach, not a temporal semantic state split/merge. ORC-009: native source role,
code substitution and inverse tree map explicitly to the production boundary.
ORC-010: raw failures retained; the small browser probe closes in finally;
exact-trace repeatability remains unresolved. ORC-011: independent direct
font-file geometry plus inverse/wrapped/component relation corroborates the
registered arithmetic. ORC-012: snapshot/hash and raw reports retained here;
archive the completed source-matched campaign before a final closure claim.
ORC-013: original normal MUI inverse failure and passing wrapped/component
neighbors distinguish the missing consequence; the original fault is rejected.
ORC-014: actual MUI callback/native components and exact resources provide the
receiving premise. ORC-015: trace-backed inverse state and its constructed
different-source history retained. ORC-016: no ordinary unit tests inserted
into oracle files.

The direct probe establishes its exact native/font/browser matrix. It does not
certify all glyph paint, fallback/late loading, arbitrary sx/CSS overrides,
every native variant or responsive map, other OS environments, or all browser
lifecycle behavior. Those stated limits are not substitutes for resolving the
two repeatability differences or completing the current registered campaign.
No new reachable product counterexample was found in this review.
