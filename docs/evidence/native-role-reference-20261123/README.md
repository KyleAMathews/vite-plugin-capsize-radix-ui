# Native-role reference placement —2026-11-23

The normalizer now recovers the actual native role reference size from its
physical font size and selected-source scale. Inherited body metadata is not
an input to the target. The existing non-flex measurement input resolves the
CSS scalar through flex-grow; it adds no nodes or native-size changes.

Authority and design are in source/oracles/reference-size-integration-design.md.
Laws/checkpoints remain adopted reference placement, exact source sizing,
unchanged native frames, ordinary unscoped sizing and repeat synchronization.
The sizing algorithm and font study are unchanged.

RED: the extended native-role oracle fails on the preceding body-metadata
implementation. The shrunk neighboring witness is small Inter: baseline15.296875
versus target14.024186828, demonstrating that this is a native-role bug even
when physical and reference font sizes coincide.

GREEN:17registered checks each on Chromium, Firefox and WebKit, including fixed
and random campaigns, updates, Source Serif400/700, all three Radix/two distinct
MUI size variants, ordinary unscoped inputs, calibrations and determinism.
312neighboring headless checks pass. TypeScript and ESLint pass.

Independent reviewers confirmed small Radix baselines (target21.93295195):
Inter21.921875, Source Serif21.9375. They verified the CSS scalar resolver leaves
probe geometry unchanged in all three engines. Review findings tightened
repetition to.01px and added structured runtime errors; runtime/setup errors
are not registered semantic mutant kills.

Four direct browser-source mutants each fail the registered reference-placement
comparison: restore physical target, restore inherited body target, drop offset,
and corrupt unscoped fallback. Exact source bytes are restored after each replay;
results retain baseline source hashes and raw rejection logs.

The automatic authored run has6mutants:2Node-side faults killed,0unowned and
4browser-source gaps. Those four edits do not reach Vite's separate browser
bundle. Direct replay proves these comparisons distinguish the edits, but the
automatic transport remains a reported framework limitation, not a zero-gap
claim. The automatic report and the direct report remain separate.

Snapshot hashes identify the reviewed working tree against the base commit;
no source commit or publication is implied. Paint certification, all-font
native clipping protection and arbitrary mixed-list composition remain open.
