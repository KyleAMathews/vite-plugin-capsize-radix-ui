# Reference-size integration repair —2026-11-23

Authority: Kyle Mathews (KyleAMathews),2026-11-23, approved raw CSS as physical size, library size props/helpers as normalized reference sizing, and the correctness repair queue.

Design grammar trigger: an existing model changes. Preservation relation: named existing laws at role, composition, control and scope observations. No new numerical geometry or tolerance is adopted. Physical em and reference size are distinct observations; source outline evidence predicts the conversion. Keeping one generic size variable cannot predict both: Source Serif R21 at400 has P23.300543, while lowercase is11.463482 and line23.1. At700 the exact anchor differs.

Parts: authored reference R determines line height, rhythm, profile/control placement; exact family/weight/style/resource outline X/U determines P=R×1118/2048×U/X; active scope and update phase choose these inputs; native baseline probe observes geometry after real normalization. Physical CSS font-size is checked against P, explicit --type-reference-size against R, lowercase against R×1118/2048. Existing checks of line heights, flow, frames, reference baselines, override/portal/scope ownership remain. Missing explicit custom snapshots remain unverified; default normal compilation remains synchronous.

This corrects an observation-model mismatch under already-adopted laws. The previous model rejects P≠R even when glyph scale is correct; the repaired model rejects P=R for those same faces, and rejects double normalization or wrong-weight anchors. Existing Inter witnesses retain P=R. Histories and checkpoints are retained and extended; no filtering or tolerance relaxation.

Adjacent forms: retain both physical and reference fields in the current model (chosen); add a reference-only field and remove physical comparison (loses physical-size enforcement, rejected); silently reinterpret computed fontSize as reference (incorrect, rejected). Native input reference targeting is a production repair, not a reason to redefine expected baselines.

Limits: current static four-family400/700 normal faces; no universal paint, fallback, variable font or raw inline-override guarantee added to this headless slice. The separate input queue must repair old raw-override and paint-provider premises.

The native-role receiving extension keeps the adopted reference-placement law
and its .15px target tolerance. It generates all three actual Radix/MUI control
sizes, four exact400/700 sources, fractional bodies, updates and repeated
synchronization. An unscoped matched input distinguishes ordinary physical size
from normalized source size. Frame dimensions must match the pre-normalization
host; source provenance and actual lowercase scale are checked independently.
The pure model predicts each native role from authored settings, rather than
inheriting body --type-reference-size or reading output correction tokens.

Design grammar: the previous observation model conflated physical/reference
size; the reduced model retains both, plus source identity, native role and
checkpoint. A reference-only comparison would miss wrong physical em; a physical
baseline target would misalign Source Serif; inherited body metadata misaligns
small Inter too. The placement receiver is separate from raster paint so a
parallel old paint provider cannot choose its target. Paint certification remains
open and is not weakened by this extension.

Native paint receiver repair follows the same adopted raw-CSS decision. The
old paint model simultaneously treated a literal18.5px override as normalized
reference size, used cap-height font-size-adjust in its control reference, and
passed physical em into a helper requiring reference size. The revised receiver
must predict physical em from exact source U/X, leave raw overrides physical,
and keep normalized placement targets only where library sizing owns the role.
Pixel thresholds, tested samples and native editing/frame checks stay fixed.

Paint and placement are distinct observations. An unclipped original-source
span at the editor's observed baseline judges retained ink; an independent
reference-size model separately judges whether that baseline is correct.
This avoids conflating a baseline error with missing glyph rows. Lifecycle
experiments intentionally applying arbitrary raw CSS compare automatic observer
refresh against fresh explicit synchronization, retaining physical requested
size/family checks without inventing normalized geometry for raw CSS overrides.

This is an observation-model correction under the2026-11-23 decision, not a new
promise that arbitrary styles preserve reference geometry. Exact source resource,
font weight, lowercase scale, frame invariance, caret/selection/editing and
scroll observations remain. Missing exact faces remain visibly unverified.

The actual demo MUI size-prop bridge is another receiving boundary. Its raw
font-size:var(--type-size-N) replaces the adapter's physical source correction,
while inherited variant metadata and inline-code size/leading still describe
the previous role. Preserve the existing shared reference-role law and92%
inline-code relationship through all nine scalar size props and updates. The
new pure model uses modular arithmetic and independent400/700outline evidence;
real demo wrappers/MUI are the receiver. Text and code laws have separate
properties and calibration controls. No source sizing or font-study algorithm
changes. The internal code-size helper remains unchanged. The bridge resolves complete
numeric dimensions from its existing Typography context, then calls that helper.

MUI review adds the existing reference-composition law to the same receiving
boundary. Design-grammar trigger: the model changes and several size-dependent
packets disagree. Preserve named source/code/leading/composition laws at settled
size-prop updates; include same-step updates as well as step changes. Parts:
reference size and authored leading predict physical source size, code size and
Inter line boxes; profile predicts protection but may not change placement;
step/nextStep and families identify each checkpoint. A two-line real-wrapper
flow and a plain independently styled Inter control expose baseline and height
observations. The original source/code witnesses remain.

Adjacent forms: rebuild all block formulas as CSS-variable packets, or resolve
complete numeric block packets from the existing Typography context/helpers.
The latter reuses createTextStyle/createReferenceLayout/fontStyle and avoids a
second implementation of profile geometry. It adds only a theme context to the
demo bridge; public theme settings and source sizing remain unchanged. Controls
retain their existing native handling. Explicit weight props and arbitrary CSS
are outside this bounded default-role slice. Existing inline-code strut policy
allows code's computed leading to be0; actual hosting line baselines now observe
whether that choice preserves the authored line height.
