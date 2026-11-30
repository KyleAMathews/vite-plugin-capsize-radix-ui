import type { NativeInputFamily, PreparedFontFamily } from "../src/typography"
import { blockFontFamilies } from "../src/typography/portable-block"
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react"
import { createRoot } from "react-dom/client"
import { Theme, Select } from "@radix-ui/themes"
import {
  IntegrationProvider,
  Text,
  Heading,
  Button,
  Badge,
  Checkbox,
  Separator,
  Switch,
  type Integration,
} from "./components"
import { TextField, Table, Tabs } from "./component-groups"
import "@radix-ui/themes/styles.css"
import {
  Typography,
  verticalProfiles,
  type TypographyConfig,
} from "../src/typography"
import {
  observeControlInputs,
  typographySupport,
} from "../src/typography/browser"
import {
  inspectFonts,
  codeFontAnchors,
  type FontInventory,
  type Repertoires,
} from "./font-evidence"
import { createBaseUIThemeOptions } from "../src/typography/base-ui"
import { createShadcnThemeOptions } from "../src/typography/shadcn"
import "virtual:typography-tailwind"
import type { TypographyProject } from "../src/typography/project-inspection"
import { ContextSpecimen } from "./context-specimen"
import { TypographyDevtools, type TypographySettings } from "../src/devtools"
import "../src/devtools/styles.css"
import "./styles.css"

const presets = [
  {
    id: `workday`,
    title: `Workday`,
    description: `A familiar place to start.`,
    body: `Inter`,
    heading: `Inter`,
    color: `tomato`,
  },
  {
    id: `field-notes`,
    title: `Field notes`,
    description: `A little more character.`,
    body: `Work Sans`,
    heading: `Fraunces`,
    color: `jade`,
  },
  {
    id: `press-room`,
    title: `Press room`,
    description: `An editorial point of view.`,
    body: `Source Sans 3`,
    heading: `Playfair Display`,
    color: `indigo`,
  },
  {
    id: `studio`,
    title: `Studio`,
    description: `Made for an independent voice.`,
    body: `Instrument Sans`,
    heading: `Instrument Serif`,
    color: `orange`,
  },
  {
    id: `reading-room`,
    title: `Reading room`,
    description: `Room for a longer thought.`,
    body: `Lato`,
    heading: `Newsreader`,
    color: `grass`,
  },
  {
    id: `blueprint`,
    title: `Blueprint`,
    description: `Clear, useful, a little unexpected.`,
    body: `Atkinson Hyperlegible`,
    heading: `Space Grotesk`,
    color: `blue`,
  },
  {
    id: `twin-peaks`,
    title: `Twin Peaks`,
    description: `Warm literary text and expressive headings.`,
    body: `Crimson Text`,
    heading: `Rosario`,
    color: `crimson`,
  },
  {
    id: `grand-view`,
    title: `Grand View`,
    description: `A sturdy slab serif with clear geometric headings.`,
    body: `Arvo`,
    heading: `Montserrat`,
    color: `bronze`,
  },
  {
    id: `parnassus`,
    title: `Parnassus`,
    description: `A coordinated serif and sans for long reads.`,
    body: `Merriweather`,
    heading: `Merriweather Sans`,
    color: `iris`,
  },
  {
    id: `de-young`,
    title: `de Young`,
    description: `A lively humanist family for editorial work.`,
    body: `Alegreya`,
    heading: `Alegreya Sans`,
    color: `ruby`,
  },
  {
    id: `elk-glen`,
    title: `Elk Glen`,
    description: `Compact headings over practical reading text.`,
    body: `PT Sans`,
    heading: `Oswald`,
    color: `amber`,
  },
  {
    id: `lawton`,
    title: `Lawton`,
    description: `Bookish paragraphs and light geometric contrast.`,
    body: `Libre Baskerville`,
    heading: `Raleway`,
    color: `teal`,
  },
] as const
type Preset = (typeof presets)[number]
type Tab = `workspace` | `journal` | `specimen`
type Settings = TypographySettings<Preset>
const initial: Settings = {
  preset: presets[0],
  body: `Inter`,
  heading: `Inter`,
  size: 16,
  ratio: 2,
  leading: `normal`,
  headingLeading: 1.1,
  profile: `regular`,
  coverage: `basic-latin`,
  customSamples: ``,
}
const projects = [
  {
    name: `A quieter internet`,
    description: `Website & editorial system`,
    client: `Good Company`,
    status: `In progress`,
    date: `Nov 24`,
    initials: `GC`,
    color: `jade`,
  },
  {
    name: `Objects of everyday`,
    description: `Brand & digital experience`,
    client: `Form Studio`,
    status: `In review`,
    date: `Nov 26`,
    initials: `FS`,
    color: `orange`,
  },
  {
    name: `Room to grow`,
    description: `Product design & research`,
    client: `Greenhouse`,
    status: `In progress`,
    date: `Nov 28`,
    initials: `GH`,
    color: `grass`,
  },
  {
    name: `Notes from the field`,
    description: `Publishing platform`,
    client: `Fieldwork`,
    status: `Planning`,
    date: `Dec 02`,
    initials: `FW`,
    color: `indigo`,
  },
]
const fmt = (n: number) => Number(n.toFixed(2)).toString()
function Icon({
  name,
}: {
  name:
    | `arrow`
    | `plus`
    | `search`
    | `download`
    | `chevron`
    | `check`
    | `sliders`
    | `grid`
}) {
  const paths = {
    arrow: `M4 12h16m-6-6 6 6-6 6`,
    plus: `M12 5v14M5 12h14`,
    search: `m16 16 4 4M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0`,
    download: `M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5`,
    chevron: `m8 4 8 8-8 8`,
    check: `m4 12 5 5L20 6`,
    sliders: `M4 6h16M4 18h16M9 3v6m6 6v6`,
    grid: `M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z`,
  }
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}
function save(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type })),
    a = document.createElement(`a`)
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

