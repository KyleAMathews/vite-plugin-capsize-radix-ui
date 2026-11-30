# Typography engine backlog

Canonical source: `~/programs/typography-next/TODO.md`. Updated November 29, 2026.
This includes the longer roadmap; the overnight queue is only the next batch.
Unchecked items are unfinished, even when exploratory prototypes exist.

Fresh-agent entry point: [November 29 handoff](docs/HANDOFF-20261129.md). It lists completed work, findings and remaining tasks. The latest unfinished coding request is a quick generated-CSS repetition cleanup.

## Continuation — November 29

The [earlier overnight plan](docs/overnight-plan-20261129.md) records the broader compatibility, loading and platform queue. The subsequent request for a quick CSS cleanup is the immediate coding priority. Independent oracle review follows each implementation step.

- [x] Repair shadcn project row headers to use native cell styling and padding; remove the table scrollbar without hiding overflow. Rebuilt demo, types/format pass; verified in the actual Twin Peaks in-app view with classic scrollbars. Include scrollbar gutter width and descendant bounds in future overflow checks: rounded scroll/client heights alone missed this case.

- [x] Fix the shadcn app-tab underline creating a vertical scrollbar; rebuild the demo. Chrome/WebKit: 24 geometry and eight keyboard scenes pass. [Evidence](docs/evidence/demo-tabs-browser-targets-20261129/README.md).
- [x] Use Browserslist `baseline widely available` for routine tests, intersect adapter targets with host minimums, and keep durable core typography support independent of that test window. [Policy](docs/browser-support.md). Earlier invented core floors are superseded; portability repairs remain open.

- [x] Adopt the independently reviewed MUI native color/responsive-leading repair and its maintained receiver. Native palette, label leading and explicit requests retain priority; authored typography stays responsive. [Evidence](docs/evidence/mui-responsive-ownership-20261129/README.md).
- [x] Archive bounded original/prepared-font receiving on macOS Chromium/WebKit/Firefox and Linux Chromium/Firefox: 48 geometry/raw-control cases per browser, eight fitting paint comparisons without ink loss. Keep the invalid first Linux Firefox paint comparison separate. [Scope and results](docs/evidence/prepared-font-platform-20261129/README.md).
- [x] Add explicitly experimental `prepareStaticFontAsset`/`prepareStaticFontFamily` build APIs, repair pooled codec ownership and valid empty-table rejection, preserve final-byte measurements and native-input bytes. Canonical628asset+80family+20concurrency checks, builds, types/lint and packed-artifact receiving pass. Family/empty-table reviews close; codec review remains provisional. [Evidence and limits](docs/evidence/experimental-static-fonts-20261129/README.md).
- [ ] Close the codec final-verification decode timing coverage gap (selected source faults8/9), broader asset-parser automatic gaps and provisional review. Do not describe the experimental helpers as fully audited or as a browser-compatibility fix.
- [x] Bind prepared families through authored theme/font labels, contexts, responsive settings, DevTools and MCP; add the actual App CSS/prepared comparison. Canonical248metadata checks and35App checks per modern engine pass. Demo rebuilt with39prepared/protected groups. [Evidence and limits](docs/evidence/prepared-font-binding-20261129/README.md).
- [x] Receive a bounded supplied-fallback hold/success/404 comparison for original/prepared sources. Exact-source paint matches; apparent-size error improves while residual rewrapping remains. This is research, not a zero-movement law. [Report](docs/evidence/prepared-font-binding-20261129/fallback/README.md).
- [x] Receive prepared native-input partial completion/disposal in a maintained minimal Chromium receiver:22prepared checks,75original neighbors,85driver-fidelity checks. A known fallback forces a real1.5pxupdate; automatic completion/release faults are rejected. One internal-flag survivor remains open; no broad paint/adapter/platform claim. [Evidence](docs/evidence/prepared-input-loading-20261129/README.md).
- [ ] Extend prepared input/body fallback receiving to real adapter CSS, selected-font failure, cold/warm cache and other browsers/OSes.
- [x] Probe a block-only symmetric metric variant over final prepared bytes: Firefox153passes96leaf/mixed/larger-inline geometry and spacing cases; Chrome still has outside-edge mismatches. Independently audited payload preservation and corrected sensor controls. This is research, not a production compatibility repair. [Report](docs/research/legacy-symmetric-20261129/README.md).
- [x] Resolve the received Chrome fallback rounding in an isolated candidate using real Chrome 125/132 binaries. All 240 held-out block cases per engine pass in Chrome 125/132, Firefox 153 and WebKit; actual generated semantic/Radix/MUI CSS passes 576 block, 144 first-inset, 432 gap and 144 inline-code-size relations. Explicit round-support guards and independent review pass. [Evidence and limits](docs/research/portable-round-20261129/README.md).
- [x] Wire private ordinary/block prepared variants into the production compiler, contexts and inspection; preserve ordinary/protected control faces. Receive block geometry, native inline roles, nested lists, context/width transitions, merged frames and protected editor sources before enabling the prepared App path without native trim. Demo rebuilt with39ordinary/block groups and76block assets. [Evidence and limits](docs/evidence/portable-block-20261129/README.md).
- [x] Replace role-specific block/input binaries with one protected physical resource per face. Block metric aliases reuse its URL; input binding is automatic. Both CSS-sizing and UPM-sizing builds preserve the source/geometry contracts. New Node and real-browser receiving enforce resource sharing; current evidence: [single-resource slice](docs/evidence/single-font-resource-20261129/README.md). The preceding block-binary record describes the superseded implementation.
- [ ] Resolve the remaining Firefox126 `@scope` boundary and receive the rest of the routine browser/OS floors. The portable block backend passes Chrome125/Firefox153; it does not remove unrelated CSS support requirements. Preserve nested-scope isolation rather than dropping it for older engines.
- [ ] Extend the portable path to independently requested larger inline leading and real fallback loading/failure/cache histories; keep authored sizing/leading/profile relationships unchanged. Then resume CSS reduction.
- [x] Extend the shared-resource helper invariant receiver to contradictory zero-ascent ready input (`block-font-asset.ts:M25`): property `block-metrics-positive-ascent` in `oracles/single-font-resource.oracle.test.ts` kills `ascent < 0` and a removed guard (2026-11-30).
- [ ] The authored CLI heap failure remains open audit work. [Limits](docs/evidence/single-font-resource-20261129/README.md).
- [ ] Close the11carried sampled metadata/parser gaps from the block-variant work, including ordinary inspection checker shape errors and internal block preparation failure histories. The explicit transport ownership gap is fixed; no full automatic artifact audit is claimed. [Gap record](docs/evidence/portable-block-20261129/README.md).
- [x] Adopt independently reviewed native inline-leading and nested-emission behavioral receivers. Canonical18geometry+21source checks, types/lint pass; strict tolerances retained. [Evidence](docs/evidence/css-sharing-checks-20261129/README.md).
- [ ] Finish remaining responsive CSS-sharing enforcement gaps: retained133kills/108survivors, including39allowed alternatives, two unapplied removals and67unresolved gaps. No fresh whole-campaign claim. Candidate reductions remain58%Radix/41%BaseUI for three snapshots, single-snapshot output unchanged. Candidate stays isolated; broader coverage and the50×goal remain open.
- [x] Rebuild package, standalone DevTools and demo after the MUI adoption. Canonical receiver33/33, types/lint and packed-artifact SSR/strict-type checks pass. The isolated packed consumer reused prior installed dependencies after offline cache misses and npm503; a fresh dependency install remains unverified. No new version was published.

## Overnight queue — November 28

- [x] Add explicitly selected installed Firefox/BiDi receiving while retaining pinned omission. Full1056identity tests and independent review pass; exact161/153live receipts and automatic mutation limits: [evidence](docs/evidence/stock-firefox-receiving-20261128/README.md). This enables current-product testing; it is not a typography compatibility repair.

[Ordered work plan and delivery criteria](docs/overnight-plan-20261128.md): shared normalization/asset handoff, bounded rendering repairs, narrow CSS sharing, available platform/fallback receiving, then rebuilt demo and a concrete report. Independent oracle review follows each implementation slice; blocked new choices do not stop independent tasks.

## Asset/CSS follow-up — November 28

[Report, comparison image and compressed receipts](docs/research/compatibility-20261128/asset-followup/README.md). Final47-file engine snapshot matches canonical source; no special asset-normalization runtime flag is needed when final bytes are measured. No production/old-floor/OS certificate or release followed.

- [x] Extend compact/regular/extended leaf/profile and real semantic/Radix/MUI mixed-inline receiving. All108modern asset leaf cases and108original/CSSneighbors pass;42fitting clipped specimens retain ink. Per-font hybrid body-asset/code-CSS works in these finite histories.
- [x] Add glyph-advance/raw-font controls after independent review: all48original/remeasured-asset observations match direct controls;32non-Inter skip/double faults differ. These are probe controls, not registered oracle kills.
- [x] Compare108original/outline-baked appearance cases at DPR1/2. Design remains recognizable but pixels/widths differ; Josefin often has~2.7%less ink. No new optical-equivalence or ink-mass rule. A header-only UPM variant also retains raster differences; neither asset implementation is selected for production.
- [ ] Carry the Firefox161MUI larger-inline/tighter-leading witness into the shared integration oracle: asset matches Inter; original CSS has~.567px less exterior height over3lines. Keep arbitrary ratio screens distinct from actual law failures.
- [ ] Formalize transforming-artifact/provenance/family handoff and original-versus-prepared evidence. Prefer feeding accurate final measurements through the existing engine. Preserve byte-preserving compileFontSource.
- [ ] Repair the older-engine fallback: common Inter metrics plus simple pseudo margins still miss existing endpoint tolerances. Native trim on Playwright153is unsupported. Scope/property/unit dependencies and Windows/Linux hinted-renderer checks remain open.

## Current research update — November 28

Three requested `claude -p` agents completed isolated executable prototypes. [Findings, counterexamples and receipts](docs/research/compatibility-20261128/README.md). No production source or frozen study was changed in this research round.

- [x] Distinguish installed Firefox161 from pinned Firefox153: the unchanged demo passes24smoke histories on161;153still fails native trimming. This is a version diagnosis, not complete browser certification.
- [x] Independently challenge the CSS-guide and CSS-size candidates. Compact16px/1.45guides fail exact boxes. The broad size patch regresses standalone sizing and responsive hex colors; do not adopt it wholesale.
- [x] Replay symmetric-metric font aliases:144/144held-out Firefox leaf cases meet existing geometry tolerances. Native inputs, mixed roles, old Chromium and other OSes remain unverified.
- [x] Prototype native Radix/MUI CSS with retained appearance-normalized Inter-metric assets:117prepared-face observations match Inter geometry across Chrome151/Firefox153/WebKit26.5. Original-font controls expose text-baseline differences; control/input frame heights already matched. No input paint/caret/profile certification.
- [ ] Receive a distinct transforming-font preparation/adapter handoff under artifact identity, family/weight/style/subset ownership and once-only-sizing laws. Existing compileFontSource remains byte-preserving. Preserve appearance weights and theme settings; count transformed assets separately from CSS.
- [ ] Settle the older-engine exact-box rendering surface using compact, large-inline and nested cases. An optional SSR renderer was proposed; the question is pending. Do not weaken exterior/profile laws or require it for native Firefox161.
- [ ] Remove critical unsupported scope/property/unit dependencies and test actual declared floors. Old Chromium111acquisition failed through the gateway; current-engine forced fallbacks are not old-version evidence.
- [ ] Promote only independently received CSS-sharing slices. The narrow interner reduces Radix three-snapshot raw output1,039,374→440,889bytes and BaseUI117,066→69,061; shadcn unchanged, MUI core/native2,131,186→2,083,459. Bounded Radix differentials and helper/color counterexamples pass; owning oracles and review remain. This is not50×.

