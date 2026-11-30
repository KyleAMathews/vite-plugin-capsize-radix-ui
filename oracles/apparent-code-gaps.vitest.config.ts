import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [
      `oracles/code-rendering.oracle.test.ts`,
      `oracles/appearance-binding.oracle.test.ts`,
    ],
    setupFiles: [`oracles/browser-test-setup.ts`],
    testNamePattern:
      /fixed seed 20261121: native weight 300$|appearance-input-binding/,
    maxWorkers: 1,
    testTimeout: 120000,
    hookTimeout: 120000,
  },
})
