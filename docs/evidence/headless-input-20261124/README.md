# Base UI native editor receiving — November 24, 2026

The actual demo exposed a real inner-editor crop: Josefin Sans at an 18.5px
reference size lost part of Å's ring despite having room in its 42px frame.
The Base UI editor now uses that frame's available height, with its own box
model accounted for. Font size, source outlines, native leading and reference
baseline stay unchanged. Fixed and intrinsic frames retain their authored size.

The shared observer distinguishes its completed geometry writes from external
style changes. Overlapping observers settle; stopping one leaves the other
active. Frame lookup stops at the nearest marked typography boundary. Final
cleanup removes private geometry and temporary measurement nodes.

This source update is packaged in experimental preview 20261124.3. Its immutable
release assets contain the distribution snapshot. Base commit is f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856; the working tree is
uncommitted. `source-sha256.json` binds the exact reviewed files. Oracle package
pin remains 6d05f05. The 63 frozen sizing-study files are unchanged.

## Laws and design

These strengthen existing input-source, reference-placement, native-frame,
editing and observer-lifecycle laws from Kyle Mathews's November 22–24 decisions.
No new font sizing or spacing policy is introduced.

Design grammar fired on ownership/concurrency and more than three receiving
holes. The preserved observations are frame dimensions, physical source size,
reference baseline, tested ink, native editing and observer cleanup. The parts
are the authored frame budget, editor box model, completed-write receipt,
external mutations and observer lifetime. The receipt records write provenance;
it never caches measured geometry. Each normalization remeasures natural frame
fallbacks so size A/B/A and intrinsic frames cannot retain a stale fitted height.

Two implementation forms were considered. Reusing measured geometry via a
fingerprint can miss fixed-to-intrinsic or ancestor-stylesheet changes. Repeated
measurement plus filtering only completed internal writes keeps those changes
observable, at the cost of DOM reads. Per-root ownership bookkeeping would add
state without removing the need for external-write detection. The chosen form
retains the existing laws; its receipt is shared across overlapping roots.

## Evidence

- Original paint oracle RED on unchanged production (`paint-oracle-red.log`).
- Extended box/lifecycle RED: 15 failed / 23 passed. The original code loops with
  overlapping observers and overallocates content-box editor heights.
- Foreign-frame isolation RED 4, then 42 frame/lifecycle checks GREEN.
- 92 actual-App paint checks per Chromium, Firefox and WebKit. Every invocation
  receives fresh production. All 39 supplied 400 normal families are tested in
  specimen and search editors, plus fractional/normal-leading cases for four
  representative families. Text and placeholders both retain original ink.
- Native keyboard, selection, long horizontal scrolling, blur/refocus, warm
  stage restoration and unchanged geometry are checked separately. Chrome and
  WebKit also pass caret visibility checks on the same focused node with and
  without placeholder text. These are not claims about custom caret shape.
- Existing Radix/MUI reference placement: 17 checks per engine pass.
- Five direct source faults are rejected: wrong inset budget, missing receipt
  filter, cross-scope frame lookup, leaked measurement lanes, and a filter that
  incorrectly ignores external input-only padding changes.
- Actual browser-output faults are rejected: lost ancestor size/tracking/clip,
  oversized editor, real clipping, remote text-shadow ink and hidden caret.
- Simultaneous acquisition/cleanup failures retain both diagnostics, including
  the early unverified-packet path. Warm selection, scrolling and focus are
  explicitly received before staging and judged again after restoration.
- Type checks and repository lint pass. Final review findings and their raw
  claims remain in the local append-only review ledger.

The paint receiver compares original-source Canvas ink bounds, capacity-limited
one-device-pixel correspondence, 97%global coverage, 2%unmatched mass, and
whole-lane extents. Tolerances were not enlarged. SVG paint is hidden during
text-only measurement while retaining its layout; earlier 43search failures in
each engine were icon contamination in the instrument, not missing text ink.
Pre-stage/staged source, shaping, clipping and geometry packets are compared.
The stage restores text, placeholder, selection, focus, scrolling and placement.

## Open limits

Firefox caret appearance remains **unverified**. Its ordinary native input
positive control also captures zero caret pixels, with both default blinking
and blinking disabled. Chrome captures 17and WebKit 36in the same control.
The separate failing Firefox caret property is retained; keyboard behavior is
GREEN. This does not establish an invisible caret in production.

The sampled automatic gap run reports 12unreached mutations in external
Vite-built browser code. Direct saved-source replays reject the four retained
faults, but do not close the automatic transport gap or establish exhaustive
mutation coverage. See `frame-gaps/summary.md`.

Evidence is finite: static400normal Latin samples, DPR1, current installed
engines on macOS, supported horizontal frames and demo paths. It does not
certify all glyphs, variable/real-italic/CFF sources, IME/autofill, fallback
transitions, arbitrary CSS, touch keyboards or every OS.

Shadcn's decorated editor remains a separate unfinished slice. A six-font,
three-engine experiment redistributing top/bottom padding reaches the reference
baseline within 0.015px without moving its frame/border. That changes the
individual-inset rule and awaits explicit approval before implementation.
