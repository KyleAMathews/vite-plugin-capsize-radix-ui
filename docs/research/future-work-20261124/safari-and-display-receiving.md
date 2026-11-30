# Actual Safari and display receiving

Research date: November 24, 2026. This dossier is source research plus a bounded local identity/launch probe. It changes no production, oracle, browser setting, package or frozen study. No actual Safari typography session ran. Related portability, fallback-loading and platform-transport dossiers are linked from the [research index](README.md).

## Recommendation and current boundary

Add an explicit **Safari product / WebDriver transport** lane, backed by Apple's installed `safaridriver`, rather than adding `safari` to the Playwright engine switch. First receive the capture instrument on an ordinary native control; then receive the unchanged source/geometry/paint/editing/focus promises on the real application. Keep Playwright WebKit as an independently named engine lane. Establish the actual screenshot coordinate transform before broadening native paint beyond DPR1.

The current [compatibility evidence](../../evidence/compatibility-20261124/README.md) establishes finite macOS/Linux Firefox157 caret receiving and Linux BaseUI source paint for exact supplied fonts. It explicitly leaves actual Safari, Windows/Edge, support floors and DPR/zoom open. Linux container receiving does not establish a physical monitor's display pipeline.

Concrete extension points:

| File / function | Current behavior and consequence |
| --- | --- |
| `oracles/browser-launch.ts#receivingBrowserChoice`, `launchReceivingBrowser` | Three Playwright engines only; honors explicit executable or Chromium product channel. `executablePath` pointing at Safari cannot make Playwright's patched WebKit protocol control Safari. Preserve existing explicit-choice behavior. |
| `oracles/portable-platform.cjs#main` | Rejects `--engine safari`; records exact source/font inventories, OS, executable, browser version, viewport/DPR/capabilities. Its display-scaling field is deliberately unknown. New Safari receiving needs an explicit product/transport identity and actual session capabilities, rather than passing the current three-engine validation. |
| `oracles/demo-editor-paint.oracle.test.ts#receive`, `shapes` | Screenshots of the mounted real BaseUI/shadcn editor and an ordinary source-font DOM reference. Current stage pixels and scan offsets assume DPR1: 24px offsets, 280×96 lanes, 300px separation. Merely changing context DPR misaddresses pixels. |
| `oracles/demo-editor-stage.ts#installEditorStage` | Moves the real frame inside its existing scope; snapshots font/style/frame/baseline packets, exposes an independent native-input baseline and restores original node/state. Canvas `measureText` only chooses the shared inspection rectangle. Keep the actual-node and restoration checks. |
| `oracles/caret-capture.ts#createCaretCapture`, `darkerPixels` | Non-Firefox uses locator screenshots with `caret:initial`. Firefox uses synchronized compositor frames because its protocol snapshot omitted native caret paint. Firefox crop currently demands screenshot dimensions equal CSS viewport dimensions; it is also a DPR1 instrument. Neither transport is automatically usable for native Safari. |
| `oracles/demo-editor-paint.oracle.test.ts#verifyCaretCapture`, `receiveEditing` | Positive/hidden native-caret controls precede app verdicts; actual keyboard selection/replacement/deletion, overflow scrolling and blur/refocus run after paint-stage restoration on the same node. Retain these separate observations. |
| `oracles/integration-focus.oracle.test.ts#receive`, `readFocus` | Real keyboard Tab, before/focused/blurred packets and frame screenshots establish paint along each side and reject inner-only decoration. This receives actual focus paint, not just computed outline CSS. Current limits include DPR1 and finite modern-engine fixtures. |
| `oracles/native-input-driver.ts#initialize`, `paint`, `snapshots` | Has `ORACLE_DPR`, but multiplies/rounds lane coordinates using the requested value, rather than calibrating screenshot scale. Useful prior art, not proof every fractional DPR works. |
| `oracles/font-rendering-driver.ts#renderFontHistory`, `font-rendering-raster.ts#readRasterPanels` | Separate existing **DPR2** direct text-style history. Captures hot/cold/plain actual DOM paint before Range/Canvas geometry queries. Decoder requires exactly 2800×960 pixels and divides extents by two. This is finite direct-API DPR2 coverage, not native-editor DPR2 or physical Retina certification. |

## What was actually observed

Read-only commands on November 24 returned:

- `safaridriver --version`: Safari **27.0 (21625.1.29.18.28)**; installed Safari plist short version **27.0**.
- macOS **26.7.1**, build **25G241**.
- Project Playwright **1.62.1**. Its installed package registry declares WebKit **26.5**, revision **2336**. These are package declarations; a successful runtime identity was not obtained by this probe.
- `safaridriver --help` advertises WebDriver, `--bidi` and a built-in stdio `--mcp` server. It also describes `--enable` as a configuration-changing operation; that command was not run.
- The enabled tool metadata contains no Playkit/Safari automation tool. No `playkit` executable on PATH or matching supplied instruction/package was found in bounded local discovery. **The user's Playkit reference remains unresolved, not disproved.** Obtain its exact command, package or connector interface before designing against it. Do not assume Kaltura's unrelated media SDK or Playwright WebKit is that interface.
- `xcrun --find simctl` failed to locate the utility. This does not inventory every installed Xcode/device environment.
- One isolated headless Playwright WebKit sensor probe aborted before page creation: bundled launcher exited134 / Abort trap6. No DPR, selection, font or caret observation resulted. The cause was not diagnosed; an execution restriction is possible. This is setup failure, not typography RED or evidence of a WebKit defect. No repeated launch campaign or installation followed.

Raw rerunnable scratch: `work/future-research-20261124/safari-and-display-receiving/webkit-display-sensor.cjs` and `inventory-and-probe.json` in the research chat workspace. The probe uses only fresh headless contexts, a scratch page and standard native controls; its future successful output must still be described as Playwright WebKit sensor evidence.

The [November23 Safari session receipt](../../evidence/cross-platform-receiving-20261123/review/safari-session-probe.json) has a stronger, different observation: the driver status endpoint reported ready, but session creation failed because Allow Remote Automation was disabled. A [separate installed-version receipt](../../evidence/cross-platform-receiving-20261123/review/safari-version-receipt.json) identifies Safari27. **That historical result is not a fresh reading of today's setting.** No preference was read or changed in this research. The W3C protocol itself warns that status readiness does not guarantee session creation succeeds. [WebDriver draft, November9,2026](https://www.w3.org/TR/2026/WD-webdriver2-20261109/).

## Native Safari, Playkit, WebKit and MCP