## Current continuation — November 25

Kyle's latest direction supersedes the older sequential queue: set unresolved decisions aside, fix concrete bugs and reduce CSS while blocked portability/platform work remains logged. Oracles enforce observable guarantees, leaving production representation free. Browser floors and the original 50× targets remain unchanged. Publish another tested experimental snapshot when the clear authorized queue is exhausted.

Completed: mixed-scope measurement-model repair, native inherited-face sizing, same-element MUI physical sx sizing, same-element CSS sharing, and local code-capture templates. The demo has been rebuilt. Source-ratio simplification is also complete. Active: native control source/code sizing repair, further emitter reductions and facade/lifecycle receiving. Keep prior evidence and frozen sizing studies.

## Earlier priority order — November 24

Active implementation gates: [implementation queue](docs/implementation-queue-20261124.md). Blocked decisions/help: [decision log](docs/decisions-needed.md). Emitter architecture and fixed byte targets: [CSS reduction plan](docs/css-reduction-plan.md).

Research dossiers for this queue: [future-work research handoff](docs/research/future-work-20261124/README.md). Research notes are proposals/evidence, not adopted new laws.

1. [ ] Finish Firefox/browser compatibility under existing geometry/paint laws.
   - [x] Diagnose native caret capture: Gecko protocol snapshots omit carets even in plain inputs. Use compositor capture with native presence/removal controls; independent fractional/placeholder48-capture challenges pass on Firefox153/157. Actual macOS and Linux Firefox157 suites each pass32checks; registered isolated source mutation and both real-DOM host calibrations reject hidden carets. Automatic external-build mutation transport remains a separate reported harness gap.
   - [x] Centralize receiving acquisition across controls/focus/font/code/composition/prose/headless/demo drivers. Explicit paths/products are preserved; omitted browser uses the pinned Playwright build. Retain history isolation/cancellation and warm browser rotation.
   - [x] Repair portable CLI's transitive TypeScript import and remove obsolete cap-adjustment requirement. Record it diagnostically; keep actual scope/textBox requirements visible.
   - [x] Repair code oracle browser-selector drift and controlled prose-cache mock. Independent before/after real-italic Firefox route and201controlled-history checks pass.
   - [ ] Replace critical CSS primitives unsupported at declared floors. Concrete current witness: repository-pinned Firefox153 records textBox=false; explicitly selected Firefox157 supports it. Do not raise floors or call unsupported receiving passed. Keep source-size/line-height/profile/spacing laws unchanged.
   - [x] Receive the frozen original-font leaf geometry experiment in actual Safari27 using a self-reporting loopback page through native UI.192/192continuous cases pass at unchanged0.05px; rounded rival fails172/192. Two independent reviews, exact fonts/licenses and explicit UI/metadata limits are archived in docs/evidence/native-safari-20261124/README.md. This does not complete the broader portable CSS or actual-platform gate.
   - [x] Repair integration fixture/reference modes: omitted reference uses bundled deterministic SSR metrics; explicit incomplete custom references remain unverified. Full integration/control/composition/spacing campaign1735/0, final targeted controls20/0, and separate final semantic/shadcn utility campaign666/0. Missing source, cap/ex and tracking-context premises remain explicit; only product CSS change is reference-sized MUI gutter spacing. Independent reviews and source intervals: docs/evidence/integration-repair-20261124/README.md.
   - [x] Repair the two remaining hardcoded native-input browser acquisitions. Controlled caller44/44, helper603/603,8owned mutation kills/zero owned gaps;457unowned warnings remain separate. Two independent reviews: docs/evidence/input-acquisition-20261125/README.md.
   - [ ] Resolve Firefox callback-count trace determinism and the cumulative20callback cutoff. Final-source frame41/42/decorated97/97; earlier cap21records remain visible. Passive diagnostics do not establish a self-loop. No cap/trace weakening applied.
2. [ ] Receive the same laws on macOS/Linux/Windows with exact font/source/license inventories, then native Windows Edge and actual Safari; broaden DPR/zoom after DPR1. Build a clean bounded receiving snapshot; never ship local credentials, browser profiles or the feedback log. Linux Firefox157 now passes32caret and92BaseUI source-paint checks against the exact102-font inventory, including all39demo families for paint. These finite DPR1/static400normal results do not certify an OS. No Windows execution claim yet. Evidence: docs/evidence/compatibility-20261124/README.md.
   - [x] Receive bounded original-font leaf experiments on Linux Chromium156and Firefox157. Preserve original Firefox80/192baseline failures and failed nearest rival32/192; a source-motivated FreeType-path candidate subsequently passes a separately frozen288-case holdout. Two reviews; no production/backend-selection/floor/OS-causation claim. Evidence: docs/evidence/linux-portable-leaf-20261124/README.md.
   - [ ] Evaluate the source-predicted reversed baseline-wrapper form against real prose/native integrations. Four cases and later DPR2/size/128-line cases pass in Chrome/Firefox/WebKit; markup, semantic/selection behavior, margin bounds, older floors, other fonts/OSes and paint remain open. Preserve earlier rejected forms. Evidence: docs/evidence/portable-composition-20261124/README.md.
   - [x] Prepare and independently review the Windows receiver locally:189/189checks,13authored law rejections; exact helpers in tools/windows-receiving and inactive draft in docs/windows-receiving. Current700-file/102-font archive passes actual local transport. Hosting/transfer and native execution remain open.
3. [ ] Add fallback loading/failure/partial-order diagnostics and explicit measured fallback normalization after portable primitives are settled. Preserve authored geometry, source provenance and provisional5:3appearance policy. Prepared native-input bindings reuse the final primary resource; legacy input-only helpers are separate. Report residual wrap/movement; unknown system fallback stays unverified. Existing old cap-height experiments are historical.
   - [x] Repair selected-face completion before unrelated font-set readiness, including bounded late registration and disposal. Final75/75checks, independent386purecontrols/59calibrations, original1.5pxsourcefault rejects. Final-source Chrome/WebKit139/139each; Firefox138/139. Idle loaded-face registration and automatic browser mutation transport stay open: docs/evidence/partial-font-refresh-20261125/README.md.
4. [ ] Continue independently verified invariant CSS and responsive-emission reductions while blocked compatibility/fallback work stays logged.
   - [x] Add a reproducible actual-CSS size harness, including native MUI SSR. Original three adapter baselines reproduce exactly; MUI core+SSR baseline5560204bytes, full raw50×target111204. No reduction yet. See scripts/measure-typography-css.mjs and docs/evidence/css-size-20261124/README.md.
   - [ ] Prototype shared structural/context receivers under existing scope/override laws. The new hybrid research preserves19finite cases without changing MUI configuration, but is not a full adapter implementation: docs/research/future-work-20261124/mui-layer-handoff-and-hybrid-research.md.

Latest exploratory/review evidence: chat work/compatibility-20261124. Detailed results and limits belong in docs/evidence/compatibility-20261124 when this slice is finalized. Earlier unchecked roadmap entries below are historical work items and may be superseded by newer dated evidence; the current continuation section above controls available independent work.

## November23 spacing / SSR repair

- [x] Base general rhythm, shared/native layout tokens and prose gaps on normalized body size; preserve actual line height, density and profile compensation.
- [x] Retain deliberate insets: lists/quotes1.5R; prose tables1R inline/.75R vertical. Document tokens and theme skill.
- [x] Compile default Inter normal leading from bundled metrics during SSR without DOM measurements. Remove the demo's measurement prerequisite.
- [x] Review with independent oracle agents; exercise helpers, contexts, adapters and all12themes across Chrome/Firefox/WebKit. Evidence: docs/evidence/body-size-rhythm-20261123/README.md.
- [ ] Repair nested bare-list baseline composition at zero gap/inset and tight profile. Reproduced identically on the pre-change source: size12, leading1, tree=list→bare-list gives baseline16.34375 versus raw Inter10. Retained replay in this slice's evidence; avoid hiding it with a looser tolerance.
- [x] Migrate older headless physical/reference receiving assumptions;312checks pass in the later correctness slice below. The earlier138passed/102failed was an obsolete-premise run, not a browser-sizing defect.

## Approved overnight queue

1. [x] Cancel and isolate timed-out asynchronous browser histories; preserve
       primary/cleanup failures and verify a following history stays clean.
       Evidence: docs/evidence/browser-history-20261122/README.md.
2. [x] Extract shared integration/compiler and real-component fixture registration
       without changing existing Radix/MUI relationships.
       Evidence: docs/evidence/integration-registration-20261122/README.md.
3. [x] Implement and review the initial **Base UI** adapter: semantic HTML plus
       real Button/Input/Dialog receiving the same role, composition, scope and
       control laws. Evidence: docs/evidence/base-ui-20261122/README.md.
4. [x] Implement initial **shadcn** through shared contracts: pinned Radix-backed
       new-york-v4,604checks and66/66faults. Add Base UI/shadcn to the same demo;
       actual wrappers/compiler74checks and3/3selected review faults,36mobile/
       desktop routes. Evidence: docs/evidence/shadcn-20261123/README.md.
5. [x] Extract reusable live typography devtools from the demo; retain fixed
       styles and host-owned compilation/evidence. State21checks/7faults; panel
       markup72checks/3selected original faults; independent real-client review.
       Evidence: docs/evidence/devtools-20261123/README.md.
6. [x] Add read-only MCP typography inspection, warnings and change previews,
       then theme selection/design skills using the same model.

Run independent oracle-review agents after every implementation slice, evaluate
findings and fix confirmed issues before moving on. No font-size algorithm change
is required for this queue. Preserve the frozen human study and current sizing.

## Current status and dependencies

- **Standalone DevTools shipped:** optional `typography-next-devtools` bundles Radix/runtime dependencies and contained styles; existing main subpath uses the same bundle. React18/19 are the only peers. Release `typography-next-preview-20261123-03`;40 new checks plus93 existing panel/state checks,10 retained packaging mutants and the additional reference-only alias fault rejected; clean installs/SSR/types/Chrome receiving pass. Evidence: docs/evidence/devtools-package-20261123/README.md. Browser-floor lint still fails1078 findings; stable compatibility work remains open.

- **Native inputs:** reference placement and finite loaded editing/paint checks pass in Chromium/Firefox/WebKit. Optional protected static-source/family binding is implemented for Radix/MUI/Base UI, with shadcn decorated-input geometry explicitly unverified. Complete all-font/browser/DPR/OS coverage remains open; see the protected-input update at the end.
- **Control validation:** complete shared-control certification remains open. The earlier459passing/4failing report predates the portable font-size and measurement-premise repairs; it is not a current verdict. Do not treat that old Source Serif original-size/cap measurement mismatch as an established browser font-size bug. Current reference-role, normalization and protected-input evidence is recorded separately.
- **Core normalization repair implemented:** standalone createTextStyle now uses
  ordinary physical font-size while preserving authored reference leading/profile
  reserves. Full Chrome671checks pass twice across102actual faces and five order
  patterns;2001geometry/theme/premise neighbors pass; selected Firefox/WebKit49each
  pass. All8generated text-style and38owned normalization faults reject, plus the
  retained original mechanism and authored measurement faults. Two independent
  reviews, tsc/lint/package build pass. Evidence:
  docs/evidence/font-size-repair-20261123/README.md. Portable sizing and reference-role fixes were carried through the adapters/demo and published in preview.5. Raw CSS stays physical by Kyle's decision; library sizing supplies normalized reference sizes. Complete native paint and stable browser coverage remain separate open work.
