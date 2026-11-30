# Initial Base UI integration

November 22, 2026. Uncommitted reviewed source is pinned by source-sha256.json
and the source snapshots. Oracle package commit:6d05f05. No size algorithm or
human-study assets changed. No package was published.

## API and adopted relationships

createBaseUIThemeOptions returns scoped CSS plus root, portal, control, frame,
input and label props. The optional module imports neither React nor Base UI.
Role size/family/weight/line height, reference composition, control placement
and scope readiness use one pure model and two receiving paths: semantic DOM
and actual Base UI1.8.0Button/Input/Dialog. Headless Base UI supplies no spacing
ladder to remap. Apps consume --type-rhythm and retain decoration/frame sizes.

The new opt-in input selector reaches the existing native editor collaborator.
It does not certify that collaborator's entire implementation or native paint.
The factory is exported from the package entry/build map; isolated ESM/CJS/DTS
build and TypeScript/changed-file ESLint pass. See component-integrations.md.

## Oracle-first defect and strengthening

The initial adapter's unbounded generic descendant selectors let outer20px
rules override inner14px roles when the outer stylesheet appeared last. The
first RED attempt accidentally shared neighbor/nested class names, masking the
bug. Distinct names expose4/24selected scope failures on unchanged production.
That RED is preserved and is not counted as mutation evidence.

Native CSS @scope lower bounds plus marked roots/portals fix this Base UI
boundary in either order. Independent reviewers reran the original witness;
a separate64case nesting matrix passes. The @scope mechanism is supported by
the three installed current engines; the full adapter campaign is Chromium.
Mixed nesting with other unmarked adapters/raw generated CSS remains open.

Review also found a surviving normalization fault, fixture-duplicated frame
centering and weak missing-size metadata. Exact selected-face glyph geometry,
unduplicated receiving styles and exact missing-size lists now distinguish
those faults. Histories retain25generated runs, the fixed seed and constructed
states; defaults, independent400/700weights/colors, font swaps, nested/order and
parent/child updates, and portals inside neighboring prose are covered.

## Final bounded evidence

base-ui-full-adapter-final reports240passing baseline checks,32/32faults killed
by registered laws (25generated,7authored),0gaps,0nondeterministic routes.
Prior empty review attempts are explicitly excluded. Both independent final
reviews find no remaining confirmed defect in this bounded adapter.
The initial32fault campaign had one portal-marker gap; the final portal-in-
neighbor-prose witness closes that distinction. Earlier reports are retained.

## Delivery and limits

Base UI1.8.0is declared in example/package.json and the portable lockfile.
The configured dependency proxy was unavailable; tests used the real cached
package from an offline scratch install through a local node_modules symlink.
Scratch Babel7.29.14was unavailable, so that scratch install alone used7.29.13.
The repository already has7.29.14and did not receive that scratch override.
No proxy setting was bypassed; no installation workaround was committed.
A clean-network installation still needs verification.

The adapter has not been added to the demo selector. Select/custom render,
responsive recipes, more versions/scripts, full Firefox/WebKit rendering,
normalizer callback mutation ownership and native-input paint are unfinished.
Older CSS @scope support is not promised. Shared Radix/MUI contracts and this
bounded headless receiver do not certify every host or all nested combinations.
