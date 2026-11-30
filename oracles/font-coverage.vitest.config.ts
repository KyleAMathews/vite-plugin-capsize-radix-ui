import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: ["oracles/font-coverage.oracle.test.ts"],
    maxWorkers: 1,
  },
})
