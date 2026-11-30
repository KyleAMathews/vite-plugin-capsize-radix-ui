# Portable block rounding: real older Chrome and generated host CSS

November 29, 2026. This is isolated compatibility research over unchanged library
source. The library/demo backend and its unsupported-feature gate have not changed.
The candidate uses the previously audited symmetric block-font assets; ordinary
prepared and protected input fonts remain separate concerns.

## What changed in the candidate

The previous symmetric-margin formula worked in Firefox 153 but misplaced the
outside baseline in current Chrome. Actual Chrome for Testing 125 and 132 were
then acquired from Google's versioned distribution, rather than substituting a
forced fallback in current Chrome. Their line-box rounding differs:

| Received implementation                | First-line baseline B in the symmetric fixture |
| -------------------------------------- | ---------------------------------------------- |
| Firefox 153 / Playwright WebKit 26.5   | L / 2                                          |
| Chrome 125.0.6422.141 / 132.0.6834.159 | floor(L) / 2                                   |
| Installed Chrome 158.0.8127.38         | floor(L / 2)                                   |

Here L and B are CSS pixel values. For L = 23.2px the three results are 11.6,
11.5 and 11px. These are observations of these binaries, not a claim that every
historical or future engine follows one of these formulae.

The candidate uses CSS `round()` for the two rounded cases. Both rounding
branches explicitly require `(margin-top: round(down, 1.25px, 1px))` support.
`-webkit-app-region` is a capability **proxy** distinguishing the received
Chromium path; it does not directly measure text layout. Native `text-box`
support separates the received older/current Chrome formulae. Future engines,
other OS/font backends and unreceived versions remain unverified.

The before/after margins remove the appropriate B and L−B from the natural line
box. Combined with the existing padding, this retains the requested exterior
reserves A/D. Requested font size, leading, rhythm, gaps and profiles are not
changed. No runtime DOM measurement, line-height expansion or font shrink is
part of the candidate. The core default remains available when `round()` is
unsupported; exact pre-round positioning is not established by these runs.

## Receiving

The original 96-case candidate grid passes in actual Chrome 125 and 132, current
Chrome 158, Firefox 153 and WebKit 26.5. Firefox and WebKit use the nonrounded
branch. The independently frozen holdout then crosses two body fonts, five
fractional reference sizes (9.125, 17.3, 23.125, 31.99, 72), three leading ratios
(.95, 1.25, 1.6), two profiles and four content shapes. Each case contains 2-line
and 5-line blocks. The alternate source is Source Serif 4.

**All 240 candidate holdout cases per engine pass** in Chrome 125, Chrome 132,
Firefox 153 and WebKit 26.5. Edge/advance tolerances remain .05px, with .05px per
line for total height, .1px first reference inset, .12px adjacent spacing and
.02px sensor-removal limits. Native-ex controls are retained separately; an
unsupported native trim or WebKit's tight-leading behavior on symmetric assets
is not counted as a passed original-production route.

The fixed-32px inline witness is larger at some root sizes and smaller at 72px;
it is not described as larger in every holdout. Its leading is inherited. The
leaf code witness retains the previous experiment's lowercase-height equality
and zero line-height; it is not the facade's complete .92 sizing recipe.

## Current public CSS and actual component markup

`generated.cjs` bundles the current public compilers, retains all 46 typography
source hashes and the bundle hash, and calls the existing prepared binding API
with exact final resources/measurements. It renders actual Radix Themes and MUI
components through React SSR. The fallback extension transforms that generated
CSS, including MUI's emitted Emotion rules, while retaining its selectors and
ordering. No production implementation was replaced by this extension.

Sixteen plans cross two body fonts, 16/18.5px, leading 1.1/1.45 and two profiles.
Each receives semantic HTML, Radix and MUI. Four inherited-leading shapes are
judged: plain, inline code, mixed inline content and enlarged inline content.
Only the semantic mixed shape explicitly changes to the second font; the Radix
and MUI mixed shapes use their native body Text component. Block-tag guards
prevent table-like trimming pseudos from blockifying inline Text spans.

Across actual Chrome 125, Chrome 132 and Firefox 153:

- **576/576 block geometry observations pass** (192 per engine).
- **144/144 first-baseline reference placements pass**.
- **432/432 adjacent reference-spacing relations pass**.
- **144/144 inline-code lowercase relationships match .92**, using independent
  outline x-height parsing and the actual observed physical CSS sizes. Maximum
  ratio error is about .000003.
- Baseline-sensor removal changes no geometry beyond the retained .02px limit.

The `original` packet in these generated experiments means **unchanged current
CSS applied to the same symmetric assets**. It is not original-font production
rendering. `bounded-received` reports acquisition and sensor success, not a
blanket geometry verdict; each shape's separate results remain visible.

The final guarded extension was received in Chrome 125 and Firefox 153. The
retained Chrome 132 generated receipt uses the pre-guard v2 extension, whose
round support is true. The guard-only payload difference preserves its authored
settings, original CSS, fonts and histories. Guarded Chrome 132 also receives the
separate 240-case leaf holdout.

## Counterexamples and retained corrections

- v1 attempted to override an inline baseline variable from a stylesheet. The
  inline declaration won. That failed candidate is retained.
- v2's whole-pixel rounding passed current Chrome but failed half the cases in
  actual Chrome 125. v3 retains the separate half-pixel formula for the received
  no-native-trim Chromium path. Geometry expectations were unchanged.
- The first generated extension passed multiple arguments to PostCSS `after`,
  which accepts one insertion value; only its first rule was inserted. The
  missing before/after pseudos were detected. v2 passes the complete insertion
  array; its earlier failure remains intact.
- Independent review required an explicit round-support condition to avoid
  overriding a valid default with an unusable custom-property token stream in
  older Chromium. The final guarded helpers and generated extension include it.
- A separate native-inline shape requests its **own** larger leading. It does
  not fit the homogeneous A/L/D prediction; all its raw observations remain
  diagnostic. This does not establish a product defect under that prediction,
  nor does the candidate solve mixed-leading first/last-line protection. No
  child leading is silently forced to inherit.

The independent review includes exact compiler replay and recomputation from raw
observations. Its first holdout audit tripped the documented metadata-only
`sha256` → `ordinarySha256` rename; the qualified audit normalizes only that
rename and verifies actual bytes/metrics separately. Both audit records remain.

## Limits and next implementation boundary

This has not added automatic ordinary/block asset routing to the library.
Preparing/registering the correct conditional face, retaining exact provenance
through theme contexts/SSR/MCP/DevTools, and keeping native controls on their
ordinary/protected sources remain implementation work. Do not replace all font
registrations with symmetric faces: that changes untrimmed/control placement,
and modern WebKit can clamp native trim at tight leading.

The candidate needs maintained source-projected owning-oracle receiving before
adoption. Mixed independently requested inline leading, recursive lists/quotes,
full native controls, paint/clipping/carets, unknown fallback, font loading,
missing/italic/bold faces, all scripts, actual Safari, other OSes, DPR/zoom and the
full Browserslist window are not certified. Critical scope/property/unit work
also remains. No wrapper requirement, new theme option, tolerance weakening,
public release or CSS-size reduction follows from these results.

Artifacts retain historical local paths. Replay the scripts from the original
work directory; the archived copies are evidence, not a relocatable clean-install
runner. Browser ZIP URLs and hashes are in `browser-downloads.json`. The initial
proxy returned 403; direct authorized downloads succeeded without package
installation, dependency overrides or changing the installed browser.
