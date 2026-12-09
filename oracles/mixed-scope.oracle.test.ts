/**
 * Mixed theme scopes keep their own text across raw CSS, Radix, MUI, Base UI
 * and shadcn, checked after mounting and each parent/child update. This owns
 * scoped stylesheet emission and the adapters' root/portal ownership packets.
 *
 * ```ts
 * outer.toString({scope: '.outer'}) // → child marked theme keeps its own roles
 * createRadixThemeOptions(outer) // → root and portal share one isolated theme
 * createMuiThemeOptions(inner) // → semantic and native roles use inner settings
 * ```
 * A20px outer prose selector must not resize a14px inner paragraph, even if
 * its stylesheet comes last. Scope boundaries apply to foreign adapters too.
 * For every receiving scope, neighbors and nested roots stay independent in
 * either stylesheet order, including portal placement and parent/child updates.
 * Authority: Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21/22:
 * shared integration role, rhythm and scope contracts, first-class adapters.
 *
 * A pure input model assigns each area its authored theme at each phase.
 * Its reference size owns rhythm/leading; the independently measured 5:3
 * appearance score predicts physical em for each family/weight/style role.
 * Native Radix/MUI text plus real Base UI/shadcn buttons and semantic paragraphs
 * receive the packets; MUI portals use controlled native Dialog/Menu roots.
 * Every adapter pair, stylesheet order and portal target
 * is enumerated, including six foreign code ancestor forms; parent-only, child-only,
 * distinct measured emphasis faces and restored checkpoints expose stale
 * ownership. A direct child and one deeper descendant contrast the boundary; bold/italic
 * descendants distinguish family-specific normalization across foreign code ancestors.
 * Errors are observations, not successful rejections.
 *
 * Chromium/macOS; three loaded families400/700,14..20px, explicit leading,
 * three profiles, distinct single-class roots. Marked raw roots are the caller's
 * responsibility. React portals carry the native providers; native popup
 * open/close/focus lifecycle, arbitrary host CSS, font paint and older browsers
 * are not certified.
 * General spacing uses normalized body size independently of leading; list and
 * quote insets use 1.5 body sizes, tables 1 inline and .75 vertically.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23.
 */
import { afterAll } from "vitest"
import { model } from "./mixed-scope-model"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { scopeHosts } from "./mixed-scope-plan"
import { renderMixedScope, closeMixedScope } from "./mixed-scope-driver"
import type { ScopePlan } from "./mixed-scope-plan"
import type { ScopeOutcome } from "./mixed-scope-fixture"

