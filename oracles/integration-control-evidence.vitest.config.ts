import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/integration.oracle.test.ts`],
    testNamePattern: /native control evidence guard/,
    maxWorkers: 1,
    testTimeout: 180000,
    hookTimeout: 180000,
  },
})
