# Shared integration registration — preflight oracle review

Reviewed the staged compiler, driver, fixture split and identity types against the
current repository source on November 22, 2026. Read the installed oracles-review
skill, glossary and checklist v1 in full. This is a read-only source review; no
oracle-gaps campaign, browser run or repository edit was made. The parent has a
campaign in progress against the unchanged harness.

No confirmed current Radix/MUI semantic defect was found in the staged change.
The native renderer from `Composition` through `Host` is byte-for-byte unchanged
apart from its surrounding imports/declarations. Measurement functions, marker
placement, font inputs and cleanup are preserved. Adapter factories still execute
in the instrumented Node graph; browser imports of CompiledThemes are type-only.
Moving package names into the compiler registry does not recompile adapters in
the browser. The independent model and expected host identities do not import the
new registration list.

## Rebuilt observation

For a numeric theme at base16, body leading1.25, heading leading1.1, ratio2 and
density1, the contract predicts body size16/line20, heading size32/line35.2,
Radix space4=20 and MUI spacing2=20. The neighboring and nested default body is
size14/line21. These predictions come from the adopted role and native16px=one
rhythm promises in docs/component-integrations.md and the Kyle Mathews
2026-11-21 decision recorded in the oracle, not adapter output.

The unchanged grammar can generate that numeric history. Its model reconstructs
body rhythm from authored settings, applies the independent native-spacing
coefficients and reconstructs the role scale. The compiler registry invokes the
same public adapter factories as before. Each registered browser renderer mounts
the same native components and the shared geometry observer returns their
computed type and actual edges. The existing role, spacing and context checks
compare those observations with the predictions above at every update phase.

A missing MUI registration cannot silently remove MUI's obligation: the oracle
still independently requires p.mui, its compiled readiness and the expected
neighbor/nested observations. Removing a compiler context causes a receiving
failure, rather than changing the expected model. No history dimension, declared
state, fixed seed, run count or tolerance changes in this proposal.

## Design-limit correction

The design says there is a shared main/neighbor/nested context matrix. In the
staged source only compiler context creation and observation collection use that
matrix. Main/neighbor mounting remains an inline pair in integration-fixture.tsx;
nested mounting remains the native Host's recursive JSX at
integration-native-fixtures.tsx:484–499.

Concrete consequence: add a third registered Fixture that mounts the declared
root roles but does not duplicate Host's nested recursion. The generic observer
then calls geometry('<host>-nested') with no matching section. The registration
interface does not explain or supply that required child, so this is still a
native-fixture obligation, not common orchestration. This does not break either
current host. Before describing the kit as a complete shared context matrix,
either provide the nested child through common orchestration or explicitly
record the native renderer's nesting obligation. Keep the distinction from
Base UI/shadcn receiving coverage, which does not exist yet.

The generic measurement helper also retains existing host-specific selectors for
input frames and Radix-only flow/default composition. A future native fixture
needs real receiving work for those measurements; a registration alone does not
certify it. The current design correctly leaves native API semantics separate.

The root mount order changes from context-first (Radix-main, MUI-main, then
neighbors) to host-first. No promised observation was found to depend on that
order because measurements use scope/frame-relative geometry. Keeping the old
order would make the refactor smaller observationally; this is an optional
conservatism, not a demonstrated defect.

## Evidence still required after application

The staged proposal is not a completed refactor certificate. Run the same
unchanged oracle/seed on the applied source, native config/composition neighbors,
type checks and representative adapter mutants. Do not count a browser build or
mutation setup failure as a law rejection. Review the applied implementation
again after any fixes. No new-law approval is needed for the representation
change described here.

## Checklist disposition

- ORC-001: existing adopted authority/limits retained; no new law proposed.
- ORC-002: model remains independent; registration data stays in the driver.
- ORC-003: existing law/model prose unchanged; native mechanics are moved intact.
- ORC-004: grammar unchanged, with no narrowed domain detected.
- ORC-005: same production entry points and observation code preserved by source
  comparison; applied real receiving execution remains pending.
