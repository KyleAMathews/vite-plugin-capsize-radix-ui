import { defineConfig } from "vitest/config"
import { browserSource } from "./browser-source-plugin"
export default defineConfig({
  cacheDir: `.scratch-vite/prepared-input-refresh/cache`,
  plugins: [browserSource()],
  test: {
    include: [`oracles/prepared-input-refresh.oracle.test.ts`],
    testNamePattern: process.env.ORACLE_CASE,
    testTimeout: 30000,
    hookTimeout: 30000,
    maxWorkers: 1,
  },
})
