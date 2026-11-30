# Font-source build entry — packaging and documentation review

Independent review on2026-11-23 of the optional build-time source compiler's delivery boundary. The installed Oracles review skill/checklist/glossary from the preceding compiler review governed this review. Scope: package exports/build outputs, public ESM/CJS/type import paths, separation from browser entry graphs, publish-file presence and documentation accuracy. No source/oracle/build/study edits, dependency installation, `prototype:prepare`, publishing or external messages were performed.

Verdict: no packaging or documentation defect found within this scope. The public Node-only entry works in both formats, public types resolve, browser-oriented local graphs do not import the compiler/Node crypto, and the dry-run package includes the new delivery files. Final versioned receiving evidence is a separate parent finalization item; its target archive directory was not present during the review, and the parent confirmed it will be populated after receiving review. This report does not independently certify those receiving/mutation campaigns.

## Contract and independent predictions

Authority is Kyle Mathews/KyleAMathews's approved2026-11-23 four-law optional build-time compiler proposal, recorded in `outputs/font-source-normalization-proposal.md`, plus the public delivery shape in `package.json` and `docs/font-sources.md`. Packaging exposes the existing compiler boundary; it does not add font fetching, runtime registration, automatic theme wiring or a browser paint promise.

Before running the packaged entry, independently predict a supplied exact static face with matching SHA256, non-synthetic `xHeight1118/unitsPerEm2048`, and positive cap anchor will return ready with scale1; the same input without bytes will return visible unverified and empty CSS. Both Node module formats should expose that same behavior. Browser entry graphs should not reach Node's crypto module merely because the optional build entry exists.

## Observations

- Actual Node `v24.19.0` package self-imports resolved `vite-plugin-capsize-radix/typography/build` to `dist/typography/build.mjs` for ESM and `build.js` for CJS. ESM and CJS returned identical complete ready/missing results. The ready factor was1; source bytes/provenance/usage owner were retained. CJS exposed `compileFontSource`.
- TypeScript NodeNext consumers in both virtual `.mts` and `.cts` files imported `compileFontSource`, `FontSourceAsset`, `FontSourceDescriptors` and `FontSourceResult` from the public build subpath, plus `CodeFontAnchor` from the ordinary typography subpath. Both compiled without diagnostics with strict checking and declaration checking enabled. The exact documentation code block also typechecked without diagnostics.
- Built ESM declarations resolve through `build.d.mts` and their shared `.d.mts` anchor declaration; CJS resolves through `build.d.ts` and the corresponding `.d.ts` declaration. Those files are present in the pack manifest.
- Bundled every browser-oriented package entry in each ESM/CJS format under an esbuild resolver hook that rejects every Node builtin: typography engine, browser helpers, MUI, Radix, Base UI, shadcn, devtools and inspection. All16 local graphs passed. Direct source browser/index graphs also had no Node builtin. Package dependencies/peers remained external; this is a check of the package's own reachable graph, not a new audit of third-party libraries.
- The same browser-bundle hook rejected the build entry on its actual `crypto` import, demonstrating the observation would distinguish leakage. The build entry is deliberately Node-only; its crypto import is expected.
- An offline, script-disabled package dry run listed61 package files. All four build artifacts (`.js`, `.mjs`, `.d.ts`, `.d.mts`), shared declaration files and `docs/font-sources.md` were present. No reachable local `dist/` graph input was omitted. This was a local manifest/dry-run check, not a publication.

Raw machine-readable results: `review-packaging/results-followup.json`; initial ESM/type/graph run: `results.json`; package file list and command diagnostics: `pack-dry-run.json`. Probe scripts are preserved alongside them. Initial online pack invocation was blocked by the tool's network allowlist; the explicitly offline invocation succeeded without installation or shared writes. No conclusions depend on that blocked invocation.

## Documentation assessment

The documentation accurately names the entry as Node-only, describes isolated static WOFF2 descriptor emission, shows the public import/type paths, and requires exact measured-byte identity. It explicitly states that measurements/static identity are trusted inputs rather than an independently authenticated font parse. It distinguishes the actual lowercase outline metric from a guessed table metric.

The once-only instructions agree with source: apply the returned family with `font-size-adjust:none`, keep nominal font size/line height, and avoid multiplying those authored values by the returned factor. The document preserves separate code-role balancing/reference geometry and explicitly says automatic theme/adapter/code-role wiring is not yet provided. It lists supported structured descriptor shapes and structured unverified outcomes, and distinguishes generated CSS from font loading, repertoire coverage or unclipped paint. It makes no fallback-motion or native-input paint claim.

The final repository evidence reference is pending the parent's archive step. The `files` list publishes the usage document rather than the repository's entire evidence tree; this review makes no claim that the eventual evidence archive is shipped inside npm.

## Checklist accounting (v1)

This is a delivery/documentation review, not a new or changed oracle campaign. Compiler law/campaign correctness remains governed by the separate exact-source/identity/evidence and browser-receiving reviews.

| Requirement | Outcome |
|---|---|
| ORC-001 | Authority and scope identified above. Docs retain adopted laws and explicitly exclude unimplemented consumers/paint/loading guarantees. |
| ORC-002 | Expected ready scale1/missing outcome and graph isolation derived independently; format parity is additional evidence, not sole authority. |
| ORC-003 | No oracle added/changed here; existing oracle literate-program review belongs to the compiler review. This report distinguishes contracts/probes/observations/limits. |
| ORC-004 | No generated history grammar changed by packaging. Bounded module formats/type modes/entrypoints explicitly enumerated; no broader grammar claim. |
| ORC-005 | Probes call actual public package self-imports, not a direct source helper, and observe returned results at completion. Type compiler resolves actual exported declarations. |
| ORC-006 | No important generated property or compiler bug-class repair claimed here. Browser graph negative control rejects the intentional Node-only build import; this is diagnostic calibration, never a registered kill. |
| ORC-007 | Not triggered: no new generated property/campaign. No fixed/random or budget claim from packaging smoke probes. |
| ORC-008 | Not triggered: packaging adds no mutable model/lifecycle state. |
| ORC-009 | Public names/source/measurement/provenance retain project meanings. Package format and type mode are delivery distinctions, not new product concepts. |
| ORC-010 | No stateful browser/runtime resources created; esbuild emits in memory, virtual type files are in memory, package dry-run disables lifecycle scripts. Scratch artifacts/logs only. |
| ORC-011 | Format parity plus independent expected scale/outcome, type resolution, graph rejection and pack-file membership exercise distinct delivery formulations. No unresolved shared semantic fault identified in this scope. |
| ORC-012 | Exact inputs/outputs/hashes and this report are recorded in chat scratch for the parent to archive/version with final evidence. No fully audited compiler campaign claim made here. |
| ORC-013 | Not triggered for a new reusable generated boundary claim. Controlled static face/missingbytes and Node graph negative control are bounded delivery witnesses only. |
| ORC-014 | Controlled font bytes establish package entry delivery, not valid WOFF2/loading/paint. Actual font receiving remains the separate receiving review. |
| ORC-015 | Not triggered: no generated property, histories or driver changed in this packaging task. Entry/format enumeration is explicit rather than represented as generated reach. |
| ORC-016 | No oracle file created or edited, and no scratch smoke probe credited as an oracle campaign or kill. |

No approved law or sizing algorithm was revised. No claim is made about release versioning, publishing, every Node version, a fresh dependency install, a full application integration or the frozen human study. The review uses the current built artifacts and the package's local dependency installation.
