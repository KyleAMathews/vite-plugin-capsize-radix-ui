import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/integration-focus.oracle.test.ts`],
    testNamePattern: process.env.ORACLE_CASE,
    maxWorkers: 1,
    testTimeout: 60000,
    hookTimeout: 120000,
  },
})
