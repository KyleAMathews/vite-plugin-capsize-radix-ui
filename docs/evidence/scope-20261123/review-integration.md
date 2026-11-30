# Independent shared-scope integration review — 2026-11-23

Reviewer: `/root/review_integration_registration`. Reviewed the frozen plan, saved preimages, six production modules and actual receiving fixtures under installed `oracles-review`; skill, glossary and checklist read in full. No production, oracle, documentation or study files were edited. Small scratch probes only; the one isolated oracle history was coordinated with the parent.

**Final scope verdict:** the confirmed native MUI popup loophole is repaired and independently rechecked. The shared scope representation preserves the existing flat toJSON API and closes the tested raw/native receiving boundaries. No remaining scope-specific product defect was found. This is bounded review evidence, not a claim that every branch of all adapters has passed a complete audit. The separately exposed code-block adjustment defect remains open for the parent's next repair slice.

## S-I1 — native MUI popup label styles crossed a marked foreign root (repaired)

**Challenged claim and authority:** neighboring/nested themes and portals retain their own authored typography, profiles and control geometry, regardless of stylesheet order or updates. Authority: adopted shared integration scope law, Kyle Mathews (KyleAMathews),2026-11-21/22; frozen scope plan and component integration contract.

**Small real-component witness:** an extended-profile 20px MUI Dialog or Menu contains a marked compact-profile 14px Base UI or shadcn root and protected button label. Compare the same child control outside the popup, under the same provider. The old native popup root override `& .type-control-label` directly declared the outer profile variables on every descendant label. An inner scoped label rule consumed those direct declarations rather than its own root's inherited compact values.

Both popup kinds, both stylesheet orders and both foreign hosts failed independently. Base UI label height changed **20.28→35.56px**; shadcn **19.52→34.06px**. Profile above/below changed **1.3/.3→2.4/.7**, with changed padding and compensation margins. Font size/line height stayed equal, showing why text-style-only observations were insufficient.

**Evidence:** `review-mui-popup.tsx/.cjs/.json/.log`. The fixture imports current production factories and actual MUI Dialog/Menu, Base UI Button and the demo's actual shadcn Button; Vite bundles these for headless Chrome. No fake popup or production replacement was used.

**Why the original oracle missed it:** React portals carried a ThemeProvider and plain wrapper, while separate native popup tests were same-host. This left the native popup ancestor × marked foreign label combination unobserved. The repair is the general receiving dimension, not just the fixed example: actual MUI Dialog/Menu, nested marked child controls, both insertion orders and parent/child updates.

**Current repair:** one MUI labelSelector excludes nested marked roots, including a marked label itself and labels beneath such a root. The selector is shared by the Button, Select, Dialog and Menu native descendant rules; own labels remain decorated. Root/portal markers and semantic scoped output preserve the same boundary. Authored bodyColor now goes to `MuiPaper.styleOverrides.root.color`, preserving CSS `inherit` and custom-property expressions in the CSS domain. It is not assigned to palette.text.primary: real Button state styles parse palette colors and reject those CSS forms.

**Independent recheck:** reran the identical direct witness after repair, preserving the original result. `review-mui-popup-recheck.json/.log`: all **eight** host/popup/order comparisons now match their isolated control exactly for font, line, profile variables, padding, margins and protected height. The final color correction was then independently rechecked with the same real popup fixture (`review-mui-popup-paper-recheck.json/.log`): all eight geometry comparisons still match. Real Button/Paper/Typography SSR also accepts default, inherit, CSS-variable and rgb body colors (`review-mui-colors.cjs/.json/.log`). The palette keeps its native parseable color while Paper receives the exact authored CSS value. The parent retained RED native popup runs; scope-final now reports the expanded 125+63 baseline and 12 authored faults rejected. This remains a partial authored-fault audit, not a complete source mutation audit.

## Independently rebuilt scope observation

From the contract alone, a marked 14px paragraph root nested in a 20px parent's prose must keep the same own text/profile geometry as its isolated counterpart. A div-only root grammar cannot distinguish all ways outer prose might match the root itself.

`review-root-boundary.cjs/.json` compares current production CSS with the same strings lacking only the scope limit, under both stylesheet orders. Correct current output preserves **14 px font,21 px line,21 px box**; removing the limit causes **20 px font,32 px line,~49.09 px box** and outer profile padding on the marked paragraph. A div root remains unchanged. Thus the boundary/root-element distinction has a concrete legal witness.

