import { fileURLToPath } from "node:url"
import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"
import ts from "typescript"
import postcss from "postcss"
import type { Plugin } from "vite"
const require = createRequire(
  new URL(`../example/package.json`, import.meta.url)
)
export function tailwindPreview(): Plugin {
  const id = `\0typography-tailwind.css`
  return {
    name: `typography-tailwind-preview`,
    resolveId(source) {
      if (source === `virtual:typography-tailwind`) return id
    },
    async load(source) {
      if (source !== id) return
      const { compile } = require(`tailwindcss`) as {
        compile: (
          css: string,
          options: {
            loadStylesheet: (
              id: string,
              base: string
            ) => Promise<{ path: string; base: string; content: string }>
          }
        ) => Promise<{ build: (classes: string[]) => string }>
      }
      const candidates = new Set<string>()
      const collect = (directory: string) => {
        for (const entry of fs.readdirSync(directory, {
          withFileTypes: true,
        })) {
          const file = path.join(directory, entry.name)
          if (entry.isDirectory()) {
            if (entry.name === `shadcn`) collect(file)
            continue
          }
          if (!/\.tsx?$/.test(file)) continue
          this.addWatchFile(file)
          const ast = ts.createSourceFile(
            file,
            fs.readFileSync(file, `utf8`),
            ts.ScriptTarget.Latest,
            true,
            ts.ScriptKind.TSX
          )
          const visit = (node: ts.Node) => {
            if (ts.isStringLiteralLike(node))
              for (const word of node.text.split(/\s+/)) candidates.add(word)
            ts.forEachChild(node, visit)
          }
          visit(ast)
        }
      }
      collect(path.dirname(fileURLToPath(new URL(import.meta.url))))
      const compiler = await compile(
        `@import "tailwindcss/index.css";
@theme {
  --color-primary: #a84d34;
  --color-primary-foreground: #fff;
  --color-foreground: #282b29;
  --color-background: #fffefa;
  --color-muted: #f1f1eb;
  --color-muted-foreground: #646d5c;
  --color-secondary: #f1f1eb;
  --color-secondary-foreground: #454b40;
  --color-accent: #f1f1eb;
  --color-accent-foreground: #454b40;
  --color-input: #7b8472;
  --color-border: #deded5;
  --color-ring: #a84d34;
  --color-destructive: #aa3131;
}`,
        {
          loadStylesheet: async (id, base) => {
            const file = id.startsWith(`.`)
              ? path.resolve(base, id)
              : require.resolve(id)
            return {
              path: file,
              base: path.dirname(file),
              content: fs.readFileSync(file, `utf8`),
            }
          },
        }
      )
      const css = postcss.parse(compiler.build([...candidates]))
      // Theme variables/property registrations are inert outside a consumer.
      // Scope all reset/utility selectors so changing host leaves the sidebar fixed.
      for (const node of [...css.nodes]) {
        if (
          node.type === `comment` ||
          (node.type === `atrule` &&
            (node.name === `property` ||
              node.name === `keyframes` ||
              (node.name === `layer` &&
                (!node.nodes || node.params === `theme`))))
        )
          continue
        if (node.type === `atrule` && node.name === `layer` && node.nodes) {
          const scope = postcss.atRule({
            name: `scope`,
            params: `(.shadcn-preview)`,
          })
          scope.append(...node.nodes.map((n) => n.clone()))
          node.removeAll()
          node.append(scope)
        } else {
          const scope = postcss.atRule({
            name: `scope`,
            params: `(.shadcn-preview)`,
          })
          node.replaceWith(scope)
          scope.append(node)
        }
      }
      return css.toString()
    },
  }
}
