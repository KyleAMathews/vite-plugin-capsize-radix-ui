# Typography.js DevTools (experimental)

Controlled live typography controls for React apps using any component system.
Radix controls and their styles are bundled; no Radix installation is needed.
React and React DOM are peers (18.2+ or19), using your application's instances.

```tsx
import { TypographyDevtools } from "typography-next-devtools"
import "typography-next-devtools/styles.css"

;<TypographyDevtools
  value={settings}
  onChange={setSettings}
  defaultValue={defaults}
  presets={presets}
  fonts={fontNames}
  theme={compiledTheme}
  ready={fontsAndMeasurementsReady}
/>
```

The application owns settings, theme compilation, font loading and diagnostics.
Mount the panel outside the generated typography scope; its own typography is
fixed while you edit. Import the stylesheet once; it also styles portalled
menus. This experimental release requires CSS `@scope` support.

Install the versioned standalone tarball from the GitHub preview release as a
dev dependency. Gate mounting/importing to development in your app's build setup
to omit the optional editor from production.

[Full API and host example](https://github.com/KyleAMathews/vite-plugin-capsize-radix-ui/releases)
are included in the release's `devtools.md` asset and main package docs/devtools.md.

The existing main-package `/typography/devtools` and `/typography/devtools.css`
imports remain available and ship the same bundles. The core engine is separate.
Third-party notices for bundled code/styles are in dist/THIRD_PARTY_NOTICES.txt.
