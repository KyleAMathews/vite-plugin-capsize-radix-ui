# Cross-OS typography testing

Current receiving: the full oracle suite runs on macOS locally (Chromium,
Firefox 159, Playwright WebKit), on Linux in Chrome and Firefox 159 lanes
([Linux lanes on a host pool](#linux-lanes-on-a-host-pool)), and on Windows
in Chrome, Edge and Firefox 159 through GitHub Actions
([Windows oracle runs](#windows-oracle-runs-github-actions)). Real Safari has
been checked by hand for specific findings only. The dated sections below keep
their original records. Font rasterization, system fallback selection, native
editors and font loading can differ across operating systems.

## November24 acquisition update

The shared receiver now uses `oracles/browser-launch.ts`. All updated integration,
focus, native-input, font, code, composition, prose and demo drivers accept
`ORACLE_BROWSER=chromium|firefox|webkit`. `CHROME_PATH`, `FIREFOX_PATH` and
`WEBKIT_PATH` choose exact executables. With no override, Playwright uses its
pinned installed browser. `ORACLE_BROWSER_CHANNEL=chrome|msedge` is supported
for Chromium test histories; the identity-recording CLI requires an explicit
executable instead. Unsupported/conflicting selections fail without substitution.
`CODE_BROWSER`/`COMPOSITION_BROWSER` remain optional per-suite overrides.

Install missing pinned builds with `pnpm exec playwright install`. Do not infer
browser version from the npm package: actual path/version/hash are receiving
observations. On this Mac the pinned Firefox was153; an explicit older cache path
selected157. Firefox153 lacks the current `text-box` primitive and the CLI reports
unverified capability. Firefox157 supports it. (Since December 7 the receiving
oracles launch Firefox 159; see [Fixture fidelity](#fixture-fidelity-december-78).) This does not satisfy our much
older declared support floors; critical-CSS repair remains open.

Firefox caret receiving uses compositor frames because Gecko's protocol
snapshot omits native carets. The sensor validates ordinary native presence and
removal before measuring product controls. Both methods retain the same native
caret law; no Firefox exemption or painted custom caret is introduced.

## Exact source/font transport

`node scripts/receiving-snapshot.cjs <new-absolute-directory>` creates a bounded
receiving snapshot without preparing or changing the frozen study. It includes
source/config files, the root license, existing fixture assets, and102exact faces
with source package/version and font-license hashes. It excludes the sender's
Git metadata, dependency tree, hidden files, credentials, browser profiles,
feedback log and participant/session exports. Record the printed snapshot hash
outside the transport before sharing it.

On the receiver, run `node scripts/receiving-snapshot.cjs --verify`, install the
workspace dependencies, then run the same script with `--restore-fonts`. Restore
preflights all resource/license hashes and paths before writing. Symlinks may
resolve inside the snapshot (pnpm's normal layout); any resolved path outside it
is rejected. Hash verification checks the exported inventory. Receiver-added
Git metadata/dependencies and files are separate setup additions.

The current CLI needs an isolated Git checkout/receiving commit for its source
identity. Never stage dependency trees or unrelated files: the snapshot's
`receiving/snapshot.json` lists the source/font paths. This temporary commit is
separate from its original `sourceHead`. Clean CI transport/dispatch remains an
open task; no Windows execution follows merely from creating the bundle.

Pass `--expected-fonts receiving/font-inventory.json` to the portable CLI. It
requires exactly the transported face/resource set, independent of entry order;
missing, added, duplicated or changed faces fail before browser acquisition.
Example for a real Windows receiver (supply its verified executable path):

```sh
node oracles/portable-platform.cjs --engine chromium --executable "<Edge executable>" --expected-fonts receiving/font-inventory.json --out "<new evidence directory>" --run
```

November24 current evidence: the same32finite BaseUI/shadcn native-caret checks
pass on macOS and Ubuntu-container Firefox157, including real hidden-caret
controls. This is four loaded normal-weight families at DPR1. The Linux BaseUI
original-source glyph/placeholder suite also passes92checks with86concrete
histories covering all39demo families. These are finite loaded400normal receiving
results, not full OS certification. The Linux image/source/browser/font identities are retained
separately; its offline dependency setup is not a clean network-install result.
The wider spacing campaign currently exposes an outdated omitted-reference
fixture, and Windows/actual Safari/Edge/support-floor receiving remains open.

## Initial runners

Use one portable receiving command on pinned Ubuntu24.04, Windows2025 and
macOS15 runners. Record the actual runner image and CPU architecture, rather
than treating a moving image label as an identity. Pin Playwright and its
browser builds. Exercise Chromium and Firefox on all three OSes, plus WebKit
where Playwright supports it. Add installed Chrome and Edge receiving routes;
Windows Edge is a distinct required route.

Playwright WebKit is useful engine coverage but does not establish actual
Safari behavior. Add a Safari/macOS WebDriver or hosted-device receiving lane
once the portable driver is working. Keep real Safari results distinguishable
from Playwright WebKit. Start with desktop; iOS and Android are later lanes.
No remote account or paid service has been selected or provisioned.

## Linux Chrome advance premise (December 1)

Stock Linux Chrome (Skia's FreeType backend) gives FreeType a 26.6 fixed-point
size, so the font size is truncated to 1/64 px before shaping (19.68px shapes as
19.671875px), and each glyph advance is quantized to 1/64 px. macOS CoreText
keeps the exact size and quantizes a run once. Measured with stock Chrome 156
(Ubuntu x86) against macOS Chrome 158, 641 sizes from 8 to 40px, Inter, Bodoni
Moda and Instrument Serif: whole-pixel sizes match exactly, every glyph differs
by at most 1/64 px, and line boxes and baselines are identical. Playwright's
bundled headless shell on Linux instead rounds advances to whole pixels; run
Linux receiving with `CHROME_PATH=/usr/bin/google-chrome`.

Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-01: on Linux Chromium,
advance and width checks use the size floored to 1/64 px and allow 1/64 px per
glyph (`oracles/platform-text.ts`, premise `linux-freetype-size-floor`).
Clipping, overflow and vertical checks keep the macOS bounds, and computed
font-size still pins the authored size. Open: one Chrome version per OS (156 vs
158). Linux Firefox keeps the exact-size premise: its sizes and advances follow
the app-unit model below.

The premise follows the engine that renders the measured page
(`enginePremise`). Oracles that always launch Chromium (native-control size
and query boundary, responsive code) pass `chromium`; code and font-source
receiving use `CODE_BROWSER` and `FONT_SOURCE_BROWSER`. Before this, a
Firefox lane judged their Chrome measurements under the macOS premise.

Linux lanes on remote hosts: the repository's Playwright 1.62.1 installs Firefox 153,
which lacks `text-box`. The lanes use a current Firefox, Firefox 159, which
Playwright 1.65.2 ships as build 1572 (decision by Kyle Mathews, 2026-12-07:
test against current Firefox; 158 changed font-size storage to 1/60px). Install
it on each host and set
`FIREFOX_PATH=~/.cache/ms-playwright/firefox-1572/firefox/firefox`. A Firefox
lane without it measures Firefox 153 and fails every native-trim reference.
`partial-font-refresh` and `prepared-input-refresh` need Chromium platform-font
evidence and are left out of Firefox and WebKit lanes.

Firefox keeps font sizes as float32 and stores each computed size as a whole
number of app units (1/60px, `Au::from_f32_px`). A size that is a product of a
stored size (a nested `75%`, `calc(size × scale)`) is multiplied in float32,
so at an exact app-unit midpoint it can round either way: 1466/60 × 0.75 is
1099.5 app units, and Firefox stores 1099. The models use `computedProduct()`
in `oracles/font-size-grid-model.ts` for these; a double-precision model was
one app unit high on every Linux native-inheritance failure.

Firefox glyph advances (macOS, measured 2026-12-12 with Firefox 159): with
`font-kerning: none`, a run's width is the sum of each glyph's hmtx advance at
the stored size, rounded to the nearest app unit, exactly (36 of 36 runs: 9
fonts, 4 sizes, `docs/evidence/firefox-glyph-advances-20261212/`). HarfBuzz
shapes on every platform; `gfxMacFont` does not provide its own glyph widths,
and `gfxHarfBuzzShaper` rounds each advance to the nearest app unit unless the
font asks for device-pixel rounding, which `gfxMacFont::ShouldRoundXOffset` does
only off Quartz surfaces (mozilla-firefox/firefox@9a2dc53c369c, Firefox 159.0:
`gfx/thebes/gfxHarfBuzzShaper.cpp#L1693-L1702`, `gfx/thebes/gfxMacFont.cpp#L604-L607`). An earlier
1–5 app-unit gap on proportional fonts was kerning left on: the 7 fonts with
kern pairs differ with kerning on, monospace and kern-free fonts don't. Oracles
that judge Firefox advances turn kerning off and allow half an app unit per
glyph (installed-family).

Further Linux Chrome receiving findings (December 1, stock Chrome 156 on
Ubuntu x86 against macOS Chrome 158):

- Canvas `measureText` ink bounds are hinted whole pixels at every
  magnification: x ink differs from the outline by up to 6.2% over 39 faces at
  8–40px. The CSS `cap` unit matches macOS exactly. On Linux, absolute x-height
  checks use `1cap` times the outline's x/cap ratio; canvas ink is recorded but
  not judged (`canvasInkIsOutline`). Linux Firefox hints canvas ink the same
  way, and hints a size-adjusted face at its nominal size. Decision by Kyle
  Mathews, 2026-12-09: the Linux canvas premise covers every engine; canvas
  ink is recorded but not judged on Linux. Advances stay judged everywhere.
- Hinting snaps each font's painted x-height to whole pixels independently, so
  two fonts that should match may differ by 2px (`paintedHeightTolerance`).
- Screenshots use subpixel (LCD) antialiasing, which colors stroke edges.
  Paint instruments count a pixel by its mean channel darkness, which is the
  same test under macOS's grayscale antialiasing. Faint thin text may never
  reach the fixed dark cutoff; input paint then uses 65% of the reference
  lane's darkest coverage for both lanes.
- With an unmodified hosted font and `line-height: normal`, Chrome's input
  editor ends at the font's ascent and descent lines on every platform and clips
  ink beyond them (Inter's Å ring reaches 2042 units against a 1984 ascent).
  Hinting makes that sliver a whole pixel row on Linux. That ink is not owed on
  the unmodified path; prepared, self-hosted fonts carry a line-gap reserve and
  owe all ink. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-01.
- `1ex` comes from the font's OS/2 x-height on Linux (Josefin Sans 4.39px at
  11.65px) and from the glyph on macOS (4.81px). Every `ex` trim is paired with a
  `1ex` padding correction, so the two cancel: a `trim-both ex alphabetic` box
  with `padding-top: calc(10px - 1ex)` puts the baseline exactly 10px below its
  top on both systems. Only the `max(1ex, …)` guard in `--type-before-offset`
  can see the difference, when a profile's top reserve is smaller than 1ex.
- Unused `local()` faces that text falls through to report status `error` on
  Linux (no Segoe UI); load status is not part of a borrowed face's identity.

## Same laws, recorded premises

Reuse integration role, composition, authored line-height, reference-control
placement and evidence laws. A runner supplies browser acquisition, fixtures
and observations; it must not supply its own expected typography model.
Remove hard-coded macOS Chrome/cache paths from receiving drivers through one
launcher boundary before widening CI. Keep local cancellation/cleanup behavior.

Each run should retain:

- Source revision and dirty-source content hashes; oracle package pin.
- OS image/version, architecture, browser product/version/build and rendering
  capabilities (`text-box`, CSS `@scope`); record obsolete `font-size-adjust` support diagnostically.
- Viewport, DPR, zoom, display scaling and screenshot pixel dimensions.
- Exact font resource hashes, face weight/style/variation instance, requested
  and selected fallback, declared repertoire and load/error order.
- Authored theme inputs, deterministic bundled Inter reference and any explicitly supplied custom measured reference context.
- Structured role, line box, baseline/control, wrapping and clipping results;
  screenshots/reference crops and replayable failing histories.

Do not substitute a system font silently for a missing supplied asset. Keep
exact-face geometry separate from original-size hinting/raster observations.
Default Inter `normal` geometry is compiled deterministically during SSR. An explicitly supplied measured Inter reference is a separate input. Numeric line-height remains the authored reference size times leading. An unsupported capability is visible
unverified evidence, not a passing typography route.

## Fixture fidelity (December 7–8)

A fixture page must be what a real page is, or a law measures a layout users
never see. Decisions by Kyle Mathews (GitHub KyleAMathews), 2026-12-07/08:

- **Standards mode.** Every fixture document starts with `<!doctype html>`.
  Without one the page renders in quirks mode, where inline boxes without text
  don't count towards the line height. A "Chromium nested-list trim bug" and
  WebKit's "bullet on its own line" were quirks-only. `standardsDocument()` in
  `oracles/standards-document.ts` writes the doctype; the
  `standards-mode-fixtures` oracle fails on any `setContent`, text/html route
  body or `srcdoc` without one.
- **Language.** Fixture documents declare `<html lang="en">`: without `lang`,
  WebKit's `monospace` and other generic families follow the browser locale.
  The same oracle checks `documentElement.lang`.
- **Font settling.** `document.fonts.ready` only covers faces already
  requested. A family first used after it resolves is measured in its
  fallback (111.7px instead of 146.9px, all three engines). `settle()` in
  `oracles/settle.ts` waits until no face is loading, then two frames; the
  `font-settle` oracle's calibrations show the hazard.
- **Pinned browsers.** With no `FIREFOX_PATH`, receiving oracles launch the
  pinned Firefox 159 on a Mac, not the older Firefox bundled with Playwright.
  Local Chromium is Playwright's headless shell; on macOS its layout matches
  stock Chrome 158 exactly (36 of 36 widths, line heights and baselines), so it
  stays the local default. Linux lanes use stock Chrome, since the headless
  shell rounds advances there.
- **Installed fonts.** A test family can also be installed on the machine
  (PT Sans ships with macOS). That's a normal visitor setup, so it's modelled,
  not excluded: WebKit fills a style the page doesn't supply (PT Sans Italic)
  from the installed font, while Chromium and Firefox synthesize from the loaded
  face. Visitors needn't download extra fonts, and designers expect their
  installed fonts to be used. Linux test machines install one too, as real
  Linux users do: the remote-host setup and the Ubuntu CI job install the
  `fonts-lato` package (Lato Italic and Bold Italic; Lato is a manifest family
  without italics), so the installed-family oracle enters its installed state
  on Linux as PT Sans makes it do on macOS. Without it, a Linux run reports
  `{"installed":0}` and fails its reach check; the oracle's reach stays the
  same on every platform.
- **WebKit on Linux.** Safari has no Linux build, and Playwright's Linux WebKit
  needs GTK 4, which some Ubuntu 20.04 test hosts lack. Oracles that check all
  three engines run WebKit on macOS only.
- **Linux paint tolerance.** Linux hinting snaps each font's x-height and each
  line's baseline to whole device pixels independently. The 2px painted-height
  tolerance (2026-12-01) applies to every engine on Linux: code painted
  lowercase and font-rendering raster heights. Widths and other platforms keep
  1px.

Checked and clean on macOS (fidelity audit, 2026-12-08): screenshot colors are
exact sRGB in all three engines at DPR 1 and 2; no build applies a minimum font
size; default fonts match between the headless shell and Chrome.

- **Scrollbar gutters.** Playwright launches headless Chromium with
  `--hide-scrollbars` on every OS, so the Chromium fixtures never lay a page
  out with a classic scrollbar gutter. Real Windows and Linux users have one
  (15–17px), which narrows the content width but not the viewport width media
  queries use. The oracles' models read the quantity the layout uses: every
  `@media` breakpoint is judged from the viewport width (`innerWidth`, which
  includes a gutter), and every `@container` breakpoint from a container with
  an explicit width, which a gutter can't change. Probe (2026-12-12, macOS
  Chromium, Decision by Kyle Mathews: a quick probe that the models are right
  for the driver setup): at a 610px viewport with a forced 15px gutter,
  `clientWidth` is 595, the `@media (min-width: 600px)` rule still applies, a
  width-auto `@container` drops below 600px and stops applying, and an
  explicit 610px container still applies. With real scrollbars and a forced
  gutter on every page (`clientWidth` 1085 of 1100), all six width-reading
  oracle files pass: responsive-code 38/38, isolated-source 17/17,
  scalar-inline-code 15/15, source-token-consumers 18/18, native-inheritance
  203/203, integration-focus 75/75. The lanes keep `--hide-scrollbars`.
  Recorded limit: a container query on a width-auto container near a
  breakpoint switches at a different window width with a classic gutter; no
  fixture covers that case.

## Comparisons

Compare portable CSS geometry and relationships through the independent model,
using documented browser precision bounds and nearby distinguishing witnesses.
Do not require pixel-identical glyphs across OSes. Establish screenshot baselines
per OS/browser/font/DPR only after geometry checks pass. A raster difference
must be classified as changed outline scale, clipping, hinting/antialiasing or
unresolved; a global looser pixel threshold must not conceal clipping.

Run native input clipping controls and independent complete reference paint on
the same receiving platform. Preserve text size, line height and frame while
comparing paint. Retain the existing unresolved font-asset/paint work; a new
runner does not make that comparator sound.

## Rollout

1. Make one small existing integration/control receiving grammar portable;
   preserve fixed/random histories, declarations and fault checks.
2. Run supplied fonts with numeric leading on all OSes. Audit per-platform
   scope/capability and geometry differences before establishing baselines.
3. Add local Inter `normal`, DPR1/2, fractional sizes, overrides and live updates.
4. Add successful/delayed/failed font loading, independent body/heading/code
   orders, explicit platform fallback stacks and residual wrapping diagnostics.
5. Add real Edge/Windows and Safari/macOS; archive equivalent evidence manifests.
6. Widen font/repertoire/components and schedule larger sweeps after the focused
   matrix is stable. Review oracle changes independently after each slice.

This section is a test design. The Linux lanes and Windows runs below are
receiving evidence, not cross-OS certification.

## Local portable command

Use Node24 and the installed pinned dependencies. Supply a new evidence directory.
The command reads the existing fixture assets; it never regenerates them.

```sh
node oracles/portable-platform.cjs --engine chromium --out /tmp/type-chromium
node oracles/portable-platform.cjs --engine chromium --executable "/path/to/installed/chrome" --out /tmp/type-chrome --run
node oracles/portable-platform.cjs --engine firefox --out /tmp/type-firefox --run
node oracles/portable-platform.cjs --engine webkit --out /tmp/type-webkit --run
```

Without `--run`, `premises-recorded` means the environment was recorded, not that
any typography law passed. A missing requested executable fails visibly. Select
an alternative installed build explicitly rather than silently substituting one.
WebKit remains Playwright WebKit even when its user agent contains “Safari”.

The first receiving route reuses `integration-native-spacing`, including its
full fixed/random histories and constructed cases, through `oracle-gaps`. It
requires a nonempty passing baseline, rejection of the retained spacing fault,
no provisional or nondeterministic result, and normal process completion before
reporting `passed-selected-spacing-law`. This is one law, not certification of
native paint, control geometry, loading, every integration or an operating system.

`platform.json` records OS/browser/viewport/capabilities, dirty source identities,
the manifest hash and all102 main/supplemental receiving font resources with exact
anchors. Missing source entries are explicit deletions. Unknown font variations,
display scaling and native fallback selection remain unknown. Existing fixture
bytes and every requested exact font resource must be available. The clean-runner
font bundle/license transport is still open; do not run `prototype:prepare` over
an active study. Evidence destinations inside the protected fixture tree are
refused, including paths through existing directory symlinks.

Actual Linux receiving now exists in a local Ubuntu24.04/arm64 container using
an immutable Playwright-image digest, explicit Chromium156 and read-only exact
fonts. It is not a bare-metal/desktop Linux or controlled same-browser-build OS
comparison. Windows path/process execution, actual Edge/Windows and Safari/macOS,
asset/license transport and CI were open then; the Windows runs below have
since covered Windows, Edge and CI.

Reviewed local receiving: macOS Chrome157 passes165selected spacing checks and rejects1/1retained fault, with0nondeterministic routes. See [archived evidence](evidence/cross-os-20261123/README.md). Firefox/WebKit probes establish capabilities only.

## Historical receiving results — November 23

These records predate the portable normalization and deterministic SSR-reference
repairs. They preserve the experiments; they do not establish a current browser
font-size defect or a current Source Serif regression. Use the November24
receipts and the linked current oracle results for new claims.

After reviewed style-cache cleanup, macOS Firefox157 and Playwright WebKit26.5
each pass the full selected165-check native-spacing campaign, reject its retained
fault and show no exact-trace variation. Current macOS Chrome157 and Linux
Chromium156each pass165numeric checks and reject that fault, but two generated
observation routes vary, so the runner correctly labels them unverified.
The earlier clean Chrome result remains a historical result, not a guarantee
against the later reproduced context-dependent behavior.

Independent full-context capture identifies finite Bodoni1ex/padding and Space
Grotesk font-unit/reconstructed-lowercase differences. Actual spacing checks
remain green; this does not establish every glyph's paint or exact size. Do not
round/remove observations or relax bounds to clear replay. Source Serif's
separate original-size normalization failure also remains on the cleaned harness.

Installed Safari27has a separate version receipt, but WebDriver cannot create a
session because remote automation is disabled. No Safari setting was changed.
Playwright WebKit is engine coverage, not an actual Safari receiving substitute.
Its executable hash covers the selected launcher script, not the whole bundle.

See [complete evidence and independent review](evidence/cross-platform-receiving-20261123/README.md).
Each lane records source/font/platform identities; framework run IDs can be shared
across platforms. These are pre-run identities, not an atomic whole-tree snapshot.
The large readable historical trace capture is a JSON projection with explicit
special-scalar limits; gzip inventory retains original bytes/hashes. Windows,
real Safari/Edge, DPR2/display scaling, clean fixture/license transport and CI
remain open. No font-study artifact or sizing formula was changed.

## Receiving preflight and failure attribution

Use the existing portable-platform capability probe before a broad native
receiving run, with the actual browser executable and a fresh evidence directory.
The tool runner must allow spawning that browser. Keep progress plus JSON output,
and stop on the first failure while diagnosing. A launch abort is an acquisition
failure, not a typography counterexample; inspect the retained underlying cause
before changing a model or discussing a browser metric bug.

When only an oracle/provider changes, complete the affected and previously
unexecuted files. An exact named-file inventory can combine unchanged whole-file
passes at reviewed checkpoints; retain all failed/partial runs and state that
this is combined evidence rather than manufacturing one full-suite green report.
See [the November 25 record](evidence/linux-fixture-probes-20261125/README.md).

## Stock Firefox through BiDi

The shared receiving launcher accepts `ORACLE_BROWSER_CHANNEL=moz-firefox`
only with `ORACLE_BROWSER=firefox`. This selects the installed stock Firefox
through Playwright's WebDriver BiDi transport. Supply `FIREFOX_PATH` as well
to select an exact executable; the path is passed unchanged. With no path,
Playwright resolves its registered stock Firefox location. Record the actual
executable and version independently; the selector does not certify either.

```sh
ORACLE_BROWSER=firefox ORACLE_BROWSER_CHANNEL=moz-firefox \
  FIREFOX_PATH=/Applications/Firefox.app/Contents/MacOS/firefox <receiving-command>
```

`moz-firefox` changes the Firefox transport and can accompany an exact path.
The Chromium `chrome` and `msedge` selectors choose products and still conflict
with `CHROME_PATH`. Other engine/selector combinations are rejected. Beta and
nightly Firefox selectors are outside this bounded contract. Omitting the
selector and executable still chooses the pinned Playwright browser. No missing
or unsupported request triggers executable substitution.

Firefox caret preferences, rendering expectations and browser support floors
remain as documented. Successful acquisition or capability detection alone
does not establish typography or native-caret compatibility.

The existing portable identity-recording CLI still requires an explicit
executable and accepts no channel option; this helper change does not widen
that CLI's argument contract.

## Older Chrome acquired — November 29, 2026

Actual Chrome for Testing125.0.6422.141and132.0.6834.159were received on
macOSarm64 from official versioned ZIPs into isolated temporary directories.
[Archive URLs/hashes and the bounded layout receiving](research/portable-round-20261129/README.md)
are retained. The configured proxy returned403; authorized direct downloads
succeeded. This resolves acquisition for these two binaries, without modifying
the installed browser or establishing Windows/Linux/Safari coverage. Query-based
target selection still controls; this does not invent a new version floor.

## Linux lanes on a host pool

`scripts/run-oracles.mjs --pool N --runner <script>` runs a full lane on a
pool of remote Linux hosts instead of hosts prepared by hand. The runner script
(`--runner`, or `ORACLE_RUNNER`) starts and collects jobs; it implements
`run --cores N --mem GiB --repo <dir> [--ref <sha>] <name> <script>` (printing
`started <name> on <host>`), `wait <name> <seconds>` (124 on timeout),
`status <name>`, `stop <name>` and `-J <name> get <path> <local-dir>`. Without
one, `--pool` exits and names these commands.

```sh
node scripts/run-oracles.mjs --pool 6 --runner "$ORACLE_RUNNER" --per-host 3 --no-record \
  --env CHROME_PATH=/usr/bin/google-chrome            # the Chrome lane
node scripts/run-oracles.mjs --pool 6 --runner "$ORACLE_RUNNER" --per-host 3 --no-record \
  --env ORACLE_BROWSER=firefox,FONT_SOURCE_BROWSER=firefox,CODE_BROWSER=firefox,COMPOSITION_BROWSER=firefox,FIREFOX_PATH=$HOME/.cache/ms-playwright/firefox-1572/firefox/firefox,CHROME_PATH=/usr/bin/google-chrome \
  $(cat lane-files.txt)                               # the Firefox lane
```

- **Planning is unchanged:** CP-SAT cuts the suite into N × `--per-host`
  shards. Each slice of `--per-host` shards is one runner `run --repo` job,
  so each job pays for its own clone, install and build once.
- **What a slice job does:** builds the package and fixtures (tsup, devtools,
  `prototype/prepare.cjs`, `demo/build.cjs`); installs the repo's Playwright
  Chromium, Firefox and WebKit (oracles that judge every engine launch WebKit
  on Linux too), Firefox 159 (Playwright build 1572) and their system
  libraries, plus `fonts-lato` (installed-family needs an installed family, as
  Linux users have); runs its shards side by side; and lists its files there.
- **Keeping slices off a host:** a pool whose fallback host is not
  representative (an older OS, no system package installs, shared load) can be
  excluded with `--runner-exclude <host regex>` and `--runner-place <command>`,
  a command that prints one host with room for `--cores N --mem GiB`. Each
  slice then starts with `-H <host>` on a placed host the pattern allows, and
  waits (up to `--runner-wait` minutes, default 120) when there is none. On
  2026-12-12 a lane without it ran five of six slices on such a host: a system
  font install failed there and tests ran into their 120 s timeout.
- **Declarations:** `--pool-cores` (default 5) and `--pool-mem` (default 16
  GiB) per slice. A shard is at most two Vitest processes in sequence with one
  worker each, so three shards are about three workers plus their browsers.
  Measured 2026-12-12: a two-shard slice peaked at 3.5 cores and 4.7 GiB, and a
  protected-input worker with its browsers near 3.4 GiB. Five cores keep one
  slice per 8-vCPU host, which protected-input's slowest units need (its
  generated units ran into their 600 s test timeout on a shared host).
- **Measured:** a four-file lane (standards-mode, installed-family,
  legacy-plugin, typography) in two slices took 122–143 s, setup included
  (about 45 s on a prepared pool host), and ran exactly the 465 tests a direct
  single-process run of the same files ran, with the same results, in Chrome
  and in Firefox 159.
- **Code:** without `--ref`, the jobs run the working tree as it is when the
  runner starts; `--ref <sha>` runs that commit.
- **Waiting:** the runner waits for each job in steps of at most ten minutes
  (the runner's `wait`), stops a slice past three times its predicted time
  plus 40 minutes of setup, and copies its reports back with the runner's
  `-J <job> get`.
  The summary lines are the same as the other modes'.
- **The install:** the pool's staged install is a frozen pnpm 11 install, which
  refuses unlisted dependency build scripts. `pnpm-workspace.yaml`'s
  `allowBuilds` lists the only two (`@swc/core`, `esbuild`) as not built:
  both ship their binaries as optional platform packages.

"Listed tests not run" compares each file's measured tests with the tests its
own host lists, where it runs (`--hosts` and `--pool` shards list their files
on the host). The laptop's listing registers other tests: on macOS, the WebKit
cases that Linux skips (78 in installed-family, 3 each in font-settle and
standards-mode); without the lane's environment, Chromium-only properties in a
Firefox lane (42 in font-loading, 2 native-inheritance calibrations). The
laptop's listing, now made with the lane's environment less its `*_PATH`
values, is used only to plan.

## Windows oracle runs (GitHub Actions)

`.github/workflows/oracles-windows.yml` runs the oracles on `windows-latest` in
Chrome, Edge and Firefox 159. A `plan` job reads the request, and one job per
browser-shard runs it. The planner is `scripts/windows-matrix.mjs`; each job runs
`scripts/run-oracles.mjs --select`, which plans its own two local shards.

### Triggering

Put a tag in the head commit message of a push to `css-lowering-optimizer`.
Plain `[windows-oracles]` is the full run. Options narrow it:

| option     | meaning                                           | default                                                               |
| ---------- | ------------------------------------------------- | --------------------------------------------------------------------- |
| `browser=` | comma list of `chrome`, `msedge`, `firefox`       | all three                                                             |
| `files=`   | comma substrings of oracle paths, or `all`        | `font-loading,geometry.oracle,integration.oracle,css-lowering.oracle` |
| `tests=`   | JavaScript regex over full test names (see below) | none: whole files                                                     |
| `shards=`  | jobs per browser                                  | 6                                                                     |

Examples:

```text
fix: lowering [windows-oracles]
fix: lowering [windows-oracles browser=chrome files=oracles/integration.oracle tests=^integration-role-fidelity(?: | > )fixed seed 20261121: font inter$]
docs: [windows-oracles browser=firefox files=oracles/css-lowering.oracle shards=2]
```

The same options are inputs of a manual run (Actions, "Oracles on Windows",
Run workflow): `browsers`, `files`, `tests`, `shards`. The workflow must be on
the default branch for a manual run.

Rules for `tests=`:

- It is matched against each test name as vitest `-t` sees it: describe titles
  joined by spaces. `(?: | > )` accepts either separator.
- The value runs to the first `]` in the tag, so the regex may not contain `]`.
  It may contain spaces, `|`, `$` and `(`. It stays one line.
- It applies in each selected file's job, so a file it cannot match runs nothing
  but still starts a job. Name the file with `files=` (a full path such as
  `oracles/integration.oracle` avoids `utility-integration.oracle` and
  `headless-integration.oracle`, which a bare `integration.oracle` also matches).
- A job whose files match nothing exits green with "no tests match". A typo in
  `tests=` shows up as that message in every job's log.

The workflow passes the regex to run-oracles through the job's environment as
JSON, never through YAML, bash or a Windows command line, so no quoting applies.

Untagged pushes start no oracle jobs (the plan job is skipped). A tagged push cancels an older tagged
run on the same branch, and never an untagged one.

### Full runs and the job layout

Each browser's default selection is split into 6 jobs (18 in all) with a
longest-first greedy over the committed `oracles/windows-durations.json`. A file
whose time exceeds an even share of the browser's work splits into its
properties; `integration.oracle.test.ts` (about 10,185 s on Windows) becomes six
properties of 1,500 to 2,000 s each. Each job runs its own files, or a
property subset, through run-oracles with two shards.

With the current summary, every browser gets jobs of about 1,950, 1,955, 2,110,
3,200, 3,260 and 3,230 s of work. The slowest is about 3,260 s, which at two
shards is roughly 27 minutes of tests, plus about 1.5 minutes of listing and the
checkout, install and build. Measured on 2026-12-10 (run 48571153465): the 18
browser jobs took 9 to 44 minutes and the two DPR jobs 43 and 54 minutes.

### Fractional device pixel ratios

Windows laptops often run at 1.25x or 1.5x. Two more Chrome jobs (`oracles-dpr`)
run the DPR-sensitive oracles, `native-input` (paint, placement and native
behaviour) and `font-rendering`, with `ORACLE_DPR=1.25` and `1.5`: about 4,500
plus 550 s of work each, roughly 45 minutes at two shards. They run on a full
tagged run (no `files=` option) and on a dispatch unless `dpr` is `false`. The
other lanes keep each oracle's default ratio (1x; 2x for font-rendering).

### Durations

`oracles/windows-durations.json` holds per-file and per-property seconds for
Windows. It is built from `oracles/.cache/oracle-test-durations.json` (macOS and
Linux) by `scripts/windows-durations.mjs`:

- Each test's seconds are multiplied by its file's factor: integration 1.65
  (10,185 s on Windows against 6,165 s on macOS), css-lowering 0.97 (1,670 s
  against 1,716 s), and 1.65 for any other file.
- Each job uploads its measured per-test seconds as an artifact,
  `oracles-windows-durations-<browser>-<n>`, kept 30 days. To refresh the
  summary with real Windows numbers, download them and run
  `node scripts/windows-durations.mjs --measured <file>...`. A measured test
  replaces its scaled value.

run-oracles reads its own cache first; with no cache, as on CI, it reads the
committed summary.

### Browsers

Chrome and Edge jobs launch the installed browsers through `CHROME_PATH`, so they
install nothing. Firefox jobs install Playwright's Firefox 159 (build 1572,
`playwright-core@1.65.2`) into `%LOCALAPPDATA%\ms-playwright`, cached with
`actions/cache`. Firefox jobs also take `CHROME_PATH` from the runner's Chrome.
WebKit is not installed on Windows.

Real runs (for example 48571153465 on 2026-12-10) exercise the job layout,
the duration artifacts and the Firefox-only install.
