import React, { useId, useState } from "react"
import { Theme, Flex, Select, TextField } from "@radix-ui/themes"
import { Typography, createTextStyle, verticalProfiles } from "../typography"
import {
  selectTypographyPreset,
  type TypographyPreset,
  type TypographySettings,
} from "./state"
/** Public structural view; accepts an engine theme without a second class identity. */
export interface TypographyDevtoolsTheme {
  readonly tokens: readonly {
    fontSize: number
    bodyLineHeight: number | null
    headingLineHeight: number | null
  }[]
  fontStyle(): Record<string, string>
}

export interface TypographyDevtoolsProps<P extends TypographyPreset> {
  value: TypographySettings<P>
  onChange: (value: TypographySettings<P>) => void
  defaultValue: TypographySettings<P>
  presets: readonly P[]
  fonts: readonly string[]
  /** The last compiled theme; measured controls need both theme and ready. */
  theme?: TypographyDevtoolsTheme
  ready: boolean
  /** App-owned diagnostic evidence and export actions. */
  children?: React.ReactNode
  className?: string
  idPrefix?: string
}

/** Controlled editor. Mount outside the app's generated typography scope. */
export function TypographyDevtools<P extends TypographyPreset>({
  value: settings,
  onChange,
  defaultValue,
  presets,
  fonts,
  theme,
  ready,
  children,
  className = ``,
  idPrefix,
}: TypographyDevtoolsProps<P>) {
  const recipePreview = new Typography({
    baseFontSize: `${settings.size}px`,
    scaleRatio: settings.ratio,
    responsive: settings.responsive,
  })
  const generatedId = useId()
  const controlId = (name: string) => `${idPrefix ?? generatedId}${name}`
  const [customHeadingLeading, setCustomHeadingLeading] = useState(false)
  const size = theme?.tokens[2].fontSize ?? settings.size
  const lineHeight = theme?.tokens[2].bodyLineHeight
  const headingLineHeight = theme?.tokens[2].headingLineHeight
  const availableRatio = (height: number | null | undefined) =>
    ready &&
    Number.isFinite(size) &&
    size > 0 &&
    typeof height === `number` &&
    Number.isFinite(height) &&
    height > 0
      ? height / size
      : undefined
  const bodyRatio = availableRatio(lineHeight)
  const headingRatio = availableRatio(headingLineHeight)
  const defaultHeadingLabel =
    defaultValue.headingLeading === `normal`
      ? `Theme default · measured`
      : `Theme default · ${fmt(defaultValue.headingLeading)}×`
  function update<K extends keyof TypographySettings<P>>(
    key: K,
    value: TypographySettings<P>[K]
  ) {
    onChange({ ...settings, [key]: value })
  }
  return (
    <Theme
      asChild
      className="typography-devtools-theme"
      appearance="light"
      accentColor="grass"
      grayColor="sand"
      scaling="100%"
      radius="medium"
    >
      <aside
        className={`typography-devtools ${className}`}
        aria-label="Typography controls"
      >
        <div className="devtools-heading">
          <div>
            <h2>Make it yours</h2>
          </div>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              onChange(defaultValue)
              setCustomHeadingLeading(false)
            }}
          >
            Reset
          </button>
        </div>
        <p className="devtools-intro">
          One set of controls. Every corner of the app.
        </p>
        <Flex direction="column" gap="4" className="control-section">
          <ControlField
            id={controlId(`theme-preset`)}
            label="Start with a theme"
          >
            <LabSelect
              id={controlId(`theme-preset`)}
              value={settings.preset.id}
              options={presets.map((p) => ({
                value: p.id,
                label: p.title,
              }))}
              onKeyDown={(e) => {
                if (
                  e.currentTarget.dataset.state === `open` ||
                  e.altKey ||
                  e.ctrlKey ||
                  e.metaKey ||
                  e.shiftKey ||
                  (e.key !== `ArrowUp` && e.key !== `ArrowDown`)
                )
                  return
                e.preventDefault()
                const current = presets.findIndex(
                  (p) => p.id === settings.preset.id
                )
                const next = Math.max(
                  0,
                  Math.min(
                    presets.length - 1,
                    current + (e.key === `ArrowDown` ? 1 : -1)
                  )
                )
                if (next !== current)
                  onChange(selectTypographyPreset(settings, presets[next]))
              }}
              onValueChange={(value) =>
                onChange(
                  selectTypographyPreset(
                    settings,
                    presets.find((p) => p.id === value)!
                  )
                )
              }
            />
            <p className="control-hint">{settings.preset.description}</p>
          </ControlField>
        </Flex>
        <Flex direction="column" gap="4" className="control-section">
          <div className="section-kicker">
            01 <span>Font pairing</span>
          </div>
          <ControlField id={controlId(`body-family`)} label="Body & interface">
            <LabSelect
              id={controlId(`body-family`)}
              value={settings.body}
              onValueChange={(value) => update(`body`, value)}
              options={fonts.map((family) => ({
                value: family,
                label: family,
              }))}
            />
          </ControlField>
          <ControlField id={controlId(`heading-family`)} label="Headings">
            <LabSelect
              id={controlId(`heading-family`)}
              value={settings.heading}
              onValueChange={(value) => update(`heading`, value)}
              options={fonts.map((family) => ({
                value: family,
                label: family,
              }))}
            />
            <p className="control-hint">
              All {fonts.length} families share the Inter size reference.
            </p>
          </ControlField>
        </Flex>
        <Flex direction="column" gap="4" className="control-section">
          <div className="section-kicker">
            02 <span>Size & rhythm</span>
          </div>
          <Range
            id={controlId(`base-size`)}
            label="Font size"
            value={settings.size}
            min={12}
            max={22}
            step={0.5}
            unit="px"
            onChange={(n) => update(`size`, n)}
          />
          <Range
            id={controlId(`scale-ratio`)}
            label="Type scale"
            value={settings.ratio}
            min={1.2}
            max={2.5}
            step={0.05}
            unit="×"
            onChange={(n) => update(`ratio`, n)}
          />
          <ControlField id={controlId(`body-leading`)} label="Line height">
            <LabSelect
              id={controlId(`body-leading`)}
              disabled={bodyRatio === undefined}
              value={settings.leading === `normal` ? `normal` : `custom`}
              onValueChange={(value) => {
                if (bodyRatio === undefined) return
                update(`leading`, value === `normal` ? `normal` : bodyRatio)
              }}
              options={[
                { value: `normal`, label: `Match Inter` },
                { value: `custom`, label: `Custom ratio` },
              ]}
            />
            <p className="control-hint">
              {bodyRatio === undefined
                ? `Waiting for the compiled theme.`
                : `${fmt(lineHeight!)}px between lines at ${fmt(size)}px. Spacing follows body size.`}
            </p>
          </ControlField>
          <Range
            id={controlId(`body-leading-ratio`)}
            label="Body line height"
            value={settings.leading === `normal` ? bodyRatio : settings.leading}
            disabled={settings.leading === `normal`}
            min={0.8}
            max={1.9}
            step={0.01}
            unit="×"
            onChange={(n) => update(`leading`, n)}
          />
          <ControlField
            id={controlId(`heading-leading`)}
            label="Heading line height"
          >
            <LabSelect
              id={controlId(`heading-leading`)}
              disabled={headingRatio === undefined}
              value={
                settings.headingLeading === `normal`
                  ? `normal`
                  : settings.headingLeading === defaultValue.headingLeading &&
                      !customHeadingLeading
                    ? `tight`
                    : `custom`
              }
              onValueChange={(value) => {
                if (headingRatio === undefined) return
                setCustomHeadingLeading(value === `custom`)
                update(
                  `headingLeading`,
                  value === `normal`
                    ? `normal`
                    : value === `tight`
                      ? defaultValue.headingLeading
                      : headingRatio
                )
              }}
              options={[
                {
                  value: `tight`,
                  label: defaultHeadingLabel,
                },
                { value: `normal`, label: `Match Inter` },
                { value: `custom`, label: `Custom ratio` },
              ]}
            />
            <p className="control-hint">
              Default:{` `}
              {defaultValue.headingLeading === `normal`
                ? `Inter reference spacing`
                : `${fmt(defaultValue.headingLeading)}×`}
              . Match Inter uses a deterministic reference line height.
            </p>
          </ControlField>
          <Range
            id={controlId(`heading-leading-ratio`)}
            label="Heading ratio"
            value={
              settings.headingLeading === `normal`
                ? headingRatio
                : settings.headingLeading
            }
            disabled={settings.headingLeading === `normal`}
            min={0.8}
            max={1.6}
            step={0.01}
            unit="×"
            onChange={(n) => {
              setCustomHeadingLeading(true)
              update(`headingLeading`, n)
            }}
          />
        </Flex>
        <Flex direction="column" gap="4" className="control-section">
          <div className="section-kicker">
            03 <span>Exterior room</span>
          </div>
          <ControlField
            id={controlId(`vertical-profile`)}
            label="Vertical profile"
          >
            <LabSelect
              id={controlId(`vertical-profile`)}
              value={settings.profile}
              onValueChange={(value) =>
                update(`profile`, value as TypographySettings<P>[`profile`])
              }
              options={[
                { value: `compact`, label: `Compact` },
                { value: `regular`, label: `Regular` },
                { value: `extended`, label: `Extended` },
              ]}
            />
            <p className="control-hint">
              Protects ascenders and descenders. Font size and line height stay
              yours.
            </p>
          </ControlField>
          <ControlField
            id={controlId(`font-coverage`)}
            label="Character coverage"
          >
            <LabSelect
              id={controlId(`font-coverage`)}
              value={settings.coverage}
              onValueChange={(value) => update(`coverage`, value)}
              options={[
                { value: `basic-latin`, label: `Basic Latin · no accents` },
                { value: `latin`, label: `Latin-1 · includes accents` },
                {
                  value: `provider-latin`,
                  label: `All delivered Latin characters`,
                },
                {
                  value: `combining`,
                  label: `Selected combining sequences`,
                },
              ]}
            />
            <p className="control-hint">
              Choose the text the profile should protect. Coverage changes
              diagnostics; size and spacing stay the same.
            </p>
          </ControlField>
          <ControlField
            id={controlId(`custom-samples`)}
            label="Additional text samples"
          >
            <textarea
              id={controlId(`custom-samples`)}
              rows={2}
              value={settings.customSamples}
              onChange={(event) => update(`customSamples`, event.target.value)}
              placeholder="One complete sample per line"
            />
          </ControlField>
          <div
            className="profile-diagram"
            role="img"
            aria-label={`${settings.body}: shaded box shows the ${settings.profile} profile's reserved space; dotted lines mark the text baseline.`}
          >
            <i aria-hidden="true" />
            <span
              style={{
                ...Object.fromEntries(
                  Object.entries({
                    ...createTextStyle({
                      fontSize: 28,
                      lineHeight: 1.1,
                      profile: verticalProfiles[settings.profile],
                    }),
                    ...theme?.fontStyle(),
                  }).map(([property, value]) => [
                    property.startsWith(`--`)
                      ? property
                      : property.replace(/-([a-z])/g, (_, letter) =>
                          letter.toUpperCase()
                        ),
                    value,
                  ])
                ),
                fontFamily: `"${settings.body}"`,
              }}
            >
              Ågyp
            </span>
            <i aria-hidden="true" />
          </div>
          <p className="profile-caption">
            Shaded box: reserved room · Dotted line: baseline
          </p>
        </Flex>
        <Flex direction="column" gap="4" className="control-section">
          <div className="section-kicker">
            04 <span>Paragraphs & responsive layout</span>
          </div>
          <ControlField
            id={controlId(`paragraph-mode`)}
            label="Separate paragraphs with"
          >
            <LabSelect
              id={controlId(`paragraph-mode`)}
              value={settings.paragraphSeparation?.mode ?? `gap`}
              options={[
                { value: `gap`, label: `Space between paragraphs` },
                { value: `indent`, label: `First-line indents` },
              ]}
              onValueChange={(mode) =>
                update(
                  `paragraphSeparation`,
                  mode === `indent`
                    ? { mode: `indent`, indent: { basis: `body`, value: 1 } }
                    : { mode: `gap` }
                )
              }
            />
            <p className="control-hint">
              Indents apply only to continuing paragraphs. Headings and other
              blocks keep their spacing. An element's own margin is the space
              between its line box and the next.
            </p>
          </ControlField>
          {settings.paragraphSeparation?.mode === `indent` && (
            <RecipeNumber
              id={controlId(`paragraph-indent`)}
              label={
                settings.paragraphSeparation.indent?.basis === `px`
                  ? `Indent · px`
                  : `Indent · body sizes`
              }
              min={0}
              step={0.25}
              value={settings.paragraphSeparation.indent?.value ?? 1}
              onChange={(value) =>
                update(`paragraphSeparation`, {
                  mode: `indent`,
                  indent: {
                    basis:
                      settings.paragraphSeparation?.mode === `indent`
                        ? (settings.paragraphSeparation.indent?.basis ?? `body`)
                        : `body`,
                    value,
                  },
                })
              }
            />
          )}
          <ControlField
            id={controlId(`responsive-mode`)}
            label="Responsive sizing"
          >
            <LabSelect
              id={controlId(`responsive-mode`)}
              value={
                settings.responsive
                  ? settings.responsive.container
                    ? `container`
                    : `viewport`
                  : `none`
              }
              options={[
                { value: `none`, label: `One size` },
                { value: `viewport`, label: `Browser width` },
                { value: `container`, label: `Named container width` },
              ]}
              onValueChange={(mode) => {
                if (mode === `none`) {
                  update(`responsive`, undefined)
                  return
                }
                const recipe = settings.responsive ?? {
                  breakpoints: [
                    {
                      minWidth: 768,
                      options: {
                        baseFontSize: `${settings.size}px` as `${number}px`,
                        scaleRatio: settings.ratio,
                      },
                    },
                  ],
                }
                update(`responsive`, {
                  breakpoints: recipe.breakpoints,
                  ...(mode === `container`
                    ? {
                        container:
                          settings.responsive?.container ?? `typography`,
                      }
                    : {}),
                })
              }}
            />
          </ControlField>
          {settings.responsive && (
            <>
              {settings.responsive.container && (
                <ControlField
                  id={controlId(`container-name`)}
                  label="Outer container name"
                >
                  <TextField.Root
                    id={controlId(`container-name`)}
                    value={settings.responsive.container}
                    onChange={(e) => {
                      const name = e.target.value
                      if (
                        /^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(name) &&
                        !/^(none|initial|inherit|unset|revert|revert-layer|default|and|or|not)$/i.test(
                          name
                        )
                      )
                        update(`responsive`, {
                          ...settings.responsive!,
                          container: name,
                        })
                    }}
                  />
                  <p className="control-hint">
                    The app supplies a named container around the themed
                    content.
                  </p>
                </ControlField>
              )}
              {settings.responsive.breakpoints.map((point, index) => {
                const change = (patch: Partial<typeof point>) =>
                  update(`responsive`, {
                    ...settings.responsive!,
                    breakpoints: settings.responsive!.breakpoints.map((p, i) =>
                      i === index ? { ...p, ...patch } : p
                    ),
                  })
                return (
                  <Flex
                    key={index}
                    direction="column"
                    gap="3"
                    className="recipe-breakpoint"
                  >
                    <RecipeNumber
                      id={controlId(`breakpoint-${index}-min`)}
                      label={`Breakpoint ${index + 1} · minimum px`}
                      min={0}
                      step={1}
                      value={point.minWidth}
                      onChange={(minWidth) => change({ minWidth })}
                    />
                    <RecipeNumber
                      id={controlId(`breakpoint-${index}-size`)}
                      label="Body size · px"
                      min={1}
                      step={0.5}
                      value={parseFloat(
                        point.options.baseFontSize ??
                          recipePreview.atWidth(point.minWidth).options
                            .baseFontSize
                      )}
                      onChange={(size) =>
                        change({
                          options: {
                            ...point.options,
                            baseFontSize: `${size}px`,
                          },
                        })
                      }
                    />
                    <RecipeNumber
                      id={controlId(`breakpoint-${index}-ratio`)}
                      label="Heading scale ratio"
                      min={0.1}
                      step={0.05}
                      value={
                        point.options.scaleRatio ??
                        recipePreview.atWidth(point.minWidth).options.scaleRatio
                      }
                      onChange={(scaleRatio) =>
                        change({ options: { ...point.options, scaleRatio } })
                      }
                    />
                    <button
                      type="button"
                      className="text-button"
                      aria-label={`Remove breakpoint ${index + 1}`}
                      onClick={() =>
                        update(`responsive`, {
                          ...settings.responsive!,
                          breakpoints: settings.responsive!.breakpoints.filter(
                            (_, i) => i !== index
                          ),
                        })
                      }
                    >
                      Remove breakpoint
                    </button>
                  </Flex>
                )
              })}
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  const points = settings.responsive!.breakpoints,
                    last = points[points.length - 1]
                  update(`responsive`, {
                    ...settings.responsive!,
                    breakpoints: [
                      ...points,
                      {
                        minWidth: last ? last.minWidth + 320 : 768,
                        options: last
                          ? { ...last.options }
                          : {
                              baseFontSize: `${settings.size}px`,
                              scaleRatio: settings.ratio,
                            },
                      },
                    ],
                  })
                }}
              >
                Add breakpoint
              </button>
              <p className="control-hint">
                Each breakpoint keeps earlier changes. Base controls set the
                smallest layout.
              </p>
            </>
          )}
        </Flex>
        {children}
      </aside>
    </Theme>
  )
}
const fmt = (n: number) => Number(n.toFixed(2)).toString()
// Radix owns the trigger, caret, menu, focus and selection behavior.
function LabSelect({
  value,
  onValueChange,
  options,
  disabled,
  size = `2`,
  ...triggerProps
}: Pick<Select.RootProps, `value` | `onValueChange` | `disabled` | `size`> &
  Pick<Select.TriggerProps, `id` | `aria-label` | `onKeyDown`> & {
    options: readonly { value: string; label: string }[]
  }) {
  return (
    <Select.Root
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      size={size}
    >
      <Select.Trigger {...triggerProps}>
        {options.find((option) => option.value === value)?.label}
      </Select.Trigger>
      <Select.Content
        className="typography-devtools-theme"
        position="popper"
        highContrast
      >
        {options.map((option) => (
          <Select.Item
            key={option.value}
            value={option.value}
            data-value={option.value}
          >
            {option.label}
          </Select.Item>
        ))}
      </Select.Content>
    </Select.Root>
  )
}

