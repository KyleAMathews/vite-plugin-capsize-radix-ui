# Theme to application milestone

The API and integration design follow the [guiding principles](typography-engine.md#guiding-principles):
switching fonts should be as easy as switching colors, and high-level controls
should express typography's relationships and compile them into precise CSS.

The 2026-11-21 direction from Kyle Mathews is to translate ordinary Inter
sizing and line height across fonts, preserve the typography.js-style API,
and use one theme for reading content and component libraries. Exterior
profiles protect first/last-line ink; they never change scale or line height.

The numeric resolver retains its adopted 16px / 1.45 / 1.1 / 2 defaults.
The facade retains these familiar defaults too. All demo presets explicitly use `normal` for body text and 1.1 for headings.
Body and heading line height remain configurable in the live controls.

The new boundary has four laws: reference scale, role line height and evidence,
linear rhythm, and CSS handoff. The first three reuse the existing relationships
at the facade; the last exercises their semantic/Radix receiving boundary.
The normal mode is authorized by the user's clarified Inter reference and the
approved plan to promote the prototype into the supported API. No laws are
being retired or narrowed. No design-grammar trigger fires before authoring:
four laws, one reference-size/line-height selection per role, no prior model
change and no gap run yet.

`Typography` has the familiar `options`, `scale`, `rhythm`, `toJSON`, `toString`,
`createStyles` and `injectStyles` shape. CSS helper lengths use pixels so the
reference is inspectable. Legacy callback hooks, Google Fonts fetching,
arbitrary CSS overrides and complete API compatibility are not claimed.
The token steps are -.5, -.25, 0, .25, .5, .75, 1, 1.5 and 2. Body is token 3;
semantic h1 through h6 use steps 1, .75, .5, .25, 0 and -.25.
Superseded on 2026-12-12: the default (css and Base UI) h1 through h6 use
typography.js's steps 5/5, 3/5, 2/5, 0, -1/5 and -1.5/5, and the steps above
apply only with the Radix adapter. Decision by Kyle Mathews (GitHub
KyleAMathews), 2026-12-12: the default scale is typography.js's; Radix's token
steps apply only with the Radix adapter; each adapter follows its host's scale.

Browser measurement remains in a separate adapter. It loads the supplied Inter
font, uses reset ordinary text, and resolves normal separately at each exact
size. A serializable reference table can also be supplied by a build step.
Missing reference data yields an explicit unverified result and no resolved
stylesheet; it does not throw or silently use the target font's normal metrics.
Missing glyph-envelope evidence is independent and does not block CSS.

Native block text uses the existing trimmed/padded geometry. Inline emphasis
and links inherit the scale and preserve text flow. Controls keep their native
padding. A protected label wrapper is available for flex controls; native input
paint and control sizes require real receiving checks rather than assumptions
from block specimens. Responsive Radix sizes and portal scoping require their
own integration coverage.

The browser fixture will use actual Radix components, six font-pair presets,
all imported font families, SaaS and blog content, and live theme controls.
Diagnostics report measured scope and collision risks without changing settings.
Generated CSS and configuration are inspectable/downloadable. MCP and the
theme-design skill remain subsequent consumers of the same structured data.
