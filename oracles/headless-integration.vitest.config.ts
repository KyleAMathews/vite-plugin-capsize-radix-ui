import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    testNamePattern: process.env.ORACLE_CASE,
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/headless-integration.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 120000,
    hookTimeout: 120000,
  },
})
