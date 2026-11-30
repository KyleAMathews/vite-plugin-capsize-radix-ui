import browserslist from "browserslist"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("./", import.meta.url))
export const projectBrowserQueries = browserslist.loadConfig({ path: root })
if (!projectBrowserQueries?.length)
  throw new Error("Missing project Browserslist configuration")

// These are component-library constraints, not core typography support cutoffs.
// Radix Themes 3 has no identified numeric floor, so adds no constraint.
export const hostBrowserMinimums = {
  core: { queries: [], source: "Project Browserslist configuration" },
  radix: {
    queries: [],
    source: "Project targets; no numeric Radix Themes 3 floor identified",
  },
  "base-ui": {
    queries: [
      "Chrome >= 111",
      "Edge >= 111",
      "Firefox >= 113",
      "Safari >= 16.4",
      "ios_saf >= 16.4",
      "and_chr >= 111",
      "and_ff >= 113",
    ],
    source: "https://github.com/mui/base-ui/blob/v1.8.0/.browserslistrc",
  },
  mui: {
    queries: [
      "Chrome >= 117",
      "Edge >= 121",
      "Firefox >= 121",
      "Safari >= 17",
      "ios_saf >= 17",
      "and_chr >= 117",
      "and_ff >= 121",
    ],
    source: "https://mui.com/material-ui/getting-started/supported-platforms/",
  },
  shadcn: {
    queries: [
      "Chrome >= 111",
      "Edge >= 111",
      "Firefox >= 128",
      "Safari >= 16.4",
      "ios_saf >= 16.4",
      "and_chr >= 111",
      "and_ff >= 128",
    ],
    source: "https://tailwindcss.com/docs/compatibility (Tailwind 4)",
  },
}

export function resolveBrowserTargets(
  host = "core",
  queries = projectBrowserQueries
) {
  const minimum = hostBrowserMinimums[host]
  if (!minimum) throw new Error(`Unknown CSS compatibility target: ${host}`)
  const project = browserslist(queries)
  const allowed = minimum.queries.length
    ? new Set(browserslist(minimum.queries))
    : null
  const targets = project.filter((target) => !allowed || allowed.has(target))
  if (!targets.length)
    throw new Error(`No Browserslist targets remain for ${host}`)
  return targets
}

// Conservative portable-core guardrails remain separate from the routine test
// window. Current support in that window does not make a new feature a safe
// dependency for basic typography in older browsers. Optional enhancements need
// a documented portable fallback before receiving a narrow lint exemption.
const metricDescriptors = [
  "ascent-override",
  "descent-override",
  "line-gap-override",
]
const coreFontDescriptors = ["size-adjust", ...metricDescriptors]
export const browserSupport = Object.fromEntries(
  Object.entries(hostBrowserMinimums).map(([host, minimum]) => [
    host,
    {
      browsers: resolveBrowserTargets(host),
      projectQueries: projectBrowserQueries,
      hostMinimums: minimum.queries,
      source: minimum.source,
      unsupportedFontDescriptors:
        host === "mui" ? metricDescriptors : coreFontDescriptors,
    },
  ])
)

export function compatibilityConfig(
  host = "core",
  { queries = projectBrowserQueries } = {}
) {
  const support = browserSupport[host]
  if (!support) throw new Error(`Unknown CSS compatibility target: ${host}`)
  return {
    plugins: ["stylelint-no-unsupported-browser-features"],
    rules: {
      "plugin/no-unsupported-browser-features": [
        true,
        {
          browsers: resolveBrowserTargets(host, queries),
          ignorePartialSupport: false,
          // doiuse flags these properties even for harmless resets.
          // Value-aware rules below reject every active adjustment or trim.
          ignore: ["font-size-adjust", "css-text-box-trim"],
        },
      ],
      // doiuse 6 currently misses these newer constructs. These rules close
      // those specific detection holes on our critical CSS path.
      "at-rule-disallowed-list": ["scope", "property"],
      "property-disallowed-list": support.unsupportedFontDescriptors,
      "declaration-property-unit-disallowed-list": {
        "/.*/": ["cap", "lh", "rcap", "rlh"],
      },
      "declaration-property-value-disallowed-list": {
        "font-size-adjust": [
          /^(?!(none|inherit|initial|unset|revert|revert-layer)$)[\s\S]+$/i,
        ],
        "text-box": [
          /^(?!(normal|inherit|initial|unset|revert|revert-layer)$)[\s\S]+$/i,
        ],
        "text-box-trim": [
          /^(?!(none|inherit|initial|unset|revert|revert-layer)$)[\s\S]+$/i,
        ],
        "text-box-edge": [
          /^(?!(auto|inherit|initial|unset|revert|revert-layer)$)[\s\S]+$/i,
        ],
      },
    },
  }
}

export default compatibilityConfig()
