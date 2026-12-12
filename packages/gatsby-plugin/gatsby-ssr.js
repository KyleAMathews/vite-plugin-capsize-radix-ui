// At build time each page receives the theme's CSS, the font-loading snippet
// and the first paint's font preloads in <head> (see head.js). Nothing here
// needs client JavaScript: the CSS is static, and the snippet is the only script.
const config = require(`typography-next-plugin-cache-endpoint`)
const { themeOf, themeElements, rootAttributes, orderHead } = require(`./head`)

exports.onRenderBody = ({ setHeadComponents, setHtmlAttributes }, options) => {
  const theme = themeOf(config)
  setHeadComponents(themeElements(theme, options))
  if (options.htmlAttributes !== false)
    setHtmlAttributes(rootAttributes(options))
}

exports.onPreRenderHTML = (
  { getHeadComponents, replaceHeadComponents },
  options
) => {
  replaceHeadComponents(
    orderHead(getHeadComponents(), themeOf(config), options)
  )
}
