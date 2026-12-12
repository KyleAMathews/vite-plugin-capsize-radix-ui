# gatsby-plugin-typography-next (working name)

Writes a typography-next theme into every page Gatsby builds: the first
paint's font preloads, the theme's CSS and the font-loading snippet in
`<head>`, and the scope's class on `<html>`. A drop-in for
gatsby-plugin-typography's `pathToConfigModule`.

```js
// gatsby-config.js
plugins: [
  {
    resolve: `gatsby-plugin-typography-next`,
    options: { pathToConfigModule: `src/utils/typography` },
  },
]
```

The config module exports a `Typography` instance from
`vite-plugin-capsize-radix/typography`. Measure the site's font files once
with `typography-next-measure-fonts` and pass the JSON as the theme's
`fonts`. Options, setup and the migration from gatsby-plugin-typography are
in the repository's `docs/component-integrations.md` ("Gatsby") and
`docs/gatsby-migration.md`.
