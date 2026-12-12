// Build-time render of the landing for the default pairing, and the <head>
// the library recommends for it: preload links, the web fonts' @font-face
// rules, the theme CSS and the font-loading snippet.
import { renderToString } from "react-dom/server"
import { fontLoadingSnippet, fontPreloadLinks } from "../../src/typography"
import { Landing, landingCss } from "./landing"
import { defaultChoice, themeFor } from "./app"
import { fontFaceCss, type ShareFonts } from "./fonts"

export function prerender(fonts: ShareFonts) {
  const theme = themeFor(fonts, defaultChoice)
  const faces = fontFaceCss(fonts)
  const head = [
    fontPreloadLinks(theme, { css: faces }),
    `<style id="share-fonts">${faces}</style>`,
    `<style id="share-landing-css">${landingCss(theme)}</style>`,
    `<style id="share-radix-css"></style>`,
    // The Radix comparison needs its CSS from the client.
    `<noscript><style>.needs-js{display:none}</style></noscript>`,
    fontLoadingSnippet(theme),
  ].join(`\n`)
  const landing = renderToString(
    <Landing theme={theme} choice={defaultChoice} onChoose={() => {}} />
  )
  return { head, landing }
}
