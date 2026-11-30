import { useState } from "react"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import { TypographyDevtools, type TypographySettings } from "../src/devtools"
import { Typography } from "../src/typography"
const preset = { id: `a`, title: `Workday`, body: `Inter`, heading: `Inter` }
const second = { id: `b`, title: `Reading`, body: `Arial`, heading: `Arial` }
function mount(size: number, fixedIndent = false) {
  const initial: TypographySettings = {
    preset,
    body: `Inter`,
    heading: `Inter`,
    size,
    ratio: 2,
    leading: 1.5,
    headingLeading: 1.1,
    profile: `regular`,
    coverage: `basic-latin`,
    customSamples: ``,
    ...(fixedIndent
      ? {
          paragraphSeparation: {
            mode: `indent` as const,
            indent: { basis: `px` as const, value: 24 },
          },
        }
      : {}),
  }
  let current = initial
  function App() {
    const [value, setValue] = useState(initial)
    const theme = new Typography({
      baseFontSize: `${value.size}px`,
      paragraphSeparation: value.paragraphSeparation,
      responsive: value.responsive,
    })
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault()
          throw Error(`unexpected form submission`)
        }}
      >
        <TypographyDevtools
          value={value}
          defaultValue={initial}
          onChange={(v) =>
            flushSync(() => {
              current = v
              setValue(v)
            })
          }
          fonts={[`Inter`, `Arial`]}
          presets={[preset, second]}
          theme={theme}
          ready
          idPrefix="recipe-"
        />
      </form>
    )
  }
  const root = createRoot(document.getElementById(`root`)!)
  flushSync(() => root.render(<App />))
  return () => structuredClone(current)
}
window.recipeControls = { mount }
declare global {
  interface Window {
    recipeControls: { mount: typeof mount }
    readRecipeSettings: ReturnType<typeof mount>
  }
}
