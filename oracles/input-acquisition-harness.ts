import ts from "typescript"
import type { Plugin } from "vite"

// Project the real setup and cleanup through Vite's ordinary module pipeline.
// In a gap run the pre-load plugin serves patched/instrumented source first;
// this transform preserves that source, including the actual hook callbacks.
// The original typography property registrations never enter this module.
export function receivingSetupProjection(): Plugin {
  return {
    name: `receiving-setup-projection`,
    enforce: `pre`,
    transform(source, id) {
      if (!id.endsWith(`?receiving-setup`)) return
      const tree = ts.createSourceFile(id, source, ts.ScriptTarget.Latest, true)
      const boundary = tree.statements.find(
        (statement) =>
          ts.isVariableStatement(statement) &&
          statement.declarationList.declarations.some(
            (declaration) =>
              ts.isIdentifier(declaration.name) &&
              declaration.name.text === `cases`
          )
      )
      if (!boundary) throw Error(`Missing receiving setup boundary: ${id}`)
      const needed = new Set([
        `node:url`,
        `vite`,
        `playwright`,
        `./browser-launch`,
        `./browser-input-source`,
      ])
      let prelude = source.slice(0, boundary.getFullStart())
      const removed = tree.statements.filter(
        (statement) =>
          ts.isImportDeclaration(statement) &&
          ts.isStringLiteral(statement.moduleSpecifier) &&
          !needed.has(statement.moduleSpecifier.text)
      )
      for (const statement of removed.reverse())
        prelude =
          prelude.slice(0, statement.getFullStart()) +
          prelude.slice(statement.end)
      return {
        code: `
const setupHooks: (() => Promise<unknown>)[] = []
const cleanupHooks: (() => Promise<unknown>)[] = []
const beforeAll = (fn: () => Promise<unknown>) => setupHooks.push(fn)
const afterAll = (fn: () => Promise<unknown>) => cleanupHooks.push(fn)
${prelude}
export const receivingSetup = {
  setup: async () => {
    if (setupHooks.length !== 1 || cleanupHooks.length !== 1)
      throw Error('Expected exactly one receiving setup and cleanup')
    browser = undefined as never
    script = undefined as never
    await setupHooks[0]()
  },
  cleanup: async () => { await cleanupHooks[0]() },
  state: () => ({ browser, script }),
}
`,
        map: null,
      }
    },
  }
}
