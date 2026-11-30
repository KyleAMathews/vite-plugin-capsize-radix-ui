# Stock Firefox receiving acquisition

The shared receiving helper now accepts explicit stock Firefox BiDi acquisition:

```sh
ORACLE_BROWSER=firefox ORACLE_BROWSER_CHANNEL=moz-firefox \
  FIREFOX_PATH=/Applications/Firefox.app/Contents/MacOS/firefox <receiving-command>
```

This is an internal tool slice prepared for independent review and promotion.
Nothing was installed, committed, pushed or published. The canonical repository
and the `node_modules`, `prototype`, `docs` and `example` symlink targets were
read only. All 47 files in `starting-source-sha256.json` retain their original
hashes (`evidence/preservation.json`).

## Contract and changed files

`oracles/browser-launch.ts` permits only `moz-firefox` for the Firefox engine.
The selector chooses BiDi and may accompany an exact `FIREFOX_PATH`; both are
passed unchanged. Without a path, Playwright resolves its stock Firefox registry
entry. Chromium `chrome`/`msedge` plus a path still conflicts. Other engine and
selector combinations, including beta/nightly Firefox selectors, are rejected.
Omission still selects the pinned browser. Firefox's existing stationary-caret
preference remains unchanged.

`oracles/browser-launch.oracle.test.ts` adds the selector and nearby invalid
selectors to its finite request grammar, keeps the original observations and
checks, and adds coherent wrong-engine, dropped-selector and dropped-path
calibrations. A request-language table distinguishes product selectors from
the Firefox BiDi selector independently of production's validation expression.

`DOCS-PROPOSAL.md` supplies a proposed addition to `docs/cross-os-testing.md`
outside that read-only symlink. `evidence/` contains the before copies, executed
logs/results, live probe, six authored mutations and source identity receipts.

The adopted browser-identity law is retained: keep the requested engine and
explicit executable/product, choose the pinned bundle on omission, and reject
invalid/conflicting selections. The authorized option delta adds stock Firefox
BiDi as a supported, nonconflicting selector with an exact executable. No
rendering expectation, support floor, caret sensor or application code changed.
The portable identity-recording CLI still rejects channels, even with an exact
executable; this slice changes the shared helper used by receiving histories.

## Why the option means BiDi

The installed Playwright and core package are pinned at 1.62.1. Inspection of
`playwright-core/lib/coreBundle.js` establishes:

- Lines 45630–45633 delegate Firefox `moz-*` launch requests to `BidiFirefox`.
- Lines 43563 onward define that transport, using `--remote-debugging-port=0`
  and waiting for the WebDriver BiDi endpoint.
- Lines 39517–39528 select an explicit resolved executable before registry
  lookup. The registry selects `moz-firefox` only when no path was supplied.
- Lines 33025–33029 register stock Firefox, including this Mac's application
  executable. The actual launch logs corroborate that path.

The installed `LaunchOptions` type accepts `channel?: string` and
`executablePath?: string`; its channel prose documents Chromium distributions
but does not document `moz-firefox`. Thus this explicit integration is tied to
the installed implementation and live receipts, with no inferred guarantee for
other Playwright versions. `evidence/playwright-semantics.json` records the
inspected files' hashes and relevant excerpts.

## Oracle design and preservation

The installed oracles-design skill and glossary were read in full. The design
grammar card applied because the existing model changed. The preservation
relation is the named browser-identity law at returned choice and controlled
launch handoff, under the original headless and stationary-caret premises.
Error text and actual availability remain outside the controlled oracle.

The model has one input request, with explicit request taking precedence over
the environment and omission choosing Chromium. The selected path and foreign
paths distinguish exact identity from accidental cross-engine acquisition.
The selector table records whether a supported selector permits a path. Its
witnesses are pinned omission, Chrome product selection, Chromium product/path
conflict, stock Firefox BiDi with and without a path, and wrong-engine BiDi.
The driver records returned options, error, launch engine/options/count and
returned handle; the check judges them against that input-only prediction.

Compared across all 600 original histories, the table reconstruction changes no
old verdict: all pass before, during RED and after repair. The new finite domain
adds 450 histories: 36 newly supported Firefox selections and 414 rejected
requests. No original history, check or calibration was removed. Exact POSIX
and Windows-form paths remain opaque strings at this boundary. These finite
path forms do not establish actual Windows execution.

Two adjacent forms were considered: use the existing selector surface with an
explicit Firefox transport interpretation, or add a separate transport option.
The first was chosen under the task's authorization because it exactly matches
the installed Playwright API and adds no environment variable. The separate
option would require another validation/translation boundary. This is a bounded
contract addition, not a claim that all Playwright channels are supported.

## Executed checks

