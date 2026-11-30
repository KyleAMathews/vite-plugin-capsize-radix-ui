/**
 * Native ThemeOptions handoff distinguishes unusable product output from a
 * broken receiving host. This owns prepare/consumeNativeOptions in the source
 * token receiver, before browser acquisition and typography comparison.
 *
 * receiveSourceTokens(history) // → invalid generated options are product data when the stock host succeeds
 * receiveSourceTokens(history) // → a failing stock host remains acquisition failure
 *
 * A native renderer exception alone cannot decide its origin. The same fixed
 * fixture with a stock theme supplies the independent host control. For every
 * controlled option/host failure combination, only a working stock host permits
 * product rejection; otherwise acquisition retains both diagnostics. This is
 * the existing receiving/error-fidelity promise, not a typography law change.
 * Input-only delivery predictions are checked against actual source functions
 * with controlled constructors/renderers and a real MUI SSR handoff. No glyph,
 * browser, font, byte-transport or arbitrary React lifecycle claim is made.
 */
import vm from "node:vm"
import ts from "typescript"
import { createRequire } from "node:module"
import { beforeAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
const require = createRequire(
  new URL(`../example/package.json`, import.meta.url)
)
const React = require(`react`),
  MUI = require(`@mui/material`),
  server = require(`react-dom/server`)
let compiled: string
beforeAll(async () => {
  const query = `./source-token-receiver.ts?oracle-browser-source`
  const source = (await import(query)).default as string
  const tree = ts.createSourceFile(
    `receiver.ts`,
    source,
    ts.ScriptTarget.Latest,
    true
  )
  const names = new Set([`call`, `consumeNativeOptions`, `prepare`])
  const functions = tree.statements.filter(
    (node) =>
      ts.isFunctionDeclaration(node) && node.name && names.has(node.name.text)
  )
  if (
    !functions.some(
      (f) => ts.isFunctionDeclaration(f) && f.name?.text === `prepare`
    )
  )
    throw Error(`Missing prepare source`)
  compiled = ts.transpileModule(
    functions.map((f) => f.getText(tree)).join(`\n`) +
      `\nglobalThis.prepare=prepare`,
    {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.None,
      },
    }
  ).outputText
})
type H = {
  provider: `controlled` | `real`
  primary: `none` | `create` | `render`
  host: `none` | `create` | `render`
}
const cases: H[] = ([`none`, `create`, `render`] as const).flatMap((primary) =>
  ([`none`, `create`, `render`] as const).map((host) => ({
    provider: `controlled`,
    primary,
    host,
  }))
)
for (const primary of [`none`, `render`] as const)
  for (const host of [`none`, `render`] as const)
    cases.push({ provider: `real`, primary, host })
