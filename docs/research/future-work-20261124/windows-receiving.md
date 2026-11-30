# Windows and Edge receiving: executable next step

Research date: November24,2026. This is a receiving design and source review. **No Windows VM, Windows browser, GitHub workflow or hosted upload was run.** No source, dependency, workflow, browser setting or frozen study was changed.

Start with one GitHub-hosted `windows-2025` x64 job using its installed **actual Microsoft Edge**, exact transported fonts and the existing selected spacing law. Commission the transport/capability stage first; run the spacing campaign after the [reference-mode fixture repair](oracle-foundations.md). Follow with the existing native-caret and BaseUI original-source paint properties, in separate result packets. This produces useful finite Windows evidence without making a desktop-scaling or browser-floor claim. A local Windows11/Arm VM is a later desktop instrument; it is not a replacement identity for Windows Server/x64.

## Current boundary and evidence

The [compatibility receipt](../../evidence/compatibility-20261124/README.md) is the current authority for completed work. macOS and Linux Firefox157 each receive32native-caret checks. Linux additionally receives92BaseUI source-paint checks, including86concrete histories across39demo families, static400normal at DPR1. Those observations do not establish Windows behavior.

| Boundary | Current implementation | Windows consequence |
| --- | --- | --- |
| Browser selection | `oracles/browser-launch.ts#receivingBrowserChoice`, `#launchReceivingBrowser` | `ORACLE_BROWSER=chromium\|firefox\|webkit`; explicit `CHROME_PATH`/`FIREFOX_PATH`/`WEBKIT_PATH` is preserved; conflicting path/channel fails. No implicit product fallback. |
| Platform receipt | `oracles/portable-platform.cjs#main` | Accepts `--engine`, `--executable`, `--out`, `--expected-fonts`, `--run`; records executable hash/version, runner/OS, source files, font inventory and capability observations. Branded channels are refused here: resolve Edge's actual path and pass it explicitly. |
| Selected typography result | Same CLI invokes `oracle-gaps` through `process.execPath`, using the installed package's `bin` | Avoids `.cmd`/shell quoting. Runs existing `integration-native-spacing`,2contexts,seed20261123 and retained `authored:portable-spacing-freeze`. It does not run caret or paint properties. |
| Exact transport | `scripts/receiving-snapshot.cjs#create`, `#receive`, `safe` | Exports existing source/fonts/licenses without preparation; verifies listed file hashes; restores all exact face payloads after preflighting paths, resources and licenses. Normal in-root pnpm links are allowed; escaping links are refused. |
| Real app receiving | `oracles/demo-editor-paint.oracle.test.ts`, `demo/build.cjs`, `oracles/demo-editor-stage.ts` | The actual demo is built from receiving source. Its build outputs and loaded HTML/JS hashes must accompany any real-source fault result. `DEMO_SKIP_BUILD`/`ORACLE_DEMO_ROOT` must be explicit when used. |
| Caret instrument | `oracles/caret-capture.ts#createCaretCapture` | Chromium uses native screenshot caret capture; Firefox uses compositor frames with a changing external marker. Ordinary native caret presence/removal must pass before product absence is judged. |
| Filesystem URLs | Shared drivers/configs now use `fileURLToPath` | Covers drive letters, UNC, spaces and Unicode at the API boundary. This source repair is not proof that Vite, subprocesses and the complete receiver work on Windows. |
| Existing CI | `.github/workflows/ci.yml` | Ubuntu-only, Node20,pnpm9, broad install/check/build/test. It is not the Node24 exact-snapshot receiver. Do not change it merely to commission this bounded lane. |

The local runtime observed here is Node24.19.0,pnpm11.1.0,Playwright1.62.1. The workspace lockfile is version9.0; `package.json` has no `packageManager`/Node engine pin. Use explicit receiver versions instead of inferring a package manager from lockfile format. The installed Playwright browser catalog identifies Firefox153/revision1538, Chromium151.0.7922.34/revision1234 and WebKit26.5/revision2336. Actual receiving path/version/hash still decides identity; browser names in the npm catalog are acquisition metadata.

