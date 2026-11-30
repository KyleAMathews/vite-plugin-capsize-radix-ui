# Typography update — November 26

Published experimental **0.3.0-preview.20261126.1** and stopped this work batch as requested. [Release and installation guide](https://github.com/KyleAMathews/vite-plugin-capsize-radix-ui/releases/tag/typography-next-preview-20261126-01). All five public assets download without authentication and match local bytes and checksums.

## Install

Engine:

```sh
pnpm add https://github.com/KyleAMathews/vite-plugin-capsize-radix-ui/releases/download/typography-next-preview-20261126-01/vite-plugin-capsize-radix-0.3.0-preview.20261126.1.tgz
```

Optional standalone DevTools:

```sh
pnpm add -D https://github.com/KyleAMathews/vite-plugin-capsize-radix-ui/releases/download/typography-next-preview-20261126-01/typography-next-devtools-0.3.0-preview.20261126.1.tgz
```

Engine imports remain under `vite-plugin-capsize-radix/typography`. DevTools requires React/React DOM; Radix is bundled. Load `typography-next-devtools/styles.css`.

## What changed

- Repaired MUI native sizing, font inheritance, inline-code sizing and physical `sx` overrides.
- Repaired Radix native size ownership across defaults, responsive props and combined Heading/Text/control roles. Tests check absolute source size separately from the inline-code ratio, so shrinking both cannot produce a false pass.
- Responsive Heading/Text now retain configured line height and exterior protection as native sizes change. Inline Text remains inline.
- Corrected shadcn competing utility precedence against pinned Tailwind output.
- Shared repeated normalization and code expressions where behavioral checks establish preservation.
- Replaced structural serialization gates with a maintained behavioral oracle overlay. Oracles constrain rendered/public guarantees; private CSS variables, selectors and factoring remain implementation choices.

Each implementation slice received independent review. All 63 frozen human-study files and the apparent-size formula remain unchanged.

## Verification

The final production source passed **296 native sizing/layout**, **271 rendered lifecycle** and **35 package checks**, plus types, targeted lint, engine/standalone DevTools builds and demo types/build. Independent clean-install reviews passed ESM/CJS imports, strict declarations, four server-rendered adapters and font-source helpers. The identical standalone DevTools runtime also passed 27 installed live-control checks.

The audit archive contains selected source, evidence, provenance and verification scripts. Its 1,065 files and all 42 production source identities were checked. It excludes fonts, dependencies, participant results and local feedback/review ledgers; it is not a self-contained offline test environment.

This release is a dirty-working-tree snapshot based on `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`. Install attached tarballs: GitHub's automatic source archive contains the older base. No source commit or push was made.

## CSS size and unfinished work

The **50× reduction goal remains unmet**. Correctness repairs increased some output, especially Radix, compared with its earlier incomplete handling. Final fixed three-snapshot totals:

| Adapter | Raw bytes | Gzip bytes |
| --- | ---: | ---: |
| Radix | 1,039,374 | 69,854 |
| Base UI | 117,066 | 9,506 |
| shadcn | 313,260 | 20,792 |
| MUI core plus native SSR | 2,131,186 | 90,372 |

CSS analysis identified repeated output; minification alone cannot meet the target. The compatibility lint remains **RED: 23 fixtures / 1,566 declaration findings**. Unsupported feature groups are unchanged; repeated declarations increased the count. Full Firefox/Safari/Windows, fallback, native-input clipping and caret coverage remain incomplete. Firefox's actual App still encounters the existing text-box support guard. Bare-list composition and generic mixed-code DIV cases remain open.

Some earlier broad experimental failures remain historical or partly unverified. A marker-induced mixed-run line-height claim was withdrawn after instrumentation review; it is not a confirmed production defect. Passing maintained checks are not represented as universal browser certification.

## Deferred decisions and external help

These remain logged, without reopening approval requests during your trip:

- **Native inline leading (HELP-009):** Radix Em/Quote use `1.25`. Should that track normalized reference size or literal physical font size? Recommendation: reference size, preserving the component's intended relationship across fonts. Not implemented.
- **Portable geometry (HELP-002):** investigate an optional text/prose renderer alongside CSS output, or continue CSS-only research. No wrapper API was adopted.
- **Platform access (HELP-001/005):** a working actual-Safari automation route and a Windows/Edge host are still needed for broader receiving. Prepared runners do not constitute platform execution.
- **Idle programmatic fonts (HELP-003):** explicit synchronization after already-loaded FontFace registration versus automatic idle discovery. Ordinary CSS loading remains automatic.
- **Observer bounds (HELP-006):** define useful progress/work limits per external change versus promises about exact native callback batches. Recommendation: observable settlement/work guarantees, retaining raw callback diagnostics.
- **MUI delivery (HELP-007):** preserve standalone returned theme options, or require mounting the shared stylesheet for further factoring. Existing options-only behavior remains preserved.
- **Unmeasured relative code (HELP-008):** complete the existing guarantee's oracle-domain review; missing font evidence remains visible as unverified.

Technical follow-ups such as marker-free mixed-font line-height verification and additional Code/Kbd native-role receiving are tracked separately; they are not automatically product decisions.

Full [decision log](/Users/kyle.mathews/programs/typography-next/docs/decisions-needed.md), [TODOs](/Users/kyle.mathews/programs/typography-next/TODO.md), and [queue](/Users/kyle.mathews/programs/typography-next/docs/implementation-queue-20261124.md).

Release receipts: [validation](/Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/release-20261126-01/final-release-validation.json), [public-download verification](/Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/release-20261126-01/public-download-verification.json), [checksums](/Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/release-20261126-01/release/SHA256SUMS).
