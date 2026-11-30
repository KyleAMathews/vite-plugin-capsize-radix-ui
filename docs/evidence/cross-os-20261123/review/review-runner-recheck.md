# Portable runner P-R4/P-R5 repair recheck

Both original causal cases are repaired in tested runner source
`sha256:54b528f87a3ccb0f889a8606d0c1c0355a596d426a5897993e79d5a37e00472a`.
The live source and both private copied runners had that exact hash at probe
execution. Hashes and raw observations are in `review-runner-recheck.json`.

## Tracked deletion

The same private fixture commits and then deletes src/tracked.ts. The repaired
runner now records `{file:'src/tracked.ts',status:'deleted',sha256:null}` and
continues past source/OS provenance. Other extant source entries retain content
hashes. The fake fixture subsequently reports missing Playwright, as intended;
that unrelated controlled absence is not a typography or browser result.

Source inspection confirms only ENOENT is converted to a deletion entry. Other
read failures still propagate rather than becoming fake deletions.

## Frozen-tree guard

The same private fixture has evidence-link pointing into prototype/dist. The
repaired runner refuses --out evidence-link/new-report before creating its
output directory, with `Evidence must stay outside the frozen prototype fixtures`.
No platform.json or output directory is written inside the protected scratch tree.

Nearby controls in `review-runner-controls.json` also establish:

- Direct protected child: refused, no directory/report created.
- Linked protected child with multiple missing ancestors: refused, no write.
- Existing symlink to a legitimate outside directory: allowed to create its new
  report; it then encounters the deliberate missing-browser premise separately.

The canonical-path repair therefore distinguishes the tested protected and
unprotected destinations instead of rejecting all linked output locations.
It uses native realpath/path operations; this macOS test does not certify Windows
junction behavior or defend against a hostile concurrent symlink swap.

No new semantic finding arose from these two rechecks. No --run campaign or actual
browser was started; only fake repositories/catalogs under review-runner-probes
were changed. No production, oracle, documentation, study or real fixture edits.
