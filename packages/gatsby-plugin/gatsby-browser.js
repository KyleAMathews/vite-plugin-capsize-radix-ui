// In `gatsby develop`, re-inject the theme's CSS when the config module
// changes, so edits to the theme apply without a reload (as
// gatsby-plugin-typography does). Production pages use the static CSS only.
if (process.env.BUILD_STAGE === `develop`) {
  const config = require(`typography-next-plugin-cache-endpoint`)
  const { themeOf, stylesheetOptions } = require(`./head`)
  exports.onClientEntry = (_, options) => {
    themeOf(config).injectStyles(stylesheetOptions(options))
  }
}
