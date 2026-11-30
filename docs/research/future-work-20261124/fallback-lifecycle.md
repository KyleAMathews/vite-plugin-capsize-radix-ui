# Fallback normalization and loading lifecycle research

Research date: 2026-11-24. Scope: source research plus one bounded lifecycle probe. No production, oracle, law, font, package, browser-setting or frozen-study edits. This extends the [existing loading exploration](../../evidence/font-loading-exploration-20261121/README.md) and the November 24 fallback boundary review. It does not repeat the old cap-height fitting experiment or certify fallback stability.

**Recommended first implementation:** preserve current SSR sizing and add exact-source loading diagnostics plus a receiving driver that can establish a visible fallback checkpoint. Fit one explicitly measured body fallback only after the portable source primitive is chosen. Keep unknown system fallback usable and unverified. Preserve the provisional 5:3 appearance policy and authored geometry; report remaining wraps and movement.

Related research: [portable text geometry](portable-text-geometry.md), [scope and code ownership](portable-scope-and-code.md), [oracle foundations](oracle-foundations.md), and [Safari/display receiving](safari-and-display-receiving.md). The earlier source-metric/trim investigation and this loading investigation have different boundaries: knowing that an asset exists does not establish that a browser uses it.

## 1. Current boundary and ownership

Read against HEAD `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`; the checkout was concurrently dirty. Relevant source hashes are retained with this research's raw records.

| Current entry point | What it establishes | Missing loading boundary |
| --- | --- | --- |
| `src/typography/font-normalization.ts#fontScale`, `#physicalFontSize`, `#fontSourceStyle` | One Inter-referenced correction for the requested face, using actual lowercase height and mean visible glyph width | The first requested family's physical correction also applies when the browser paints an ordinary fallback stack member |
| `src/typography/typography.ts#fontStyle`, `#normalizationStatus` | Requested role/weight/style metadata and measurement availability | `ready` means measured, not downloaded, selected, or painted; preserve that meaning |
| `src/typography/font-source-build.ts#compileFontSource` | Isolated static WOFF2 alias, unchanged embedded bytes, exact provenance, `size-adjust` correction once | Does not load/register the face, compose a theme fallback stack, or meet the core Safari floor |
| `src/typography/native-input-source.ts#prepareNativeInputSource` | Separate unscaled input asset; only internal line gaps/checksums change; original source provenance retained | Prepared bytes have their own identity and loading lifecycle; they are not an original body/heading resource |
| `src/typography/typography.ts#toJSON` input-family rule | Framed text inputs use `var(--type-input-family, inherit)` when a prepared binding exists | The variable contains one alias. `inherit` is the custom-property fallback; it is not a family fallback when that alias is pending |
| `src/typography/native-inputs.ts#observeControlInputs` | Mount/mutation/resize refresh, global `loadingdone`, and `fonts.ready` after `loading` plus a frame | A relevant face can settle while an unrelated face keeps the global cycle pending; native-input stale alignment at that intermediate checkpoint remains a hypothesis to probe |
| `src/typography/code-roles.ts#resolveCodeRole`, code style helpers | Inline code follows surrounding normalized lowercase height, with existing subordinate factor 0.92; blocks own size/leading | An active fallback changes the surrounding lowercase input, independently of the code face |

Keep the current body leading 1.45, heading leading 1.1, normalized-body rhythm, profile protection and semantic spacing independent of physical glyph correction. Raw CSS sizes stay physical; library settings/helpers remain normalized.

The existing compiler law is explicit: `oracles/font-source-build.oracle.test.ts`, law `exact source`, requires unchanged bytes, preserved face/source descriptors, exactly one appearance correction, and no CSS size/leading declarations. A transformed portable artifact needs a separate API/law or a reviewed law delta. Do not quietly make `compileFontSource` rewrite font files.

Existing direction in `TODO.md` and `docs/typography-engine.md#font-loading-stability-planned` already authorizes movement-minimizing heuristics and failure/partial-order diagnostics. It does not adopt an exact numeric fallback tolerance or a universal no-reflow promise. The historical 72-scene cap-height results are mechanism evidence, not current 5:3 performance numbers.

## 2. Portable primitives and asset boundaries

