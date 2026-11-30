# Standalone DevTools .4 release-candidate review

November24,2026. Independent package receiving review of
`typography-next-devtools@0.3.0-preview.20261124.4`, using the freshly installed
`release/consumer-devtools/node_modules/typography-next-devtools` artifact.
This review did not modify production or publish any artifact.

**Verdict:** no blocker found in this bounded standalone packaging/Chrome event
review. Runtime imports, declaration imports, installed events and shipped CSS
containment pass. Release metadata may still be refreshed for harness-only
changes; hashes below bind the runtime/style/type bytes actually reviewed.

## Dependency and declaration closure

The fresh consumer declares only the panel, React18.3.1 and React DOM18.3.1.
`require.resolve('@radix-ui/themes')` and
`require.resolve('vite-plugin-capsize-radix')` both fail in that consumer.
The panel manifest lists only React/React DOM peers, with no runtime dependency
or engine/Radix peer.

Both installed ESM/CJS bundles have exactly these external imports:
`react`, `react-dom`, `react/jsx-runtime`. Both declaration forms import only
`react` and `react/jsx-runtime`. `TypographySettings` contains optional
`paragraphSeparation`/`responsive` with their structural quantity, breakpoint
and scalar-option types bundled locally. Neither declarations nor the checked
compiler graph import the engine, Radix, MUI or Base UI.

An isolated ESM/CJS TypeScript NodeNext consumer compiles with strict checks and
`skipLibCheck:false`, authoring a fixed-pixel paragraph indent and a named
container responsive recipe and constructing the real panel props. It contains
the exact copied installed package bytes plus React/DOM runtime peers and
ordinary React declaration peers. No engine/Radix package is present. The first
type-probe attempt left the panel declaration behind a symlink into a different
consumer without React declaration peers, so TypeScript could not resolve
those off-tree peers. That was a fixture setup failure, retained in the work
history; the isolated app-shaped layout fixes its premise and reports zero
diagnostics. No package implementation or declaration change was needed.

Evidence: `review-devtools-closure.{cjs,json,log}`. Installed runtime,
declarations, stylesheet, notices and license are byte-identical to the staged
release candidate. Runtime/type/style SHA256 values and the then-current
archive hash are in `review-devtools-package-hashes.json`.

## Real installed controls

The canonical recipe event oracle ran with `ORACLE_DEVTOOLS_ENTRY` pointing to
the installed `dist/index.mjs`: **27/27 pass**. It reuses the same independent
law/model/check and tests body/fixed-pixel indents, viewport/named-container
recipes, breakpoint edits, preset preservation and Reset. The fixture's source
Typography instance is only the host's theme provider; the panel import itself
is resolved to the installed standalone entry. Evidence:
`review-devtools-installed-events.log`.

A second independent receiving fixture imports the installed standalone panel
and actual React peers with **no host engine import at all**, and loads the
installed `dist/styles.css`. It successfully edits indent1.75, chooses a named
container `article`, changes the first breakpoint body size to18px and adds a
second breakpoint. No page errors occur. This verifies the panel's own bundled
model can support the new numeric controls without asking an app to install
the engine.

## Shipped CSS and menus

A PostCSS walk finds no selector rule outside a `@scope` or keyframe block.
Global keyframes use the DevTools namespace; font-face aliases, when present,
use `Typography Devtools` family names. The actual Radix portal menu has its
`typography-devtools-theme` scope, is visible with positive width/height, and
receives the shipped panel/vendor styling.

Before/after computed-style and box observations on unrelated app heading,
button, native input and a coincidentally named `control-field` element remain
exactly unchanged after loading the stylesheet, mounting the panel, opening its
portal and editing recipes. The new panel controls work with the actual
installed stylesheet, rather than only the source panel CSS used by the generic
callback receiver.

Evidence: `review-installed-fixture.tsx`, `review-installed-css.{cjs,json,log}`.
This is ordinary Chrome receiving with the documented experimental CSS
`@scope` requirement; it does not certify old browsers, every host stylesheet,
forced colors, every portal placement or broad assistive-technology behavior.

## Notices and limits

The package contains `LICENSE` and `dist/THIRD_PARTY_NOTICES.txt`, with17 bundled
package notice sections, including Radix Themes/colors, Floating UI and Capsize
metrics. Installed and staged notice/license bytes match. React remains an app
peer. This verifies retention, not a separate legal assessment of every notice.

Existing ESM/CJS React18 SSR consumer checks are retained separately by the main
release process. This review covers the installed candidate runtime and type
surface; final archive checksums/source snapshots and anonymous public download
identity must be re-bound by publication if metadata changes. No claim of full
automatic mutation coverage or cross-OS/browser certification is made here.
