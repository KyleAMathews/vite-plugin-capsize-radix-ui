import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/receiving-result.oracle.test.ts`],
    testNamePattern: process.env.ORACLE_CASE,
    testTimeout: 120000,
    maxWorkers: 1,
  },
})
