# Shadcn receiving boundary

Reuse Kyle Mathews/KyleAMathews's adopted integration relationships (November
21–22): requested/reference role fidelity, shared rhythm preserving native
spacing relationships, protected control-label placement, scoped readiness and
visible missing evidence. The user explicitly requested shadcn and continued
implementation. No new apparent-size or native-input paint policy is adopted.

The receiving source is shadcn new-york-v4 Button/Input/Dialog, retrieved from
its official registry/raw GitHub on November22. Preserve original source with
MIT notice; only import paths are rewritten. Content hashes pin this snapshot.
Tailwind4.3.3 builds its real utility classes; class-variance-authority0.7.1,
clsx2.1.1, tailwind-merge3.5.0, radix-ui1.1.3 and lucide-react1.49.0 are the
receiving dependencies. These are test/demo dependencies; production adapter
imports no component runtime.

Parts and rules, frozen before implementation:
- Authored base/leading, scale ratio, family/weight/color and profile determine
  semantic roles as in other integrations. Tailwind native text ratios (xs.75,
  sm.875, base1, lg1.125, etc.) remain native. Their default line-height tokens
  consume authored body leading; explicit leading utilities on ordinary utility text and inline overrides
  remain authoritative. DialogTitle is the heading role with native lg size.
- Native spacing requests consume one shared4px step = body rhythm*density/4.
  The linear Tailwind spacing relationships remain. This also affects native
  height/width/padding/icon classes that consume --spacing; it is not a promise
  that a spacing token means only CSS gap. Explicit absolute overrides remain.
- Label props opt into existing reference geometry. A button's requested native
  or explicit frame stays fixed; reference cap placement follows that frame.
  Standalone shadcn Input owns both editor and border: no translation is applied,
  no baseline/paint certificate is claimed, and structured unverified metadata
  makes the unresolved geometry visible. Its role size and native frame/editing
  still receive checks. This is the existing native-editor evidence limit.
- Marked root/portal/nested scopes stay independent in both stylesheet orders.
  Missing numeric-normal reference sizes are returned exactly and never invent
  a leading value. Numeric leading is immediately ready.

Independent model: pure arithmetic over authored inputs and separately sourced
native text/spacing constants. It does not consume generated CSS or tokens.
Semantic controls with native classes and real registry components receive the
same four properties. Grammar varies14..20px half steps, leading1.1/1.45/1.6,
ratios1.5/2/2.5, density0/.75/1/1.25, compact/regular/extended profiles, four exact
families, weight400/700, viewport767/768/1000, scope/default/options, both style
orders, portals at body/inside neighboring prose, overrides and live updates.
Every important state gets a construction; no post-generation filters.

Distinguishing witnesses: base16/leading1.45/density1 -> spacing step5.8px,
gap4=23.2px, default button h9=52.2px, sm text14px. Above768px input text14px;
below it16px. Native text-lg=18px while semantic h1=32px at ratio2. Explicit
height42px/size18.5px/leading1.2 must win. A nested14px theme stays14px after an
outer20px stylesheet is appended. Missing normal evidence exposes all requested
core/native sizes, with no CSS packet. Nearby invalid base/ratio0 excluded by
primitive grammar; no existing domain/budget is narrowed.

Design-grammar trigger audit: four laws, no existing oracle model is changed,
no new mutable model state, one dispatch per law in check. No trigger before
implementation. Reusing a production CSS packet internally is not model reuse;
all four-law expected calculations and native facts stay independent. Alternative
production forms are a separate scoped emitter or composing the existing Base
UI scoped core; choose composition to reuse the already tested generic handoff.
The adapter owns only its extra native mapping; Base UI's own oracle protects
its underlying packet. Full cross-OS/paint/select/custom-source coverage is open.

## Review strengthening: design grammar audit

Trigger: the pure expected model gains missing authored color observations and
corrects source-native input weight and exact reference size identities. Named
laws are preserved at the settled mounted checkpoint; the domain is widened,
not narrowed. No author-facing option or policy changes.

