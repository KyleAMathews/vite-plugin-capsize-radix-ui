import { defineConfig } from "vitest/config"
// A real Gatsby build per plugin-option variant: build the library first (pnpm build).
export default defineConfig({
  test: {
    include: [`oracles/gatsby-plugin.oracle.test.ts`],
    testNamePattern: process.env.ORACLE_CASE,
    testTimeout: 1800000,
    hookTimeout: 1800000,
    maxWorkers: 1,
  },
})
