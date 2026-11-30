# Portable platform runner review

Independent review of `oracles/portable-platform.cjs` and
`oracles/mutants/portable/spacing.json` against `docs/cross-os-testing.md`,
`integration-native-spacing` and its real receiving driver/model. Read the pinned
oracle-review skill, glossary and checklist. No production, oracle, documentation
or study files were edited. No `--run` campaign was invoked. Scratch probes are
under `review-runner-probes/`; all outputs below are in this scratch directory.

## Confirmed findings still present at the reviewed snapshot

### P2 — tracked deleted source files prevent any receiving probe

The runner uses `git ls-files --cached --others` then reads every returned path.
A tracked deletion remains in that list. Its content read throws ENOENT, so a
valid dirty tree containing a removed source file cannot record/run evidence,
even when that deleted file is irrelevant to the selected receiving route.

Authority: the design requires recording source revision and dirty-source
content hashes; it does not restrict evidence runs to dirty trees without
deletions. This is a false refusal, not a false passing typography result.

Smallest witness: commit src/tracked.ts in a private scratch repository, delete
it, then run the copied premise-only entry with an empty controlled font catalog.
The runner records failed-or-unverified and ENOENT for src/tracked.ts before
browser acquisition. `review-runner-cli.json` captures the result. The controlled
catalog removes unrelated font/browser premises; this is not font-layout evidence.

Repair: record the missing tracked path as deleted (or hash a structured tree
entry that includes deletion), preserving all extant content hashes. Keep genuine
unreadable-file failures distinct from expected ENOENT deletions. Add a scratch
source-manifest control for tracked deletion.

### P2 — a symlinked evidence parent bypasses the frozen-fixture output guard

The frozen-tree check uses lexical path.relative before mkdir. A lexical path
outside prototype/dist can have an existing ancestor symlink into that directory.
The runner then creates the evidence directory and writes platform.json inside
the protected fixture tree.

Authority: the explicit guard promises evidence stays outside frozen prototype
fixtures; the task requires keeping frozen assets untouched. This is a local path
safety defect in that guard, not a third-party/security exploitation claim.

Smallest witness: in a private scratch repository, evidence-link points to
prototype/dist; invoke copied runner with --out evidence-link/new-report.
The guard permits it. `review-runner-cli.json` records protectedTreeWritten=true.
The eventual missing-browser error does not undo the directory/report write.
Only scratch fake fixtures were touched; actual frozen files remain untouched.

Repair: resolve the real path of the fixture root and the nearest existing output
ancestor, then check the prospective canonical destination before creating it.
On Windows, account for junctions/case-insensitive paths too. Retain the refusal
for an existing output directory, and keep the directory creation non-overwriting.

## Findings reported and addressed during review

- **Receiving font provenance omitted 26 actual faces.** The original report
  hashed 76 manifest faces; the receiving codeFontSources catalog loads 102.
  Additional 300/500 normal and italic assets from example/node_modules included
  Inter500. They were absent from both report.fonts and source hashes. Independent
  read-only catalog inspection is in `review-runner-fonts.json` and its scratch
  script. Current runner uses the actual input catalog, records all 102 resource
  hashes/anchors, hashes manifest bytes, and records example/package.json. This
  resolves the identified provenance omission without copying selection logic.
- **Absolute invocation used the caller's CWD for the font catalog.** After the
  provenance fix, invoking the runner by absolute path from the chat directory
  failed looking for chat/prototype/dist/manifest.json. The premise-only failure
  is retained in `review-runner-cwd/platform.json`. Current source resolves the
  requested output/executable against the invocation directory, records that
  directory, then changes to repo before importing the CWD-relative catalog.
  Source inspection confirms that ordering addresses the causal case.
- **Oracle binary resolution.** The parent observed ERR_PACKAGE_PATH_NOT_EXPORTED
  from require.resolve('@tanstack/oracles'). Current code resolves the explicitly
  exported @tanstack/oracles/package.json, reads bin and launches its absolute
  script via process.execPath. That avoids shell/pnpm.cmd quoting and the export
  mismatch. I did not launch a competing campaign to repeat the parent's run.

## Oracle reconstruction and result truthfulness

From the adopted law, native16px maps to one authored body rhythm, multiplied by
density. At rhythm24/density1, the native16 step must be24px. The authored mutant
returns density instead of rhythm*density/16, leaving that step16px, so native
spacing must reject it. The model derives its independent ladder from native
coefficients; the receiving fixture supplies actual gap/margin/ladder values.
The mutant's find text matches the real unit function once and preserves valid
finite CSS, so the intended failure is a spacing assertion rather than setup.

The runner preserves the existing property, fixed/random histories and model.
ORACLE_CASE selects the native-spacing property; --only selects the one authored
spacing mutant. Status gating does not treat a zero CLI exit alone as success:
it requires a nonempty passing baseline, exactly one killed fault, a nonprovisional
report, no nondeterminism and a normal zero exit. Capability-only success remains
premises-recorded and is explicitly distinguished from typography results. Missing
capabilities remain unverified. No unsupported cross-OS certification is implied
by those status strings.

The existing oracle's scope prose/law.limits still says Real Chrome while the
runner accepts Firefox/WebKit. Align that prose with the already-authorized
receiving-platform extension before citing those routes. No new formula, relaxed
tolerance, or model-only platform exception is justified by this review.

## Process, portability and evidence limits

- Child stdout/stderr is retained in a fresh log; spawn/exit/report-read failures
  yield failed-or-unverified, and the descriptor closes in finally. Probe browser
  close failures are preserved separately. SIGINT/SIGTERM forwarding handlers are
  removed on child error/close. No confirmed false-pass cleanup path was found.
- A successfully signalled child's termination is recorded, not promoted to a
  pass. Actual Windows process-tree shutdown is untested here; Node's Windows
  signal behavior must not be inferred from a macOS probe. This is an unresolved
  receiving premise, not a confirmed Windows leak.
- Native path operations and direct Node child arguments avoid POSIX shell
  quoting. The catalog's import.meta/createRequire file-URL handling is provided
  by Node; requiring erasable TypeScript makes Node24 an explicit runtime premise.
  Record/document that prerequisite in the portable command's usage.
- The report records displayScaling:null rather than inventing a value. The
  focused selected-spacing slice does not establish DPR2, screenshot pixel
  dimensions, native input paint, fallback/load order, or Safari. Keep those
  design-roadmap items distinguishable from current evidence.
- Source hashes are captured before the campaign only. Detecting source changes
  during a long run with a post-run comparison is a useful provenance hardening
  proposal; no mutation-during-run counterexample was executed in this review.
- Actual Chrome, Edge, Firefox/WebKit, OS-image and Safari matrix evidence belongs
  to the primary's receiving campaigns. This review does not establish any new
  browser/OS result.

No actual fixture/study generation occurred; prototype:prepare was never invoked.
