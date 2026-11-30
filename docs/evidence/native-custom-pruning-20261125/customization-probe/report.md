# Actual MUI SSR customization diagnostics

The candidate produced **zero observed before/candidate differences** in this bounded probe: 240 complete-run text observations, 128 frame records and 32 measured line distances across marked and unwrapped native consumption. Each scene retained its original server-rendered nodes and stylesheet nodes through **599 → 600 → 900 → 599**. The final 599 observations exactly reproduced the initial samples and frames.

These are **direct diagnostics**, not registered oracle passes, kills, or a full pruning proof. Two existing scope-dependent behaviors remain visible: marked semantic CSS overrides the authored sx 11px rule, and unwrapped native code uses Courier. Both behaviors are identical before and after the candidate.

## Frozen projection and actual rendering

`probe.mjs` uses esbuild with an explicit virtual replacement for only `src/typography/mui-role-invariants.ts`. Both arms use frozen source text, actual `Typography`, `createMuiThemeOptions`, React server rendering, MUI `createTheme`/`ThemeProvider`, and a fresh Emotion cache. Canonical files and dependencies were not edited. The canonical pruner hash was unchanged after receiving. Physical source-dependency hashes agree between the two builds.

- BEFORE pruner SHA256: `f9c5cf44279a1fba66cd27fbba2d4465753528202cff31c3bc122cae690808ed`.
- CANDIDATE pruner SHA256: `35d3e972511251dcf9bc3d5327743664305aab0e51f4b82e3d42371e8b1bcfff`.
- Returned `packet.css`: **225,130 bytes**, SHA256 `273ed1b12bc761b27c0168ee6d02826e0cca6fc0d0613c7e60a8476ca47ec86e`, identical across all four scenes and verified again from mounted browser text.
- Actual native SSR CSS: **430,436 → 375,511 bytes**, a 54,925-byte reduction in this specimen. This is not the repository's fixed benchmark total.

Style text extracted from the actual SSR output is mounted after the actual returned packet CSS, preserving native style order. Each scene is mounted once. The browser performs only viewport resizes and observations afterward; no hydration, rerender, per-width theme creation, or CSS replacement supplies the responsive changes.

The first scene already used the recommended **packet-before-Emotion** order. `stylesheet-order.json` records the exact 12-sheet order, owner attributes, byte lengths and hashes from each frozen mounted HTML document: index 0 is the fixture reset, index 1 is `packet-css`, and indices 2–11 are the ten native Emotion SSR units in their original order. Every document hash matches the received document receipt. The marked sx mismatch therefore persists with packet-before-Emotion ordering; it is not a late-packet artifact. No alternate late-packet scene is substituted for the original witness.

The marked scene wraps the native specimens in the returned `packet.rootProps`. The unwrapped scene reproduces the original carrier fixture's arrangement: an empty marked root plus native specimens outside it. Actual packet CSS is mounted in both cases. The exact authored customization remains:

```tsx
sx={{'& :is(em,i,.rt-Em)':{fontSize:'11px'}}}
```

The PaginationItem custom root still destructures and forwards **only `className`, `children`, and `ref`**. It inserts the original strong/em `Agypqj` witness before its children. A probe data prop is passed to the component to observe the existing drop behavior. At every checkpoint the resulting native root has **only a class attribute**; no arbitrary or private data-prop forwarding was added.

The original carrier's raw strong/em witness and the next-research strong/em/code witness are both retained inside the sx Typography. The original Button caller class and InputBase adornment/code controls are also present. Added body1/h1 samples make plain, italic, strong/italic and code source changes observable. Only the added samples author a controlled shaping context: normal tracking/word spacing/stretch/features/variations/ligatures/kerning, no text transform, and disabled optical sizing. The original sx and PaginationItem witnesses retain their native shaping.

## Responsive source and independent observations

The recipe is authored once. Its 600 patch changes base size, source families and weights; its 900 patch retains the 600 families/base while changing weights and ratio:

| Width | Base / ratio | Body source | h1 source | Body / h1 reference size |
| --- | --- | --- | --- | --- |
| 599 | 16 / 2 | Josefin Sans 400 | Literata 700 | 16 / 32 |
| 600 | 18 / 2 | Literata 700 | Josefin Sans 400 | 18 / 36 |
| 900 | 18 / 1.5 | Literata 400 | Josefin Sans 700 | 18 / 27 |
| 599 return | 16 / 2 | Josefin Sans 400 | Literata 700 | 16 / 32 |

All observed viewport/client widths and media-query booleans match the requested thresholds. Actual source family/weight/style and the complete shaping context are retained per sample. Browser CDP selected-font receipts identify the actual postscript face, including custom-font status and glyph count, and associate it with the exact hashed input resource. All 12 loaded Josefin Sans/Literata/Source Code Pro 400/700 normal/italic resources agree with trusted anchor SHA256 values in Node and browser SubtleCrypto. Their retained metadata has no variation axes.

Expected glyph widths come from authored role sizes and independently parsed face metrics/advances. They never use computed font-size. The direct-power apparent-size model supplies physical source em; source lowercase height and the authored 0.92 code substitution factor supply code em. Whole-run `Agypqj` advances come from the exact trusted font inputs. The original native specimens' recorded tracking is normal, so no inferred tracking correction is needed. The raw sx expectation uses the authored physical **11px** directly, with the exact selected source-face advance.

For marked controlled samples, all source metadata and selected font resources match the independent inputs. The maximum absolute ideal advance residual is **0.0250393542px**. This is a recorded Chrome residual, not a newly adopted tolerance or pass criterion. For unwrapped controlled non-code samples the maximum residual is also **0.0250393542px**; computed strong weight can diverge as described below.

