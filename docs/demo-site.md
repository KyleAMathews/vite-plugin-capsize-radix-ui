# Shareable demo site

`demo/share/` is a one-page site for sharing the library: a landing page for
anyone, then "Try it in your stack" for developers. It builds to a single
self-contained `index.html`, so it can be hosted anywhere that serves one file,
including Gist Host (a GitHub Gist rendered at `gisthost.github.io`).

```sh
pnpm demo:share            # writes prototype/dist/share/index.html
node demo/share/build.mjs out.html
```

The workbench demo in `demo/` (`prototype/dist/demo`) is unchanged; its
oracles still read it.

## Direction (decision by Kyle Mathews, 2026-12-18)

The workbench demo is the better base: its font DevTools panel on the right and
its realistic app examples. The launch demo should keep those and walk through
the features the way this page does. No more demo iteration until launch is
closer.

## What's on the page

- **Landing, for designers first.** Eight font pairings. Picking one re-themes
  the page, then three before/after comparisons show what the library does:
  - **Same size while the font loads.** The paragraph swaps between the font
    the browser shows while the web font downloads and the web font itself,
    as a CSS animation (a discrete `font-family` keyframe), so it plays
    without JavaScript. Plain CSS shows the stand-in at the same font size;
    the library's fallback face is sized to the web font's lowercase. The
    page measures both with the CSS `ex` unit. Widths still differ, so a
    line can rewrap; the copy says so.
  - **Space you can count on.** Dashed boxes around a heading and two
    paragraphs, plain CSS against the theme: trimmed boxes and one rhythm
    between blocks.
  - **Controls that fit the font.** The same Radix Themes field, button and
    badge, with the font set by hand against the theme.
- **Try it in your stack, for developers.** Pick HTML + CSS, Radix Themes,
  shadcn/ui, MUI or Base UI (Mantine, Chakra UI and Ant Design are listed as
  coming), and two fonts. The preview is the real library through the same
  component wrappers as the workbench (`demo/components.tsx`). The code panel
  has the files to copy for exactly that choice (`demo/share/setup-code.ts`):
  the install command, a font-measuring script, the theme, `vite.config.ts`
  with `typographyHead`, a no-Vite `<head>` with `fontPreloadLinks` and
  `fontLoadingSnippet`, and the stack's `App.tsx`, following
  [component-integrations.md](component-integrations.md).

## How the single file is built

`demo/share/build.mjs`:

1. **Measures the fonts.** Each face is the installed Fontsource latin file;
   `measureFontSource` measures it, and the page downloads the same bytes from
   jsDelivr at the installed package version. So the fallback faces are sized
   to the files the browser actually gets, and font loading is real, not
   inlined.
2. **Server-renders the landing** for the default pairing, with the head the
   library recommends: preload links, the `@font-face` rules, the theme CSS
   and the font-loading snippet. The landing reads without JavaScript; the
   Radix comparison, which needs its CSS from the client, is hidden then.
3. **Builds the client** with Vite and inlines its stylesheet and script.

Two Gist Host details shape the output:

- Gist Host fetches the gist through the GitHub API and `document.write()`s
  it. Files over about 1 MB come back truncated from the API, and Gist Host
  then fetches the raw file, so size isn't capped, only slower.
- It never closes the document, so a `<script type="module">`, which waits
  for parsing to end, would never run. The bundle is inlined as a classic
  script at the end of `<body>` instead.

## Size

About 1.5 MB, mostly the component libraries the switcher shows: MUI and
Emotion, Radix Themes' component CSS, Base UI and React. The landing's own
CSS is the theme (about 80 KB); Radix's adapter CSS for the controls
comparison is computed in the browser rather than shipped.
