import { defineConfig } from "vitest/config"
import { fileURLToPath } from "node:url"
import { browserSource } from "./browser-source-plugin"

export default defineConfig({
  root: fileURLToPath(new URL(`../`, import.meta.url)),
  plugins: [browserSource()],
  test: {
    include: [`oracles/native-sx.oracle.test.ts`],
    setupFiles: [`oracles/browser-test-setup.ts`],
    testNamePattern: process.env.ORACLE_CASE,
    maxWorkers: 1,
    testTimeout: 120000,
    hookTimeout: 120000,
  },
})
