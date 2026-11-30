# Reusable devtools evidence —2026-11-23

The demo now uses the optional controlled React/Radix panel in src/devtools.
Its host retains config compilation, font/reference loading, integration CSS,
diagnostics and exports. No sizing formula, font study or measurement assets changed.

- State helper:21registered checks,7/7faults rejected; full generated6plus1independent authored metadata-mutation fault.0gaps/nondeterminism.
- Panel markup:72registered checks,3/3selected original review faults rejected.0gaps/nondeterminism within this selected run. Not a full panel mutation audit.
- Independent real Chrome/macOS receiving: measured/missing/pending/unverified hosts,48unique labels,28native carets,12pxinset, reset0formsubmissions,20px/16px→custom1.25, fixed outside styles and actual client CSSvariables.
- Separate built-package receiving:13checks across two controlled panels, exact scalar/sample updates, external updates, independent state, theme overrides, reset and native carets.
- Current demo:4hosts×3views×3widths390/780/1500=36routes with no page overflow; fixed sidebar geometry and create/search/select/keyboard behavior pass for all4hosts.0pageerrors.
- Core+demo+oracle TypeScript/lint pass. Optional ESM/CJS/declarations/CSS build and pnpm pack succeed. Core imports without React. Offline lock-only sync succeeded; no403override used.

Reviews exposed oracle expected/input aliasing and three panel defects: hardcoded heading default, form submission on Reset, and fabricated zero without measurements. State snapshots now isolate target/input/output. The panel describes supplied defaults, uses native non-submitting actions, and waits for usable role measurements. A client-only diagram custom-property conversion defect was also repaired; SSR rehyphenated the bad key and could not establish the client claim, so its attempted fourth check is not cited as protection. Actual client RED/repair receiving is retained.

The original panel RED fails13/21checks before repairs. Final split properties reuse the same obligations, strengthen unavailable-reference output checks, and give each obligation its own law. Raw setup/type/calibration attempts remain task-local and are not kills. manifest.json ties exact uncommitted source snapshots to HEAD.

ORC001–016: authority/limits, independent arithmetic/defaults and per-font effective/default model; literate laws/grammar/driver/check; reconstructed default/override/mixed/reselection histories, bounded fractions and invalid empty/unknown selection exclusion; real helper and SSR return checkpoints; bound calibrations, fixed/random replay, five constructed state regimes and six panel regimes; explicit input and target immutability; isolated reference/metadata state; independent browser receiving and cleanup; original metadata fault and selected panel faults; source-hashed versioned evidence. No formal concurrency proof or full UI mutation claim. The transient expected/input alias was fixed and independently replayed.

Limits: local Chrome/macOS, React18.3.1/RadixThemes3.2.1. SSR is not event proof; browser evidence is separate. Independent mixed-role measurement availability, full registered client style/event receiving, high-frequency controlled edits, additional versions and cross-OS remain follow-ups. Native input paint and the broader font-size study are unchanged.