- **Apparent font size:** both crossed-follow-up exports analyzed. The frozen
  62.5% actual-x /37.5% visible-width geometric blend still predicts these new
  choices better than x-height-only for each observer. No consistent shared
  Source Code Pro size effect; phrase/context remains relevant. Kyle approved provisional adoption on November23; production now uses this blend. The third study remains frozen; see docs/apparent-size-law.md and docs/evidence/apparent-size-20261124/.
- **New-family validation ready:**8families outside all12original measurement
  families,256matches+8controls,16/28px crossed with2fresh phrases. Frozen scoring
  includes development-calibrated and common-slope comparisons. Public study:
  https://gisthost.github.io/?70955e194292678350230841c7e37948
  Post-study DOM prose/code specimen is bundled. Source/design/reporting records:
  /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/outputs/font-size-validation/
- **Study freeze:** preserve both previous studies and the new validation's
  design, assets, sessions, geometry weights and scoring until results arrive.
  Human-data analysis precedes any production law/adoption proposal. Primary
  analysis code is in chat work/font-size-validation/score.mjs; research reviews
  and repaired visibility/interruption/context witnesses are recorded beside it.
- **Product principles:** font swaps should be as easy as color swaps; expose
  relationships and compile precise CSS. Keep visible size, authored line height,
  semantic spacing and glyph-protection envelopes separate. Never silently
  increase line height or shrink text to hide collisions.

## Full implementation and research backlog

- [x] Install Stylelint16.26.1 and stylelint-no-unsupported-browser-features8.1.2,
      with explicit host browser targets, actual built/emitted adapter CSS,
      measured/normal-reference and source-compiler fixtures. Gate calibrations
      cover plugin misses, lexical variants and malformed/configuration errors;
      independent review findings retained. `prepublishOnly` runs `lint:css`.
      Current gate is RED; do not interpret installation as portability repair.
      Policy/evidence: docs/browser-support.md; css-compat-20261123.
- [ ] Repair critical CSS portability: text-box geometry, @scope boundaries,
      @property relative-code lengths, cap/lh units and source-font descriptors.
      Keep existing exact geometry, native margins, nested/reentrant themes,
      portals and code/emphasis laws. Missing native baseline facts cannot be
      guessed from x/cap outlines. Do not replace scope ownership with invalid
      tokens or naive ancestor exclusions; reviewed probes show both fail.
- [ ] After normalization/portability GREEN and reviewed receiving evidence,
      build/pack and install in an independent consumer; verify optional peers,
      ESM/CJS/types, CSS and build/devtools entries. Publish an immutable preview
      snapshot for experimental testing under Kyle’s explicit authorization; stable portability remains a separate blocker. Previews published through November23; latest status is in PREVIEW.md.

- [x] Repair normalization oracle first: direct original-size source advance,
      raw PNG receiving, size/node histories, accepted ordinary-font-size form,
      authored leading, and independent oracle reviews. That step was an enforcement/instrument repair; the later production sizing repair is recorded above.
- [x] Replace font-size-adjust normalization with portable ordinary font-size
      while carrying authored Inter-reference size explicitly for line height,
      semantic spacing, profile reserves and native control geometry. Preserve
      exact face identity, once-only emphasis/code normalization and missing
      evidence status. Run actual four-host receiving and retain original RED
      as a mutant after GREEN; optional asset compilation is not a prerequisite. Implemented in the portability/correctness slices; exhaustive browser support remains separate.
  - [x] Repair standalone physical-size handoff and profile/leading neighbors;
        original actual browser defect retained as mutant; full scoped mutations
        and two oracle reviews complete. Evidence: font-size-repair-20261123.
  - [x] Resolve custom-size boundary: recorded utility law treats raw inline
        fontSize18.5 as reference size. Kyle approved2026-11-23: raw CSS
        stays physical; theme/native size props/style helper supply normalized
        reference size. Do not weaken or drop explicit override histories.
  - [x] Publish absolute reference sizes plus exact face factors across semantic,
        Radix/MUI/BaseUI/shadcn roles, controls, native tokens and scopes/portals.
        Preserve relative sub/sup and code once-only behavior; avoid same-node
        em/reference-length/font-size cycles. Replay native input/editing/frames.
  - [ ] Replace raw CSS-em/magnified-cap receiving assumptions with original-size
        whole-run source-shaped advance. Control tracking/casing/kerning and keep
        physical size, verified reference size and nominal publication distinct.
        Failed measurements must not downgrade to missing evidence; style probes
        do not certify original-node paint or anonymous native editor glyphs.

- [x] Add optional build-time exact static font-source compiler and Node entry,
      preserving once-only normalization, original bytes/provenance and authored
      layout. Independent source/browser/packaging reviews; static454checks,
      149/149faults; each Chrome/Firefox/WebKit receiving95checks/3selected faults,
      no gaps/replay variation. Evidence: docs/evidence/font-source-compiler-20261123/.
- [ ] Compose compiled sources into exact family/weight/style/subset and role
      handoffs for Typography/adapters, then replay the original SourceSerif MUI
      control regression. Per-face artifact support is complete; automatic
      theme/adapter/code-role wiring is not. Define aggregate selection/evidence
      and once-only consumer oracles before integration. Keep missing native
      weights and variable/subset evidence explicit; no silent synthetic guarantee.
      Scratch family/code prototype:96observations/0failures and72retained
      double-correction witnesses; proposed manifest→theme/adapter laws in the
      chat output font-source-handoff-plan.md await boundary review.
- [ ] Investigate fractional-size Firefox Canvas ideal-measurement quantization.
      Original-size SourceSerif alias/raw metrics agree within existing tolerance,
      but at17.142857px the64xideal differs by.05849px versus.03pxlimit; scaling
      does not converge uniformly. Preserve independent actual-size evidence,
      frozen study and all thresholds. Raw probe and exact source in the font-
      source compiler evidence; no arbitrary-fractional ideal certification.

- [ ] Design and run **cross-OS typography testing** on macOS, Windows and
      Linux, in addition to the browser-engine matrix. Pin exact font bytes and
      face instances; record OS/browser versions, DPR, zoom and font-loading
      state. Separate portable size/line-height/composition/control laws from
      platform-specific rasterization and native-editor behavior. Include real
      Safari/macOS and Edge/Windows receiving checks, fallback/system-font
      substitution and representative CI artifacts. Choose practical runners
      and baselines; do not require pixel-identical text across operating systems.
      Initial runner/premise/comparison design: docs/cross-os-testing.md.
      Portable Node24 launcher now records exact receiving fonts/source/browser
      premises and reuses the full shared native-spacing oracle. Initial macOS
      Chrome receiving passes165checks and rejects its retained spacing fault;
      final reviewed loader/cancellation/error-classification rerun also passes165checks
      and rejects1/1fault with0nondeterministic routes. Evidence:
      docs/evidence/cross-os-20261123/README.md.
      Reviewed updated-source macOS Firefox157 and Playwright WebKit26.5 each
      pass165checks, reject the retained fault and have0replay variation. Latest
      macOS Chrome157 and real Ubuntu24.04/arm64 Chromium156 each pass165numeric
      checks/reject the fault but retain2exact-trace variations, so stay unverified.
      Raw full-context replay identifies Bodoni/SpaceGrotesk font-unit/padding
      differences; no observation rounding/removal or tolerance change. Actual
      Safari27cannot create WebDriver sessions until remote automation is enabled.
      Evidence: docs/evidence/cross-platform-receiving-20261123/README.md.
      Windows/Edge, actual Safari receiving, fixture/license transport and CI remain open.

- [x] Replace x-height-only appearance matching with a weighted, Inter-referenced
      apparent-size model. Kyle's direction (2026-11-22): geometric height/width
      measurements dominate; ink mass is a relatively weak candidate signal.
      Preserve intended light/bold strokes rather than equalizing total darkness.
      Calibrate coefficients and bound sensitivity to stroke weight with independent
      size-matching evidence and held-out font families. Keep authored line height,
      spacing and coverage/profile protection independent. Specify extraction and
      sizing oracles first, audit code/control assertions that assume equal x-height,
      then implement and run oracle-review agents. Provisional5/8actual-x,3/8visible-width law adopted and implemented;1822core checks/17targeted faults, two reviews. Evidence: docs/evidence/apparent-size-20261124/.

- [ ] Add opt-in, consistent text-box sizing for UI controls:

  ```ts
  {
    baseFontSize: "16px",
    boxHeight: 36,
    boxAlign: "reference-center",
  }
  ```

  Add exterior padding to reach the requested box height, and align the text
  using the Inter reference so swapping fonts preserves placement. Keep the
  chosen font scale and line height. Report when the selected profile needs
  more room than the requested box; do not silently shrink text or clip it.
  Define the geometry and its oracles before implementing the API.

- [x] Connect shared body rhythm to Radix and MUI native spacing while preserving
      each host's step relationships; add density and shared integration oracles.
- [x] Add a Radix/MUI switch to the same SaaS, journal and specimen demo.
- [ ] Expand component integration coverage beyond the current supported roles,
      including additional native libraries, richer responsive layouts and more
      scripts/repertoires. Keep warnings and measurements available through MCP.

- [x] Make managed prose/native text spacing consume profile protection within
      an Inter reference frame; retain standalone bounds and expose spacing
      budget diagnostics. Add recursive composition and deep-nesting oracles.
- [x] Add shared internal reference geometry for protected native control labels,
      retaining native size choices, with a shared Radix/MUI receiving oracle.
- [ ] Extend control coverage beyond direct label spans: nested custom select
      values, anonymous button text, multiline controls and editable input paint.
- [x] Add initial Base UI using shared integration/control relationships.
      Bounded Chromium audit: 240 checks, 32/32 adapter faults rejected.
      Base UI's marked nested roots/portals isolate CSS in either stylesheet
      order. Current CSS @scope support required; older browser support unverified.
- [x] Add initial shadcn using shared relationships; pinned Radix-backed
      new-york-v4/Tailwind4.3.3. Base UI-backed variants remain unsupported.
      Evidence: docs/evidence/shadcn-20261123/README.md.
- [x] Put Base UI and shadcn into the same SaaS/journal/specimen demo.
      Real controls and scoped Tailwind build, native semantic palette, exact
      explicit weights, one protected text layer and mobile tab scrolling.
- [x] Repair headless demo block defaults and status badge alignment. Ordinary
      Text/Heading reset browser margins while authored/managed spacing wins;
      dots use centered alignment and a rhythm gap. Chrome live 24-route check,
      114 decoration checks/10 selected faults plus 74 receiving checks/3 faults.
      Evidence: docs/evidence/demo-decoration-20261123/README.md.
- [ ] Diagnose four exact-trace drift routes in decoration receiving and one
      in the final shared receiving campaign; numeric laws pass and all selected faults have reproducible
      rejection routes, but complete measurement replay remains unverified.
- [ ] Extend Base UI beyond initial Button/Input/Dialog receiving to Select/
      custom render and relevant native props; certify more demo component
      roles/variants, including native medium-weight normalization. Avoid
      conflating a behavior-only host with a spacing scale.
- [x] Repair shared scope boundaries across raw CSS and all four adapters.
      Shared marked roots, scoped serialization and MUI native label boundaries;
      120 mixed-host/order/portal cases, four live-update checkpoints, native
      MUI Dialog/Menu receiving, isolated text/label geometry comparisons.
      Final independent review and evidence: docs/evidence/scope-20261123/.
      Current @scope browsers only; cross-OS remains unverified.
