# Oracle check report

Run de1925d1c251. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 0 authored mutants, seed 20261123, pool threads; a partial run (--only or --sample).

1 mutants (0 authored). 0 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

## Baseline

Provisional: 1 mutant is blocked by failing oracle files; the rest are judged.

```text
oracle-gaps: baseline fail oracles/devtools-panel.oracle.test.tsx: 13 of 21 tests failed
  failing: ` devtools-panel-control-fidelity > fixed seed 20261123: alternate heading default `: ` OracleViolation: devtools-panel-control-fidelity violated at checkpoint "rendered" (law: control fidelity). `
  law: ` control fidelity ` at ` rendered `: ` the observed value differs from the owed value `
  counterexample: ` {"heading":80,"geometry":false,"ready":false} `
  replay: vitest run --config oracles/devtools-panel.vitest.config.ts oracles/devtools-panel.oracle.test.tsx -t '^devtools-panel-control-fidelity(?: | > )fixed seed 20261123: alternate heading default$'
oracle-gaps: baseline 1 of 1 oracle file failed (provisional)
oracle-gaps: blocked ` oracles/devtools-panel.oracle.test.tsx ` fails with no mutant active at ` devtools-panel-control-fidelity > fixed seed 20261123: alternate heading default `, so the mutants it owns wait for it: make it pass (its replay is above), then check again.
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

### fn TypographyDevtools (src/devtools/panel.tsx)

- **blocked**, line 333: `` controlId(`custom-samples`) `` → ` undefined `
  - Key: `` src/devtools/panel.tsx#TypographyDevtools:value-undefined:return ( < Theme asChild className = "typography-devtools-theme" appearance = "light" accentColor = "grass" grayColor = "sand" scaling = "100%" radius = "medium" > < aside className = { `typography-devtools ${ className } `}
        aria-label="Typography controls"
      >
        <div className="devtools-heading">
          <div>
            <h2>Make it yours</h2>
          </div>
          <button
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
            id={controlId(` theme - preset `)}
            label="Start with a theme"
          >
            <LabSelect
              id={controlId(` theme - preset `)}
              value={settings.preset.id}
              options={presets.map((p) => ({
                value: p.id,
                label: p.title,
              }))}
              onKeyDown={(e) => {
                if (
                  e.currentTarget.dataset.state === ` open ` ||
                  e.altKey ||
                  e.ctrlKey ||
                  e.metaKey ||
                  e.shiftKey ||
                  (e.key !== ` ArrowUp ` && e.key !== ` ArrowDown `)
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
                    current + (e.key === ` ArrowDown ` ? 1 : -1)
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
          <ControlField id={controlId(` body - family `)} label="Body & interface">
            <LabSelect
              id={controlId(` body - family `)}
              value={settings.body}
              onValueChange={(value) => update(` body `, value)}
              options={fonts.map((family) => ({
                value: family,
                label: family,
              }))}
            />
          </ControlField>
          <ControlField id={controlId(` heading - family `)} label="Headings">
            <LabSelect
              id={controlId(` heading - family `)}
              value={settings.heading}
              onValueChange={(value) => update(` heading `, value)}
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
            id={controlId(` base - size `)}
            label="Font size"
            value={settings.size}
            min={12}
            max={22}
            step={0.5}
            unit="px"
            onChange={(n) => update(` size `, n)}
          />
          <Range
            id={controlId(` scale - ratio `)}
            label="Type scale"
            value={settings.ratio}
            min={1.2}
            max={2.5}
            step={0.05}
            unit="×"
            onChange={(n) => update(` ratio `, n)}
          />
          <ControlField id={controlId(` body - leading `)} label="Line height">
            <LabSelect
              id={controlId(` body - leading `)}
              disabled={!ready}
              value={settings.leading === ` normal ` ? ` normal ` : ` custom `}
              onValueChange={(value) =>
                update(
                  ` leading `,
                  value === ` normal ` ? ` normal ` : lineHeight / size
                )
              }
              options={[
                { value: ` normal `, label: ` Match Inter ( measured ) ` },
                { value: ` custom `, label: ` Custom ratio ` },
              ]}
            />
            <p className="control-hint">
              {fmt(lineHeight)}px between lines at {fmt(size)}px. Also sets the
              spacing rhythm.
            </p>
          </ControlField>
          <Range
            id={controlId(` body - leading - ratio `)}
            label="Body line height"
            value={
              settings.leading === ` normal `
                ? lineHeight / size
                : settings.leading
            }
            disabled={settings.leading === ` normal `}
            min={0.8}
            max={1.9}
            step={0.01}
            unit="×"
            onChange={(n) => update(` leading `, n)}
          />
          <ControlField
            id={controlId(` heading - leading `)}
            label="Heading line height"
          >
            <LabSelect
              id={controlId(` heading - leading `)}
              disabled={!ready}
              value={
                settings.headingLeading === ` normal `
                  ? ` normal `
                  : settings.headingLeading === defaultValue.headingLeading &&
                      !customHeadingLeading
                    ? ` tight `
                    : ` custom `
              }
              onValueChange={(value) => {
                setCustomHeadingLeading(value === ` custom `)
                update(
                  ` headingLeading `,
                  value === ` normal `
                    ? ` normal `
                    : value === ` tight `
                      ? defaultValue.headingLeading
                      : (theme?.tokens[2].headingLineHeight ?? lineHeight) /
                        size
                )
              }}
              options={[
                { value: ` tight `, label: ` Tight default · 1.1 × ` },
                { value: ` normal `, label: ` Match Inter ( measured ) ` },
                { value: ` custom `, label: ` Custom ratio ` },
              ]}
            />
            <p className="control-hint">
              Default: 1.1×. Match Inter uses measured normal spacing.
            </p>
          </ControlField>
          <Range
            id={controlId(` heading - leading - ratio `)}
            label="Heading ratio"
            value={
              settings.headingLeading === ` normal `
                ? (theme?.tokens[2].headingLineHeight ?? 0) / size
                : settings.headingLeading
            }
            disabled={settings.headingLeading === ` normal `}
            min={0.8}
            max={1.6}
            step={0.01}
            unit="×"
            onChange={(n) => {
              setCustomHeadingLeading(true)
              update(` headingLeading `, n)
            }}
          />
        </Flex>
        <Flex direction="column" gap="4" className="control-section">
          <div className="section-kicker">
            03 <span>Exterior room</span>
          </div>
          <ControlField
            id={controlId(` vertical - profile `)}
            label="Vertical profile"
          >
            <LabSelect
              id={controlId(` vertical - profile `)}
              value={settings.profile}
              onValueChange={(value) =>
                update(` profile `, value as TypographySettings<P>[` profile `])
              }
              options={[
                { value: ` compact `, label: ` Compact ` },
                { value: ` regular `, label: ` Regular ` },
                { value: ` extended `, label: ` Extended ` },
              ]}
            />
            <p className="control-hint">
              Protects ascenders and descenders. Font size and line height stay
              yours.
            </p>
          </ControlField>
          <ControlField
            id={controlId(` font - coverage `)}
            label="Character coverage"
          >
            <LabSelect
              id={controlId(` font - coverage `)}
              value={settings.coverage}
              onValueChange={(value) => update(` coverage `, value)}
              options={[
                { value: ` basic - latin `, label: ` Basic Latin · no accents ` },
                { value: ` latin `, label: ` Latin - 1 · includes accents ` },
                {
                  value: ` provider - latin `,
                  label: ` All delivered Latin characters `,
                },
                {
                  value: ` combining `,
                  label: ` Selected combining sequences `,
                },
              ]}
            />
            <p className="control-hint">
              Choose the text the profile should protect. Coverage changes
              diagnostics; size and spacing stay the same.
            </p>
          </ControlField>
          <ControlField
            id={controlId(` custom - samples `)}
            label="Additional text samples"
          >
            <textarea
              id={controlId(` custom - samples `)}
              rows={2}
              value={settings.customSamples}
              onChange={(event) => update(` customSamples `, event.target.value)}
              placeholder="One complete sample per line"
            />
          </ControlField>
          <div
            className="profile-diagram"
            role="img"
            aria-label={` $ { settings . body } : shaded box shows the $ { settings . profile } profile 's reserved space; dotted lines mark the text baseline.`} > < i aria - hidden = "true" / > < span style = { { ... Object . fromEntries ( Object . entries ( { ... createTextStyle ( { fontSize : 28 , lineHeight : 1.1 , profile : verticalProfiles [ settings . profile ] , } ) , ... theme ?. fontStyle ( ) , } ) . map ( ( [ property , value ] ) => [ property . replace ( / - ( [ a - z ] ) / g , ( _ , letter ) => letter . toUpperCase ( ) ) , value , ] ) ) , fontFamily : `"${ settings . body } "`, } } > Ågyp < / span > < i aria - hidden = "true" / > < / div > < p className = "profile-caption" > Shaded box : reserved room · Dotted line : baseline < / p > < / Flex > { children } < / aside > < / Theme > )~36 ``; rerun: `--only devtools/panel.tsx:M128`
  - Make `/Users/kyle.mathews/programs/typography-next/oracles/devtools-panel.oracle.test.tsx` pass with no mutant active, then check again: this mutant waits for it.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|