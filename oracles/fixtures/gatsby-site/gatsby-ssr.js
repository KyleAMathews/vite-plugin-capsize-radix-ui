// A real site declares its language (react-helmet or the Head API does this).
exports.onRenderBody = ({ setHtmlAttributes }) => {
  setHtmlAttributes({ lang: `en` })
}
