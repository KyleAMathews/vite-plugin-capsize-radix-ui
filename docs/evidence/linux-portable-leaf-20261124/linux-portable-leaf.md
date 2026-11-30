# Linux portable leaf receiving

The unchanged portable CSS leaf candidate passed the frozen 192-case matrix in Linux Chromium 156. Linux Firefox 157 rejected that candidate in **80 of 192 cases**, through baseline placement. An offline nearest-rounding rival also failed, in 32 of the saved 192 cases. Both failures remain intact.

A subsequently authorized, single source-motivated mixed path passed its offline gate and one newly frozen **288-case Linux Firefox 157 holdout**: zero raw or portable CSS failures, maximum portable baseline error 0.02738953px. This is bounded receiving evidence for the revised mixed path; it does not establish cross-platform portability or repair the original candidate's rejection.

## Frozen input and scope

The receiver used the existing eight exact font resources: Inter 400 normal, Inter 500 italic, Arvo 400 normal, Alegreya Sans 400 normal, Lato 700 normal, Crimson Pro 400 normal, Space Mono 400 italic and Literata 700 italic. Every actual resource hash matched its frozen identity.

The matrix retained physical sizes `[9.1875, 13.333333333333334, 17.78125]`, authored line-height ratios `[0.8, 1.37]`, line counts `[1, 3]` and translations `[0.21875, 0.4375]`: 192 cases for each of raw, portable CSS and the wrong-branch rival, or 576 rows per engine. The diagnostic threshold remained **0.05px**. Original font bytes, physical sizes, authored line heights and sensor controls were preserved.

The [adapter provenance](linux-portable-leaf/adapter-provenance.json) records the parent runner hash and adapter changes. The adapter loads the existing `native-safari-ui/payload.json` font payload instead of reading repository font files, uses read-only installed dependencies and explicit Linux executable paths, and records environment identities. In-page CSS, candidate equations, validation and thresholds were unchanged. The filename of the inherited [freeze](linux-portable-leaf/input/webkit-baseline-holdout-freeze.json) reflects its earlier WebKit experiment; its font and case matrix was reused here, while each engine retained the dispatch runner's own candidate.

| Input | SHA-256 |
| --- | --- |
| Linux runner | `7270993db76e0ffd759a2a4a83dd5233b81820ba1722d021d6e900b85e2657dc` |
| Freeze | `6d3935f644334fa647261dbc2df291f51a0898bb727ac06a73108a0d76f4daa7` |
| Font payload | `7d6e0b50175d381311e7edfdd7e0d973abe534761854dc9bbab5fa4cfd531fd5` |

## Receiving results

The [machine-readable summary](linux-portable-leaf/receiving-summary.json) links the measured outcome to the recorded identities and cleanup receipts. Full rows are retained in [Chromium](linux-portable-leaf/results/chromium-full.json) and [Firefox](linux-portable-leaf/results/firefox-full.json).

| Engine | Raw failures | Portable CSS failures | Wrong-branch rival failures | Maximum portable baseline error | Maximum portable height error |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chromium 156.0.8078.80 | 0/192 | 0/192 | 164/192 | 0.01005127px | 0.03871460px |
| Firefox 157.0 | 80/192 | 80/192 | 192/192 | 0.52640198px | 0.03121765px |

Chromium reported `bounded-candidate-received` and exited 0. Firefox reported `candidate-rejected` and exited 2. Before/after identities were stable. Both full runs recorded zero page errors, sensor changes and incorrect CSS branch selections.

Firefox selected the `firefox` branch correctly. Its raw baseline error reached 0.51666260px; portable CSS reached 0.52640198px. Heights and line advances stayed within the threshold, so this rejection concerns baseline placement. The [failure diagnostics](linux-portable-leaf/firefox-failure-diagnostics.json) preserve the original candidate and per-face counts:

| Face | Failing raw cases / 24 |
| --- | ---: |
| Inter 400 normal | 16 |
| Inter 500 italic | 16 |
| Arvo 400 normal | 0 |
| Alegreya Sans 400 normal | 16 |
| Lato 700 normal | 0 |
| Crimson Pro 400 normal | 8 |
| Space Mono 400 italic | 8 |
| Literata 700 italic | 16 |

At physical size 9.1875px and line height 7.35px, the Inter candidate predicts 6.675px and the raw receiver observes 7.175px. Alegreya Sans predicts 6.675px and observes 6.175px. These opposite signs rule out repairing this sample with one constant baseline offset.

