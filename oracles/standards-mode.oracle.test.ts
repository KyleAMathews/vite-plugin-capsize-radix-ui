/**
 * Every oracle fixture document renders in standards mode and declares its
 * language. A page loaded without `<!doctype html>` renders in quirks mode,
 * which changes line-height computation and list-marker placement, so an
 * oracle on it measures a layout real apps never get (a "Chromium nested-list
 * trim bug" was quirks-only). A page without `lang` picks generic families
 * and fallback fonts by the browser's locale (WebKit's `monospace` differs).
 *
 * ```ts
 * page.setContent(`<div id="root"></div>`) // → flagged: quirks mode
 * page.setContent(`<!doctype html><div id="root"></div>`) // → flagged: no lang
 * page.setContent(`<!doctype html><html lang="en"><div id="root"></div>`) // → standards
 * route.fulfill({ contentType: `text/html`, body: standardsDocument(html) }) // → standards
 * ```
 *
 * The static part reads every oracle source and classifies each place that
 * hands a document to a page: setContent arguments, text/html route bodies
 * and iframe srcdoc assignments. A site is standards when its argument is a
 * literal that starts with the doctype and an html element with a lang, or
 * a standardsDocument(...) call;
 * anything else (a bare literal, a variable) is flagged. Synthetic sources
 * with hand-authored verdicts check the classifier itself. The browser part
 * checks, in every engine, that the helper's output is CSS1Compat with
 * lang "en" and that a bare document is neither.
 */
import fs from "node:fs"
import path from "node:path"
import ts from "typescript"
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import type { Browser } from "playwright"
import { launchReceivingBrowser } from "./browser-launch"
import { declaresLanguage, standardsDocument } from "./standards-document"

type Site = { kind: string; line: number; standards: boolean; text: string }

const literal = (n: ts.Node) =>
  ts.isNoSubstitutionTemplateLiteral(n) ||
  ts.isTemplateExpression(n) ||
  ts.isStringLiteral(n)
const head = (n: ts.Node) =>
  ts.isTemplateExpression(n)
    ? n.head.text
    : (n as ts.StringLiteral | ts.NoSubstitutionTemplateLiteral).text
// The document's first characters: a concatenation starts with its leftmost operand.
const leftmost = (n: ts.Expression): ts.Expression =>
  ts.isParenthesizedExpression(n)
    ? leftmost(n.expression)
    : ts.isBinaryExpression(n) &&
        n.operatorToken.kind === ts.SyntaxKind.PlusToken
      ? leftmost(n.left)
      : n
const standards = (whole: ts.Expression) => {
  const n = leftmost(whole)
  return (
    (literal(n) && declaresLanguage(head(n))) ||
    (ts.isCallExpression(n) &&
      ts.isIdentifier(n.expression) &&
      n.expression.text === `standardsDocument`)
  )
}
const htmlRoute = (n: ts.ObjectLiteralExpression) =>
  n.properties.some(
    (p) =>
      ts.isPropertyAssignment(p) &&
      p.name.getText().replace(/["'`]/g, ``) === `contentType` &&
      /text\/html/.test(p.initializer.getText())
  )

/** Every place in `source` that hands a document to a page, classified. */
function documentSites(file: string, source: string): Site[] {
  const tree = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(`x`) ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  )
  const sites: Site[] = []
  const add = (kind: string, n: ts.Expression) =>
    sites.push({
      kind,
      line: tree.getLineAndCharacterOfPosition(n.getStart()).line + 1,
      standards: standards(n),
      text: n.getText().slice(0, 80),
    })
  const visit = (n: ts.Node) => {
    if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression)) {
      const name = n.expression.name.text
      const [first] = n.arguments
      if (name === `setContent` && first) add(`setContent`, first)
      if (
        name === `fulfill` &&
        first &&
        ts.isObjectLiteralExpression(first) &&
        htmlRoute(first)
      ) {
        const body = first.properties.find(
          (p): p is ts.PropertyAssignment =>
            ts.isPropertyAssignment(p) && p.name.getText() === `body`
        )
        if (body) add(`text/html route`, body.initializer)
      }
    }
    if (
      ts.isBinaryExpression(n) &&
      n.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      ts.isPropertyAccessExpression(n.left) &&
      n.left.name.text === `srcdoc`
    )
      add(`srcdoc`, n.right)
    ts.forEachChild(n, visit)
  }
  visit(tree)
  return sites
}

