import { defineConfig } from "vitest/config"
import { browserSource } from "./browser-source-plugin"
export default defineConfig({
  cacheDir: `.scratch-vite/prepared-app/cache`,
  plugins: [browserSource()],
  test: {
    include: [`oracles/prepared-font-app.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 120000,
    hookTimeout: 120000,
    testNamePattern: process.env.ORACLE_CASE,
  },
})
