// The landing section: pick a pairing, then three before/after comparisons.
// Server-rendered at build time for the default pairing, so it reads without
// JavaScript; the client hydrates it to switch pairings.
import React from "react"
import { Theme, Button, TextField, Badge } from "@radix-ui/themes"
import type { Typography } from "../../src/typography"
import { createRadixThemeOptions } from "../../src/typography/radix"
import { familyOf, pairings, type ShareChoice } from "./fonts"

export const landingScope = `share-type`
export const radixScope = `share-radix`

const quote = (name: string) => JSON.stringify(name)
const sample = `Good type gets out of the way. It lets a reader settle in and keep going, without noticing the work it took.`

/** The library's CSS for the landing's plain-CSS panels (server-rendered). */
export const landingCss = (theme: Typography) =>
  theme.toString({ scope: `.${landingScope}` })
/** The Radix panel's CSS: large, so the client computes it. */
export function radixPanelCss(theme: Typography) {
  const radix = createRadixThemeOptions(theme, { className: radixScope })
  return radix.status === `ready` ? radix.css : ``
}

export function Landing({
  theme,
  choice,
  onChoose,
  paused = false,
  onPause = () => {},
}: {
  theme: Typography
  choice: ShareChoice
  onChoose: (choice: ShareChoice) => void
  paused?: boolean
  onPause?: (paused: boolean) => void
}) {
  const body = familyOf(choice.body)
  const heading = familyOf(choice.heading)
  const fallback = theme.renderedFamilies(`body`)[0]?.fallbacks ?? []
  const active = pairings.find(
    (p) => p.body === choice.body && p.heading === choice.heading
  )
  // While a web font downloads the browser renders the stack without it.
  const plain = {
    "--loading": body.generic,
    "--loaded": `${quote(body.family)}, ${body.generic}`,
  } as React.CSSProperties
  const themed = {
    "--loading": [...fallback.map(quote), body.generic].join(`, `),
    "--loaded": theme.fontFamily(),
  } as React.CSSProperties
  const h3 = theme.scale(0.5)
  return (
    <>
      <header className="hero">
        <p className="kicker">Typography for the web, in any font</p>
        <div className={landingScope}>
          <div className="type-prose hero-specimen">
            <h1>{active?.title ?? `Your pairing`}</h1>
            <p>
              Pick any two fonts. Headings, text, inputs and buttons line up,
              and keep their size while the fonts load, in plain CSS or the
              component library you already use.
            </p>
          </div>
        </div>
        <fieldset className="pairings">
          <legend>Pick a pairing</legend>
          {pairings.map((p) => {
            const selected = p.id === active?.id
            return (
              <button
                key={p.id}
                type="button"
                className="pairing"
                aria-pressed={selected}
                onClick={() => onChoose({ body: p.body, heading: p.heading })}
              >
                <span
                  className="pairing-title"
                  style={{
                    fontFamily: `${quote(p.heading)}, ${familyOf(p.heading).generic}`,
                  }}
                >
                  {p.title}
                </span>
                <span className="pairing-fonts">
                  {p.heading} · {p.body}
                </span>
              </button>
            )
          })}
        </fieldset>
        <a className="jump" href="#stack">
          Developers: try it in your stack ↓
        </a>
      </header>

      <section className="compare" aria-labelledby="shift-title">
        <div className="compare-head">
          <h2 id="shift-title">Same size while the font loads</h2>
          <p>
            Until {body.family} downloads, the browser draws text in another
            font (<span className="swatch-loading">red</span>), then swaps in
            the web font (<span className="swatch-loaded">blue</span>). Plain
            CSS shows the stand-in at the same font size, so letters change size
            when the font lands. The library sizes its stand-in to the web
            font&apos;s lowercase. Widths still differ, so a line can rewrap.
          </p>
          <button
            type="button"
            className="pause needs-js"
            aria-pressed={paused}
            onClick={() => onPause(!paused)}
          >
            {paused ? `Play the swap` : `Pause`}
          </button>
        </div>
        <div className={`panels ${paused ? `paused` : ``}`}>
          <figure className="panel">
            <figcaption>Without</figcaption>
            <div className="swap plain-text" style={plain} data-shift="plain">
              <p>{sample}</p>
              <span className="swap-marker" aria-hidden="true">
                ⟶ next line
              </span>
            </div>
            <p className="measure" data-measure="plain" />
          </figure>
          <figure className="panel">
            <figcaption>With this library</figcaption>
            <div className={landingScope}>
              <div
                className="type-prose swap"
                style={themed}
                data-shift="theme"
              >
                <p>{sample}</p>
                <span className="swap-marker" aria-hidden="true">
                  ⟶ next line
                </span>
              </div>
            </div>
            <p className="measure" data-measure="theme" />
          </figure>
        </div>
      </section>

      <section className="compare" aria-labelledby="rhythm-title">
        <div className="compare-head">
          <h2 id="rhythm-title">Space you can count on</h2>
          <p>
            Dashed boxes show each block. Plain CSS pads every line with the
            font&apos;s own empty space, so the gaps you see change with the
            font. Here the boxes hug the letters and every gap is one rhythm.
          </p>
        </div>
        <div className="panels">
          <figure className="panel">
            <figcaption>Without</figcaption>
            <div
              className="flow plain-flow"
              style={
                {
                  fontFamily: `${quote(body.family)}, ${body.generic}`,
                  "--heading-family": `${quote(heading.family)}, ${heading.generic}`,
                  "--heading-size": h3.fontSize,
                } as React.CSSProperties
              }
            >
              <h3>Notes from the field</h3>
              <p>Short paragraphs, set on a quiet grid.</p>
              <p>Each one starts where you expect it.</p>
            </div>
          </figure>
          <figure className="panel">
            <figcaption>With this library</figcaption>
            <div className={landingScope}>
              <div className="type-prose flow theme-flow">
                <h3>Notes from the field</h3>
                <p>Short paragraphs, set on a quiet grid.</p>
                <p>Each one starts where you expect it.</p>
              </div>
            </div>
          </figure>
        </div>
      </section>

      <section className="compare needs-js" aria-labelledby="controls-title">
        <div className="compare-head">
          <h2 id="controls-title">Controls that fit the font</h2>
          <p>
            The same Radix Themes components with {body.family}. Fonts carry
            their own spacing above and below the letters, so labels can sit
            high or low until the theme measures them.
          </p>
        </div>
        <div className="panels">
          <figure className="panel">
            <figcaption>Without</figcaption>
            <Theme
              hasBackground={false}
              className="controls"
              style={
                {
                  "--default-font-family": `${quote(body.family)}, ${body.generic}`,
                } as React.CSSProperties
              }
            >
              <ControlRow />
            </Theme>
          </figure>
          <figure className="panel">
            <figcaption>With this library</figcaption>
            <Theme
              hasBackground={false}
              className={`controls ${radixScope}`}
              data-typography-scope=""
            >
              <ControlRow />
            </Theme>
          </figure>
        </div>
      </section>
    </>
  )
}

function ControlRow() {
  return (
    <div className="control-row">
      <TextField.Root
        size="2"
        placeholder="Search projects"
        aria-label="Search projects"
      />
      <Button size="2">Search</Button>
      <Badge size="2">New</Badge>
    </div>
  )
}