Two added actual two-line body1/h1 specimens provide Range-top differences, with independent expected distance `role reference size × authored leading`. Both modes and both versions measure the same values:

| Width | Body observed / expected | h1 observed / expected |
| --- | --- | --- |
| 599 | 23.203125 / 23.2 | 35.203125 / 35.2 |
| 600 | 26.09375 / 26.1 | 39.59375 / 39.6 |
| 900 | 26.09375 / 26.1 | 29.703125 / 29.7 |
| 599 return | 23.203125 / 23.2 | 35.203125 / 35.2 |

Maximum absolute line residual is **0.00625px**. Native PaginationItem/Button/InputBase frames, exterior Typography frames, complete-run Range rectangles, source/shaping metadata and selected-font receipts are exactly equal between before and candidate. The PaginationItem native frame remains 32px tall at every checkpoint. Other frame changes across width are retained in `results.json` and exactly reverse at the return checkpoint.

## Original customization witnesses

### Raw sx 11px

| Mode | Width | Actual em size | Actual run advance | Independent raw 11px advance |
| --- | --- | --- | --- | --- |
| Unwrapped | 599 | 11px | 37.21875 | 37.213 |
| Unwrapped | 600 | 11px | 38.40625 | 38.401 |
| Unwrapped | 900 | 11px | 38.40625 | 38.401 |
| Unwrapped | 599 return | 11px | 37.21875 | 37.213 |
| Marked | 599 | 17.8648px | 60.421875 | 37.213 |
| Marked | 600 | 16.8935px | 58.96875 | 38.401 |
| Marked | 900 | 16.8935px | 58.96875 | 38.401 |
| Marked | 599 return | 17.8648px | 60.421875 | 37.213 |

Every row is identical before/candidate. The unwrapped witness preserves the authored 11px behavior from the original research. The marked scene does **not** satisfy that raw override: actual mounted semantic-scope CSS wins in both arms. This existing marked behavior cannot be described as a successful authored-11px result. No selector/order guarantee or production fix is inferred from this diagnostic.

### Class-only PaginationItem root

Both modes and both versions give the same actual emphasis advance:

| Width | Observed advance | Independent body2/700-italic advance | Residual |
| --- | --- | --- | --- |
| 599 | 50.828125 | 50.8208615155 | +0.0072634845 |
| 600 | 49.578125 | 49.5921354780 | −0.0140104780 |
| 900 | 53.28125 | 53.2902176396 | −0.0089676396 |
| 599 return | 50.828125 | 50.8208615155 | +0.0072634845 |

These expectations use authored body2 reference size `base × ratio^(−1/4)` and the exact source metrics. The actual selected font resource agrees at every checkpoint. The observed root still drops its incoming data prop. This directly exercises the original customization without repairing it into an all-props-forwarding component.

### Existing unwrapped scope limits

Unwrapped code targets select platform **Courier** (including its bold/oblique faces), rather than the loaded Source Code Pro inputs. The semantic code rules belong to the absent ancestor scope; mounting packet CSS elsewhere does not supply that ancestor. The managed-code numeric prediction is recorded with `managedCodePremise:false`, and its large residual, up to 34.5257033686px, is not an applicable exact-font agreement claim. Original unwrapped code controls remain in the paired comparison and are identical before/candidate.

Unwrapped native strong can compute **900** when its surrounding native source is 700, through the browser's relative bold behavior. This appears in the h1 strong witnesses at 599/900 and body/sx/PaginationItem strong witnesses at 600. Actual selected custom font receipts still identify the provided 700 face. The marked scope computes the intended 700 face metadata throughout. Computed metadata mismatches are preserved in `summary.json`; equal geometry does not erase them.

## Errors, limits and retained evidence

The completed receiving run has no build, public constructor/factory/native-host, acquisition, font transport, sensing, page or cleanup errors. An initial sandbox attempt could not launch Chrome and produced four acquisition failures (`SIGABRT`/`EPERM`), before any browser measurements. Those failures remain separately in `sandbox-acquisition-errors.json` and `.log`. They are not semantic rejections. The same bounded probe completed with approved headless Chrome execution outside that launch restriction.

The first successful run, before selected-font and two-line observations were added, remains in `initial-success-results.json` and `.log`. The final evidence is `results.json`, `run.log`, and `summary.json`. Engine: macOS headless Chrome 158, with the exact UA/runtime/package versions in the receipts. No cross-engine, arbitrary font/role/weight, arbitrary custom-root, portal, container-axis, unsupported shaping, or full fixed-benchmark claim is made.

Retained files:

- `probe.mjs`, `summarize.mjs`: reproducible bounded render/receive and report-summary scripts.
- `before-pruner.ts`, `candidate-pruner.ts`: exact virtual source snapshots.
- `before-build.json`, `candidate-build.json`: bundle/projection and physical source dependency hashes.
- `before-font-inputs.json`, `candidate-font-inputs.json`: trusted metrics, complete-run advances, resource hashes and face metadata.
- `input-identities.json`: original witness hashes, runtime/packages, current canonical-pruner hash and artifact identities.
- `stylesheet-order.json`: exact packet/native style order and text identities in the frozen documents received by the browser.
- `*-marked.html`, `*-unwrapped.html`, `*-packet.css`, `*-native.css`: actual mounted document and CSS assets, with SHA256 receipts in the results.
- `results.json`: full selected-font, source/shaping, Range/frame, measured line, viewport, retained-node, raw11px and error evidence.
- `summary.json`: compact comparison and all independently visible baseline mismatches.

Run from the workspace with `node work/implementation-20261125/native-custom-pruning/customization-probe/probe.mjs`, followed by `node work/implementation-20261125/native-custom-pruning/customization-probe/summarize.mjs`. Chrome must be permitted to launch. No installation is required.