- ORC-006: existing calibrations retained; applied mutant replay pending.
- ORC-007: fixed/random campaigns and budgets unchanged.
- ORC-008: not triggered by a model-state change; no stateful model is changed.
- ORC-009: no new model-only concept; host/context names remain driver identities.
- ORC-010: history ownership/cleanup path unchanged; import/package registration
  movement does not change its guarded build/acquisition flow.
- ORC-011: no concrete newly shared semantic fault was identified that needs a
  second model formulation; current independent model remains intact.
- ORC-012: this report is bounded preflight evidence, not an oracle-repaired or
  whole-library audit claim; final versioned evidence is pending.
- ORC-013: no new boundary/range law is introduced; existing law witnesses remain.
- ORC-014: existing real Radix/MUI fixtures preserved by source comparison;
  applied receiving execution pending; new hosts explicitly unverified.
- ORC-015: declared states and constructed histories unchanged.
- ORC-016: no oracle tests or ordinary tests are added or rewritten.

## Follow-up: selected native face premise and nested injection

Reviewed the current general integration oracle and revised staged registration
without running a campaign or editing the repository.

The raw `integration-kit-before/summary.md` shows the unchanged receiving path
returning Work Sans Button weight500 with lowercase:null. The catalog loader
only adds extra300/500 resources for Inter, Josefin Sans, Literata, Source Code
Pro and Space Mono; Work Sans's ordinary400/700 manifest entries do not establish
an exact500 instance. The old check gated this measurement on authored body400
and therefore demanded an exact physical result using the wrong face premise.
Selecting the catalog entry using the computed receiver weight repairs that
premise and does not justify changing text size, line height or profile laws.
The two changed paths cover the main controls and standalone MUI controls.
All other role/size/leading/family checks remain present. Existing numeric Inter
and mixed Work Sans constructed histories supply positive and missing evidence
respectively; adding their declared states does not narrow any history.

One enforcement concern accompanies output-selected evidence: the general
control check does not independently assert the expected native weight. For an
otherwise passing Inter control observation, change actual.button.weight to600
(no exact600 resource in this fixture) and its lowercase value to99. The revised
anchor guard becomes false, and no other assertion in that general control
branch rejects either change. This is a concrete source-level checker witness,
not a demonstrated product regression. The independent integration-controls
oracle already checks Radix button500 and MUI's authored weight, so the combined
suite has a suitable premise check. Before treating the general oracle alone as
certifying native control weight/scale, either include that independent native
weight check here or explicitly run/cite the companion receiving oracle as part
of this boundary. In particular, plan-only reach `anchor(font,500)` does not
prove that a wrongly rendered control still selected500. A targeted wrong-weight
calibration would make this distinction durable. The correct repair is not to
restore the authored-body400 measurement guard.

The revised staged `RegisteredIntegrationFixture` now creates the nested fixture
through the same registration and injects that node into the native renderer.
The renderer chooses its location inside the receiving Theme/ThemeProvider;
it no longer owns nested theme selection/recursion. Its nested ID and settings
match the original Host recursion (14px,1.5 numeric leading,density1,no portal).
This addresses the specific shared-nesting limitation from the initial review.
Main/neighbor iteration still uses its explicit pair; that is a root-vs-nested
placement distinction with a real job, not a new typography rule. No additional
current-host semantic loss was identified by source inspection.

Applied receiving, type and mutant evidence remain pending. The Work Sans RED
is an oracle-premise failure, not a production mutation kill; the report's three
blocked mutants must not be counted as rejected.

## R15 disposition after independent native-weight model

The current source repairs the output-controlled evidence guard. The model now
predicts control weights from authored settings plus host facts; each branch
requires actual.weight to equal that expected weight before interpreting its
lowercase observation. Exact anchor selection uses the expected weight, and a
missing anchor requires null evidence rather than accepting a fabricated value.
Both in-scope controls and standalone MUI controls follow this rule.

