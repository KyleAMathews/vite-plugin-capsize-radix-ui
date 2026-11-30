# Independent Base UI/shadcn demo handoff review

2026-11-23. Read oracles-review, the full checklist v1 and glossary. This is an
independent review of the uncommitted demo receiving path, not a certificate for
all new components or native input paint. Source snapshots and SHA256 values are
in review-demo-headless-snapshot/ and review-demo-headless-hashes.json. The
manifest records repository HEAD plus the actual uncommitted file identities.
No production or oracle source was edited in this review.

## Reconstructed observation

The adopted role-fidelity and exact-face normalization relationship predicts
that explicit bold text at reference16px has actual lowercase height
16 *1118/2048 =8.734375px, using the700face's own measurements. Independently
read demo font evidence gives Josefin Sans700cap702/x437/upm1000. Therefore the
required cap-height adjustment is (1118/2048)*702/437 =0.8769352474.

The browser probe calls the actual React app settings and integration selectors,
waits for readiness, loaded fonts and finite animations, then observes the real
`folio` Text weight="bold". It also measures the selected face's512px ideal
lowercase outline and combines that with the actual computed adjustment. This
bounded high-resolution probe does not claim original-size raster equality.

## D1 — explicit weight keeps the default face's normalization

Confirmed by local Chrome execution and source. demo/headless-components.tsx
lines109–125 chooses fontWeight after spreading theme.fontStyle(heading), but
does not select the published corresponding weight ratio. Both Base UI and
shadcn produce Josefin Sans700with the400ratio0.925654. The ideal lowercase
observation is9.219619px,5.56% above8.734375px. The current Radix receiving path
produces the700ratio0.876935 and8.734373px under the same settings.

Authority: the shared source-role/exact-face normalization relationship already
adopted for integrations, reiterated in the demo-integration-plan's promise to
map Text/Heading through existing source/reference helpers. This is a handoff
defect, not a request for a new apparent-size model.

Smallest general repair: select each explicit weight's already published source
ratio together with its weight in the headless Text/Heading handoff. Extend
receiving coverage through the actual wrapper with fonts whose400/700metrics
differ, explicit bold/regular, default body/heading roles and updates. The
existing adapter oracle renders direct utility/registry components and therefore
does not exercise this demo wrapper. A fixed example alone would leave that
missing path.

Raw evidence: review-demo-headless-probe.cjs and
review-demo-headless-probe.json. This review did not change the wrapper or run a
registered RED/GREEN or mutation campaign; those remain implementation work.

## D2 — whole-child protection stacks the icon above the text

Confirmed by local Chrome execution and source. The actual New project caller
already supplies an icon sibling and a protected text span. The headless Button
at lines161–179 puts both inside another block `.type-control-label`. The native
button's flex layout now sees one block child, and the inner protected span is a
block below the icon. This applies control geometry twice and breaks the host's
icon/text arrangement.

With Josefin Sans/body16/leading1.45, Base UI's app-owned42px minimum becomes
54.609375px. Its icon occupies y943.5..959.5while text occupies
y963.671875..990.359375. A temporary DOM unwrap of only the extra outer marker
restores a42px button and side-by-side icon/text. On shadcn the native52.1875px
frame stays fixed, but icon and text stack and overlap vertically. The same
unwrap restores the native inline-flex arrangement. Before/unwrapped screenshots
and measured rectangles are saved with the probe.

Authority: existing control placement/native frame relationships and the demo's
use of real native components. It also prevents shadcn's direct-child SVG padding
selector from matching the real icon. The wrapper is part of the receiving path,
not a change to the accepted label placement math.

Smallest general repair: protect text once and leave icons as native siblings.
Extend actual wrapper receiving histories with plain text, existing marked text,
and icon plus marked text, checking icon/text arrangement as well as label
baseline and native frame. Do not weaken the control laws or merely raise the
frame height.

Raw evidence: review-demo-button-probe.{cjs,json},
review-demo-{base-ui,shadcn}-button-before.png and corresponding
button-unwrapped.png. The DOM experiment is diagnosis, not registered oracle
closure. No production source was modified.

## Passing bounded observations

- For Radix, Base UI and shadcn, real native input editing retained focus,
  value "Northstar" and selection1..3. Base UI retained its42px decorated frame;
  shadcn had no typography input translation. This does not certify native paint.
- All three hosts created and searched a project, returned one row, and selected
  it through the native checkbox. No page errors were observed.
- Keyboard ArrowDown on the real theme selector selected Field notes while
  keeping explicit Josefin body/heading overrides and size16/leading1.45.
- The fixed sidebar retained width310px, Inter12px/18px through all three hosts
  and the theme update in this bounded1500px viewport probe.

## Checklist assessment and remaining uncertainty

ORC-001/002/003: shared adopted source-role, reference and frame authorities are
clear; the independent calculation above distinguishes the actual mismatch.
No new law or model is introduced by this review. ORC-004/007/008/009/015/016:
this review adds probes only, no oracle grammar/model/campaign, so their
construction requirements do not trigger for these files. Existing four-law
adapter grammar is not weakened by the demo wiring.

ORC-005/014: the direct adapter path is covered, but the demo wrapper is another
receiving boundary. D1/D2 demonstrate that adapter evidence cannot certify it.
ORC-006/010: targeted probes preserve errors and close browsers in finally;
they are diagnosis rather than calibrated oracle or mutation evidence. The
parent's active adapter audit is separate. ORC-011/013: manifest-derived ratio,
canvas outline and computed CSS provide an independent exact-face witness;
native DOM unwrapping distinguishes D2 from an unrelated height policy. The
general wrapper generator/observations still need to be retained for closure.
ORC-012: exact hashes and raw results are preserved task-locally; final versioned
evidence and implementation recheck remain pending.

Broader mobile, arbitrary native props, portal interactions for added demo
components, missing500face evidence, and full native editor paint are outside
these probes. The demo should keep those limits visible and avoid treating a
clean page-error smoke check as all-component geometry certification.

No separate product proposals are made. D1 and D2 are confirmed handoff defects.
