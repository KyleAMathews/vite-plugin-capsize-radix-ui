# Independent review: actual isolated-build caret witness

Reviewed 2026-11-24 America/Denver (verification receipt: 2026-11-25T00:27:37.991Z). Reviewer: `/root/platform_runner_review`.

**Verdict:** the evidence supports one genuine manually applied source → actual build → registered receiving-law rejection → restored build witness on local Chrome/macOS arm64. The clean and restored inputs/artifacts match exactly; the authored fault changes the source and emitted JavaScript and fails the intended caret law with valid premises. I found no build bypass, changed checker, or hidden receiving failure in this witness.

The original run does **not** establish a particular Chrome version/binary identity, automatic external-build mutation transport, a clean installation, a cross-OS result, or the whole caret oracle campaign. Those claims remain open. This review made no production/oracle edits, browser calls, builds, or broad campaign runs and did not touch the parent SSR campaign.

## Material evidence gap

**Original browser identity is only a path.** The experiment's `tools.chrome` records `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`, but no contemporaneous executable/framework digest, version, or actual launched `browser.version()`/user-agent receipt. A mutable path cannot identify which browser bytes supplied the host premise during the original interval. This limits reproduction and ORC-014 host handoff evidence; it does not erase the observed local clean/fault/restored distinction.

Evidence status: read from the original result and launcher. Next experiment: receive the already-frozen three artifacts through the same exact property, recording actual browser identity plus executable/framework/version hashes before and after, and reverify artifact/dependency identities across that receiving interval. Treat that as a new receiving receipt, not retrospective proof of the original build interval. The parent has accepted this gap and is running that separate bounded experiment.

**Evidence archival remains required for a fully audited repair.** The supplied scripts, result files, and this review currently live in the uncommitted workspace outside the project. The source is content-identified and associated with source HEAD `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856` with `dirty: true`; HEAD alone does not identify its dirty contents. Preserve the relevant receipts in a versioned record tied to the reviewed source before making ORC-012's fully audited repair claim. No commit or publication was part of this review.

## Reconstructed observation

The accepted law says every tested focused empty Base UI editor paints its native caret with and without placeholder text. Authority: Kyle Mathews (`KyleAMathews`), 2026-11-22/24, retaining native editing/caret while protecting controls.

For the selected Josefin Sans specimen at 18.5 reference pixels, `normal` leading, compact profile and DPR1, I predict a visible native caret in each placeholder condition. A source write that permanently sets `caret-color: transparent !important` must produce no additional caret ink when the driver restores the product's actual authored caret style. The registered check must reject that observation at checkpoint `caret`, law `caret visibility`.

That is the path the evidence records:

1. The app is built from isolated `demo/main.tsx`, which imports isolated `../src/typography/browser`; its production native-input normalizer receives the source fault.
2. The existing receiving oracle serves the phase's frozen emitted directory through `ORACLE_DEMO_ROOT`, with `DEMO_SKIP_BUILD=1`; the original checkout's prebuilt demo is not served.
3. The existing `receiveEditing` driver mounts the actual app integration, exercises the warm paint-stage restoration, then captures the same focused empty editor with and without its native caret and placeholder. Neither the model nor check changes between phases.
4. An ordinary native-input sensor control establishes caret presence and deliberate removal before product observations. The product check requires both placeholder samples, visibility, valid focus/value/selection/scroll premises and no receiving errors.
5. The fault is rejected by the registered property, not by build failure, timeout, setup failure, or a standalone unit-test assertion.

Exact selected registered test:

```text
demo-base-ui-editor-caret-visibility {"font":"josefin-sans","family":"Josefin Sans","field":"specimen","size":18.5,"leading":"normal","profile":"compact"}
```

## Independent byte verification

I ran `review-artifact-verification.cjs`, which reads/hashes the supplied inventories and actual remaining source/artifact bytes. It does not launch a browser or run production. The complete output is `review-artifact-verification.json` in this directory.

