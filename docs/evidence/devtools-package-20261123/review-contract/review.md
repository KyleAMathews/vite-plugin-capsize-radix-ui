# Independent standalone DevTools oracle review

Read installed oracles-review skill, checklist v1 and glossary in full. Inspected current artifact oracle, build script, standalone manifest, structural theme prop, original source panel/state exports, design notes, RED closure log and initial GREEN log. No repository file was edited; review probes build only into disposable temp directories and remove them.

## D1 — manifest observation does not follow compatibility route

The runtime-closure statement originally promises React-only runtime peers/dependencies for every emitted route/format. The driver always reads the standalone manifest, including compatibility histories. The actual main manifest necessarily retains the original Vite plugin dependencies and optional @radix-ui/themes peer. This is a mismatch between promise and observation (ORC-001/005), not proof that optional Radix would be installed for Base UI consumers. The parent accepted clarification: runtime graph closure applies to both JS routes, React-only manifest applies specifically to standalone; existing main-plugin metadata remains separate. That matches the user request for a separate optional DevTools package while retaining the existing subpath. Reinspect final wording/driver before closing.

## D2 — empty selector rules pass complete-style check

Confirmed by running the current public driver/check machinery with an artifact-corrupting wrapper around the real build. After build, replace both output styles.css artifacts with:

```css
@scope (.typography-devtools-theme) {
  .rt-SelectTrigger {}
  .typography-devtools {}
}
```

For standalone/ESM/default1.1 the full oracle driver returns css={vendor:true,panel:true,escaped:[]}, and all three check functions pass although every functional declaration is absent. The scopes/names exist, but no vendor or panel appearance/layout is shipped. This is a coarse observation gap under the current complete scoped styles law (ORC-005/006). The original source build was not changed. Reproduction: `node work/devtools-bundle-20261123/review-contract/probe.cjs --empty-rules`; results `empty-rules.json` and `empty-rules.err`. This is a direct checker calibration challenge, not registered CLI mutation totals.

Repair: observe independent consequential declarations/rules (e.g. select trigger layout, popup/item layout, panel typography/frame) and/or computed-style receiving obligations, preserving scope ancestry checks. Merely tightening selector text will not distinguish the empty-rule artifact. Retain empty/declaration-stripped vendor and panel challenges.

## Rebuilt observation and remaining assessment

From the user contract, standalone ESM with supplied heading default1.3 must load the TypographyDevtools and selectTypographyPreset exports using host React, without Radix runtime resolution, and server render a `Theme default · 1.3×` label. The independent model predicts this label and React peer names; eight finite plans exhaust two routes×two formats×two numeric defaults. The driver invokes the real builder, independently analyzes emitted imports with packages external, resolves artifact modules from a host with only React/ReactDOM fixture symlinks, SSR-renders the real exported component, and parses its actual CSS. The check observes that returned trace. Existing default labels are source behavior with prior editor authority, not inferred from built output.

RED closure log reports external @capsizecss/metrics,classnames,radix-ui at the intended runtime-closure comparison. Earlier missing-file RED was setup noise and is not needed for the defect evidence. Initial GREEN reports33 checks; later gap, browser, clean-install/type and publication evidence is still in progress and is not inferred here.

Checklist: ORC-001 and005 need D1 clarification; ORC-005/006 need D2 strengthening. ORC-002: expectations do not import build config/semantic production helpers. ORC-003: literate block separates contract, finite grammar, artifact driver, model and check. ORC-004/007: bounded enumeration exhausts its eight cases, no random campaign required; UMD/React17 and numeric-default limitation explicit. ORC-008: not triggered, no stateful model. ORC-009: distribution format/route terms align. ORC-010: disposable directories removed afterAll; errors are structured observations. ORC-011: empty-rule challenge is an independent artifact formulation of style incompleteness. ORC-012: final versioned evidence/mutant record remains author work. ORC-013: runtime import and scoped-style allowed sets have direct calibrations, with D2 showing current calibration insufficiently representative. ORC-014: real React SSR receiving exists; browser CSS interaction, React19, clean install/types expressly separate. ORC-015: enumeration reach reports all five declared states. ORC-016: all tests register oracleProperty; no example unit tests.

No production defect confirmed in bundler closure or structural theme API from this review. In particular, structural readonly token/fontStyle props accept engine instances without a second bundled class identity. Browser interaction/isolation and declaration/package receiving require their separately planned checks.

## Final D1/D2 and browser-driver follow-up

D1 closed by the final runtime law wording: JavaScript closure applies to both routes; the manifest clause explicitly names standalone. Host React is also required to remain external. This preserves the intended main-package compatibility boundary without pretending its original optional adapters/plugin dependencies disappeared.

D2 closed for the original empty-rule challenge: rerunning `probe.cjs --empty-rules` against the strengthened observer now yields triggerLayout=false,panelSize=false and rejects complete scoped styles; runtime closure and public editor still pass. Evidence `empty-rules-followup.json`. Artifact analysis checks actual12px and flex declarations rather than only selector presence.

A source-inspected browser-driver error-path issue D3 was reported during this follow-up: environment()/page creation were outside try and failures could escape as harness exceptions. The author repaired it concurrently. A controlled wrapper throwing `review controlled builder failure` now produces the named failed checkpoint and a fixed-scoped-styles violation carrying the original error, confirmed in `browser-build-throws.json`. No production or oracle file was edited by the reviewer.

Independently ran the new real Chrome driver for standalone ESM in a21px Georgia host. The first sandboxed attempt could not launch Chrome and is retained as a setup failure, not product evidence. The authorized repeat passed: host before/mounted snapshots identical; panel and popup12px/18px Inter/system stack; panel22px padding and intended surface; popup8px radius and grass accent; real option32px height,14px/20px text,flex layout,24px inline padding. Evidence `browser-clean-authorized.json`. This exercises the actual selector-parser rebase and portalled component root, not the source stylesheet directly.

Bounded approval: D1/D2/D3 are closed in the inspected revision; no further confirmed defect. Four-plan registered Chrome campaign, gap/mutant totals, clean consumer installation, shipped declarations and release packaging remain the author's separate evidence. No cross-OS, React19 client or older-browser claim is made here.
