# Composition callback receiving: review and plan

2026-11-23. Review-plan only, against the source hashes in `realm-probe.json`. Oracle pin 6d05f05. The oracle-review skill, checklist v1 and glossary were read fresh. No shared implementation, oracle, font, study or dependency edits. One bounded Chrome probe ran the original callback and the framework-instrumented callback; no campaign or mutation kill is claimed.

## Decision

**Adding `oracles/composition-browser-driver.ts#read` to the reference oracle is not sufficient for automatic callback mutation coverage with this pin.** Ownership is needed, but source instrumentation crosses into Playwright's separate JavaScript realm without a runtime there. The missing receiving runtime is a confirmed toolchain boundary, not a geometry-law rejection.

There is a possible supported **authored receiving witness** using the CLI's built-in raw source patches while only the Node-side compiler files are in the automatic `--source` set. That is distinct from automatic callback coverage. It must not be used to remove the driver from an existing full source inventory and call the historical gap closed. The full callback gap remains open pending supported framework handling.

## Historical gap and actual path

Archived run 6f6be37fbb9d in `work/overnight-20261122/final-receiving` has the gap:

```text
oracles/composition-browser-driver.ts:M61
oracles/composition-browser-driver.ts#read:value-undefined:
const root = ( id === `managed` ? document . querySelector ( `#managed article` ) : document . getElementById ( id ) ) ! , rect = root . getBoundingClientRect ( )
document.querySelector(`#managed article`) → undefined
```

It was **unreached**, not killed: the cancellation-isolation oracle owns the driver but its controlled Playwright `evaluate` records the passed CSS without executing the callback. That controlled oracle's stated law concerns cancellation/page ownership, not DOM geometry. Its passing result cannot establish callback selector integrity (ORC-005/014).

The existing `reference-composition.oracle.test.ts` does run the real path: authored settings → instrumented Typography/prose/reference compiler → `renderComposition` → real loaded browser → managed/control roots → `read` → `layout` observation → baseline/height/protection comparison. Its current owns list contains only the three compiler files, so it is not an owner of `read` for the historical gap.

Independent prediction from the adopted profile law: the constructed Inter 16/20 regression requests first-baseline protection 2.4×16×1490/2048+2 = **29.9375px**, and last-baseline protection 0.7×16×1490/2048+2 = **10.1484375px**. Selecting the ordinary control as the managed root should not satisfy that protection promise. The unchanged actual callback's ordinary control in the realm probe measures 16px above/4px below; that observation comes from browser layout, not the production compiler/model. This predicts a useful noncrashing wrong-root receiving challenge at the existing protection checkpoint.

## Confirmed framework boundary

Read from the installed source:

1. `oracle-gaps/analysis.mjs#analyze` calls `instrument` for **every selected source file**, before choosing mutants or running baselines. Function-only `owns` entries control ownership; they do not restrict which parts of the file are instrumented.
2. `schemata.mjs` emits unguarded calls such as `globalThis.__oracleGaps.v(...)`, `.m(...)`, `.cmp(...)` inside the serialized callback. `read` is a named nested function and a valid owns target.
3. `capture-setup.mjs` installs that runtime in the Vitest worker. The pinned package contains no Playwright/browser-runtime adapter or bridge (`addInitScript`, `exposeBinding`, `exposeFunction` and Playwright/browser-runtime searches found none).
4. Playwright serializes the callback into the page; Node globals and their closures do not follow it.

The full selected driver would first encounter this in **font initialization**, before `read`: its font-setup callback contains `globalThis.__oracleGaps.m(24) || document.fonts.add(...)`. Merely owning `#read` cannot prevent that whole-file instrumentation. The emitted setup is saved in `framework-instrumented-font-setup.ts`.

### Bounded receiving probe

`realm-probe.cjs` uses the installed framework's own `instrument` function on the unchanged real driver source. It extracts the real composition callback using TypeScript's AST, erases TypeScript syntax, and passes it to actual Chrome 157.0.8103.79. It neither replaces the driver source nor installs a page shim. One exact Inter 400 face is loaded, and the same legal two-paragraph history/input is passed to both callback variants.

Result (`realm-probe.json`/`.log`):

- Page runtime: `typeof globalThis.__oracleGaps === "undefined"`; document exists; fonts are loaded.
- Original callback: returned **2 managed blocks and 2 control blocks**, with actual baseline/box observations.
- Framework-instrumented callback: `page.evaluate: TypeError: Cannot read properties of undefined (reading 'v')` on its first `document.fonts.load` wrapper, **before layout observation or target M61**.
- The instrumenter emits the exact historical M61 site/key at line 112 (its global numeric offset differs when another selected source precedes it).

