import * as React from "react"
import typography from "../utils/typography"

const { rhythm, scale } = typography

export default function Index() {
  return (
    <main>
      <article className="type-prose" id="prose">
        <h1>A rhythm of your own</h1>
        <p>
          Ordinary text with <strong>emphasis</strong>, <em>italics</em> and
          {` `}
          <code>inline code</code>, set in the theme.
        </p>
        <h2>A second heading</h2>
        <p>Another paragraph follows the first one at the block gap.</p>
      </article>
      <p id="rhythm" style={{ marginBottom: rhythm(3 / 4), ...scale(-1 / 5) }}>
        Spacing from rhythm(), size from scale().
      </p>
    </main>
  )
}

export const Head = () => <title>Typography fixture</title>