- [x] Extract shared integration fixture registration: reuse role,
      spacing, override and profile models, registering native API mappings and
      real-component receiving fixtures rather than copying framework laws.
      Radix/MUI compiler and browser registration are extracted and reviewed;
      new hosts still need their native facts/selectors and receiving evidence.
      Evidence: docs/evidence/integration-registration-20261122/README.md.
- [x] Extract reusable live typography devtools; optional React/Radix entry and
      CSS, controlled values, native menus, host-owned evidence/exports.
- [x] Add read-only inspection/change-preview MCP with complete proposed
      configurations, exact supplied provenance and distinct missing evidence.
      SDK/schema oracle: 231 checks, 153/153 faults rejected; actual built stdio
      and four-host demo-export receiving pass. Supplied snapshots do not certify
      live browser measurements or glyph envelopes. docs/mcp.md; evidence:
      docs/evidence/mcp-20261123/README.md.
- [x] Add the theme-selection/design skill with original relationship guidance,
      current API/roadmap boundaries and an app review checklist. Independently
      forward-tested through actual SDK calls and a bounded Chrome managed-prose
      witness. skills/typography-theme/SKILL.md; evidence:
      docs/evidence/theme-skill-20261123/README.md.
- [ ] Extend MCP beyond supplied snapshots: connect live host evidence,
      glyph-envelope/coverage findings, native integration geometry and richer
      semantic change summaries. Current preview forwards complete current/
      proposed reports; it does not calculate an aggregate improvement score.
      Keep theme/config/measurement acquisition in the host and validate new
      evidence lifecycles with receiving oracles. Test clean-network workspace
      installation and more MCP clients before distributing the local server.
- [ ] Expand devtools controls with new engine role/context/composition features
      as they land; strengthen independent body/heading measurement availability,
      registered client-style/event mutation receiving, and high-frequency edits.
      Current panel audit covers selected faults, not its whole rendered UI.
- [ ] Review composition relationship candidates in docs/composition-candidates.md,
      starting with semantic grouping and real soft-wrapped item layouts.

- [ ] Migrate custom specimen-row parents to managed integration layouts; align
      preview MUI size overrides with native variants before extending the
      profile-stable spacing claim to those rows.

- [x] Investigate monospace rendering and implement automatic inline-code
      lowercase matching with independently sized code blocks. Semantic HTML,
      Radix and MUI share the same relationships; native block roles preserve
      block size/leading and long lines scroll without soft wrapping. Evidence:
      docs/evidence/code-roles-20261121/README.md.
- [x] Refine inline code's automatic visual balance to92% of the surrounding
      actual lowercase height after exact-outline normalization, applied once
      across nested/native roles. Keep block size and surrounding line height.
      Evidence: docs/evidence/inline-code-balance-20261121/README.md.
- [ ] Extend code-role coverage to variable instances, broader numeric sides/
      fields/extreme sizes and more scripts. Investigate browser subpixel advance
      capture differences; current numeric checks pass, but exact replay excludes
      eight routes in the generated audit. Keep fixture-internal malformed-field
      and composition-marker testing ideas distinct from confirmed product bugs.

- [x] Add named contexts and authored body-size/role-size/rhythm/pixel quantities,
      with pure and browser oracles plus independent oracle-review agents.
- [x] Define explicit inline/block code-role relationships after the monospace
      investigation; extend the same model as additional roles are introduced.
- [x] Probe delayed/successful/failed font loading through real held requests
      in Chrome/Firefox/WebKit. Preserve measured height/baseline/wrapping and
      fallback-normalization tradeoffs; no universal no-reflow guarantee. Evidence:
      docs/evidence/font-loading-exploration-20261121/README.md.
- [ ] Design fallback movement heuristics and their lifecycle oracles, then
      implement them. Kyle's direction, 2026-11-22: use heuristics to minimize
      movement; there is no perfect universal matching rule. Compare wrapping,
      block heights and baseline/control placement rather than assuming one
      font metric always takes priority.
      Extend the existing held-request driver to independent body/heading/code
      load orders, fallback-specific lowercase sizing and failure diagnostics.
      Include declared scripts/platform fallbacks and both fixed/content controls;
      preserve reference geometry and report residual reflow. Exploration is not
      an adopted lifecycle guarantee. Run review agents after implementation.
- [ ] Add viewport/container breakpoint recipes and boundary oracles.
- [ ] Add semantic spacing and mutually exclusive paragraph gap/indent modes.
- [ ] Extend nested composition to real soft wrapping and semantic boundaries.
- [ ] Run oracle-review agents after every implementation slice and evaluate
      their findings before advancing.
- [x] Repair ordinary pnpm test configuration so direct oracle runs/replays use
      the canonical discovery, worker and timeout settings. Evidence:
      docs/evidence/default-test-runner-20261121/README.md.
- [x] Strengthen public CSS handoff checks and replay the 11 historical receiving
      paths (flow headings, native margin resets, constrained flex shrink).
      Selected 15-mutant run kills all 15; this is bounded closure, with evidence:
      docs/evidence/css-handoff-strengthening-20261121/README.md.
- [x] Repair native role/protection/default-size and managed-flow cascade defects;
      account for inherited reference sizing and Radix dialog/native duplicate
      trim. Full integration and selected 27-mutant evidence:
      docs/evidence/native-composition-20261122/README.md.
- [x] Explicit native margins replace prose defaults on the authored edge,
      including zero and terminal margins. Radix and MUI retain profile
      correction; omission restores the contextual default. Evidence:
      docs/evidence/prose-overrides-20261122/README.md.
- [ ] Complete the broader Typography.toJSON mutation audit beyond the selected
      historical/native regression replays; do not treat selected clean mutation
      runs as whole-facade coverage.
- [x] Add cancellation/isolation for genuinely timed-out asynchronous browser
      histories so their work cannot contaminate a following shared-page test.
- [x] Repair composition measurement checker completeness:171checks/19faults,
      nonfinite/missing arrays and independent block endpoint consistency checked.
      Evidence: docs/evidence/composition-checker-20261123/.
- [ ] Audit browser callback ownership/measurement replay in the composition
      driver. Sampled gap: composition-browser-driver.ts:112/read, managed article
      lookup replaced by undefined, unreached in cancellation-only receiving.
      Add real receiving ownership/replay; retain the sampled report above.
      Real Chrome instrumenter probe confirms missing oracle runtime in page realm;
      do not count that setup failure as a law kill or install a runtime shim.
      Official authored wrong-root receiving now passes149checks/rejects its
      selected fault with independent numeric review; first rejection is reference
      inset, not setup. Evidence: docs/evidence/composition-callback-20261123/.
      The historical full-driver automatic gap remains open.
- [x] Release owned Emotion style caches between native receiving histories;
      retain the cache through updates, include portals, preserve borrowed styles/
      fonts and exact callback failures. Independent reviews;75checks,28/28faults.
      Evidence: docs/evidence/receiving-cache-20261123/README.md.
- [ ] Investigate main integration harness performance over long font sweeps: its
      single renderer reached ~2GB and100%CPU; the interrupted neighboring campaign
      is not a full pass. Owned-cache cleanup is complete and full selected
      Firefox/WebKit spacing lanes now finish under existing budgets. Broader
      sweeps and Chromium font-unit replay remain open; keep all typography laws
      and history dimensions. CSS containment and speedy insertion scratch
      experiments preserve outputs but show no whole-mount latency improvement,
      so neither was adopted.
- [x] Reject fifth practice writes in the original pilot module; the current
      saved source already contains the guard. Study assets remain frozen.

## Native input follow-up (2026-11-22)

- [x] Repair the stale test premise that every font must use Inter's CSS cap
      adjustment ratio. Compare independently measured ideal selected-face
      lowercase scale; expose missing exact-face evidence. Keep native baseline,
      frame/editing and raster thresholds. Firefox and Chrome each pass 27
      selected checks and reject one intentional baseline fault; the full
      paint/all-font suite is not certified by this repair.
      Evidence: docs/evidence/native-input-premise-20261122/README.md.
- [ ] Extend exact-face lowercase/provenance checks into responsive and real
      late-load branches (currently those branches check reference baseline;
      responsive also checks size/family). Keep ideal outline-scale evidence
      distinct from original-size hinting/raster evidence.

- [ ] Before extending the 64x ideal-scale probe claim, add receiving witnesses
      at the largest effective font em in the catalog, fractional/native sizes,
      explicit overrides and updates; detect browser font-size clamping. Current
      selected premise evidence covers the named base16 cases, not that whole
      range. Variable/optical-size instances require a separate probe premise.
- [ ] Repair the independent paint comparator using validated complete reference phases; retain real clipping controls. Do not loosen dark thresholds globally.
- [x] Design the source-font → protected-asset oracle before implementing font metric protection. Preserve outlines, advances, shaping, source provenance and native geometry; establish missing-asset evidence semantics.
- [ ] Account for Chromium/macOS native auto-width using ascent as part of its preferred-width heuristic. Explicit-width protected prototypes already preserve geometry.
- [ ] Finish full-font/browser/DPR GREEN and the currently blocked helper mutation campaign after the paint/model and asset boundaries are resolved.

## Additional roadmap details

- [x] Adopt the frozen 62.5% actual-x / 37.5% mean-visible-width candidate provisionally (Kyle authorized 2026-11-23); remeasure exact assets and preserve inline-code relationships. Third study stays frozen. See `docs/apparent-size-law.md`.
- [ ] Analyze the frozen third experiment before revising the candidate. Separate
      observer, wording, size and family effects; keep held-out family validation
      distinct. Check weight/style extrapolation against new evidence. The exact
      measurement, sizing and source-relative inline-code oracles are implemented.
- [ ] Make role hierarchy, responsive recipes, composition and component geometry
      explicit in the theme model while preserving useful typography.js controls.
      Add designer controls only where they express relationships; do not take
      over arbitrary CSS or font features.
- [ ] Responsive recipes should scale body/heading/code roles, readable measure,
      paragraph spacing and indentation together at viewport/container boundaries.
- [ ] Paragraph indentation applies to continuing paragraphs, not openings;
      keep gap and indent separation mutually exclusive. Preserve explicit
      component margin overrides, including zero, and semantic grouping.
- [ ] Broaden the demo with multiple themes, SaaS and journal fixtures across
      integrations, mobile layouts, deep mixed nesting and genuine soft wraps.
      Keep contrast checks and keyboard-friendly theme switching covered.
- [ ] Devtools should preserve explicit overrides on theme changes and expose
      role sizes, line heights, rhythm, composition and diagnostic evidence.
- [ ] MCP/skills should expose the same model, measurements, coverage, warnings,
      proposed-change effects and a practical review checklist. Write original
      guidance; do not reproduce the paid typography checklist. Link free sources.
- [ ] Extend declared character repertoire/coverage categories and smallest-fit
      vertical profile evidence; distinguish font subsets from verified glyph
      envelopes and make missing measurements visible.
- [ ] Evaluate additional integrations (including the earlier Materialize idea)
      after Base UI/shadcn; first-class support requires real native receiving
      evidence, not generated CSS alone.
- [ ] Package/public API/docs/build integration cleanup after the supported
      boundaries stabilize. Immutable experimental tarballs and standalone DevTools are distributed; final repository/package naming remains open.

- [ ] Investigate native Source Serif4 weight500 intrinsic label-width variation in repeated demo receiving captures. Only the unused right-edge observation varied; checked height, icon/start geometry, face-role and palette observations stayed stable. Exact500face evidence is absent for that family; do not infer width or native paint certification. Raw traces: work/shadcn-20261122/trace-diagnostic\*.

