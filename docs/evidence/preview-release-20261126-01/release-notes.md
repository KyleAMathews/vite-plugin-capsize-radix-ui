Experimental typography engine and standalone DevTools snapshot for real-app testing.

Install the engine:

```sh
pnpm add https://github.com/KyleAMathews/vite-plugin-capsize-radix-ui/releases/download/typography-next-preview-20261126-01/vite-plugin-capsize-radix-0.3.0-preview.20261126.1.tgz
```

Optional standalone DevTools (React and React DOM peers; Radix is bundled):

```sh
pnpm add -D https://github.com/KyleAMathews/vite-plugin-capsize-radix-ui/releases/download/typography-next-preview-20261126-01/typography-next-devtools-0.3.0-preview.20261126.1.tgz
```

The engine remains under `vite-plugin-capsize-radix/typography`; the package root remains the original Vite plugin. Load the standalone DevTools stylesheet from `typography-next-devtools/styles.css`.

Changes since preview20261124.4 include native font inheritance and physical MUI `sx` sizing repairs; native control source and inline-code sizing across MUI sizes and Radix defaults, responsive props and merged Heading/Text roles; shadcn utility precedence matching pinned Tailwind; and reviewed reductions in repeated normalization/code CSS. The appearance formula and 63 frozen human-study files are unchanged.

Native size checks compare absolute source and code dimensions with independently calibrated native size ownership. Code being 92% of source lowercase height alone would miss a bug where both shrink. Oracles enforce rendered/public behavior; selector, variable and serialization choices stay implementation freedoms.

Final verification passes 296 native sizing/layout checks, 271 rendered lifecycle checks, 35 package checks, types/lint and engine/standalone DevTools/demo builds. Installed ESM/CJS, strict declarations, four SSR adapters and font helpers pass independent package review. The standalone package also passes 27 installed live-control checks. The three-snapshot fixture emits 1,039,374 raw bytes for Radix, 117,066 for Base UI, 313,260 for shadcn, and 2,131,186 for MUI core plus native SSR; detailed compression figures and source identities are in the audit. The original 50× raw CSS goals remain unmet. The native correctness repair adds CSS compared with the preceding partially implemented control handling; it is not presented as a size-only optimization.

Known limits remain: the declared CSS compatibility floor is RED (23 fixtures / 1,566 declaration findings), broader Firefox/Safari/Windows/fallback/native-input and caret coverage is incomplete, bare-list and generic mixed-code DIV composition have open cases, and selected mutation evidence has explicit unexecuted/framework-open entries. This is an opt-in experimental preview, not stable browser certification. The native Em/Quote 1.25 leading policy remains open; no new choice was silently adopted. Detailed work/decision logs remain local and are summarized separately.

This is an uncommitted working-tree snapshot based on `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`. The release tag identifies that repository base. Install the attached tarballs; GitHub's automatically generated source archives do not contain the working-tree distribution. `SNAPSHOT.json` and the attached audit/checksums identify the actual tested bytes. No source commit or push was made.
