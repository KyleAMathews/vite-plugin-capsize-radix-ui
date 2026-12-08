import { restoreMuiCallback } from "./mui-callback-packets"
import React from "react"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import * as R from "@radix-ui/themes"
import "@radix-ui/themes/styles.css"
import { ThemeProvider, createTheme, Typography as Text } from "@mui/material"
import type { CodeScene } from "./code-browser-driver"
import { codeOrders, nativeCodeOrders } from "./code-orders"

const root = createRoot(document.getElementById(`root`)!)
// An ordinary inherited-font inline keeps the same offset on each line.
// A foreign zero-font marker can itself enlarge tight Firefox line boxes.
const marker = <span data-baseline>x</span>
const sample = (id: string) => <span data-ink={id}>x</span>
function render(scene: CodeScene) {
  const { css, mui, nativeWeight, depth, reduced, paint } = scene
  const longLines = (
    <>
      <span data-scroll-line>{`xxxx `.repeat(40) + `x`.repeat(200)}</span>
      {`\n`}
      <span data-scroll-line>x</span>
    </>
  )
  const scrollBox = (node: React.ReactNode) => (
    <div style={{ width: scene.blockWidth, display: `grid` }}>{node}</div>
  )
  const nativeWeightName = (
    { 300: `light`, 400: `regular`, 500: `medium`, 700: `bold` } as const
  )[nativeWeight as 300 | 400 | 500 | 700]
  const reduce = (node: React.ReactNode): React.ReactNode => {
    for (let i = 0; i < depth; i++)
      node = reduced === `sup` ? <sup>{node}</sup> : <sub>{node}</sub>
    return node
  }
  // Only React's mount is a product boundary; DOM measurement failures below
  // remain receiving failures and cannot reject a typography law.
  try {
    flushSync(() =>
      root.render(
        <>
          <style>{css}</style>
          <div className="semantic">
            {scrollBox(<pre data-overflow="semantic">{longLines}</pre>)}
            <article className="type-prose">
              <p data-lines="plain">
                {marker}Before x<br />
                {marker}After x
              </p>
              <p data-lines="mixed">
                {marker}Before <code>{sample(`semantic-body`)}</code>
                <br />
                {marker}After x
              </p>
              <p data-lines="em-code">
                {marker}Before{` `}
                <em>
                  <code>xgyp</code>
                </em>
                <br />
                {marker}After x
              </p>
              <p data-lines="strong-code">
                {marker}Before{` `}
                <strong>
                  <code>xgyp</code>
                </strong>
                <br />
                {marker}After x
              </p>
              <p>
                <code>
                  <code>{sample(`nested`)}</code>
                </code>
              </p>
              <p>
                <strong>
                  <code>{sample(`strong-outside`)}</code>
                </strong>
              </p>
              <p>
                <code>
                  <strong>{sample(`strong-inside`)}</strong>
                </code>
              </p>
              <p>
                <em>
                  <code>{sample(`italic-outside`)}</code>
                </em>
              </p>
              <p>
                <code>
                  <em>{sample(`italic-inside`)}</em>
                </code>
              </p>
              <p>{reduce(<code>{sample(`reduced`)}</code>)}</p>
              <p>
                <code>{reduce(<code>{sample(`reduced-nested`)}</code>)}</code>
              </p>
              <p>
                <em>
                  <strong>
                    <code>{sample(`bold-italic-outside`)}</code>
                  </strong>
                </em>
              </p>
              <p>
                <code>
                  <strong>
                    <em>{sample(`bold-italic-inside`)}</em>
                  </strong>
                </code>
              </p>
              <p>
                {reduce(
                  <code>
                    <code>{sample(`reduced-outside-nested`)}</code>
                  </code>
                )}
              </p>
              <p>
                {reduce(
                  <code>
                    <strong>{sample(`reduced-strong`)}</strong>
                  </code>
                )}
              </p>
              {codeOrders.map(({ id, steps }) => (
                <p key={id}>
                  {steps.reduceRight<React.ReactNode>((node, step) => {
                    if (step === `native`)
                      return <R.Text weight={nativeWeightName}>{node}</R.Text>
                    if (step === `reduce`) return reduce(node)
                    if (step === `strong`) return <strong>{node}</strong>
                    if (step === `em`) return <em>{node}</em>
                    return <code>{node}</code>
                  }, sample(id))}
                </p>
              ))}
              <h1>
                <code>{sample(`semantic-heading`)}</code>
              </h1>
              <pre data-lines="block">
                {marker}
                <code>{sample(`block`)}</code>
                {`\n`}
                {marker}Second line
              </pre>
              {paint && (
                <div data-paint>
                  <p>
                    {sample(`paint-source`)}
                    <span style={{ fontSize: `92%`, marginLeft: 100 }}>
                      {sample(`paint-target`)}
                    </span>
                    <code style={{ marginLeft: 100 }}>
                      {sample(`paint-code`)}
                    </code>
                  </p>
                </div>
              )}
            </article>
          </div>
          <div className="semantic">
            <strong>
              <em>
                <pre data-lines="block-outside">
                  {marker}
                  <code>{sample(`block-outside`)}</code>
                  {`\n`}
                  {marker}Second line
                </pre>
              </em>
            </strong>
          </div>
          <div className="semantic">
            {([`strong`, `em`] as const).flatMap((emphasis) =>
              [false, true].map((withCode) => {
                const id = `block-${emphasis}-${withCode ? `code` : `plain`}`
                const content =
                  emphasis === `strong` ? (
                    <strong>{sample(id)}</strong>
                  ) : (
                    <em>{sample(id)}</em>
                  )
                return (
                  <pre key={id} data-lines={id}>
                    {marker}
                    {withCode ? <code>{content}</code> : content}
                    {`\n`}
                    {marker}Second line
                  </pre>
                )
              })
            )}
          </div>
          <R.Theme className="radix">
            {scrollBox(
              <R.Text size="7" asChild>
                <pre data-overflow="radix">{longLines}</pre>
              </R.Text>
            )}
            {scrollBox(
              <R.Code asChild>
                <pre data-overflow="radix-code">{longLines}</pre>
              </R.Code>
            )}
            <R.Code asChild>
              <pre data-lines="radix-code-pre">
                {marker}
                {sample(`radix-code-pre`)}
                {`\n`}
                {marker}Second line
              </pre>
            </R.Code>
            {([`text`, `heading`] as const).flatMap((kind) =>
              [false, true].map((withCode) => {
                const id = `radix-block-native-${kind}-${withCode ? `code` : `plain`}`
                const node =
                  kind === `text` ? (
                    <R.Text size="7">{sample(id)}</R.Text>
                  ) : (
                    <R.Heading size="7" asChild>
                      <span>{sample(id)}</span>
                    </R.Heading>
                  )
                return (
                  <pre key={id} data-lines={id}>
                    {marker}
                    {withCode ? <code>{node}</code> : node}
                    {`\n`}
                    {marker}Second line
                  </pre>
                )
              })
            )}
            {([`text`, `heading`] as const).flatMap((kind) =>
              [false, true].flatMap((withCode) =>
                [false, true].map((italic) => {
                  const id = `radix-block-weight-${kind}-${withCode ? `code` : `plain`}-${italic ? `italic` : `normal`}`
                  const ink = italic ? <R.Em>{sample(id)}</R.Em> : sample(id)
                  const node =
                    kind === `text` ? (
                      <R.Text size="7" weight={nativeWeightName}>
                        {ink}
                      </R.Text>
                    ) : (
                      <R.Heading size="7" weight={nativeWeightName} asChild>
                        <span>{ink}</span>
                      </R.Heading>
                    )
                  return (
                    <pre key={id} data-lines={id}>
                      {marker}
                      {withCode ? <code>{node}</code> : node}
                      {`\n`}
                      {marker}Second line
                    </pre>
                  )
                })
              )
            )}
            {([`text`, `heading`] as const).flatMap((kind) =>
              [false, true].flatMap((withCode) =>
                [false, true].map((italic) => {
                  const id = `radix-block-root-${kind}-${withCode ? `code` : `plain`}-${italic ? `italic` : `normal`}`
                  const ink = italic ? <R.Em>{sample(id)}</R.Em> : sample(id)
                  const pre = (
                    <pre data-lines={id}>
                      {marker}
                      {withCode ? <code>{ink}</code> : ink}
                      {`\n`}
                      {marker}Second line
                    </pre>
                  )
                  return kind === `text` ? (
                    <R.Text key={id} size="7" weight={nativeWeightName} asChild>
                      {pre}
                    </R.Text>
                  ) : (
                    <R.Heading
                      key={id}
                      size="7"
                      weight={nativeWeightName}
                      asChild
                    >
                      {pre}
                    </R.Heading>
                  )
                })
              )
            )}
            {([`code`, `kbd`, `samp`, `native-code`] as const).flatMap((tag) =>
              ([`text`, `heading`] as const).flatMap((kind) =>
                [false, true].map((italic) => {
                  const id = `radix-inline-root-${kind}-${tag}-${italic ? `italic` : `normal`}`
                  const ink = italic ? <R.Em>{sample(id)}</R.Em> : sample(id)
                  const node =
                    tag === `native-code` ? (
                      <R.Code asChild>
                        <span>{ink}</span>
                      </R.Code>
                    ) : (
                      React.createElement(tag, null, ink)
                    )
                  return kind === `text` ? (
                    <R.Text key={id} size="7" weight={nativeWeightName} asChild>
                      {node}
                    </R.Text>
                  ) : (
                    <R.Heading
                      key={id}
                      size="7"
                      weight={nativeWeightName}
                      asChild
                    >
                      {node}
                    </R.Heading>
                  )
                })
              )
            )}
            {([`code`, `kbd`, `samp`, `native-code`] as const).flatMap((tag) =>
              ([`strong`, `em`] as const).map((emphasis) => {
                const id = `radix-emphasis-root-${emphasis}-${tag}`
                const node =
                  tag === `native-code` ? (
                    <R.Code asChild>
                      <span>{sample(id)}</span>
                    </R.Code>
                  ) : (
                    React.createElement(tag, null, sample(id))
                  )
                return emphasis === `strong` ? (
                  <R.Strong key={id} asChild>
                    {node}
                  </R.Strong>
                ) : (
                  <R.Em key={id} asChild>
                    {node}
                  </R.Em>
                )
              })
            )}
            {([`strong`, `em`] as const).flatMap((emphasis) =>
              [false, true].map((withCode) => {
                const id = `radix-block-emphasis-root-${emphasis}-${withCode ? `code` : `plain`}`
                const pre = (
                  <pre data-lines={id}>
                    {marker}
                    {withCode ? <code>{sample(id)}</code> : sample(id)}
                    {`\n`}
                    {marker}Second line
                  </pre>
                )
                return emphasis === `strong` ? (
                  <R.Strong key={id} asChild>
                    {pre}
                  </R.Strong>
                ) : (
                  <R.Em key={id} asChild>
                    {pre}
                  </R.Em>
                )
              })
            )}
            <R.Strong>
              <R.Em>
                <pre data-lines="radix-block-outside">
                  {marker}
                  <code>{sample(`radix-block-outside`)}</code>
                  {`\n`}
                  {marker}Second line
                </pre>
              </R.Em>
            </R.Strong>
            {([`code`, `kbd`, `samp`, `native-code`] as const).flatMap((tag) =>
              ([`text`, `heading`] as const).flatMap((kind) =>
                [false, true].map((italic) => {
                  const id = `radix-inline-inside-${kind}-${tag}-${italic ? `italic` : `normal`}`
                  const ink = italic ? <R.Em>{sample(id)}</R.Em> : sample(id)
                  const node =
                    kind === `text` ? (
                      <R.Text size="7" weight={nativeWeightName}>
                        {ink}
                      </R.Text>
                    ) : (
                      <R.Heading size="7" weight={nativeWeightName} asChild>
                        <span>{ink}</span>
                      </R.Heading>
                    )
                  return tag === `native-code` ? (
                    <R.Code key={id}>{node}</R.Code>
                  ) : (
                    React.createElement(tag, { key: id }, node)
                  )
                })
              )
            )}
            {([`strong`, `em`] as const).flatMap((emphasis) =>
              [false, true].map((withCode) => {
                const id = `radix-block-${emphasis}-${withCode ? `code` : `plain`}`
                const content =
                  emphasis === `strong` ? (
                    <R.Strong>{sample(id)}</R.Strong>
                  ) : (
                    <R.Em>{sample(id)}</R.Em>
                  )
                return (
                  <pre key={id} data-lines={id}>
                    {marker}
                    {withCode ? <R.Code>{content}</R.Code> : content}
                    {`\n`}
                    {marker}Second line
                  </pre>
                )
              })
            )}
            {([`1`, `3`, `7`] as const).map((size) => (
              <p key={size}>
                <R.Code size={size}>{sample(`radix-` + size)}</R.Code>
              </p>
            ))}
            <R.Heading size="7" weight={nativeWeightName}>
              <span data-source-weight>x</span>
              <R.Code>{sample(`radix-heading`)}</R.Code>
            </R.Heading>
            <strong>
              <R.Code size="3" weight={nativeWeightName}>
                {sample(`radix-weight-reset`)}
              </R.Code>
            </strong>
            <R.Em>
              <R.Code>{sample(`italic-radix`)}</R.Code>
            </R.Em>
            <R.Code>
              <R.Em>{sample(`italic-radix-inside`)}</R.Em>
            </R.Code>
            <p data-lines="radix-mixed-em">
              {marker}Before
              <R.Code>
                <R.Em>{sample(`italic-radix-inside-paragraph`)}</R.Em>
              </R.Code>
              <br />
              {marker}After x
            </p>

            {nativeCodeOrders.map(({ id, steps }) => (
              <p key={id} className="type-prose">
                {steps.reduceRight<React.ReactNode>((node, step) => {
                  if (step === `native`)
                    return <R.Text weight={nativeWeightName}>{node}</R.Text>
                  if (step === `reduce`) return reduce(node)
                  return <code>{node}</code>
                }, sample(id))}
              </p>
            ))}
            <R.Text className="type-prose" weight={nativeWeightName}>
              {reduce(<R.Code>{sample(`radix-reduced-weight`)}</R.Code>)}
            </R.Text>

            <R.Em>
              <R.Code weight={nativeWeightName}>
                {sample(`italic-radix-weight`)}
              </R.Code>
            </R.Em>
            <R.Em>
              <R.Text weight={nativeWeightName}>
                <R.Code size="7">{sample(`italic-radix-weight-size`)}</R.Code>
              </R.Text>
            </R.Em>
            <div style={{ display: `grid` }}>
              {([`1`, `7`] as const).map((size) => (
                <R.Code
                  key={size}
                  size={size}
                  data-lines={`radix-solo-${size}`}
                >
                  {marker}
                  <code>{sample(`radix-solo-${size}`)}</code>
                  <br />
                  {marker}Second line
                </R.Code>
              ))}
            </div>
            <p>
              <R.Code size="3" weight={nativeWeightName}>
                {sample(`radix-weight`)}
              </R.Code>
            </p>
            <R.Text as="p" size="3" weight={nativeWeightName}>
              <R.Code size="7">{sample(`radix-weight-size`)}</R.Code>
            </R.Text>
            <R.Text as="p" size="3" weight={nativeWeightName}>
              <R.Code>{sample(`radix-parent-weight`)}</R.Code>
            </R.Text>
          </R.Theme>
          <ThemeProvider theme={createTheme(restoreMuiCallback(mui))}>
            <div className="mui">
              {scrollBox(
                <Text component="pre" variant="h1" data-overflow="mui">
                  {longLines}
                </Text>
              )}
              {([`h1`, `caption`, `body1`] as const).flatMap((variant) =>
                [false, true].map((withCode) => {
                  const id = `mui-block-native-${variant}-${withCode ? `code` : `plain`}`
                  const node = (
                    <Text component="span" variant={variant}>
                      {sample(id)}
                    </Text>
                  )
                  return (
                    <pre key={id} data-lines={id}>
                      {marker}
                      {withCode ? <code>{node}</code> : node}
                      {`\n`}
                      {marker}Second line
                    </pre>
                  )
                })
              )}
              {([`code`, `kbd`, `samp`] as const).flatMap((tag) =>
                ([`h1`, `caption`, `body1`] as const).flatMap((variant) =>
                  [false, true].map((italic) => {
                    const id = `mui-inline-inside-${variant}-${tag}-${italic ? `italic` : `normal`}`
                    const ink = italic ? <em>{sample(id)}</em> : sample(id)
                    return React.createElement(
                      tag,
                      { key: id },
                      <Text component="span" variant={variant}>
                        {ink}
                      </Text>
                    )
                  })
                )
              )}
              {([`h1`, `caption`, `body1`] as const).flatMap((variant) =>
                ([`em`, `strong`] as const).map((emphasis) => (
                  <code key={`${variant}-${emphasis}`}>
                    <Text component={emphasis} variant={variant}>
                      {sample(`mui-native-${emphasis}-${variant}`)}
                    </Text>
                  </code>
                ))
              )}
              <Text component="pre" variant="h1" data-lines="mui-block">
                {marker}
                <code>{sample(`mui-block`)}</code>
                {`\n`}
                {marker}Second line
              </Text>
              {([`strong`, `em`] as const).flatMap((emphasis) =>
                [false, true].map((withCode) => {
                  const id = `mui-block-${emphasis}-${withCode ? `code` : `plain`}`
                  const content =
                    emphasis === `strong` ? (
                      <strong>{sample(id)}</strong>
                    ) : (
                      <em>{sample(id)}</em>
                    )
                  return (
                    <Text component="pre" variant="h1" key={id} data-lines={id}>
                      {marker}
                      {withCode ? <code>{content}</code> : content}
                      {`\n`}
                      {marker}Second line
                    </Text>
                  )
                })
              )}

              <strong>
                <em>
                  <Text
                    component="pre"
                    variant="h1"
                    data-lines="mui-block-explicit"
                  >
                    {marker}
                    <code>
                      <Text component="span" variant="h1">
                        {sample(`mui-block-explicit`)}
                      </Text>
                    </code>
                    {`\n`}
                    {marker}Second line
                  </Text>
                </em>
              </strong>
              <div style={{ display: `grid` }}>
                <Text component="code" variant="h1" data-lines="mui-standalone">
                  {marker}
                  {sample(`mui-standalone`)}
                  <br />
                  {marker}Second line
                </Text>
              </div>
              <strong>
                <Text component="code" variant="body1">
                  {sample(`mui-reset`)}
                </Text>
              </strong>
              <Text component="p" variant="body1">
                <strong>
                  <code>{sample(`mui-strong`)}</code>
                </strong>
              </Text>
              {([`caption`, `body1`, `h1`] as const).map((variant) => (
                <p key={variant}>
                  <Text component="code" variant={variant}>
                    {sample(`mui-` + variant)}
                  </Text>
                </p>
              ))}
            </div>
          </ThemeProvider>
        </>
      )
    )
  } catch (error) {
    return { productError: String(error) }
  }
  const read = (el: Element) => {
    const s = getComputedStyle(el),
      r = el.getBoundingClientRect()
    return {
      fontSize: Number.parseFloat(s.fontSize),
      family: s.fontFamily,
      weight: Number(s.fontWeight),
      style: s.fontStyle,
      adjust: s.fontSizeAdjust,
      advance: r.width - (Number.parseFloat(s.letterSpacing) || 0),
    }
  }
  return {
    overflow: Object.fromEntries(
      [...document.querySelectorAll(`[data-overflow]`)].map((el) => {
        const pre = el as HTMLElement
        const lines = [...pre.querySelectorAll(`[data-scroll-line]`)]
        pre.scrollLeft = pre.scrollWidth
        const offset = pre.scrollLeft
        pre.scrollLeft = 0
        return [
          pre.dataset.overflow!,
          {
            width: pre.getBoundingClientRect().width,
            client: pre.clientWidth,
            scroll: pre.scrollWidth,
            offset,
            overflow: getComputedStyle(pre).overflowX,
            fragments: lines[0].getClientRects().length,
            lines: lines.map((line) => line.getBoundingClientRect().top),
          },
        ]
      })
    ),
    sourceWeight: Number(
      getComputedStyle(document.querySelector(`[data-source-weight]`)!)
        .fontWeight
    ),
    ink: Object.fromEntries(
      [...document.querySelectorAll(`[data-ink]`)].map((el) => [
        el.getAttribute(`data-ink`)!,
        read(el),
      ])
    ),
    lines: Object.fromEntries(
      [...document.querySelectorAll(`[data-lines]`)].map((el) => [
        el.getAttribute(`data-lines`)!,
        [...el.querySelectorAll(`[data-baseline]`)].map(
          (m) => m.getBoundingClientRect().top
        ),
      ])
    ),
  }
}
function reset() {
  try {
    flushSync(() => root.render(null))
  } catch (error) {
    return { productError: String(error) }
  }
}
Object.assign(window, { codeFixture: { render, reset } })
