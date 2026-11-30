import { defineConfig } from "vitest/config"
import { browserSource } from "./browser-source-plugin"
export default defineConfig({
  plugins: [browserSource()],
  test: {
    include: [`oracles/demo-editor-paint.oracle.test.ts`],
    testNamePattern: process.env.ORACLE_CASE,
    maxWorkers: 1,
    testTimeout: 90000,
    hookTimeout: 120000,
  },
})
