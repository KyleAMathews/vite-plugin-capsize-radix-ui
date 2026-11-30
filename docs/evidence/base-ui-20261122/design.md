# Base UI receiving boundary

Reuse the adopted general integration laws: role fidelity, semantic/reference
composition, scoped readiness and control reference placement. Kyle requested
Base UI as the next first-class integration and preservation of native API
relationships. No apparent-size, paragraph or native-input-paint policy changes.

Base UI1.8 is headless: it supplies behavior/native elements, with no typography,
spacing ladder or control frame to remap. This adapter emits scoped CSS, root and
portal props, and opt-in control/frame/input/label props. Apps keep their own
control heights, borders, icons and decoration. Layouts consume --type-rhythm;
there is no invented Base UI spacing scale. A labelled control reserves profile
space with the existing shared control-label helper. Native editors use the
existing baseline collaborator; native paint stays unverified as for other hosts.

Four properties share a pure model and two real-DOM receiving drivers: ordinary
semantic HTML and Base UI Button/Input/Dialog. Both receive the exact production
packet compiled in the instrumented Node graph. The model reconstructs roles
from authored size/ratio/leading, not emitted tokens. Browser font sources and
outline inputs are independent premises, shared with existing integrations.

Histories vary size, leading, ratio, selected families, profiles, scope identity,
missing normal evidence, and a live size/font update. Constructed histories reach
every required state. Neighbor scope and portalled content are always present
when ready. Native controls keep authored width/height; the input test also calls
the existing browser normalizer. No rendered code executes a second factory.

No design-grammar trigger: four reused laws, no existing model is simplified,
no new branch per law. This slice adds a receiving host, leaving the existing
Radix/MUI suite unchanged. Broader scripts, variable fonts, custom render props,
select popups and native-paint certification remain explicit unfinished work.

Local package delivery: public registry access through the configured proxy is
unavailable. Base UI1.8 was installed offline in a scratch project using pnpm's
existing cache, then linked into example/node_modules. The tracked declaration
is the portable registry dependency1.8.0; no link/override is in its manifest.
Scratch-only Babel override7.29.14 ->7.29.13 was needed in that separate cache.
