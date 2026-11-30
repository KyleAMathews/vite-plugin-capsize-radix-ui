# Oracle foundations before broader receiving

Research date: November 24, 2026. This is an implementation handoff, not an oracle repair or a new compatibility certificate. Production, oracle, configuration and dependency files were left unchanged. Source reading, prior executed evidence, a small executed classification probe, and proposed work are distinguished below.

Repair the reference-provider grammar first. Then make failed child runs retain their evidence, and establish a bounded, source-identified built-artifact receiving route. A supported automatic browser-build mutation transport remains an upstream dependency; an actual source fault rejected by the existing law is valuable evidence but does not close that automatic gap.

Related work: [portable text geometry](portable-text-geometry.md), [portable scope and code](portable-scope-and-code.md), [Windows receiving](windows-receiving.md), [Safari/display receiving](safari-and-display-receiving.md), and [fallback lifecycle](fallback-lifecycle.md). Broader portability experiments should start from a harness that can distinguish a missing premise, a runner failure, and a rejected product observation. In particular, source-metric pseudo-element experiments must retain baseline-sensitive fault controls; a good total height can hide a baseline error. Scope alternatives must reject an A→B→A ownership fault before wider receiving. These are shared handoff requirements, not permission to relax current geometry or ownership laws.

## 1. Frozen obligations and current evidence

The adopted November 23 SSR contract already decides the reference question: normal leading compiles synchronously without browser measurements or runtime JavaScript. An omitted reference uses bundled Inter metrics, while a supplied snapshot remains an exact-size custom override. This work strengthens enforcement of that contract. It requires no repeated approval of SSR behavior.

The independent default prediction is `size × (1984 + 494 + 0) / 2048`; at 16px this is **19.359375px**. A deliberately different complete table can supply **21.46px** at 16px. An explicit empty table with normal leading gives nine missing core sizes, unverified status and no resolved CSS. Numeric 1.5 leading remains 24px at 16px, including when an empty custom snapshot is supplied. General rhythm remains 16px in each case.

Authority and prior executed evidence:

- [Typography engine](../../typography-engine.md), deterministic normal/default versus explicit incomplete custom snapshots; [deterministic-leading oracle](../../../oracles/deterministic-leading.oracle.test.ts), property `deterministic-leading-ssr`; [facade oracle](../../../oracles/typography.oracle.test.ts), executable default/custom model.
- [Compatibility evidence](../../evidence/compatibility-20261124/README.md): selected macOS spacing has a baseline RED caused by the old fixture premise; Linux selected spacing ended in a framework worker error. Neither is a successful portability certificate.
- The retained SSR review independently exercised actual public APIs without a DOM. It found omitted/undefined default ready, complete custom ready with its supplied value, empty/partial custom unverified with exact missing sizes, and numeric leading independent of snapshot completeness. That review's raw probes remain in the compatibility research workspace; this research did not repeat the browser campaign.

Keep appearance normalization, authored line height, profile protection and semantic spacing separate. Preserve the frozen appearance rule, normalized-body-size rhythm, physical raw CSS sizing, native control weight/face distinctions, and the existing rounding tolerances. No font shrink, leading increase, study refit, browser-floor change or exclusion is part of this repair.

## 2. Reference grammar: precise repair surface

### The actual defect

[IntegrationPlan](../../../oracles/integration-plan.ts) has `normal:boolean` and `missing:boolean`. [compileIntegration](../../../oracles/integration-compiler.ts) translates `missing` into `reference:undefined`; [renderIntegration](../../../oracles/integration-browser-driver.ts) skips measuring Inter in that case. The product therefore receives its valid bundled default. The generic readiness check in [integration.oracle.test.ts](../../../oracles/integration.oracle.test.ts), around lines 478–493, still demands unverified status and nine missing sizes. This check runs within each of the six integration properties, so spacing is only the first visible casualty.

Changing that assertion to ready would lose the intended incomplete-custom state. Preserve that state as an explicit input and add default-normal as its own state.

### Recommended reduced representation

Keep authored leading independent from the provider:

```ts
type ReferenceMode = 'default' | 'custom-complete' | 'custom-incomplete'
// normal:boolean still selects numeric versus normal authored leading.
```