const sources: string[] = []
const walk = (dir: string) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const at = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (![`node_modules`, `.cache`].includes(entry.name)) walk(at)
    } else if (/\.(ts|tsx|mts|mjs|cjs|js)$/.test(entry.name)) sources.push(at)
  }
}
walk(`oracles`)
// This file's own synthetic sources are data, not fixtures.
const self = path.join(`oracles`, `standards-mode.oracle.test.ts`)
const fixtureFiles = sources
  .filter((file) => file !== self)
  .filter((file) => documentSites(file, fs.readFileSync(file, `utf8`)).length)
  .sort()

// Hand-authored verdicts, independent of the classifier: true = standards.
const synthetic = [
  {
    name: `bare literal`,
    source: `page.setContent(\`<div></div>\`)`,
    verdicts: [false],
  },
  {
    name: `doctype literal`,
    source: `p.setContent(\`<!doctype html><html lang="en"><div></div>\`)`,
    verdicts: [true],
  },
  {
    name: `doctype without lang`,
    source: `p.setContent(\`<!doctype html><div></div>\`)`,
    verdicts: [false],
  },
  {
    name: `html element without lang`,
    source: `p.setContent(\`<!doctype html><html><body></body></html>\`)`,
    verdicts: [false],
  },
  {
    name: `uppercase doctype`,
    source: `p.setContent("<!DOCTYPE html><HTML LANG='de'><p>x</p>")`,
    verdicts: [true],
  },
  {
    name: `helper`,
    source: `p.setContent(standardsDocument(html))`,
    verdicts: [true],
  },
  { name: `variable`, source: `p.setContent(html)`, verdicts: [false] },
  {
    name: `doctype later`,
    source: `p.setContent(\`<p>x</p><!doctype html>\`)`,
    verdicts: [false],
  },
  {
    name: `html route`,
    source: `route.fulfill({ contentType: \`text/html\`, body: \`<p>x</p>\` })`,
    verdicts: [false],
  },
  {
    name: `css route ignored`,
    source: `route.fulfill({ contentType: \`text/css\`, body: css })`,
    verdicts: [],
  },
  {
    name: `doctype concatenation`,
    source: `frame.srcdoc = \`<!doctype html><html lang="en"><main>\` + html + \`</main>\``,
    verdicts: [true],
  },
  {
    name: `doctype concatenated last`,
    source: `frame.srcdoc = \`<p>\` + \`<!doctype html>\``,
    verdicts: [false],
  },
  {
    name: `bare srcdoc`,
    source: `frame.srcdoc = \`<p>x</p>\``,
    verdicts: [false],
  },
  {
    name: `two sites`,
    source: `a.setContent(\`<!doctype html><html lang="en">\`); b.setContent(\`<p></p>\`)`,
    verdicts: [true, false],
  },
] as const

// WebKit runs on macOS only: Safari has no Linux build, and Playwright's
// Linux WebKit needs system libraries (GTK 4) that some Linux hosts lack, so
// its result would depend on which host a shard lands on.
const engines = (
  process.platform === `linux`
    ? ([`chromium`, `firefox`] as const)
    : ([`chromium`, `firefox`, `webkit`] as const)
) as readonly (`chromium` | `firefox` | `webkit`)[]
type History =
  | { kind: `file`; file: string }
  | { kind: `synthetic`; name: (typeof synthetic)[number][`name`] }
  | { kind: `browser`; engine: (typeof engines)[number] }
const cases: History[] = [
  ...fixtureFiles.map((file) => ({ kind: `file` as const, file })),
  ...synthetic.map(({ name }) => ({ kind: `synthetic` as const, name })),
  ...engines.map((engine) => ({ kind: `browser` as const, engine })),
]

const browsers = new Map<string, Promise<Browser>>()
afterAll(async () => {
  for (const browser of browsers.values()) await (await browser).close()
})