Parts retained: authored size/ratio/leading/density determine reference geometry;
source font/weight/color identify semantic roles; native utility facts determine
utility roles; profile reserves remain separate. Options/order/portal/overrides
select receiving paths. Reference mode describes controlled evidence, not CSS
size. Each field has an existing distinct witness. Added colors distinguish body
from heading. Removing weight loses native input inheritance; removing color
loses dialog heading color. No new mutable model state is introduced.

Rules remain authored role fidelity, native spacing, reference control placement
and independent marked scopes/exact missing evidence. Input inherits native body
weight because the registry and Tailwind preflight give it no independent weight.
The actual normalization must follow that selected face. The controlled provider
must use public requested size identities; independent predictions use ratio**step
as the accepted fractional-scale relationship. Arbitrary epsilon matching is not
part of evidence identity. Native explicit ordinary leading remains native.

Alternative forms: a per-role expected table versus named scalar predictions.
Keep table entries only for role comparison, with exact request arithmetic in a
single pure model. This exposes each different public observation without a
second dispatch or copying CSS selector decisions. Native input arithmetic uses
body weight; button500 remains independent. Other fields/checks stay fixed.

Comparisons: earlier model incorrectly allowed400input against bold body and
omitted header color; strengthened model rejects both. Earlier partial provider
failed its own premise; repaired provider supplies exact public requests without
changing production matching. Both stylesheet orders, portal locations and
measured/unmeasured500faces gain required constructions; random axes/budget and
all old constructions remain. No promises are weakened. No open law conflict.

## Mutation-gap design grammar (before enforcement edits)

Trigger: at least three gaps in createShadcnThemeOptions. Current initial full
run keys M15/M20/M21/M29/M34/M39/M45 crash after a valid factory call throws or
returns undefined; the driver/check classifies the event as setup rather than
observing the promised structured factory result. No gap is accepted as closed.

Preservation: named role/native rhythm/control/scope-readiness laws and all
histories/checkpoints/budgets. Ready or missing-evidence output is already a
public factory promise for valid theme inputs. Production is unchanged.

Parts: authored plan, immutable expected phase list, actual factory outcome,
rendered receiving phase, and independent browser/setup errors. Existing driver
lacks actual factory outcome on exceptional returns. That part is admitted only
because deleting the request list or return object distinguishes it; recording
browser setup errors alone cannot do its job. Separate API-call outcomes from
host/setup failure so unrelated browser errors never count as semantic kills.

Reduced form: capture only the call and public status projection, preserving
exception name/message as data; add a factory-failure observation to the existing
outcome. Scope-readiness rejects that observation for valid calls. Other role
checks retain their existing ready-output obligations. Browser/build/cleanup
failures still throw as setup errors. A checker calibration corrupts a valid
factory outcome into a thrown call; an authored production fault returns no
packet. No mutable lifecycle state, timeout, new generator filter or numeric
relaxation is added.

Adjacent forms: a new fifth no-throw law duplicates the existing ready/missing
structured-return promise; a generic boundary helper hides the precise catch
region. Use the explicit small call-boundary catch in the current driver.
The new observation strengthens exception enforcement only. Same successful
outputs stay allowed, and no history or native policy is removed.

## Mixed-host scope witness, before edit
The authored native-scope fault survived because nested shadcn packets supply
closer native rules, masking leakage from an outer scope without its boundary.
Same scope-readiness law and histories are preserved. Add a marked Base UI
scope inside the shadcn root with an ordinary inherited text span carrying a
slot name also used by shadcn. Its own14px/21px/Inter400 role must remain.
The intact outer boundary blocks the native-title selector; the missing
boundary lets outer heading family/weight/leading enter it. This is a missing
receiving path, not evidence that the boundary is unnecessary. The independent
model continues predicting authored14/21; production packets are driver inputs
only. All old axes, histories, budgets and font policies remain.