- [x] Repair native code normalization across merged/inverse Radix/MUI roles,
      block emphasis and foreign scope ancestry;1351checks pass and10/10retained
      faults rejected. Two exact-trace replay routes remain open. Evidence:
      docs/evidence/code-cascade-20261123/README.md.

## Published experimental snapshot —2026-11-23

- [x] Publish0.3.0-preview.20261123.1 as an immutable GitHub prerelease tarball. Kyle explicitly authorized shipping the current experimental state and updating it as fixes land; broader compatibility remains a stable-release blocker. Release: https://github.com/KyleAMathews/vite-plugin-capsize-radix-ui/releases/tag/typography-next-preview-20261123-01
- [x] Clean tarball install; eight peer-free ESM/CJS entries; four adapter factories; core declarations without React; optional React/Radix devtools ESM/CJS+SSR and original plugin entry load. Public anonymous download SHA256 matches tested local artifact.
- [ ] Finish normalization receiving across the remaining hosts and native-input runtime; do not treat the published canary as full-suite GREEN. Utility regression slice:42checks twice,4retained mutants rejected. Facade/configuration:374checks twice; that sampled source mutant was unowned, not a kill.
- [ ] Correct shared-control source-shaping observations under tracking: browser disables contextual alternates under nonzero letter spacing; two independent source tables validated in1728cases (max physical-em error.00631px). Keep explicit feature overrides outside that finite premise until modeled; no tolerance increase.
- [x] Remove the demo’s stale cap-height font-size-adjust gate. Actual-App capability oracle7checks and rebuilt original-gate fault replay; ordinary physical sizing no longer requires it. Other modern CSS requirements remain.
- [x] Repair native-input reference placement for actual native roles and ordinary unscoped inputs. Three Radix/two distinct MUI sizes, four400/700source families, updates/repetition:17checks each in Chromium/Firefox/WebKit,312headless checks, four direct browser-source faults rejected. Automatic browser-bundle mutation transport remains a framework limitation; retain direct replay evidence.
- [x] Repair older native-input paint/frame/editing physical/reference and raw-override premises;37focused checks per browser and unchanged generated placement pass. Evidence: docs/evidence/native-paint-receiver-20261123/. Full paint remains RED, including a genuine Josefin clipping replay and unresolved Merriweather raster sensitivity.
- [ ] Complete actual clipping protection under a separate protected-asset oracle; placement and harness repairs do not certify retained ink.
- [ ] Complete portable scope/context representation and native-baseline evidence boundary; CSS gate currently1078findings across23stylesheets (repeated/partial warnings included), still RED. Keep stable targets unchanged.
- [ ] Review oracle findings retained in the adapter-normalization scratch ledger, finish wider generated campaigns and publish a new immutable canary version for each update.

Install URL: https://github.com/KyleAMathews/vite-plugin-capsize-radix-ui/releases/download/typography-next-preview-20261123-01/vite-plugin-capsize-radix-0.3.0-preview.20261123.1.tgz

- [x] Expose Base UI layout spacing tokens `--space-1..9`, density, and resolved context prose gap (`--type-block-gap`); keep inherited shadcn scale consistent. Evidence: docs/evidence/base-ui-tokens-20261123/.

- [x] Publish shared `--type-space-1..9` and prose/list/quote relationship tokens from every adapter; document and ship guides + updated theme skill (preview20261123.2).
- [ ] Migrate older headless receiving checks and whole-options context model to current existing normalization/coverage contracts; retained RED observations in docs/evidence/base-ui-tokens-20261123/. No failing audit was counted as a passing release check.

## Correctness queue —2026-11-23 (active)

- [x] Migrate the older headless receiving oracle to physical CSS em versus reference dimensions, retain exact source400/700provenance, scopes and stylesheet order;312checks pass.
- [ ] Resolve arbitrary mixed nested-list boundary: CSS-only candidates broke multiline baselines or native counters; opt-in SSR-safe content-wrapper prototype reviewed.72Chromium/72Firefox scenes pass; WebKit/native empty-marker behavior needs an explicit contract decision. Do not ship a wrapper requirement silently.
- [ ] Correct composition oracle's first-inset model for authored internal nested-list prefix margins; extend bare text/list/text and true wrapping grammar without loosening tolerances.

- [x] Repair actual demo MUI size-prop normalization, inline-code scaling and complete reference-composition packets, including live step changes.37checks and independent reviews pass; three-engine demo smoke covers both integrations×39fonts. Evidence: docs/evidence/demo-mui-reference-20261123/.
- [x] Extend promising internal-line-gap font-asset prototype into a separately approved derived-asset boundary; keep compileFontSource original-byte law. Plain native inputs retain tested paint/width/frame for Josefin/Epilogue400/700at two sizes across three engines. Caret, real editing and adapter receiving need independent evidence; Firefox caret is unverified.

- [x] Publish immutable0.3.0-preview.20261123.5with native-role alignment repair, refreshed docs and rebuilt standalone DevTools; no source commit/push. Clean offline pnpm consumer/SSR checks pass and both anonymous public downloads match local hashes. Evidence: docs/evidence/correctness-preview-20261123-5/. Full native paint and stable browser-floor gate remain open.

- [x] Explore input-only line-gap aliases through actual Radix/MUI receivers. Binary mode removes38/48original Chrome/WebKit sample deficits; Firefox retains0/48. Frames/size/baselines and432recorded editing cases retained; independent reviews complete. Evidence: docs/evidence/input-line-gap-adapters-20261123/. This is research, not adopted asset/compiler behavior; aliases remain unverified until provenance binding exists.

- [x] Implement optional prepareNativeInputSource under approved artifact laws.244checks,454old-compiler neighbors,9targeted source mutants,16independent byte/outline audits;76demo face artifacts ready. Evidence: docs/evidence/protected-input-source-20261123/. No browser binding/paint guarantee yet.

## Protected input integration update — November 23, 2026

- [x] Prepare static input sources while preserving original outlines/shaping/metrics/provenance; support concurrent ESM/CJS preparation and failure recovery. Latest artifact oracle251checks;10targeted artifact faults rejected;76demo faces prepare successfully. These are bounded artifact results.
- [x] Aggregate prepared weights/styles and bind exact complete families through optional Typography metadata. Preserve contexts, ordinary prose/code, nested scopes and missing-evidence behavior.115handoff checks and12targeted review faults reject. No sizing-study change.
- [x] Rebuild the demo with generated input font assets and metadata. Radix/MUI/Base UI select them through the actual adapters. Shadcn's separate decorated-input geometry remains explicitly unverified.
- [x] Repair raster comparison using original-source ink bounds and capacity-limited grayscale correspondence, retaining97%global/2%spatial/1devicepixel bounds. Binary counts remain diagnostic; independently reproduced subpixel phase cases do not indicate missing font ink. Keep clipping faults as negative controls.
- [ ] Complete broad generated receiving after adequate per-campaign timeout budgeting; earlier full runs recorded generated-test timeouts and old-instrument phase failures, not full GREEN. Final selected receiving is recorded separately.
- [ ] Extend protected geometry/paint to shadcn's decorated editor without moving its decoration or changing native editing.
- [ ] Add Base UI full paint receiving, variable/real-italic/CFF and other-script coverage, caret appearance, fallback transitions and Windows/Linux/macOS comparison. Existing modern-CSS stable-release gate remains open.
- [x] Expose inputSourceStatus through root/context/proposal MCP reports; accept current appearance/prepared-source snapshots and retain rejected provenance.198inspection+321schema/SDK checks,7targeted faults, built stdio with39families/152anchors pass. Evidence: docs/evidence/mcp-source-handoff-20261124/.
- [x] Refresh legacy demo smoke to use independently predicted apparent physical size and deterministic Inter leading. Radix39fonts×2sizes×2leading modes passes Chromium/Firefox/WebKit; MUI passes Chromium/Firefox. Strict paint thresholds retained.
- [ ] Resolve WebKit/MUI forced-overflow stress counterexample: Josefin Sans18.5normal button Å ring loses3dark pixels. Do not enlarge native frames or loosen pixel checks silently; current geometry law does not promise universal minimum height. Actual MUI overflow is visible, so the ring survives outside the colored button frame with poor background contrast. Retained screenshots/report in demo-support-20261124 evidence.

- [x] Publish immutable0.3.0-preview.20261123.6engine and standalone DevTools archives. Exact installed snapshots and anonymous downloads match tested bytes. Final protected receiver:75selected checks per Chromium/Firefox/WebKit;115handoff checks/12targeted faults,251artifact checks/10faults,18ink-instrument checks plus rerouting fault, both original clipping faults rejected. Evidence: docs/evidence/protected-input-integration-20261123-6/. Full generated/DPR/OS, Base UI full paint, shadcn decorated inputs and stable compatibility remain open.

## November24 overnight continuation

- [x] Adopt provisional apparent sizing, public exact static-source measurement and migration docs.1822core checks/17retained targeted faults; third study stays frozen.
- [x] Complete appearance/prepared-input MCP metadata forwarding;519checks/7faults and built stdio receiving.
- [x] Repair demo capability gate and current source/line-height smoke; preserve forced-overflow MUI/WebKit failure separately.
- [x] Publish immutable0.3.0-preview.20261124.1engine and standalone DevTools tarballs. Clean offline ESM/CJS/SSR/helper consumers pass; anonymous public SHA256matches. Evidence: docs/evidence/preview-release-20261124/.
- [x] Extend finite BaseUI actual-family/outer-frame stress receiving:39fonts×2sizes×2leading modes×3engines,468geometry rows/936pairs; actual prepared400normal binding and independent physical em; app interactions/mobile. Evidence: docs/evidence/base-ui-demo-receiving-20261124/.
- [x] Repair BaseUI/shadcn demo source sizing, selected reference metadata and complete normal/italic code-source ownership in managed/standalone/nested roles. Oracle-first64bridge+98explicit-weight CSR/SSR checks;10saved-source faults; independent reviews; final demo rebuilt.
- [ ] Add independent BaseUI native editor internal-paint receiving against original source/open viewport, including placeholders, focus/selection/editing and geometry. Outer-frame stress keeps this explicitly unverified.
- [ ] Repair automatic oracle mutation transport into external Vite-built browser fixtures. One automatic raw-em survivor remains; direct saved-source replay rejects it and9neighbors. Do not claim exhaustive automatic gap closure.

## November 24 demo token and prose audit

- [x] Remove retired double normalization and mobile raw-size overrides from the Inter comparison.
- [x] Consume spacing tokens in themed demo layouts and wrapper spacing props; retain fixed editor, measurements, artwork and native frame geometry.
- [x] Replace hidden font-weight/size overrides with complete source roles, including Base UI badge/table and native actions.
- [x] Use managed flow for project name/description and vanilla Journal gaps/quote insets.
- [x] Restore body table sizing, plain abbreviation styling, bold definition/table source+code, and wrapped terminal cleanup; expand semantic specimen.
- [x] Extend actual four-host App receiving, explicit MUI weights and real italic code coverage; document adoption and legacy API limits.
- [ ] Expand GUI controls for existing weight/color/block-gap/code-block/density APIs as product needs dictate; API availability is broader than the current panel.

## November24 preview .2 and next slices

- [x] Publish immutable0.3.0-preview.20261124.2engine/standalone DevTools and checksummed detailed audit archive; fresh independent consumers and both reviews pass; anonymous bytes match. Evidence: docs/evidence/preview-release-20261124-02/.
- [ ] Complete original-source native-editor paint, placeholder, focus/caret and editing receiving for Base UI, then extend to shadcn without moving its decorated frame.
- [ ] Implement reviewed responsive recipes and mutually exclusive paragraph gap/indent modes, with DevTools controls and per-slice oracle reviews. New concrete laws are pending user review; input receiving work is independent.


