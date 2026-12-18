import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/adapter-parity.oracle.test.ts`],
    testNamePattern: process.env.ORACLE_CASE,
    testTimeout: 420000,
    hookTimeout: 420000,
    maxWorkers: 1,
  },
})
