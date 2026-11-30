# Read-only typography MCP

The local MCP server exposes the same inspector as the engine. It does not
write configuration, install fonts, fetch resources or collect measurements.

From the repository:

```sh
pnpm --filter @typography-next/mcp build
node mcp/dist/cli.js /absolute/path/typography-theme.json
```

Configure an MCP client with `node` as its command and those two absolute paths
as arguments. The server uses stdio; do not run it through a shell command that
prints banners to stdout. The package is a private local workspace, not a
published distribution or an automatically installed MCP connection.

Use **Save configuration** in the demo to download a compatible JSON snapshot.
It includes authored config with named contexts and the reference/font-anchor
data used by that preview, including optional prepared input-family metadata. It does not export the demo's glyph-envelope evidence.
The server rereads the fixed file on each call; save a replacement file there to
inspect an update. The server has no file-selection tool and does not watch apps.

Minimal valid file:

```json
{
  "config": {
    "baseFontSize": "16px",
    "baseLineHeight": 1.45,
    "headerLineHeight": 1.1,
    "bodyFontFamily": ["Inter"],
    "contexts": { "article": { "baseFontSize": "18px" } }
  }
}
```

`typography_inspect({})` returns options, role tokens, line heights, rhythm,
contexts, prepared-input binding status and diagnostics. Missing font/reference data is structured unverified
evidence, not a malformed-input error. Numeric leading can be resolved even
when normalization is unverified. Glyph envelopes are currently always
unverified in this snapshot format.

`typography_preview({config})` compares current and **complete proposed** config
using the same supplied measurement snapshot. Omitted values use engine
defaults; omitted contexts remove the previous contexts. It is not a patch.
For a one-setting experiment, copy `report.input.config`, change the setting,
then send the complete result. Proposing a new size/font may expose missing
evidence. A preview never applies the change.

Both tools return `{evidenceScope: "supplied-project-snapshot", report}` as
structured data and matching JSON text. Source face/resource provenance stays
visible. A snapshot can be stale or supplied incorrectly: this label is not a
live-browser attestation. Exact outline anchors are not proof that every glyph
fits a profile. The warnings expose missing categories, not a universal safe flag.

Malformed settings, unknown fields, invalid map values and unreadable/malformed
snapshot files return tool errors. Positive finite pixel sizes (including CSS
exponent notation), positive line heights/ratio, nonnegative profile/spacing,
nonempty font stacks and valid anchor records form the supported JSON format.
All own context/map keys survive validation, including `__proto__` and `toString`.

Programmatic hosts may import `createTypographyMcpServer` from `mcp/src/server.ts`
or its local build and supply a callback returning their current project.
Snapshots are independently validated on each call. No HTTP server or external
service is required. The optional core inspection export is
`vite-plugin-capsize-radix/typography/inspection`; it has no MCP or React dependency.


## Appearance and prepared-input evidence

Current snapshots accept optional `appearance: { metric: "latin-prose-ui-v1",
meanGlyphWidth }` on each exact font measurement. Width is positive and finite
in the same design units as x-height and units-per-em. Legacy records without
appearance remain valid JSON and report unverified normalization. Use the
build-only measurement helper in [font sources](font-sources.md) to obtain the
record; the MCP server does not measure or fetch fonts.

Each root/context report includes `inputSourceStatus`, exactly as the engine
reports it, ordered body then heading. Ready entries retain prepared family and
resource identities plus original face measurements/provenance. Unverified
entries retain their reason and missing original faces. Complete proposals
recompute these bindings with the same supplied measurements; a new family
can become unverified even when the original project was ready.

Optional `measurements.inputSources` accepts the serialized ready or unverified
results of `prepareNativeInputFamily`. Rejected requests preserve their original
identity, including unsupported variable/collection instances and invalid finite
requested weights. Parsing checks the JSON structure rather than rerunning the
asset compiler. The full supplied snapshot stays in `report.input`.

Prepared/bound status is not measured browser paint, clipping, caret, selection
or platform evidence. The current snapshot format still leaves glyph envelopes
unverified. Optional input artifacts do not add a blanket new warning category;
inspect their dedicated status when the app uses supported native text inputs.

## Responsive and paragraph recipes

The strict project schema accepts the same `paragraphSeparation` and
`responsive` settings as the engine, at the root or in named contexts. Patches
contain scalar options; they cannot recursively contain contexts or schedules.
Gap mode excludes an indent amount. Minimum widths are finite nonnegative
pixels; invalid/reserved container names fail validation.

Inspection and preview retain the supplied recipe and report an optional
`responsive` list on each theme/context report. Each entry has `minWidth`,
`query`, and the resolved scalar `theme` (options, tokens, rhythm, normalization,
reference, code and prepared-input binding evidence). Empty schedules omit the
list. Query-specific warnings carry the same `query`/`minWidth` attribution, so
a base branch with measurements cannot conceal a missing wider face/reference.
These are supplied-data facts, not a measurement of the current viewport or
live browser paint. For layout, verify the receiving app below/at/above each
threshold and resize back. See [responsive recipes](responsive-recipes.md).

## Prepared font metadata

Projects accept portable `measurements.preparedSources` from the family build
helper's `binding`, alongside original `fonts` and optional `inputSources`.
Inspection/proposals preserve authored labels, final/source identities, named
contexts and responsive reports. Requested-invalid bindings expose
`prepared-source-unverified` warnings. Binding readiness does not prove that a
browser downloaded or painted an asset; the MCP server does not load font files.