// Removing either host axis misses a cross-adapter cascade. Order distinguishes
// specificity leaks; portalInside distinguishes inherited foreign prose. The
// finite host grammar excludes the nearby unknown host 'bootstrap'. Each source
// input is reconstructed exactly by this full Cartesian product, without filters.
const enumerated: ScopePlan[] = scopeHosts.flatMap((outer) =>
  scopeHosts.flatMap((inner) =>
    [false, true].flatMap((outerLast) =>
      [false, true].flatMap((portalInside) =>
        (outer === `mui`
          ? ([`dialog`, `menu`] as const)
          : ([`dialog`] as const)
        ).flatMap((popup) =>
          ([`div`, `pre`, `code`, `kbd`, `samp`, `native-code`] as const).map(
            (ancestor) => ({
              outer,
              inner,
              outerLast,
              portalInside,
              popup,
              ancestor,
            })
          )
        )
      )
    )
  )
)
const states = [
  ...scopeHosts.flatMap((h) => [`outer-${h}`, `inner-${h}`]),
  `outer-first`,
  `outer-last`,
  `portal-inside`,
  `portal-outside`,
  `parent-update`,
  `child-update`,
  `reset`,
  `contrast-family-update`,
  `native-dialog`,
  `native-menu`,
  ...[`div`, `pre`, `code`, `kbd`, `samp`, `native-code`].map(
    (tag) => `ancestor-${tag}`
  ),
]
// No production CSS, tokens, normalization or adapter output enters this model.
// Reference role size/leading/rhythm stay authored. Physical ems follow the
// independently measured face's adopted 5:3 appearance score.
afterAll(closeMixedScope)
oracleProperty<ScopePlan, ReturnType<typeof model>>({
  id: `mixed-scope-independence`,
  owns: [
    `src/typography/typography.ts#Typography.toString`,
    `src/typography/scope-styles.ts`,
    `src/typography/font-normalization.ts#fontNormalizationRules`,
    `src/typography/base-ui.ts`,
    `src/typography/radix.ts`,
    `src/typography/mui.ts`,
    `src/typography/shadcn.ts`,
  ],
  law: {
    statement: `For every receiving scope, root/portal ownership matches the requested class, neighbors and nested scopes stay independent in either stylesheet order and at parent/child updates.`,
    authority: `docs/apparent-size-law.md; Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: physical em follows the measured5:3appearance score while reference size, leading and rhythm stay authored. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-08: bold and italic emphasis keeps the font designer's sizing; emphasis inherits the surrounding size, and only each role's base face is normalized. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: general spacing rhythm is normalized body font size, independent of line height; list/quote insets use 1.5 rhythms and table padding uses 1 rhythm inline and .75 vertically. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21/22: shared integration role, rhythm and scope contracts and first-class adapters.`,
    limits: `Finite720-case five-host/order/portal matrix, Chromium/macOS, three families400/700, explicit leading14..20px; marked raw roots. Native input paint, arbitrary CSS, older browsers and other OS unverified.`,
  },
  histories: { enumerated, states },
  model,
  reached: (h, trace) => [
    ...(h.outer === `mui` ? [`native-${h.popup}`] : []),
    `ancestor-${h.ancestor}`,
    `outer-${h.outer}`,
    `inner-${h.inner}`,
    h.outerLast ? `outer-last` : `outer-first`,
    h.portalInside ? `portal-inside` : `portal-outside`,
    ...((trace[0]?.value as ScopeOutcome)?.phases?.length === 6
      ? [`parent-update`, `child-update`, `reset`, `contrast-family-update`]
      : []),
  ],
  driver: async (h, observe) => observe(`updated`, await renderMixedScope(h)),
  check: (h, trace, expected) => {
    const o = trace[0]?.value as ScopeOutcome | undefined
    const fail = (message: string) =>
      violation(`updated`, message, `scope independence`)
    const near = (a: number, b: number) =>
      Number.isFinite(a) && Math.abs(a - b) < 0.15
    const sameGeometry = (
      a: Record<string, string | number> | null,
      b: Record<string, string | number> | null
    ) => {
      if (a === null || b === null) return a === b
      return (
        Object.keys(a).length === Object.keys(b).length &&
        Object.entries(a).every(([key, v]) =>
          typeof v === `number` && typeof b[key] === `number`
            ? near(v, b[key] as number)
            : v === b[key]
        )
      )
    }
    if (!o?.ok || o.errors.length || o.phases.length !== 6)
      return fail(`receiving error: ${JSON.stringify(o)}`)
    for (const [phase, p] of o.phases.entries()) {
      for (const area of [
        `outer`,
        `inner`,
        `neighbor`,
        `portal`,
        `portal-inner`,
      ] as const) {
        const e =
            expected[phase][
              area === `portal`
                ? `outer`
                : area === `portal-inner`
                  ? `inner`
                  : area
            ],
          a = p[area]
        if (
          !a ||
          !a.marked ||
          !a.className
            .split(` `)
            .includes(
              `scope-${area === `portal` ? `outer` : area === `portal-inner` ? `inner` : area}`
            )
        )
          return fail(`${phase}/${area}: missing scope ownership`)
        if (!near(a.rhythm, e.size))
          return fail(`${phase}/${area}: rhythm ${a.rhythm} expected ${e.size}`)
        for (const [role, t] of Object.entries(a.text)) {
          const heading = role === `heading`,
            size = e.physicalByRole[role as keyof typeof e.physicalByRole],
            line = heading ? e.headingLine : e.line
          if (
            !near(t.size, size) ||
            !near(t.line, line) ||
            t.family !== e.family ||
            t.color !== e.color ||
            t.weight !== (role === `bold` ? 700 : e.weight)
          )
            return fail(
              `${phase}/${area}/${role}: ${JSON.stringify(t)} expected ${JSON.stringify({ size, line, family: e.family, color: e.color, weight: e.weight })}`
            )
        }
        // Isolation is a second formulation of the same ownership law: putting
        // the identical role beneath a foreign scope cannot change its geometry.
        const solo = p[`solo-${area}`]
        if (!solo)
          return fail(`${phase}/${area}: isolated receiving witness missing`)
        if (
          area === `outer` &&
          (!a.boundary ||
            !solo.boundary ||
            !sameGeometry(a.boundary, solo.boundary))
        )
          return fail(
            `${phase}: marked paragraph root differs: ${JSON.stringify(a.boundary)} vs ${JSON.stringify(solo.boundary)}`
          )
        for (const role of [
          `body`,
          `heading`,
          `deep`,
          `plain`,
          `inline`,
          `bold`,
          `italic`,
        ]) {
          if (!sameGeometry(a.text[role].geometry, solo.text[role].geometry))
            return fail(
              `${phase}/${area}/${role}: geometry differs from isolated theme: ${JSON.stringify(a.text[role].geometry)} vs ${JSON.stringify(solo.text[role].geometry)}`
            )
        }
        if (
          !sameGeometry(a.control, solo.control) ||
          (((area === `inner` || area === `neighbor` || area === `portal-inner`
            ? h.inner
            : h.outer) === `base-ui` ||
            (area === `inner` || area === `neighbor` || area === `portal-inner`
              ? h.inner
              : h.outer) === `shadcn`) &&
            !a.control)
        )
          return fail(
            `${phase}/${area}: protected native control differs from isolated theme: ${JSON.stringify(a.control)} vs ${JSON.stringify(solo.control)}`
          )
        if (Object.keys(a.text).length !== 7)
          return fail(`${phase}/${area}: missing text observations`)
      }
    }
    return pass
  },
  calibrations: [
    {
      name: `profile geometry leaks without changing role values`,
      law: `scope independence`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((item) => {
          const o = item.value as ScopeOutcome
          return {
            ...item,
            value: {
              ...o,
              phases: o.phases.map((p) => ({
                ...p,
                inner: {
                  ...p.inner,
                  text: {
                    ...p.inner.text,
                    body: {
                      ...p.inner.text.body,
                      geometry: { ...p.inner.text.body.geometry, height: 999 },
                    },
                  },
                },
              })),
            },
          }
        }),
    },
    {
      name: `native label geometry leaks`,
      law: `scope independence`,
      history: {
        enumerated: enumerated.findIndex(
          (h) =>
            h.outer === `css` &&
            h.inner === `base-ui` &&
            h.ancestor === `div` &&
            !h.outerLast &&
            !h.portalInside
        ),
      },
      corrupt: (trace) =>
        trace.map((item) => {
          const o = item.value as ScopeOutcome
          return {
            ...item,
            value: {
              ...o,
              phases: o.phases.map((p) => ({
                ...p,
                inner: { ...p.inner, control: { height: 999 } },
              })),
            },
          }
        }),
    },
    {
      name: `outer prose leaks into inner paragraph`,
      law: `scope independence`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((item) => {
          const o = item.value as ScopeOutcome
          return {
            ...item,
            value: {
              ...o,
              phases: o.phases.map((p) => ({
                ...p,
                inner: {
                  ...p.inner!,
                  text: {
                    ...p.inner!.text,
                    body: { ...p.inner!.text.body, size: 20 },
                  },
                },
              })),
            },
          }
        }),
    },
  ],
})
