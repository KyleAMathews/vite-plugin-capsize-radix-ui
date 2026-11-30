import { defineConfig } from "vitest/config"
export default defineConfig({
  cacheDir: `.scratch-vite/block-neighbors/cache`,
  test: {
    include: [
      `oracles/block-font-family.oracle.test.ts`,
      `oracles/block-font-binding.oracle.test.ts`,
      `oracles/block-font-transport.oracle.test.ts`,
      `oracles/static-font-asset*.oracle.test.ts`,
      `oracles/static-font-family.oracle.test.ts`,
      `oracles/woff2-owned.oracle.test.ts`,
      `oracles/woff2-concurrency.oracle.test.ts`,
      `oracles/prepared-font-binding.oracle.test.ts`,
      `oracles/prepared-font-output.oracle.test.ts`,
      `oracles/prepared-font-provenance.oracle.test.ts`,
      `oracles/project-inspection.oracle.test.ts`,
      `oracles/mcp-schema.oracle.test.ts`,
      `oracles/mcp-source-schema.oracle.test.ts`,
    ],
    maxWorkers: 1,
    testTimeout: 30000,
  },
})
