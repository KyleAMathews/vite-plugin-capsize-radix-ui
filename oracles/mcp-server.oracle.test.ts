/**
 * The MCP adapter exposes the shared inspector through read-only SDK tools.
 * It owns createTypographyMcpServer at tools/list and each completed tools/call.
 *
 * ```ts
 * client.callTool({ name: "typography_inspect", arguments: {} }) // → supplied project report, with distinct missing evidence
 * client.callTool({ name: "typography_preview", arguments: { config: {} } }) // → current report and complete default proposal; no apply
 * ```
 * A missing measurement is useful diagnostic data; a string line height where
 * a number is required is malformed input. A later inspect must read the host's
 * current snapshot, never a preview cached as the active configuration.
 * For every valid project/request, MCP forwards the public inspector's JSON
 * report with supplied-data scope; for every preview, current configuration is
 * unchanged and later calls read the current host; malformed requests or host
 * data return errors while valid missing measurements return structured reports.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-20/23: agent inspection
 * and possible-change information use the common model, without automatic fixes.
 * MCP SDK tools/call validation and JSON serialization supply protocol authority.
 *
 * The driver records the independent inspection provider on separate copies as
 * input to the pure forwarding model. It then uses actual SDK client/server
 * in-memory transport and observes listed tools and completed calls. Histories
 * vary numeric/normal leading, missing reference data, full/reset proposals,
 * root/context responsive recipes with query-only evidence gaps, changed host snapshots, bad arguments and malformed/unreadable host data.
 * A separate built stdio receiving probe covers file transport/re-read. This
 * oracle does not certify engine arithmetic, filesystem permissions, font paint
 * or live measurements; supplied snapshots are not browser attestations.
 */