oracleProperty({
  id: `standards-mode-fixtures`,
  owns: [`oracles/standards-document.ts#standardsDocument`],
  law: {
    statement: `Every oracle fixture document renders in standards mode and declares its language.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-08: oracle fixture pages render in standards mode (<!doctype html>). Fidelity audit, 2026-12-08: fixture pages declare lang, as real apps do.`,
    limits: `Static: setContent arguments, text/html route bodies and srcdoc assignments in oracles/**; a site passes only as a literal starting with the doctype and an html element with a lang, or a standardsDocument call. Pages served from files (demo, prototype) and pages that only build DOM in a blank page are checked by inventory, not here. Browser: the helper's output (compatMode and documentElement.lang) in Chromium, Firefox, and WebKit except on Linux.`,
  },
  histories: {
    enumerated: cases,
    states: [`file`, `synthetic`, `browser`],
  },
  reached: (h) => [h.kind],
  model: (h) =>
    h.kind === `file`
      ? { standards: true }
      : h.kind === `synthetic`
        ? { verdicts: [...synthetic.find((s) => s.name === h.name)!.verdicts] }
        : { modes: [`CSS1Compat en`, `BackCompat `] },
  driver: async (h, observe) => {
    if (h.kind === `file`)
      return observe(`sites`, {
        sites: documentSites(h.file, fs.readFileSync(h.file, `utf8`)),
      })
    if (h.kind === `synthetic`) {
      const { source } = synthetic.find((s) => s.name === h.name)!
      return observe(`sites`, { sites: documentSites(`synthetic.ts`, source) })
    }
    if (!browsers.has(h.engine))
      browsers.set(h.engine, launchReceivingBrowser(h.engine))
    const page = await (await browsers.get(h.engine)!).newPage()
    try {
      const modes: string[] = []
      for (const html of [standardsDocument(`<p>x</p>`), `<p>x</p>`]) {
        await page.setContent(html)
        modes.push(
          await page.evaluate(
            () => `${document.compatMode} ${document.documentElement.lang}`
          )
        )
      }
      observe(`modes`, { modes })
    } finally {
      await page.close()
    }
  },
  check: (h, trace, expected) => {
    const value = trace[0]?.value as
      | { sites?: Site[]; modes?: string[] }
      | undefined
    if (h.kind === `file`) {
      const sites = value?.sites ?? []
      const quirks = sites.filter((s) => !s.standards)
      return sites.length && !quirks.length
        ? pass
        : violation(
            `sites`,
            sites.length
              ? `${h.file}: quirks-mode document ` +
                  quirks.map((s) => `${s.kind}@${s.line} ${s.text}`).join(`; `)
              : `${h.file}: no document sites found`,
            `standards mode`
          )
    }
    if (h.kind === `synthetic`) {
      const actual = (value?.sites ?? []).map((s) => s.standards)
      const want = (expected as { verdicts: boolean[] }).verdicts
      return JSON.stringify(actual) === JSON.stringify(want)
        ? pass
        : violation(
            `sites`,
            `${h.name}: classified ${JSON.stringify(actual)}, expected ${JSON.stringify(want)}`,
            `standards mode`
          )
    }
    const want = (expected as { modes: string[] }).modes
    return JSON.stringify(value?.modes) === JSON.stringify(want)
      ? pass
      : violation(
          `modes`,
          `${h.engine}: compatMode ${JSON.stringify(value?.modes)}, expected ${JSON.stringify(want)}`,
          `standards mode`
        )
  },
  calibrations: [
    {
      name: `fixture document without a doctype`,
      law: `standards mode`,
      history: { enumerated: cases.findIndex((h) => h.kind === `file`) },
      corrupt: (trace) =>
        trace.map((o) => {
          const sites = (o.value as { sites: Site[] }).sites
          return {
            ...o,
            value: {
              sites: sites.map((s, i) => (i ? s : { ...s, standards: false })),
            },
          }
        }),
    },
    {
      name: `classifier accepts a bare literal`,
      law: `standards mode`,
      history: {
        enumerated: cases.findIndex(
          (h) => h.kind === `synthetic` && h.name === `bare literal`
        ),
      },
      corrupt: (trace) =>
        trace.map((o) => ({
          ...o,
          value: {
            sites: (o.value as { sites: Site[] }).sites.map((s) => ({
              ...s,
              standards: true,
            })),
          },
        })),
    },
    ...engines.map((engine) => ({
      name: `helper renders quirks in ${engine}`,
      law: `standards mode`,
      history: {
        enumerated: cases.findIndex(
          (h) => h.kind === `browser` && h.engine === engine
        ),
      },
      corrupt: (trace: readonly { value: unknown }[]) =>
        trace.map((o) => ({
          ...o,
          value: { modes: [`BackCompat `, `BackCompat `] },
        })),
    })),
    ...engines.map((engine) => ({
      name: `helper page without lang in ${engine}`,
      law: `standards mode`,
      history: {
        enumerated: cases.findIndex(
          (h) => h.kind === `browser` && h.engine === engine
        ),
      },
      corrupt: (trace: readonly { value: unknown }[]) =>
        trace.map((o) => ({
          ...o,
          value: { modes: [`CSS1Compat `, `BackCompat `] },
        })),
    })),
    {
      name: `classifier accepts a doctype without lang`,
      law: `standards mode`,
      history: {
        enumerated: cases.findIndex(
          (h) => h.kind === `synthetic` && h.name === `doctype without lang`
        ),
      },
      corrupt: (trace) =>
        trace.map((o) => ({
          ...o,
          value: {
            sites: (o.value as { sites: Site[] }).sites.map((s) => ({
              ...s,
              standards: true,
            })),
          },
        })),
    },
  ],
})