- Snapshot: 689 input files and 102 exact face resources; recorded snapshot manifest digest reverified.
- Clean versus fault source inputs differ only at `src/typography/native-inputs.ts`; clean and restored input inventories are identical. Every current restored input file still matches its recorded digest.
- All three output inventories contain exactly 202 actual regular files, with no extra files or symlinks. Every recorded length and SHA256 matches actual bytes.
- Clean and restored artifact inventories are byte-identical. Fault changes `browser.js`, the app's hashed JavaScript chunk, and the chunk reference in `index.html`; the changed chunk name accounts for an added/removed inventory row.
- The injected `setProperty("caret-color", "transparent", "important")` write appears once in fault `browser.js` and once in fault app JavaScript. It is absent from clean/restored JavaScript.
- The receiving oracle, launcher, caret capture, stage, cleanup, config, font-input model and inspected app build modules in the snapshot match the current corresponding checkout bytes.
- Dependency before/after records contain identical 81,433 rows and identical recomputed aggregate digests. The recursive inventory follows symlinks, including installed links outside the two root `node_modules` directories. This is reuse of locally installed dependencies, not a fresh installation.

| Phase | Build | Selected receiving assertion | Native positive/removal control | Product added-dark pixels |
| --- | --- | --- | --- | --- |
| Clean | exit 0 | pass | 27 / 0, both placeholders | 23, both placeholders |
| Authored fault | exit 0 | caret-law violation, exit 1 | 27 / 0, both placeholders | 0 for all four attempts per placeholder |
| Restored | exit 0 | pass | 27 / 0, both placeholders | 23, both placeholders |

The fault's actual violation contains two `visible:false`, `premises:true` samples and `errors:[]`. All three product receipts retain focus, empty value, exact intended placeholder, selection `0..0`, and zero horizontal scroll at capture. Clean/restored computed caret color is visible; fault remains transparent when the driver restores the product's own style.

Each JSON result contains exactly one executed assertion; 331 tests are unselected. Clean/restored have no failed suites/assertions or file messages. Fault has one failed assertion and no file-level message. Its `numFailedTestSuites:2` reflects nested suite accounting, not a second failing assertion or an additional receiving/setup error. Receive logs contain only the JSON-report destination. This is evidence for the selected history only, not all four fonts, both real fields, calibrations or reach.

## Build/input closure assessment

The isolated build derives root paths from its own `demo/build.cjs`. The app Vite root is the isolated `demo/`; public engine/browser entry points are the isolated source paths. Vite's aliases deliberately select third-party packages through the isolated example manifest's reused dependency installation. They do not redirect application/library source to the original checkout. `protectedInputFonts` imports isolated production compiler code and reads isolated fixtures because the build cwd is the isolated source root. The Tailwind preview scans isolated demo source.

The build environment is restricted to PATH, HOME, TMPDIR, LANG, TZ and NODE_ENV. The script records the Node executable digest, Node version, host platform and architecture. No fresh package installation occurs. Generated `.vite`, `.vite-temp`, `.cache` and `.git` directories are excluded from the dependency hash. The inspected build/config contains no dependency prebundle/cache input contract; it runs Vite production builds. The resulting source fault appears in both relevant emitted JavaScript paths and restores exactly, so the excluded caches have not bypassed this source mutation. This evidence does not prove arbitrary cache independence.

Dependency/source equality is measured at endpoints; it cannot prove no transient external writes occurred between them. The run is not hermetic: browser/OS shared libraries and the full inherited receiving environment are not completely content-addressed. Do not describe the dependency inventory as a reproducible clean-install or whole-machine closure. These limits are separate from the verified same-source/different-artifact/same-law relation in this experiment.

## Checklist v1 applicability

This is an implementation/evidence review of a bounded receiving wrapper, not a claim of a new or fully re-audited caret oracle.

