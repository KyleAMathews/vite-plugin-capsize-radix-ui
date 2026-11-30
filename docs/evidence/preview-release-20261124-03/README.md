# Experimental preview 20261124.3

Published: https://github.com/KyleAMathews/vite-plugin-capsize-radix-ui/releases/tag/typography-next-preview-20261124-03

The engine, standalone DevTools, audit archive, checksums and preview notes all
match their tested bytes through anonymous public downloads. Both independent
archive reviews passed after fixing manifest newline hashing and removing
macOS metadata sidecars from the audit. The prior .2 archives were checked and
retain valid manifest hashes.

Fresh frozen-lockfile offline consumers verify eight ESM/CJS engine entries,
four adapter factories, exact static measurements/prepared families/contexts,
and React 18 ESM/CJS standalone SSR without a separate engine or Radix install.
Main has 86 distribution files; standalone has 10; the audit has 95 intended
evidence files. Every recorded package/build/source hash and installed byte
matches the reviewed snapshot. No source commit or push was made; the tag
identifies the existing repository base and the tarballs are the distribution.

The Base UI repair's 424 targeted checks and limits are described in
../headless-input-20261124/README.md. Firefox caret appearance, shadcn decorated
input protection, full cross-OS/script coverage and automatic browser mutation
transport remain open. Stable CSS compatibility is still RED: 23 stylesheets,
1078 findings, under the already authorized experimental release exception.
