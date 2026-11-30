# Base UI demo decoration repair

Authority: Kyle's2026-11-23 screenshot and extra-padding report, existing wrapper
API mimics Radix Text/Heading defaults and explicit spacing props; managed prose
keeps existing composition laws. Base UI itself is headless, as its adapter docs
already state. No engine/source normalization or frozen study change is needed.

Real app reproduction: BaseUI first row83.90625px, p margins13.4543px top/bottom;
Radix75.0625, MUI52.0625, shadcn44. Badge has align-items:normal/gap:normal so4px
dot sits at top. BaseUI padding12px per cell is authored demo CSS, not a host
native default. Keep that deliberate cell inset initially; remove accidental
UA paragraph/heading margins and remeasure before deciding density changes.

Preserve text sizing/leading/profile/spacing laws. Ordinary wrapper Text/Heading
has no implicit browser block margins; explicit mt/my/style still wins; managed
prose margins remain equal to its native semantic reference. Status marker stays
centered with its label and separated by one demo spacing step(.25bodyrhythm).
These are the user's requested component/default-spacing fixes at actual demo
wrapper receiving, not a new core spacing or normalization policy. No need to
reapprove existing zero/default override behavior or profile composition laws.

Oracle first: extend shared real client+SSR fixture with ordinary/default,
explicit-margin and managed prose controls plus a real Badge marker/label.
Generate fonts, fractional sizes, leading, profiles, updates and spacing steps;
check native reference prose relation separately from ordinary margin reset.
Own actual wrapper Text/Heading/Badge; source CSS consumed from real demo build.
Capture RED unchanged production, then reset margins with a zero-specificity
wrapper class so authored inline props and managed rules win. Badge alignment/
gap stays in wrapper default styles, preserving explicit passed style overrides.
Selected authored source regressions must fail; no full CSS mutation claim.
Design grammar:2laws, pure input arithmetic/reference relation, no model change;
no trigger. Existing driver/page ownership and resource cleanup remain unchanged.

## Review grammar reconstruction
Preserve named laws at mounted client/server phases. Defaults yield to explicit authored style; this freedom was present in the task/design but omitted from badge sentence. Parts: host chooses real wrapper receiving; font/size/leading/profile stress layout; spacing step selects explicit margin; margin kind selects mt vs my; badge mode selects default vs authored alignment/gap. No mutable model state: expected values derive per phase. Context is an observation relation, comparing wrapper and raw markup; do not derive default margin from product output. New grammar axes strengthen previously promised overrides; no old history is removed. Nearby invalid spacing step `banana` excluded by constantFrom; explicitzero remains legal. Alternatives: separate properties per context or one relation over paired specimens. Retain paired relation to avoid duplicating font/profile semantics. Missing observations never count as matching.