The selected spacing baseline currently contains the known omitted-reference fixture problem. Omitted reference uses bundled Inter geometry, complete custom tables use their supplied values, and explicit incomplete custom tables remain unverified. Preserve all three modes. A Windows repetition of that known RED is not a Windows typography defect. The current CLI also preserves malformed-result/framework errors; missing/incomplete result arrays cannot become a typography pass.

A read-only macOS inspection of the clean v2 export independently verified682listed files and102faces, no file-hash mismatches, no case-folded filename collisions, no Windows reserved/trailing-dot/colon names, and maximum relative path length94. Manifest SHA256:

```text
121eb29518d6085e3537e7b0316c53ef0e858f307c7d7f10ec95cccc88480f43
```

That is a particular dirty-source snapshot on original base `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`, not a commit that can be reconstructed by checking out that base. Freeze another reviewed export after the reference/CSS work. The historical v1 digest beginning `7535f13e` does not identify v2. Snapshot verification checks listed files; it neither authenticates an untrusted manifest nor rejects every unlisted runtime file. Carry its trusted digest outside the payload and begin with an empty receiving directory.

## Hosting alternatives, with their actual limits

Primary-source pages and public inventories were read November24,2026; moving pages are dated observations.

| Route | What it buys | Limits and decision |
| --- | --- | --- |
| Standard GitHub `windows-2025` x64 | Fresh VM per job, built-in Edge/Chrome, no local OS installation. GitHub documents4CPU/16GB for this public-repository label. Public standard runners are free; that does not remove artifact/storage limits. | Windows Server2025, headless browser and virtual graphics. The label is an OS family, not an immutable image. Recommended first route. Running/uploading remains outside this research authorization. |
| GitHub `windows-11-arm` | Hosted Windows11/Arm route is now listed by GitHub, useful for a later architecture comparison. | Keep guest/browser/process architecture separate. The pinned Playwright implementation maps Windows to its win64 bundle; a Windows11/Arm host can therefore run an x64 browser under emulation. Availability is not an automatic Arm-native browser claim. |
| Existing local Parallels Windows11/Arm VM | Interactive desktop, repeatable Windows scaling/zoom and monitor changes, real Arm Edge. Snapshot/restore can isolate a fixture run. | Guest Windows license and VM software entitlement must already exist or be chosen. Microsoft documents supported Parallels/Arm options, with device/version-specific limits. Record hypervisor/tools/graphics version and native versus emulated browser process. No provisioning or purchase was attempted. |
| VMware Fusion on Apple Silicon | Another local Windows11/Arm route; useful if already installed/licensed. | Broadcom says Apple-Silicon guests require Arm-compatible OSes; consult its compatibility guide for the exact release. x86 app emulation inside Windows does not make the VM x64 Windows. Do not select it solely from a generic claim about cost. |
| UTM/QEMU | Open-source local virtualization/emulation; Windows11/Arm virtualization or x64 emulation can be configured. | UTM's current Windows graphics documentation labels its accelerated3Ddriver experimental and potentially unstable. That introduces another paint/graphics variable. Useful for path/bootstrap work; lower priority for the first native-paint reference. Windows licensing is still separate. |
| Windows365/paid desktop host | A real hosted Windows desktop can serve later headed/scaling work. | Microsoft describes Windows365 as subscription service. Account/resource/region/retention/cost selection is a genuine hosting decision; unnecessary for the first standard-runner lane. |

