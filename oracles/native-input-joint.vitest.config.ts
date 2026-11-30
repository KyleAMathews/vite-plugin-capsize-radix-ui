import { defineConfig } from "vitest/config"
import { browserSource } from "./browser-source-plugin"
// Receive the existing semantic owners together; keep their individual oracles.
export default defineConfig({
  plugins: [browserSource()],
  test: {
    include: [
      `oracles/demo-editor-paint.oracle.test.ts`,
      `oracles/input-frame.oracle.test.ts`,
      `oracles/decorated-input.oracle.test.ts`,
    ],
    testNamePattern: process.env.ORACLE_CASE,
    maxWorkers: 1,
    testTimeout: 30000,
    hookTimeout: 60000,
    cache: false,
  },
})
