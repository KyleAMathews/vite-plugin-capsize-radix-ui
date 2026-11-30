# Native MUI contrast and responsive leading repair

The adapter now preserves native control colors and label leading when authored
typography changes at responsive breakpoints. Standalone native role packets,
authored body/heading colors and leading, CSS-wide colors, application variables,
and explicit native `color`/`sx` requests remain supported.

The source repair was independently reviewed before adoption. The initial
oracle missed some recorded observations and stylesheet changes made through
Emotion's CSSOM. Both enforcement defects were repaired with production pinned.
`closing-review.md` independently verifies that changed fixture inputs invalidate
the premise while changed generated Emotion output remains an allowed
representation. The earlier finding and its correction are retained separately.

`adoption.json` records the exact starting and adopted source hashes. The author
observed unchanged-source RED, then 33/33 final receiver checks, 2/2 actual CSSOM
controls, 170/170 normalization neighbors and 3/3 selected native-inheritance
checks. Four selected authored source faults fail their registered laws. This is
a bounded source-fault check, not a complete generated mutation-space audit.
See `author-report.md` and `selected-gap-summary.md` for the exact claims.

Run the maintained receiver from the repository root:

```sh
pnpm exec vitest run --config oracles/mui-responsive-ownership.vitest.config.ts
pnpm exec tsc --noEmit --project oracles/mui-responsive-ownership.tsconfig.json
```

The receiver uses actual installed MUI in Chromium. Eight histories exercise
options-only and mounted CSS, two authored responsive boundaries and returns,
recipe updates, both palette modes, native Buttons/InputBase/TextField/InputLabel,
body/heading Typography, DialogTitle, Box, nested colors and same-element requests.
It does not establish universal Unicode paint, arbitrary external CSS, all
component libraries, other engines, older browser floors, or full application
compatibility. The repair adds `@layer`, which is older than the existing
`@scope` requirement; it does not resolve that compatibility requirement.

Raw author controls, full CSSOM receipts and the independent probe remain in
this chat's `work/night-20261128/composition` directory. This compact evidence
record preserves the reviewed patch, reports and source identities.

## Canonical receiving

The adopted source passes33/33receiver checks, receiver TypeScript and targeted
lint. Package, standalone DevTools and demo rebuilds pass. The first sandboxed
receiver attempt could not bind its localhost server; the rerun with browser
access passed. That setup failure is not semantic RED.

The packed artifact passes nine public runtime entry imports in ESM/CommonJS,
four adapter SSR calls in both formats, strict ESM/CommonJS type consumers,
exact-font measurement and original-byte compilation. React/Radix peers remain
absent. This consumer uses a copied previously installed dependency tree: a
fresh install could not finish because cached tarballs were unavailable and the
public npm connectivity check returned503. No dependency version or override
changed. The artifact is local receiving output, not a new published version.