Independently checked the installed Radix native stylesheet/reset sources:
TextField's input has rt-reset normal400, Button uses medium500, and
SelectTrigger uses the regular token which this integration maps to authored
body weight. These facts agree with the existing companion native-control
model. MUI controls retain their existing authored-body role. No overconstraint
was found for the stated native fixtures/Chrome domain; computed numeric weight
strings are the observed CSS boundary here.

The new `native control evidence guard` calibration retains the Inter
weight600/lowercase99 witness. The raw `integration-evidence-guard-red` report
shows exactly that calibration failing because the old checker accepted the
corruption. This is valid checker RED evidence, not a production mutation kill.
With the new independent weight comparison, that corruption is rejected by
source inspection regardless of anchor availability. The original Work Sans500
history remains legal and still requires null exact evidence; no font-size,
line-height, profile, family, history or run-budget rule is relaxed.

R15 is fixed in the reviewed source. No residual defect was identified in this
premise correction. Applied GREEN/type/mutant results remain pending in the
parent's running `integration-kit-before-final` campaign. The staged shared
nested-child correction remains sound under the earlier source review.

## Final applied implementation review

Reviewed the actual repository files after application and the unused React
import cleanup. No additional semantic defect was identified. The exact reviewed
SHA256 manifest is `review-integration-registration-hashes.json`, next to this
report; it includes registration/compiler/fixture/driver/model/oracle files and
the relevant measurement/native callback collaborators.

Independent AST-normalized source comparisons against integration-kit-original
show these function bodies unchanged: reference, trimInputs, geometry, clear,
Composition and ManagedRoles. The native Host's only orchestration change is
receiving its nested child instead of creating it recursively. The shared
RegisteredIntegrationFixture gives that child the same ID/settings and both
native renderers place it inside their receiving providers, retaining nested
scope and MUI React context. Direct and isolated native roles remain mounted.

Executed a read-only evaluation of integration-hosts.ts and derived root mount
order from its actual exported lists. It is exactly radix-main, mui-main,
radix-neighbor, mui-neighbor, matching the original explicit JSX order. The
compiler's property insertion order differs, but the same six named scoped
packets are produced and caller geometry never depends on dictionary order.

Registration omissions remain observable. Compiler and fixture registries are
checked against the declared host identity type. Removing a host from the shared
identity list does not remove the independent model's obligation: MUI absence
still reaches `ready components absent` (or driver failure for absent compiled
contexts), and the check also requires native role/neighbor/nested observations
and six scoped styles. A new host needs its own independent native facts and
receiving evidence; the registration cannot supply those expectations.

The compiler registry's production factories execute in the instrumented Node
graph. Browser modules import CompiledThemes as a type only, then restore the
existing recorded MUI callback packets. The full compiled packet remains part of
the layout-cache key, so changed adapter output receives a fresh mount. The new
package registry is only Vite dependency resolution metadata. The ownership
checks before/after host acquisition and failure-preserving clear/close flow are
unchanged. No model imports registration or production calculations.

The native-role weight/evidence repair remains sound as recorded under R15.
The current opening law prose now explains native weights and null measurement
semantics; old and new checks preserve all ordinary type/leading/profile/family
obligations. The independent medium500 premise and corruption witness remain
in the generated oracle.

The completed pre-refactor selected campaign reports253 passing checks,
747 skipped and three authored mutants rejected through reproducible law routes.
The applied post-refactor campaign was still running at this review checkpoint.
Those selected results cover the specified numeric/mixed/normal/missing/spacing/
profile/responsive witnesses; they are not the full39-family/random integration
campaign. The parent must append final post-refactor results and source hashes
before marking the slice complete. This review does not claim Base UI/shadcn
integration, universal font paint safety or closure of the separate known native
control rendering failures.

Checklist dispositions from the initial review still apply. ORC-005/006/012/014
now have applied-source evidence and a completed matching pre-refactor selected
run; final receiving/mutant comparison remains pending. No new ordinary tests,
skips within an oracle, model-domain restriction or production-first defect fix
was introduced by the registration refactor itself.
