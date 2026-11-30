import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [
      `oracles/browser-history-resources.oracle.test.ts`,
      `oracles/browser-history-host.oracle.test.ts`,
      `oracles/geometry.oracle.test.ts`,
      `oracles/theme-style.oracle.test.ts`,
      `oracles/reference-composition.oracle.test.ts`,
      `oracles/code-*.oracle.test.ts`,
      `oracles/integration.oracle.test.ts`,
      `oracles/integration-prose.oracle.test.ts`,
    ],
    maxWorkers: 1,
    testTimeout: 180000,
    hookTimeout: 180000,
  },
})