export function App() {
  const [settings, setSettings] = useState(initial),
    [integration, setIntegration] = useState<Integration>(`radix`),
    [normalization, setNormalization] = useState<`css` | `asset`>(() =>
      new URLSearchParams(location.search).get(`normalization`) === `asset`
        ? `asset`
        : `css`
    ),
    [tab, setTab] = useState<Tab>(`workspace`),
    [inventory, setInventory] = useState<FontInventory>(),
    [repertoires, setRepertoires] = useState<Repertoires>(),
    [runtime, setRuntime] = useState<{
      theme: Typography
      requestedOptions: TypographyConfig
      measurements: TypographyProject[`measurements`]
      diagnostics: ReturnType<typeof inspectFonts>
      normalization: `css` | `asset`
    }>(),
    [loaded, setReady] = useState(false),
    [error, setError] = useState(``),
    [showCode, setShowCode] = useState(false),
    [panel, setPanel] = useState(
      () => matchMedia(`(min-width: 851px)`).matches
    ),
    [clip, setClip] = useState(false),
    [toast, setToast] = useState(``)
  const options = useMemo<TypographyConfig>(
    () => ({
      title: settings.preset.title,
      baseFontSize: `${settings.size}px`,
      baseLineHeight: settings.leading,
      headerLineHeight: settings.headingLeading,
      scaleRatio: settings.ratio,
      bodyFontFamily: [settings.body],
      headerFontFamily: [settings.heading],
      codeFontFamily: [`Source Code Pro`],
      paragraphSeparation: settings.paragraphSeparation,
      responsive: settings.responsive,
      profile: verticalProfiles[settings.profile],
      coverage: {
        sets: [settings.coverage],
        samples: settings.customSamples.split(`\n`).filter(Boolean),
      },
      contexts: {
        ui: {},
        article: {
          baseFontSize: `${settings.size * 1.125}px`,
          baseLineHeight: 1.5,
          headerLineHeight: 1.1,
        },
      },
    }),
    [settings]
  )
  useLayoutEffect(() => {
    const preview = document.querySelector(`.app-preview`)
    if (preview) return observeControlInputs(preview)
  }, [runtime, integration])
  const [inputSources, setInputSources] = useState<NativeInputFamily[] | null>(
    null
  )
  const [preparedFonts, setPreparedFonts] = useState<{
    sources: PreparedFontFamily[]
    cssSources: PreparedFontFamily[]
    inputSources: NativeInputFamily[]
  }>()
  const [preparedUnavailable, setPreparedUnavailable] = useState(``)
  const ready =
    loaded &&
    runtime?.requestedOptions === options &&
    runtime.normalization === normalization
  useEffect(() => {
    Promise.all([
      fetch(`./manifest.json`).then((r) => r.json()),
      fetch(`./envelopes.json`).then((r) => r.json()),
      fetch(`./input-sources.json`).then((r) => r.json()),
      fetch(`./prepared-font-sources.json`)
        .then((r) => {
          if (!r.ok) throw Error(`Prepared font metadata returned ${r.status}`)
          return r.json()
        })
        .catch((error) => {
          setPreparedUnavailable(String(error))
          setNormalization(`css`)
          return null
        }),
    ])
      .then(([fonts, evidence, inputs, prepared]) => {
        setInventory(fonts)
        setRepertoires(evidence)
        setInputSources(inputs)
        setPreparedFonts({
          ...prepared,
          sources: prepared?.sources ?? [],
          cssSources: prepared?.cssSources ?? [],
          inputSources: prepared?.inputSources ?? inputs,
        })
      })
      .catch((e) => setError(String(e)))
  }, [])
  useEffect(() => {
    let active = true
    setReady(false)
    if (!inventory || !repertoires || !inputSources || !preparedFonts) return
    ;(async () => {
      const support = typographySupport()
      const names = document.getElementById(
        `typography-font-names`
      ) as HTMLLinkElement | null
      const namesURL = new URL(
        normalization === `asset` ? `./prepared-font-names.css` : `./fonts.css`,
        location.href
      ).href
      if (names && names.href !== namesURL)
        await new Promise<void>((resolve, reject) => {
          const next = document.createElement(`link`)
          next.id = names.id
          next.rel = `stylesheet`
          next.onload = () => resolve()
          next.onerror = () =>
            reject(new Error(`Font names stylesheet could not load`))
          next.href = namesURL
          names.replaceWith(next)
        })
      const measurements = {
        fonts: codeFontAnchors(inventory),
        preparedSources:
          normalization === `asset`
            ? preparedFonts.sources
            : preparedFonts.cssSources,
      }
      const theme = new Typography(options, measurements)
      const blocks = theme[blockFontFamilies]()
      if (!support.textBox && !blocks)
        throw new Error(
          `Choose Prepared fonts in Font normalization to use the portable preview in this browser.`
        )
      if (!support.textBox && !support.fontMetrics)
        throw new Error(
          `This browser cannot apply the portable metrics view; precise preview geometry remains unverified.`
        )
      const scopeProbe = new CSSStyleSheet()
      scopeProbe.replaceSync(
        `@scope (.type-scope-probe) { :scope { color: red; } }`
      )
      if (!scopeProbe.cssRules.length)
        throw new Error(
          `This preview currently requires CSS @scope. Support for earlier browsers remains in progress.`
        )
      // Resolve the used CSS contexts without a second font resource: ordinary
      // and block faces share the exact URL, including the cold-cache request.
      const families = new Set(
        ([`body`, `heading`, `code`] as const).flatMap((role) => [
          theme.fontFamily(role),
          ...(!support.textBox && blocks ? [blocks[role]] : []),
        ])
      )
      await Promise.all(
        [...families].flatMap((family) =>
          [400, 700].flatMap((weight) =>
            [`normal`, `italic`].map((style) =>
              document.fonts.load(`${style} ${weight} 16px ${family}`)
            )
          )
        )
      )
      await document.fonts.ready
      if (active) {
        setRuntime({
          theme,
          requestedOptions: options,
          measurements,
          normalization,
          diagnostics: inspectFonts(
            inventory,
            repertoires,
            theme.options,
            {
              body: theme.tokens[2].bodyLineHeight!,
              heading: theme.tokens[2].headingLineHeight!,
            },
            theme
          ),
        })
        setError(``)
        setReady(true)
      }
    })().catch((e) => {
      if (active) setError(String(e))
    })
    return () => {
      active = false
    }
  }, [
    options,
    inventory,
    repertoires,
    inputSources,
    preparedFonts,
    normalization,
    settings.body,
    settings.heading,
  ])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(``), 2600)
    return () => clearTimeout(timer)
  }, [toast])
  const theme = runtime?.theme,
    scoped =
      theme &&
      (integration === `base-ui`
        ? createBaseUIThemeOptions(theme)
        : integration === `shadcn`
          ? createShadcnThemeOptions(theme)
          : null),
    css =
      scoped?.status === `ready`
        ? scoped.css
        : (theme?.toString({
            adapter: integration === `radix` ? `radix` : `css`,
          }) ?? ``),
    size = theme?.tokens[2].fontSize ?? settings.size,
    lineHeight = theme?.tokens[2].bodyLineHeight ?? 0
  const warnings =
    runtime?.diagnostics.filter(
      (d) =>
        d.profile.status !== `compatible` ||
        d.leading.status !== `no-envelope-overlap`
    ) ?? []
  // The test seam changes structured settings only; it uses the same React
  // state, font loading and deterministic CSS compiler as the live controls.
  useEffect(() => {
    const api = {
      setSettings: (next: Partial<Omit<Settings, `preset`>>) =>
        setSettings((s) => ({ ...s, ...next })),
      setIntegration,
      setNormalization,
      setTab: (next: Tab) => setTab(next),
      getState: () => ({
        ready,
        integration,
        normalization,
        preparedSourceStatus: theme?.preparedSourceStatus,
        blockSourceStatus: theme?.blockSourceStatus,
        normalizationStatus: theme?.normalizationStatus,
        inputSourceStatus: theme?.inputSourceStatus,
        settings,
        options: theme?.options,
        tokens: theme?.tokens,
        referenceStatus: theme?.referenceStatus,
        codeStatus: theme?.codeStatus,
        css,
        diagnostics: runtime?.diagnostics,
      }),
    }
    Object.assign(window, { typographyDemo: api })
    return () => {
      delete (window as Window & { typographyDemo?: unknown }).typographyDemo
    }
  }, [ready, integration, normalization, settings, theme, css, runtime])
  return (
    <div
      className={`lab-shell ${panel ? `` : `panel-closed`}`}
      data-ready={ready}
    >
      {theme && <style id="typography.js">{css}</style>}
      <header className="lab-header">
        <a className="brand" href="./index.html">
          <span className="brand-mark">
            Tf<span>·</span>
          </span>
          <span>
            Type Foundry
            <span className="brand-caption">ONE THEME, EVERYWHERE</span>
          </span>
        </a>
        <div className="header-right">
          <a href="../profiles.html">
            Geometry lab <span>↗</span>
          </a>
          <span className={`live-indicator ${ready ? `is-ready` : ``}`}>
            {error
              ? `Preview unavailable`
              : ready
                ? `Live preview`
                : `Loading fonts`}
          </span>
          <button
            className="icon-button panel-toggle"
            onClick={() => setPanel(!panel)}
            aria-label="Toggle typography controls"
            aria-expanded={panel}
          >
            <Icon name="sliders" />
          </button>
        </div>
      </header>
      <div className="intro">
        <div>
          <span className="eyebrow">THE TYPOGRAPHY PLAYGROUND</span>
          <h1>Different fonts. Same foundation.</h1>
          <p>Find your voice. Keep your rhythm.</p>
        </div>
        <div className="intro-aside">
          <span className="reference-mark">Aa</span>
          <p>
            Inter sets the measure.
            <br />
            Your fonts bring the character.
          </p>
        </div>
      </div>
      <main className="lab-grid">
        <section
          className="preview-column"
          style={
            settings.responsive?.container
              ? {
                  containerType: `inline-size`,
                  containerName: settings.responsive.container,
                }
              : undefined
          }
          aria-label="Live application preview"
        >
          <Theme
            asChild
            appearance="light"
            accentColor="grass"
            grayColor="sand"
          >
            <div className="preview-toolbar">
              <div>
                <span className="tiny-dot" /> {settings.preset.title}
                <span className="toolbar-separator">/</span>
                <LabSelect
                  aria-label="Component library"
                  size="1"
                  value={integration}
                  onValueChange={(value) =>
                    setIntegration(value as Integration)
                  }
                  options={[
                    { value: `radix`, label: `Radix Themes` },
                    { value: `mui`, label: `MUI Material UI` },
                    { value: `base-ui`, label: `Base UI` },
                    { value: `shadcn`, label: `shadcn/ui` },
                  ]}
                />
                <LabSelect
                  aria-label="Font normalization"
                  size="1"
                  value={normalization}
                  onValueChange={(value) =>
                    setNormalization(value as `css` | `asset`)
                  }
                  options={[
                    { value: `css`, label: `CSS fonts` },
                    {
                      value: `asset`,
                      label: `Prepared fonts`,
                      disabled: Boolean(preparedUnavailable),
                    },
                  ]}
                />
              </div>
              <button
                className="text-button"
                onClick={() => setClip(!clip)}
                aria-pressed={clip}
              >
                {clip ? `Clipping enabled` : `Test clipping`}
                {` `}
                <span>{clip ? `●` : `○`}</span>
              </button>
            </div>
          </Theme>
          {error && (
            <div className="error-banner" role="alert">
              {error}
            </div>
          )}
          {!theme && !error && (
            <div className="loading-state">
              Loading the local font collection…
            </div>
          )}
          {theme && (
            <IntegrationProvider host={integration} typography={theme}>
              <Theme
                data-typography-scope=""
                data-integration={integration}
                className={`typography app-preview ${integration === `shadcn` ? `shadcn-preview` : ``} ${clip ? `test-clipping` : ``}`}
                accentColor={settings.preset.color}
                grayColor="sand"
                radius="medium"
                appearance="light"
              >
                <div className="app-topbar">
                  <div className="app-wordmark">
                    <span className="app-symbol">f</span>
                    <Text size="3" weight="bold">
                      folio
                    </Text>
                    <Text size="1" className="workspace-label">
                      Studio workspace
                    </Text>
                  </div>
                  <div className="app-account">
                    <span className="avatar">
                      <Text size="1">AK</Text>
                    </span>
                  </div>
                </div>
                <Tabs.Root
                  value={tab}
                  onValueChange={(value) => setTab(value as Tab)}
                >
                  <Tabs.List className="app-tabs">
                    <Tabs.Trigger value="workspace">Workspace</Tabs.Trigger>
                    <Tabs.Trigger value="journal">Journal</Tabs.Trigger>
                    <Tabs.Trigger value="specimen">Type specimen</Tabs.Trigger>
                  </Tabs.List>
                  <Tabs.Content value="workspace">
                    <Workspace onToast={setToast} />
                  </Tabs.Content>
                  <Tabs.Content value="journal">
                    <Journal />
                  </Tabs.Content>
                  <Tabs.Content value="specimen">
                    <Specimen theme={theme} />
                  </Tabs.Content>
                </Tabs.Root>
                <footer className="app-footer">
                  <Text size="1">Made for the work you care about.</Text>
                  <Text size="1">São Paulo · Zürich · Everywhere</Text>
                </footer>
              </Theme>
            </IntegrationProvider>
          )}
          <div className="reference-strip">
            <div>
              <span className="eyebrow">THE COMMON GROUND</span>
              <p>Same size. Same line height. A different voice.</p>
            </div>
            <div className="reference-reading">
              <span>
                {fmt(size)}
                <small>px reference size</small>
              </span>
              <span>
                {fmt(lineHeight)}
                <small>px line height</small>
              </span>
              <span>
                {settings.profile}
                <small>exterior profile</small>
              </span>
            </div>
          </div>
          {theme && (
            <section className="plain-reference">
              <div>
                <span className="eyebrow">UNTOUCHED INTER</span>
                <p>Ordinary CSS at the same settings.</p>
              </div>
              <div
                className="plain-inter"
                data-testid="plain-inter"
                style={{
                  fontSize: `${size}px`,
                  lineHeight:
                    settings.leading === `normal` ? `normal` : settings.leading,
                }}
              >
                A place for good work.
                <br />
                And a little room to grow.
              </div>
              <div
                className="reference-target"
                data-testid="normalized-reference"
                style={{
                  ...theme.scale(),
                  fontFamily: theme.fontFamily(),
                  fontSizeAdjust: `none`,
                }}
              >
                A place for good work.
                <br />
                And a little room to grow.
              </div>
            </section>
          )}
        </section>
        <TypographyDevtools
          className="devtools"
          idPrefix=""
          value={settings}
          onChange={setSettings}
          defaultValue={initial}
          presets={presets}
          fonts={inventory?.fonts.map((font) => font.family) ?? []}
          theme={theme}
          ready={ready}
        >
          {preparedUnavailable && (
            <p className="font-diagnostic">
              Prepared fonts are unavailable; CSS normalization remains active.
              {` `}
              {preparedUnavailable}
            </p>
          )}
          {normalization === `asset` && theme && (
            <div className="font-diagnostic">
              <strong>Prepared font comparison</strong>
              <p>
                Same theme settings, using font files normalized at build time.
              </p>
              {theme.preparedSourceStatus
                .filter(
                  (source) =>
                    source.status === `unverified` &&
                    [
                      settings.body,
                      settings.heading,
                      `Source Code Pro`,
                    ].includes(source.sourceFamily)
                )
                .map((source) => (
                  <p className="status-warning" key={source.sourceFamily}>
                    {source.sourceFamily}: using CSS normalization.{` `}
                    {source.status === `unverified` ? source.reason : ``}
                  </p>
                ))}
            </div>
          )}
          <div className="diagnostics-panel">
            <div className="diagnostics-title">
              <span
                className={`status-dot ${warnings.length ? `has-warning` : ``}`}
              />
              <h3>
                {warnings.length ? `Worth a look` : `Measurements look good`}
              </h3>
              <span>{runtime?.diagnostics.length ?? 0} fonts</span>
            </div>
            {runtime?.diagnostics.map((d, i) => (
              <div className="font-diagnostic" key={`${d.family}-${i}`}>
                <strong>{d.family}</strong>
                <span
                  className={
                    d.profile.status === `compatible`
                      ? `status-good`
                      : `status-warning`
                  }
                >
                  {d.profile.status === `compatible`
                    ? `Profile fits`
                    : d.profile.status === `unverified`
                      ? `Coverage unverified`
                      : `More exterior room needed`}
                </span>
                {d.coverage.minimumProfile && (
                  <p>Smallest measured profile: {d.coverage.minimumProfile}.</p>
                )}
                {d.coverage.limiting.length > 0 && (
                  <p>
                    Limiting samples:{` `}
                    {[
                      ...new Set(
                        d.coverage.limiting.map((item) => item.sample)
                      ),
                    ]
                      .slice(0, 6)
                      .map((sample) => JSON.stringify(sample))
                      .join(`, `)}
                    .
                  </p>
                )}
                {d.faces.some((face) => face.missing.length > 0) && (
                  <p>
                    Some requested samples are unsupported or unmeasured. They
                    remain unverified.
                  </p>
                )}
                {d.normalization?.status === `unverified` && (
                  <p>
                    Some font faces lack exact size evidence; their
                    normalization keeps physical CSS sizing; apparent size is
                    unverified.
                  </p>
                )}
                {d.leading.status === `potential-overlap` && (
                  <p>
                    Some measured characters may overlap across lines. Review
                    your line height with representative text.
                  </p>
                )}
              </div>
            ))}
            <p className="evidence-scope">
              {settings.coverage} · 4 requested styles plus inline code ·
              measured in this browser. This is a finite sample check.
            </p>
          </div>
          <button
            className="export-button"
            disabled={!ready}
            onClick={() => {
              save(`typography.css`, css, `text/css`)
              setToast(`Theme CSS downloaded`)
            }}
          >
            Export theme CSS <Icon name="download" />
          </button>
          <div className="devtools-footer">
            <button
              className="text-button"
              disabled={!ready}
              onClick={() => {
                save(
                  `typography-theme.json`,
                  JSON.stringify(
                    {
                      config: runtime?.requestedOptions,
                      measurements: runtime?.measurements,
                    },
                    null,
                    2
                  ),
                  `application/json`
                )
                setToast(`Theme configuration downloaded`)
              }}
            >
              Save configuration
            </button>
            <button
              className="text-button"
              onClick={() => setShowCode(!showCode)}
              aria-expanded={showCode}
            >
              {showCode ? `Hide code` : `View code`}
            </button>
          </div>
        </TypographyDevtools>
      </main>
      {showCode && (
        <section className="code-panel">
          <div>
            <h2>Your theme</h2>
            <p>
              Familiar settings, with deterministic Inter reference geometry.
            </p>
          </div>
          <pre>{`const options = ${JSON.stringify(options, null, 2)}\n// fonts: exact-resource outline anchors generated during font preparation.\n// Compiles during SSR; no browser measurement is required.
const measurements = { fonts, preparedSources }\nconst resolved = new Typography(options, measurements)\n${
            integration === `mui`
              ? `const mui = createMuiThemeOptions(resolved)\nif (mui.status === "ready") {\n  const theme = createTheme(mui.options)\n  // Pass theme to MUI ThemeProvider.\n}\n\n// Optional ordinary HTML and long-form content:\nresolved.toString({ scope: ".typography" })`
              : integration === `base-ui` || integration === `shadcn`
                ? `const type = ${integration === `base-ui` ? `createBaseUIThemeOptions` : `createShadcnThemeOptions`}(resolved)\nif (type.status === "ready") {\n  // Mount type.css; spread rootProps and portalProps on scopes.\n  // Wrap protected button text with labelProps.\n}`
                : `const radix = createRadixThemeOptions(resolved)\nif (radix.status === "ready") {\n  // Mount radix.css once; replace it when settings change.\n  // Spread radix.rootProps on Theme and radix.portalProps on portalled Content.\n}`
          }`}</pre>
          <details>
            <summary>Generated CSS</summary>
            <pre>{css}</pre>
          </details>
        </section>
      )}
      <footer className="lab-footer">
        <span>
          TYPE FOUNDRY <span className="footer-dot">·</span> A typography.js
          experiment
        </span>
        <span>Native CSS. Familiar settings. More possibilities.</span>
      </footer>
      {toast && (
        <div className="toast" role="status">
          <Icon name="check" />
          {toast}
        </div>
      )}
    </div>
  )
}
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
    options: readonly { value: string; label: string; disabled?: boolean }[]
  }) {
  return (
    <Select.Root
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      size={size}
    >
      <Select.Trigger {...triggerProps} />
      <Select.Content
        className="lab-controls-theme"
        position="popper"
        highContrast
      >
        {options.map((option) => (
          <Select.Item
            key={option.value}
            value={option.value}
            data-value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </Select.Item>
        ))}
      </Select.Content>
    </Select.Root>
  )
}

function Workspace({ onToast }: { onToast: (s: string) => void }) {
  const [query, setQuery] = useState(``),
    [selected, setSelected] = useState<string[]>([]),
    [adding, setAdding] = useState(false),
    [name, setName] = useState(``),
    [rows, setRows] = useState(projects),
    [weekly, setWeekly] = useState(true)
  const visible = rows.filter((p) =>
    `${p.name} ${p.client} ${p.status}`
      .toLowerCase()
      .includes(query.toLowerCase())
  )
  return (
    <div className="workspace-content">
      <div className="page-heading">
        <div>
          <Text size="2" color="gray" className="app-eyebrow">
            MONDAY, NOVEMBER 23
          </Text>
          <Heading size="7" mt="3">
            Good morning, Alex.
          </Heading>
          <Text as="p" size="2" color="gray" mt="3">
            A little clarity for the week ahead.
          </Text>
        </div>
      </div>
      <div className="stats-grid">
        {[
          {
            label: `Active projects`,
            value: String(rows.length).padStart(2, `0`),
            detail: `Two ready for review`,
            className: ``,
          },
          {
            label: `Hours this week`,
            value: weekly ? `32.5` : `126`,
            detail: `↑ 12% from last week`,
            className: `positive`,
          },
          {
            label: `Work completed`,
            value: `86%`,
            detail: `A good kind of momentum`,
            className: ``,
          },
        ].map((s, i) => (
          <section className="stat-card" key={s.label}>
            <Text as="p" size="2" color="gray">
              {s.label}
            </Text>
            <div className="stat-value">
              <Heading size="7" weight="regular">
                {s.value}
              </Heading>
              <div className={`mini-bars bars-${i}`} aria-hidden="true">
                {[40, 65, 50, 85, 75, 100, 90].map((h, j) => (
                  <i key={j} style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
            <Text size="1" className={s.className}>
              {s.detail}
            </Text>
          </section>
        ))}
      </div>
      <section className="projects-section">
        <div className="section-heading">
          <div>
            <Heading size="4">Your projects</Heading>
            <Text size="1" color="gray">
              {selected.length
                ? `${selected.length} selected`
                : `Good things, in progress.`}
            </Text>
          </div>
          <div className="project-actions">
            <div className="project-search">
              <TextField.Root
                aria-label="Search projects"
                placeholder="Find a project…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              >
                <TextField.Slot>
                  <Icon name="search" />
                </TextField.Slot>
              </TextField.Root>
            </div>
            <Button size="2" onClick={() => setAdding(!adding)}>
              <Icon name="plus" />
              <span className="type-control-label">New project</span>
            </Button>
          </div>
        </div>
        {adding && (
          <form
            className="new-project-form"
            onSubmit={(e) => {
              e.preventDefault()
              if (!name.trim()) return
              setRows((r) => [
                ...r,
                {
                  name: name.trim(),
                  description: `A new beginning`,
                  client: `Your studio`,
                  status: `Planning`,
                  date: `Dec 04`,
                  initials: `YS`,
                  color: `blue`,
                },
              ])
              setName(``)
              setAdding(false)
              onToast(`Project added`)
            }}
          >
            <TextField.Root
              aria-label="Project name"
              placeholder="Give your project a name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
            <Button type="submit">
              <span className="type-control-label">Create project</span>
            </Button>
            <Button
              type="button"
              variant="soft"
              color="gray"
              onClick={() => setAdding(false)}
            >
              <span className="type-control-label">Cancel</span>
            </Button>
          </form>
        )}
        <div className="table-scroll">
          <Table.Root>
            <Table.Header>
              <Table.Row>
                <Table.ColumnHeaderCell className="checkbox-cell">
                  <Checkbox
                    aria-label="Select all projects"
                    checked={
                      visible.length > 0 &&
                      visible.every((p) => selected.includes(p.name))
                    }
                    onCheckedChange={(checked) =>
                      setSelected(checked ? visible.map((p) => p.name) : [])
                    }
                  />
                </Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell>
                  <Text size="1" weight="regular">
                    Project
                  </Text>
                </Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell>
                  <Text size="1" weight="regular">
                    Client
                  </Text>
                </Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell>
                  <Text size="1" weight="regular">
                    Status
                  </Text>
                </Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell>
                  <Text size="1" weight="regular">
                    Due date
                  </Text>
                </Table.ColumnHeaderCell>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {visible.map((p) => (
                <Table.Row
                  key={p.name}
                  data-selected={selected.includes(p.name)}
                >
                  <Table.Cell>
                    <Checkbox
                      aria-label={`Select ${p.name}`}
                      checked={selected.includes(p.name)}
                      onCheckedChange={(checked) =>
                        setSelected((s) =>
                          checked
                            ? [...s, p.name]
                            : s.filter((n) => n !== p.name)
                        )
                      }
                    />
                  </Table.Cell>
                  <Table.RowHeaderCell>
                    <div className="type-flow project-description">
                      <Text as="p" size="2" weight="medium">
                        {p.name}
                      </Text>
                      <Text as="p" size="1" color="gray">
                        {p.description}
                      </Text>
                    </div>
                  </Table.RowHeaderCell>
                  <Table.Cell>
                    <span className={`client-avatar client-${p.color}`}>
                      <Text size="1">{p.initials}</Text>
                    </span>
                    <Text size="1">{p.client}</Text>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge
                      variant="soft"
                      color={
                        p.status === `In progress`
                          ? `jade`
                          : p.status === `In review`
                            ? `orange`
                            : `gray`
                      }
                    >
                      <span className="badge-dot" />
                      {p.status}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell>
                    <Text size="1" color="gray">
                      {p.date}
                    </Text>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Root>
          {!visible.length && (
            <Text as="p" size="2" className="empty-state">
              No projects match “{query}”.
            </Text>
          )}
        </div>
        <div className="table-footer">
          <Text size="1" color="gray">
            {visible.length} projects · built with care
          </Text>
          <button
            className="app-text-button"
            onClick={() => {
              setQuery(``)
              onToast(`Showing all projects`)
            }}
          >
            <Text size="1" weight="regular">
              View all projects
            </Text>
            {` `}
            <Icon name="arrow" />
          </button>
        </div>
      </section>
      <div className="bottom-grid">
        <section className="activity-card">
          <div className="section-heading">
            <Heading size="3">A week in the making</Heading>
            <label className="period-switch">
              <Text size="1" color="gray">
                Weekly
              </Text>
              <Switch
                size="1"
                checked={weekly}
                onCheckedChange={setWeekly}
                aria-label="Show weekly activity"
              />
            </label>
          </div>
          <div className="activity-chart">
            <div className="chart-axis">
              <Text size="1">8h</Text>
              <Text size="1">4h</Text>
              <Text size="1">0h</Text>
            </div>
            <svg
              viewBox="0 0 500 130"
              preserveAspectRatio="none"
              role="img"
              aria-label="Work activity across the week"
            >
              <path
                d="M0 25H500M0 70H500M0 115H500"
                stroke="#e8e6df"
                strokeDasharray="3 5"
              />
              <path
                d={
                  weekly
                    ? `M0 99C35 99 38 72 75 72S120 95 155 77 205 100 245 64 295 75 330 46 390 62 425 28 475 42 500 15`
                    : `M0 110C80 85 70 30 150 50S240 100 310 40 420 60 500 10`
                }
                fill="none"
                stroke="var(--accent-9)"
                strokeWidth="2.5"
              />
            </svg>
          </div>
          <div className="chart-days">
            {[`Mon`, `Tue`, `Wed`, `Thu`, `Fri`, `Sat`, `Sun`].map((day) => (
              <Text key={day} size="1" color="gray">
                {day}
              </Text>
            ))}
          </div>
        </section>
        <section className="journal-card">
          <Text size="1" className="app-eyebrow">
            FROM THE JOURNAL
          </Text>
          <Heading size="5" mt="3" weight="regular">
            Make room for
            <br />
            the good work.
          </Heading>
          <Text as="p" size="2" color="gray" mt="3">
            On finding focus, and a rhythm that feels like yours.
          </Text>
          <button
            className="app-text-button"
            onClick={() => {
              ;(
                window as Window & {
                  typographyDemo?: { setTab: (tab: Tab) => void }
                }
              ).typographyDemo?.setTab(`journal`)
            }}
          >
            <Text size="1" weight="regular">
              Read the story
            </Text>
            {` `}
            <Icon name="arrow" />
          </button>
        </section>
      </div>
    </div>
  )
}
function Journal() {
  return (
    <div className="journal-view">
      <div className="article-art" aria-hidden="true">
        <div className="art-sun" />
        <div className="art-arch" />
        <div className="art-line" />
        <span>
          ROOM
          <br />
          TO GROW.
        </span>
        <small>FOLIO / FIELD NOTES</small>
      </div>
      <div className="journal-meta">
        <Badge variant="soft">WORK & PRACTICE</Badge>
        <Text size="1" color="gray">
          6 MIN READ
        </Text>
      </div>
      <article className="type-prose">
        <h1>
          Make room for
          <br />
          the good work.
        </h1>
        <p className="article-deck">
          There is a particular kind of clarity that arrives when you stop
          adding things and start paying attention.
        </p>
        <div className="article-byline">
          <span className="avatar">
            <Text size="1">AK</Text>
          </span>
          <div>
            <Text size="2" weight="medium">
              Alex Kim
            </Text>
            <Text size="1" color="gray">
              November 20, 2026 · Field notes, no. 08
            </Text>
          </div>
        </div>
        <p>
          A desk by the window. A notebook with a few good questions. A project
          that has finally started to make sense. The conditions for good work
          are often simpler than we expect.
        </p>
        <p>
          We spend a lot of time thinking about what to make. Less time thinking
          about the space around it: the pauses between meetings, the margin
          beside a paragraph, the quiet stretch of an unfinished morning.
        </p>
        <h2>A rhythm of your own</h2>
        <p>
          Consistency gives us something to work with. A familiar starting point
          makes it easier to notice what has changed, and to decide whether that
          change matters.{` `}
          <strong>
            The foundation can stay steady while the expression shifts.
          </strong>
        </p>
        <blockquote>
          <p>
            <em>Leave enough room to be surprised by what happens next.</em>
          </p>
        </blockquote>
        <p>
          That is true of a studio, a small team, or a page of type. A heading
          can be expressive. A label can be precise. A paragraph can take its
          time. They belong to the same system without having to sound the same.
        </p>
        <h3>Start with the relationships</h3>
        <ul>
          <li>Give the important things a clear place.</li>
          <li>Keep related things close enough to feel connected.</li>
          <li>Try your decisions with the words people actually use.</li>
        </ul>
        <p>
          Then look again. Does the navigation still feel clear? Does{` `}
          <em>São Paulo, Zürich & beyond</em> fit comfortably in a label? Can
          someone scan the table, read the footnote, and find their way back?
        </p>
        <p>
          Even a small setting like <code>baseFontSize</code> changes many
          relationships. A useful system makes those changes visible, so you can
          choose the ones that serve the work.
        </p>
        <Separator size="4" my="6" />
        <Text as="p" size="1" color="gray">
          Written with care. Typeset with your current theme.
        </Text>
      </article>
    </div>
  )
}
function Specimen({ theme }: { theme: Typography }) {
  return (
    <div className="specimen-view">
      <div className="section-heading">
        <div>
          <Heading size="6">A voice at every size.</Heading>
          <Text as="p" size="2" color="gray" mt="3">
            Same reference. Different expressions.
          </Text>
        </div>
      </div>
      <div className="type-scale-list">
        {theme.tokens.map((t, i) => (
          <div className="type-scale-row" key={i}>
            <span className="scale-number">
              {String(i + 1).padStart(2, `0`)}
              <small>
                {fmt(t.fontSize)} / {fmt(t.headingLineHeight!)}
              </small>
            </span>
            <Heading
              size={String(i + 1) as `1`}
              data-testid={`specimen-heading-${i + 1}`}
            >
              Good things take shape.
            </Heading>
          </div>
        ))}
      </div>
      <div className="specimen-prose type-prose">
        <h2>The details make the difference.</h2>
        <p data-testid="specimen-body">
          ÁÉÍÓÚ ÅÄÖ Çgjpqy — a little texture, a little personality.
          <br />
          Pack my box with five dozen liquor jugs.
        </p>
        <p>
          Here is <strong>strong emphasis</strong>, a little{` `}
          <em>italic expression</em>, and{` `}
          <a href="../profiles.html">a link that stays in the flow</a>.
          Different treatments belong comfortably on the same line.
        </p>
        <h3>Content, without local typography overrides.</h3>
        <p>
          These elements use the generated prose defaults. An{` `}
          <abbr title="Application programming interface">API</abbr>, an inline
          {` `}
          <code>theme.rhythm(1)</code>, <kbd>Enter</kbd>, and a result like{` `}
          <samp>ready</samp> share the text line. Subscripts in H<sub>2</sub>O
          and exponents like x<sup>2</sup> keep the same leading.
        </p>
        <ul>
          <li>
            <p>Related ideas stay together.</p>
            <p>A second paragraph uses the list’s smaller internal gap.</p>
            <ol>
              <li>A nested step.</li>
              <li>
                Another step, with <strong>emphasis</strong>.
              </li>
            </ol>
          </li>
          <li>
            <p>The last paragraph leaves no extra gap inside the list.</p>
          </li>
        </ul>
        <blockquote>
          <div>
            <p>
              <em>Good defaults also work through content wrappers.</em>
            </p>
          </div>
        </blockquote>
        <dl>
          <dt>
            Rhythm <code>rhythm(1)</code>
          </dt>
          <dd>A spacing unit based on the body size.</dd>
          <dt>Line height</dt>
          <dd>The requested distance between successive text baselines.</dd>
        </dl>
        <table>
          <thead>
            <tr>
              <th>Relationship</th>
              <th>Setting</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Paragraphs</td>
              <td>Body gap</td>
              <td>Clear grouping</td>
            </tr>
            <tr>
              <td>Code blocks</td>
              <td>Independent size</td>
              <td>Horizontal scrolling</td>
            </tr>
          </tbody>
        </table>
        <pre>
          <code>{`const theme = new Typography({
  baseFontSize: "16px",
  baseLineHeight: 1.45,
  blockMarginBottom: 1,
})
const css = theme.toString({ scope: ".article" })`}</code>
        </pre>
        <hr />
        <p>All of these relationships respond to the same theme controls.</p>
      </div>
      <ContextSpecimen theme={theme} />
      <div className="component-sampler">
        <Button>
          <span
            className="type-control-label"
            data-testid="sample-button-label"
          >
            Ågyp · Save changes
          </span>
        </Button>
        <Button variant="soft">
          <span className="type-control-label">Secondary action</span>
        </Button>
        <TextField.Root
          aria-label="Accent and descender sample"
          defaultValue="Ågyp · Zürich"
        />
        <Badge>In progress · Ågyp</Badge>
      </div>
    </div>
  )
}

createRoot(document.getElementById(`root`)!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
