import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [
      `oracles/native-input.oracle.test.ts`,
      `oracles/integration-controls.oracle.test.ts`,
    ],
    testTimeout: 120000,
    hookTimeout: 120000,
    maxWorkers: 1,
  },
})