Apple's WebDriver is an HTTP protocol for the actual Safari product. Its automation windows start clean and are separated from normal browsing data. Only one Safari WebDriver session attaches to a browser instance at a time; serialize the receiving lane, especially native focus/caret work. The glass pane prevents incidental user input from perturbing the automation window. Do not attach to, navigate or close the user's normal tabs. [Apple WebDriver overview](https://developer.apple.com/documentation/safari-developer-tools/webdriver), checked November24,2026.

Playwright states that it relies on patched WebKit and cannot control branded Safari. Its WebKit comes from newer main-branch sources, and macOS is the closest supported host to Safari. A device preset called Desktop Safari or Mobile Safari does not change the executable into Safari or install an old iOS runtime. [Playwright browsers](https://playwright.dev/docs/browsers#webkit), checked November24,2026.

The installed Safari27 CLI's MCP option is real, and WebKit's public announcement documents DOM evaluation, PNG capture, keyboard/page interaction and viewport sizing. It requires enabling developer features and remote automation/external agents. It could help manual receiving if connected later, but **it was neither enabled nor invoked here**. It is not evidence that the user's Playkit is this server, that its screenshots include native carets, or that its calls supply the evidence needed by the existing oracles. [Safari MCP announcement, July1,2026, updated for Safari27](https://webkit.org/blog/18136/introducing-the-safari-mcp-server-for-web-developers/).

A Playkit wrapper is useful only after its implementation establishes: which executable/product it controls; fresh automation context semantics; JSON evaluation on actual nodes; raw PNG capture with known scaling; trusted keyboard input; error and cleanup delivery. If it ultimately wraps Playwright WebKit, label its results WebKit. If it wraps native WebDriver or Safari MCP, preserve that transport and session identity. No adapter should silently fall back between these products.

### Human setup, when native receiving is authorized

If a future session still fails with the historical Remote Automation error, a person must deliberately enable that facility in Safari's Developer Settings, or explicitly authorize its configuration. Apple also documents a terminal enable operation. This research does not perform either. Because this changes application security settings, it is separate from building or reviewing the fixture. [Enable WebDriver on macOS](https://developer.apple.com/documentation/safari-developer-tools/macos-enabling-webdriver), checked November24,2026.

iOS/iPadOS additionally require a connected authorized device and Web Inspector plus Remote Automation enabled on that device; the Mac must be prepared too. For a physical device, the fixture must be reachable from that device: the Mac’s loopback URL is not a device-accessible address. Arrange an isolated reachable fixture endpoint in the later device session rather than silently exposing a server during research. Native Safari automation on iOS has existed since iOS13; do not assume an Appium purchase or account is required merely to start researching the native route. No device pairing, provisioning, runtime download or setting action was performed here. [Apple iOS setup](https://developer.apple.com/documentation/safari-developer-tools/ios-enabling-webdriver), [WebKit iOS WebDriver introduction, July8,2019](https://webkit.org/blog/9395/webdriver-is-coming-to-safari-in-ios-13/).

Old Safari releases are tied to compatible Apple OS/product installations. A browserVersion capability selects an available matching product; it does not download Safari16.4 or turn Safari27 into it. Arrange an existing compatible test Mac/device/runtime, or later obtain explicit authorization for another runner. Do not convert a missing support-floor environment into a higher support floor.

## Preserve the declared old versions

[Browser support policy](../../browser-support.md) and `browser-support.mjs` retain Safari/iOS16.4 for core, Radix, BaseUI and shadcn; MUI9 starts at Safari/iOS17. These are declared repair targets, with a RED CSS gate, rather than already certified versions. Host-specific Firefox/Chromium floors also differ; inspect the canonical file before constructing a matrix.

There are concrete Safari version boundaries to receive:

- Safari16.4 introduced the initial `font-size-adjust` property. Safari17 added the two-value syntax and `@font-face size-adjust`; therefore a successful broad property-name check in16.4 says nothing about current cap-height syntax or descriptors. [Safari16.4 notes](https://developer.apple.com/documentation/safari-release-notes/safari-16_4-release-notes), [Safari17 notes](https://developer.apple.com/documentation/safari-release-notes/safari-17-release-notes).
- Safari18.2 introduced `text-box`, `text-box-trim` and `text-box-edge`. Receiving current trimming on Safari27 cannot establish16.4 behavior. [WebKit Safari18.2, December9,2024](https://webkit.org/blog/16301/webkit-features-in-safari-18-2/).
- The current repo gate also rejects critical scope/property/unit/descriptor dependencies. Implement the portable representation and fallback first; an unsupported-primitives result in an old engine is a compatibility failure, separate from caret capture. The current full demo's modern-capability premise must not become a gate that silently excludes old-floor tests.

Recommended order: current installed Safari transport/sensor smoke; current actual-Safari geometry and bounded editor laws; then declared16.4/17-floor receiving using the repaired portable output. Run mobile Safari as its own OS/browser lane. Desktop WebKit emulation is useful while preparing it but is not evidence for iOS text adjustment, keyboard viewport changes or touch selection.

## Controlled baseline and what constitutes an observation

Use the exact licensed102-face/source snapshot and build identities, an HTTP fixture on an isolated local server, original font bytes, and the same public APIs as existing receivers. Start with exact Inter400normal and the existing Josefin Sans/Epilogue/Work Sans adversarial faces,16px numeric leading and18.5px compact/normal cases; both specimen/search controls and placeholder states. Broaden to all39demo400normal families only after the small lane and its planted faults are reliable.

Record: OS/build/architecture; product/version and driver version; actual capabilities; browser executable and relevant bundle identity (a launcher hash alone does not identify every engine byte); fixture/source/dependency/font hashes; full font request/load failures; exact face weight/style/axes; CSS viewport and actual inner dimensions; DPR; visual-viewport dimensions, scale and offsets; screenshot pixel dimensions and capture mode; known native display scale/page zoom and unknowns explicitly. Do not collect personal browser profiles to obtain these premises.

The first baseline uses the native DPR actually observed, with page zoom100% and visual zoom1 only when established. Standard WebDriver window-rectangle commands size the outer window; iteratively observe `innerWidth/innerHeight` to reach the desired viewport. Do not assume requested outer width equals layout width. WebDriver does not supply Playwright's portable `deviceScaleFactor` context knob or a general page-zoom command. On a Retina machine, DPR2 may be the natural initial Safari sensor lane: do not spoof DPR1 or mislabel an unmatched comparison.

Receive these independently:

1. **Geometry:** source physical size from the adopted appearance model; authored numeric baseline spacing/line-height; deterministic SSR `normal` reference modes; frame/editor bounds; cap-center baseline; semantic rhythm. Keep calculations in CSS pixels. DOM Range boxes describe layout, not exact ink; an input border box does not reveal its inner text crop.
2. **Glyph/placeholder paint:** PNG of the original mounted native node and ordinary exact-source DOM reference at independently predicted physical size and baseline. Preserve the closed native viewport. Keep the current97%mass /2%capacity-limited transport /one-device-pixel bounds within their documented tested scope; assess a proposed scale-domain change before altering them.
3. **Editing/selection:** real keyboard operations on that same restored node, with value, selection endpoints/direction, `activeElement`, scroll positions and frame receipts. A JavaScript value assignment is fixture setup, not evidence of keyboard editing. macOS Command selection shortcuts must be sent through the actual keyboard transport.
4. **Caret:** empty focused input with and without placeholder; same focus, insertion point, scroll and source packet in hidden/shown captures. Native positive presence/removal controls must pass before app attribution. If Safari’s screenshot transport omits the native caret, W3C WebDriver supplies no portable compositor-stream substitute: investigate an isolated per-window capture with separately authorized OS capture permission, or retain a precise unverified-caret limitation. Never replace it with a painted custom caret. `activeElement`, selection endpoints or `caret-color:black` alone prove no painted caret.
5. **Focus:** actual keyboard navigation and before/focus/blur frame screenshots retaining authored decoration. Do not reuse the glyph isolation stylesheet here: it intentionally clears border/outline/shadow and caret paint. No particular cross-platform ring color or caret height/shape is promised.

`document.fonts.ready`/FontFace success, computed family and exact served resource hashes are important premises, but none alone proves that the expected pixels were painted. Capture after the relevant font load and frame/update acknowledgement, with bounded event-driven synchronization. Keep a paint-first history like `renderFontHistory`: geometry queries can affect layout/paint scheduling, so querying everything before every screenshot can hide an order-sensitive defect.

### Avoid reconstructed Canvas typography

Use Canvas only for a supporting metric, or to decode/crop **already captured browser pixels**. Do not render the observed text with `fillText`, `html2canvas`, SVG foreignObject reconstruction or a style-copied canvas and call that native editor receiving. Such a reconstruction bypasses native clipping, placeholder rendering, focus and caret behavior.

The current editor stage's DOM reference is appropriate: its pixels and the actual editor's pixels both come from the browser screenshot. `measureText` bounds choose a common region; they do not supply observed ink. Retain independent whole-lane extent scans so an incorrect metric region cannot hide remote ink, and retain scope/source/style/frame/restoration checks so moving a node cannot repair a bug by changing its environment. Keep an unstaged screenshot/packet checkpoint and reject a deliberately clipped real-node fault. A baseline clone measures a native baseline; it must never replace the node whose paint is judged.

WebDriver's screenshot algorithm uses framebuffer capture and may internally encode through a canvas; that is different from redrawing glyphs in page JavaScript. Its PNG is still a capture instrument requiring calibration, particularly for native carets. [W3C WebDriver screen capture](https://www.w3.org/TR/2026/WD-webdriver2-20261109/#screen-capture).

## DPR, fractional scale, page zoom and mobile text are separate axes

CSSOM View separates page zoom from visual-viewport/pinch zoom; its DOM coordinates are CSS pixels. DPR incorporates page zoom in its reference relationship, while visual zoom is reported separately. `visualViewport.scale===1` does **not** establish page zoom100%, and `outerWidth/innerWidth` alone is unreliable because browser chrome and scrollbars contribute. [CSSOM View, September16,2025 draft](https://www.w3.org/TR/2025/WD-cssom-view-1-20250916/#zooming).

| Axis | First bounded histories | Required interpretation |
| --- | --- | --- |
| Backing raster DPR |1,2; then emulated1.25/1.5 in Playwright | Explicit emulation is a surface/raster test, not physical OS scaling. Screenshot `scale:css` discards native raster density; use/document device-scale capture. |
| Fractional geometry |18.5px type; x/y origins0,.25,.5,.75 CSS px | Preserve fractional DOM rectangles. Compute raster crop with floor(start), ceil(end) using a verified mapping; never multiply every CSS rounding tolerance by DPR. |
| Actual OS scale |Existing native Retina; later Windows100/125/150% lanes on prepared runners | Record per-monitor scaling and window placement separately from DPR. No display setting is changed in this research. |
| Page zoom |100→125→100, then200 on a disposable prepared lane | Observe viewport/reflow and restored state; an explicit CSS `zoom` rule is a different experiment. Native-page zoom input method must be verified rather than presumed. |
| Pinch / input focus zoom |Scale1→larger→1; focus with on-screen keyboard | Record visual viewport scale/offset/height and input visibility. A layout viewport change and a visual viewport crop are different facts. |
| Mobile text adjustment |Viewport-meta present/absent; wrapping block vs nowrap; authored auto/100%/200% controls | Keep automatic text inflation, explicit text-size-adjust, user page text controls and Dynamic Type separate. Do not disable accessibility behavior to produce a pass. |

Playwright exposes screenshot `scale:css/device` and hides carets by default unless `caret:initial` is used. Safari WebDriver has different controls; do not assume inherited screenshot defaults or options. [Playwright Page screenshot API](https://playwright.dev/docs/api/class-page#page-screenshot).

Before typography at each new capture mode, photograph known colored registration boxes and one-pixel edges at fractional origins; compare their positions and decoded image dimensions with the DOM rectangles. Calibrate x/y mapping, origin, clipping and scroll offsets. If mapping is not established, report capture-unverified. Do not resample screenshots to force equality: that changes antialiasing and can erase clipping.

macOS backing scale is not a statement of physical pixel density or final panel geometry; configured scaled modes can differ. A browser framebuffer screenshot may precede the final desktop/panel resample. Consequently native-DPR2 screenshot receiving cannot certify every macOS “looks like” mode or monitor. [Apple NSWindow backingScaleFactor](https://developer.apple.com/documentation/appkit/nswindow/backingscalefactor). Windows125% and150% are distinct native DPI states; an emulated DPR value is only one ingredient of that path. [Microsoft DPI and device-independent pixels](https://learn.microsoft.com/en-us/windows/win32/learnwin32/dpi-and-device-independent-pixels).

Mobile text inflation can affect text and controls. The CSS Mobile Text Size Adjustment draft remains work in progress and explicitly leaves parts of auto behavior underspecified; it cannot justify an exact universal inflation multiplier. Test explicit controls and user outcomes without treating every automatic adjustment as a typography defect. [CSSWG draft, January14,2026](https://drafts.csswg.org/css-size-adjust/). WebKit's Safari26.4 notes report fixes involving CSS zoom, calc lengths and text-zoom line-height; they motivate receiving these axes independently, not a claim that this repo currently hits those bugs. [WebKit, March24,2026](https://webkit.org/blog/17862/webkit-features-for-safari-26-4/).

## Proposed histories and implementation path

The existing appearance authority remains [actual lowercase height^(5/8) × visible glyph width^(3/8), referenced to Inter](../../apparent-size-law.md), with authored leading, profile reserves and semantic spacing separate. Do not change coefficients, normalization or studies. Keep raw CSS physical and normal generation SSR-safe without runtime measurements. All browser instrumentation here belongs to optional receiving; it is not a new production dependency. Body1.45/headings1.1 remain defaults. Never shrink type or increase line-height to conceal a failure.

These are proposed receiver histories, **not executed passes**:

| Boundary / checkpoint | Independent model | Histories and required planted faults |
| --- | --- | --- |
| Selected product/session at ready | Requested product/version/transport + exact source/font set | Native Safari vs PW WebKit remain distinguishable even with similar UA; reject missing session, wrong product, incomplete font set, unknown screenshot mapping and primary+cleanup error loss. |
| Loaded real-node paint after style/font update |Existing pure source appearance/baseline/frame model plus same-browser ordinary DOM reference |Inter and three adversarial faces; numeric/normal,16/18.5px, glyph/placeholder; reject clipped Å ring, font substitution, translated baseline, expanded frame and erased screenshot ink. Retain real served-source mutation transport. |
| After paint-stage restoration, editing and caret |Simple string/selection transition model; native positive capture control |Keyboard replacement/deletion/scroll/Tab/refocus, both empty placeholder states; reject transparent caret and lost selection/focus restoration. If ordinary native caret cannot be captured, sensor is unverified before production is judged. |
| Keyboard focus/blur on native frame |Integration anatomy + unchanged geometry/source; rendered side evidence |Input/search/button including icon frame; reject inner-only outline, transparent ring, partial frame, geometry movement and removing all actual focus decoration. |
|Scale roundtrip and warmed update |Same authored CSS geometry where no reflow condition changed; independent size/leading equations after reflow |DPR/origin matrix separately from page/pinch/text zoom;100→125→100 and small→large→small; reject integer-rounded crop, stale coordinate transform, CSS-pixel screenshot relabeled device capture and changed line-height/source to fit. |

Reuse existing adopted product/source/native-paint/editing/caret/focus promises where their domains cover the experiment. Current oracle law blocks explicitly limit some claims to DPR1 and additional OSes; changing that stated domain/limits requires an explicit law delta during implementation. Proposed universal mobile text-scaling behavior, cross-OS pixel identity, forced-color behavior or a custom caret shape are **not adopted laws**. Keep uncertain behavior as a limit, not an expectation inferred from current output. Follow the installed oracle design/exploration instructions before implementing; use pure models, declared reached states, bound calibrations and real-source faults. A setup failure is not RED. No oracle or gap campaign was run in this research.

A small transport interface is preferable to a fake Playwright `Page`: open isolated document, evaluate browser fixture code, send trusted keys/pointer actions, capture PNG, observe viewport/session identity, close. Share serializable plans and browser-side fixture functions across Playwright and WebDriver. Keep capture adapters separate because native caret/frame behavior is transport-specific. Reuse existing history cancellation/cleanup ownership; await every request, bound response sizes/time, retain primary and cleanup failures, and close only the session/driver/server created by that run. Keep browser acquisition as its own tested boundary.

Sequence for implementation:

1. Add a separate native-Safari identity/session smoke runner and controlled scratch fixture; no dependency install is required to issue standard local WebDriver HTTP requests. Do not connect to normal tabs. If setup is unavailable, preserve the failure and continue portable CSS/source work.
2. Calibrate screenshot geometry and ordinary native caret on the installed Safari at its recorded natural DPR. Validate selection, trusted keyboard navigation and font loading separately. Finish with a closed automation session and retained identity/PNG/JSON receipts.
3. Reuse unchanged existing model/history expectations for the small real-App source paint, editing, caret and focus cases. Port DPR1 capture assumptions explicitly if the native lane is DPR2. Reject a deliberately wrong real served source through the registered oracle route before claiming fault sensitivity.
4. Broaden exact face coverage, then old-floor/macOS+iOS environments, then OS/fractional/page/text zoom. Keep font-loading transition laws in the separate fallback work so loaded-state receiving is not mistaken for fallback certification.
5. Compare geometry first; retain per-product/OS/font/scale raster baselines only as review artifacts after the independent checks. A cross-OS bitmap difference is classified as outline scale, placement, clipping, antialiasing/hinting, source/fallback or capture failure. Never bless new expected geometry merely because a screenshot changed.

## Comparisons that matter and remaining decisions

Use three comparisons for different questions: **same macOS + Safari vs PW WebKit** identifies product/engine-transport gaps; **matched Chromium/Firefox builds + identical font bytes across macOS/Linux/Windows** isolates OS/font-pipeline effects as far as available builds permit; **actual Safari/iOS and Edge/Windows** receives shipped product/native editor behavior. Record build mismatches instead of attributing every difference to the OS. Current macOS/Linux Firefox157 histories are valuable finite precedents, not full OS certification. Windows browsers require independent execution; Safari has no current Windows product lane.

Routine engineering choices include WebDriver HTTP/client implementation, exact snapshot reuse, serialization, coordinate calibration, PNG decoding, cleanup and keeping failures separate. The user-facing choices still open are which historical/device environments to support operationally; whether to authorize native automation/device setup when needed; whether the16.4/17 floors should ever change; and what precise product guarantee should apply to mobile text-only/accessibility scaling when it conflicts with authored fixed frames. This research chooses none of those outcomes. Additional scripts/weights/variable instances, IME, touch handles, forced colors and final physical-display appearance remain outside the current evidence.

**Implementation-ready handoff:** preserve the existing models and source inventories; introduce an explicit native-Safari transport; validate the screenshot/keyboard/caret instrument before application attribution; remove DPR1 pixel-coordinate assumptions with calibration; receive a small real-node Safari lane before expanding the matrix. Resolve the exact Playkit interface when it is available in that execution session. No current observation permits declaring Safari27 typography, Safari16.4 compatibility, native-editor DPR2, mobile text scaling or physical display scaling certified.


Retained bounded evidence copies: [this topic’s scripts/results](probes/safari-and-display-receiving/). Read the [probe-use notes](probes/README.md) before rerunning; historical paths/outputs and limits are intentional.
