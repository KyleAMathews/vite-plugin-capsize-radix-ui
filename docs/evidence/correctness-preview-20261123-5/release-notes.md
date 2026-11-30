Experimental working-tree snapshot for real-app testing; APIs and output will change. Use immutable versioned tarball URLs below. The repository tag identifies the base commit, while each tarball's SNAPSHOT.json identifies the actual source/build snapshot. No source commits were pushed.

- Fixed native input alignment to each actual control role size, including small Radix fields. Physical font normalization no longer changes the reference geometry target.
- Rebuilt demo MUI Text/Heading size props with coherent text, inline-code and paragraph geometry through live updates. Demo code is separate from the package's adapter APIs.
- Retained body-size rhythm/spacing tokens, deterministic SSR normal line height, and standalone DevTools with bundled Radix dependencies.

Validation:17native-placement checks each in Chromium/Firefox/WebKit,312headless integration checks,37focused native paint/frame/editing checks per engine,37demo-MUI checks, both demo integration modes×39fonts in all three engines, types/lint/build. The full native paint campaign is NOT green: actual clipping and a separate raster comparator sensitivity remain. Automatic browser-bundle mutation transport is a framework limitation; retained direct-source mutants reject through registered laws.

Known limits: modern CSS/browser requirements remain; broader browser-support lint is RED and blocks stable release. Native clipping protection, arbitrary mixed bare lists, fallback shifts, variable fonts, other scripts and cross-OS coverage remain incomplete. The line-gap binary prototype is research only and is not shipped. See PREVIEW.md inside the engine tarball.

Engine dependency URL:
https://github.com/KyleAMathews/vite-plugin-capsize-radix-ui/releases/download/typography-next-preview-20261123-05/vite-plugin-capsize-radix-0.3.0-preview.20261123.5.tgz

Optional standalone DevTools dependency URL:
https://github.com/KyleAMathews/vite-plugin-capsize-radix-ui/releases/download/typography-next-preview-20261123-05/typography-next-devtools-0.3.0-preview.20261123.5.tgz

React18/19 and ReactDOM are the only standalone DevTools peers; Radix is bundled. Existing main-package DevTools imports remain supported. Frozen human study and font assets are unchanged and are not included.