The author added that marked paragraph receiver plus independent isolated geometry comparisons before the coordinated one-history scratch fault run. `review-no-limit.setup.ts/.config.ts/.log` mocks only the helper to omit its limit; the actual raw/raw oracle history rejects through registered **scope independence / updated**, with the embedded-vs-isolated paragraph difference above. Initial scratch mock import failure was a setup failure; it is not counted as a kill. The corrected run is the intended assertion failure.

## Public API and CSS representation

Compared against saved preimages of typography/base-ui/radix/mui/shadcn:

- toJSON remains a flat selector→declaration map with the caller's selected root. Its values/keys are not rewritten into a nested CSS object. `review-public-serialization.json` independently confirms the flat .outer key survives.
- toString and its createStyles/injectStyles paths now serialize the same role declarations with an inner :scope root and one shared @scope boundary. Base UI and shadcn extras use the same helper; they are sibling scoped groups rather than accidentally nested wrappers.
- Radix rootProps/portalProps gain the common marker. MUI preserves options while adding optional className plus rootProps/portalProps/css. Existing native ThemeOptions consumption remains usable.
- Distinct authored themes still require distinct root selectors/classes, and raw CSS callers must mark their nested roots. Arbitrary external CSS and browsers without required features remain outside the declared receiving claim.

A neighboring serialization oracle assumed parsed toString selectors were byte/JSON-identical to the flat toJSON map. Current scoped :scope selectors intentionally differ while retaining the root mapping. `review-build-current.cjs` and `review-public-serialization.json` reproduce that representation mismatch. The parent was notified to interpret the scope wrapper while preserving exact role values; this is an oracle representation dependency, not a reason to revert scoped output or weaken the public role contract.

## @property experiment and separate code-block fault

`review-scope-property.cjs/.json` independently confirms Chromium registers typed length properties nested inside @scope: a 20px parent sets the property to 1em, and a 10px child inherits computed 20px, matching a top-level registration. It is not re-evaluated as 10px at the child.

The neighboring code oracle exposed a different violation: native Radix light-weight text inside block code receives a body cap-height font-size-adjust on an already normalized physical code size. `review-code-cascade.cjs/.json/.log` uses actual font assets and native Radix CSS and compares flat serialization with scoped serialization on the same DOM. Both produce identical bad font adjustment; registered code lengths are computed px in both. Therefore this is not caused by moving @property inside @scope.

The native weight normalization selector has higher specificity than the block inherit selector, allowing the source-face adjustment to apply again. The requested 9px Inter-reference size legitimately resolves to a physical Source Code Pro em size of~10.1092px; the defect is the second font-size adjustment, not that physical-size calculation. Explicit code weight/slant freedoms must remain. The parent independently reproduced the failure with the exact preimage emitter and decided to repair it in the next slice. It remains an open accepted block-controls violation, not dismissed as pre-existing.

## History and receiving review

The final matrix contains 120 finite histories: all 25 host pairs, both stylesheet orders, both portal placements, with both actual Dialog and Menu paths when MUI is outer. Four retained phase snapshots cover mount, parent-only change, child-only change and reset. The check walks every saved phase; final reset cannot conceal an earlier mismatch. Native MUI receiving keeps the popup mounted through these theme changes. Full focus/open/close lifecycle is not established by this slice.

The pure model derives nominal size/line/family/color/weight/rhythm from authored scope inputs. It does not import emitted CSS or production tokens. Profile/flow/control independence uses a complementary same-theme isolated-vs-nested relation, which is appropriate for this ownership law; absolute standalone profile geometry is owned by neighboring oracles. Own control lookup now uses each Scope's own Roles[data-scope-roles] child, so an outer CSS host cannot accidentally observe an inner host's button as its own. The earlier querySelector receiving error is repaired.

Current observations include returned root/portal markers, native and semantic text, profile/offset declarations, margins, padding, height and position relative to the immediate local parent, and native protected labels. Native popup child scopes are also paired with isolated child receivers. Scope limit removal has an independent rejection witness. The shared helper is now explicitly owned.

## Checklist dispositions