This is a **runtime/setup failure caused by instrumentation in the receiving realm**. It is not a registered law kill, not RED for a product geometry defect, and not evidence that the selector fault is judged. The original source and emitted callback are preserved beside the probe.

The reference oracle currently catches all receiving exceptions and turns them into `{ok:false}` before its check reports `valid composition failed`. That wrapper must not turn a missing instrumentation runtime, unavailable browser or font initialization failure into a claimed behavioral kill. The baseline failure would also make the affected routes unusable for mutant judgment. Any implementation phase must preserve setup/runtime classification before counting kills (ORC-006/010).

## Supported receiving work versus the unresolved automatic gap

The built-in authored-mutant mechanism is relevant, but does not magically fix the automatic baseline:

- `check.mjs` instruments the selected `--source` list for both baselines even when `--only authored:...` is used. If that list includes this driver, the page-runtime failure still occurs first.
- `analysis.mjs` separately includes files named in owns declarations in its TypeScript ownership program.
- The authored-mutant loop resolves ownership for each authored `source`, then serves that file's **raw patched text**, without instrumenting the patch. It does not require that authored source to be in the automatic `--source` list.

Therefore the source supports this **proposal**, not yet a run result: an existing Node compiler-source campaign plus a precise `read` receiving owner could run an official authored wrong-root challenge in the real browser, with the uninstrumented driver as the baseline and the CLI's own uninstrumented patch as the mutant. No custom mutation transform, copied implementation, runtime shim or project-specific bridge is needed.

That targeted witness would establish only that the registered reference-composition law rejects the named browser wrong answer. The historical automatic M61 gap and full-driver automatic inventory remain unresolved; record both statuses. Dropping an automatic source just to erase its gaps would be a quiet exclusion, not closure.

## Smallest faithful next steps

1. **Report the framework limitation with this reproducer and exact key.** Ask for supported cross-realm mutation/capture handling or an explicit maintainer disposition. A complete solution must carry active-mutant identity and site reach/observations back to the correct test, distinguish page setup failures, support repeated baselines and cleanup, and avoid leaks across histories. Do not build that machinery locally as a package workaround.
2. **Before editing, load oracle authoring/design and evaluate this review.** Retain the adopted composition law, independent model, all generated dimensions, fixed/random budgets and constructed witnesses. Add the precise real receiving owner if proceeding; do not ask the cancellation mocks to claim geometry coverage.
3. **Use a noncrashing semantic receiving challenge first.** Via the official authored format, replace the managed-root selector with `document.getElementById('control')`. Both roots exist; the callback returns valid geometry; the Inter 16/20 extended-profile witness should be rejected by first/last protection at `layout`. This distinguishes missing measurement judgment from a setup failure. Run the same registered law/model/check and preserve the actual rejection route. The proposed targeted `--source` set remains the Node compiler sources; clearly label its finite purpose and the separate automatic-driver gap.
4. **Keep the original undefined-selector challenge explicit.** Once a supported receiving runtime exists, rerun the original M61 key under the real owner with unchanged full source inventory. Classify its outcome at the actual boundary; do not count the missing-runtime crash as its kill. Also preserve a receiving setup-failure witness that throws before geometry observation, so unrelated failures cannot borrow the geometry law's name.
5. **Close only with evidence.** Archive source identity, baseline/reach, the semantic wrong-root rejection, original/nearby fault classifications, cleanup and independent review. Full callback automatic closure needs the supported toolchain path; the targeted authored witness alone cannot provide it.

No implementation or shared oracle edit was made in this review-plan. The API/model need not change merely because the mutation runtime cannot enter a page realm.

## Evidence and limits

`realm-probe.json` includes SHA256 identities for the driver, reference oracle, cancellation-isolation oracle and the framework's schemata/capture/check/ownership sources. `source-hashes.json` adds the historical report and review artifacts. The probe is Chrome-only and checks the serialization/runtime premise, not a browser layout matrix, the complete generated reference campaign, cancellation behavior or font paint. The separate original-size normalization/font-study findings are unchanged.

This is an independent focused review-plan, not a claim that the existing oracle has been fully audited or repaired against all ORC requirements. The substantive obligations considered here are ORC-001/002/005/006/010/012/014/015; implementing the plan would trigger the full authoring evidence set. No grammar/range/state was changed, so this review itself makes no ORC-004/007/008/013/016 implementation claim.