function RecipeNumber({
  id,
  label,
  value,
  min,
  step,
  onChange,
}: {
  id: string
  label: string
  value: number
  min: number
  step: number
  onChange: (value: number) => void
}) {
  return (
    <ControlField id={id} label={label}>
      <TextField.Root
        id={id}
        type="number"
        min={min}
        step={step}
        value={value}
        onChange={(event) => {
          const value = event.target.valueAsNumber
          if (Number.isFinite(value) && value >= min) onChange(value)
        }}
      />
    </ControlField>
  )
}

function ControlField({
  id,
  label,
  children,
}: {
  id: string
  label: string
  children: React.ReactNode
}) {
  return (
    <Flex direction="column" gap="2" className="control-field">
      <label htmlFor={id}>{label}</label>
      {children}
    </Flex>
  )
}
function Range({
  id,
  label,
  value,
  min,
  max,
  step,
  unit,
  disabled = false,
  onChange,
}: {
  id: string
  label: string
  value: number | undefined
  min: number
  max: number
  step: number
  unit: string
  disabled?: boolean
  onChange: (n: number) => void
}) {
  return (
    <Flex direction="column" gap="3" className="range-control">
      <label htmlFor={id}>
        {label}
        <output htmlFor={id}>
          {value === undefined ? `—` : fmt(value)}
          {value !== undefined && <span>{unit}</span>}
        </output>
      </label>
      <input
        id={id}
        type="range"
        disabled={disabled}
        value={value ?? min}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </Flex>
  )
}
