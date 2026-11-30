import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [
      "oracles/geometry.oracle.test.ts",
      "oracles/theme-style.oracle.test.ts",
      "oracles/code-*.oracle.test.ts",
      "oracles/integration*.oracle.test.ts",
      "oracles/reference-composition.oracle.test.ts",
      "oracles/typography*.oracle.test.ts",
    ],
    maxWorkers: 1,
    testTimeout: 60000,
    hookTimeout: 60000,
  },
})