| Stage                                            | Result                                                                                          | Evidence                                                                         |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Original helper/oracle baseline                  | 603 passed: 600 histories and 3 framework/control tests                                         | `evidence/baseline.json`                                                         |
| Extended oracle on unchanged helper, before edit | RED: 1,017 passed, 39 failed                                                                    | `evidence/red.json`                                                              |
| RED gap-run baseline                             | Same 39 failures; selected mutation blocked by failing owner                                    | `evidence/red-gap/summary.md`                                                    |
| Repaired helper with unchanged extended oracle   | GREEN: all 1,056 passed                                                                         | `evidence/green.json`, `evidence/green-final.json`                               |
| Focused owned mutation run                       | 6/6 authored mutations killed by `browser identity`, 0 selected gaps, 0 nondeterministic routes | `evidence/focused-gaps-run/summary.md`, `evidence/focused-gaps-final/summary.md` |
| Strict TypeScript check of both changed files    | Passed                                                                                          | `evidence/typecheck.log`, `evidence/typecheck-final.log`                         |
| ESLint of both changed files                     | Passed after edit and at completion                                                             | `evidence/lint.log`, `evidence/lint-final.log`                                   |

RED comprises 36 supported `moz-firefox` history failures from the original
rejection, plus three new calibrations whose clean history consequently fails.
All 600 original histories and the original calibration continue passing.
Reach on GREEN: bundled 38, channel 40, path 100, invalid 872, foreign-path 525,
Windows-path 350, Firefox-BiDi 36 and Firefox-BiDi-with-path 24. States overlap.

The four calibrations reject silent engine substitution, coherent substitution
of the stock Firefox engine, coherent omission of its transport selector and
coherent omission of its exact path. Corrupting choice and handoff together
prevents mere consistency checks from supplying the distinction.

The authored mutations reintroduce selector rejection, reintroduce the
Firefox path/selector conflict, drop the exact path, drop the selector,
substitute Chromium at launch, and accept BiDi for the wrong engine. Their exact
edits are retained in `evidence/owned-mutants/selection.json`. These are
self-generated controls written after inspecting the oracle. Each was rejected
through the registered identity law, with no crash counted as a kill. The run
was explicitly restricted to those six mutations; it is not a full gap audit.
An initial mutant-file format refusal (empty replacement text) was corrected
to an explicit omission comment before the executed run; the refusal is retained.

## Actual browser identity and capability

The live probe calls `launchReceivingBrowser()` for all successful routes and
the missing-path control. It records helper options, executable realpath/hash,
runtime version/user agent and three CSS capability predicates. Debug output
records the actual spawned command and transport. Node24.19.0, Playwright1.62.1,
macOS Darwin25.6.0/arm64, headless, DPR1 were observed.

| Explicit request                                 | Actual version/transport                                    | `text-box`, `text-box-trim`, `text-box-edge` |
| ------------------------------------------------ | ----------------------------------------------------------- | -------------------------------------------- |
| Firefox + `moz-firefox` + exact application path | Firefox161.0 / BiDi                                         | all true                                     |
| Firefox + `moz-firefox`, no path                 | Firefox161.0 / BiDi at the same registered application path | all true                                     |
| Firefox, no selector/path                        | Firefox153.0 / Juggler at pinned cache path                 | all false                                    |

Stock executable:
`/Applications/Firefox.app/Contents/MacOS/firefox`, SHA256
`25c76eab2a47c589ef8baaf83539a3f958004490be0d424ffe5bad2617b24109`.

Pinned executable:
`/Users/kyle.mathews/Library/Caches/ms-playwright/firefox-1538/firefox/Nightly.app/Contents/MacOS/firefox`,
SHA256 `65ecab21ee6aa479836eb27aec213e15295f07ca21b5aa995d45bcaff4d09d7d`.

A nonexistent exact path with BiDi fails with the missing requested path and
does not launch a replacement. The deliberate stock-path-without-BiDi control
uses the helper's returned options with a bounded 5-second launch timeout; it
starts the stock executable with Juggler arguments and fails to create a session.
This live failure is separate from the oracle's precise dropped-transport
calibration; no arbitrary launch failure was counted as an oracle kill.

The initial sandboxed probe aborted both stock and pinned executables with
SIGABRT before obtaining sessions. Those records are retained under
`evidence/firefox-identities.sandbox-failed.json` and its paired log. Repeating
the same probe with approved host launch permission produced the successful
receipts in `evidence/firefox-identities.json` and `evidence/firefox-probe.log`.
Executable hashes cover executable files, not complete application bundles;
the prelaunch hash and runtime receipt are not an atomic whole-bundle snapshot.

## Remaining limits

