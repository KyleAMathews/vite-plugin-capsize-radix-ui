# MCP receiving slice — before implementation

Reuse adopted read-only inspection/complete-proposal/evidence laws at MCP calls.
Two tools: typography_inspect({}), typography_preview({config}). Preview config
is a complete replacement; omitted fields use engine defaults, not old values.
Each request reads the host's current project. No apply/write/measurement tool.
Valid missing evidence returns categorized unverified data; malformed JSON or
configuration produces a tool error. SDK tool input validation owns protocol
shape; a runtime project schema validates host snapshots without fabricating
measurements. Output carries supplied-project-snapshot scope. No live attestation.

Receiving model trusts public inspection provider (separately oracle protected)
and JSON transport semantics, not the server output. Grammar varies sizes,
proposed fonts/leading/contexts/reset, missing/complete synthetic reference data,
changed snapshots, invalid shape/type/numeric settings and provider errors.
Real SDK client + in-memory transports exercise list/call and repeated inspection.
Stdio receiving additionally exercises built package and file re-read, retaining
file hashes. Engine sizing and font/rendering laws remain separate.
Three protocol laws: exact handoff, read-only/current-provider behavior, malformed
request error vs missing-data success. No model-change/design-grammar trigger.

## Design grammar after first gap run
Trigger: seven gaps in createTypographyMcpServer. Named laws/checkpoints fixed.
Parts: provider snapshot supplies current inputs; SDK session establishes usable
entry; listed tools supply names/annotations and discoverable argument guidance;
completed calls supply JSON reports or structured errors; after-input snapshot
supplies nonmutation. Witnesses: missing server metadata fails initialization;
removed empty inspect schema accepts unexpected arguments; removed descriptions
loses guidance needed by an agent discovering inspection/proposal semantics.
Initial driver only captured call errors, not initialization; add initialization
error observation. Check missing descriptions through semantic guidance presence,
not exact wording. Add invalid inspect arguments, retaining all old histories.
No model calculation changes. Adjacent forms: one broad catch over whole session
or separate constructor/connect catches give same completed-call/error evidence;
use broad catch plus distinct cleanup observation to retain original errors.
Alternative provider HTTP lifecycle adds no needed law and is not introduced.
No typography promise or history domain changes. SDK schemas retain their shape
freedom; description wording remains free provided discoverable guidance exists.

## Design grammar after full schema audit
Trigger:78schema/protocol gaps, including module initialization failures and
unvaried optional fields. Parts/jobs: schema module establishes callable boundary;
all existing options must survive, font anchors carry exact provenance; own maps
preserve and validate every own key; error issues identify malformed paths;
tools/list advertises map value types. Missing field/array/null are invalid
map neighbors. Constructor/initialization failure becomes a recorded observation
through dynamic driver import. Full option/anchor histories distinguish schema
field removal without copying engine arithmetic. Current/minimal histories stay.
Provider model remains unchanged. No law delta or parser/model simplification.
Adjacent forms: one large protocol grammar vs focused parser companion oracle;
use both: protocol keeps real SDK handoff while parser supplies field/path
validation inputs without coupling the expectation to SDK error prose.

## Own-record reduction after five remaining gaps
OwnRecord explicitly supplied Zod's default custom issue code in two places.
Zod v4 addIssue already defaults to custom (classic/schemas.ts); the code field
has no contract job. Use string shorthand for the object-shape error and spread
the original nested issue plus prefixed path for value errors. This retains
standard nested details instead of reconstructing their fields. Independent
parser histories observe paths; protocol still observes errors and map schemas.
Three-or-more-gap trigger already active; same named-law preservation, no new
state, grammar narrowing or error wording guarantee. Native nested issue codes
may now be retained; exact diagnostic wording/code is not promised by our API.