Use one provider dispatch in the driver and one independent expected-leading rule in a test-free model companion. Default omits `reference`; complete supplies `{family,context,lineHeights}`; incomplete supplies an explicit object whose required exact keys are absent. Start with an empty incomplete table to retain the existing nine-missing witness. Preserve partial/one-missing-key coverage in the facade and shadcn boundaries, and add an integration partial-table axis only if its extra receiving checkpoint is needed.

The design-grammar trigger applies because the model changes and the shared boundary has six laws. The preservation relation is **named adopted laws at every existing render/update checkpoint**, with the obsolete missing/default interpretation corrected under the already adopted SSR law. Existing legal numeric and complete-custom observations remain legal; explicit incomplete custom becomes representable again; omitted normal is newly required in this integration grammar. The new representation removes an ambiguous flag rather than adding an overlapping default flag. An alternative is a discriminated provider object containing its table; it carries provenance well but makes the arbitrary and fixed-history reconstruction larger. Two independent booleans admit overlapping meanings and should be avoided.

| Part | Job and distinguishing witness |
| --- | --- |
| `normal` | Numeric 1.5 with incomplete custom is still ready; normal with that same table is unverified. |
| `referenceMode` | Omitted/default normal gives 19.359375px; complete custom can give 21.46px; empty custom gives no resolved CSS. |
| Supplied table and provenance | Exact per-size custom values distinguish actual override use from silently using a proportional/default reference. |
| Required-size set | A table containing the base size but missing another required role size stays unverified. |
| Update phase | A table covering the initial sizes does not automatically cover the base+0.5 update. |
| Host/native role/context | Correct body leading alone cannot establish every variant, standalone control, neighbor, nested root or open portal. |

A reference mode outside the union is a nearby invalid grammar input. A complete-table history must actually contain all independently required keys; an incomplete-table history must omit at least one required key when normal leading is active. Numeric leading is legal with every provider mode. Each fixed/constructed history must reconstruct through the arbitrary; use primitive leaves and invertible mappings, not post-generation filtering.

### Every implementation site to account for

Paths and line numbers identify the source read on this date; raw source hashes are retained with the research probe.

| Site | Required work |
| --- | --- |
| `oracles/integration-plan.ts` | Replace `missing` with the explicit provider axis. Preserve `normal`, numeric `leading`, profiles, density, contexts, viewport, portal and update fields. |
| `oracles/integration-compiler.ts::compileIntegration` | Default omits the custom object; incomplete passes an explicit object. Preserve both registered adapters and main/neighbor/nested construction. `referenceRequests` remains a production request, never the authority for expected sizes. |
| `oracles/integration-browser-driver.ts::renderIntegration` | Measure unmodified Inter only for measured complete custom histories. Default and explicit empty custom require zero measurement calls. Record provider mode, requested sizes, exact supplied table and provenance per phase. Include them in the existing complete handoff/cache identity. |
| `oracles/integration.oracle.test.ts` grammar/witness/reached | Replace the old state split with constructed numeric, bundled normal, complete custom normal and incomplete custom normal histories. Retain all font, weight, missing-native-face, zero, nonlinear, density, shallow/deep/oversized profile, negative-margin, breakpoint, update and portal histories. |
| Same file `model`, around 370–399 | Body line height is numeric `base×leading`, bundled `base×2478/2048`, or the exact supplied custom entry. Derive readiness and missing keys independently. Rename local `rhythm` to `bodyLineHeight` throughout its geometry consumers; spacing already correctly uses `base`. |
| Same file generic check, around 478–501 | Gate on independently predicted readiness, then compare core and both adapters' structured status and missing sizes. Check empty core/adapter CSS for incomplete custom; the current fixture only forwards part of that evidence. Do not derive readiness from an adapter result. |
| Same file native-role leading, around 568–573 | Replace the direct `p.reference[...]` lookup with the mode-aware expected-leading rule at each native role size. A body-only change leaves default-mode roles broken. Preserve heading leading and native variant versus HTML-rank mapping. |
| Same file remaining body geometry checks, around 633–830 | Update the renamed line-height model field across standalone body/code/control/menu/portal/protected-box checks without turning it into spacing rhythm. Preserve comparisons at every phase. |
| `oracles/integration-controls.oracle.test.ts` | Migrate the plan arbitrary/witness. Its model has separate body and per-native-role custom table lookups around 290–310, not just a top-level readiness branch. Preserve native input/reference-line differences, Radix size steps, MUI role coefficients, nested numeric control context and font evidence. Add a bundled-normal ready witness beside the existing measured-normal witness. |
| `oracles/integration-composition.oracle.test.ts` | Its arbitrary deliberately fixes numeric leading. Migrate its constant provider field mechanically and keep its independent numeric composition model and full history budget. It need not acquire unrelated normal branches. |
| `oracles/integration-native-fixtures.tsx`, `oracles/integration-fixture-resources.oracle.test.ts`, `oracles/native-input-driver.ts` | Migrate typed plan literals (`missing:false` currently appears in each). They use numeric histories: choose `default` explicitly and keep their receiving/resource/native-input laws intact. |
| `oracles/integration-fixture.tsx::mount` | Forward the provider packet and public compilation evidence without recomputing expected geometry. Capture missing/ready status and stylesheet emptiness before mounting; do not manufacture a successful render for incomplete custom input. |
| `oracles/integration-compiler-registry.ts`, `integration-hosts.ts` | These currently enumerate **Radix and MUI**, not all four demo hosts. Preserve actual factory calls in the instrumented Node graph and plain CSS/config handoff. Do not claim Base UI/shadcn browser coverage from this registry. |
| `oracles/typography.oracle.test.ts` opening prose | Its opening example still says omitted normal is unverified, while its executable model already uses the SSR distinction. Correct prose with the grammar repair. |

