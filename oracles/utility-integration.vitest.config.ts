import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/utility-integration.oracle.test.ts`],
    testNamePattern: process.env.ORACLE_CASE,
    testTimeout: 120000,
    hookTimeout: 120000,
    maxWorkers: 1,
  },
})