## November24 native editor follow-up

- [x] Repair Base UI inner editor clipping without changing source size, reference baseline or authored frame;42frame/lifecycle checks and92actual-App paint checks per engine pass.
- [x] Protect overlapping observer lifetimes, content-box/native insets and nested theme frame isolation; retain direct source faults and input-only external-style receiving.
- [x] Establish actual keyboard editing/selection/scrolling/focus and warm stage restoration across three engines; caret visibility in Chrome/WebKit.
- [ ] Establish a working Firefox caret capture instrument. A plain native input also yields zero captured caret pixels; preserve this as unverified, not a production disappearance claim.
- [ ] Repair automatic mutation transport into external Vite browser fixtures; sampled12mutations remain unreached despite meaningful direct source fault replays.
- [ ] Implement shadcn decorated-input protection after the proposed individual-padding law delta is reviewed. Six-font/three-engine padding prototype preserves frames and aligns within0.015px.
- [ ] Responsive/paragraph recipe laws remain pending review; DevTools controls follow that boundary.

Evidence: docs/evidence/headless-input-20261124/README.md. These input changes are after the immutable20261124.2preview and have not been published yet.


## Published preview 20261124.3

- [x] Publish Base UI editor clipping/frame/lifecycle repair in immutable engine and standalone DevTools archives, plus95-file audit. Both independent archive reviews, fresh consumer checks and all five anonymous asset downloads verify exact bytes.
- [x] Keep source and the63frozen study files intact; no source commit/push. Versioned evidence: docs/evidence/preview-release-20261124-03/.
- [ ] Next implementation is shadcn's decorated editor. Six-font/three-engine padding redistribution prototype is ready; individual-inset law approval is pending.
- [ ] Responsive SSR recipes and exclusive paragraph gap/indent modes await the outstanding concrete law review, then DevTools controls and independent per-slice reviews.


## November24 approved follow-up

- [x] Kyle approved shadcn vertical padding redistribution and responsive/paragraph recipe laws; no further approval is pending for those decisions.
- [x] Adopt the shared focus-frame law and repair the demo's global inner-editor outline. Base UI focus ownership is CSS-only, nearest-frame/scope aware, with native unframed fallback.
- [x] Finish focus oracle evidence/review; included with preview20261124.4.
- [x] Implement/review shadcn protected native editors under shared frame/source/reference/paint laws; decorated frames use existing-padding budgets, with logical/shorthand/overlapping-owner lifecycle receiving.
- [x] Implement/review cumulative viewport/named-container SSR recipes, exclusive paragraph gap/indent modes, DevTools controls and MCP query forwarding.

## November24 preview .4

- [x] Shared frame-focus law:75checks per engine and retained actual CSS/source faults.
- [x] Shadcn uses prepared exact input sources, normal native leading and padding redistribution without translating its border. Insufficient budgets stay unverified; authored logical/shorthand overrides and owner cleanup are retained.
- [x] Responsive authored schedules compile during SSR across all four integrations; native MUI roles/controls/spacing and Tailwind utility metadata/spacing follow the same query.
- [x] Paragraph gap/indent recipes preserve structural/profile offsets and explicit native margins, including zero. Reciprocal mode changes and nested list pairs are checked.
- [x] DevTools edits recipes live; pixel indent units, inherited breakpoint values and unrelated settings survive edits/presets.
- [x] Strict MCP parsing and per-query inspection/preview metadata/warnings share the same model; docs and theme skill updated.
- [ ] Stable browser floor, Firefox native caret capture instrument, cross-OS font paint/fallback transitions and arbitrary mixed bare-list composition remain open. Interior native quote/definition gap defaults are retained; broader composition parity needs its own slice.
- [ ] Revisit provisional apparent-size coefficients after third study results; study files and coefficients remain frozen for this release.
- [ ] Reduce invariant CSS duplication across responsive snapshots/adapters. The three-snapshot package probe measured688KB raw Radix/875KB raw shadcn; native relationships pass, but emission size needs an explicit optimization slice.
- [ ] Add an active-recipe diagnostic selector to the demo/panel; current base controls describe the smallest layout while MCP reports each query separately.

- [x] Publish immutable preview20261124.4engine/standalone DevTools plus691-file audit; all five anonymous downloads and fresh offline consumer hashes match. See docs/evidence/preview-release-20261124-04/.


### November 25 source-receiving follow-up

- [x] Install the reviewed source/mutation bridge in the canonical selected-font
      receiver; retain full75-check GREEN and genuine original/generated fault
      rejection. Broader automatic mutation inventories remain open.
- [x] Preserve original driver failures across independent evidence/cleanup
      errors, with permanent75-check current-source oracle, original-fault replay
      and independent review. See docs/evidence/browser-gap-transport-20261125/README.md.
- [x] Establish visible supplied fallback through held-primary paint and exact
      source identity for two candidates, successful swaps and primary404s.
      This is diagnostic evidence; fitting implementation remains open.
      Evidence: docs/evidence/visible-fallback-20261125/README.md.
- [ ] Use the fallback results to design a portable close-candidate heuristic;
      preserve appearance policy/authored geometry and report residual wrapping.
      Keep exact per-face normalization separate from choosing a closer stack.


### November25 portability alternatives and current setup

- [x] Test shared layered flow with inherited opt-in/reset and exact paired
      current representation controls. Clean form passes, unlayered host reset
      defeats compensation; important form breaks explicit/foreign margins.
      Research: docs/evidence/layered-flow-20261125/README.md.
- [x] Test inverse-appearance vertical-metric aliases without outline/shaping
      changes. FourChrome1pxbaseline failures retained across324observations;
      Firefox/WebKit samples pass. Not adopted or a new asset contract.
      Research: docs/evidence/metric-alias-layout-20261125/README.md.
- [ ] Restore actual Safari receiving access: current native route cannot
      acquire a window; WebDriver/Playkit setup remains HELP001.
- [ ] Resume portable production representation after resolving HELP002's
      opt-in renderer surface or obtaining another CSS-only form that preserves
      the existing source, geometry, ownership and override contracts.

## November 25 verified receiver follow-up

- [x] Repair synchronous probe collection without changing measurements; receive
  177 Linux Firefox spacing checks in both contexts and reject the retained fault.
- [x] Repair stale resource/prose oracle premises under the adopted size/rhythm/
  ordinary-trim laws. Verify all 2281 integration identities
  across complete passing files and the separate 666-check
  shadcn neighbor; preserve every original failure and independent review.
  [Evidence](docs/evidence/linux-fixture-probes-20261125/README.md).
- [x] Freeze and independently review supplied-fallback selection diagnostics;
  retain residual wrapping and avoid adopting an unproven ranking rule.
  [Evidence](docs/evidence/fallback-selection-20261125/README.md).
- [ ] Resolve logged renderer, native-browser/Windows and observer-policy choices;
  finish compatibility/fallback before compact-emitter adoption. The original
  50x raw-byte targets remain fixed and unreduced by this test-only work.


## November 25 completed browser-bridge continuation

- [x] Receive existing shadcn paint/editing/caret laws on Linux Firefox and
  Chromium:217selected checks per browser, independent reviews and exact source/
  font/name/cleanup evidence. [Record](docs/evidence/linux-shadcn-20261125/README.md).
- [x] Complete and losslessly audit the64mutation observer sample; keep10semantic
  rejections separate from4receiver failures and all50raw gaps. [Audit](docs/evidence/observer-inventory-20261125/README.md).
- [x] Extend actual source/runtime mutation transport to frame/padding receivers;
  retain139Chrome/139WebKit checks, four generated semantic faults, projection-drop
  negative, acquisition44/44 and correct root discovery. [Record](docs/evidence/input-browser-bridge-20261125/README.md).
- [x] Repair older optional font-driver sidecar history/invocation collisions
  and use entry-time context-local provenance;85controlled checks,9faults,
  actual75-check loading receiving and unique paired receipts.
  [Evidence](docs/evidence/font-receipt-identity-20261125/README.md).
- [ ] Expand full native/actual-App mutation receiving and act on remaining
  source gaps. Private write-only owner storage and the masked disposal flag need
  their own evidence; no removal or accepted-survivor claim follows yet.
- [ ] Resolve the logged portable-renderer/observer choices and Safari/Windows
  access; complete compatibility/fallback before compact-emitter adoption.


### Actual-App source receiving, November 25

- [x] Carry actual current source/switches through both original Vite builds into the real App; independent source/asset/error receipts and cleanup review.
- [x] Preserve all original App contracts and pass the full 332-check Chromium suite, 18 selected WebKit checks, and 139 ordinary native frame/decorated-input neighbors.
- [x] Prove M126/M134 intended geometry rejections and no false kills on clean-source projection drop; controlled helper family 245/245 with 13 focused fault rejections.
- [ ] Follow the two reached-but-surviving M10/M140 App directives through the joint owner set and suitable padding/remeasure histories. Keep the subset's raw gaps.
- [ ] Complete portable production CSS: actual Firefox App readiness is still blocked by the existing text-box requirement (old build reproduces it).

Evidence: [actual-App source receiving](docs/evidence/app-source-bridge-20261125/README.md). Browser/OS, fallback and 50x CSS goals remain open; no new release or upload follows from these harness repairs.


- [x] Receive existing App/frame/decorated owners jointly: five initial source-fault rejections, then separate M99 intrinsic-frame rejection; independent raw-row/owner audit retained. [Evidence](docs/evidence/joint-input-owners-20261125/README.md).
- [ ] Broader native lifecycle/mutation inventory and per-App override/restoration observations remain; the selected joint witnesses do not make every App subset sensitive.

## November 25 CSS reduction continuation

- [x] Remove early duplicated responsive shadcn core output while preserving later snapshots and source-face order: 1,081,268 → 762,482 raw bytes (29.48% saved). Raw/minified/gzip improve; Brotli increases by 65 bytes. Before/after 1,138 integration/responsive checks and 198 recipes pass.
- [x] Repair the extracted scalar capability across separately bundled CJS/ESM entries. Built-entry oracle passes 35 checks (32 histories); independent public-package smoke passes all 32 combinations. The original identity fault and three prepared-family controls are rejected by their laws. See docs/evidence/css-emitter-first-slice-20261125/README.md.
- [ ] Continue toward the original fixed 50x raw-byte targets. Analyze declaration/selector duplication and compare standard optimizers before the next local-normalization grouping slice. Native Emotion output requires separate treatment of style-tag/cascade boundaries.
- [x] Confirm FontTools is usable via uvx; prior direct PyPI errors are not a tooling-availability blocker. The local baked-normalization prototype remains research, with no font redistribution or production adoption.
- [ ] Open renderer/observer/platform choices are deferred per Kyle; continue independent bug fixes and CSS reduction without treating them as approval gates.
- [x] Run Project Wallace/PostCSS and esbuild/Lightning CSS/cssnano/CSSO audits. Post-fix conventional minifier reductions are 4.6–11.5% of core raw CSS and 0.5–3.0% of native MUI; duplicated normalization declarations dominate. Reject CSSO native output, which loses whole browser-accepted rules and italic/profile tokens. Preserve all 68 native style-tag boundaries. Evidence: docs/evidence/css-tool-audit-20261125/README.md.
- [x] Repair shadcn leading-digit 2xl CSS selectors discovered by the audit. Existing role-fidelity oracle is strengthened at 1535/1536/1600px with all 13 native text sizes and nested strong text. RED 4 failures → GREEN; all 738 full utility checks and 35 package checks pass. Original defect rejected; two independent reviews complete; demo rebuilt. Evidence: docs/evidence/shadcn-responsive-prefix-20261125/README.md.
- [x] Implement/review scalar constant normalization grouping, preserving local var() evaluation and public tokens. Browser receiving, four semantic fault controls and production adoption are complete; see docs/evidence/css-normalization-groups-20261125/. The fixed 50x raw targets remain unmet.