The declared core/Radix/Base UI floors are Chrome/Edge 111, Firefox 113, Safari/iOS 16.4. MUI's Safari floor is 17. `browser-support.mjs` explicitly rejects core `size-adjust` and all metric-override descriptors. [MDN BCD source](https://github.com/mdn/browser-compat-data/blob/main/css/at-rules/font-face.json), retrieved 2026-11-24, records `size-adjust` at Chrome/Firefox 92 and Safari 17; ascent/descent/line-gap overrides remain Safari `preview`. These are support data, not a run on each floor.

| Primitive | Available at declared core floors? | Consequence |
| --- | --- | --- |
| Ordinary `font-size`, explicit numeric line height, custom properties, normal `@font-face`, `font-display`, `unicode-range` | Yes according to compatibility sources | SSR remains possible; one element's `font-size` cannot vary according to the browser-selected stack member |
| `@font-face size-adjust` | No, Safari 16.4 missing | Good face-local scaling mechanism for an explicitly narrower capability tier; cannot be the core guarantee |
| Ascent/descent/line-gap overrides | No stable Safari support in retrieved data | Cannot become essential to baseline or line-box stability at the current floors |
| Active `font-size-adjust` | No, Chrome 111 missing; BCD starts Chrome 127 | Also expresses a selected font metric target rather than the frozen blended appearance score; do not revive it as a replacement |
| `FontFace.loaded`, `FontFaceSet.load`, `.ready` | Broadly supported below floors | Useful for an optional browser collaborator/diagnostics; do not make ordinary CSS generation await them |
| `FontFaceSet.check` | API exists, but Chrome <120 has a documented local/nonexistent-family behavior difference | Never make its boolean an availability or selected-face certificate |

