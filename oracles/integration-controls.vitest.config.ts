import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    testNamePattern: process.env.ORACLE_CASE,
    include: [`oracles/integration-controls.oracle.test.ts`],
    testTimeout: 60000,
    hookTimeout: 60000,
    maxWorkers: 1,
  },
})