## November 25 local normalization grouping

- [x] Factor repeated scalar normalization declarations on their original matching elements. Responsive raw CSS: Radix646,526; BaseUI323,857; shadcn607,400; MUI core+SSR5,405,005 bytes. The fixed 50× targets remain unmet. [Evidence](docs/evidence/css-normalization-groups-20261125/README.md).
- [x] Replace the facade handoff's serialization equality with actual rendered routes and independent line/profile/inset checks. Old/new final facade184checks pass; alternate whitespace184passes; four incorrect implementations are rejected. Independent reviewers audited the slice; demo rebuilt.
- [ ] Add partial source-metadata receiving with independently fixed loaded assets: full/none/regular-only/bold-only/body-only/heading-only. Known faces normalize correctly; missing evidence stays unverified under the existing finite fallback law.
- [ ] Audit and replace remaining structural correctness gates, starting with typography-surface's internal selector/declaration expectations, while preserving their observable API/role/spacing/profile guarantees. Do not make CSS structure a product law.
- [ ] Continue guarded responsive deletion and native MUI factoring, preserving per-slot/callback/ownerState/style-tag/cascade boundaries. Do not adopt esbuild0.27.2 full syntax minification: retained isolated exponent corruption changes rendering. Whitespace-only control passes; this is not a50×strategy.


## November 25 native MUI responsive reduction

- [x] Remove repeated invariant formulas from responsive native typography roles without moving their base declarations or altering component callbacks. Fixed MUI three-snapshot output5,405,005→3,802,385rawbytes; scalar unchanged. Gzip improves; Brotli grows1,501bytes. [Evidence](docs/evidence/mui-responsive-invariants-20261125/README.md).
- [x] Extend the shared SSR integration receiver with six partial-metadata regimes under fixed loaded files, source/weight swaps and return, independent body/heading/Button glyph advances, aggregate/exact-face status, real compile/layout checkpoints and provider/setup classification. Final before227/after227pass; three incorrect implementations reject. Independent reviews complete; package/demo rebuilt;63studyfiles unchanged.
- [ ] Carry the source-metadata receiving regimes to remaining adapters, using the same laws/model and keeping missing metadata distinct from font loading/fallback. The current new cases cover MUI compact gap-mode scenes, not the full host/profile/style/role cross-product.
- [ ] Replace remaining structural correctness gates per the15-family representation audit, preserving each intended behavioral observation. Research is archived with the MUI evidence.
- [ ] Explore native scalar repetition and adapter-token specialization. Preserve documented shared tokens and verify legitimate same-scope joint-adapter consumers before removing foreign aliases; existing marked mixed-scope tests alone do not settle that boundary. Static component slots/callback pruning remains separate.
- [ ] Reconcile source-documentation fallback wording with its finite-only premise before changing fallback policy. Current ordinary fallback implementation is unchanged; no exact unknown-face normalization is certified by the new receiver.


### November 25 — local code-scale reduction

Completed local denominator factoring with original-element capture preserved. Responsive MUI3,802,385→3,516,383rawbytes; Radix580,592, BaseUI301,879, shadcn585,422. Original50×targets stay fixed and unmet. Before/after626code checks and227SSRneighbors pass; three semantic faults still reject after a reviewed receiver repair. That repair separates acquisition errors from product errors, with59fidelity checks,72neighbors, nine focused fidelity faults and real Chrome mount/sensor controls. Package/demo rebuilt;63studyfiles unchanged. Evidence: docs/evidence/code-scale-expression-20261125/README.md. Next: producer-local normalization bundle grouping, same-scope token receiving and remaining structural oracle-gate migration. Deferred product/platform choices remain non-gating.


### November 25 — normalization bundle reduction

Completed/reviewed original-element normalization bundle grouping. Three-snapshot raw CSS: Radix572,783; BaseUI281,014; shadcn564,557; MUI2,321,683 (−1,194,700 this slice). Before/after1185native,626code and fresh245source/recipe checks pass; valid metadata reordering and CRLF each245pass. Four selected CSS faults and three receiver-attribution faults reject; two independent closing reviews complete. Package/demo rebuilt;63studyfiles unchanged. Compatibility remains RED1206findings; original50×targets stay fixed. See docs/evidence/normalization-bundle-20261125/README.md. Next: same-value code-ratio grouping, behavioral structural-gate migration and native scalar factoring.


### November 25 — relative-code ratio grouping

Completed and independently reviewed same-element ratio grouping. Three-snapshot raw CSS is now Radix 438,188; Base UI 222,925; shadcn 506,468; MUI 2,263,594. Before/candidate 626 code,1,185 native,245 source/recipe and267 facade checks all pass with identical named results/reach. Four targeted serializer faults and three retained denominator faults reject; final package 35 passes, package/demo rebuilt,63 study files unchanged. Compatibility remains RED with 1,206 findings; original 50× targets remain fixed. Evidence: docs/evidence/code-ratio-grouping-20261125/README.md. Next: responsive native custom-property pruning with retained-SSR code receiving, conservative responsive footprints, behavioral surface migration and stale mixed-scope measurement repair. Deferred platform/renderer/observer choices remain non-gating.

### Newly observed native override investigation

- [ ] Investigate MUI nested `sx` font-size priority inside a managed scope. The
  retained native-pruner customization probe shows authored `11px` on the
  original emphasis selector becoming about `17.86px`/`16.89px` in both old and
  candidate code, even with packet CSS before native Emotion styles. Preserve
  the paired evidence; determine the applicable override guarantee and fix
  default-rule priority oracle first if it violates that guarantee. Do not
  change sizing measurements or label a baseline mismatch a new pruner bug.
- [ ] Clarify/document the boundary of unwrapped native options: source text
  renders through native styles, while inline code outside the packet's scope
  selects UA Courier in this probe. Existing docs require mounting packet CSS;
  the full unwrapped-code promise remains an explicit investigation.

Evidence currently in task `work/implementation-20261125/native-custom-pruning/customization-probe/`;
the completed pruning archive will retain those raw records and caveats.


### November 25 — native responsive custom-property pruning

Completed/reviewed native pruning with unchanged guards and fewer source lines. MUI three-snapshot output: 2,263,594→1,989,472 raw bytes; gzip 101,463→89,929. Seven other fixed outputs unchanged. Added retained-SSR responsive code receiving: final old/new 38 pairs and 245 source/recipe neighbors pass; 3 new and 3 retained faults reject. Receiver font/path/container premises and incidental font-size-adjust verdict gate repaired with explicit controls. Package 35 passes; demo rebuilt;63 studies unchanged. Compatibility remains RED with 1,206 findings and 50× targets remain fixed. Marked nested sx 11px priority and unwrapped-code scope boundaries remain visible in paired diagnostics and TODO. Evidence: docs/evidence/native-custom-pruning-20261125/README.md. Next independent source work: conservative responsive core footprints and remaining behavioral gate migration; investigate override/scope guarantees without quietly declaring them unsupported.


### November 25 — core responsive footprint reduction

Completed and independently reviewed the contiguous core reduction. Three-snapshot raw CSS: Radix 438,188 → 339,130; Base UI 222,925 → 160,143; MUI 1,989,472 → 1,926,690; shadcn remains 506,468. All scalar outputs unchanged. Paired 2,469 named checks per side, final package 35, types/lint/package/demo builds and 63 frozen study files verify. Added 24 exact-source Radix/Base UI histories after Arial-only receiving missed a wrong reference; independent model retains all 108 prior predictions. Full helper inventory: 41 keys, 25 registered kills, 16 allowed-representation/framework-open keys; no CSS-structure law or zero-gap claim. Original 50× goals and compatibility RED (23 sheets, 1,206 findings) remain. Evidence: docs/evidence/core-responsive-footprints-20261125/README.md.

Ready oracle-first work: same-element native sx physical-size priority; native inherit slant/metric consistency (preserving Code/Em mergers); surface gates replaced by rendered behavior with raw injection/failure fidelity; stale mixed-scope nominal expectations repaired under the adopted appearance score; staged core structural reductions. Research/prototypes are retained in task work/implementation-20261125/{native-override-investigation,surface-gate-migration,mixed-scope-model-repair,core-structural-next}. MUI shared-sheet factoring remains research-only because options-only native receiving regresses (HELP-007); it does not block these fixes. No release occurred in this slice.


### November 25 — mixed-scope size-model repair

Corrected the stale scope-oracle expectation: library reference sizes use the adopted per-face 5:3 apparent-size model for physical CSS ems; authored reference line heights and rhythm remain unchanged. All 720 histories, .15px tolerance, scope comparisons and original calibrations are preserved. Canonical campaign: 725/725 passes, with all reach, three calibrations and determinism. Original stale model RED, corrected GREEN, actual scope/scale faults RED and restoration GREEN are retained. Independent review adds 251 checks plus 81 closing checks; final lexical/import/authority cleanup is bound to the same executable semantics. No production change or sizing refit. Evidence: docs/evidence/mixed-scope-model-20261125/README.md.

Remaining migration debt: legacy private-variable/computed-string geometry gates, receiver error classification and complete selected-font/provider evidence. This result does not certify cross-platform/font paint or close compatibility, fallback, native-input or 50× CSS goals. Native sx physical-size and inherited-face metrics remain separate active oracle-first fixes.


### November 25 — native inherited-font metrics

Fixed MUI inherit elements selecting the correct normal face but using fresh italic normalization. Native inherited state follows its parent; explicit Code/Em mergers preserve their slant. Registered original RED precedes the source edit. Final203/203checks cover64SSR/CSR/query/source/code/reduction histories;275existing recipes and35package checks pass. Five authored wrong implementations and all five new generated keys reject through rendered behavior. Root/receiver types and targeted lint pass; package/standaloneDevTools/demo rebuilt;63studies and all8fixedCSSbenchmarkhashes unchanged. Two independent review rounds close all10reported items. Evidence: docs/evidence/native-inheritance-20261125/README.md.

The first full candidate's32failures came from bare SUBs lacking the intended authored75%reduction; the original171/32record remains and the fixture now states that input explicitly without changing model/tolerances/context. Acquisition/font-resource/shape/topology/retention checks remain separate from typography violations. This is bounded Chromium/macOS evidence, not a304-key/full-platform audit. Native raw sx physical-size repair remains active, with canonical19-action RED; broader compatibility/fallback/native-input and fixed50×goals remain open.


- [ ] Investigate native MUI font-size-only theme aliases: real Inter400 receiving shows h1=32→40px, while body1/Box/Button using fontSize:'h1.fontSize' keep16→20px because the copied expression uses the receiver's local reference. Full typography:'h1' works. Research and all40exact-font observations are in task work/implementation-20261125/native-font-size-alias-research/. Decide/record a self-contained size-token contract before altering cross-font policy; this does not block the current physical sx repair or CSS reduction.


### November 25 — native same-element sx physical sizing

MUI now preserves native physical font-size requests through numbers, px/rem values, callbacks, responsive objects/arrays and sx arrays. Explicit zero remains meaningful; undefined, omission and removal restore native defaults. Neighboring library-sized roles retain normalization and authored line height.

The healthy original 11px RED preceded the repair. Candidate and simplified final runs each pass 88/88 checks. The expanded campaign passes 172/172: all 84 original histories with 19 actions remain, alongside 84 added first-render histories. All 7 authored faults and 16 exact added generated keys reject under the existing sizing, compilation or paragraph laws. M58's initial responsive-only survivors and eventual paragraph-law rejection remain in the evidence.