Search every `IntegrationPlan` construction/import after the rename; the table is a source-read migration inventory, not a substitute for typechecking.

### Shared adapters beyond that browser registry

The other harnesses already preserve explicit incomplete input. Do not globally replace every `missing` field merely because it has that name.

- [integration-spacing.oracle.test.ts](../../../oracles/integration-spacing.oracle.test.ts) deliberately sends `{lineHeights:{}}` for missing evidence and a controlled complete table otherwise. Its readiness model is internally consistent; it lacks the default-normal axis. Extend that axis and terminology while retaining numeric/fractional/deep histories and 100 runs, seed 20261121.
- [base-ui-spacing.oracle.test.ts](../../../oracles/base-ui-spacing.oracle.test.ts) calls the core CSS emitter plus **Base UI, Radix, shadcn and MUI** factories. This is the smallest common four-adapter declaration boundary for all three provider modes. Update both readiness models and its `--type-line-height-3` context model, which currently assumes the supplied `base×leading` table. Preserve context offsets, three update phases, scopes, portal props, native scale aliases and additional supplied sizes. A table complete for core sizes alone may be incomplete for adapter-native requests.
- [integration-config.oracle.test.ts](../../../oracles/integration-config.oracle.test.ts) uses an explicit empty snapshot correctly, but `missing` also selects normal leading. Separate authored leading/provider axes if extending its reference coverage; retain its many unrelated configuration/color/callback checks. It is not the source of the current baseline mismatch.
- [headless-integration-driver.ts](../../../oracles/headless-integration-driver.ts) and its plan/oracle correctly send empty custom snapshots for missing main evidence. Its ready path is numeric. A new default-normal witness needs a separate leading input; preserve root/nested/neighbor lifecycle and portal/style-order controls rather than treating its existing `default` state as default-reference coverage. That state currently means default factory options.
- [utility-integration-driver.ts](../../../oracles/utility-integration-driver.ts) and [utility-integration.oracle.test.ts](../../../oracles/utility-integration.oracle.test.ts) distinguish numeric, all-missing, header-missing, and native-only missing custom requests. Preserve these. Complete-normal receiving is explicitly a current limit. A separate omitted/default-normal and complete-custom-normal extension is needed before claiming all three modes for shadcn native utilities.

Sequence the common four-adapter declaration extension before broadening those browser grammars. Mechanical plan migration is mandatory now; full receiving expansion can follow as a distinct, bounded step. Do not misreport the latter as already covered.

### Independent expected values and acceptance

The expected normal-line function reads authored size/leading/mode and raw supplied provider inputs. It never calls `Typography.resolveLineHeight`, an adapter, or generated CSS. For default use the pinned metrics above; for custom use **exact** string keys, not interpolation, nearest-size matching or tolerance-based lookup. Numeric values ignore reference completeness.

Keep two numerical concerns separate: exp/log can independently predict approximate geometric scale; exact snapshot identity must use the requested API sizes and exact keys. A production `referenceRequests` omission must not silently shrink the expected required-size set. Compare its request against independently authored token/role obligations, including adapter-native extra sizes where applicable. A controlled complete table must differ from default at a required size; a nonproportional table is stronger than one changed base entry.

