# Prepared-font loading: smallest next receiving slice

Read-only investigation, November 29, 2026. No browser/UI action, installation,
production/oracle change or new test result is claimed. The only write is this
task-local report. The earlier November 24 dossier is historical: the current
browser policy is `baseline widely available` for routine testing, intersected
with host minimums, while portable core typography should work beyond that
window (`docs/browser-support.md`).

## Recommendation

Receive one **body-text stack with an already available, explicitly supplied
prepared fallback**, through public `Typography` CSS, while independently
holding and then delivering or failing the prepared primary's real URL. Compare
the same authored settings with the original/CSS route. Preserve source identity,
reference size, explicit line height, profile and spacing; record advances,
line fragments and downstream movement as diagnostics, without a new maximum
movement threshold or automatic ranking rule.

This uses the source primitive now being implemented, requires no new public
theme API, and answers whether asset normalization improves actual swaps. It
should be a small standalone receiver, not a mode added to the current App's
eager loading path. Only after it establishes fallback paint should it extend to
native prepared-input aliases and their observer's intermediate refresh.

## Existing work that should be reused, not repeated

| Boundary | Exact files | What exists / what remains |
| --- | --- | --- |
| Product direction | `docs/typography-engine.md`, “Font loading stability (planned)”; `TODO.md` lines around 372 and 634 | Minimize movement; preserve authored size/leading/spacing; measure residual wraps. No universal no-reflow or numeric movement guarantee is implemented. |
| Current visible fallback evidence | `docs/evidence/visible-fallback-20261125/README.md`, `visible-fallback.cjs`, four compressed receiving records | Exact preloaded Josefin/Work Sans fallbacks, held Inter primary, success/404, platform-font and pixel evidence, two independent wrap-threshold widths. Current 5:3 policy, not the obsolete cap-height experiment. It is an exploratory script, not a registered oracle or prepared-asset receiver. |
| Candidate shortlist | `docs/evidence/fallback-selection-20261125/README.md` and archived plan/review | Six-candidate experiment; Instrument Sans wins both shortlist formulations but still changes a line in one held-out case. No production ranking API/law. Do not rerun a broad ranking study before receiving prepared swaps. |
| Existing lifecycle law | `oracles/partial-font-refresh.oracle.test.ts`, `partial-font-refresh-model.ts`, `partial-font-refresh-driver.ts`, `partial-font-refresh.vitest.config.ts` | Automatic input refresh matches separately fresh synchronization within .01px at selected-face completion, even while unrelated loading continues; disposal leaves correction absent. Already has selected-first, unrelated-first, unrelated-failed-first, late-add and attach-during histories. Current finite receiver explicitly excludes prepared aliases, real adapter CSS, cached faces and other engines. |
| Observer implementation | `src/typography/native-inputs.ts#observeControlInputs` | Already subscribes to per-face `.loaded`, watches new faces during an active cycle, retains global-ready catch-up, and disposes subscriptions/styles. The November 24 proposal to implement these is obsolete. |
| Prepared source handoff | Staging `src/typography/prepared-font-family.ts`, `typography.ts#fontFamily`, `static-font-family.ts#prepareStaticFontFamily` | Each authored stack member can resolve to its own prepared alias; final resource and measurements retain original provenance. These are artifact/binding facts, not download/paint status. |
| Actual App comparison | Staging `demo/main.tsx` loading effect, `demo/protected-input-fonts.ts` | The App explicitly loads body/heading/code variants and awaits `document.fonts.ready` before readiness. Its final-state comparison cannot establish visible fallback or intermediate completion. It also eagerly loads the prepared protected-input route separately. |
| Source-aware browser transport | `oracles/browser-source-plugin.ts`, `browser-source-bridge.mjs`, `partial-font-refresh-driver.ts`; current staging `demo-app-source.ts` | Reuse active source projection, exact build/source/asset receipts and first-error-preserving cleanup. A direct disk-only bundle cannot be counted as an automatic source-mutant receiving route. |