This enables explicit receiving against the actual installed Firefox161. It
does not repair typography compatibility, certify any support floor, prove
native-caret behavior or run a rendering campaign. Capability predicates do not
replace those laws. No Safari/Windows/Edge or beta/nightly receiving was added.
The controlled oracle covers its declared finite request vocabulary, not all
possible environment strings. Review and promotion of the helper, oracle and
documentation proposal remain with the parent task.

The scratch copy omits the canonical hidden Prettier configuration. Final
formatting therefore reads the canonical `.prettierrc` explicitly, and final
ESLint applies those same formatting options on its command line. No local
configuration file was added or source style changed for that setup detail.

## Automatic gap follow-up

After independent review, the installed automatic gap check ran over exactly
`oracles/browser-launch.ts`, with its one owning mocked oracle. No helper or
oracle source changed for this follow-up. The original helper and original
oracle were copied to `evidence/automatic-before-package` for the old run; its
dependency link is read only. Both runs used two CLI contexts, without `--only`,
`--sample` or authored mutations:

```sh
node_modules/.bin/oracle-gaps --package . \
  --source oracles/browser-launch.ts \
  --config oracles/browser-launch.vitest.config.ts \
  --contexts 2 --out evidence/automatic-new
```

The old run used the same command from `evidence/automatic-before-package`,
with `../../node_modules/.bin/oracle-gaps` and `--out ../automatic-old`.

| Automatic run          | Baseline     | Generated mutations | Law kills | Survivors reported as gaps | Nondeterministic routes |
| ---------------------- | ------------ | ------------------- | --------- | -------------------------- | ----------------------- |
| Original helper/oracle | 603 passed   | 36                  | 33        | 3                          | 0                       |
| Current helper/oracle  | 1,056 passed | 40                  | 37        | 3                          | 0                       |

The stable-key comparison has 26 shared keys: all 23 previously killed keys
remain killed, and the same three surviving keys remain surviving. All 14 new
stable keys are killed. Ten old keys disappear because their validation
expression anchors changed. The net automatic mutation count increases by four.
`evidence/automatic-key-comparison.json` retains the exact shared/new/removed
accounting. The original six authored kills remain separate selected evidence.

All three current survivors have outcome `survived` and class `not-judged`.
Each changes only a thrown payload from an Error object to `undefined`:

| Current ID / line | Exact original expression replaced with `undefined`                     | Distinguishing request                                        |
| ----------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------- |
| M6 / 14           | `Error(\`Unsupported receiving engine: ${requested}\`)`                 | engine `invalid`, empty environment                           |
| M18 / 25          | `Error(\`Unsupported receiving product ${channel} for ${engine}\`)`     | Firefox with channel `chrome`                                 |
| M24 / 29          | `Error(\`Choose a receiving executable or product channel, not both\`)` | Chromium with exact path `/test/browser` and channel `chrome` |

Their full stable keys share prefix
`oracles/browser-launch.ts#receivingBrowserChoice:value-undefined:` and end,
respectively, in these anchors:

```text
throw Error ( `Unsupported receiving engine: ${ requested } `)
throw Error ( `Unsupported receiving product ${ channel } for ${ engine } `)
throw Error ( `Choose a receiving executable or product channel, not both`)
```

For every survivor the installed CLI directive is:
`Make a law in <test> reject the changed value.` The named test is
`oracles/browser-launch.oracle.test.ts`. Reports and complete raw results are
retained in `evidence/automatic-old/` and `evidence/automatic-new/`.

The design-grammar trigger of three gaps in one function therefore applies.
Its parts remain the input engine/path/selector, the returned choice, and the
controlled launch handoff. Each has an identity witness described above. The
thrown payload is an observed difference, but the law explicitly states that
rejection payloads are unspecified; both endpoints still throw before browser
acquisition in each survivor. There is no adopted Error-instance or error-text
promise to reconstruct. No history, law, source guard or check was changed to
clear these results.

`evidence/survivor-witness-probe.cjs` executes the current baseline and each
exact mutation in separate scratch files, through both public entry points.
`evidence/automatic-survivor-witnesses.json` records `threw: true` for all six
baseline endpoint calls and all six mutated endpoint calls; the thrown type
changes from `object` to `undefined`. The registered oracle runs separately
confirm that invalid requests still cause no controlled launch call.

These are recorded as open allowed-alternative gaps under the existing
unspecified-payload clause, pending the framework's recognition of that allowed
set and the parent's adoption decision. The automatic result is **three gaps**,
not zero. Every mutation the installed automatic generator produced for this
helper was executed, but that finite generated set is not an exhaustive proof
over the helper's possible implementations or every environment string. No
broader production graph, rendering campaign or infrastructure work was run.