Proposed smallest checks:

1. Controlled no-DOM driver calls all four real factories with default, nonproportional complete, empty custom, partial custom, and numeric+empty inputs. A failing measurement collaborator establishes that default and empty-custom paths do not attempt measurement; retain real unmodified-Inter receiving for measured custom.
2. Construct default-normal + updates + open portal, complete-custom-normal + the same lifecycle, incomplete-custom-normal, and numeric + incomplete custom. Preserve original witnesses/bounds and add the new constructions rather than trading away other cases.
3. Calibrate wrong default waiting for a browser table; wrong complete custom ignoring its differing entry; wrong incomplete custom filling gaps from default/reporting ready; and wrong per-role default while the body happens to be correct. Require intended status/value/native-role checkpoints, not a setup exception.
4. Replay the original `normal missing` failure after translating its intended meaning to explicit incomplete custom; also retain its omitted/default interpretation as a ready witness. Run the affected configured properties through the gap CLI with original fixed/random budgets. Version the source identity, reach, selected counts, replay, calibration, mutant classifications and independent review.

Production is already correct at the diagnosed SSR boundary. Repairing an oracle over correct production does not require introducing a new product RED; the retained stale baseline RED explains the harness defect. A genuine newly discovered production counterexample requires an extended-oracle RED on unchanged production before its fix.

## 3. Built demo mutation transport

### What currently crosses the boundary

[demo-editor-paint.oracle.test.ts](../../../oracles/demo-editor-paint.oracle.test.ts) builds with `execFileSync(process.execPath,['demo/build.cjs'])` in `beforeAll`, unless `DEMO_SKIP_BUILD=1`. It serves `ORACLE_DEMO_ROOT` or `prototype/dist/demo`. [demo-support.oracle.test.ts](../../../oracles/demo-support.oracle.test.ts) also starts the build script. [demo/build.cjs](../../../demo/build.cjs) loads Vite, builds the actual App from [demo/vite.config.ts](../../../demo/vite.config.ts), builds public engine/browser entries, and copies fixture assets/licenses. The App's production dependencies are read from disk by this new graph.

Installed Oracles is pinned to **6d05f05**. Its gap runner's wrapper injects `oracle-gaps-schemata` into **its Vitest context**. `check.mjs` serves in-memory instrumented or authored source through a pre `load` hook. An authored JSON patch is likewise an in-memory served source, not an on-disk edit. The child's `demo/build.cjs` never sees this map/plugin. Moving its call into the worker as plain `await vite.build()` still creates a new Vite graph without that plugin and does not transport the active mutation automatically.

Prior executed evidence is already decisive for this boundary: the automatic transparent-caret native-input source mutation remained not-observed; an actual isolated-source build with that source change was served to the registered caret property and rejected at caret visibility, with valid sensor premises and no receiving errors. This research did not rebuild it. The automatic report remains open.

### Supported avenues and their limits

| Approach | Supported facts | Decision and cost |
| --- | --- | --- |
| Keep owned compilation in Node, send plain results | Existing integration compiler calls production factories in Vitest's instrumented graph; browser receives plain CSS/options. | Recommended for pure compiler laws. It cannot cover App callbacks, DOM collaborators or runtime native-input changes that execute only in the browser. |
| Plain in-process Vite build | Vite's public `build()` accepts inline configuration and plugins. It does not inherit another Vite/Vitest context's transforms. | Useful lifecycle seam, insufficient mutation transport by itself. Do not call it a fix. |
| Add a project-local bridge to Oracles globals | The installed runner has internal maps and worker capture globals, but no exported build/mutation bridge or end-to-end child capture protocol. | Do not implement against private globals or rewrite expectations. Source rewriting, active-mutant switching, browser instrumentation and trace attribution all need supported framework design. |
| Vitest browser mode | Public upstream issue #49 explicitly separates browser-safe `oracleProperty` from page mutation/capture support. Both were still an open issue when read. | Long-term supported direction. A package upgrade is a separate evaluated change, not an assumed solution. `@tanstack/oracles/route` only registers route labels; it transports neither source transforms nor observations. |
| Immutable isolated-source artifacts | Apply one declared source fault to a disposable source snapshot, build there, serve that exact artifact, and run the same registered law/model/check. This matches the successful existing manual witness. | Recommended near-term bounded receiving experiment. It tests a real built fault. It does **not** produce an automatic gap-CLI kill for a mutation the CLI never transported. |

