import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/utility-integration.oracle.test.ts`],
    testNamePattern:
      /role-fidelity fixed seed 20261123: (immediately before|at|above) 2xl utility threshold$/,
    maxWorkers: 1,
    testTimeout: 120000,
    hookTimeout: 120000,
  },
})
