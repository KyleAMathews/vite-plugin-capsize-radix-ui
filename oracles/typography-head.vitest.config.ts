import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/typography-head.oracle.test.ts`],
    testNamePattern: process.env.ORACLE_CASE,
    testTimeout: 180000,
    hookTimeout: 180000,
    maxWorkers: 1,
  },
})
