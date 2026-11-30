# Focus follows the control frame — November 24, 2026

Decision by Kyle Mathews (GitHub KyleAMathews): focus outlines follow the control
frame consistently across integrations. Font normalization may move an inner
editor; its focus decoration stays on the visible frame, including icon slots.
Native indicator color, thickness and corner treatment remain host choices.

The demo's generic input focus rule caused the reported Chrome rectangles.
It now yields to framework input decoration. Base UI's shared CSS-only emitter
paints the nearest same-scope frame, suppresses a separate inner-editor outline,
and keeps unframed/foreign-scope inputs' native fallback. Wrapped/nested controls
need no new focus listener. Radix/MUI retain native frames; a shadcn input is its
own decorated frame.

75 checks pass per Chromium, Firefox and WebKit. These cover actual App search,
specimen inputs and buttons with Inter/Josefin Sans at16/18.5px, plus bare,
wrapped, nested, foreign and unframed headless receivers. Four direct public
factory CSS cases remove dependence on Vite mutation transport. All receive
fresh pages; measurements are not cached. The emitter audit kills5/5mutants
(4authored+1automatic), with0gaps/0unowned in that selected source boundary.
This does not close unrelated whole-demo-CSS or native-input mutation gaps.

The oracle judges rendered, focus-changed carriers and painted central strips
on all four frame sides. Pseudo carrier boxes must align with the frame within
one device pixel; native field carrier boxes remain fixed. General alpha and
symmetric inner outline/shadow/border checks prevent false ownership. Native
baselines, complete shaping/insets, label/range geometry and other frames/buttons
remain unchanged. Blur returns decoration to its prior state. Thirteen actual
CSS faults and four saved-source replays reject; a correctly anchored full-frame
pseudo alternative passes. Color and native outline offsets are not pinned.

The reported Chrome defects are RED before the repair. Earlier broad RED also
included16button acquisition failures: the old sentinel button matched the
button target selector. Those are instrument errors, not semantic kills. The
sentinel is now a focusable span and selectors exclude it. macOS WebKit's native
control proves Tab skips implicit buttons and Alt+Tab reaches them, so button
histories use the full keyboard gesture. Earlier8WebKit failures were acquisition
protocol errors, not missing focus paint.

Design grammar fired on receiving gaps/ownership. The reduced model has frame,
rendered carrier, source/text geometry and other controls, at unfocused/focused/
blurred checkpoints. It strengthens the same adopted frame law; no new style
policy was inferred. A JavaScript focus-owner attribute system was considered;
scoped relational CSS handles this boundary without adding focus lifecycle
state. Carrier bounds replace the weaker any-edge-pixel sensor while preserving
a valid full-frame pseudo implementation.

The theme skill includes frame-focus verification. Frontmatter is unchanged and
manually validated with the existing js-yaml parser; the official Python checker
could not run because PyYAML is absent and its temporary download unavailable.
No project dependencies or lockfiles were changed for that validation attempt.

Bounded evidence: current installed engines on macOS,DPR1, horizontal controls,
selected static fonts and native outlined components. Forced-colors, all other
focusable component kinds, touch/IME and every OS remain unverified. Native
Firefox caret capture is a separate existing limitation. Exact source hashes
bind this uncommitted working-tree record. No new preview published for this
slice yet; publication follows the next completed input slice.
