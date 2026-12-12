// Writes a module that re-exports the site's theme to Gatsby's cache, and
// aliases it, so gatsby-ssr.js and gatsby-browser.js load the same instance
// the site's components import (the way gatsby-plugin-typography does).
const fs = require(`fs`)
const path = require(`path`)

const endpoint = `typography-next-plugin-cache-endpoint`
const cacheFile = (cache) => path.join(cache.directory, `typography-next.js`)

exports.pluginOptionsSchema = ({ Joi }) =>
  Joi.object({
    pathToConfigModule: Joi.string().description(
      `Module that exports a Typography instance (new Typography(options)), relative to the site.`
    ),
    adapter: Joi.string().valid(`css`, `radix`, `base-ui`).default(`css`),
    scope: Joi.string().description(
      `The theme's root selector (default .typography).`
    ),
    density: Joi.number(),
    nonce: Joi.string().description(
      `A CSP nonce for the inline font-loading script.`
    ),
    preload: Joi.alternatives()
      .try(
        Joi.boolean(),
        Joi.object({ weights: Joi.array().items(Joi.number()) })
      )
      .default(true),
    htmlAttributes: Joi.boolean()
      .default(true)
      .description(
        `Put the scope's class and data-typography-scope on <html>.`
      ),
  })

exports.onPreBootstrap = ({ store, cache }, options) => {
  const { program } = store.getState()
  let source
  if (options.pathToConfigModule) {
    const target = path.isAbsolute(options.pathToConfigModule)
      ? options.pathToConfigModule
      : path.join(program.directory, options.pathToConfigModule)
    source = `module.exports = require(${JSON.stringify(target)})\n`
  } else {
    source =
      `const { Typography } = require("vite-plugin-capsize-radix/typography")\n` +
      `module.exports = new Typography()\n`
  }
  fs.mkdirSync(cache.directory, { recursive: true })
  fs.writeFileSync(cacheFile(cache), source)
}

exports.onCreateWebpackConfig = ({ actions, cache }) => {
  actions.setWebpackConfig({
    resolve: { alias: { [endpoint]: cacheFile(cache) } },
  })
}
