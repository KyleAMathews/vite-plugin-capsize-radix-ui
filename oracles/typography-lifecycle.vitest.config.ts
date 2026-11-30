import { defineConfig } from "vitest/config"
import reference from "./reference-all.vitest.config"
export default defineConfig({
  ...reference,
  test: {
    ...reference.test,
    testNamePattern: process.env.ORACLE_CASE,
    include: [
      `oracles/prior-surface.oracle.test.ts`,
      `oracles/typography-surface.oracle.test.ts`,
    ],
    fileParallelism: false,
  },
})
