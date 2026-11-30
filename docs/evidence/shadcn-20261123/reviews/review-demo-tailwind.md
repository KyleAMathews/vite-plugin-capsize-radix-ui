# Demo Tailwind/CSS receiving review — 2026-11-23

Independent review of the four-library demo handoff. Read the pinned
oracles-review skill, checklist v1 and glossary in full. The source snapshot is
identified by review-demo-tailwind-hashes.json; HEAD alone does not identify
this uncommitted tree. No production/oracle edits or broad campaigns performed.
Human study files were untouched.

## Verdict and raw finding

**One confirmed receiving defect; repair pending.** This is a demo/compiler
handoff finding, not a new typography policy or a claim against the adapter's
numeric scale.

### T1 — semantic shadcn colors are not registered with the Tailwind compiler

- Claim challenged: the demo mounts the pinned real shadcn components with
  their actual utility styling, so the source's native decoration is present.
- Authority: demo-integration-plan.md promises real Tailwind utility compilation;
  the pinned source Button uses bg-primary/text-primary-foreground, Badge uses
  bg-secondary/text-secondary-foreground, and Switch uses state-specific
  bg-primary/bg-input. The supplied demo palette defines their actual values.
- Source: demo/tailwind-preview.ts:58 compiles only the default Tailwind import.
  The custom --color-primary, --color-input and other semantic palette properties
  are in demo/styles.css:1641, which that separate compiler invocation never
  sees as @theme definitions. Tailwind does not generate unknown theme utilities
  solely because their runtime custom properties exist.
- Smallest witness, **run** in Chrome 157.0.8103.79/macOS: select shadcn, workspace.
  New project has bg-primary/text-primary-foreground in className and the root
  property is #a84d34, but its computed background is transparent and its text
  inherits body rgb(40,43,41). Badge secondary backgrounds and the checked switch
  are transparent too. Input border is body currentColor rather than #7b8472.
  The built CSS has no .bg-primary, .text-primary-foreground, .border-input,
  .bg-background or .bg-muted selectors. Raw values are in the adjacent probe.
- Why current evidence missed it: adapter receiving setup explicitly registers
  custom @theme colors in utility-integration-driver.ts; demo build setup does
  not. The earlier smoke only checked rendering/error-free routes, not native
  semantic-color consequences. This is an ORC-014 controlled-premise handoff
  mismatch if that smoke is used to extend the adapter certificate to this app.
- General repair: register the demo semantic palette in the Tailwind compiler's
  theme input (or share the actual conventional shadcn local palette plus
  @theme mappings with it); keep the scoped reset/utilities. Observe real native
  background, foreground, border, and checked/unchecked state colors after the
  actual demo build, including a palette change. Recheck fixed sidebar and
  outside-utility isolation after rebuilding. A color policy change is not
  needed: this restores the pinned components' supplied palette semantics.
- No mutant executed; this is a confirmed baseline defect, not a mutation kill.

## Independently rebuilt observations

From authored base16.5px/leading1.45/density1, the adopted relationship predicts
body rhythm23.925px and Tailwind spacing step5.98125px. Thus flex gap-4 must be
23.925px, p-2 must be11.9625px, text-sm must be14.4375px and its line height
20.934375px. The actual scoped demo rendered those values (browser line height
serialized20.9344px). This uses the actual app build, not the controlled fixture.

The same utility sentinel outside .shadcn-preview remained block/gap normal/
padding0/font14px Inter/line21px. Sidebar computed font, font adjustment,
padding and control rectangles stayed identical across Radix/MUI/Base UI/shadcn,
and after changing size, font families, leading and profile. The raw sidebar
comparison includes text labels, which correctly changed to show new settings;
those text differences are not geometry differences.

CSS download exactly equalled window.typographyDemo.getState().css and included
the scoped factory rules and spacing5.98125px. Initial normal-leading reference
loading completed across all four hosts without a page error. This is one real
normal-loading witness, not complete-normal oracle certification.

All nine saved original registry source hashes match provenance.json. MIT notice
is present. Local import/format/CVA split changes are declared; variant helpers
are exported from adjacent modules. This review does not assert a Git revision
for dated registry content, nor certify every variant interaction.

## Evidence and scope

- review-demo-tailwind-probe.cjs: bounded actual-app experiment.
- review-demo-tailwind-probe.json: raw computed styles, sidebar observations,
  returned state, export hash and browser version.
- review-demo-tailwind-provenance.json: nine original-content hash comparisons.
- review-demo-tailwind-hashes.json: exact reviewed source content.

No change to generated histories/model/check was made here. ORC-001/002/005/014
are relevant to the adopted relationships, independent expected arithmetic,
public receiving observation and the compiler premise mismatch above. ORC-003,
004,006,007,008,009,010,011,013,015,016 do not gain new enforcement evidence from
this bounded review: no oracle implementation, state model, grammar, checker,
shrinking, mutation or cleanup changes were authored. Existing adapter audit
remains separate. ORC-012 is met for this review's bounded verdict by the raw
finding, source hashes and probes; whole-oracle/cross-platform readiness is not
claimed. Cross-OS, keyboard interactions, mobile, native glyph paint and every
new demo component's geometry remain outside this review.
