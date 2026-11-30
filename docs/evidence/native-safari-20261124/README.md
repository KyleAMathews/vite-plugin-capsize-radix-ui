# Native Safari leaf geometry receiving

Actual Safari27 on macOS/arm64 received the unchanged eight-face holdout through
the native app UI. The source-continuous candidate passes192/192cases within the
existing0.05CSS-pixel threshold. The Chromium-rounding rival fails172/192.
This is a bounded original-font leaf experiment, not production integration,
control/caret/paint, browser-floor or cross-OS certification. No production CSS,
font bytes, appearance score, profile policy or tolerance changed.

| Observation | Result |
| --- | --- |
| Exact source faces | 8static faces, independently checked bytes/hhea/UPM/glyph coverage |
| Raw continuous predictions | 192cases,0failures |
| Portable continuous geometry | 192cases,0failures |
| Rounded rival | 192cases,172failures |
| Complete unique observations | 576rows |
| Sensor perturbations | 0rows |
| Maximum continuous first-baseline error | 0.01463623046874929px |
| Maximum continuous box-height error | 0.015797932942710702px |
| Display premises | DPR2,visual scale1,viewport1324×850 |

The frozen function/inputs predate this Safari run. The loopback page loads exact
font bytes, verifies their SHA256 values, and sends observations to a local
receiver. The receiver recomputes expected geometry and validates the complete
unique finite row set; client target annotations do not decide the verdict.
Both independent reviews reproduce the stored result and challenge corruptions
of structural, geometry and sensor evidence. These are probe checks and rival
comparisons, not registered production mutation kills.

[receipt.json.gz](receipt.json.gz) retains the original receipt, including
source/app/Node identities and all observations.
[payload.json.gz](payload.json.gz) contains the exact font payload; its seven
family licenses are preserved in [licenses/](licenses/).
Historical generator and served files are in [source/](source/). They preserve
their original local paths and are evidence snapshots, not relocatable runners.
The archive manifest records both stored and decompressed hashes.

Actual Safari attribution combines the native UI observation described in
[ui-observation.md](ui-observation.md) with the host app/plist hashes, served-asset
hashes and client metadata. A loopback POST or Safari-shaped user agent alone
does not authenticate an app. The generic original receiver records metadata but
does not enforce client consistency. The additional offline validator checks
expected version/run/display and duplicate identity fields; its historical
packet passes and all15declared corruptions reject. It is not another live run.
Full WebKit framework identity was not hashed. All576geometry rows match the
prior Playwright WebKit holdout; the values alone cannot identify the app or
establish DPR-dependent paint.

Safari Remote Automation remained disabled and no setting changed. A long
native-app acquisition wait was waiting for the user's approval; it provides no
Safari performance evidence. WebDriver/caret receiving remains separate.

Independent reviews: [receipt audit](review-native-safari-receipt.md) and
[oracle audit](review-native-safari-oracle.md), with raw check results alongside.
The local serving process was stopped after the temporary test tab was closed.
