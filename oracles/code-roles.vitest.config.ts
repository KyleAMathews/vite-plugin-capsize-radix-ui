import { defineConfig } from "vitest/config"
import { browserSource } from "./browser-source-plugin"
export default defineConfig({
  plugins: [browserSource()],
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/code-*.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 60000,
    hookTimeout: 60000,
  },
})
