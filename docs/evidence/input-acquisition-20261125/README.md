# Native-input browser acquisition repair

Both native-input receiver suites now honor the shared receiving-browser
selection helper. Explicit Firefox/WebKit/Chrome/Edge requests are no longer
silently replaced by a hardcoded macOS executable. Existing typography cases,
checks, callback caps and budgets are unchanged.

The narrow registered acquisition oracle runs the actual setup/teardown
callbacks with controlled collaborators. Original acquisition fails34of40
requests; repaired acquisition passes44/44checks. The existing helper passes
603/603. The final gap report records8owned kills and zero owned gaps, plus
457unowned warnings outside the narrow acquisition selectors. Those warnings
are not judged typography code.

Two independent reviews support this bounded repair. Actual Chrome158 and
Playwright WebKit26.5 each passed42frame+97decorated checks. The historical
Firefox157 interval retained geometry/lifecycle and trace-determinism failures;
it is not an all-green browser certificate. The later final-source neighboring
matrix is recorded in the [font-loading repair](../partial-font-refresh-20261125/README.md).

[Records](records.tar.gz) contain the original detailed README, RED/GREEN/gap
logs, authored faults, actual receiving and before/current comparisons, full
reviews, source snapshots and preservation checks. The
[manifest](archive-manifest.json) binds every decompressed record and the exact
reviewed source bytes. No credentials, browser profile, dependency tree, study
session or local review ledger is included. All63frozen study files remain
unchanged.

Reproduce the controlled acquisition checks from this repository:

```sh
pnpm exec vitest run --config oracles/input-acquisition.vitest.config.ts
pnpm exec vitest run --config oracles/browser-launch.vitest.config.ts
```

Source/identity transport is received only at this helper boundary. This does
not establish Windows execution, old browser floors, native paint/caret safety
or general automatic mutation transport into separately built browser bundles.
