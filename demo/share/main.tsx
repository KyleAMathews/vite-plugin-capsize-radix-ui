// Client entry: hydrates the server-rendered landing, mounts the stack
// section, and swaps the theme's CSS when the reader picks other fonts.
// Radix Themes in parts: the demo uses no layout components or other colors.
import "@radix-ui/themes/tokens/base.css"
import "@radix-ui/themes/tokens/colors/gray.css"
import "@radix-ui/themes/tokens/colors/indigo.css"
import "@radix-ui/themes/tokens/colors/sand.css"
import "@radix-ui/themes/components.css"
import "@radix-ui/themes/utilities.css"
import "virtual:typography-tailwind"
import "./styles.css"
import { useEffect, useState } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"
import { loadFonts } from "../../src/typography/browser"
import fonts from "./.generated/fonts.json"
import { Landing, landingCss, radixPanelCss } from "./landing"
import { StackSection } from "./stack"
import { choiceStore, themeFor, useChoice } from "./app"
import type { ShareFonts } from "./fonts"
import { preloadFaces } from "./preload"

const shareFonts = fonts as ShareFonts

function useTheme() {
  const choice = useChoice()
  return { choice, theme: themeFor(shareFonts, choice) }
}

function LandingRoot() {
  const { choice, theme } = useTheme()
  useEffect(() => {
    for (const [id, css] of [
      [`share-landing-css`, landingCss(theme)],
      [`share-radix-css`, radixPanelCss(theme)],
    ] as const) {
      const style = document.getElementById(id)
      if (style && style.textContent !== css) style.textContent = css
    }
    let active = true
    loadFonts(theme).then(() => active && measureShifts())
    return () => {
      active = false
    }
  }, [theme])
  const [paused, setPaused] = useState(
    () => matchMedia(`(prefers-reduced-motion: reduce)`).matches
  )
  return (
    <Landing
      theme={theme}
      choice={choice}
      onChoose={choiceStore.set}
      paused={paused}
      onPause={setPaused}
    />
  )
}

function StackRoot() {
  const { choice, theme } = useTheme()
  return (
    <StackSection theme={theme} choice={choice} onChoose={choiceStore.set} />
  )
}

/**
 * Reports how much each comparison's lowercase changes size when its font
 * arrives: the x-height (CSS `ex`) of the loading font against the web font,
 * at the paragraph's own size, and how far the next line moves.
 */
function measureShifts() {
  for (const box of document.querySelectorAll<HTMLElement>(`[data-shift]`)) {
    const p = box.querySelector(`p`)!
    const style = getComputedStyle(box)
    const probe = (family: string, css: string) => {
      const copy = p.cloneNode(true) as HTMLElement
      copy.style.cssText = `animation:none;position:absolute;visibility:hidden;font-family:${family};${css}`
      box.append(copy)
      const r = copy.getBoundingClientRect()
      copy.remove()
      return r
    }
    const loading = style.getPropertyValue(`--loading`)
    const loaded = style.getPropertyValue(`--loaded`)
    const ex = (family: string) =>
      probe(family, `width:100ex;height:0;overflow:hidden`).width / 100
    const xChange = ex(loaded) / ex(loading) - 1
    const width = `width:${p.getBoundingClientRect().width}px`
    const moved = Math.round(
      probe(loaded, width).height - probe(loading, width).height
    )
    const out = document.querySelector(`[data-measure="${box.dataset.shift}"]`)
    if (!out) continue
    const pct = Math.abs(xChange) * 100
    out.textContent = `Lowercase ${
      pct < 0.5
        ? `keeps its size`
        : `gets ${pct.toFixed(pct < 10 ? 1 : 0)}% ${xChange > 0 ? `taller` : `shorter`}`
    } when the font arrives; ${
      moved
        ? `the next line moves ${Math.abs(moved)}px`
        : `the next line stays put`
    }.`
  }
}

hydrateRoot(document.getElementById(`landing`)!, <LandingRoot />)
createRoot(document.getElementById(`stack-root`)!).render(<StackRoot />)
preloadFaces(shareFonts)
