// "Try it in your stack": a component library, two fonts, real components and
// the setup code for exactly that choice. Client-only.
import { useLayoutEffect, useMemo, useRef, useState } from "react"
import { Theme } from "@radix-ui/themes"
import type { Typography } from "../../src/typography"
import { observeControlInputs } from "../../src/typography/browser"
import { createBaseUIThemeOptions } from "../../src/typography/base-ui"
import { createShadcnThemeOptions } from "../../src/typography/shadcn"
import {
  IntegrationProvider,
  Text,
  Heading,
  Button,
  Badge,
  Checkbox,
  Switch,
  type Integration,
} from "../components"
import { TextField } from "../component-groups"
import { families, codeFamily, type ShareChoice } from "./fonts"
import { stacks, setupFiles, type StackId } from "./setup-code"

const fontChoices = families.filter((f) => f.family !== codeFamily)

export function StackSection({
  theme,
  choice,
  onChoose,
}: {
  theme: Typography
  choice: ShareChoice
  onChoose: (choice: ShareChoice) => void
}) {
  const [stack, setStack] = useState<StackId>(`radix`)
  const files = useMemo(() => setupFiles(stack, choice), [stack, choice])
  const [file, setFile] = useState(0)
  const [copied, setCopied] = useState(``)
  const current = files[Math.min(file, files.length - 1)]
  return (
    <section id="stack" className="stack" aria-labelledby="stack-title">
      <div className="compare-head">
        <h2 id="stack-title">Try it in your stack</h2>
        <p>
          Choose your components and fonts. The preview is the real library; the
          code below is what you copy.
        </p>
      </div>
      <div className="stack-controls">
        <fieldset className="stack-libraries">
          <legend>Components</legend>
          {stacks.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={stack === s.id}
              disabled={!s.available}
              onClick={() => {
                setStack(s.id)
                setFile(0)
              }}
            >
              {s.label}
              {!s.available && <span className="soon"> soon</span>}
            </button>
          ))}
        </fieldset>
        <label>
          Headings
          <select
            value={choice.heading}
            onChange={(e) => onChoose({ ...choice, heading: e.target.value })}
          >
            {fontChoices.map((f) => (
              <option key={f.family}>{f.family}</option>
            ))}
          </select>
        </label>
        <label>
          Text
          <select
            value={choice.body}
            onChange={(e) => onChoose({ ...choice, body: e.target.value })}
          >
            {fontChoices.map((f) => (
              <option key={f.family}>{f.family}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="stack-preview" data-stack={stack}>
        {stack === `css` ? (
          <PlainPreview theme={theme} />
        ) : (
          <LibraryPreview theme={theme} host={stack as Integration} />
        )}
      </div>
      {current && (
        <div className="code">
          <div className="code-tabs" role="tablist" aria-label="Setup files">
            {files.map((f, i) => (
              <button
                key={f.name}
                type="button"
                role="tab"
                aria-selected={i === file}
                onClick={() => setFile(i)}
              >
                {f.name}
              </button>
            ))}
            <button
              type="button"
              className="copy"
              onClick={() =>
                navigator.clipboard
                  ?.writeText(current.code)
                  .then(() => setCopied(current.name))
              }
            >
              {copied === current.name ? `Copied` : `Copy`}
            </button>
          </div>
          <pre role="tabpanel" tabIndex={0}>
            <code>{current.code}</code>
          </pre>
        </div>
      )}
    </section>
  )
}

function PlainPreview({ theme }: { theme: Typography }) {
  return (
    <>
      <style>{theme.toString()}</style>
      <article className="typography preview-card">
        <div className="type-prose">
          <h2>Quarterly notes</h2>
          <p>
            The same foundation, in plain HTML. Headings, paragraphs and{` `}
            <code>inline code</code> share one rhythm.
          </p>
        </div>
        <p className="preview-row">
          <input aria-label="Project name" placeholder="Project name" />
          <button type="button">
            <span className="type-control-label">Save</span>
          </button>
        </p>
      </article>
    </>
  )
}

function LibraryPreview({
  theme,
  host,
}: {
  theme: Typography
  host: Integration
}) {
  const root = useRef<HTMLDivElement>(null)
  const [checked, setChecked] = useState(true)
  const css = useMemo(() => {
    const scoped =
      host === `base-ui`
        ? createBaseUIThemeOptions(theme)
        : host === `shadcn`
          ? createShadcnThemeOptions(theme)
          : null
    return scoped?.status === `ready`
      ? scoped.css
      : theme.toString({ adapter: host === `radix` ? `radix` : `css` })
  }, [theme, host])
  useLayoutEffect(() => {
    if (root.current) return observeControlInputs(root.current)
  }, [theme, host])
  return (
    <div ref={root}>
      <style>{css}</style>
      <IntegrationProvider host={host} typography={theme}>
        <Theme
          data-typography-scope=""
          data-integration={host}
          className={`typography preview-card ${host === `shadcn` ? `shadcn-preview` : ``}`}
          accentColor="indigo"
          grayColor="sand"
          radius="medium"
          appearance="light"
          hasBackground={false}
        >
          <Heading size="6">Quarterly notes</Heading>
          <Text as="p" size="3">
            The same foundation in {labelOf(host)}. Headings, text and controls
            share one rhythm.
          </Text>
          <div className="preview-row">
            <TextField.Root
              placeholder="Project name"
              aria-label="Project name"
            />
            <Button>Save</Button>
            <Badge>Draft</Badge>
          </div>
          <div className="preview-row">
            <Checkbox
              checked={checked}
              onCheckedChange={(v) => setChecked(v === true)}
              aria-label="Notify me"
            />
            <Text size="2">Notify me</Text>
            <Switch defaultChecked aria-label="Autosave" />
            <Text size="2">Autosave</Text>
          </div>
        </Theme>
      </IntegrationProvider>
    </div>
  )
}

const labelOf = (host: Integration) =>
  stacks.find((s) => s.id === host)?.label ?? host