Upstream [#49: real browser mode](https://github.com/TanStack/oracles/issues/49), including its two-phase plan, remained OPEN on this research date. Its recommendation to keep laws in Node and drive a real page fits the current receiving arrangement, but its acknowledged page-mutation limit remains. No upstream browser-build transform API was found in the installed package exports or docs. The current main commit was observed as `b3dbde008a0ed74dd2084e37e7f208d6016fa164`; this research did not install it or infer that it fixes either transport problem.

### A separate cross-realm instrumentation gap

Preserve the earlier [composition callback M61 record](../../evidence/composition-checker-20261123/records/review-plan.md) separately. Its historical key starts `oracles/composition-browser-driver.ts#read:value-undefined:const root = ...`; the selected site replaces `document.querySelector('#managed article')` with undefined. The exact complete anchor, emitted source and source hashes are in that record. The controlled cancellation receiver did not execute the callback, so it did not establish selector integrity. Adding full driver source to automatic instrumentation fails earlier: Playwright serializes an instrumented callback into a page where the worker's mutation runtime is absent. The retained original callback returns geometry; the instrumented callback fails before layout. This is a setup/runtime gap, not a selector-fault kill.

The official authored raw-source path may support a bounded **noncrashing wrong-root callback** witness with the Node compiler sources selected automatically and an explicit real receiving owner. That is a proposal in the retained record, not a result from this research. It does not fix a Vite bundle read from disk and cannot close the historical full-driver automatic M61 inventory. Do not add a page runtime shim or remove that inventory to erase the report.

### Minimal isolated-artifact experiment

Create a disposable **exact source snapshot**, including dirty/untracked product inputs, with the existing receiving-snapshot safety policy. Build from it into a unique artifact directory. Do not use a clean Git HEAD to stand in for this heavily dirty source tree; do not rewrite the working checkout or share `prototype/dist/demo` among builds.

Run a three-artifact sequence: clean A, one source-fault B, restored clean A′. Use one bounded caret history first, retaining the original placeholder variants. The supplied artifact identity must be present before the check: source-file hash before/after, exact replaced span and occurrence count, full source dependency manifest, build tools/config/dependency versions, emitted file hashes and served root. Verify B actually has the changed source and a distinct emitted asset before interpreting its geometry; verify A and A′ agree at the public observation. This is a transport control, not an expectation change.

Use the existing registered property, history, sensor controls and check. Clean should pass; B should fail the intended caret-visibility comparison; restored clean should pass. A build failure, unsupported text-box primitive, failed capture control, page exception, missing artifact or worker death is a separately classified failure, never the source-fault rejection. A second small fault that changes compiler output can distinguish compiler-to-page handoff from a browser-only runtime change.

Before automating more faults, test the artifact collaborator with controlled schedules: concurrent A/B never serve one another's bytes; cancellation during build prevents late publication; a failed build publishes no partial artifact; changed imported CSS/config/font input changes identity; unchanged source with a different mutant identity does not reuse an inappropriate bundle; teardown restores borrowed state and retains both primary and cleanup errors. These are harness/source-identity obligations, not new typography laws.

A future upstream bridge needs a reproducible transport conformance witness: clean, active generated mutant, active authored patch, restored clean; reached site and changed public observation; a registered reproducible law verdict in the Node report; correct isolated identities under more than one context; cancellation/cleanup fidelity. Until such a supported path exists and passes that witness, keep automatic not-observed separate from actual built-source rejection.

## 4. Failed children, Node/pool differences, immutable lifetime

### Current evidence and remaining diagnostic edge

The saved Linux selected-spacing receipt records Linux arm64, **Node 26.13.0**, exit code **3**, and `results.json = {status:'internal-error', message:'Worker exited unexpectedly'}`. Its error stack originates in Vitest worker exit handling. It supplies no selected typography baseline or intended mutant comparison. The earlier secondary `.reduce` TypeError was a receiver parser defect, separately repaired.

[portable-platform.cjs](../../../oracles/portable-platform.cjs), around lines 370–423, now checks the result arrays, provisional flag and usable row shapes before reducing. Existing controls preserve the worker diagnostic for five malformed envelopes and accept a valid one. Success still needs normal exit, no signal, nonempty passing baseline, one rejected selected fault, no provisional report and no nondeterminism.

Two source-read follow-ups are worth exercising before more remote receiving:

- JSON parsing currently happens **before** `oracle/error.log` is read. A missing file or syntactically truncated JSON jumps directly to the outer catch. Read/preserve available error-log/stdout/stderr/exit evidence before parsing so these cases retain the original worker diagnostic too. The existing malformed controls use parsed values and do not establish this filesystem/parse path.
- The success condition requires one result with `outcome:'killed'`, but does not compare its ID with `authored:portable-spacing-freeze`. A complete-looking packet containing the wrong fault must remain unverified. Also reject a mismatched selection/source manifest and stale result directory; count shape alone is insufficient identity.

These are bounded follow-up proposals based on current source, not new claimed reproduced receiver bugs or causes of the Linux exit.

### Small executed probe in this research

`runner-classification-probe.mjs` ran on **Node 24.19.0**. It imported the installed framework's pure `outcomeOf` and supplied controlled synthetic records; no oracle campaign, browser or build ran. Observed classifications were:

| Synthetic record | Installed classifier outcome |
| --- | --- |
| Reproducible case with a registered behavioral verdict | `killed` |
| Reproducible receiving exception with no law verdict | `crashed` |
| Setup error | `setup-error` |
| Outer timeout | `timeout` |
| Worker text recorded only as an unhandled error | `setup-error` |
| Clean record with no rejection | `survived` |
| Calibration failure | `framework-error` |
| Random-only behavioral verdict | `random-only-kill` |

This verifies classification mechanics on synthetic units, not actual worker recovery. The real Linux CLI returned an internal-error envelope before usable units existed; it should not be relabeled from the synthetic unhandled-error row.

The same tiny probe spawned four controlled Node children: complete JSON/exit 0, internal-error JSON/exit 3, truncated JSON/exit 1, and no JSON/SIGTERM. Each recorded exit then close; SIGTERM returned `code:null,signal:'SIGTERM'`. The receiver must reconcile envelope **and** process completion; neither process exit 0 nor parseable JSON alone proves success. Preserve raw bytes when parsing fails. The probe is in the chat research scratch alongside JSON output, prior-evidence summary and source hashes.

### Bounded Node/pool investigation

Installed Oracles accepts `--pool threads|forks`; its default heuristic walks dependencies looking for native addons. Explicitly record the chosen pool. A fork-pool success does not establish why a thread died or permit dropping the failed receipt. The current local Node24 versus Linux Node26 difference is a confound, not a diagnosis.

After the SSR baseline repair, use the **same small selected replay** in a single isolated source/artifact environment:

1. Node24 + threads, then Node24 + forks, with fixed seed, one context and identical assets/browser. Preserve baseline, exact selected fault and route.
2. Only if needed, repeat that bounded pair under Node26. Change one factor at a time. No stress/load campaign or runtime optimization is required.
3. Retain complete child exit/signal, stdout/stderr, error.log, result raw bytes, framework/package/source hashes and selected counts. If a worker exits, obtain its worker exit metadata/native diagnostics where available; do not infer OOM, native-addon unsafety or a Node regression from this message.

Controlled receiver-envelope tests should cover missing/empty/truncated JSON, explicit internal-error packet, null/bad rows, empty baseline, signal, spawn error, nonzero exit with a plausible packet, zero exit with a bad packet, provisional/nondeterministic packet, wrong fault ID, expected genuine law failure, valid success, and primary failure plus cleanup failure. Keep original failure evidence distinct from cleanup. Use process completion events and deferred collaborators to choose ordering; wall-clock time is only a backstop.

### Source dependencies and build lifetime

Treat the bundle as immutable **for one verified input identity**. It may be reused only until that identity, source snapshot or active mutation changes, and only while its server/receiving owner is alive. Page/history state is separate and remains freshly mounted/cleaned under existing ownership laws. This proposal is about correctness, not performance.

The identity must account for more than the owned mutated file:

- Every imported production/App/component module; CSS and generated Tailwind inputs; Vite configuration and its imported `protected-input-fonts`/`tailwind-preview` plugins; HTML/public entry files; public engine/browser entry builds.
- Font manifest, envelopes, CSS, exact WOFF2/TTF/OTF bytes and license assets; source catalogs and supplemental native face resources. A family count does not replace the exact 102-face receiving inventory.
- Actual package/lock/workspace manifests, root and example package resolution, relevant installed package contents and platform-native package identity; symlink/alias resolutions. Preserve supplied dependencies without installing or modifying them during the measurement.
- Node/framework/Vite/Rollup/tool versions, build flags and environment inputs that affect output, browser executable/product/version, and emitted/served assets. Browser identity belongs in receiving evidence even when it does not alter the build.

Vite/Rollup public plugin context APIs (`getModuleIds`, `getModuleInfo`, `getWatchFiles`) can collect the resolved graph and declared watched inputs. They do not prove that a plugin declared every filesystem read, spawned-child read, environment dependency, copied public asset or directory listing. Supplement the graph with an explicit bounded build-input closure; fail when an input lies outside the declared snapshot. Hash content and link targets, not timestamps alone. Stage and build in isolation, then publish a complete read-only artifact/manifest together; a source change during build invalidates publication rather than quietly becoming the next history's artifact.

Installed Oracles 6d05f05's daemon tracks imported module identities but states limits for filesystem/environment/new-resolution inputs. Upstream has evolved beyond that pin; current [#143](https://github.com/TanStack/oracles/issues/143) still records child/worker **reads** as open even though child-write handling advanced. Therefore neither moving builds into process nor enabling daemon reuse proves exact external build dependencies. Start with fresh cold receiving and independently verified artifacts; do not claim daemon correctness for this boundary.

Public references: [Vite JavaScript `build`](https://vite.dev/guide/api-javascript.html#build), [Vite plugin API](https://vite.dev/guide/api-plugin.html), [Rollup plugin context](https://rollupjs.org/plugin-development/#plugin-context), [Vitest pools](https://vitest.dev/config/pool), [Node child close event](https://nodejs.org/docs/latest-v24.x/api/child_process.html#event-close). APIs/source were checked against the installed package; documentation URLs may advance.

## 5. Preserve these unresolved gaps individually

| Gap | Present status and next evidence |
| --- | --- |
| SSR integration grammar conflates omission with custom incompleteness | Confirmed current harness defect. Repair all model/driver/check/reach consumers; no new product law approval. |
| Automatic mutation does not enter external demo build | Confirmed automatic not-observed route. Actual isolated-source rejection is separate positive enforcement evidence. Needs supported transport plus registered automatic report. |
| Serialized Playwright callback M61 | [Composition evidence](../../evidence/composition-checker-20261123/README.md) retains the missing page mutation runtime separately from external Vite-build transport. Earlier selected helper 19/19 kills do not close it. |
| Native-role browser source faults | [Native-role automatic report](../../evidence/native-role-reference-20261123/automatic-gaps/summary.md): 6 authored faults, 2 Node kills, **4 not-observed browser gaps**. Exact IDs below; direct-source rejections remain separate. |
| Native-paint browser source faults | [Native-paint report](../../evidence/native-paint-receiver-20261123/README.md): **2 not-observed gaps**, 0 automatic kills. The separate 50% crop timed out and is not a kill; retained 40% crop/responsive-refresh direct comparisons reject. |
| MUI demo browser source faults | [MUI reference report](../../evidence/demo-mui-reference-20261123/README.md): **4 not-observed gaps**, 0 automatic kills; raw-em/code/variant/size-step direct comparisons reject separately. |
| Historical broad composition inventory | [Current composition evidence](../../evidence/composition-checker-20261123/README.md) still preserves 4 stale authored find texts, 1 timeout and 3 unowned warnings. They are not erased by a narrower selected helper run and are not all diagnosed as framework defects. |
| Browser-mode mutation/capture support | Upstream [#49](https://github.com/TanStack/oracles/issues/49) OPEN; no assumption that browser-safe route helpers supply it. |
| Exact child/worker build inputs under daemon reuse | Upstream [#143](https://github.com/TanStack/oracles/issues/143) OPEN. Current pin is older still; isolate/identify artifacts and use fresh cold receiving. |
| Linux selected-spacing worker exit | Unexplained internal error, no typography verdict. Node/pool controls above are proposed; no causal conclusion yet. |
| Under-load CLI instability | Upstream [#83](https://github.com/TanStack/oracles/issues/83) OPEN. Related symptom family, not evidence that it caused this Linux failure. |
| Batch-dependent outcomes | Upstream [#53](https://github.com/TanStack/oracles/issues/53) OPEN. Forks did not resolve the reported upstream witness; no assumption that switching pools cures batching. |
| Three acquisition rejection-payload mutants | M6, M16, M20 below still reject invalid requests with a different unspecified payload. Keep separate from kills; do not invent an Error-payload law to green the report. |
| Windows process-tree cleanup | Upstream [#74](https://github.com/TanStack/oracles/issues/74) remained OPEN in issue inventory. Actual Windows receiving still needs its process/resource evidence; do not project POSIX cleanup to it. |

The ten earlier external-bundle gap IDs remain individually retained in those reports:

```text
src/typography/native-inputs.ts#authored:input-restores-physical-reference
src/typography/native-inputs.ts#authored:input-loses-offset
src/typography/native-inputs.ts#authored:input-inherits-body-reference
src/typography/native-inputs.ts#authored:input-loses-ordinary-fallback
src/typography/native-inputs.ts#authored:native-input-crops-upper-paint
src/typography/native-inputs.ts#authored:native-input-loses-responsive-refresh
demo/components.tsx#authored:demo-mui-restores-raw-em
demo/components.tsx#authored:demo-mui-code-retains-body-size
demo/components.tsx#authored:demo-mui-retains-variant-offsets
demo/components.tsx#authored:demo-mui-ignores-size-step
```

These are historical frozen inventories, not a new run or a sum of current-source unique sites. The compatibility caret gap is another report and must keep its own source identity.

Exact surviving payload keys at the reviewed freeze:

```text
oracles/browser-launch.ts#receivingBrowserChoice:value-undefined:throw Error ( `Unsupported receiving engine: ${ requested } `)
oracles/browser-launch.ts#receivingBrowserChoice:value-undefined:throw Error ( `Unsupported receiving product ${ channel } for $ { engine } `)
oracles/browser-launch.ts#receivingBrowserChoice:value-undefined:throw Error ( `Choose a receiving executable or product channel, not both` )
```

The frozen report names these `oracles/browser-launch.ts:M6`, `M16`, `M20`, outcome `survived`, class `not-judged`. Those IDs are report-local; retain semantic keys and source identity. The law promises rejection and leaves payload unspecified. Report that permitted-outcome/framework conflict with evidence; a label or stated limit does not close it. No upstream write or report was made in this research.

## 6. Concrete implementation handoff

1. **Reference repair:** record the short design-grammar preservation card; migrate the explicit provider axis and every typed plan consumer; update the independent body/per-role models and forwarding evidence; fix stale prose. Extend the common four-adapter declaration boundary. Preserve the original scope/budgets and add default/custom/incomplete lifecycle witnesses and calibrations. No production sizing change is indicated by the diagnosed RED.
2. **Failure envelope:** exercise real missing/truncated child files and existing structured malformed controls; preserve diagnostics before parsing; compare exact selected fault/selection/source identity; keep exit/signal and cleanup failures. Re-run one valid receiver control.
3. **Real artifact witness:** build isolated clean/fault/restored artifacts with exact input/output identity. Reuse the registered caret law with its native sensor premises. Record the intended comparison and keep automatic transport open.
4. **Framework receiving:** only after a clean semantic baseline, run the bounded Node24 threads/forks replay. Add Node26 only to isolate the observed environment difference. Preserve every internal-error receipt; no broad suites or runtime tuning first.
5. **Evidence/review:** version law authority, source/build identities, exact selected/pass/fail/skipped counts, constructed reach, replay, calibrations, registered fault verdicts and every still-open gap. Obtain independent review of default versus custom completeness, per-role coverage, source-to-artifact transport and result classification before using the harness for wider compatibility claims.

The provider representation, explicit incomplete handoff, pure model factoring, diagnostic order and isolated artifact directories are routine implementation choices under adopted laws. Genuine product decisions arise only if someone proposes changing snapshot completeness, payload guarantees, source sizing, browser floors, or accepting an unresolved gap as a release blocker/nonblocker. None is needed to perform the research-backed repair above.

Research limits: source read on a heavily dirty tree; one small synthetic classification/Node-child probe; no dependency installation, browser/full campaign, actual new build, production/oracle/config edit, upstream write or framework-fix claim. Recheck source hashes and upstream issue state at implementation time.


Retained bounded evidence copies: [this topic’s scripts/results](probes/oracle-foundations/). Read the [probe-use notes](probes/README.md) before rerunning; historical paths/outputs and limits are intentional.
