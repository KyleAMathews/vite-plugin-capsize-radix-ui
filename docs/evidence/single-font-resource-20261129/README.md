# One physical font resource per face — November 29, 2026

Text, managed blocks and native text inputs now share one final protected font
file for each supplied weight/style. Block aliases apply CSS metric descriptors
to the same URL. Input binding selects the primary family and adds no registration.
The demo and setup documentation no longer require separate block/input binaries.

Authority: Kyle Mathews (GitHub KyleAMathews), November 29: “we can't load multiple
copies of fonts.” [Design and law delta](DESIGN.md) records the superseded binary
representation checks. Existing source identity, preserved outlines/advances/
shaping/legal metadata, appearance sizing, authored leading, profiles, spacing,
control frames and native-input protection remain the behavioral boundaries.

The compiler supports two explicit strategies. `experimental-upm-v1` adjusts UPM;
`css-normalization-v1` keeps UPM and uses CSS sizing. Each deployed face chooses
one. The demo intentionally builds both alternative banks to compare them:
39 families / 76 faces per mode, 151 distinct files across both banks because
Inter400 is identical. An active mode uses one resource per face, shared by public
font names, private aliases, blocks and editors. Switching comparison modes can
fetch the alternative bank; production apps deploy one strategy. CSS sizing in
this comparison uses supplied protected assets, unlike unmodified hosted-font
CSS-only usage.

## Implementation and maintained oracles

- Preparation incorporates existing input protection into the sole final WOFF2.
  Block preparation returns that resource with a CSS metrics view. Final hashes,
  measurements and source provenance describe the actual returned file.
- Prepared-family metadata automatically carries its input binding through
  contexts, responsive snapshots, inspection and MCP transport. An explicit input
  override cannot add a resource, registration or alias to a prepared family.
- Asset descriptor values retain the existing public **percentage** units;
  `binding.block.faces[].metrics` uses em ratios. Normal `compileFontSource`
  serialization receives the output without a special unit conversion.
- The demo uses only active-mode public names, fresh linked stylesheets for
  comparison changes, and the shared portable packet for its custom headless text
  roles. Both Base UI and shadcn now receive actual body/heading endpoint checks.

The one-resource oracle covers 24 build histories: three fonts, singleton or four
real normal/italic400/700 slots, forward/reverse order and both strategies. It
independently hashes bytes, reads actual UPM, and checks context/width reuse.
Shared-input histories include automatic and explicit overrides, missing and
contradictory evidence, face provenance and parse→inspect→preview transport.
Browser receivers retain the existing independent geometry/appearance model,
real native providers and a cold HTTP request/body receiver.

## Evidence

| Boundary | Result |
| --- | --- |
| Current resource/input/unit oracles | 55/55 |
| Portable layout, context and cold requests | 66/66 each: Chrome125, Firefox153, WebKit26.5 |
| Actual demo, all four hosts, CSS→asset→CSS | 36/36 each engine; 12 real histories per engine |
| Independent rebuilt-demo cold receiving | 16/16 across both modes, Josefin Sans/Work Sans, four hosts |
| Final changed artifact/unit receiver | 15/15 |
| Neighboring artifact/schema/codec/identity campaign | 1323/1323 after the final correction |
| Built CJS/ESM × both strategies, source sharing + ordinary descriptor serializer + SSR | 4/4 |
| Final TypeScript, targeted lint, package/standalone DevTools/demo builds | Passed |

Reports are retained in [reports/](reports/). [Source identities](source-sha256.json)
bind this dirty working tree to base commit `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`.
The [raw capsule](source-and-receipts.tar.gz) retains source copies, independent probes/reviews, fault definitions
and browser receipts. Each of the 36 App receipts is losslessly factored against
its identical build record; `receipts/index.json` retains original byte hashes.
Reconstruct each receipt's `build` value and serialize with `JSON.stringify(x,null,2)`
to recover its exact original bytes.

The final descriptor-unit correction leaves all five generated font CSS/metadata
assets byte-identical; [preservation hashes](reports/percent-fix-emission-preservation.json)
connect the full actual-App receiving to the corrected producer. Final browser
layout/request receivers also consume the corrected public percentage values.

The original multi-resource implementation fails the new resource law; the
explicit-input bypass has retained RED witnesses. The unit correction produces
24 enumerated failures on the unchanged producer, plus two calibration clean-run
consequences. Four isolated authored source faults reject through registered laws:
wrong sizing strategy, an input alias bypass, a forked block resource and ratio
values in percentage descriptors. They are not ordinary test failures or setup
crashes counted as kills. A small automatic block-helper sample finds three
kills and one uninfected guard gap; this is not a full automatic audit.

[Independent closing review](closing-review.md) accounts for all five concrete
findings and the applicable oracle checklist requirements. Initial stale-public-name
selection, explicit input override, real headless endpoints, comparison readiness
and public descriptor units were all corrected. The earlier typography sizing
studies and their coefficients remain unchanged.

## Limits and retained failures

- This is bounded static Latin/font/browser receiving, not universal pixel,
  native editing/caret, fallback lifecycle, repertoire, OS or browser-floor
  certification. Prior independent protected-input paint comparisons remain
  bounded to their recorded six faces and 48 cases per engine.
- Firefox126's separate `@scope` boundary remains open. The CSS enhancement query
  uses received Chromium/Gecko capability proxies; it is not a direct descriptor
  support test. Modern WebKit uses native trim; no descriptor-support claim is made.
- Sampled `typography/block-font-asset.ts:M25` (`ascent <= 0` → `< 0`) is still an
  internal invariant-boundary coverage gap. Valid prepared-family histories cannot
  manufacture zero ascent; no arbitrary malformed-binary guarantee was invented
  to call the gap closed. The 11 earlier metadata gaps also remain open.
- The selected authored `oracle-gaps` run exhausted the default4GB Node heap before
  its baseline. Its crash is retained, not scored. Separate isolated Vite source
  projections receive the four semantic faults without changing canonical source.
- Earlier failed runs distinguish sandbox listen/launch denial, concurrent raw
  WOFF2 decoder misuse in instrumentation, a premature WebKit checkpoint and older
  Chrome CDP response-body eviction. The receiver now waits for actual App readiness
  and joins response reads before each stylesheet handoff. Original mode-load
  timeouts are research evidence, not registered semantic mutation kills.
- The skill validator could not import PyYAML; attempted installation also failed
  through the configured network proxy. Existing frontmatter parses with the
  repository YAML parser and linked setup instructions were checked directly.

The package, standalone DevTools and live demo were rebuilt locally. No publication
or commit is part of this slice. Prior [portable-block evidence](../portable-block-20261129/README.md)
remains an unchanged historical record of the superseded multi-binary design.
