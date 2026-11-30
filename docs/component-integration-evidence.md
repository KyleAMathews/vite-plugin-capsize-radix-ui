# Native integration evidence — November 21, 2026

The Radix Themes and MUI adapters implement the approved shared typography,
exterior-profile, native-spacing, composition, context and update/readiness
laws. The typography.js-shaped API remains the source of settings. Native16px
maps to one body rhythm times density; Radix retains its nonlinear ladder and
MUI its native8px spacing unit. Native decoration remains library-specific.

Base commit: `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`. Changes remain uncommitted. The exact source, dependency,
demo and font-fixture inputs are recorded in [input-sha256.json](./evidence/integrations-20261121/input-sha256.json).
Oracles stays pinned to `6d05f05`. No dependency403 or recovery override occurred.

## Results

| Check | Result |
| --- | --- |
| Shared oracle baseline | 1,056 checks pass:45 config,21 spacing,990 receiving/calibration/reach/determinism checks |
| Full mutation audit | 139/139 rejected on reproducible routes:134 generated,5 authored;0 gaps;0 production crashes;0 unstable tests |
| Neighboring laws | 4,796 checks passed across13 oracle files and9 ordinary plugin tests; the neighboring mutation run sampled1 fault |
| Demo receiving | 39 fonts ×2 libraries ×3 browsers =234 font cases;2,106 two-line specimen boxes |
| Application behavior | Project creation, search, native tab selection, host-specific code example, override persistence and mobile layout pass |
| MUI pixel paint | Chrome:156 geometry rows and312 control paint comparisons;0 missing or changed ink pixels; undersized controls fail the positive controls |
| Color contrast | 37,895 text and4,968 control observations across six themes, desktop/mobile and three browsers;0 failures or unresolved compositions |
| Types, lint, package/demo builds | Pass |

The raw [oracle report](./evidence/integrations-20261121/oracle-summary.md),
[mutant results](./evidence/integrations-20261121/oracle-results.json),
[reach counts](./evidence/integrations-20261121/reach.json) and
[browser summary](./evidence/integrations-20261121/browser-summary.json) are retained.
Every declared reach state has a positive count. Each of the six receiving
laws has a bound corrupted-observation calibration; the fixed seed20261121
and random campaigns remain, with25 runs for browser properties and100 for
fast handoff properties. Reach counts retain the first passing baseline's
named case/campaign records, excluding later mutation repetitions.

## Defect and reduction evidence

The unchanged Radix mapping failed first: gap4 stayed16px at body rhythms20px
and28px. The adopted mapping produces20px and28px, and keeps step5 at1.5 times
step4. The fixed-gap and flattened-ladder authored faults are rejected.

A live Radix dialog lost its typography scope because Radix recreated Theme in
the portal. Explicit portalProps fix the receiving witness. The lost-portal
fault is rejected by both the handoff context and rendered context checks.

Bodoni Moda exposed target-font cap units in MUI exterior padding: a heading
box measured52.734375px where the independent reference predicted53.59246px.
Numeric Inter-reference reserves fix it. The old reserve is retained as an
authored fault and rejected by the exterior-profile law.

A receiving test exposed MUI specimen sizes reusing h1 reserves (for example,
63.625px versus33.38635px at the smallest Inter specimen). Every demo size now
uses its own reference exterior reserve. The updated2,106-box harness passes.

The color audit found body text color overriding native filled-button contrast,
and faded inactive tabs. Controls retain native contrast colors; demo tabs use
full opacity. Normal-text minimum contrast is4.560:1;
large text3.538:1; essential controls3.450:1.

The grammar trigger fired for six laws and later for at least three gaps in
createMuiThemeOptions. [The grammar record](./component-integration-grammar.md)
accounts for each retained part and the alternatives. The independent equations
were preserved. Standalone ThemeProvider receiving checks (no semantic CSS)
strengthen the existing role/exterior laws. The strengthened1,056-check oracle
passed before and after removing redundant native overrides; no difference
was found in promised geometry within that sampled scope. Native casing and
letter spacing remain free and now follow MUI defaults. An inner20s property
budget fixes failure-shrinking overruns without removing histories or runs.

Initial RED outputs are retained as compressed logs: integration-red-20261121.log.gz, integration-portal-red.log.gz, integration-all-baseline.log.gz.

## Replay and limits

```sh
pnpm demo:build
pnpm demo:test:integrations
DEMO_INTEGRATION=mui BROWSERS=chromium pnpm demo:test
CONTRAST_INTEGRATION=mui pnpm demo:test:contrast
pnpm exec oracle-gaps --package "$PWD" \
  --config oracles/integration.vitest.config.ts \
  --source src/typography/integration-spacing.ts,src/typography/mui.ts,src/typography/radix.ts \
  --mutants oracles/mutants/integrations --seed 20261121 --contexts 2 \
  --out /tmp/integration-reviewed
```

The browser oracle covers base12..22, ratio1.2..2.5, finite body leading.8..1.9,
heading leading.8..1.6, density.5..1.5, explicit samples,39 prepared font families,
three viewport boundary points, nested/neighbor themes, dialogs/menus and repeated
updates. Inter-normal body leading receives independently measured inputs;
integration heading leading is numeric in this grammar. Core and demo checks
also exercise normal heading leading. Computed size/leading tolerance is.01px
and layout tolerance.1px; the three-browser demo specimen bound is.6px.

This is finite evidence for Radix Themes3 and MUI9.5.0 with the installed browsers.
It does not certify every glyph, future host releases, arbitrary CSS overrides
or equal total control heights. boxHeight/boxAlign and further adapters remain
in TODO.md. The decorative account dot was removed and absence is browser-tested.
