import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/demo-support.oracle.test.ts`],
    testNamePattern: process.env.ORACLE_CASE,
    maxWorkers: 1,
    testTimeout: 60000,
    hookTimeout: 90000,
  },
})
