# Prepared font binding and demo comparison — November 29, 2026

Authored font names now bind to optional prepared sources internally. Constructor,
context, responsive reconstruction, adapters, DevTools and MCP use final source
measurements once. Missing/conflicting evidence stays unverified. The actual demo
has CSS and Prepared fonts choices under Font normalization; settings stay fixed.

## Delivered and received

- Canonical metadata/output/provenance: **248/248** checks.
- Selected metadata source faults: **14/14** rejected; selected scope only.
- Static-family neighbors: **80/80**; inspection/MCP neighbors: **528/528**.
- Actual two-stage App build/cleanup fidelity: **245/245**.
- Actual App receiving: **35/35 each** in Chrome, WebKit and installed Firefox.
  Each crosses Inter/Josefin Sans/Work Sans with Radix/MUI/Base UI/shadcn,
  visiting CSS → prepared → CSS. Receipts bind CSSOM registrations to response
  bytes and independently parsed physical sizes. Unmeasured500labels remain
  diagnostic; native-editor baseline/paint are not established by these checks.
- Canonical package, standalone DevTools, demo and MCP builds, relevant types,
  lint/format, packed ESM/CJS/SSR and strict consumer types pass. Packed consumer
  reused installed dependencies, so this is not a fresh installation receipt.
- Built MCP stdio preserves authored labels and transports39prepared groups.
- Demo rebuilt with **39/39** prepared families and protected input groups.

Binding and App reviews are retained beside their corrections. One instrumented
App mutation baseline stalled beyond450seconds and was stopped. It provides
**no browser mutant kills**; the completed14metadata fault rejections above are
a separate run. Broader automatic mutation coverage is unfinished.

## Loading experiment

[Fallback report](fallback/README.md), frozen inputs, script, summary, independent
mechanical checks and compressed receipts are retained. Exact-source paint
controls distinguish actual held fallback from final primary in Chrome158.
Prepared Josefin/Work Sans appearance-score error drops to about0.03%, while
wrap changes can still move neighbors by one or two lines. Every404keeps its
fallback without movement. This is bounded research, with no new movement
threshold, ranking API or zero-reflow guarantee. The App waits for fonts and
therefore was not used as fallback-transition evidence.

## Still open

Older Firefox153 lacks native trimming. Separate legacy experiments pass plain
prepared blocks but fail mixed/larger inline sources. Scope/property/unit
portability, broader shared layout/control receiving, actual Windows and other
fallback/cache/native-input transitions remain unfinished. Neither this record
nor modern App receiving certifies the full Browserslist window or an OS.

No new release was published. The prepared comparison is available in the local
rebuilt demo at http://127.0.0.1:4175/demo/?normalization=asset .