const diagnostics = (error: unknown): string[] => {
  if (!error || typeof error !== `object`) return [String(error)]
  const e = error as { message?: string; cause?: unknown; errors?: unknown[] }
  return [
    e.message ?? String(error),
    ...(e.cause ? diagnostics(e.cause) : []),
    ...(e.errors ?? []).flatMap(diagnostics),
  ]
}
oracleProperty({
  id: `source-token-native-handoff-fidelity`,
  owns: [
    `oracles/source-token-receiver.ts#prepare`,
    `oracles/source-token-receiver.ts#consumeNativeOptions`,
  ],
  law: {
    statement: `For every bounded native-option and host fault combination, a valid stock host is required before classifying adapted options as product failure; a broken stock host remains acquisition failure with original diagnostics.`,
    authority: `Existing receiving/error-fidelity boundary, ORC-005/006/010/014; no new typography or native-theme API requirement.`,
    limits: `Actual prepare/helper source with controlled nine combinations and four real MUI SSR combinations; fixed valid fixture, no browser/font receiving or complete exception serialization.`,
  },
  histories: {
    enumerated: cases,
    states: [`controlled`, `real`, `success`, `product`, `acquisition`, `both`],
  },
  reached: (h) => [
    h.provider,
    h.host !== `none`
      ? `acquisition`
      : h.primary !== `none`
        ? `product`
        : `success`,
    ...(h.host !== `none` && h.primary !== `none` ? [`both`] : []),
  ],
  model: (h) => ({
    channel:
      h.host !== `none`
        ? `acquisition`
        : h.primary !== `none`
          ? `product`
          : `success`,
    primary:
      h.primary !== `none` && !(h.host === `create` && h.primary === `render`),
  }),
  driver: async (h, observe) => {
    const fail = (message: string): never => {
      throw Error(message)
    }
    const options =
      h.provider === `real` && h.primary === `render`
        ? {
            components: {
              MuiTypography: { styleOverrides: { root: () => fail(`NATIVE`) } },
            },
          }
        : { native: true }
    const createTheme = (value?: { native?: boolean }) => {
      if (value && h.primary === `create`) fail(`NATIVE`)
      if (h.host === `create`) fail(`HOST`)
      return { native: !!value }
    }
    const render = (element: { props: { theme: { native?: boolean } } }) => {
      if (element.props.theme.native && h.primary === `render`) fail(`NATIVE`)
      if (h.host === `render`) fail(`HOST`)
      return `<main>Agypqj</main>`
    }
    const context = vm.createContext({
      M:
        h.provider === `real`
          ? MUI
          : { createTheme, ThemeProvider: `provider`, Typography: `text` },
      e:
        h.provider === `real`
          ? React.createElement
          : (type: unknown, props: object, ...children: unknown[]) => ({
              type,
              props,
              children,
            }),
      renderToString:
        h.provider === `real`
          ? (node: unknown) => {
              const html = server.renderToString(node)
              if (h.host === `render`) fail(`HOST`)
              return html
            }
          : render,
      Typography: class {
        atWidth() {
          return { normalizationStatus: [] }
        }
      },
      codeAnchors: [],
      sourceTokenFamilies: [`josefin-sans`, `literata`],
      sourceTokenWidths: [639, 640, 639],
      sourceTokenRequests: [{ name: `plain`, tags: [`span`], italic: false }],
      createMuiThemeOptions: () => ({
        status: `ready`,
        options,
        rootProps: { className: `joint` },
        css: ``,
      }),
      createRadixThemeOptions: () => ({ status: `ready`, css: `` }),
      createShadcnThemeOptions: () => ({ status: `ready`, css: `` }),
      describeHistoryFailure: (error: unknown) =>
        diagnostics(error).join(` | `),
      Error,
      AggregateError,
      __oracleGaps: (
        globalThis as typeof globalThis & { __oracleGaps?: unknown }
      ).__oracleGaps,
    })
    vm.runInContext(compiled, context)
    let channel: string,
      detail = ``
    try {
      const value = context.prepare({
        foreign: `radix`,
        order: `mui-first`,
        metadata: `all`,
      })
      channel = value.outcome?.kind === `factory-error` ? `product` : `success`
      detail = value.outcome?.error ?? value.html ?? ``
    } catch (error) {
      channel = `acquisition`
      detail = diagnostics(error).join(` | `)
    }
    observe(`handoff`, {
      channel,
      primary: detail.includes(`NATIVE`),
      host: detail.includes(`HOST`),
      content: detail.includes(`Agypqj`),
    })
  },
  check: (_h, trace, expected) => {
    const actual = trace[0]?.value as
      | { channel: string; primary: boolean; host: boolean; content: boolean }
      | undefined
    return actual &&
      actual.channel === expected.channel &&
      actual.primary === expected.primary &&
      (expected.channel !== `acquisition` || actual.host) &&
      (expected.channel !== `success` || actual.content)
      ? pass
      : violation(
          `handoff`,
          JSON.stringify({ actual, expected }),
          `native handoff attribution`
        )
  },
  calibrations: [
    {
      name: `broken host credited as product`,
      law: `native handoff attribution`,
      history: {
        enumerated: cases.findIndex(
          (h) =>
            h.provider === `controlled` &&
            h.primary === `render` &&
            h.host === `render`
        ),
      },
      corrupt: (trace) =>
        trace.map((entry) => ({
          ...entry,
          value: { ...(entry.value as object), channel: `product` },
        })),
    },
  ],
})
