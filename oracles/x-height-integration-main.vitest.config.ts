import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: ["oracles/integration.oracle.test.ts"],
    maxWorkers: 1,
    testTimeout: 180000,
    hookTimeout: 60000,
  },
})
