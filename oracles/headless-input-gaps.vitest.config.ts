import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/headless-integration.oracle.test.ts`],
    testNamePattern:
      /(?:semantic|base-ui)-headless-(?:role-fidelity|control-placement).*: Source Serif (400|700)$/,
    maxWorkers: 1,
    testTimeout: 120000,
    hookTimeout: 120000,
  },
})
