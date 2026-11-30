import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/demo-mui-reference.oracle.test.ts`],
    testNamePattern: /fixed seed 20261123: mixed source update$/,
    maxWorkers: 1,
    testTimeout: 120000,
    hookTimeout: 120000,
  },
})