[CSS Fonts 5, size-adjust](https://drafts.csswg.org/css-fonts-5/#size-adjust-desc) scales glyph images, advances, baseline metrics and metric overrides. It leaves computed `font-size` and em-derived values unchanged. This is why a generated per-face alias can express different corrections within one stack, whereas a shared physical em cannot. It also explains why applying an already corrected alias through the existing physical-font-size path would normalize twice.

**Asset-free mode:** ordinary authored stacks remain valid. Generic families and installed family names do not identify stable bytes, a version, coverage, or a particular face. Build-time metrics can suggest likely fallbacks but cannot certify an arbitrary visitor's Arial/Segoe UI/Helvetica/Noto installation. No portable CSS primitive at these floors independently applies this library's exact blended correction to an unknown selected system face. Preserve ordinary rendering and report unverified source/selection.

**Supplied-asset mode:** exact bytes, face, measurement version and repertoire enable deterministic build output. For a capability tier that supports `size-adjust`, use independent appearance corrections, not a copied width-first algorithm. For core floors, a transformed font could in principle encode a correction in its own design geometry. That is research work, not an established repair: changing `head.unitsPerEm` alone changes interpretation across outlines, positioning, baseline tables and hinting, has integer/range limits, and needs static TrueType/CFF receiving and independent checks. A vertical-metric-only input preparation does not normalize glyph size. See portable text geometry for source-metric choices.

**Managed runtime mode:** a collaborator could choose a family and its physical correction together, but this changes when/how active sources are chosen and adds JS policy. It cannot replace the required SSR CSS path or silently override `font-display: optional`. Keep it an explicit future choice if desired.

Routine implementation can deliver the diagnostic schema and held-request driver before choosing transformed sources, a capability tier, or an optional managed switching API.

## 3. What the actual loading lifecycle guarantees

Primary sources: [CSS Font Loading Level 3](https://drafts.csswg.org/css-font-loading-3/), especially [matching/load](https://drafts.csswg.org/css-font-loading-3/#font-face-set-load), [check](https://drafts.csswg.org/css-font-loading-3/#font-face-set-check), [ready](https://drafts.csswg.org/css-font-loading-3/#font-face-set-ready) and [events](https://drafts.csswg.org/css-font-loading-3/#FontFaceSet-events); [CSS Fonts 4 display timeline](https://drafts.csswg.org/css-fonts-4/#font-display-timeline) and [display descriptor](https://drafts.csswg.org/css-fonts-4/#font-display-desc). Source snapshots retrieved 2026-11-24.

1. A face's display clock starts when the browser first attempts to use it, not when the stylesheet is downloaded or the oracle starts. During block, fallback metrics may participate in layout while glyphs are invisible. A held request therefore does not by itself establish visible fallback paint.
2. The temporary display fallback algorithm chooses an already loaded face; it must not itself trigger downloads for fallback fonts. A second webfont in the family list is not proof that it is available during the primary's cold-load hold. A first controlled witness can preload the supplied fallback, but must state that premise and separately test a cold/unavailable fallback.
3. `swap` has a very short block period and an unbounded swap period in the spec model. `fallback` has a limited swap period; `optional` can remain on fallback for that page. Browsers may tune durations and users may override policy. Do not assert that 100 ms or 3 s elapsed proves a phase, or force a swap because a face's promise fulfilled.
4. `FontFace.loaded` identifies one face's result. `FontFaceSet.load(font, text)` starts loading matched declared faces and rejects if any requested face fails; using a stack can request several families, changing natural loading behavior. Prefer exact controlled aliases and explicit specimen text when intentional preloading is part of a fixture. A successful load can return an empty list for no matches; retain the returned handles.
5. The optional `text` argument filters declared `unicode-range` intersections. It is not a proof that the downloaded file contains all those glyphs or that each glyph painted through it. Default text is one space; it is insufficient for subset-specific receiving. Empty text filters every face out.
6. `check()` can return true for nonexistent families or when every declared range excludes the text. Chrome 111–119 also differs on local/nonexistent names: [BCD](https://github.com/mdn/browser-compat-data/blob/main/api/FontFaceSet.json) cites [Chromium 40893726](https://crbug.com/40893726). Neither result is a portable selected-face detector.
7. `.ready` is a document/global quiescence promise, including relevant stylesheet/layout work; failure does not reject it. A fulfilled promise stays fulfilled, but a later loading cycle can replace the property with a new pending promise. Capture readiness by cycle, not as a once-for-page boolean.
8. `loadingdone`/`loadingerror` aggregate a loading cycle, not each face completion. The spec fulfills readiness before queuing those events. Independent role completion can occur much earlier. Do not make a model require one total ordering of promise callbacks, event tasks, layout and paint.

Browser implementation confirms why shortcuts are dangerous. [Blink `font_face_set_document.cc`](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/core/css/font_face_set_document.cc) updates layout when reading an already-resolved ready property because that operation can discover new loads. [WebKit `FontFaceSet.cpp`](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/css/FontFaceSet.cpp) handles face completion promises separately from global ready completion. Retrieved [BCD FontFaceSet data](https://github.com/mdn/browser-compat-data/blob/main/api/FontFaceSet.json) marks Safari loadingdone/loadingerror partial because handlers exist but events never fire, citing [WebKit 304091](https://webkit.org/b/304091). That supports retaining the existing ready fallback; it does not establish which Safari release fixes that issue or prove every WebKit build behaves identically.

### Bounded executed observation

`partial-order-probe.cjs` and `.json` in the raw research directory run two orderings in installed Google Chrome 158.0.8127.38 on this macOS host. Each history creates body and heading `FontFace` objects, starts both loads, holds both actual browser requests through Playwright interception, supplies exact Inter bytes for body, and returns heading HTTP 404. It observes promise outcomes and statuses only. The initial sandboxed launch failed before the probe; an approved elevated local-only run completed. No font/browser was downloaded.

| Checkpoint | Body promise | Heading promise | `document.fonts.ready` | Font-set status |
| --- | --- | --- | --- | --- |
| Both held | pending | pending | pending | loading |
| Body succeeds, heading held | fulfilled | pending | pending | loading |
| Heading fails, body held, reversed history | pending | rejected | pending | loading |
| Both settle, including heading failure | fulfilled | rejected | fulfilled | loaded |

This establishes the partial-order/readiness distinction for those histories. It does not exercise Typography or native-input synchronization, measure font geometry, establish selected-face paint, or provide cross-browser evidence. The native-input stale-alignment witness proposed by the prior review still needs to run through `observeControlInputs`.

## 4. Fitting, local sources and remaining reflow

[Capsize `createFontStack`](https://github.com/seek-oss/capsize/blob/master/packages/core/src/createFontStack.ts), [Fontaine generation](https://github.com/made-in-common/fontaine/blob/main/packages/fontaine/src/css.ts) and [Next local fallback metrics](https://github.com/vercel/next.js/blob/canary/packages/font/src/local/get-fallback-metrics-from-font-file.ts) are useful architecture references. Their observed formulas choose scale from average advance-width ratios, then divide vertical metric targets by that scale. Capsize supports subset-specific averages and prefers full/PostScript local names; Fontaine resolves file/URL metrics and caches them; Next's examined local helper uses a Latin frequency/space sample and fixed Arial/Times fallback metadata. These are layout-shift heuristics, not evidence for replacing the library's appearance law. Advance widths and visible glyph widths are different measurements.

Keep `S(face) = ((InterX / faceX) ^ 5 × (InterVisibleWidth / faceVisibleWidth) ^ 3) ^ (1/8)`, with each metric normalized by units per em. Keep the frozen corpus and current version. Fit source appearance through `S`; analyze residual word/space advances, kerning and wrapping separately. Do not multiply in a second width-fitting correction, alter glyphs nonuniformly, lower the reference size or increase line height to make movement disappear.

[CSS Fonts source selection](https://drafts.csswg.org/css-fonts-4/#src-desc) specifies full/PostScript-name matching for `local()` and disallows platform substitutions. [Font matching](https://drafts.csswg.org/css-fonts-4/#font-matching-algorithm) leaves installed-font availability dependent on environment and user settings. A local name can succeed without proving byte identity; a generic such as `system-ui` cannot be used as a named local face. Catalogue metrics are expected-source evidence, not remote machine attestation.

[Fontsource subset documentation](https://fontsource.org/docs/getting-started/subsets) and [installation documentation](https://fontsource.org/docs/getting-started/install) describe `unicode-range` splitting; [display documentation](https://fontsource.org/docs/getting-started/display) says its default is `swap`. Retain each subset file and range in the manifest. A Latin result must not certify Greek/Cyrillic/CJK/emoji or a base-plus-combining sequence. A newly inserted character can start a second load cycle; one text run can use several faces simultaneously.

Measure residuals using actual DOM line fragments/advances and paint: per-line breaks, paragraph height, neighboring block displacement, local baseline/frame offsets, clipping and fixed/content-control dimensions. Choose widths immediately around independently measured wrap thresholds, not only comfortable widths. CLS alone is inadequate: it can omit movement after user input and cannot explain whether a control's own frame moved or an upstream paragraph wrapped.

## 5. Resource graph and per-role synchronization

Reuse the existing `resource` and prepared-source `provenance` semantics; extend their graph rather than inventing a competing source identity or CSS owner model. Distinguish original source SHA/instance, served artifact SHA, CSS face alias/descriptors/range, actual request URL/outcome and role consumers. Face objects do not expose their source bytes/hash; runtime metadata claims must retain their origin. A manifest's requested source is not independently observed downloaded bytes.

Body and heading may share one face; one face may be composed of several subset resources; original and prepared input aliases may have different served bytes from one source. Gate actual unique requests, not an assumed count of two fonts. Shared requests cannot be independently released for each role, although separate face objects still have separate API observations. Warm-cache completion may produce no request in the current page. Record that path rather than declaring the fixture deadlocked. [Playwright routing disables HTTP cache](https://playwright.dev/docs/api/class-page#page-route): a warm-cache witness must use an actual cacheable HTTP server path without route interception, prime it deliberately, and retain server/browser evidence. A routed fresh-page result cannot certify cache reuse.

For an optional collaborator, observe owned face promises individually and coalesce refreshes for a rendering opportunity. Rejection should refresh/check the fallback state too. Retain global ready for initial/cycle catch-up and engine differences; do not rely only on loadingdone. Resample after later managed registrations and style/content changes. A one-time enumeration of `document.fonts` misses a face added while another is pending, and a cached face needs no new loading event. Passive diagnostics should not call `load()` merely to learn state: that can eagerly start resources and alter display policy.

Do not claim complete monitoring of arbitrary third-party CSS from DOM mutation alone: external stylesheets/imports and future usage can reveal new faces without a convenient head mutation. The first reliable domain is managed aliases with explicit manifest/registration identity. Preserve the source-boundary ownership rules in the scope/code dossier; a font resource is not a new CSS ownership boundary. Any observer promises for arbitrary authored CSS need a separate receiving design.

**Inline-code complication:** 5:3-normalized fonts retain different normalized lowercase heights. Consequently, normalizing every code face once cannot preserve its 0.92 relationship to whichever surrounding face currently paints. Required combinations are surrounding fallback/main × code fallback/main, plus failures/subsets. CSS does not expose the selected stack member as a custom property or selector. A separate contextual mechanism is necessary; body-only fallback fitting must leave this transition relationship explicitly unverified until it exists. Do not solve this by silently changing the global policy to x-height only. Code blocks remain independently normalized with their authored leading and horizontal overflow.

## 6. Proposed first oracle boundary, model and histories

This is a research proposal, not an adopted executable law or a readiness verdict. The installed oracle design/review skills, glossary and checklist v1 were read. Existing geometry/provenance laws can be strengthened without reapproval; a new numeric fitting promise, a transformed-source contract, or a new active-source policy needs a concrete law proposal when implementation begins.

Start with two small boundaries rather than one model of the browser:

- **Artifact boundary:** pure input model predicts original-versus-served provenance, supported source state, one correction, and unchanged authored reference/line-height/profile/semantic-spacing values. Preserve current compiler byte identity. A separate transformed-source proposal must state exactly which geometry/tables it changes.
- **Receiving lifecycle boundary:** a resource plan and role graph predict allowed resource outcomes and owned subscriptions. The driver supplies raw API state, returned handles, request identity, paint/geometry observations and checkpoints. A face becoming loaded does not predict that it paints. Display/selection remains an allowed/observed state unless the fixture independently establishes it.

Proposed owned public paths are `Typography.toJSON`/adapter generation for CSS and metadata, then `observeControlInputs` for the optional browser collaborator. No independent model should import production `fontScale`, family selection, code sizing, normalization-status or observer transition helpers. The existing corpus and trusted source anchors are inputs; derive the 5:3 score independently. A fresh manual synchronization is a useful second formulation for observer convergence, but compare its painted glyph/frame result too; agreement of two calls to one wrong sizing helper is insufficient.

A compact history grammar can start as:

```text
Plan := sources + face-to-resource edges + role-to-face edges + authored geometry
        + specimen + width + initial availability/cache facts + ordered actions
Action := mount | beginUse(role,text) | deliver(request,200,bytes)
        | fail(request,404|network|invalid-font) | changeText(role,text)
        | changeWidth(px) | registerManagedFace(face) | disposeObserver
```

Legality is structural: deliver/fail only a currently held request, exactly once; role/source edges name existing identities; warm-cache histories need no fabricated request; disposal can occur before any delivery. Nearby invalid control: deliver a nonexistent/already settled request. `optional` histories must allow a request never to start. This grammar is a proposal; the initial finite domain should be exact static normal-400 Latin sources and named sizes/widths. Other styles/scripts/instances remain explicit extensions, not silent exclusions from a broader claim.

Required constructed histories and checkpoints:

| History | Checkpoints that distinguish it |
| --- | --- |
| Exact fallback established available; primary held then success | SSR packet; held request/pending promise; independently established visible fallback; primary delivery; post-face rendering opportunity; final ready |
| Same, primary 404 or invalid font bytes | Failure receipt and per-face rejection; continued visible fallback; final globally loaded state that still contains failure evidence |
| Body/input alias succeeds while unrelated heading/code stays held; reverse order | Each partial settlement before global ready; automatic input alignment versus fresh explicit normalization; local frame/baseline versus page displacement |
| Shared body/heading face | One delivered request updates both consumers without inventing a second request |
| Fallback unavailable or wrong/missing measurements | Ordinary output remains possible; diagnostics remain unverified and name missing evidence |
| Cached repeat | Owned promise already fulfilled; no assumption that loading events or network interception occur |
| Observer disposed during hold | Later completion cannot reapply owned styles/listeners or cancel another observer's ownership |
| Managed face/content/subset added during existing cycle and after a ready cycle | New face is observed; explicit text/ranges prevent one-space false assurance; new ready epoch captured |

A visible-fallback witness should combine exact known available bytes, a genuinely held primary, distinguishing glyph/advance specimens and same-browser direct fallback reference paint. Computed `font-family`, canvas alone, `check()` or a fulfilled load alone is insufficient. Chromium platform-font instrumentation can supplement that witness, but it is not a portable product primitive or a Safari/Firefox receiving substitute. Keep a blocked-paint/unknown-selection state instead of calling setup failure a pass.

Proposed source faults and rejecting checkpoints:

- Keep primary physical scale during established fallback: Josefin Sans/Inter distinguishing correction at the visible-fallback checkpoint; Inter/Inter alone cannot reject it.
- Apply a compiled correction twice: loaded alias glyph-size witness while reference size and line height remain authored.
- Mark all roles loaded from ready/check/set status: held resource, missing-family/range and failure histories must retain independent states.
- Await only global ready or loadingdone: input alias settles while heading remains held; intermediate synchronization comparison rejects stale alignment.
- Correlate all role resources or ignore prepared served identity: shared-versus-independent histories distinguish them.
- Read primary surrounding x-height while fallback paints: four inline-code combinations once a contextual mechanism exists.
- Reduce line height, paragraph gaps, profile reserve or frame padding to hide swap: authored-token/frame observations reject it even when page height looks steadier.
- Forget new faces or restore after disposal: late registration/cached completion/disposal history rejects it.

First implementation must retain fixed and random campaigns with equal budgets, constructed reach, calibrated wrong traces, a source fault through registered checks, direct replay and first-failure-preserving cleanup. A native-input fix needs RED on unchanged code before repair, then GREEN and original-fault rejection. No such results are claimed here. The two-boundary decomposition avoids inventing browser-selected-face state in the model; if proposed laws grow past five or branches exceed their laws, apply the design-grammar review before implementation.

## 7. Decisions and next experiment

Genuine decisions with concrete consequences:

1. **How to express core per-face scaling:** authorize a separate supplied transformed-source artifact, offer a narrower enhanced capability tier while core remains unverified, or add an explicitly optional managed switching collaborator. Current floors and SSR requirement remain fixed unless the user explicitly changes them. Diagnostics can proceed now.
2. **Which initial fallback availability premise the product supports:** a supplied/preloaded known face, an embedded face, or best-effort local metrics. These differ in network/HTML size and what can be verified. An embedded or preloaded face still needs cold-load paint evidence.
3. **Any future fitting tolerance:** use measured residual distributions and named specimen/platform scope. Generic “zero movement” or “strict” approval is not a useful decision. Existing authority already says minimize movement and report residuals.
4. **Inline-code fallback contract:** an exact active-source relationship needs contextual selection machinery; decide that mechanism before promising all four combinations. Loaded-state relationships and the frozen general appearance policy stay intact.

Routine choices do not require new approval: separate diagnostic fields, resource graph bookkeeping, per-owned-face subscriptions with cleanup, event-driven held-request gates, raw-error retention, source hashes and ordinary SSR output when evidence is absent. Do not add an approval stop merely to preserve already adopted geometry.

**Next bounded experiment:** render one production prepared text input and a fresh manual-normalization twin with known exact body/input/heading assets. Hold prepared input alias and unrelated heading independently; release the alias while heading stays held, compare local glyph/frame/padding/selection/caret and both observers, then fail heading; repeat reversed and dispose one observer while held. Confirm paint and relevant alias identity before attributing a difference. One engine first, then the same driver through declared browser acquisition routes. This directly resolves the remaining observer hypothesis without rerunning old general fitting studies.

**Implementation-ready sequence:** land diagnostics/identity design and the held-request receiving route; prove the first visible supplied fallback; implement one body fallback with the selected portable primitive; preserve current loaded/SSR laws and report wraps; extend to independently loaded heading/code/prepared-input resources only with distinguishing partial-order histories. Cross-OS local fonts, variable/CFF/real italic, script mixtures and exact active inline-code fallback remain named limits until received.

## 8. Evidence inventory and limits

Raw work is in the parent chat's `work/future-research-20261124/fallback-lifecycle/`: public source snapshots, `sources.json` with URLs and SHA-256, `local-source-hashes.json`, and `partial-order-probe.cjs`/`.json`. Public source links above were read on 2026-11-24; moving branch URLs should be pinned to revisions when implementation evidence is published. Failed initial raw-path lookups and a blocked unpkg HTTP retrieval are retained as acquisition failures, not source or product findings; the Fontaine source was then read from its current `packages/fontaine/src` location.

The only new executed browser evidence is the two-ordering Chrome lifecycle probe. No loading geometry claim, font fitting score, native-input defect, mutation result, accepted oracle law, Safari/Firefox/Windows behavior or complete fallback promise was established by that probe. Earlier font loading geometry remains historical where it used the replaced normalizer. The dossier's numerical tolerances and transformed-font algorithm remain deliberately unspecified pending the next bounded receiving work.


Retained bounded evidence copies: [this topic’s scripts/results](probes/fallback-lifecycle/). Read the [probe-use notes](probes/README.md) before rerunning; historical paths/outputs and limits are intentional.