| Requirement | Outcome for this work |
| --- | --- |
| ORC-001 authority and limits | Existing registered law/authority reused unchanged. This report limits the witness to the selected history/host and identifies absent platform/browser identity evidence. |
| ORC-002 independent judgment | The predicted visible caret is independent of production; existing Boolean visibility/premise check is unchanged. The fault's computed transparent color is diagnostic, not an expected-result source. |
| ORC-003 responsibilities | Existing law/history/driver/check remain distinct and unchanged. Wrapper explicitly describes actual isolated builds and rejects an automatic transport claim. |
| ORC-004 grammar controls | No grammar changed. One exact existing enumerated history is deliberately selected and reported as one witness. This review does not certify the full grammar/reconstruction or permit a narrowed reusable-law claim. |
| ORC-005 path/observation | Verified isolated application/library source → changed emitted bytes → actual HTTP artifact root → unchanged registered checkpoint. Native sensor and product premises inspected. |
| ORC-006 calibration | Authored production fault reaches intended checkpoint and is rejected there; classified as assertion failure. All builds succeed and native sensor controls pass. |
| ORC-007 fixed/random campaigns | No important generated property is introduced/changed; wrapper runs one existing enumerated history. It provides no fixed/random campaign evidence for the whole oracle. |
| ORC-008 state minimality | Not triggered: no model state or transition changed. |
| ORC-009 vocabulary | Existing oracle terms reused; wrapper's clean/fault/restored phases are experiment phases, not new production/model states. |
| ORC-010 failure fidelity/cleanup | Existing receiving driver retains cleanup/acquisition errors as data; fault trace has `errors:[]`. Build/receive exit and signals are recorded separately. Source is restored; artifacts intentionally retained as evidence. |
| ORC-011 second formulation | No shared production/model semantic fault identified here. Native present/removal control plus actual authored source mutation distinguish sensing failure from this invisible-caret fault. This is not an independent full font-paint formulation. |
| ORC-012 review evidence | This report records applicable outcomes and non-triggers, hashes exact reviewed evidence/source, and avoids bug-class closure. Versioned archival remains required before a fully audited repair claim. |
| ORC-013 reusable boundary witness | This report claims only the named caret history, not a broader threshold/range repair. It does not expand the original oracle's domain or coverage. |
| ORC-014 controlled-premise handoff | Actual local browser supplies native caret paint through the same registered law/driver/check. Original exact browser binary/version identity remains unresolved; cross-OS and automatic source mutation transport remain unresolved. |
| ORC-015 declared reach | No important generated property/history/driver changes in this wrapper. The exact one-history run is not full declared-reach evidence and is not used as bug-class closure. |
| ORC-016 law-only files | No oracle file changed; rejection is through the existing registered `oracleProperty`, not a new fixed unit test. Wrapper's inventory/exit guards are experiment-integrity checks outside an oracle file. |

## Content receipts

- Original experiment script SHA256: `ad12416c1a992da1e396a4fe5d53a2bebb23c2991237f8abef052c4e15a6620e`.
- Original result SHA256: `eb961f0b0985834b60795178ee00d8de7af1de7c74aae9a5afdd6cdce8f39f12`.
- Snapshot manifest SHA256: `dfb6467d19ff331eee51bda44f905b1e490bc88f6c20251c5ebd4ad8dc4edc13`.
- Clean/restored input inventory digest: `bf40fda1fa179c39ceb6fb7279ff121f68879f516b51dad2f42f71f93d7ea2a3`.
- Fault input inventory digest: `7a6af7f75e4d4fca626567a4ed2c3975f6c22dca0169cd761458be07d57c8d0b`.
- Clean/restored output inventory digest: `ec3084251f7f6e6b996eb8379cec591512ea9960a6d30e6ac9d9f0791dfeb906`.
- Fault output inventory digest: `6e75807e2ee0bb09998284141fce7366b3caebe8ca34659fb21382900e4a7e9f`.
- Installed dependency inventory digest: `d5dde39a2f99668b48fa4dc352b540bb913b5892803946989ab7541165b11f46`.

Automatic external-build mutation transport remains an open boundary. A successful manually applied fault on an isolated rebuilt app is the evidence obtained here; do not promote it into automatic gap-campaign closure.

## Addendum — 2026-11-24: ART1/ART5 identity-bound receiving recheck