| Requirement | Disposition |
| --- | --- |
| ORC-001 authority/limits | Pass for adopted scope independence; no new aesthetic/size law inferred from output. Finite host/browser/measurement limits visible. |
| ORC-002 independence | Pass: authored arithmetic model plus distinct isolated/nested relation; no copied serializer/native classifier in expected results. |
| ORC-003 responsibilities | Pass in executable structure; opening prose should name the new controlled native Dialog/Menu receiving path while keeping full native lifecycle limits clear. |
| ORC-004 grammar | Pass at declared 120-case domain; root-element boundary and actual native popup dimensions now present. No removed histories/filters found. |
| ORC-005 observation | Prior profile/control/native-popup gaps repaired. Each phase and local geometry reaches comparison. |
| ORC-006 calibration | Trace calibrations retained; coordinated no-limit fault independently rejected. Parent original-fault/full source audit records still needed for full closure. |
| ORC-007 fixed/random | Not triggered: this oracle uses complete bounded enumeration, not a generated random history campaign. |
| ORC-008 state minimality | No mutable temporal model added; phase is authored input, and each continuation's changed ownership is checked. |
| ORC-009 vocabulary | Scope/root/portal and isolated counterparts map clearly to actual DOM/theme packets. |
| ORC-010 cleanup | Source now lets failures escape histories.run before outer data conversion; companion lifecycle reviewer independently verified resource retirement. My probes close their own browsers and restore mock-only process state. |
| ORC-011 second formulation | Substantive isolated/nested geometry relation plus independent CSS limit witness and actual popup recheck. |
| ORC-012 evidence | This report and hashes are scratch deciding evidence to retain in versioned slice record. No universal audit claim made. |
| ORC-013 distinguishing boundary | Marked p versus div roots, limit present/absent, profile-only popup failure and both insertion orders distinguish plausible wrong designs. |
| ORC-014 handoff | Actual providers/components/fonts supply receiving premises; actual MUI popup crosses the previously missing boundary. Other browser/OS/paint/lifecycle claims remain limited. |
| ORC-015 reach | Declared host/order/placement/update/dialog/menu states have finite constructed reach. Errors cannot satisfy successful receiving comparison. |
| ORC-016 law-only | OracleProperty route with enumerated histories/calibrations; no ordinary expected-answer unit tests inserted. Scratch probes stay separate. |

## Evidence scope

Frozen plan preceded oracle/production work; saved RED portal failures and native popup RED runs precede their corresponding repairs. The final reviewed retained report `scope-final/summary.md` is nonprovisional:125 mixed-scope tests plus63 integration-config tests pass;12/12 authored faults are rejected,0 reported gaps. It explicitly labels the run partial; this is authored-fault evidence across five source files, not a complete mutation audit of all adapter branches. The earlier `green-native-popup` run is helper-scoped evidence only. The parent's stopped neighboring campaign is not cited as a completed GREEN run.

Initial reviewed hashes/preimage hashes: `review-integration-hashes.json`. Intermediate reviewed dirty source/fixture hashes: `review-integration-recheck-hashes.json`. Final CSS-color correction, actual native construction helper and expanded config oracle hashes: `review-integration-final-hashes.json`. Base HEAD is `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`; these hashes identify the uncommitted work reviewed here. The sizing study and font anchors were not edited.

## Final native color receiving recheck

The earlier palette assignment was not a sound handoff for the existing bodyColor domain. `createTheme` plus native Typography alone did not force the palette parser path that actual Buttons use. The expanded integration-config driver now calls `renderMuiNativeControl(result.options)` before `prepareMuiCallback` transforms the data for observation. The helper uses actual MUI createTheme/ThemeProvider/Button from the example installation; no fake component or stripped options supplies this receiving premise. Errors return structured `ok:false` and fail the compiled checkpoint. Inherit and CSS-variable colors have constructed histories as well as generated variation, so the default CSS color domain cannot disappear by chance.

From the public contract, a valid CSS bodyColor must remain usable by native adapter consumers; the adapter must not convert it into an invalid native palette input. Independently generated real Button/Paper/Typography SSR rendered four cases: omitted/default (inherit), explicit inherit, `var(--app-body-color, rgb(31, 40, 60))`, and rgb. In each case Paper receives the exact intended CSS color, while native `palette.text.primary` remains `rgba(0, 0, 0, 0.87)`. This verifies native construction and CSS handoff, not every possible CSS color expression or pixel rendering. The direct Dialog/Menu recheck separately confirms that moving the color to Paper does not reopen the tested profile boundary.

The executable integration-config law still describes a controlled handoff and points to browser receiving for cascade. Its new native Button construction is stronger evidence than that stated limit; updating the opening prose to mention this exact construction path would make the boundary easier to find. No newly confirmed scope-specific product defect remains after this recheck.

**Correct retained color RED:** `red-css-native/summary.md` (run d59f148af480), independently read after the final probes, records **22/63 integration-config tests failing on unchanged palette-based production**, including the constructed inherited body-color history at the registered compiled/native-roles checkpoint. That is the intended pre-repair RED. `red-css-colors` used only createTheme/Typography receiving and passed; its unrelated selected alignItems gap is retained transparently and is not counted as a color rejection. The later `scope-final` authored bad-palette fault is rejected after the Paper correction. Parent reports the snapshot is archived under `docs/evidence/scope-20261123`; the final raw report and hashes here identify this independent recheck.
