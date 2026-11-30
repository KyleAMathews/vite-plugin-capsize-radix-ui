import { defineConfig } from "vitest/config"
import { browserSource } from "./browser-source-plugin"
export default defineConfig({
  plugins: [browserSource()],
  test: {
    include: [`oracles/partial-font-refresh.oracle.test.ts`],
    testNamePattern: process.env.ORACLE_CASE,
    testTimeout: 30000,
    hookTimeout: 30000,
    maxWorkers: 1,
    cache: false,
  },
})
