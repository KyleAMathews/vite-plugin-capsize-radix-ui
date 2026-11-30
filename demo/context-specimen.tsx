import { useState } from "react"
import { Typography, bodySize, roleSize, px } from "../src/typography"
import { Button, Heading, Text } from "./components"

/** Two independently selected recipes share the live font and profile controls. */
export function ContextSpecimen({ theme }: { theme: Typography }) {
  const [basis, setBasis] = useState<`body` | `line`>(`body`)
  return (
    <section className="context-specimen" aria-label="Typography contexts">
      <Heading size="4">One theme. Different reading contexts.</Heading>
      <Text as="p" size="2" color="gray">
        Shared fonts, with an independent size and line height for each context.
      </Text>
      <div
        className="context-basis-controls"
        role="group"
        aria-label="Context spacing basis"
      >
        <Button
          size="1"
          variant={basis === `body` ? `solid` : `soft`}
          aria-pressed={basis === `body`}
          onClick={() => setBasis(`body`)}
        >
          Space by body size
        </Button>
        <Button
          size="1"
          variant={basis === `line` ? `solid` : `soft`}
          aria-pressed={basis === `line`}
          onClick={() => setBasis(`line`)}
        >
          Space by line height
        </Button>
      </div>
      <div className="context-examples">
        {([`ui`, `article`] as const).map((name) => {
          const context = theme.context(name)
          const id = `typography-context-` + name
          const size = context.resolve(bodySize())!
          const line = context.resolveLineHeight(
            size,
            context.options.baseLineHeight
          )!
          const gap = basis === `body` ? size : line
          return (
            <article
              className="context-example"
              key={name}
              data-testid={`context-` + name}
            >
              <style>{context.toString({ scope: `#` + id })}</style>
              <div className="context-example-label">
                <Text size="2" weight="medium">
                  {name === `ui` ? `Interface` : `Article`}
                </Text>
                <Text size="1" color="gray">
                  {size.toFixed(1)}px / {line.toFixed(1)}px
                </Text>
              </div>
              <div
                id={id}
                data-typography-scope=""
                className="context-example-text"
              >
                <div
                  className="type-flow"
                  style={{
                    gap:
                      basis === `body`
                        ? `var(--type-space-4)`
                        : `var(--type-line-height-3)`,
                  }}
                >
                  <p>Good typography gives every word a place.</p>
                  <p>Its relationships hold as the type changes.</p>
                </div>
              </div>
              <dl className="context-quantity-values">
                <div>
                  <dt>Body size × 1</dt>
                  <dd>{size.toFixed(1)}px</dd>
                </div>
                <div>
                  <dt>Line height × 1</dt>
                  <dd>{line.toFixed(1)}px</dd>
                </div>
                <div>
                  <dt>Heading size × 0.5</dt>
                  <dd>{context.resolve(roleSize(0.5), 1)!.toFixed(1)}px</dd>
                </div>
                <div>
                  <dt>Fixed 12px</dt>
                  <dd>{context.resolve(px(12))}px</dd>
                </div>
              </dl>
              <Text size="1" color="gray">
                Selected paragraph gap: {gap.toFixed(1)}px
              </Text>
            </article>
          )
        })}
      </div>
    </section>
  )
}
