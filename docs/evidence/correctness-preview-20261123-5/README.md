# Correctness preview .5 —2026-11-23

Published immutable release: https://github.com/KyleAMathews/vite-plugin-capsize-radix-ui/releases/tag/typography-next-preview-20261123-05

Root dependency versions and source commit are unchanged. The release tag identifies basef9d823ee20b15b9e2d5b7c2e3392a8d5c252f856; each package SNAPSHOT.json identifies actual uncommitted source/build hashes. No source changes were committed or pushed. Both public anonymous downloads match the locally tested SHA256 values.

Final build passed. Clean offline pnpm installs of the exact tarballs pass:8ESM/CJS core subpaths,4adapter factories, body-size rhythm and no React installation; standalone ESM/CJS React19.2SSR with no engine/Radix installed. These packaging checks complement the reference-placement/headless/MUI evidence; they do not certify all native paint or browser compatibility.

Installation infrastructure: configured npm proxy returned403; public registry first failed certificate validation, then returned503after system certificate trust was enabled. TLS verification was never disabled. Final consumer checks used existing pnpm package caches without dependency/version downgrades or repository overrides. These were npm/proxy failures, not a pnpm dependency-version403recovery. Old failed attempts remain task-local and are not passing-install evidence.

No binary font protection is included. Current derived-asset prototype and incomplete native paint/composition/browser-support coverage remain explicit in the release notes.