## Failed offline rival and source constraint

The authorized follow-up was limited to an offline nearest-rounding rival. A fresh 288-case holdout was conditional on that rival fitting all saved raw rows. The [offline receipt](linux-portable-leaf/firefox-nearest-rival-offline.json) records:

```text
F = round(physicalSize * 60) / 60
M = USE_TYPO_METRICS ? typo : hhea
A = round(M.ascent * F / unitsPerEm)
D = round(M.descent * F / unitsPerEm)
B = (authoredLineHeight + A - D) / 2
```

This rival fails **32/192** retained raw cases, with maximum absolute error **0.51666260px**: Arvo 16 and Lato 16. At size 9.1875px and line height 7.35px, it predicts 7.175px for both faces, while the receiver observes 6.675px for Arvo and 7.675px for Lato. Work stopped at source research under that authorization. The next section records the separately authorized mixed-path experiment; the original 80-case rejection and this 32-case rival failure remain unchanged.

Pinned official Mozilla source motivated the single follow-up. The [source manifest](linux-portable-leaf/source/manifest.json) identifies commit `79cae699787ab5cb701a5a1359d70fccc8f4bad4` dated `2026-11-25T01:22:06Z` and local source hashes. **This source revision has not been matched to the installed Firefox 157 binary.**

In [`gfxFT2FontBase.cpp`](https://github.com/mozilla-firefox/firefox/blob/79cae699787ab5cb701a5a1359d70fccc8f4bad4/gfx/thebes/gfxFT2FontBase.cpp#L299-L386), lines 299–304 initially take maximum ascent/descent from FreeType's `face->size->metrics`. Lines 313–325 derive the design-unit scale from FreeType fixed-point metrics. Lines 369–386 compute typo em metrics, then replace maximum ascent/descent using `NS_round` only when `USE_TYPO_METRICS` is set or the existing ascent and descent are both zero. Otherwise the FreeType values remain. A separate Nimbus exception does not apply to these named faces.

The [official FreeType size-metrics documentation](https://freetype.org/freetype2/docs/reference/ft2-sizing_and_scaling.html#ft_size_metrics) specifies ascender rounded upward and signed descender rounded downward, so the positive descent magnitude rounds upward. That differs from Gecko's explicit nearest-rounded typo override. Arvo and Lato have the typo flag unset in the frozen input; the other six faces have it set. Thus a single rounding rule across all eight faces is not supported by this source path. Exact installed Gecko/FreeType revisions and internal metric values remain unverified; the follow-up tests one explicit model of that path against observable geometry.

## Authorized mixed-path follow-up

Authorization permitted one source-motivated candidate, with a fresh holdout only if it fit all 192 saved raw cases. It retained upward ascent/positive-descent rounding for flag-unset faces and used the nearest-rounded typo override only for faces with `USE_TYPO_METRICS` set. There were no additional variants or adaptive case changes.

The [offline script](linux-portable-leaf/mixed-path/offline.cjs) and [receipt](linux-portable-leaf/mixed-path/offline.json) make its scaling assumptions explicit:

```text
F = round(physicalSize * 60) / 60
C = floor(F * 64 + 0.5)                  # positive 26.6 char size
S = floor(C * 65536 / unitsPerEm + 0.5) # positive 16.16 y_scale
Y = S / (65536 * 64)                   # pixels per design unit
mulFix26_6(m) = floor(m * S / 65536 + 0.5)

if USE_TYPO_METRICS:
    A = round(typoAscent * Y)
    D = round(positiveTypoDescent * Y)
else:
    A = ceil(mulFix26_6(hheaAscent) / 64)
    D = ceil(mulFix26_6(positiveHheaDescent) / 64)

B = (authoredLineHeight + A - D) / 2
```

The 1/60px size quantization is inherited from the original Gecko candidate. The model assumes the scalable faces' adjusted size equals that quantized physical size, with no size adjustment, strike substitution or device-scale rescaling. The cited source's `FindClosestSize` returns the requested size for scalable faces (lines 222–232), and `LockFTFace` rounds it to 26.6 before `FT_Set_Char_Size(..., 0, 0)` (lines 48–61). The model assumes default 72dpi and positive nearest-rounded FreeType `FT_DivFix`/`FT_MulFix` operations as shown above, followed by the documented upward metric rounding. These are declared arithmetic assumptions, not direct observations of the binary's internal scale or proof of its exact implementation.

The candidate fits **192/192** saved raw cases, with maximum error **0.01666260px**. That post-hoc result was only the gate to a new receiving run. The complete [freeze manifest](linux-portable-leaf/mixed-path/freeze-manifest.json), [candidate freeze](linux-portable-leaf/mixed-path/input/firefox-mixed-holdout-freeze.json), payload and runner were written before container launch. The freeze fixes the formulas, assumptions, original eight font hashes, target profile, browser hash, display controls and exact new grid:

- Physical sizes: `[10.0625, 14.3125, 19.4375]`px.
- Authored line-height ratios: `[0.9, 1.23, 1.625]`.
- Explicit line counts: `[1, 2]`.
- Parent translations: `[0, 0.375]`px.

This gives 288 cases per representation and 864 total rows. These sizes remain physical CSS sizes; the fixed target profile is the same `23.125 * 1490 / 2048` profile used by the original experiment. The 0.05px diagnostic threshold, 0.02px sensor bound, CSS feature-query dispatch, baseline markers and display controls were preserved.

| Linux Firefox 157 fresh holdout | Failures | Maximum baseline error | Maximum height error | Maximum line-advance error |
| --- | ---: | ---: | ---: | ---: |
| Raw | 0/288 | 0.01666260px | 0.01624695px | 0.00813110px |
| Portable CSS mixed path | 0/288 | 0.02738953px | 0.03193665px | 0.00813110px |
| Wrong-branch rival | 268/288 | 0.95411377px | 0.01559265px | 0.01020630px |

The [full result](linux-portable-leaf/mixed-path/results/firefox-full-mixed-holdout.json) reports `bounded-candidate-received`, Firefox 157.0 and exit 0. There were zero page errors, sensor changes or incorrect CSS selections. DPR and visual viewport scale were 1, with a 900×700 viewport. The [receiving audit](linux-portable-leaf/mixed-path/receiving-summary.json) verifies stable before/after identities, exact frozen file hashes, unchanged earlier evidence, all eight font hashes and the freeze-before-launch order. The [post-run cleanup audit](linux-portable-leaf/mixed-path/cleanup-audit.json) independently confirms the owned container ID and name are absent and staging was removed.

This was the only new browser run after authorization. No production, dependency, law, font or oracle changes followed the result, and no further receiving is claimed.

## Environment, acquisition and cleanup

The already-present image was `mcr.microsoft.com/playwright:v1.64.1-noble`, pinned to `sha256:2f05f8a734509a7b3f26a912639488ee08f58a7b292d14d62271bcff9038768f`. Actual receiving used Ubuntu 24.04.5 LTS, Linux `7.0.14-linuxkit`, arm64 and Node `v26.13.0`. The repository's existing Playwright **1.62.1** was mounted read-only at `/deps`; the image tag is not the client-library version.

| Executable | SHA-256 |
| --- | --- |
| `/ms-playwright/chromium-1248/chrome-linux-arm64/chrome` | `814ed1914d7193bce033337823f3a05aefff1f3534867bce1740f4f235430c36` |
| `/ms-playwright/firefox-1555/firefox/firefox` | `d075ee9793db4ae00fe5969a04229f830aea76f6d96eeaaddf5ee5b42cad197c` |
| `/usr/bin/node` | `66f4a883c880ef336276e7730c01cbae2b92fb8e6a51f7371f920599cac824b7` |

The initial direct Docker mount from Documents failed with `operation not permitted` before browser acquisition. Its [log](linux-portable-leaf/results/chromium-smoke.log) and [lifecycle receipt](linux-portable-leaf/results/chromium-smoke.lifecycle.json) remain. Authorized input and output were then staged in an owned `/private/tmp/typography-linux-leaf-*` directory. The subsequent one-case Chromium smoke had clean geometry but could not distinguish its rival and retains `rival-not-distinguished`; the full 192-case run supplies Chromium's receiving evidence.

Containers used `--rm`, `--network none`, a read-only root filesystem, one CPU, 1536MB, temporary `/tmp` and `/root`, read-only inputs/dependencies and a new writable output directory. No packages, browsers or fonts were installed or downloaded for receiving. The [cleanup audit](linux-portable-leaf/cleanup-audit.json) confirms every attempted or created owned container name is absent and successful staging directories were removed. Unrelated containers were only listed and were not modified.

All new artifacts are scratch evidence. No production, oracle, dependency, font or study files were changed by this receiving task. The matrix does not establish browser support floors, paint, native controls, full oracle behavior or OS causation. The macOS and Linux browser builds differ, so their differing observations cannot isolate the operating system as the cause.
