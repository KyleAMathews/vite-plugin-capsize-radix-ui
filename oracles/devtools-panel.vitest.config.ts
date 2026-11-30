import { createRequire } from "node:module"
import path from "node:path"
import fs from "node:fs"
import { defineConfig } from "vitest/config"
const require = createRequire(
  new URL(`../example/package.json`, import.meta.url)
)
const packageRoot = (name: string) => {
  let p = path.dirname(require.resolve(name))
  while (
    !fs.existsSync(path.join(p, `package.json`)) ||
    JSON.parse(fs.readFileSync(path.join(p, `package.json`), `utf8`)).name !==
      name
  ) {
    const parent = path.dirname(p)
    if (parent === p) throw Error(`Missing ${name}`)
    p = parent
  }
  return p
}
export default defineConfig({
  resolve: {
    alias: {
      "radix-ui/internal": require.resolve(`radix-ui/internal`),
      ...Object.fromEntries(
        [
          `react`,
          `react-dom`,
          `radix-ui`,
          `@radix-ui/themes`,
          `@mui/material`,
          `@base-ui/react`,
          `class-variance-authority`,
          `clsx`,
          `tailwind-merge`,
          `lucide-react`,
        ].map((name) => [name, packageRoot(name)])
      ),
    },
  },
  test: {
    server: { deps: { inline: [/react/, /radix/, /@base-ui/] } },
    testNamePattern: process.env.ORACLE_CASE,
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/devtools-panel.oracle.test.tsx`],
    testTimeout: 120000,
    hookTimeout: 120000,
    maxWorkers: 1,
  },
})
