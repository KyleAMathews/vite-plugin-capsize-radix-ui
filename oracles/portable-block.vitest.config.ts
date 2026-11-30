import { defineConfig } from "vitest/config"
import { createRequire } from "node:module"
import path from "node:path"
const require = createRequire(path.resolve(`example/package.json`))
export default defineConfig({
  resolve: {
    alias: [
      ...[
        `react/jsx-runtime`,
        `react/jsx-dev-runtime`,
        `react`,
        `radix-ui`,
        `class-variance-authority`,
        `clsx`,
        `tailwind-merge`,
      ].map((name) => ({ find: name, replacement: require.resolve(name) })),
    ],
  },
  test: {
    include: [`oracles/portable-block.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 120000,
  },
})