Scope: only ledger findings ART1 and ART5, against `build-artifact-receive-identity-v2.cjs` and `artifact-witness/identity-receiving-v2/`. No builds, browsers or campaigns were run by this reviewer. I inspected the new script/receipts and independently rehashed their retained inputs, artifacts, dependencies and installed browser files with `review-artifact-identity-v2-verification.cjs`; its saved output is `review-artifact-identity-v2-verification.json`.

**Verdict: ART1 and ART5 are closed for the new bounded receiving interval, 2026-11-25T00:37:53.268Z–00:38:34.158Z.** The original build/receiving interval remains limited to an unknown Chrome version. These later observations do not identify that earlier host retrospectively.

For ART1, the new before/after records identify Google Chrome **158.0.8127.38** on Darwin 25.6.0 arm64 and agree byte-for-byte on the executable, active framework's canonical versioned path, application Info.plist and renderer helper. The executable SHA256 is `b0bdfb1f413a3efca68fc28c4d078d2e2145fe2668ae20feadbd2109aa058101`; framework SHA256 is `9bc47321e4697cc4c6a7e3a372f572276a1f309a10398eac78fab6a45d0cc21d`; renderer SHA256 is `189ae61df4ba45aedc17cf6f2733bee326fe2744e80752d725d8af11c53791ef`. All four current file bytes and canonical paths independently match the recorded before/after identity. The Node executable digest also matches.

Actual endpoint browser launches report version `158.0.8127.38`, identical headless Chrome user-agent, DPR1, visual scale1 and viewport1440×1000 before and after. Each selected receiving run uses the same explicit executable path through the inspected unchanged launcher, with the product channel explicitly empty. The endpoint runtime receipt is not an in-process version record from every individual property browser; stable before/after executable/framework identities and that explicit shared path are the bounded linkage established here. This does not prove absence of transient file replacement or identify every OS/shared-library input.

For ART5, the wrapper checks all689 original build-input rows against the retained isolated source, and all585 actual copied receiver-input rows against the live receiving checkout before/after. The104 other rows are explicitly listed:102 transported font payloads, `receiving/font-inventory.json`, and `.npmrc`. These are snapshot transport/setup inputs, not runtime files read by the direct Node/Vitest command; their bytes remain verified in the isolated source. The receiver input projection includes the registered oracle, driver, capture/stage, launcher, config and fixture inputs, and has digest `ad626fd5fceb9f0508b9a177ce98427e777f40857f9aafcd29dd251eed7eeb2f`. The same81,433 dependency rows, including followed symlinks, are verified before/after against the original content inventory. I independently reread/hash-checked every build-input, receiver-input and dependency row and all three202-file artifacts against those records. No byte or link drift was found.

The new interval reuses the **same frozen artifacts and exact registered history**. Clean/restored pass (exit0); the fault fails (exit1) specifically at `caret` / `caret visibility`, with both placeholder samples invisible, valid premises and `errors:[]`. Native sensor controls are again27 present/0 removed in both placeholder conditions for all three phases; product additional-dark counts are23/0/23. Each result executes one assertion, leaves331 unselected, and has no separate file-level receiving failure. This supplies the same observation as the original experiment under the new identified host/runtime inputs.

The earlier `identity-receiving` attempt stopped at ENOENT before receiving because it treated transport payloads as live-checkout runtime inputs. As ledger ART6 says, that preserved attempt is a setup failure and supplies no kill. V2 corrects the inventory ownership and writes a separate receipt.

New receipt SHA256: `eb31390142e271ac9c0cab66f107b764a19216e984867d88965b03fe08173fcf`. New script SHA256: `8614d76dff242e018b523240e2fe4d65d0374575738c1fd4dafcc3c13454615c`.

This addendum resolves the missing browser/runtime-input identity records for the new receiving interval only. Automatic external-build mutation transport, cross-OS/fallback coverage, fresh-install reproduction, full caret campaign coverage and versioned evidence archival remain outside this recheck. No law, grammar, threshold, source fault or production behavior changed.