Native inherited-font checks pass 203/203; shared recipes pass 275/275. Root and receiver types, lint, all 35 package-entry checks, package/standalone DevTools and demo builds pass. All 11 fixed CSS artifact hashes and 63 frozen study files remain unchanged. Final MUI source is a870fd53. This is bounded Chromium/macOS receiving, not full 310-key or cross-platform coverage. Evidence: [native sx physical sizing](docs/evidence/native-sx-physical-size-20261125/README.md).

Font-size-only native theme aliases remain separate research. Firefox, actual Safari, Windows, fallback and native paint limitations remain open, alongside the original 50× CSS goals. Next are same-element custom-property sharing, behavioral gate migration and local typed-code capture templates. No release for this slice.


### November 25 — same-element custom-property sharing

Completed the reviewed scalar serializer refactor. Equal custom-property values share their original matching elements within conservative owner runs. Different values remain barriers; scope, specificity, local typed captures, public tokens and authored typography relationships stay intact.

The frozen pair passes 3,322 checks per arm. Final combined sources pass 3,322 distinct checks, including 626 code checks on an independently matched module/font graph; 35 package checks, types, lint and package/demo builds also pass. New standalone TH/DT and public-token receivers reject missing font/alias rules without another adapter repairing the result. All previous 38 actual shared authored kills remain; candidate controls reject 41/42. Eight new generated alternatives, shared return-original and one emphasis fault remain framework-open; 54 shared generated keys were inventoried but not executed. No zero-gap claim.

| Three-snapshot CSS | Before | After | Original 50× target |
| --- | ---: | ---: | ---: |
| Radix | 339,130 | 321,418 | 18,508 |
| Base UI | 160,143 | 142,265 | 9,581 |
| shadcn | 506,468 | 472,074 | 21,625 |
| MUI core + native | 1,926,690 | 1,908,812 | 111,204 |

Raw CSS improves; gzip grows in four of eight scalar/responsive outputs and Brotli in all eight. Native MUI style hashes and all 63 frozen study files remain unchanged. Compatibility stays RED at 23 sheets / 1,206 findings. The original targets and browser floors remain fixed. Evidence: [custom-property sharing](docs/evidence/core-custom-property-sharing-20261125/README.md).

Next are local typed-code capture templates and source coefficients, rendered facade/lifecycle coverage, and further independent emitter reductions. Deferred platform/renderer decisions remain logged and do not block these tasks. No release for this slice.


### November 26 — local code-capture templates

Completed the reviewed code-capture refactor. Scalar CSS now shares formulas while keeping the original typed capture and a small reference-size binding on each source element. Relative reductions, source/weight/slant selection, public JSON/helpers and native MUI role CSS remain unchanged.

Both implementations pass 728 matching checks. The final canonical run passes 102 changed-path checks; the 626 code checks are tied to the same source/dependency graph. All 35 package checks, types, lint and package/standalone DevTools/demo builds pass. The scalar-only shadcn gap found during review is covered by independent body/heading code and leading laws; actual selective faults now reject. Six source faults produce 20 primary semantic rejections. Exact operator accounting retains 35 kills, 25 allowed binding representations, one private-input gap and one unowned Symbol warning; no zero-gap claim.

| Three-snapshot CSS | Before | After | Gzip before → after |
| --- | ---: | ---: | ---: |
| Radix | 321,418 | 229,267 | 28,841 → 17,897 |
| Base UI | 142,265 | 123,135 | 14,161 → 10,013 |
| shadcn | 472,074 | 461,338 | 26,846 → 24,782 |
| MUI core + native | 1,908,812 | 1,889,682 | 87,271 → 83,293 |

All eight scalar/responsive raw, gzip and Brotli outputs improve and match the received candidate hashes. Native MUI CSS hashes and all 63 frozen study files stay unchanged. Compatibility remains RED at 23 sheets / 1,206 findings, and the original 50× targets remain unmet. Evidence: [local code captures](docs/evidence/core-code-bindings-20261125/README.md).

Next: guarded source-ratio simplification, further native emission research and reviewed live-DOM facade receiving. No release for this slice.


### Newly reached control-code and oracle boundaries — November 26

- [x] Repair measured inline code in native controls under the existing general code/source law. Actual unchanged-source oracles show MUI small/large use the medium reference (ratios about .99077/.85867 instead of .92), and Radix sizes/native500 can inherit the body reference. Base UI and shadcn controls are healthy neighbors. Separate nested Strong/Em and responsive Radix-size receiving is investigating the whole source-context boundary. Evidence: task `work/implementation-20261125/native-control-inline-code/`. Implemented November26; the final native source-ownership entry below records the adopted scope and remaining harness limits.
- [ ] Review the unverified-font relative-reduction guarantee in [HELP-008](docs/decisions-needed.md). Healthy code already reduces correctly; a shared mutation exposes an oracle-domain gap. It remains open and does not block independent source-ratio preservation work.
- [ ] Receive the native per-role code binding / conservative complete-footprint pruning research through the existing laws before adoption. A simpler per-path alternative was rejected by actual options-only overlap. Research: task `work/implementation-20261125/native-code-binding-opportunities/`.


- [x] Guarded source/code unit-reference ratio simplification: 1,681 paired checks per arm; final-source builds, 415 fresh root and 35 package checks pass. Fixed targets and compatibility remain open. [Evidence](docs/evidence/core-source-ratio-20261126/README.md).


### November 26 — shadcn native utility order and capture sharing

Completed and independently reviewed two slices: recognized Tailwind utilities now follow the pinned native precedence, and code capture formulas are shared within their original utility media blocks. Original-order RED rejects two cases; the corrected order and compact implementation pass. Canonical receiving passes 58 fresh checks, alongside 753 explicitly reused legacy identities (811 distinct, not a fresh whole-file run), plus 35 package checks. Types, targeted lint, package, standalone DevTools and demo builds pass; all 63 frozen study files are unchanged.

Three-snapshot raw CSS: Radix 201,793; Base UI 109,108; shadcn 291,233 (down from 450,047); MUI core+SSR 1,875,654. The original 50× targets remain fixed and unmet. Compatibility remains RED: 23 fixtures / 1,206 findings. Selected generated campaigns kill 20 before / 31 after; 72 other sites remain unexecuted. Generic DIV mixed-line period defects remain open. No experimental native-control patch or release is implied. See [reviewed evidence](docs/evidence/shadcn-utility-order-capture-sharing-20261126/README.md).

Next: repair native Heading/control source-size ownership, receive the compact native implementation, then finish the rendered lifecycle gate and release checks. Oracles constrain observable guarantees; selector/variable/serialization choices remain implementation freedoms.


### November 26 — adopted native source/code sizing and compact native emission

Implemented/reviewed native source/code sizing for MUI Small/Medium/Large and Radix defaults, sizes and five responsive prefixes, inherited weights and Heading/Em mergers. Independent Button1..4/Heading1..9 props preserve installed native size ownership; Text9 remains a control against a blanket highest-size rule. Source absolute dimensions and the0.92 code relationship are checked separately. No new public theme setting or CSS representation law was added.

The immutable42-file graph is adopted exactly, including accepted shadcn9f. New native94 and actual original-helper/range faults enforce the repair. Original/expanded730 checks pass in three files; code626 and selected specialized104 pass. The raw unfiltered specialized experiment remains984pass/111fail (35 reach,76 leading/frame/evidence), with only three representative failures reproduced on the old corrected reference. A separate model/driver successor is in progress; these failures are neither hidden nor counted as green. Final canonical types/lint, package/standalone DevTools/demo builds, maintained94 and package35 pass. All63 study files are unchanged. The exact-source rendered lifecycle run passes271/271; closing audit/migration is tracked separately.

| Three-snapshot CSS | Current raw bytes | Original50× target |
| --- | ---: | ---: |
| Radix | 764,925 | 18,508 |
| Base UI | 114,740 | 9,581 |
| shadcn | 308,738 | 21,625 |
| MUI core + native SSR | 2,120,724 | 111,204 |

The native correctness repair increases CSS compared with the earlier incomplete native implementation; its compact form is smaller than the full corrected reference. All eight current outputs match the reviewed candidate. The original targets remain unmet. Compatibility remains RED23/1206; platform/fallback/renderer decisions stay logged. Evidence: [native source ownership](docs/evidence/native-control-size-ownership-20261126/README.md). No publication is implied by this adoption entry.


### November 26 — final responsive layout repair and release checkpoint

The current source is the independently accepted `c7fca800` graph. Configured Heading/Text leading and block protection now follow native responsive size changes. Inline Text does not gain block padding. Explicit leading, code-block ownership, exterior spacing, and inherited-role size behavior remain protected. The new oracle rejected the unchanged predecessor under all three layout laws; four actual source faults fail their intended checks. Measurement-marker artifacts and withdrawn mixed-period claims are retained separately.

Fresh canonical checks pass: 296 native source/layout checks, 271 rendered lifecycle checks, 35 package checks, types, targeted lint, package/standalone DevTools/demo builds. All 63 frozen study files are unchanged. The final lifecycle run and its source/cleanup/reach/calibration records were independently accepted. The maintained 33-file behavioral overlay replaces serialization gates without fixing private variable or selector representation.

Current three-snapshot raw CSS is 1,039,374 bytes Radix, 117,066 Base UI, 313,260 shadcn, and 2,131,186 MUI core plus native SSR. Original 50× targets remain fixed and unmet. Radix is larger than the original incomplete baseline after adding correct native size, inheritance, and responsive geometry. The CSS analyzer confirms duplication remains; a minifier alone is insufficient.

Compatibility remains RED at 23 fixtures / 1,566 declaration findings. Unsupported feature groups are unchanged from the earlier 1,206 report. HELP-009 remains an actual policy choice; no Em/Quote leading writer was added. Marker-free mixed-font period verification and Code/Kbd native-role receiving remain technical follow-ups, not confirmed regressions or automatically new approval gates. Platform, renderer, idle-font, and MUI delivery choices stay in the decision log.

Evidence: [responsive layout](docs/evidence/native-responsive-layout-20261126/README.md), [final behavioral gates](docs/evidence/behavioral-css-handoff-final-20261126/README.md), and [inherited source sizing](docs/evidence/native-inherited-sources-20261126/README.md). Publication is recorded separately once installed archives are accepted.


### November 26 — published preview and stopped work batch

Published [0.3.0-preview.20261126.1](https://github.com/KyleAMathews/vite-plugin-capsize-radix-ui/releases/tag/typography-next-preview-20261126-01) with engine, standalone DevTools, selected source/evidence audit, preview guide and SHA256SUMS. All five assets were downloaded anonymously and match tested local bytes. Independent installed-package reviews accepted both final tarballs. Final source passes 296 native sizing/layout, 271 rendered lifecycle and 35 package checks; 27 installed DevTools live-control checks apply to identical runtime bytes. Types/lint and engine/standalone DevTools/demo builds pass. All 63 frozen study files remain unchanged.

The 50× CSS target remains unmet. Final three-snapshot raw bytes: Radix 1,039,374; Base UI 117,066; shadcn 313,260; MUI core+native SSR 2,131,186. Compatibility remains RED23/1566 and browser/OS/fallback/native-input limitations remain documented. HELP-009 and earlier deferred choices are logged; no new policy was adopted. Oracles enforce behavior, not private CSS representation.

This closes the authorized work batch. Stopped after publication as requested; outstanding technical work and decisions remain open. [Publication receipts and report](docs/evidence/preview-release-20261126-01/README.md).
