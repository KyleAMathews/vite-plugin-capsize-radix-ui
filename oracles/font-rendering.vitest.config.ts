import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    testNamePattern: process.env.ORACLE_CASE,
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/font-rendering.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 180000,
    hookTimeout: 60000,
  },
})