The November 21 `docs/evidence/font-loading-exploration-20261121/README.md`
contains useful lifecycle pitfalls but its numerical fitting results use the
replaced cap-height policy. Do not cite them as current sizing performance.

## Existing authority and permissible assertions

The user approved heuristics that minimize movement, explicitly acknowledging
that no perfect fallback rule exists. The current source/SSR laws separately
preserve authored reference sizing, line height, profiles and semantic spacing;
prepared binding preserves exact original/final identity and normalizes once.
Those promises can be received during loading without introducing a new theme
option or a new width-priority policy.

At this first boundary, enforce:

1. The emitted authored options/tokens do not change while requests settle.
   Do not alter reference size, leading, spacing, profile or frame padding to
   hide a wrap change. Distinguish local baseline/edge placement from a block
   moving because an upstream paragraph wraps.
2. Actual loaded prepared primary bytes and exact source identity reach the
   existing loaded-state normalization/geometry checks once, with final
   measurements. Missing measurements or assets cannot become verified merely
   because the document's font set is globally `loaded`.
3. Metadata `ready` remains **binding/measurement readiness**. Runtime evidence
   records held/pending, loaded and failed resources separately; it cannot
   replace `normalizationStatus` or `preparedSourceStatus` with a misleading
   download status.
4. Existing per-face refresh/disposal relations can be received with prepared
   inputs in the later native-control slice. Keep original histories intact;
   do not simply replace their sources and call the old receiver complete.

Treat wrap count/line-string changes, paragraph height, neighbor displacement,
advance error and fallback appearance residual as **observations** at first.
No approved numeric bound currently says which residual is a product failure.
The loading section still calls concrete transition laws/tolerances planned, so
do not create an unannounced zero-movement or exact-active-inline-code law.

## Minimal finite first plan

Use exact normal-400 Latin source bytes and explicit `font-display:swap`, a
reference size such as 18.5px, explicit leading 1.45, one regular profile and
unchanged paragraph gap. A useful small corpus is the existing frozen appearance
text plus a short distinguishing glyph witness. Prepared Inter as primary and
prepared Josefin Sans / Work Sans as fallback preserve the previous strong
appearance/advance contrast; an Inter-to-Inter neighbor controls the instrument.

For each route (`CSS originals`, `prepared assets`) and supplied fallback:

| History | Required receiving checkpoints |
| --- | --- |
| Primary held, then exact 200 | Emitted packet and source graph; exact fallback already loaded; real primary GET held and own promise pending; **fallback visibly painted**; release exact bytes; primary own promise settles plus rendering opportunity; final primary paint/geometry. |
| Same, primary 404 | Same held-visible checkpoint; failed request and rejected own promise; continued fallback paint; final global `loaded` state still retains the failure receipt. |
| Cold fallback unavailable (next small neighbor) | Hold both separately; explicitly record which ordinary fallback actually paints or that the witness is not visibly painted. Do not assume the second webfont was fetched/available because it occurs in the family stack. |
| Warm-cache repeat (separate server lane) | Prime deliberately in one context, then repeat without routing interception; retain cacheable-server requests/responses, returned face handles and actual paint. No fabricated held request or required new loading event. |

For the first success/404 experiment, choose two widths just below and above an
independently measured target line-break threshold. Reuse character-derived DOM
line fragments from `visible-fallback.cjs`, not just total paragraph height.
Record the short no-wrap advance, each line's text and box, paragraph and next
paragraph bounds, baseline/local protected bounds, and all authored tokens.
Paint should match a direct same-browser reference using the **same exact
fallback bytes at the actual emitted physical size**. A screenshot with the
primary request genuinely held is important; computed family, `check()`, Canvas
or font-promise fulfillment alone cannot prove selected visible text.

Keep the model small: the resource plan predicts request/promise outcomes and
authored numeric invariants. Actual face selection and paint are receiving
premises supplied by independent references, not invented browser state in the
model. On supported Chromium, CDP platform-font data can corroborate the paint
witness. Firefox/WebKit need their own receiving evidence; CDP is not a portable
product dependency. A non-painted or unknown-selection checkpoint is explicit
unverified/setup evidence, never a pass.

