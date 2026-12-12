# Prepared-font platform receiving — November 28–29, 2026

The existing core text-style helper rendered exact original and experimentally
prepared Inter, Josefin Sans and Source Serif 4 static 400 normal assets. Each
browser passed 48/48 envelope, line-height and same-font raw-control cases.
Eight fitting paint comparisons per browser retained their ink without changing
the compared geometry. Four other paint samples did not fit their requested
profile and are not counted as protected paint evidence.

| Host | Browser | Geometry and raw controls | Fitting paint losses |
| --- | --- | --- | --- |
| macOS arm64 | Chromium 151.0.7922.34 | 48/48 | 0/8 |
| macOS arm64 | WebKit 26.5 | 48/48 | 0/8 |
| macOS arm64 | installed Firefox 161.0 | 48/48 | 0/8 |
| Linux arm64 container | Chromium 156.0.8078.80 | 48/48 | 0/8 |
| Linux arm64 container | Firefox 157.0 | 48/48 | 0/8 |

The tested helper bundle SHA-256 is
`912ffacb75cb9d69b7a1342edeb37566bd7b120310f4562e0a0cc381c3b7700a`.
`tested-input-sha256.json` identifies the exact six original/prepared resources,
driver files and input measurements. Each successful results file records browser
identity, capabilities, individual observations, errors and its summary.

Linux ran in the existing offline Docker image
`sha256:2f05f8a734509a7b3f26a912639488ee08f58a7b292d14d62271bcff9038768f`
with networking disabled, read-only staged inputs and disposable containers.
The work did not install browsers or start a remote VM.

## Probe correction and limits

The first Linux Firefox paint comparison used `overflow:hidden`, which changed
the text geometry. Its large pixel differences are an invalid comparison, not a
production clipping finding. `linux-firefox-invalid-comparison.json` preserves
that attempt. The successful Firefox rerun used the established oracle's
`overflow:clip` operation, checked unchanged geometry and found no lost ink in
the eight fitting comparisons. Other saved browser runs used `overflow:hidden`
and retained unchanged geometry. These are not identical cross-OS paint protocols
or comparisons of pixels between operating systems.

Ideal floating-point glyph advances differ from browser layout by up to about
0.064px; independently sized raw same-font controls agree. This does not establish
a browser font-size scaling defect.

This is a bounded receiving experiment, not an expanded oracle or a stable-browser
certificate. It does not cover native input editing/carets, all faces or scripts,
font-loading transitions, Windows, actual Safari, older supported browser floors,
or the full application. Font preparation remains experimental and was not
adopted by this experiment. Source preparation repairs must preserve these final
resource hashes or trigger fresh receiving for changed artifacts.

Original drivers and results remain in this chat's
`work/night-20261128/platform-lab`. The included drivers require the exact helper
bundle and fonts named in the input manifest; this compact record does not embed
those runtime dependencies or claim to be a standalone runner.
