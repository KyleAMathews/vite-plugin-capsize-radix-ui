import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: ["oracles/devtools-package-styles.oracle.test.ts"],
    maxWorkers: 1,
    testTimeout: 120000,
    hookTimeout: 120000,
  },
})