import { projectInputSources } from "./input-source-project-inputs"
import fc from "fast-check"
import {
  oracleProperty,
  differs,
  pass,
  type Observation,
} from "@tanstack/oracles"
import { Client } from "../mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js"
import { InMemoryTransport } from "../mcp/node_modules/@modelcontextprotocol/sdk/dist/esm/inMemory.js"
import type { createTypographyMcpServer } from "../mcp/src/server"
import {
  inspectTypographyProject,
  previewTypographyProject,
  type TypographyProject,
} from "../src/typography/project-inspection"
const arbitrary = fc.record({
  size: fc.integer({ min: 12, max: 24 }),
  pixels: fc.constantFrom(`decimal`, `scientific`),
  leading: fc.constantFrom(1.2, 1.45, `normal` as const),
  reference: fc.boolean(),
  full: fc.boolean(),
  responsive: fc.boolean(),
  rejectedInstance: fc.constantFrom(
    `static` as const,
    `variable` as const,
    `collection` as const
  ),
  rejectedWeight: fc.double({ min: -100, max: 1100, noNaN: true }),
  rejectedStyle: fc.constantFrom(`normal` as const, `italic` as const),
  rejectedResource: fc.string({ unit: `binary`, maxLength: 12 }),
  prepared: fc.constantFrom(
    `none` as const,
    `ready` as const,
    `partial` as const,
    `unverified` as const
  ),
  context: fc.constantFrom(`article`, `__proto__`, `toString`),
  proposal: fc.constantFrom(`reset`, `font-context`, `leading`),
  bad: fc.constantFrom(
    `unknown-key`,
    `bad-leading`,
    `bad-size`,
    `bad-profile`,
    `bad-context`,
    `bad-project`,
    `bad-reference`,
    `null-contexts`,
    `array-contexts`,
    `provider-error`
  ),
  title: fc.string({ minLength: 1, maxLength: 12 }),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
function inputs(h: H) {
  const project: TypographyProject = {
    config: {
      ...(h.full
        ? {
            scaleRatio: 1.8,
            headerLineHeight: 1.1,
            bodyFontFamily: [`Body`],
            headerFontFamily: [`Heading`],
            codeFontFamily: [`Mono`],
            bodyWeight: 400,
            headerWeight: 700,
            boldWeight: 700,
            codeBlockFontSize: `13px` as const,
            codeBlockLineHeight: `body` as const,
            bodyColor: `#123456`,
            headerColor: `#654321`,
            blockMarginBottom: 0.6,
            profile: { above: 1.5, below: 0.4, bleed: 2 },
            coverage: { sets: [`latin`], samples: [h.title] },
          }
        : {}),
      title: h.title,
      baseFontSize: (h.pixels === `scientific`
        ? `${h.size / 10}e1px`
        : `${h.size}px`) as `${number}px`,
      baseLineHeight: h.leading,
      contexts: Object.fromEntries([[h.context, { baseFontSize: `18px` }]]),
    },
    ...(h.reference
      ? {
          measurements: {
            reference: {
              family: `Inter`,
              context: `synthetic test`,
              lineHeights: Object.fromEntries([
                [String(h.size), h.size * 1.25],
                [`__proto__`, 1],
                [`toString`, 1],
              ]),
            },
          },
        }
      : {}),
  }
  if (h.responsive) {
    project.config.paragraphSeparation = {
      mode: `indent`,
      indent: { basis: `body`, value: 1.5 },
    }
    project.config.responsive = {
      ...(h.full ? { container: `article` } : {}),
      breakpoints: [
        {
          minWidth: 600.25,
          options: {
            baseFontSize: `${h.size + 2}px`,
            bodyFontFamily: [`Wide body`],
          },
        },
        {
          minWidth: 900.75,
          options: { scaleRatio: 1.75, paragraphSeparation: { mode: `gap` } },
        },
      ],
    }
    project.config.contexts = Object.fromEntries([
      [
        h.context,
        {
          baseFontSize: `18px`,
          responsive: {
            breakpoints: [
              {
                minWidth: 420.5,
                options: {
                  baseFontSize: `20px`,
                  bodyFontFamily: [`Context wide`],
                },
              },
            ],
          },
        },
      ],
    ])
  }
  if (h.full)
    project.measurements = {
      ...project.measurements,
      fonts: [`Body`, `Heading`, `Mono`].flatMap((family) =>
        [400, 700].flatMap((weight) =>
          ([`normal`, `italic`] as const).map((style) => ({
            family,
            weight,
            style,
            synthesis: `none` as const,
            resource: `${h.title}/${family}-${weight}-${style}.woff2`,
            capHeight: 700,
            unitsPerEm: 1000,
            xHeight: 500,
            appearance: {
              metric: `latin-prose-ui-v1` as const,
              meanGlyphWidth: 450,
            },
          }))
        )
      ),
    }
  if (h.full)
    project.measurements!.inputSources = projectInputSources(
      project.measurements!.fonts!,
      h.prepared,
      {
        instance: h.rejectedInstance,
        weight: h.rejectedWeight,
        style: h.rejectedStyle,
        resource: h.rejectedResource,
      }
    )
  const proposedBase =
    h.proposal === `reset`
      ? {}
      : h.proposal === `font-context`
        ? {
            bodyFontFamily: [`Other`],
            headerFontFamily: [`Heading`],
            contexts: Object.fromEntries([
              [h.context, { baseFontSize: `14px` as const }],
            ]),
          }
        : { baseLineHeight: 1.7, headerLineHeight: 1.05 }
  const proposed =
    h.responsive && h.proposal !== `reset`
      ? {
          ...proposedBase,
          responsive: {
            breakpoints: [
              {
                minWidth: 500.25,
                options: { baseFontSize: `${h.size + 3}px` as const },
              },
            ],
          },
          paragraphSeparation: { mode: `gap` as const },
        }
      : proposedBase
  const next = {
    ...project,
    config: {
      title: `updated ${h.title}`,
      baseFontSize: `${h.size + 1}px` as const,
      baseLineHeight: 1.3,
    },
  }
  const badArgs: Record<string, Record<string, unknown>> = {
    "unknown-key": { config: { unknownSetting: true } },
    "bad-leading": { config: { baseLineHeight: `1.4` } },
    "bad-size": { config: { baseFontSize: `0px` } },
    "bad-profile": { config: { profile: { above: -1, below: 0.2, bleed: 1 } } },
    "bad-context": {
      config: {
        contexts: Object.fromEntries([[h.context, { baseFontSize: false }]]),
      },
    },
    "bad-project": { config: {} },
    "bad-reference": { config: {} },
    "null-contexts": { config: { contexts: null } },
    "array-contexts": { config: { contexts: [] } },
    "provider-error": { config: {} },
  }
  return { project, proposed, next, badArgs: badArgs[h.bad] }
}
const json = (v: unknown) => JSON.parse(JSON.stringify(v))
const histories = {
  arbitrary,
  runs: 25,
  fixedSeeds: [20261123],
  bases: 1,
  states: [
    `responsive-recipes`,
    `rejected-variable`,
    `rejected-collection`,
    `prepared-ready`,
    `prepared-partial`,
    `prepared-unverified`,
    `missing`,
    `full`,
    `normal`,
    `measured`,
    `reset`,
    `font-context`,
    `leading`,
    `updated`,
    `special-context`,
    `scientific`,
    ...Array.from(
      [
        `unknown-key`,
        `bad-leading`,
        `bad-size`,
        `bad-profile`,
        `bad-context`,
        `bad-project`,
        `bad-reference`,
        `null-contexts`,
        `array-contexts`,
        `provider-error`,
      ],
      (v) => `invalid-${v}`
    ),
  ],
  constructed: [
    {
      name: `responsive recipe forwarding`,
      enters: [`responsive-recipes`],
      build: (h: H): H => ({
        ...h,
        responsive: true,
        full: true,
        context: `__proto__`,
        proposal: `leading`,
      }),
    },
    ...([`variable`, `collection`] as const).map((rejectedInstance) => ({
      name: `rejected ${rejectedInstance}`,
      enters: [`rejected-${rejectedInstance}`],
      build: (h: H): H => ({
        ...h,
        full: true,
        prepared: `unverified`,
        rejectedInstance,
        rejectedWeight: -1,
        rejectedStyle: `italic`,
      }),
    })),
    ...([`ready`, `partial`, `unverified`] as const).map((prepared) => ({
      name: `prepared ${prepared}`,
      enters: [`prepared-${prepared}`],
      build: (h: H): H => ({
        ...h,
        full: true,
        prepared,
        proposal: `font-context`,
      }),
    })),
    {
      name: `all fields`,
      enters: [`full`],
      build: (h: H): H => ({ ...h, full: true }),
    },
    {
      name: `scientific pixels`,
      enters: [`scientific`],
      build: (h: H): H => ({ ...h, pixels: `scientific` }),
    },
    {
      name: `special context`,
      enters: [`special-context`],
      build: (h: H): H => ({
        ...h,
        context: `__proto__`,
        proposal: `font-context`,
      }),
    },
    {
      name: `missing`,
      enters: [`missing`],
      build: (h: H): H => ({ ...h, reference: false }),
    },
    {
      name: `normal`,
      enters: [`normal`],
      build: (h: H): H => ({ ...h, leading: `normal` }),
    },
    {
      name: `measured`,
      enters: [`measured`],
      build: (h: H): H => ({ ...h, reference: true }),
    },
    ...([`reset`, `font-context`, `leading`] as const).map((proposal) => ({
      name: proposal,
      enters: [proposal],
      build: (h: H): H => ({ ...h, proposal }),
    })),
    { name: `updated`, enters: [`updated`], build: (h: H): H => ({ ...h }) },
    ...(
      [
        `unknown-key`,
        `bad-leading`,
        `bad-size`,
        `bad-profile`,
        `bad-context`,
        `bad-project`,
        `bad-reference`,
        `null-contexts`,
        `array-contexts`,
        `provider-error`,
      ] as const
    ).map((bad) => ({
      name: `invalid-${bad}`,
      enters: [`invalid-${bad}`],
      build: (h: H): H => ({ ...h, bad }),
    })),
  ],
}
const model = (_h: H, trace: readonly Observation[]) =>
  trace.find((o) => o.checkpoint === `provider`)!.value
for (const law of [`handoff`, `read-only`, `errors`] as const)
  oracleProperty({
    id: `mcp-server-${law}`,
    owns: [`mcp/src/server.ts#createTypographyMcpServer`],
    law: {
      statement: {
        handoff: `For every valid request, MCP returns the public inspector JSON report with supplied-project-snapshot scope and only the two read-only tools.`,
        "read-only": `For every preview, host inputs remain unchanged and subsequent inspection reads the host's current project without applying the proposal.`,
        errors: `For every malformed request or host snapshot the tool reports an error; valid snapshots without measurements return structured unverified data.`,
      }[law],
      authority: `Kyle Mathews (GitHub KyleAMathews),2026-11-20/23: read-only agent inspection/possible changes using the common model; MCP SDK validation contract.`,
      limits: `SDK in-memory receiving over trusted public inspection provider; bounded JSON cases; built stdio/file receiving separate; no live font/rendering attestation.`,
    },
    histories,
    model,
    reached: (h) => [
      ...(h.responsive ? [`responsive-recipes`] : []),
      ...(h.full &&
      h.prepared === `unverified` &&
      h.rejectedInstance !== `static`
        ? [`rejected-${h.rejectedInstance}`]
        : []),
      ...(h.full && h.prepared !== `none` ? [`prepared-${h.prepared}`] : []),
      ...(!h.reference ? [`missing`] : [`measured`]),
      ...(h.full ? [`full`] : []),
      ...(h.leading === `normal` ? [`normal`] : []),
      ...(h.context === `__proto__` ? [`special-context`] : []),
      ...(h.pixels === `scientific` ? [`scientific`] : []),
      h.proposal,
      `updated`,
      `invalid-${h.bad}`,
    ],
    driver: async (h, observe) => {
      const { project, proposed, next, badArgs } = inputs(h)
      const before = structuredClone({ project, proposed, next })
      observe(
        `provider`,
        json({
          current: inspectTypographyProject(structuredClone(project)),
          preview: previewTypographyProject(
            structuredClone(project),
            structuredClone(proposed)
          ),
          next: inspectTypographyProject(structuredClone(next)),
        })
      )
      let current: unknown = project
      let server: ReturnType<typeof createTypographyMcpServer> | undefined
      const client = new Client({ name: `typography-oracle`, version: `0` })
      const [a, b] = InMemoryTransport.createLinkedPair()
      try {
        const { createTypographyMcpServer } = await import(`../mcp/src/server`)
        server = createTypographyMcpServer(() => {
          if (current === `throw`) throw new Error(`unreadable snapshot`)
          return current
        })
        await server.connect(b)
        await client.connect(a)
        const listed = await client.listTools()
        const previewTool = listed.tools.find(
          (t) => t.name === `typography_preview`
        )
        const schema = previewTool?.inputSchema as {
          properties?: {
            config?: {
              properties?: {
                contexts?: {
                  type?: unknown
                  additionalProperties?: { type?: unknown }
                }
              }
            }
          }
        }
        observe(`map-schema`, {
          type: schema?.properties?.config?.properties?.contexts?.type,
          valueType:
            schema?.properties?.config?.properties?.contexts
              ?.additionalProperties?.type,
        })
        observe(
          `tools`,
          listed.tools
            .map((t) => ({
              name: t.name,
              annotations: t.annotations,
              guidance:
                typeof t.description === `string` &&
                (t.name === `typography_inspect`
                  ? /warnings/.test(t.description) &&
                    /[Ss]upplied/.test(t.description)
                  : /complete/.test(t.description) &&
                    /[Dd]oes not apply/.test(t.description)),
            }))
            .sort((a, b) => a.name.localeCompare(b.name))
        )
        const call = async (name: string, args: Record<string, unknown>) => {
          try {
            const r = await client.callTool({ name, arguments: args })
            return {
              error: !!r.isError,
              data: r.structuredContent ?? null,
              text: (r.content as { type: string; text?: string }[]).map((c) =>
                c.type === `text`
                  ? { type: `text`, value: JSON.parse(c.text!) }
                  : c
              ),
            }
          } catch (error) {
            return { error: true, data: null, text: String(error) }
          }
        }
        observe(
          `invalid-inspect`,
          await call(`typography_inspect`, { unexpected: true })
        )
        observe(`current`, await call(`typography_inspect`, {}))
        observe(
          `preview`,
          await call(`typography_preview`, { config: proposed })
        )
        observe(`unchanged`, await call(`typography_inspect`, {}))
        current = next
        observe(`next`, await call(`typography_inspect`, {}))
        if (h.bad === `bad-project`)
          current = { config: { baseFontSize: `oops` } }
        if (h.bad === `bad-reference`)
          current = {
            config: {},
            measurements: {
              reference: {
                family: `Inter`,
                context: `test`,
                lineHeights: Object.fromEntries([[h.context, -1]]),
              },
            },
          }
        if (h.bad === `provider-error`) current = `throw`
        observe(`invalid`, await call(`typography_preview`, badArgs))
        observe(`inputs`, { before, after: { project, proposed, next } })
      } catch (error) {
        observe(`session-error`, String(error))
      } finally {
        const cleanup = await Promise.allSettled([
          Promise.resolve().then(() => client.close()),
          Promise.resolve().then(() => server?.close()),
        ])
        cleanup.forEach((result, index) => {
          if (result.status === `rejected`)
            observe(`cleanup-error`, {
              resource: index === 0 ? `client` : `server`,
              error: String(result.reason),
            })
        })
      }
    },
    check: (_h, trace, predicted) => {
      const expected = predicted as ReturnType<typeof inputs> & {
        current: unknown
        preview: unknown
        next: unknown
      }
      const at = (p: string) =>
        trace.find((o) => o.checkpoint === p)?.value as {
          error: boolean
          data: unknown
          text: unknown
        }
      const valid = (point: string, report: unknown) =>
        differs(point, law, at(point), {
          error: false,
          data: { evidenceScope: `supplied-project-snapshot`, report },
          text: [
            {
              type: `text`,
              value: {
                evidenceScope: `supplied-project-snapshot`,
                report,
              },
            },
          ],
        })
      if (law === `handoff`)
        return (
          valid(`current`, expected.current) ??
          valid(`preview`, expected.preview) ??
          differs(`map-schema`, law, at(`map-schema`), {
            type: `object`,
            valueType: `object`,
          }) ??
          differs(
            `tools`,
            law,
            at(`tools`),
            [`typography_inspect`, `typography_preview`].map((name) => ({
              name,
              guidance: true,
              annotations: {
                readOnlyHint: true,
                idempotentHint: true,
                openWorldHint: false,
              },
            }))
          ) ??
          differs(
            `cleanup`,
            law,
            trace.filter((o) => o.checkpoint === `cleanup-error`),
            []
          ) ??
          pass
        )
      if (law === `errors`)
        return (
          differs(`invalid-inspect`, law, at(`invalid-inspect`)?.error, true) ??
          differs(`invalid`, law, at(`invalid`)?.error, true) ??
          valid(`current`, expected.current) ??
          differs(
            `cleanup`,
            law,
            trace.filter((o) => o.checkpoint === `cleanup-error`),
            []
          ) ??
          pass
        )
      const original = at(`inputs`) as unknown as {
        before: unknown
        after: unknown
      }
      return (
        valid(`unchanged`, expected.current) ??
        valid(`next`, expected.next) ??
        differs(`inputs`, law, original?.after, original?.before) ??
        differs(
          `cleanup`,
          law,
          trace.filter((o) => o.checkpoint === `cleanup-error`),
          []
        ) ??
        pass
      )
    },
    calibrations: [
      {
        name: `wrong ${law}`,
        law,
        history: { constructed: `missing` },
        corrupt: (trace) =>
          trace.map((o) =>
            o.checkpoint ===
            { handoff: `current`, "read-only": `next`, errors: `invalid` }[law]
              ? {
                  ...o,
                  value: { error: law !== `errors`, data: null, text: [] },
                }
              : o
          ),
      },
    ],
  })
