import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/native-input.oracle.test.ts`],
    testNamePattern:
      /native-input-(?:paint|placement).*fixed seed 20261122: input font inter$/,
    maxWorkers: 1,
    testTimeout: 120000,
    hookTimeout: 120000,
  },
})