Sources: [GitHub runner specifications](https://docs.github.com/en/actions/reference/runners/github-hosted-runners), [runner-image provenance](https://github.com/actions/runner-images), [Microsoft Windows-on-Mac options](https://support.microsoft.com/en-gb/windows/experience/platform-variants/options-for-using-windows-11-with-mac-computers-with-apple-m1-m2-and-m3-chips), [Broadcom Arm guest constraints](https://knowledge.broadcom.com/external/article/315602/compatibility-considerations-for-arm-guest.html), [UTM Windows graphics](https://docs.getutm.app/guest-support/windows/).

The inspected runner-image source commit is `e015a08e7601a17f5d9a2938136537aab0f66b6c`. Its Windows2025 inventory reports image20261116.335.1, OS10.0.26100/build33828, Chrome157.0.8103.79 and Edge157.0.4341.60. This is published image metadata, **not an executed runner receipt**. Save the actual job's `Set up job → Runner Image` section and included-software/release URL; capture `ImageOS`, `ImageVersion`, `RUNNER_OS`, `RUNNER_ARCH`, OS build and architecture. `windows-2025` cannot pin that exact image revision. See the [dated inventory](https://github.com/actions/runner-images/blob/e015a08e7601a17f5d9a2938136537aab0f66b6c/images/windows/Windows2025-Readme.md). It also announces a D: filesystem change after this research date: avoid hard-coded drive assumptions.

## Browser acquisition that preserves the requested product

Use installed stable Edge first. Search only the standard prefixes below, log all candidates, and select the verified actual executable. If none exists, fail acquisition. If more than one distinct installation exists, require the configured exact candidate; do not silently choose a different product. `CHROME_PATH` is the shared launcher's Chromium-engine executable variable even when that executable is Edge.

```powershell
$candidates = @(@(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "$env:LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -Unique)
if ($candidates.Count -ne 1) { throw 'Configure one exact installed Edge path' }
$env:CHROME_PATH = (Resolve-Path -LiteralPath $candidates[0]).Path
$env:ORACLE_BROWSER = 'chromium'
Remove-Item Env:ORACLE_BROWSER_CHANNEL -ErrorAction SilentlyContinue
```

Retain `Get-FileHash -Algorithm SHA256`, `(Get-Item -LiteralPath $env:CHROME_PATH).VersionInfo` selected product/file-version fields, Authenticode status/signer identity and the launched `browser.version()`. Repeat path/hash/version after the lane; an updater changing the selected installation invalidates a same-build claim. Hashing `msedge.exe` alone does not hash its complete renderer/DLL bundle: record the active version directory and relevant binary inventory as additional provenance. Do not disable system updates or browser policies as a commissioning shortcut.

After Edge commissioning, add **separate jobs**, initially one at a time:

```powershell
# Bundled Firefox for the repository's exact Playwright version.
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path $env:RUNNER_TEMP 'typography-pw-browsers'
pnpm exec playwright install firefox
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Remove-Item Env:CHROME_PATH -ErrorAction SilentlyContinue
$env:ORACLE_BROWSER = 'firefox'
$env:FIREFOX_PATH = node -e 'process.stdout.write(require("playwright").firefox.executablePath())'
node oracles/portable-platform.cjs --engine firefox --executable $env:FIREFOX_PATH --expected-fonts receiving/font-inventory.json --out "$env:RUNNER_TEMP\type-evidence\firefox-probe"
```

Playwright Firefox is a patched build. The runner's preinstalled stock Firefox160 cannot be substituted into this transport merely because its version is newer. The pinned Firefox153 capability failure is expected on present CSS. Keep it visible as `unverified-capabilities`; retain the same support floors. If a capable explicit newer Playwright Firefox is needed before CSS repair, install it into a **separate tool directory**, using a recorded Playwright version/lock/browser revision and explicit `FIREFOX_PATH`. Never overwrite the project's Playwright pin or call the newer route the153result. The actual source/paint properties must record the extra tool/browser identity.

For Chrome, resolve its installed `Google\Chrome\Application\chrome.exe` from the same standard prefixes, set explicit `CHROME_PATH`, and keep its packet separate from Edge. `pnpm exec playwright install chromium` acquires the pinned open-source browser; it does not install branded stable Chrome/Edge. Playwright supports explicit `install chrome`/`install msedge`, but these install globally and can overwrite an existing browser. That is acceptable only as a deliberately configured disposable acquisition route, not a default operation on a user's VM. Chrome/Edge's newer headless mode and Playwright's default headless shell can differ. Preserve mode in evidence. [Playwright browser acquisition](https://playwright.dev/docs/browsers), [Microsoft Edge automation](https://learn.microsoft.com/en-us/microsoft-edge/playwright/).

Installed Playwright1.62.1's bundled source explicitly maps Windows to `win64` and uses `firefox-win64.zip`. This is stronger evidence for this pin than extrapolating from a current open/closed feature request. [Windows Arm feature request40202](https://github.com/microsoft/playwright/issues/40202) is context, not a support guarantee.

## Exact source and licensed-font transport

The reviewed exporter carries source/config, root LICENSE, exact existing WOFF2 resources, each Fontsource package/version, matching family/weight/style/resource, font-license path/hash, and a102-face inventory. Restore those bytes after dependency installation; never run `prototype:prepare`, fetch replacement fonts, or install them into Windows system fonts. Browser `FontFace` loading receives the supplied bytes, so Windows' installed families cannot quietly supply the intended exact face. Preserve requested/loaded identity evidence at the fixture checkpoint; the CLI's initial empty-page `document.fonts.status` is not proof that receiving faces loaded.

Recommended handoff artifact is **one archive of the clean export**, not a raw directory upload. The exported `.npmrc` is listed in the manifest; `upload-artifact` excludes hidden files by default. An archive preserves this audited generated file without opting into all hidden repository files. The archive must contain no Git metadata, node_modules, credentials, browser profiles, participant/session exports or feedback logs. Preserve all copied font licenses. Review any additional/revised font license before changing distribution; this plan transports the reviewed original payloads and adds no modified font distribution policy.

Producer commands, when transport is authorized:

```sh
node scripts/receiving-snapshot.cjs <new-external-export-directory>
node <new-external-export-directory>/scripts/receiving-snapshot.cjs --verify
# Archive the directory's contents, including its generated .npmrc.
tar -czf <outside-export>/snapshot.tgz -C <new-external-export-directory> .
shasum -a 256 <outside-export>/snapshot.tgz
shasum -a 256 <new-external-export-directory>/receiving/snapshot.json
```

Carry archive SHA256, manifest SHA256, artifact ID, producing run ID/repository and capture timestamp in the handoff outside the archive. A GitHub artifact digest and the digest of `snapshot.tgz` are different hashes. A GitHub upload is a future authorized transport action; no release asset, public gist or arbitrary URL is needed. Artifacts expire, so retain the accepted evidence in the eventual reviewed evidence commit after checking its contents. [Artifact upload rules](https://github.com/actions/upload-artifact), [cross-run artifact download](https://github.com/actions/download-artifact).

The receiver must preflight archive names **before extraction**: no absolute/drive/UNC paths, `..`, backslash aliases, NTFS alternate streams, reserved names, trailing dots/spaces, case-folded collisions, symlink/hardlink entries or duplicate-file overwrite. Then extract into a new short root under `RUNNER_TEMP`; check the independently supplied archive and manifest digests; run the copied `--verify`. This extends the existing manifest/path protection to the archive boundary. The current clean snapshot's benign names do not prove an arbitrary archive is safe.

Create a local synthetic Git baseline **before install/build**, using only manifest-listed paths plus `receiving/snapshot.json`. Set `core.autocrlf=false` locally before adding files; never let a Windows checkout rewrite exact source bytes. Write a NUL-separated pathspec outside the receiver and use `git --literal-pathspecs add --pathspec-from-file=<file> --pathspec-file-nul`. Never `git add .` after dependencies exist. Use a synthetic receiving author and no remote. Record the new commit separately as `receivingCommit`; keep manifest `sourceHead`, dirty-source hashes and trusted manifest digest intact. The synthetic commit serves framework setup and does not rewrite the source's history.

## Clean dependencies and the bounded workflow

Start with an empty Windows dependency store/cache. Pin Node24.19.0 and pnpm11.1.0 for first commissioning because those are the observed source-tooling versions, then record actual versions. `pnpm install --frozen-lockfile --reporter append-only` is the first experiment, not a presumed success. Do not copy sender node_modules, pnpm absolute links or macOS-native packages. This lock already includes Windows x64/Arm native esbuild/Rollup alternatives; the Windows install must select and successfully execute its own native binaries. Retain install logs and actual native package identities.

The earlier Linux receiver used copied JavaScript packages plus same-version Linux-native packages after network/DNS failures. That was useful finite offline receiving, not clean-install proof. It should not be the default Windows recipe. A clean-runner DNS/download failure is setup evidence. Never report it as a font/layout failure or silently disable integrity/lifecycle scripts.

User's pnpm403 rule remains applicable: only the blocked dependency may receive the nearest earlier installing version through a local-only override. Preserve original package/lock files and pre-existing overrides; keep the workaround uncommitted and report package/from/to versions. Record original and installed dependency identities separately. Such a lane is an explicitly changed-dependency experiment and cannot satisfy the exact locked-dependencies premise. Do not broadly upgrade/downgrade packages to obtain green CI.

One current lock detail needs extra provenance: `@tanstack/oracles` is the URL pin ending `6d05f05`, but its lock entry has a tarball URL without an integrity field. The CLI records installed package version/package.json hash; that is not a complete executable identity. Add a sorted file/hash inventory of the installed oracle distribution, excluding its nested dependencies, and record the downloaded tarball hash when available. Compare it with the accepted sender distribution. A fresh install from a URL alone does not prove those package bytes are identical.

The following is an **illustrative future workflow only**. It is intentionally in this dossier; no workflow was authored/dispatched. It names one proposed bootstrap module whose exact responsibilities are specified immediately below. Resolve action tags to reviewed immutable commit SHAs when authoring the workflow. Run it from the trusted workflow branch, with the receiving source carried by artifact identity; do not confuse those two revisions.

```yaml
name: Windows Edge receiving
on:
  workflow_dispatch:
    inputs:
      producer_run_id: {required: true, type: string}
      artifact_id: {required: true, type: string}
      archive_sha256: {required: true, type: string}
      manifest_sha256: {required: true, type: string}
permissions:
  contents: read
  actions: read
jobs:
  edge:
    runs-on: windows-2025
    timeout-minutes: 30
    defaults:
      run: {shell: pwsh}
    env:
      CI: 'true'
      PLAYWRIGHT_BROWSERS_PATH: ${{ runner.temp }}\typography-pw-browsers
    steps:
      - uses: actions/checkout@v4
        with:
          persist-credentials: false
          path: receiving-tools
      - uses: actions/setup-node@v4
        with:
          node-version: '24.19.0'
      - uses: pnpm/action-setup@v4
        with:
          version: '11.1.0'
          run_install: false
      - uses: actions/download-artifact@v4
        with:
          artifact-ids: ${{ inputs.artifact_id }}
          run-id: ${{ inputs.producer_run_id }}
          github-token: ${{ github.token }}
          path: ${{ runner.temp }}/typography-inbound
      - name: Verify, install and receive actual Edge
        env:
          EXPECTED_ARCHIVE_SHA256: ${{ inputs.archive_sha256 }}
          EXPECTED_MANIFEST_SHA256: ${{ inputs.manifest_sha256 }}
          SOURCE_RUN_ID: ${{ inputs.producer_run_id }}
          SOURCE_ARTIFACT_ID: ${{ inputs.artifact_id }}
          SOURCE_REPOSITORY: ${{ github.repository }}
        run: |
          node receiving-tools/scripts/windows-receive.cjs --archive "$env:RUNNER_TEMP\typography-inbound\snapshot.tgz" --root "$env:RUNNER_TEMP\type-receiver" --out "$env:RUNNER_TEMP\type-evidence" --product msedge --spacing
          if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: windows-edge-${{ github.run_id }}-${{ github.run_attempt }}
          path: ${{ runner.temp }}/type-evidence
          if-no-files-found: error
          retention-days: 14
```

`windows-receive.cjs` is **not present yet**. Author it as a small orchestration/receipt tool, not a new expected typography model:

1. Create a new evidence root and `run.json` with stage `created` before reading the archive. Validate exact32-byte hex digests and numeric artifact/run IDs; pass inputs as arguments/environment, never interpolate them into shell code. Validate archive digest/entry types/names, extract into a new short receiver root, validate manifest digest and run copied `--verify`. Capture verified source/font inventory in evidence.
2. Initialize the manifest-only synthetic Git baseline above. Use Node `spawn`/`execFile` argument arrays. For Windows `.cmd` tools, resolve and execute pnpm's JavaScript CLI via the selected `process.execPath`, or use a carefully fixed PowerShell command; do not pass a user-supplied command string to `shell:true`.
3. Record OS/runner/software provenance using allowlisted fields, not an environment or credential/config dump. Record Node/pnpm and original package/lock hashes. Run frozen install to `install.log`; if it fails, retain primary error/stage/exit and stop before fonts/browser tests. Record installed oracle/native-dependency identities and validate build-tool execution. Restore exact fonts; run `--verify` again.
4. Resolve actual Edge explicitly as above; record requested product, exact path/hash/signature/version, headless mode and post-run identity. Invoke the existing CLI below with a fresh child output directory. Persist stdout/stderr/exit/signal in the outer packet, even if the child never creates `platform.json`.
5. Check all manifest-listed files again after receiving, distinguishing the allowed restored font destinations/generated demo outputs from any source/fixture drift. Hash the result tree. Finalize `run.json` atomically in `finally`; retain primary and cleanup errors together. Never convert cleanup errors into success. Kill/reap the processes/servers the wrapper owns, including Windows descendant processes; do not kill unrelated `node.exe`/Edge processes by name.

For a first commissioning pass omit `--spacing` and run the CLI **without** `--run`. After reference-mode repair, the spacing invocation is:

```powershell
node oracles/portable-platform.cjs --engine chromium --executable $env:CHROME_PATH --expected-fonts receiving/font-inventory.json --out "$env:RUNNER_TEMP\type-evidence\edge-spacing" --run
```

`premises-recorded` only means capability/identity acquisition succeeded. `unverified-capabilities`/exit2, failed install, process crash, framework worker exit, malformed result and interrupted/cleanup failure stay distinct from a registered typography-law violation. The selected campaign must retain a nonempty passing baseline, rejection of its1retained spacing fault, nonprovisional results, no nondeterminism and successful process completion. Do not use broad `pnpm test` or unrelated formatting/lint failure as this receiver's result packet. CSS compatibility has its own required gate and remains independently RED until repaired.

A hard job timeout can stop `finally`. The `if:always()` upload is best effort, not guaranteed after every cancellation/runner loss; write receipts progressively and retain GitHub logs. If no result packet survives, report an interrupted/unverified lane. Use a new VM/job for retries and retain both attempts; do not overwrite the first failing artifact.

## Native input and paint receiving after commissioning

Keep the same browser path/environment for all app/capture subprocesses. The current editor driver already uses fresh pages and rotates its browser after32histories; it closes the browser/server and reports cleanup errors. Do not remove those behaviors to speed up CI.

First run the exact existing caret property names on Edge at DPR1:

```powershell
$env:ORACLE_BROWSER = 'chromium'
$env:EDITOR_DIAGNOSTICS_DIR = "$env:RUNNER_TEMP\type-evidence\edge-caret-diagnostics"
New-Item -ItemType Directory -Path $env:EDITOR_DIAGNOSTICS_DIR | Out-Null
$env:ORACLE_CASE = '^demo-(?:base-ui|shadcn)-editor-caret-visibility(?: | > )'
pnpm exec vitest run --config oracles/demo-editor-paint.vitest.config.ts --reporter=json --outputFile="$env:RUNNER_TEMP\type-evidence\edge-caret-vitest.json"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
```

Record selected test names/counts and compare them with the accepted sender run. No zero-test or skipped-only success counts. The receiver's existing compile/build and actual App paths must run. The ordinary native control must prove visible→hidden with/without placeholder, and the property's live hidden-caret control/calibration must fail at the registered caret check. Do not synthesize a custom caret or hide placeholders to clear the measurement.

Then use `ORACLE_CASE='^demo-base-ui-editor-paint(?: | > )'` with the same config/output isolation for the92-check/86-history source-paint envelope. Use the existing model's exact original outlines, physical size and cap-center placement, the unclipped same-platform original-font reference and its existing97%global/2%capacity-limited one-device-pixel bounds. Do not replace these with macOS screenshots or loosen pixel thresholds for Windows. Native behavior (`demo-(base-ui|shadcn)-editor-native-behavior`) is another explicit packet covering selection, replacement/deletion, horizontal scroll and blur/refocus after stage restoration. The current source-paint/caret domains explicitly say DPR1; they must not silently become DPR2claims.

Preserve the actual-source fault at `oracles/mutants/caret-capture/faults.json` (`native-inputs.ts#authored:hide-native-caret`). The automatic mutation currently does **not** enter the external demo build. Its report remains open. A useful Windows fault trial therefore creates a separate source copy, changes exactly the retained source write, rebuilds into a distinct demo root, and runs the registered caret property while recording source/HTML/referenced-JS hashes that prove the served bundle contains the write. The clean source/served bundle must lack it. The registered law must reject it with valid sensor/capability premises and no receiving errors. Keep this result distinct from the automatic gap report; an isolated source kill does not fix framework transport.

No new numeric typography law is proposed here. Existing appearance, line-height, source/paint, native-editor/caret, frame and spacing laws are retained. Proposed wrapper/status/identity checks are transport requirements. Widening current DPR1/domains, introducing zoom/OS-display obligations or adding a native caret height/shape promise would require an explicit law/domain delta and independent instrument work. [Oracle foundation handoff](oracle-foundations.md) owns the mutation-build and reference-mode repair details.

## DPR, display scaling and raster differences

The portable CLI creates1000×1200CSS-pixel pages at deviceScaleFactor1 and records `devicePixelRatio`/`visualViewport.scale`. Its `os.displayScaling` is deliberately null. A headless DPR1page does not establish a100%Windows desktop, browser toolbar zoom, ClearType policy or a physical monitor setting.

For the first hosted packet retain viewport, observed DPR, visualViewport scale, screenshot CSS/device dimensions, headless mode and OS image, leaving OS display scaling unknown. Do not add `--force-device-scale-factor` or disable GPU/font antialiasing to force cross-OS equality. Windows' rasterizer/hinting, native control paint, scrollbar metrics and browser mode can change observations without a source-size regression. Classify a failure using same-platform original-source reference, outline/reference geometry, clipping/frame data and source identity before suggesting a browser bug.

For the later headed desktop lane record actual Windows display scaling at100/125/150/200%, browser zoom separately at100%then selected zoom levels, physical display resolution, browser window placement and GPU/VM-tools version. Read Windows DPI using a DPI-aware process and the actual browser HWND/monitor; a shell-wide `GetDpiForSystem()==96` can reflect DPI-unaware virtualization. Microsoft documents that `GetDpiForWindow` varies with the window's awareness. Registry `LogPixels` is diagnostic context, not proof of the active per-monitor/browser DPI. A synthetic Playwright `deviceScaleFactor=1.25` tests browser device-scale behavior; it does not certify Windows125%desktop scaling or a real monitor move. [Microsoft DPI behavior](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-getdpiforwindow), [Playwright rendering variability](https://playwright.dev/docs/test-snapshots).

The current Firefox compositor sensor expects viewport-sized frames and its cropping/marker logic is scoped to DPR1. It should fail visibly on changed capture scale. Do not multiply coordinates opportunistically until an independent instrument control proves fractional/negative-edge/out-of-editor crop behavior. Coordinate the later sensor/DPR work with [Safari and display receiving](safari-and-display-receiving.md).

## Evidence packet to implement

Keep raw artifacts, then a small index that says exactly which stage/law each supports:

```text
run.json                         # progressively written outer receipt/status
transport.json                   # trusted/observed archive+manifest digests, artifact IDs
source/manifest.json              # original sourceHead/dirty snapshot identity, no Git checkout claim
source/receiving-git.json          # synthetic commit and manifest-only path inventory
setup/runner.json                 # actual image/version/release, OS/arch, GPU mode if observed
setup/runtime.json                # Node/pnpm/PW/oracle/native package identities
setup/install.log                 # primary install failure/success; no secrets/config dump
setup/dependency-changes.json      # absent or explicit local-only403 override details
fonts/inventory.json               # all102identities + licenses/provenance hashes
edge-spacing/platform.json         # existing CLI packet, including capabilities and source hashes
edge-spacing/oracle/               # original results/errors/replays/source-fault result
edge-caret-vitest.json             # exact property names, counts, errors/reach/controls
edge-caret-diagnostics/            # ordinary native control and per-editor caret observations
edge-source-paint/                 # geometry/source/load/ink/frame observations + PNG/reference crops
faults/hide-native-caret/          # clean vs mutated source/loaded-bundle identity + registered rejection
artifacts.sha256.json              # path,size,SHA256 of retained output files
```

Suggested outer schema (new orchestration data, not a replacement for `platform.json`):

```json
{
  "schema": 1,
  "status": "premises-recorded|passed-selected-law|typography-violation|setup-failed|framework-failed|unverified|interrupted",
  "stage": "transport|dependencies|font-restore|acquisition|capabilities|spacing|caret|paint|cleanup",
  "source": {"snapshotSha256":"…","sourceHead":"…","dirty":true,"receivingCommit":"…","workflowRevision":"…"},
  "transport": {"repository":"…","runId":"…","artifactId":"…","archiveSha256":"…"},
  "runtime": {"node":"…","pnpm":"…","playwright":"1.62.1","oraclePin":"6d05f05","oracleTreeSha256":"…","dependenciesChanged":false},
  "platform": {"os":"Windows Server 2025","osBuild":"observed","arch":"x64","imageVersion":"observed","displayScaling":null},
  "browser": {"requestedProduct":"msedge","engine":"chromium","path":"…","sha256":"…","version":"observed","mode":"headless","binaryArchitecture":"observed"},
  "observation": {"viewportCss":[1000,1200],"dpr":1,"visualViewportScale":1,"screenshotPixels":"observed","fontCount":102},
  "lanes": [{"name":"spacing","status":"…","packet":"edge-spacing/platform.json","selectedTests":0,"exitCode":null,"signal":null}],
  "primaryError": null,
  "cleanupErrors": []
}
```

Values labelled `observed` are required observations or explicit null/unknown; do not fill them from this document's published runner inventory. Keep capability refusal, bad sensor, missing font, dependency failure, framework crash and registered typography violation separately queryable. A generic `failed-or-unverified` child status becomes a typography violation only when a registered law reports one under valid receiving premises; otherwise retain its specific setup/framework/unverified cause. Empty/partial/corrupt output can never satisfy the success predicate. Do not upload full dependency caches, home directories, environment dumps or browser profiles in the evidence artifact.

## Implementation decisions and remaining uncertainty

Routine implementation: explicit Node/pnpm/browser versions, short isolated paths, manifest-only local Git, strict clean install, byte-exact fonts/licenses, browser path/signature/hash receipt, one worker/one product at a time, same adopted laws/faults, progressive error packets and cleanup. These do not require inventing a new typography policy. Repairing supported-floor CSS and the known SSR fixture precedes any support claim; see [portable text geometry](portable-text-geometry.md), [scope/code](portable-scope-and-code.md), and [fallback lifecycle](fallback-lifecycle.md).

Genuine user/hosting decisions before execution: authorize a particular repository's hosted run and transfer of the not-yet-published dirty-source/font archive; choose artifact visibility/retention if the standard public-repository route is unsuitable; choose/purchase/provision a Windows11desktop VM only if headed display evidence is wanted. Existing hardware/licenses may remove that cost. Do not ask the user to decide shell quoting, frozen installs or whether to preserve a failing source fault. No hosted account, VM, upload, workflow/settings change or payment was made during research. Respect the current forge-detection instructions before any future forge CLI action; this research's confirmed GitHub fallback is not authority to write a workflow now.

Unresolved technical observations: clean Windows install is unexecuted; pnpm/native build-tool behavior and complete browser-bundle identity need actual receipts; current portable CLI has only spacing results and cannot itself certify all editor laws; headless Server graphics is a bounded environment; browser-floor receiving is separate from current stable Edge; exact selected fallback/variable/italic/loading order and IME/autofill remain outside the first lane. A passing Edge157job would not establish Edge111support, Windows11desktop behavior, Arm-native Firefox or native Safari. No global looser pixel bound or support-floor increase is recommended.

Implementation handoff: finish reference/CSS repair; freeze a new reviewed102-face export with independent digests; author the small outer receiver and the illustrative manually triggered workflow; get the authorized hosting/transfer choice; commission transport+Edge capability receipt; run unchanged selected spacing plus retained fault; then separately run the existing DPR1caret/paint/native-behavior packets with source-build fault provenance. Preserve every setup/framework failure and all declared source-law limits when reporting the result.


Retained bounded evidence copies: [this topic’s scripts/results](probes/windows-receiving/). Read the [probe-use notes](probes/README.md) before rerunning; historical paths/outputs and limits are intentional.