## Why prepared stacks are promising, and the remaining residual

The CSS-only route applies its primary's physical em correction to whichever
fallback the browser selects. In a prepared stack, each supplied asset already
encodes most of its own appearance correction; this makes a shared ordinary
`font-size` useful without essential `font-size-adjust` or metric-override CSS.

It is still not mathematically exact per-selected-face correction. With final
residual corrections `S(primary)` and `S(fallback)`, current CSS emits physical
size `R × S(primary)`. While fallback paints, its effective reference size is
`R × S(primary) / S(fallback)`. Integer preparation residuals can differ. Record
this small ratio explicitly; do not silently assume every final correction is
1, apply a second correction, or claim exact fallback-size equality from the
loaded-primary law. Different normalized advances/kerning can still change
wrapping even if the residual size ratio is tiny.

Unknown system or local fallbacks remain unverified because family names do not
identify visitor bytes/version/coverage. Their ordinary rendering must remain
usable. The first supplied-fallback experiment must not imply that the product
automatically selects or downloads a fallback candidate.

## The immediately following native-control slice

Receive the **final prepared ordinary source → final protected-input source**
identity chain. An input's `--type-input-family` contains a protected alias;
`var(--type-input-family, inherit)` is not a family-list fallback when that
alias is pending. Do not accidentally treat it as the prepared body fallback.

Extend the existing `partial-font-refresh` receiving shape with independently
controlled exact protected-input and unrelated-heading URLs. Retain:

- protected input settles while heading remains held, then heading succeeds;
- heading settles first, then protected input;
- heading fails first, then protected input;
- observer disposed before protected completion;
- already-pending attachment and late registration during a loading cycle.

Record automatic geometry **before** synchronizing only the fresh twin, as the
existing driver does. Include the original raw-font paint/control reference so
agreement of two calls to one helper cannot conceal wrong placement/clipping.
Prepared-input failure needs its own fallback-paint receiving witness; the
current oracle always successfully delivers its selected face and only fails
the unrelated one. That missing branch is not already covered by its green run.

Do not spend this slice on arbitrary idle `FontFaceSet.add/delete` discovery.
`docs/decisions-needed.md` HELP-003 retains a real idle loaded-face registration
counterexample and a public responsibility choice. It can remain separate while
normal CSS loading and partial completion are repaired under existing laws.

## Instrument constraints and stopping conditions

- Wait on actual request gates, each owned face promise and rendering
  opportunities. Do not use elapsed 100ms/3s as proof of fallback visibility.
- A held URL alone does not prove paint. `font-display` may still block text.
  Earlier WebKit evidence even reported face `error` with pending request/promise;
  request identity plus unresolved own promise defines the held premise.
- Keep actual failed-resource evidence when `document.fonts.ready` fulfills.
  Global readiness is document quiescence, not successful primary loading.
- Routing disables HTTP cache. A routed page cannot certify a warm-cache case.
- Use exact specimen text, not the Font Loading API's one-space default; range
  matching does not prove cmap/shaping coverage.
- Inline code's 0.92 lowercase relationship depends on whichever body/code face
  actually paints. All four fallback/main combinations need contextual evidence.
  Keep them separate from the first body-only experiment and do not change the
  global 5:3 appearance policy to make them trivial.
- Preserve the source-aware browser bridge and independent cleanup/error records;
  a setup timeout or source-projection refusal is not a semantic mutant kill.
- Stop after this small supplied-body hold/release/failure comparison has exact
  visible-face premises, existing geometry/source assertions and residual
  measurements, plus an independently reviewed wrong-source/double-scale control.
  Do not turn it into another ranking study or a whole-browser certification.

This leaves a concrete next result: whether prepared assets improve the same
known fallback swaps under identical settings, and exactly what movement remains.
