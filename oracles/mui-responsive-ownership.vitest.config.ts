import { defineConfig } from "vitest/config"
import { browserSource } from "./browser-source-plugin"
export default defineConfig({
  cacheDir: `.scratch-vite/mui-responsive-ownership/cache`,
  plugins: [browserSource()],
  test: {
    include: [`oracles/mui-responsive-ownership.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 90000,
    hookTimeout: 90000,
    testNamePattern: process.env.ORACLE_CASE,
  },
})
