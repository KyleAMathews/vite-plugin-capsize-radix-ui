import { defineConfig } from "vitest/config"
import { browserSource } from "./browser-source-plugin"
export default defineConfig({
  plugins: [browserSource()],
  test: {
    include: [`oracles/adapter-package.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 60000,
    hookTimeout: 60000,
  },
})
