# Linux leaf receiving and source-motivated holdout

Linux Chromium156receives the unchanged frozen leaf candidate with0/192portable
failures. Linux Firefox157rejects the macOS candidate in80/192cases, solely
through baseline placement. A uniform nearest-rounding rival still fails32/192.
Those original failures remain intact.

Mozilla's FreeType path distinguishes retained FreeType ascent/descent from a
nearest-rounded typo-metric override. A separately frozen candidate models that
distinction, with explicit26.6/16.16scaling assumptions. It fits the original
192raw cases offline, then passes one fresh288-case holdout:0raw/portable
failures,268wrong-branch failures, zero sensor/selection/page-error issues.
Maximum portable baseline error is0.027390px; maximum height error0.031937px.
The unchanged threshold is0.05px. The freeze predates the new receiving launch.

The [complete report](linux-portable-leaf.md) documents actual image, browser,
Node, OS, exact font and script identities, scaling assumptions, lifecycle and
cleanup. Original data and the separate mixed-path freeze/results are in
[linux-portable-leaf/](linux-portable-leaf/). Font payloads preserve the original
eight resources; their seven family licenses are in [licenses/](licenses/).
Vendor source URLs/hashes remain in the source manifest and report; full vendor
C++ snapshots and unrelated container inventories are kept only in the original
task evidence, not copied into this archive.

Independent reviews reproduce both [the original rejection](review-linux-portable-leaf.md)
and [the fresh holdout](review-linux-mixed-holdout.md), including complete unique
row sets, font bytes, pure expectations, frozen-input ordering and recorded
cleanup. These are research comparator checks, not registered production-oracle
RED/GREEN or mutation closure. Source revisions explain the candidate but are
not matched to the installed Firefox binary.

The existing Gecko CSS feature query identifies an engine, not its
FreeType/CoreText/DirectWrite backend. This Linux success therefore does not
complete portable selection, Windows receiving, support-floor certification,
native control/paint/fallback behavior or production integration. The macOS
and Linux browser builds differ; this is not a controlled claim of OS causation.

No production, dependency, font, study or law changed. No packages or browsers
were installed. Containers used the existing immutable image with network
disabled and read-only inputs/dependencies. The initial Documents bind-mount
failure remains a setup result; successful runs used an owned temporary stage,
then removed only their owned containers/stages. Historical scripts retain
local paths. The [manifest](manifest.json) inventories this archive.
