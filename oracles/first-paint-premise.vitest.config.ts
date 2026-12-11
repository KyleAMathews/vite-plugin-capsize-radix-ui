import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/first-paint-premise.oracle.test.ts`],
    testNamePattern: process.env.ORACLE_CASE,
    testTimeout: 180000,
    hookTimeout: 180000,
    maxWorkers: 1,
  },
})
